"""Official metadata endpoints. Playback and editorial fields are never sourced here."""

import os
import re
import time
from datetime import date
import httpx


def request(path, params=None):
    for attempt in range(6):
        try:
            response = httpx.get(
                "https://api.themoviedb.org/3/" + path,
                params=params,
                headers={"Authorization": "Bearer " + os.getenv("TMDB_TOKEN", "")},
                timeout=8,
                follow_redirects=False,
            )
        except httpx.TransportError:
            if attempt == 5:
                raise ValueError("TMDB connection failed") from None
            time.sleep(0.5 * (attempt + 1))
            continue
        if response.status_code == 429 or response.status_code >= 500:
            delay = response.headers.get("Retry-After", "")
            wait = max(2**attempt, int(delay) if delay.isdecimal() else 0)
            if attempt == 2 or wait > 60:
                raise ValueError("TMDB temporarily unavailable. Retry later.")
            time.sleep(wait)
            continue
        if response.status_code != 200:
            raise ValueError(f"TMDB returned {response.status_code}")
        return response.json()


def art(path, size):
    if path and re.fullmatch(r"/[\w.-]+", path):
        return f"https://image.tmdb.org/t/p/{size}{path}"
    return ""


def names(values, key="name"):
    return list(dict.fromkeys(x[key] for x in values if x.get(key)))[:64]


def release_info(obj):
    local = next(
        (
            r["release_dates"]
            for r in obj.get("release_dates", {}).get("results", [])
            if r.get("iso_3166_1") == "IN"
        ),
        [],
    )
    releases = sorted(
        (r for r in local if r.get("release_date")), key=lambda r: r["release_date"]
    )
    primary = obj.get("release_date") or obj.get("first_air_date")
    regional = releases[0]["release_date"][:10] if releases else None
    certification = next(
        (r["certification"] for r in releases if r.get("certification")), ""
    )
    return {
        "india_release_date": regional,
        "release_date": primary or None,
        "certification": certification,
    }


def fetch(media_type, tmdb_id, dates_only=False):
    if type(tmdb_id) not in (int, str) or not re.fullmatch(
        r"[1-9][0-9]{0,9}", str(tmdb_id)
    ):
        raise ValueError("TMDB import requires a numeric tmdb_id")
    kind = {"movie": "movie", "series": "tv", "anime": "tv"}.get(media_type)
    if not kind:
        raise ValueError("Unknown media type")
    path = f"{kind}/{tmdb_id}"
    regional = "release_dates" if kind == "movie" else "content_ratings"
    obj = request(
        path,
        {
            "append_to_response": regional
            if dates_only
            else regional + ",credits,external_ids,videos,images",
            "include_image_language": "en,null",
        },
    )
    data = release_info(obj)
    if dates_only:
        return data
    credits = obj.get("credits", {})
    people = [
        {
            "name": p["name"],
            "character": p.get("character", ""),
            "profile_url": art(p.get("profile_path"), "w185"),
        }
        for p in credits.get("cast", [])[:500]
        if p.get("name")
    ]
    staff = [
        {
            "name": p["name"],
            "job": p["job"],
            "profile_url": art(p.get("profile_path"), "w185"),
        }
        for p in credits.get("crew", [])
        if p.get("job")
        in (
            "Director",
            "Writer",
            "Screenplay",
            "Producer",
            "Executive Producer",
            "Story",
        )
        and p.get("name")
    ][:500]
    companies = names(obj.get("production_companies", []))
    countries = names(obj.get("production_countries", []))
    votes = obj.get("vote_count")
    data.update(
        title=obj.get("title") or obj.get("name"),
        original_title=obj.get("original_title") or obj.get("original_name", ""),
        tagline=obj.get("tagline", ""),
        description=obj.get("overview", ""),
        runtime=obj.get("runtime") or next(iter(obj.get("episode_run_time", [])), None),
        release_status=obj.get("status", ""),
        vote_count=votes,
        rating=obj.get("vote_average") if votes else None,
        genres=names(obj.get("genres", [])),
        original_language=obj.get("original_language", ""),
        languages=names(obj.get("spoken_languages", []), "english_name"),
        production_companies=companies,
        production_countries=countries,
        country=", ".join(countries)[:150],
        imdb_id=obj.get("imdb_id")
        or obj.get("external_ids", {}).get("imdb_id")
        or None,
        poster_url=art(obj.get("poster_path"), "w500"),
        backdrop_url=art(obj.get("backdrop_path"), "w1280"),
        cast=[p["name"] for p in people[:64]],
        credits=people,
        crew=staff,
        creators=names(obj.get("created_by", [])),
    )
    if data["release_date"]:
        data["year"] = date.fromisoformat(data["release_date"]).year
    logos = obj.get("images", {}).get("logos", [])
    data["logo_url"] = next(
        (art(x.get("file_path"), "w500") for x in logos if x.get("file_path")), ""
    )
    data["trailer_url"] = next(
        (
            "https://www.youtube.com/watch?v=" + v["key"]
            for v in obj.get("videos", {}).get("results", [])
            if v.get("official")
            and v.get("site") == "YouTube"
            and v.get("type") == "Trailer"
            and re.fullmatch(r"[\w-]{11}", v.get("key", ""))
        ),
        "",
    )
    if kind == "tv":
        data["certification"] = next(
            (
                x["rating"]
                for x in obj.get("content_ratings", {}).get("results", [])
                if x.get("iso_3166_1") == "IN" and x.get("rating")
            ),
            "",
        )
        seasons = []
        for s in obj.get("seasons", [])[:200]:
            number = int(s["season_number"])
            season = request(f"{path}/season/{number}")
            episodes = [
                {
                    "number": e["episode_number"],
                    "title": e["name"],
                    "air_date": e.get("air_date") or None,
                    "description": e.get("overview", ""),
                    "image_url": art(e.get("still_path"), "w300"),
                    "runtime": e.get("runtime") or None,
                }
                for e in season.get("episodes", [])
                if e.get("name")
            ]
            seasons.append(
                {
                    "number": number,
                    "name": season.get("name", ""),
                    "description": season.get("overview", ""),
                    "air_date": season.get("air_date") or None,
                    "image_url": art(season.get("poster_path"), "w342"),
                    "episodes": episodes,
                }
            )
        data["seasons"] = seasons
    return data
