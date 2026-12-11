import json
from datetime import datetime, timezone
from typing import Annotated, Literal

from fastapi import HTTPException
from pydantic import Field

from . import slugs
from .models import Model

COLUMNS = "media_type tmdb_id imdb_id title year rating release_date status featured display_order".split()
SUMMARY = """id,slug,media_type,title,year,rating,status,featured,display_order,
json_extract(metadata,'$.poster_url') AS poster_url,
json_extract(metadata,'$.backdrop_url') AS backdrop_url"""
TODAY = "date('now','+5 hours','+30 minutes')"
UPCOMING = f"(media_type='movie' AND coalesce(effective_release>{TODAY},0))"
SUMMARY += f",effective_release,{UPCOMING} AS upcoming"


INDIA_LANGS = "'Hindi','Tamil','Telugu','Malayalam','Kannada','Bengali','Marathi','Punjabi','Gujarati','Bhojpuri'"
SOUTH_LANGS = "'Tamil','Telugu','Malayalam','Kannada'"
INDIA = (
    "(coalesce(json_extract(metadata,'$.country'),'') LIKE '%India%'"
    " OR EXISTS(SELECT 1 FROM json_each(metadata,'$.production_countries') WHERE value='India' COLLATE NOCASE)"
    f" OR EXISTS(SELECT 1 FROM json_each(metadata,'$.languages') WHERE value IN ({INDIA_LANGS}) COLLATE NOCASE))"
)
INDIA_SHARE = 0.8  # home page rails: 80% India, 20% rest of world

SORT = {
    "order": "display_order,id",
    "title": "title,id",
    "newest": "effective_release DESC,id",
    "oldest": "effective_release IS NULL,effective_release ASC,id",
    "rating": "rating DESC,id",
    "recent": "id DESC",
}


class Filters(Model):
    page: Annotated[int, Field(ge=1, le=1000000)] = 1
    size: Annotated[int, Field(ge=1, le=100)] = 32
    q: Annotated[str, Field(max_length=150)] = ""
    media_type: Literal["movie", "series", "anime", ""] = ""
    status: Literal["draft", "published", ""] = ""
    sort: Literal["order", "title", "newest", "oldest", "rating", "recent"] = "order"
    group_id: int | None = None
    genre: Annotated[str, Field(max_length=100)] = ""
    year: int | None = None
    release_status: Annotated[str, Field(max_length=80)] = ""
    season: Literal["", "WINTER", "SPRING", "SUMMER", "FALL"] = ""
    min_rating: Annotated[float, Field(ge=0, le=10)] | None = None
    featured: bool | None = None
    ids: Annotated[
        str, Field(pattern=r"^(?:[1-9][0-9]{0,11}(?:,[1-9][0-9]{0,11}){0,199})?$")
    ] = ""
    trailers: bool = False
    upcoming: bool | None = None
    section: int | None = None


def identify(db, data):
    matches = set()
    for key in ("tmdb_id", "imdb_id"):
        if data.get(key):
            row = db.execute(
                f"SELECT id FROM titles WHERE media_type=? AND {key}=?",
                (data["media_type"], data[key]),
            ).fetchone()
            if row:
                matches.add(row[0])
    if len(matches) > 1:
        raise ValueError("External IDs identify different titles")
    if matches:
        return matches.pop()
    row = db.execute(
        """SELECT id FROM titles WHERE media_type=? AND lower(trim(title))=lower(trim(?))
                        AND coalesce(year,0)=? AND tmdb_id IS NULL AND imdb_id IS NULL""",
        (data["media_type"], data["title"], data.get("year") or 0),
    ).fetchone()
    return row[0] if row else None


