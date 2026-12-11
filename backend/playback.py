"""Operator-approved playback only; never discover, proxy or fetch provider URLs."""
import json
import os
import re
from urllib.parse import urlsplit, parse_qs
from datetime import datetime, timedelta, timezone

HOST = re.compile(r"(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}")
VIDEO = re.compile(r"\.(?:mp4|m4v|webm|ogv|ogg|mov|m3u8)$", re.I)
YT_ID = re.compile(r"[A-Za-z0-9_-]{11}")


def parsed_https(value):
    if not isinstance(value, str) or not value or len(value) > 2048 or any(ord(c) <= 32 or ord(c) == 127 for c in value) or "\\" in value:
        return None
    try:
        u = urlsplit(value)
        host = u.hostname or ""
        if (u.scheme != "https" or u.username is not None or u.password is not None
                or u.port is not None or not HOST.fullmatch(host)
                or host.endswith((".local", ".internal", ".localhost", ".test", ".invalid"))):
            return None
        if u.netloc != host:
            return None
        return u
    except ValueError:
        return None


DEFAULT_EMBED_TEMPLATE = "https://framextv.fun/embed/{tmdb_id}"


def allow_any_embed():
    # On by default. Set NX_ALLOW_ANY_EMBED=0 to restrict to approved origins only.
    return os.getenv("NX_ALLOW_ANY_EMBED", "1").strip().lower() not in {"0", "false", "no", "off"}


def embed_template(override=""):
    """Movie player link for every movie. Priority: admin setting > NX_EMBED_TEMPLATE env > default."""
    for value in (override, os.getenv("NX_EMBED_TEMPLATE", ""), DEFAULT_EMBED_TEMPLATE):
        value = (value or "").strip()
        if "{tmdb_id}" in value and parsed_https(value.replace("{tmdb_id}", "1")):
            return value
    return ""


IMDB_ID = re.compile(r"tt[0-9]{7,12}")


def imdb_template(override=""):
    """Optional movie player link that uses the IMDb ID. Priority: admin setting > NX_IMDB_EMBED_TEMPLATE env > none."""
    for value in (override, os.getenv("NX_IMDB_EMBED_TEMPLATE", "")):
        value = (value or "").strip()
        if "{imdb_id}" in value and parsed_https(value.replace("{imdb_id}", "tt1234567")):
            return value
    return ""


DEFAULT_SERIES_TEMPLATE = "https://framextv.fun/embed/{tmdb_id}/{season}/{episode}"
SERIES_FIELDS = ("{tmdb_id}", "{season}", "{episode}")
# Query string added to a generated series link that has none (FrameXTV player options).
SERIES_QUERY = "autoplay=1&muted=0"


def _series_filled(template, tmdb_id="1", season="1", episode="1"):
    return template.replace("{tmdb_id}", str(tmdb_id)).replace("{season}", str(season)).replace("{episode}", str(episode))


def series_template(override=""):
    """TV/anime episode player link. Priority: admin setting > NX_SERIES_EMBED_TEMPLATE env > default."""
    for value in (override, os.getenv("NX_SERIES_EMBED_TEMPLATE", ""), DEFAULT_SERIES_TEMPLATE):
        value = (value or "").strip()
        if all(f in value for f in SERIES_FIELDS) and parsed_https(_series_filled(value)):
            return value
    return ""


def series_url(tmdb_id, season, episode, override=""):
    """Player link for one episode, or None when the title has no usable TMDB id."""
    template = series_template(override)
    ok = lambda v, low: isinstance(v, int) and not isinstance(v, bool) and v >= low
    if not (template and ok(tmdb_id, 1) and ok(season, 0) and ok(episode, 1)):
        return None
    url = _series_filled(template, tmdb_id, season, episode)
    if "?" not in url and "#" not in url:
        url += "?" + SERIES_QUERY
    return url


def templated_url(tmdb_id, override="", imdb_id=None, imdb_override=""):
    """IMDb link first (when it is set and the title has an IMDb ID), otherwise the TMDB link."""
    template = imdb_template(imdb_override)
    if template and isinstance(imdb_id, str) and IMDB_ID.fullmatch(imdb_id):
        return template.replace("{imdb_id}", imdb_id)
    template = embed_template(override)
    if template and isinstance(tmdb_id, int) and tmdb_id > 0:
        return template.replace("{tmdb_id}", str(tmdb_id))
    return None


