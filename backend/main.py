import re
import hashlib
import sqlite3
import time
from contextlib import asynccontextmanager
from typing import Annotated
import httpx
from fastapi import BackgroundTasks, FastAPI, HTTPException, Query, Request
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.responses import FileResponse, JSONResponse, RedirectResponse
from fastapi.staticfiles import StaticFiles
from . import admin, artwork, auth, embedguard, imports, live, refresh, slugs, tgfiles
from .cache import public
from .catalog import Filters, detail, listing, mixed, related
from .db import ROOT, database, migrate
from datetime import datetime, timedelta, timezone
from urllib.parse import urlsplit, urlencode, parse_qsl, urlunsplit
from .playback import allow_any_embed, approved_origins, movie_playback, resolve as resolve_source, series_url


@asynccontextmanager
async def lifespan(app):
    migrate()
    yield


app = FastAPI(
    title="Net XStream",
    docs_url=None,
    redoc_url=None,
    openapi_url=None,
    lifespan=lifespan,
)
app.add_middleware(GZipMiddleware, minimum_size=700)
app.include_router(auth.router)
app.include_router(admin.router)
app.include_router(imports.router)
app.include_router(artwork.router)
app.include_router(refresh.router)
app.include_router(tgfiles.router)


@app.middleware("http")
async def headers(request: Request, call_next):
    path = request.url.path
    if request.method in ("POST", "PUT") and path not in (
        "/api/admin/imports",
        "/api/admin/artwork",
    ):
        # Read only up to the metadata limit, including chunked requests.
        body = bytearray()
        async for chunk in request.stream():
            if len(body) + len(chunk) > 1024 * 1024:
                return JSONResponse({"detail": "Request body too large"}, 413)
            body.extend(chunk)
        request._body = bytes(body)
    response = await call_next(request)
    csp = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' https:; media-src https: 'self'; connect-src 'self'; frame-src 'self' https://www.youtube-nocookie.com; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'"
    # The official trailer API is only allowed in public HTML documents.
    public_html = (
        response.status_code == 200
        and response.headers.get("content-type", "").startswith("text/html")
        and not (path == "/admin" or path.startswith(("/admin/", "/api/", "/assets/")))
    )
    if public_html:
        csp = csp.replace("script-src 'self'", "script-src 'self' https://telegram.org https://www.youtube.com/iframe_api https://www.youtube.com/s/player/ https://s.ytimg.com/yts/")
    if public_html:
        # SPA navigation keeps the initial document CSP, so include approved frames on all public HTML.
        if allow_any_embed():
            frame_origins = ["https:"]
        else:
            with database() as db:
                cfg = admin.settings(db)
            origins = episode_origins(cfg)
            frame_origins = sorted(set(["https://player.vimeo.com", "https://mega.nz", *origins]))
        csp = csp.replace("frame-src ", "frame-src " + " ".join(frame_origins) + " ")
        if path.rstrip("/") == "/player":
            csp = csp.replace("media-src https:", "media-src blob: https:")
    tg_page = response.status_code == 200 and (path == "/tg" or path.startswith("/tg/"))
    if tg_page:
        # Telegram mini app page: the official SDK script, and Telegram Web (an iframe) may embed it.
        csp = csp.replace("script-src 'self'", "script-src 'self' https://telegram.org", 1)
    # Telegram Web shows a web app (the /tg page, or the site opened by the bot's NetXStream menu button) in an iframe: only Telegram may frame public pages.
    tg_frame = tg_page or public_html
    if tg_frame:
        csp = csp.replace("frame-ancestors 'none'", "frame-ancestors https://web.telegram.org https://*.telegram.org")
    response.headers.update(
        {
            "X-Content-Type-Options": "nosniff",
            "Referrer-Policy": "strict-origin-when-cross-origin" if public_html or path.startswith("/api/embed/") else "no-referrer",
            "X-Frame-Options": "DENY",
            "Content-Security-Policy": csp,
            "Cache-Control": "public,max-age=31536000,immutable"
            if path.startswith(("/assets/", "/artwork/"))
            and response.status_code == 200
            else ("private,no-store" if path.startswith(("/api/admin", "/api/embed/")) or path.endswith("/playback") else "no-cache"),
        }
    )
    if tg_frame and "X-Frame-Options" in response.headers:
        del response.headers["X-Frame-Options"]
    return response


