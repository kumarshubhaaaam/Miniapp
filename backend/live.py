"""Live TMDB search-through.

When enabled, public search saves newly discovered movies as drafts and TV/anime as
published titles on demand. A title's full metadata
(cast, seasons, episodes, trailer, logo) is fetched the first time it is opened.

Saving titles from a search is OFF by default. The admin turns it on or off in
Admin > Settings ("Auto-add titles from search"), stored as the `auto_add_on_search` setting.
NX_LIVE_SEARCH=0 is a hard off switch that the admin setting cannot override.
Opening a title that is already in the catalog is not affected by the setting.
Requires TMDB_TOKEN.
Seed the homepage with trending and popular titles:
    python -m backend.live seed
"""

import os
import sqlite3
import threading
import time
from collections import deque
from datetime import date

from . import tmdb
from .catalog import detail, save
from .db import database
from .models import Title

# Titles added automatically sort after hand-curated ones.
AUTO_ORDER = 1_000_000
TTL = 6 * 3600
MAX_SEARCHES_PER_MINUTE = 30
EDITORIAL = {
    "media_type",
    "tmdb_id",
    "status",
    "featured",
    "display_order",
    "categories",
    "collections",
    "playback_url",
    "source_id",
    "manual_overrides",
    "release_override",
}
PROVIDER_FIELDS = set(Title.model_fields) - EDITORIAL

GENRES = {
    28: "Action", 12: "Adventure", 16: "Animation", 35: "Comedy", 80: "Crime",
    99: "Documentary", 18: "Drama", 10751: "Family", 14: "Fantasy", 36: "History",
    27: "Horror", 10402: "Music", 9648: "Mystery", 10749: "Romance",
    878: "Science Fiction", 10770: "TV Movie", 53: "Thriller", 10752: "War",
    37: "Western", 10759: "Action & Adventure", 10762: "Kids", 10763: "News",
    10764: "Reality", 10765: "Sci-Fi & Fantasy", 10766: "Soap", 10767: "Talk",
    10768: "War & Politics",
}

_lock = threading.Lock()
_searched = {}
_failed = {}
_inflight = set()
_calls = deque()


def enabled():
    return bool(os.getenv("TMDB_TOKEN")) and os.getenv("NX_LIVE_SEARCH", "1") != "0"


def auto_add_enabled():
    """True only when TMDB is configured, the env switch allows it and the admin setting is ON."""
    if not enabled():
        return False
    with database() as db:
        row = db.execute("SELECT value FROM settings WHERE key='auto_add_on_search'").fetchone()
    return bool(row) and str(row[0]).strip().lower() in {"1", "true", "yes", "on"}


def to_title(result, kind, order=AUTO_ORDER):
    """Convert a TMDB search/list result to a minimal published Title, or None."""
    if kind not in ("movie", "tv") or not result.get("id"):
        return None
    name = (result.get("title") or result.get("name") or "").strip()
    if not name:
        return None
    anime = (
        kind == "tv"
        and 16 in result.get("genre_ids", [])
        and result.get("original_language") == "ja"
    )
    media = "movie" if kind == "movie" else "anime" if anime else "series"
    try:
        released = date.fromisoformat(
            result.get("release_date") or result.get("first_air_date") or ""
        )
    except ValueError:
        released = None
    votes = result.get("vote_count") or 0
    try:
        return Title(
            media_type=media,
            tmdb_id=result["id"],
            title=name[:300],
            original_title=(result.get("original_title") or result.get("original_name") or "")[:300],
            description=(result.get("overview") or "")[:12000],
            release_date=released,
            year=released.year if released and released.year >= 1870 else None,
            rating=result.get("vote_average") if votes else None,
            vote_count=votes or None,
            original_language=(result.get("original_language") or "")[:80],
            genres=[GENRES[g] for g in result.get("genre_ids", []) if g in GENRES],
            poster_url=tmdb.art(result.get("poster_path"), "w500"),
            backdrop_url=tmdb.art(result.get("backdrop_path"), "w1280"),
            status="published",
            display_order=order,
        )
    except ValueError:
        return None


def exists(db, model):
    kinds = ("movie",) if model.media_type == "movie" else ("series", "anime")
    return db.execute(
        "SELECT 1 FROM titles WHERE tmdb_id=? AND media_type IN (%s)"
        % ",".join("?" for _ in kinds),
        (model.tmdb_id, *kinds),
    ).fetchone()


