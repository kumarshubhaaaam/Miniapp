"""Read-only TMDB lookups for the movie editor. Never write to the catalog here."""
import time
from functools import lru_cache
from threading import Lock

from . import tmdb
from .live import to_title
from .playback import IMDB_ID

PAGE_SIZE = 5
_locks = [Lock() for _ in range(32)]


@lru_cache(maxsize=256)
def _request(path, params, period):
    return tmdb.request(path, dict(params))


def cached(path, **params):
    args = tuple(sorted(params.items()))
    # Coalesce concurrent requests for the same page or movie.
    with _locks[hash((path, args)) % len(_locks)]:
        return _request(path, args, int(time.monotonic() // 600))


def search(query, page):
    # TMDB returns 20 rows per page. Request IMDb metadata only for visible rows.
    offset = (page - 1) * PAGE_SIZE
    result = cached("search/movie", query=" ".join(query.split()).casefold(),
                    page=offset // 20 + 1, include_adult="false")
    movies = []
    for row in result.get("results", [])[offset % 20:offset % 20 + PAGE_SIZE]:
        movie = to_title(row, "movie", 0)
        if movie:
            movies.append(movie.model_dump(include={"tmdb_id", "title", "year", "rating", "poster_url"}))
    return {"items": movies, "total": min(result.get("total_results", 0), 10000), "size": PAGE_SIZE}


def movie(tmdb_id):
    row = cached(f"movie/{tmdb_id}")
    if row.get("id") != tmdb_id:
        raise ValueError("TMDB movie unavailable")
    model = to_title(row | {"genre_ids": [g["id"] for g in row.get("genres", [])]}, "movie", 0)
    if not model:
        raise ValueError("Invalid TMDB movie")
    model.imdb_id = row.get("imdb_id") if IMDB_ID.fullmatch(row.get("imdb_id") or "") else None
    model.status = "draft"
    return model