def save(db, model, entry=None, *, added_via="legacy"):
    data = model.model_dump(mode="json")
    if (
        data["source_id"]
        and not db.execute(
            "SELECT 1 FROM sources WHERE id=?", (data["source_id"],)
        ).fetchone()
    ):
        raise ValueError("Unknown media source")
    values = [data.pop(k) for k in COLUMNS]
    groups = {k: data.pop(k) for k in ("categories", "collections")}
    now = datetime.now(timezone.utc).isoformat(timespec="microseconds")
    fields = [*COLUMNS, "metadata", "updated_at"]
    values += [json.dumps(data, ensure_ascii=False), now]
    if entry is None:
        fields.extend(("created_at", "added_via"))
        entry = db.execute(
            f"INSERT INTO titles({','.join(fields)}) VALUES({','.join('?' for _ in fields)})",
            [*values, now, added_via],
        ).lastrowid
        slugs.assign(db, entry)
    else:
        if not db.execute(
            f"UPDATE titles SET {','.join(k + '=?' for k in fields)} WHERE id=?",
            [*values, entry],
        ).rowcount:
            raise HTTPException(404, "Title not found")
        db.execute("DELETE FROM membership WHERE title_id=?", (entry,))
    for kind, names in groups.items():
        for name in names:
            db.execute(
                "INSERT OR IGNORE INTO groups(kind,name) VALUES(?,?)", (kind, name)
            )
            db.execute(
                """INSERT OR IGNORE INTO membership SELECT ?,id FROM groups WHERE kind=? AND name=?""",
                (entry, kind, name),
            )
    return entry


def detail(db, entry, public=False):
    row = db.execute(
        "SELECT * FROM titles WHERE id=?"
        + (" AND status='published'" if public else ""),
        (entry,),
    ).fetchone()
    if not row:
        raise HTTPException(404, "Title not found")
    data = dict(row)
    data.update(json.loads(data.pop("metadata")))
    data["upcoming"] = bool(
        db.execute(
            "SELECT " + UPCOMING + " FROM titles WHERE id=?", (entry,)
        ).fetchone()[0]
    )
    data["featured"] = bool(data["featured"])
    if "manual_overrides" not in data:
        legacy = db.execute(
            "SELECT fields FROM legacy_overrides WHERE title_id=?", (entry,)
        ).fetchone()
        data["manual_overrides"] = json.loads(legacy[0]) if legacy else []
    if public:
        data.pop("manual_overrides", None)
    data.update(categories=[], collections=[])
    for g in db.execute(
        "SELECT kind,name FROM groups JOIN membership ON group_id=id WHERE title_id=? ORDER BY name",
        (entry,),
    ):
        data[g["kind"]].append(g["name"])
    if public and data["source_id"]:
        source = db.execute(
            "SELECT url FROM sources WHERE id=?", (data["source_id"],)
        ).fetchone()
        if source:
            data["playback_url"] = source[0]
    if public and data["upcoming"]:
        data["playback_url"] = ""
        for season in data.get("seasons", []):
            for episode in season.get("episodes", []):
                episode["playback_url"] = ""
    return data