def normalized_primary_base(value):
    if not isinstance(value, str) or len(value) > 500 or any(c in value for c in "?#{}"):
        return ""
    base = value.strip().rstrip("/")
    return base if parsed_https(base) else ""


def approved_origins(template_override="", imdb_override="", primary_embed_base="", series_override=""):
    result = []
    for value in os.getenv("NX_APPROVED_EMBED_ORIGINS", "").split(",")[:32]:
        value = value.strip()
        u = parsed_https(value)
        if u and value == "https://" + u.hostname and value not in result:
            result.append(value)
    template = embed_template(template_override)
    if template:
        origin = "https://" + parsed_https(template.replace("{tmdb_id}", "1")).hostname
        if origin not in result:
            result.append(origin)
    template = imdb_template(imdb_override)
    if template:
        origin = "https://" + parsed_https(template.replace("{imdb_id}", "tt1234567")).hostname
        if origin not in result:
            result.append(origin)
    base = normalized_primary_base(primary_embed_base)
    if base:
        origin = "https://" + urlsplit(base).hostname
        if origin not in result:
            result.append(origin)
    template = series_template(series_override)
    if template:
        origin = "https://" + parsed_https(_series_filled(template)).hostname
        if origin not in result:
            result.append(origin)
    return result


def resolve(value, origins=()):
    u = parsed_https(value)
    if not u:
        return None
    origin = "https://" + u.hostname
    if VIDEO.search(u.path):
        return {"kind": "direct", "url": value, "provider": "Direct video"}
    key = None
    if u.hostname == "youtu.be":
        key = u.path.strip("/")
    elif u.hostname in {"youtube.com", "www.youtube.com", "m.youtube.com", "www.youtube-nocookie.com"}:
        if u.path == "/watch":
            key = parse_qs(u.query).get("v", [None])[0]
        elif u.path.startswith("/embed/"):
            key = u.path.removeprefix("/embed/").strip("/")
    if key and YT_ID.fullmatch(key):
        return {"kind": "embed", "url": "https://www.youtube-nocookie.com/embed/" + key, "provider": "YouTube"}
    if u.hostname == "player.vimeo.com" and re.fullmatch(r"/video/\d+/?", u.path):
        return {"kind": "embed", "url": value, "provider": "Vimeo"}
    if (origin in origins or allow_any_embed()) and u.path not in ("", "/"):
        return {"kind": "embed", "url": value, "provider": "Approved embed"}
    return None


def licensed_registry():
    try:
        data = json.loads(os.getenv("NX_LICENSED_MOVIE_SOURCES", "{}"))
        return data if isinstance(data, dict) and len(data) <= 10000 else {}
    except (ValueError, TypeError):
        return {}


def playback_result(candidates=(), reason="unavailable"):
    sources = []
    first = None
    for candidate_reason, source in candidates:
        if source and not any(s["url"] == source["url"] for s in sources):
            if first is None:
                first, reason = source, candidate_reason
            sources.append(source | {"label": f"Server {len(sources) + 1}"})
    return {"source": first, "reason": reason, "sources": sources}