@app.exception_handler(sqlite3.IntegrityError)
async def conflict(request, exc):
    return JSONResponse({"detail": "Duplicate identifier or invalid relationship"}, 409)


@app.exception_handler(ValueError)
async def invalid(request, exc):
    return JSONResponse({"detail": str(exc)[:300]}, 422)


@app.get("/api/home")
def home(request: Request):
    def render(db):
        sections = []
        for s in db.execute(
            "SELECT * FROM sections WHERE visible=1 ORDER BY position,id"
        ):
            if s["source"] in ("group", "upcoming", "india_hindi", "india_south", "india_series"):
                result = listing(db, Filters(size=s["maximum"]), section=s, home=True)
            else:
                result = mixed(db, s, s["maximum"])
            sections.append(dict(s) | result)
        return {"sections": sections, "settings": admin.public_settings(db)}

    return public(request, render)


@app.get("/api/titles")
def titles(request: Request, f: Annotated[Filters, Query()], background: BackgroundTasks):
    if f.q and f.page == 1 and live.auto_add_enabled():
        if f.media_type == "movie":
            # Newly discovered movies are drafts. Published results can be sent immediately.
            background.add_task(live.search_through, f.q)
        else:
            live.search_through(f.q)
    return public(request, lambda db: listing(db, f))


def _slug_ref(ref):
    with database() as db:
        return slugs.resolve(db, ref)


def _tokenised(request, result):
    sources = [embedguard.issue(request, src) for src in result.get("sources", [])]
    body = {"source": sources[0] if sources else None, "reason": result.get("reason", "unavailable"), "sources": sources}
    return JSONResponse(body, headers={"Cache-Control": "no-store"})


@app.get("/api/titles/{ref}/playback")
def playback(ref: str, request: Request):
    embedguard.same_site_only(request)
    entry = _slug_ref(ref)
    with database() as db:
        cfg = admin.settings(db)
        result = movie_playback(detail(db, entry, True), cfg["embed_template"], cfg["imdb_embed_template"], cfg["primary_embed_base"])
    return _tokenised(request, result)


@app.get("/api/titles/{ref}/episodes/{season}/{episode}/playback")
def episode_playback(ref: str, season: int, episode: int, request: Request):
    embedguard.same_site_only(request)
    entry = _slug_ref(ref)
    with database() as db:
        cfg = admin.settings(db)
        row = detail(db, entry, True)
    return _tokenised(request, episode_result(row, cfg, season, episode))


def episode_origins(cfg):
    origins = approved_origins(cfg["embed_template"], cfg["imdb_embed_template"], cfg["primary_embed_base"])
    sample = series_url(cfg["series_embed_template"], 1, 1, 1)
    if sample:
        origins.append("https://" + urlsplit(sample).hostname)
    return origins


def episode_title_unreleased(row):
    today = datetime.now(timezone(timedelta(hours=5, minutes=30))).date().isoformat()
    date = row.get("effective_release") or row.get("release_date")
    status = (row.get("release_status") or "").upper()
    return bool(row.get("upcoming") or (date and date > today) or status == "NOT_YET_RELEASED" or (not date and status in ("PLANNED", "UPCOMING", "IN PRODUCTION")))


def episode_result(row, cfg, season, episode, ep=None, origins=None):
    empty = {"sources": [], "reason": "unavailable"}
    if row["media_type"] not in ("series", "anime"):
        return empty
    if episode_title_unreleased(row):
        return empty | {"reason": "unreleased"}
    if ep is None:
        ep = next((e for s in row.get("seasons", []) if s.get("number") == season for e in s.get("episodes", []) if e.get("number") == episode), None)
    today = datetime.now(timezone(timedelta(hours=5, minutes=30))).date().isoformat()
    if not ep:
        return empty
    if ep.get("air_date") and ep["air_date"] > today:
        return empty | {"reason": "unreleased"}
    if row["media_type"] == "anime" and not row.get("tmdb_id"):
        return empty
    manual = ep.get("playback_url")
    url = manual or series_url(cfg["series_embed_template"], row.get("tmdb_id"), season, episode)
    if not url:
        return empty
    if not manual:
        u = urlsplit(url)
        query = dict(parse_qsl(u.query, keep_blank_values=True))
        query.setdefault("autoplay", "1")
        query.setdefault("muted", "0")
        url = urlunsplit(u._replace(query=urlencode(query)))
    origins = episode_origins(cfg) if origins is None else origins
    source = resolve_source(url, origins)
    if not source:
        return empty
    if source["kind"] == "embed":
        # Send only a digest of the expected origin, never the external URL.
        origin = "https://" + urlsplit(source["url"]).hostname
        if manual and source["provider"] not in ("YouTube", "Vimeo") and origin not in origins:
            return empty
        source["message_origin_sha256"] = hashlib.sha256(origin.encode()).hexdigest()
    return {"sources": [source | {"label": "Server 1"}], "reason": "manual" if manual else "template"}