def listing(db, filters, public=True, section=None, home=False, india=None):
    f = filters
    where, args = [], []

    def add(sql, *params):
        where.append(sql)
        args.extend(params)

    sort = f.sort
    if f.section:
        section = db.execute(
            "SELECT * FROM sections WHERE id=? AND visible=1", (f.section,)
        ).fetchone()
        if not section:
            raise HTTPException(404, "Section not found")
    if section:
        source = section["source"]
        if source in ("hero", "featured"):
            add("featured=1")
        elif source in ("movie", "series", "anime"):
            add("media_type=?", source)
        elif source in ("latest", "upcoming"):
            add(UPCOMING if source == "upcoming" else f"effective_release<={TODAY}")
            sort = "newest" if source == "latest" else "upcoming"
        elif source == "group":
            add(
                "id IN(SELECT title_id FROM membership WHERE group_id=?)",
                section["group_id"],
            )
        elif source == "trending":
            sort = "rating"
        elif source == "india_hindi":
            add("media_type='movie'")
            add(f"EXISTS(SELECT 1 FROM json_each(metadata,'$.languages') WHERE value='Hindi' COLLATE NOCASE)")
            sort = "rating"
        elif source == "india_south":
            add("media_type='movie'")
            add(f"EXISTS(SELECT 1 FROM json_each(metadata,'$.languages') WHERE value IN ({SOUTH_LANGS}) COLLATE NOCASE)")
            sort = "rating"
        elif source == "india_series":
            add("media_type='series'")
            add(INDIA)
            sort = "rating"
        if source in ("trending", "movie", "series", "anime", "latest", "india_hindi", "india_south", "india_series"):
            add("NOT " + UPCOMING)
    if india is not None:
        add(INDIA if india else "NOT " + INDIA)
    if f.upcoming is not None:
        add(UPCOMING + "=?", int(f.upcoming))
    if public or f.status:
        add("status=?", "published" if public else f.status)
    for key in ("media_type", "year", "featured"):
        value = getattr(f, key)
        if value is not None and value != "":
            add(key + "=?", value)
    if f.ids:
        ids = [int(v) for v in f.ids.split(",")]
        add("id IN(" + ",".join("?" for _ in ids) + ")", *ids)
    if f.trailers:
        add("json_extract(metadata,'$.trailer_url') != ''")
    if f.release_status:
        add("upper(replace(json_extract(metadata,'$.release_status'),' ','_'))=?", f.release_status.upper())
    if f.season:
        quarter = ("WINTER", "SPRING", "SUMMER", "FALL").index(f.season)
        add("cast(strftime('%m',effective_release) as integer) between ? and ?", quarter*3+1, quarter*3+3)
    if f.min_rating is not None:
        add("rating>=?", f.min_rating)
    if f.group_id:
        add("id IN(SELECT title_id FROM membership WHERE group_id=?)", f.group_id)
    if f.genre:
        add(
            "EXISTS(SELECT 1 FROM json_each(metadata,'$.genres') WHERE value=? COLLATE NOCASE)",
            f.genre,
        )
    if f.q:
        if len(f.q) >= 3:
            add(
                "id IN(SELECT rowid FROM title_search WHERE title_search MATCH ?)",
                '"' + f.q.replace('"', '""') + '"',
            )
        else:
            add("instr(lower(title),lower(?))>0", f.q)
    clause = " FROM titles" + (" WHERE " + " AND ".join(where) if where else "")
    total = db.execute("SELECT count(*)" + clause, args).fetchone()[0]
    columns = SUMMARY
    if home and section["source"] == "hero":
        columns += """,
        json_extract(metadata,'$.description') AS description,json_extract(metadata,'$.logo_url') AS logo_url,
        (coalesce(json_extract(metadata,'$.playback_url'),'')!='' OR json_extract(metadata,'$.source_id') IS NOT NULL) AS playable"""
    order = "effective_release,id" if sort == "upcoming" else SORT[sort]
    rows = db.execute(
        "SELECT " + columns + clause + " ORDER BY " + order + " LIMIT ? OFFSET ?",
        [*args, f.size, (f.page - 1) * f.size],
    )
    return dict(items=[dict(r) for r in rows], total=total, page=f.page, size=f.size)


def mixed(db, section, size):
    """Home rail: ~80% India, ~20% rest of world (every 5th card is non-India)."""
    want_in = max(1, round(size * INDIA_SHARE))
    ind = listing(db, Filters(size=want_in), section=section, home=True, india=True)["items"]
    want_out = size - min(len(ind), want_in)
    oth = listing(db, Filters(size=want_out), section=section, home=True, india=False)["items"] if want_out > 0 else []
    if len(ind) < want_in:  # not enough India titles: fill with others
        oth = listing(db, Filters(size=size - len(ind)), section=section, home=True, india=False)["items"]
    out = []
    while ind or oth:
        out.extend(ind[:4])
        ind = ind[4:]
        if oth:
            out.append(oth.pop(0))
        elif not ind:
            break
    return dict(items=out[:size], total=len(out), page=1, size=size)


def related(db, entry):
    title = detail(db, entry, True)
    genres = json.dumps(title.get("genres", []))
    used = [entry]
    sections = []
    for name, kind in (
        ("More Like This", title["media_type"]),
        ("Related Movies", "movie"),
        ("Related Series", "series"),
    ):
        rows = db.execute(
            "SELECT "
            + SUMMARY
            + """, (SELECT count(*) FROM json_each(metadata,'$.genres') g
            WHERE g.value COLLATE NOCASE IN (SELECT value FROM json_each(?))) AS overlap
            FROM titles WHERE status='published' AND media_type=? AND NOT """
            + UPCOMING
            + " AND id NOT IN (SELECT value FROM json_each(?)) AND overlap>0 ORDER BY overlap DESC,rating DESC,display_order,id LIMIT 8",
            (genres, kind, json.dumps(used)),
        ).fetchall()
        if rows:
            used.extend(r["id"] for r in rows)
            sections.append(
                {"name": name, "total": len(rows), "items": [dict(r) for r in rows]}
            )
    return sections