def store(models):
    """Insert titles that are not saved yet. Returns the number added."""
    added = 0
    with database(True) as db:
        for model in models:
            if exists(db, model):
                continue
            db.execute("SAVEPOINT item")
            try:
                save(db, model, added_via="automatic")
                added += 1
            except (ValueError, sqlite3.IntegrityError):
                db.execute("ROLLBACK TO item")
            db.execute("RELEASE item")
    return added


def allowed():
    now = time.monotonic()
    with _lock:
        while _calls and now - _calls[0] > 60:
            _calls.popleft()
        if len(_calls) >= MAX_SEARCHES_PER_MINUTE:
            return False
        _calls.append(now)
    return True


def search_through(query):
    """Save TMDB matches for a search query. Never raises; search still works offline."""
    query = " ".join(query.split())[:150]
    if len(query) < 2 or not auto_add_enabled():
        return 0
    key = query.lower()
    now = time.monotonic()
    with _lock:
        if now - _searched.get(key, -TTL) < TTL:
            return 0
        if len(_searched) > 5000:
            _searched.clear()
        _searched[key] = now
    if not allowed():
        return 0
    try:
        data = tmdb.request(
            "search/multi", {"query": query, "include_adult": "false", "page": 1}
        )
        models = [
            m
            for r in data.get("results", [])[:20]
            if (m := to_title(r, "movie" if r.get("media_type") == "movie" else "tv" if r.get("media_type") == "tv" else ""))
        ]
        for model in models:
            if model.media_type == "movie":
                model.status = "draft"
        return store(models)
    except (ValueError, KeyError, TypeError):
        with _lock:
            _searched.pop(key, None)
        return 0


def enrich(entry):
    """Fetch full TMDB metadata the first time a minimal title is opened."""
    if not enabled():
        return
    with database() as db:
        row = db.execute(
            "SELECT media_type,tmdb_id,json_extract(metadata,'$.release_status') AS done "
            "FROM titles WHERE id=? AND status='published'",
            (entry,),
        ).fetchone()
    if not row or not row["tmdb_id"] or row["done"]:
        return
    now = time.monotonic()
    with _lock:
        if entry in _inflight or now - _failed.get(entry, -600) < 600:
            return
        _inflight.add(entry)
    try:
        changes = tmdb.fetch(row["media_type"], row["tmdb_id"])
        with database(True) as db:
            obj = detail(db, entry)
            merged = {k: v for k, v in obj.items() if k in Title.model_fields}
            for key in (PROVIDER_FIELDS - set(obj.get("manual_overrides", []))) & changes.keys():
                merged[key] = changes[key]
            save(db, Title.model_validate(merged), entry)
    except (ValueError, KeyError, TypeError, sqlite3.IntegrityError):
        with _lock:
            _failed[entry] = time.monotonic()
    except Exception as exc:  # HTTPException from detail() and anything unexpected
        if exc.__class__.__name__ != "HTTPException":
            raise
        with _lock:
            _failed[entry] = time.monotonic()
    finally:
        with _lock:
            _inflight.discard(entry)


def seed(pages=2):
    """Fill the catalog with trending and popular titles so rails are not empty."""
    plan = [
        ("trending/movie/week", "movie"),
        ("trending/tv/week", "tv"),
        ("movie/popular", "movie"),
        ("tv/popular", "tv"),
        ("movie/top_rated", "movie"),
        ("tv/top_rated", "tv"),
        ("discover/tv", "tv", {"with_genres": "16", "with_original_language": "ja", "sort_by": "popularity.desc"}),
        ("discover/movie", "movie", {"with_genres": "16", "with_original_language": "ja", "sort_by": "popularity.desc"}),
    ]
    total = 0
    for path, kind, *extra in plan:
        for page in range(1, pages + 1):
            data = tmdb.request(path, {"page": page, **(extra[0] if extra else {})})
            models = [
                m
                for i, r in enumerate(data.get("results", []))
                if (m := to_title(r, kind, (page - 1) * 20 + i))
            ]
            total += store(models)
    return total


if __name__ == "__main__":
    import sys

    from .db import migrate

    if sys.argv[1:] == ["seed"]:
        if not os.getenv("TMDB_TOKEN"):
            raise SystemExit("TMDB_TOKEN is not set")
        migrate()
        print("Added", seed(), "titles")
    else:
        raise SystemExit("usage: python -m backend.live seed")