@app.get("/api/embed/{token}", include_in_schema=False)
def embed(token: str, request: Request):
    if not re.fullmatch(r"[A-Za-z0-9_-]{20,64}", token):
        raise HTTPException(404, "Not found")
    return embedguard.redeem(request, token)


@app.get("/api/titles/{ref}/related")
def recommendations(ref: str, request: Request):
    entry = _slug_ref(ref)
    return public(request, lambda db: related(db, entry))


def scrub(data, cfg):
    """Never send provider URLs to the browser; the player asks /playback for a one-time link."""
    if data["media_type"] in ("series", "anime"):
        data["upcoming"] = episode_title_unreleased(data)
    data["playable"] = bool(data.get("playback_url"))
    data["playback_url"] = ""
    origins = episode_origins(cfg)
    for season in data.get("seasons", []):
        for episode in season.get("episodes", []):
            episode["playable"] = bool(episode_result(data, cfg, season["number"], episode["number"], ep=episode, origins=origins)["sources"])
            episode["playback_url"] = ""
    return data


@app.get("/api/titles/{ref}")
def title(ref: str, request: Request):
    entry = _slug_ref(ref)
    live.enrich(entry)
    return public(
        request,
        lambda db: scrub(
            detail(db, entry, True)
            | {"countdown_enabled": admin.settings(db)["countdown_enabled"]}, admin.settings(db)
        ),
    )


_MEGA_CACHE = {}


@app.get("/api/mega/folder")
def mega_folder(h: str = ""):
    """List a public MEGA folder by handle. The decryption key never reaches the server."""
    if not re.fullmatch(r"[A-Za-z0-9_-]{8}", h):
        return JSONResponse({"error": "Invalid MEGA folder link."}, status_code=400)
    hit = _MEGA_CACHE.get(h)
    if hit and time.time() - hit[0] < 300:
        return JSONResponse(hit[1], headers={"Cache-Control": "no-store"})
    code = None
    for attempt in range(4):
        try:
            r = httpx.post(
                "https://g.api.mega.co.nz/cs",
                params={"id": attempt + 1, "n": h},
                json=[{"a": "f", "c": 1, "r": 1}],
                timeout=12,
                follow_redirects=False,
            )
            data = r.json()
        except (httpx.TransportError, ValueError):
            time.sleep(0.5 * (attempt + 1))
            continue
        if isinstance(data, list) and data:
            data = data[0]
        if isinstance(data, int):
            code = data
            if data == -3:
                time.sleep(0.5 * (attempt + 1))
                continue
            break
        if isinstance(data, dict) and isinstance(data.get("f"), list):
            keep = ("h", "p", "t", "a", "k", "s", "ts")
            nodes = [{k: n[k] for k in keep if k in n} for n in data["f"][:5000]]
            body = {"nodes": nodes}
            if len(_MEGA_CACHE) > 64:
                _MEGA_CACHE.clear()
            _MEGA_CACHE[h] = (time.time(), body)
            return JSONResponse(body, headers={"Cache-Control": "no-store"})
        break
    if code in (-9, -2):
        return JSONResponse({"error": "MEGA folder not found or removed."}, status_code=404)
    return JSONResponse({"error": "Could not read the MEGA folder. Try again."}, status_code=502)


@app.get("/api/site")
def site(request: Request):
    return public(request, admin.public_settings)


@app.get("/api/filters")
def filters(request: Request):
    return public(
        request,
        lambda db: {
            "years": [
                r[0]
                for r in db.execute(
                    "SELECT DISTINCT year FROM titles WHERE status='published' AND year IS NOT NULL ORDER BY year DESC"
                )
            ],
            "genres": [
                r[0]
                for r in db.execute(
                    "SELECT DISTINCT value FROM titles,json_each(metadata,'$.genres') WHERE status='published' ORDER BY value LIMIT 500"
                )
            ],
        },
    )


app.mount(
    "/assets",
    StaticFiles(directory=ROOT / "dist/assets", check_dir=False),
    name="assets",
)


