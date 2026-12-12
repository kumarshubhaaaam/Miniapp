import os
from typing import Annotated, Literal
from fastapi import APIRouter, Depends, HTTPException, Query, Header
from pydantic import Field, field_validator

from . import ads, movie_lookup
from .auth import current
from .catalog import Filters, detail, identify, listing, save
from .refresh import PROVIDER_FIELDS
from .db import audit, database
from .models import Group, Model, Number, Section, Source, Title, URL, https_url
from .playback import normalized_primary_base

router = APIRouter(prefix="/api/admin", dependencies=[Depends(current)])


@router.get("/dashboard")
def dashboard():
    with database() as db:
        counts = {
            k: 0 for k in ("movie", "series", "anime", "published", "draft", "featured")
        }
        for key in ("media_type", "status"):
            counts.update(
                dict(db.execute(f"SELECT {key},count(*) FROM titles GROUP BY {key}"))
            )
        counts["featured"] = db.execute(
            "SELECT count(*) FROM titles WHERE featured=1"
        ).fetchone()[0]
        counts["recent_imports"] = db.execute(
            "SELECT count(*) FROM jobs WHERE created_at>=datetime('now','-7 days')"
        ).fetchone()[0]
        counts["failed_imports"] = db.execute(
            "SELECT count(*) FROM jobs WHERE state='failed' OR failed>0"
        ).fetchone()[0]
        return counts


def require_tmdb():
    if not os.getenv("TMDB_TOKEN"):
        raise HTTPException(503, "TMDB is not configured")


@router.get("/tmdb/movies")
def search_movies(q: str = Query(min_length=2, max_length=150), page: int = Query(1, ge=1, le=2000)):
    require_tmdb()
    return movie_lookup.search(q, page)


@router.get("/tmdb/movies/{tmdb_id}")
def lookup_movie(tmdb_id: Number):
    require_tmdb()
    model = movie_lookup.movie(tmdb_id)
    with database() as db:
        entry = identify(db, model.model_dump())
        status = db.execute("SELECT status FROM titles WHERE id=?", (entry,)).fetchone() if entry else None
    return {"imdb_id": model.imdb_id, "entry": entry, "status": status[0] if status else None}


@router.post("/tmdb/movies/{tmdb_id}", status_code=201)
def add_movie_draft(tmdb_id: Number, user=Depends(current)):
    require_tmdb()
    model = movie_lookup.movie(tmdb_id)
    with database(True) as db:
        if identify(db, model.model_dump()):
            raise HTTPException(409, "Movie already exists in the catalog")
        entry = save(db, model, added_via="manual")
        audit(db, user["username"], "Create title", entry)
        return detail(db, entry)


@router.get("/titles")
def titles(f: Annotated[Filters, Query()]):
    with database() as db:
        return listing(db, f, False)


@router.get("/titles/{entry}")
def get_title(entry: int):
    with database() as db:
        return detail(db, entry)


@router.post("/titles", status_code=201)
def create(model: Title, user=Depends(current)):
    with database(True) as db:
        if model.media_type == "movie":
            existing = identify(db, model.model_dump())
            if not existing and not (model.tmdb_id or model.imdb_id):
                existing = db.execute(
                    "SELECT 1 FROM titles WHERE media_type='movie' AND lower(trim(title))=lower(trim(?)) "
                    "AND coalesce(year,0)=? LIMIT 1", (model.title, model.year or 0)
                ).fetchone()
            if existing:
                raise HTTPException(409, "Movie already exists in the catalog")
        entry = save(db, model, added_via="manual")
        audit(db, user["username"], "Create title", entry)
        return detail(db, entry)


@router.put("/titles/{entry}")
def edit(
    entry: int,
    model: Title,
    if_match: Annotated[str | None, Header()] = None,
    user=Depends(current),
):
    with database(True) as db:
        if if_match and detail(db, entry)["updated_at"] != if_match:
            raise HTTPException(
                409, "Title changed since opening. Reopen the editor to review it."
            )
        previous = detail(db, entry)
        locks = set(
            model.manual_overrides
            if "manual_overrides" in model.model_fields_set
            else previous.get("manual_overrides", [])
        )
        if locks - PROVIDER_FIELDS:
            raise HTTPException(422, "Unknown metadata override")
        updated = model.model_dump(mode="json")
        locks.update(
            k
            for k in PROVIDER_FIELDS & model.model_fields_set
            if previous.get(
                k, Title.model_fields[k].get_default(call_default_factory=True)
            )
            != updated[k]
        )
        model = Title.model_validate(
            {k: v for k, v in previous.items() if k in Title.model_fields}
            | model.model_dump(exclude_unset=True)
        )
        model.manual_overrides = sorted(locks)
        save(db, model, entry)
        audit(db, user["username"], "Edit title", entry)
        return detail(db, entry)