def movie_playback(row, template_override="", imdb_override="", primary_embed_base=""):
    if row.get("media_type") != "movie" or row.get("status") != "published" or row.get("upcoming"):
        return playback_result()
    date = row.get("effective_release") or row.get("release_date")
    today = datetime.now(timezone(timedelta(hours=5, minutes=30))).date().isoformat()
    if date and date > today:
        return playback_result()
    if not date and str(row.get("release_status", "")).upper() in {"PLANNED", "UPCOMING", "IN PRODUCTION", "NOT_YET_RELEASED"}:
        return playback_result()
    base = normalized_primary_base(primary_embed_base)
    origins = approved_origins(template_override, imdb_override, base)
    candidates = []
    raw = row.get("playback_url")
    if raw:
        if isinstance(row.get("tmdb_id"), int) and row["tmdb_id"] > 0:
            raw = raw.replace("{tmdb_id}", str(row["tmdb_id"]))
        if isinstance(row.get("imdb_id"), str) and IMDB_ID.fullmatch(row["imdb_id"]):
            raw = raw.replace("{imdb_id}", row["imdb_id"])
        if "{tmdb_id}" in raw or "{imdb_id}" in raw:
            return playback_result(reason="unsupported")
        source = resolve(raw, origins)
        if not source:
            return playback_result(reason="unsupported")
        candidates.append(("manual", source))
        if not base or row.get("added_via") in ("manual", "automatic"):
            return playback_result(candidates)
    # A registry is a list of individually cleared works, not a blanket provider fallback.
    tmdb_id = row.get("tmdb_id")
    imdb_id = row.get("imdb_id")
    has_tmdb = isinstance(tmdb_id, int) and tmdb_id > 0
    has_imdb = isinstance(imdb_id, str) and bool(IMDB_ID.fullmatch(imdb_id))
    if not (has_tmdb or has_imdb) or not date and str(row.get("release_status", "")).lower() != "released":
        return playback_result(candidates)
    if row.get("added_via") == "manual":
        template = imdb_override or (base + "/{imdb_id}" if base else "")
        template = imdb_template(template)
        url = template.replace("{imdb_id}", imdb_id) if template and has_imdb else None
        candidates = [("primary", resolve(url, origins))]
        # Use a per-title cleared backup or an explicitly configured operator-approved
        # TMDB template; never discover or fetch third-party playback URLs.
        if has_tmdb:
            backup = resolve(licensed_registry().get(str(tmdb_id)), origins)
            if not backup:
                for configured in (template_override, os.getenv("NX_EMBED_TEMPLATE", "")):
                    configured = (configured or "").strip()
                    if "{tmdb_id}" in configured:
                        backup = resolve(configured.replace("{tmdb_id}", str(tmdb_id)), origins)
                        if backup:
                            break
            candidates.append(("licensed_fallback", backup))
        return playback_result(candidates)
    if row.get("added_via") == "automatic":
        return playback_result([("template", resolve(templated_url(tmdb_id, template_override), origins))])
    if base:
        if has_imdb:
            candidates.append(("primary", resolve(f"{base}/{imdb_id}", origins)))
        candidates.append(("template", resolve(templated_url(tmdb_id, template_override), origins)))
        if any(source for _, source in candidates):
            return playback_result(candidates)
    source = resolve(licensed_registry().get(str(tmdb_id)), origins) if has_tmdb else None
    if source:
        return playback_result([("licensed_fallback", source)])
    source = resolve(templated_url(tmdb_id if has_tmdb else None, template_override, imdb_id if has_imdb else None, imdb_override), origins)
    return playback_result([("template", source)])


def ist_today():
    return datetime.now(timezone(timedelta(hours=5, minutes=30))).date().isoformat()


def find_episode(row, season, episode):
    for s in row.get("seasons") or []:
        if s.get("number") == season:
            for e in s.get("episodes") or []:
                if e.get("number") == episode:
                    return e
    return None


def episode_playback(row, season, episode, series_override="", template_override="", imdb_override="", primary_embed_base="", today=None):
    """Playback for one TV/anime episode.

    The episode's own link wins (direct file, YouTube or Vimeo only). Without one, the link is built from the
    series template with the title's TMDB id plus season and episode. Episodes that have not aired yet, and
    titles without a TMDB id, never get a source. The result only ever lives server side: main.py turns every
    source into a short-lived /api/embed/<token> link before anything is sent to a browser.
    """
    if row.get("media_type") not in ("series", "anime") or row.get("status", "published") != "published":
        return playback_result()
    if row.get("upcoming"):
        return playback_result(reason="unreleased")
    ep = find_episode(row, season, episode)
    if not ep:
        return playback_result()
    today = today or ist_today()
    aired = str(ep.get("air_date") or "")
    if not aired and not ep.get("playback_url"):
        # No episode date: fall back to the title's own date so a future show is not playable.
        aired = str(row.get("effective_release") or row.get("release_date") or "")
    if aired and aired[:10] > today:
        return playback_result(reason="unreleased")
    origins = approved_origins(template_override, imdb_override, primary_embed_base, series_override)
    raw = ep.get("playback_url")
    if raw:
        source = resolve(raw, origins)
        if not source or not (source["kind"] == "direct" or source["provider"] in ("YouTube", "Vimeo")):
            return playback_result(reason="unsupported")
        return playback_result([("manual", source)])
    tmdb_id = row.get("tmdb_id")
    url = series_url(tmdb_id, season, episode, series_override)
    source = resolve(url, origins) if url else None
    if not source:
        return playback_result()
    # The generated player reports progress with postMessage; the page may listen for it.
    return playback_result([("template", source | {"events": True})])