SLUG_PART = r"[a-z0-9][a-z0-9-]{0,127}"


def _qs(request):
    return ("?" + request.url.query) if request.url.query else ""


@app.get("/{route:path}", include_in_schema=False)
def shell(route: str, request: Request):
    # Old numeric TMDB links -> title -> name link.
    legacy = re.fullmatch(r"(movie|tv|anime)/([1-9][0-9]{0,9})", route)
    if legacy:
        media = {"tv": "series"}.get(legacy[1], legacy[1])
        with database() as db:
            row = db.execute(
                "SELECT id FROM titles WHERE status='published' AND media_type=? AND tmdb_id=?",
                (media, int(legacy[2])),
            ).fetchone()
        if row:
            return RedirectResponse(f"/title/{row[0]}", status_code=307)
        raise HTTPException(404, "Title not found")
    normalized = route.rstrip("/")
    if normalized == "admin" or re.fullmatch(r"admin/(?:dashboard|movies|series|anime|titles|import|collections|homepage|categories|sources|settings|imports|audit|login|resources)", normalized):
        return FileResponse(ROOT / "dist/admin.html")

    def slug_of(entry):
        with database() as db:
            return slugs.slug_for(db, entry)

    # /title/12 and /watch/12 (very old) -> name links.
    old = re.fullmatch(r"(title|watch)/([1-9][0-9]{0,9})", normalized)
    if old:
        with database() as db:
            entry = detail(db, int(old[2]), True)
            name = slugs.slug_for(db, entry["id"])
        kind = {"series": "tv"}.get(entry["media_type"], entry["media_type"])
        target = f"/{kind}/{name}"
        if old[1] == "watch":
            target = {"anime": f"/watch/anime/{name}/1/1", "tv": f"/watch/{name}/1/1"}.get(kind, f"/watch/{name}")
        return RedirectResponse(target, status_code=301)
    # /movie/nx369 and /watch/nx369/1/1 -> /movie/<movie-name>
    nx = re.fullmatch(r"(movie|tv|anime)/nx([1-9][0-9]*)", normalized)
    if nx:
        if nx[1] == "anime":
            with database() as db:
                row = detail(db, int(nx[2]), True)
            if row["media_type"] != "anime":
                raise HTTPException(404, "Title not found")
        name = slug_of(int(nx[2]))
        if name:
            return RedirectResponse(f"/{nx[1]}/{name}{_qs(request)}", status_code=301)
    # Resolve old anime flat episode links against the actual season/episode metadata.
    old_anime = re.fullmatch(rf"watch/anime/({SLUG_PART})(?:/([0-9]+))?", normalized)
    if old_anime:
        with database() as db:
            entry = slugs.resolve(db, old_anime[1])
            row = detail(db, entry, True)
        if row["media_type"] != "anime":
            raise HTTPException(404, "Title not found")
        raw = old_anime[2] or request.query_params.get("episode", "1")
        flat = int(raw) if re.fullmatch(r"[0-9]{1,9}", raw) else 1
        pairs = [(s["number"], e["number"]) for s in row.get("seasons", []) for e in s.get("episodes", [])]
        season, ep = pairs[flat - 1] if 0 < flat <= len(pairs) else (1, max(1, flat))
        return RedirectResponse(f"/watch/anime/{row['slug']}/{season}/{ep}", status_code=301)
    nxw = re.fullmatch(r"watch/(anime/)?nx([1-9][0-9]*)((?:/[0-9]+){0,2})", normalized)
    if nxw:
        if nxw[1]:
            with database() as db:
                row = detail(db, int(nxw[2]), True)
            if row["media_type"] != "anime":
                raise HTTPException(404, "Title not found")
        name = slug_of(int(nxw[2]))
        if name:
            return RedirectResponse(f"/watch/{nxw[1] or ''}{name}{nxw[3]}{_qs(request)}", status_code=301)
    pages = {
        "",
        "movies",
        "tv",
        "anime",
        "browse",
        "player",
        "my-list",
        "history",
        "search",
        "404",
    }
    if normalized not in pages and not re.fullmatch(
        rf"(?:movie|tv|anime)/{SLUG_PART}|watch/{SLUG_PART}(?:/[0-9]+/[0-9]+)?|watch/anime/{SLUG_PART}/[0-9]+/[0-9]+",
        route,
    ):
        raise HTTPException(404, "Not found")
    return FileResponse(ROOT / "dist/index.html")