class Bulk(Model):
    ids: list[Number] = Field(min_length=1, max_length=100)
    action: Literal[
        "publish", "unpublish", "feature", "unfeature", "delete", "duplicate"
    ]


@router.post("/actions")
def bulk(data: Bulk, user=Depends(current)):
    with database(True) as db:
        for entry in set(data.ids):
            obj = detail(db, entry)
            if data.action == "duplicate":
                model = Title.model_validate(
                    {k: v for k, v in obj.items() if k in Title.model_fields}
                )
                model.tmdb_id = model.imdb_id = None
                model.status, model.featured = "draft", False
                suffix = 1
                while True:
                    model.title = f"{obj['title'][:280]} (copy {suffix})"
                    if not db.execute(
                        "SELECT 1 FROM titles WHERE title=? AND media_type=?",
                        (model.title, model.media_type),
                    ).fetchone():
                        break
                    suffix += 1
                save(db, model, added_via="manual")
            elif data.action == "delete":
                db.execute("DELETE FROM titles WHERE id=?", (entry,))
            else:
                column, value = {
                    "publish": ("status", "published"),
                    "unpublish": ("status", "draft"),
                    "feature": ("featured", 1),
                    "unfeature": ("featured", 0),
                }[data.action]
                db.execute(
                    f"UPDATE titles SET {column}=?,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?",
                    (value, entry),
                )
            audit(db, user["username"], data.action + " title", entry)
    return {"ok": True}


# These table names and field lists come exclusively from validated application models.
def resource(db, table, obj, entry, actor):
    data = obj.model_dump()
    if entry is None:
        entry = db.execute(
            f"INSERT INTO {table}({','.join(data)}) VALUES({','.join('?' for _ in data)})",
            list(data.values()),
        ).lastrowid
    else:
        if not db.execute(
            f"UPDATE {table} SET {','.join(k + '=?' for k in data)} WHERE id=?",
            [*data.values(), entry],
        ).rowcount:
            raise HTTPException(404, "Item not found")
    audit(db, actor, "Save " + table, entry)
    return {"id": entry}


@router.post("/groups")
@router.put("/groups/{entry}")
def group(model: Group, entry: int | None = None, user=Depends(current)):
    with database(True) as db:
        return resource(db, "groups", model, entry, user["username"])


@router.post("/sources")
@router.put("/sources/{entry}")
def source(model: Source, entry: int | None = None, user=Depends(current)):
    with database(True) as db:
        return resource(db, "sources", model, entry, user["username"])


@router.post("/sections")
@router.put("/sections/{entry}")
def section(model: Section, entry: int | None = None, user=Depends(current)):
    with database(True) as db:
        return resource(db, "sections", model, entry, user["username"])


@router.get("/resources/{table}")
def resources(
    table: Literal["groups", "sources", "sections"],
    page: int = Query(1, ge=1),
    kind: Literal["categories", "collections", ""] = "",
    q: str = Query("", max_length=100),
):
    where = " WHERE kind=?" if kind and table == "groups" else ""
    args = [kind] if where else []
    if q:
        where += (" AND " if where else " WHERE ") + "instr(lower(name),lower(?))>0"
        args.append(q)
    order = "position,id" if table == "sections" else "name,id"
    with database() as db:
        return {
            "items": [
                dict(r)
                for r in db.execute(
                    f"SELECT * FROM {table}{where} ORDER BY {order} LIMIT 100 OFFSET ?",
                    [*args, (page - 1) * 100],
                )
            ],
            "total": db.execute(
                f"SELECT count(*) FROM {table}{where}", args
            ).fetchone()[0],
        }


@router.delete("/resources/{table}/{entry}")
def remove(
    table: Literal["groups", "sources", "sections"], entry: int, user=Depends(current)
):
    with database(True) as db:
        if (
            table == "sources"
            and db.execute(
                "SELECT 1 FROM titles WHERE json_extract(metadata,'$.source_id')=? LIMIT 1",
                (entry,),
            ).fetchone()
        ):
            raise HTTPException(409, "This source is assigned to a title")
        if not db.execute(f"DELETE FROM {table} WHERE id=?", (entry,)).rowcount:
            raise HTTPException(404, "Item not found")
        audit(db, user["username"], "Delete " + table, entry)
    return {"ok": True}


