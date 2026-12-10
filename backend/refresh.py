"""Durable, update-only metadata refreshes processed by the existing single worker."""

import json
import os
import sqlite3
import time
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import Field, ValidationError

from . import tmdb
from .auth import current
from .catalog import detail, save
from .db import audit, database
from .models import Model, Number, Title

router = APIRouter(prefix="/api/admin/refresh", dependencies=[Depends(current)])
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


class Request(Model):
    ids: list[Number] = Field(default_factory=list, max_length=100)
    scope: Literal["selected", "catalog"] = "selected"


def enqueue(db, actor, kind, ids=None, retry=None):
    entry = db.execute(
        "INSERT INTO refresh_jobs(actor,kind) VALUES(?,?)", (actor, kind)
    ).lastrowid
    conditions = ["tmdb_id IS NOT NULL"]
    args = [entry]
    if ids is not None:
        conditions = ["id IN (SELECT value FROM json_each(?))"]
        args.append(json.dumps(ids))
    if retry:
        conditions = [
            "id IN (SELECT title_id FROM refresh_items WHERE job_id=? AND state='failed')"
        ]
        args.append(retry)
    if kind == "dates":
        conditions.append("media_type='movie'")
    db.execute(
        "INSERT INTO refresh_items(job_id,title_id,tmdb_id,media_type) SELECT ?,id,tmdb_id,media_type FROM titles WHERE "
        + " AND ".join(conditions),
        args,
    )
    if not db.execute(
        "SELECT 1 FROM refresh_items WHERE job_id=? LIMIT 1", (entry,)
    ).fetchone():
        db.execute("UPDATE refresh_jobs SET state='complete' WHERE id=?", (entry,))
    audit(db, actor, "Queue metadata refresh", entry)
    return {"id": entry}


@router.post("", status_code=202)
def submit(request: Request, user=Depends(current)):
    if not os.getenv("TMDB_TOKEN"):
        raise HTTPException(422, "TMDB is not configured")
    if request.scope == "selected" and not request.ids:
        raise HTTPException(422, "Select at least one title")
    with database(True) as db:
        return enqueue(
            db,
            user["username"],
            "metadata",
            request.ids if request.scope == "selected" else None,
        )


@router.get("")
def recent():
    with database() as db:
        return [
            dict(r)
            for r in db.execute("SELECT * FROM refresh_jobs ORDER BY id DESC LIMIT 30")
        ]


@router.get("/{entry}")
def progress(entry: int, page: int = Query(1, ge=1)):
    with database() as db:
        row = db.execute("SELECT * FROM refresh_jobs WHERE id=?", (entry,)).fetchone()
        if not row:
            raise HTTPException(404, "Refresh not found")
        counts = {"updated": 0, "failed": 0, "pending": 0} | dict(
            db.execute(
                "SELECT state,count(*) FROM refresh_items WHERE job_id=? GROUP BY state",
                (entry,),
            )
        )
        errors = [
            dict(r)
            for r in db.execute(
                "SELECT title_id,error FROM refresh_items WHERE job_id=? AND state='failed' ORDER BY title_id LIMIT 30 OFFSET ?",
                (entry, (page - 1) * 30),
            )
        ]
        return dict(row) | counts | {"total": sum(counts.values()), "errors": errors}


@router.post("/{entry}/retry")
def retry(entry: int, user=Depends(current)):
    with database(True) as db:
        row = db.execute(
            "SELECT kind FROM refresh_jobs WHERE id=? AND state='complete'", (entry,)
        ).fetchone()
        if not row:
            raise HTTPException(409, "Wait for the refresh to finish")
        return enqueue(db, user["username"], row[0], retry=entry)


def merge_seasons(old, new):
    """Retain local episodes, season membership and licensed episode sources."""
    result = {s["number"]: s for s in old}
    for s in new:
        previous = result.get(s["number"], {})
        episodes = {e["number"]: e for e in previous.get("episodes", [])}
        for e in s["episodes"]:
            episodes[e["number"]] = episodes.get(e["number"], {}) | e
        result[s["number"]] = (
            previous | s | {"episodes": [episodes[n] for n in sorted(episodes)]}
        )
    return [result[n] for n in sorted(result)]


def tick():
    with database() as db:
        work = db.execute("""SELECT i.*,j.kind FROM refresh_items i JOIN refresh_jobs j ON j.id=i.job_id
            WHERE i.state='pending' AND j.state='running' ORDER BY i.job_id,i.title_id LIMIT 1""").fetchone()
    if not work:
        return False
    entry, title_id = work["job_id"], work["title_id"]
    try:
        changes = tmdb.fetch(
            work["media_type"], work["tmdb_id"], work["kind"] == "dates"
        )
        with database(True) as db:
            obj = detail(db, title_id)
            if (obj["media_type"], obj["tmdb_id"]) != (
                work["media_type"],
                work["tmdb_id"],
            ):
                raise ValueError("Title identifier changed")
            editable = PROVIDER_FIELDS - set(obj.get("manual_overrides", []))
            if "cast" in obj.get("manual_overrides", []) and not obj.get("credits"):
                editable.discard("credits")
            merged = {k: v for k, v in obj.items() if k in Title.model_fields}
            for key in editable & changes.keys():
                merged[key] = (
                    merge_seasons(obj["seasons"], changes[key])
                    if key == "seasons"
                    else changes[key]
                )
            save(db, Title.model_validate(merged), title_id)
            db.execute(
                "UPDATE refresh_items SET state='updated' WHERE job_id=? AND title_id=?",
                (entry, title_id),
            )
    except (
        ValueError,
        KeyError,
        TypeError,
        HTTPException,
        sqlite3.IntegrityError,
    ) as exc:
        err = (
            "Invalid provider metadata"
            if isinstance(exc, (ValidationError, KeyError, TypeError))
            else str(exc)[:200]
        )
        with database(True) as db:
            db.execute(
                "UPDATE refresh_items SET state='failed',error=? WHERE job_id=? AND title_id=?",
                (err, entry, title_id),
            )
    with database(True) as db:
        if not db.execute(
            "SELECT 1 FROM refresh_items WHERE job_id=? AND state='pending' LIMIT 1",
            (entry,),
        ).fetchone():
            db.execute("UPDATE refresh_jobs SET state='complete' WHERE id=?", (entry,))
            audit(db, "worker", "Complete metadata refresh", entry)
    return True


def schedule():
    if not os.getenv("TMDB_TOKEN"):
        return
    now = int(time.time())
    with database(True) as db:
        row = db.execute(
            "SELECT next_run FROM worker_schedule WHERE name='release dates'"
        ).fetchone()
        if row and row[0] > now:
            return
        if (
            row
            and not db.execute(
                "SELECT 1 FROM refresh_jobs WHERE kind='dates' AND state='running'"
            ).fetchone()
        ):
            enqueue(db, "scheduler", "dates")
        db.execute(
            "INSERT OR REPLACE INTO worker_schedule VALUES('release dates',?)",
            (now + 86400,),
        )