class Settings(Model):
    hero_autoplay: bool = True
    hero_interval_ms: int = Field(default=6000, ge=2000, le=60000)
    countdown_enabled: bool = True
    # OFF by default: a public search never adds titles to the catalog unless the admin turns this on.
    auto_add_on_search: bool = False
    # Monetag ads. They only ever run inside the Telegram Mini App, never in a normal browser.
    ads_enabled: bool = False
    ads_zone_id: str = Field(default="", max_length=12, pattern=r"^[0-9]*$")
    # Main site: at most one ad per visitor every N hours.
    ads_site_hours: float = Field(default=10, ge=0.1, le=720)
    # File-share page (/tg): one ad every N files a visitor receives.
    ads_every_files: int = Field(default=3, ge=1, le=100)
    footer_text: str = Field(
        max_length=160, default="Decrypted Stream Discovery Platform"
    )
    support_url: URL = ""
    discord_url: URL = ""
    social_url: URL = ""
    embed_template: str = Field(default="", max_length=500)
    imdb_embed_template: str = Field(default="", max_length=500)
    primary_embed_base: str = Field(default="", max_length=500)
    series_embed_template: str = Field(default="", max_length=500)

    @field_validator("primary_embed_base")
    @classmethod
    def check_primary_embed_base(cls, value):
        base = normalized_primary_base(value)
        if value and not base:
            raise ValueError("Use a public HTTPS base URL without a query or fragment")
        return base

    @field_validator("imdb_embed_template")
    @classmethod
    def check_imdb_embed_template(cls, value):
        value = value.strip()
        if value:
            if "{imdb_id}" not in value:
                raise ValueError("Include {imdb_id}, e.g. https://example.com/{imdb_id}")
            https_url(value.replace("{imdb_id}", "tt1234567"))
        return value

    @field_validator("series_embed_template")
    @classmethod
    def check_series_embed_template(cls, value):
        value = value.strip()
        if value:
            if not all(f in value for f in ("{tmdb_id}", "{season}", "{episode}")):
                raise ValueError("Include {tmdb_id}, {season} and {episode}, e.g. https://example.com/embed/{tmdb_id}/{season}/{episode}")
            https_url(value.replace("{tmdb_id}", "1").replace("{season}", "1").replace("{episode}", "1"))
        return value

    @field_validator("embed_template")
    @classmethod
    def check_embed_template(cls, value):
        value = value.strip()
        if value:
            if "{tmdb_id}" not in value:
                raise ValueError("Include {tmdb_id}, e.g. https://example.com/embed/{tmdb_id}")
            https_url(value.replace("{tmdb_id}", "1"))
        return value


def settings(db):
    return Settings.model_validate(
        {
            k: normalized_primary_base(v) if k == "primary_embed_base" else v
            for k, v in db.execute("SELECT key,value FROM settings")
            if k in Settings.model_fields
        }
    ).model_dump()


PRIVATE_SETTINGS = ("embed_template", "imdb_embed_template", "primary_embed_base", "series_embed_template")


def public_settings(db):
    """Settings that are safe to show every visitor (never the player URL templates)."""
    values = {k: v for k, v in settings(db).items() if k not in PRIVATE_SETTINGS}
    if not ads.allowed():  # no popup / Monetag ads unless NX_ADS_ALLOWED=1
        values |= {"ads_enabled": False, "ads_zone_id": ""}
    return values


@router.get("/settings")
def read_settings():
    with database() as db:
        return settings(db) | {"tmdb_configured": bool(os.getenv("TMDB_TOKEN"))}


@router.put("/settings")
def write_settings(model: Settings, user=Depends(current)):
    with database(True) as db:
        db.executemany(
            "INSERT OR REPLACE INTO settings VALUES(?,?)",
            model.model_dump(exclude_unset=True).items(),
        )
        audit(db, user["username"], "Update settings", "Site")
    return {"ok": True}


@router.get("/audit")
def audit_logs(page: int = Query(1, ge=1)):
    with database() as db:
        return [
            dict(r)
            for r in db.execute(
                "SELECT * FROM audit ORDER BY id DESC LIMIT 50 OFFSET ?",
                ((page - 1) * 50,),
            )
        ]
