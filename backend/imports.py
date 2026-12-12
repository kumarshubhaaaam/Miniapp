"""Persistent import queue. One worker owns a data directory at a time."""

import csv
import fcntl
import io
import itertools
import json
import os
import sqlite3
import time
import uuid
from typing import Literal

from . import refresh, tmdb
from .playback import IMDB_ID
import ijson
from fastapi import APIRouter, Depends, HTTPException, Query, Request
from fastapi.responses import StreamingResponse
from pydantic import ValidationError

from .auth import current, rate
from .catalog import detail, identify, save
from .db import audit, database, directory, migrate
from .models import Title

router = APIRouter(prefix="/api/admin/imports", dependencies=[Depends(current)])
BATCH = 100
MAX_BYTES = 64 << 20
MAX_RECORDS = 200000
ARRAYS = ("genres", "languages", "categories", "collections", "seasons", "cast")


def spool(job_id):
    return directory() / f"import-{job_id}.upload"


def job(db, job_id):
    row = db.execute("SELECT * FROM jobs WHERE id=?", (job_id,)).fetchone()
    if not row:
        raise HTTPException(404, "Import not found")
    return dict(row)


@router.post("", status_code=202)
async def upload(
    request: Request,
    fmt: Literal["json", "csv"] = "json",
    mode: Literal["skip", "update"] = "skip",
    tmdb: bool = False,
    user=Depends(current),
):
    rate("upload:" + user["username"], 30, 300)
    if tmdb and not os.getenv("TMDB_TOKEN"):
        raise HTTPException(422, "Configure TMDB_TOKEN on the server")
    path = directory() / (uuid.uuid4().hex + ".part")
    try:
        size = 0
        with path.open("xb") as output:
            async for chunk in request.stream():
                size += len(chunk)
                if size > MAX_BYTES:
                    raise HTTPException(413, "Maximum upload size is 64 MiB")
                output.write(chunk)
        if not size:
            raise HTTPException(422, "Empty upload")
        with database(True) as db:
            entry = db.execute(
                "INSERT INTO jobs(actor,format,mode,enrich,state) VALUES(?,?,?,?,'validating')",
                (user["username"], fmt, mode, tmdb),
            ).lastrowid
            os.replace(path, spool(entry))
            audit(db, user["username"], "Upload import", entry)
        return {"id": entry}
    finally:
        path.unlink(missing_ok=True)


def records(file, fmt):
    if fmt == "csv":
        reader = csv.DictReader(
            io.TextIOWrapper(file, encoding="utf-8-sig", newline=""), strict=True
        )
        if not reader.fieldnames or len(set(reader.fieldnames)) != len(
            reader.fieldnames
        ):
            raise ValueError("CSV requires unique column names")
        for row in reader:
            yield {k: v for k, v in row.items() if v != ""}
    else:
        for byte in iter(lambda: file.read(1), b""):
            if not byte.isspace():
                if byte != b"[":
                    raise ValueError("Expected a JSON array")
                break
        file.seek(0)
        yield from ijson.items(file, "item", use_float=True)


def enrich(raw):
    return tmdb.fetch(raw.get("media_type", "movie"), raw.get("tmdb_id")) | raw


def lookup_import_imdb(tmdb_id):
    remote = tmdb.request(f"movie/{tmdb_id}")
    imdb_id = remote.get("imdb_id")
    if remote.get("id") == tmdb_id and isinstance(imdb_id, str) and IMDB_ID.fullmatch(imdb_id):
        return imdb_id
    return None


def normalize(raw, tmdb=False, *, json_movie=False):
    if not isinstance(raw, dict):
        raise ValueError("Each record must be an object")
    raw = dict(raw)
    for key in ARRAYS:
        if isinstance(raw.get(key), str):
            value = raw[key].strip()
            raw[key] = (
                json.loads(value)
                if value.startswith("[") or key == "seasons"
                else [s.strip() for s in value.split("|") if s.strip()]
            )
    model = Title.model_validate(enrich(raw) if tmdb else raw)
    # JSON imports are operator-selected movies. Resolve missing IMDb metadata
    # through the official metadata API only; never look up playback URLs.
    if (json_movie and model.media_type == "movie" and not model.imdb_id
            and model.tmdb_id and not tmdb and os.getenv("TMDB_TOKEN")):
        try:
            imdb_id = lookup_import_imdb(model.tmdb_id)
            if imdb_id:
                model.imdb_id = imdb_id
        except (ValueError, TypeError, AttributeError):
            pass  # Keep valid imports usable with the configured TMDB backup.
    return model


def message(exc):
    if isinstance(exc, ValidationError):
        return ", ".join(
            ".".join(map(str, e["loc"])) + " " + e["msg"]
            for e in exc.errors(include_input=False)
        )[:500]
    return str(exc)[:500]


def preview(meta):
    entry = meta["id"]
    with spool(entry).open("rb") as file:
        rows = enumerate(records(file, meta["format"]), 1)
        # Persisted row numbers are also restart checkpoints.
        next(itertools.islice(rows, meta["total"], meta["total"]), None)
        for batch in itertools.batched(rows, BATCH):
            prepared = []
            for n, raw in batch:
                if meta["enrich"]:
                    with database() as db:
                        if job(db, entry)["state"] != "validating":
                            return
                if n > MAX_RECORDS:
                    raise ValueError("Maximum 200,000 records per job")
                try:
                    model = normalize(raw, meta["enrich"], json_movie=meta["format"] == "json")
                    data = model.model_dump(mode="json", exclude_unset=True)
                    data["media_type"] = model.media_type
                    identity = json.dumps(
                        [
                            data["media_type"],
                            data.get("tmdb_id")
                            or data.get("imdb_id")
                            or [data["title"].casefold(), data.get("year")],
                        ]
                    )
                    prepared.append((n, data, "pending", "", identity))
                except (ValueError, TypeError, KeyError) as exc:
                    prepared.append((n, raw, "failed", message(exc), None))
            with database(True) as db:
                if job(db, entry)["state"] != "validating":
                    return
                failed = 0
                for n, data, state, error, identity in prepared:
                    if state == "pending":
                        try:
                            if (
                                data.get("source_id")
                                and not db.execute(
                                    "SELECT 1 FROM sources WHERE id=?",
                                    (data["source_id"],),
                                ).fetchone()
                            ):
                                raise ValueError("Unknown media source")
                            duplicate = (
                                identify(db, data)
                                or db.execute(
                                    "SELECT 1 FROM import_rows WHERE job_id=? AND identity=? LIMIT 1",
                                    (entry, identity),
                                ).fetchone()
                            )
                            error = "Existing identifier" if duplicate else ""
                        except ValueError as exc:
                            state, error = "failed", message(exc)
                    failed += state == "failed"
                    db.execute(
                        "INSERT INTO import_rows VALUES(?,?,?,?,?,?)",
                        (entry, n, json.dumps(data), state, error, identity),
                    )
                db.execute(
                    "UPDATE jobs SET total=total+?,failed=failed+? WHERE id=?",
                    (len(batch), failed, entry),
                )
    with database(True) as db:
        db.execute(
            "UPDATE jobs SET state='preview' WHERE id=? AND state='validating'",
            (entry,),
        )
    spool(entry).unlink(missing_ok=True)


def apply_batch(entry):
    with database(True) as db:
        meta = job(db, entry)
        if meta["state"] != "running":
            return
        rows = db.execute(
            "SELECT * FROM import_rows WHERE job_id=? AND state='pending' ORDER BY n LIMIT ?",
            (entry, BATCH),
        ).fetchall()
        if not rows:
            db.execute("UPDATE jobs SET state='complete' WHERE id=?", (entry,))
            audit(db, meta["actor"], "Complete import", entry)
            return
        counts = dict(created=0, updated=0, skipped=0, failed=0)
        for row in rows:
            error = ""
            db.execute("SAVEPOINT record")
            try:
                model = Title.model_validate_json(row["data"])
                existing = identify(db, model.model_dump())
                if existing and meta["mode"] == "skip":
                    state = "skipped"
                else:
                    if existing:
                        current_data = detail(db, existing)
                        retained = {
                            k: v
                            for k, v in current_data.items()
                            if k in Title.model_fields
                        }
                        supplied = model.model_dump(exclude_unset=True)
                        model = Title.model_validate(retained | supplied)
                    json_movie = meta["format"] == "json" and model.media_type == "movie"
                    entry_id = save(db, model, existing, added_via="manual" if json_movie else "automatic")
                    # Only explicit JSON update jobs change the origin of existing titles.
                    if json_movie and existing:
                        db.execute("UPDATE titles SET added_via='manual' WHERE id=?", (entry_id,))
                    state = "updated" if existing else "created"
            except (ValueError, sqlite3.IntegrityError) as exc:
                db.execute("ROLLBACK TO record")
                state, error = "failed", message(exc)
            db.execute("RELEASE record")
            db.execute(
                "UPDATE import_rows SET state=?,error=? WHERE job_id=? AND n=?",
                (state, error, entry, row["n"]),
            )
            counts[state] += 1
        db.execute(
            "UPDATE jobs SET processed=processed+?,created=created+?,updated=updated+?,skipped=skipped+?,failed=failed+? WHERE id=?",
            (len(rows), *counts.values(), entry),
        )


def tick():
    with database() as db:
        row = db.execute(
            "SELECT * FROM jobs WHERE state IN ('validating','running') ORDER BY id LIMIT 1"
        ).fetchone()
    if not row:
        return False
    try:
        if row["state"] == "validating":
            preview(dict(row))
        else:
            apply_batch(row["id"])
    except (ValueError, ijson.JSONError, csv.Error, OSError, OverflowError) as exc:
        with database(True) as db:
            db.execute(
                "UPDATE jobs SET state='failed',error=? WHERE id=? AND state IN ('validating','running')",
                (message(exc), row["id"]),
            )
        spool(row["id"]).unlink(missing_ok=True)
    return True


@router.get("")
def history(page: int = Query(1, ge=1)):
    with database() as db:
        return [
            dict(r)
            for r in db.execute(
                "SELECT * FROM jobs ORDER BY id DESC LIMIT 40 OFFSET ?",
                ((page - 1) * 40,),
            )
        ]


@router.get("/{entry}")
def progress(entry: int, page: int = Query(1, ge=1), failed: bool = False):
    with database() as db:
        meta = job(db, entry)
        where = " AND state='failed'" if failed else ""
        meta["rows"] = [
            dict(r)
            for r in db.execute(
                "SELECT n,state,error,CASE WHEN json_type(data)='object' THEN json_extract(data,'$.title') END AS title FROM import_rows WHERE job_id=?"
                + where
                + " ORDER BY n LIMIT 30 OFFSET ?",
                (entry, (page - 1) * 30),
            )
        ]
        return meta


@router.post("/{entry}/{action}")
def control(
    entry: int, action: Literal["start", "cancel", "retry"], user=Depends(current)
):
    with database(True) as db:
        meta = job(db, entry)
        result = entry
        if action == "start" and meta["state"] == "preview":
            db.execute(
                "UPDATE jobs SET state='running',processed=failed WHERE id=?", (entry,)
            )
        elif action == "cancel" and meta["state"] in (
            "validating",
            "preview",
            "running",
        ):
            db.execute("UPDATE jobs SET state='cancelled' WHERE id=?", (entry,))
            spool(entry).unlink(missing_ok=True)
        elif (
            action == "retry"
            and meta["state"] in ("complete", "failed", "cancelled")
            and meta["failed"]
        ):
            result = db.execute(
                "INSERT INTO jobs(actor,format,mode,enrich,state) VALUES(?,'json',?,?,'validating')",
                (user["username"], meta["mode"], meta["enrich"]),
            ).lastrowid
            with spool(result).open("w") as file:
                file.write("[")
                for i, row in enumerate(
                    db.execute(
                        "SELECT data FROM import_rows WHERE job_id=? AND state='failed' ORDER BY n",
                        (entry,),
                    )
                ):
                    if i:
                        file.write(",")
                    file.write(row[0])
                file.write("]")
        else:
            raise HTTPException(409, "Action unavailable in this state")
        audit(db, user["username"], action + " import", entry)
        return {"id": result}


@router.get("/{entry}/report")
def report(entry: int):
    with database() as db:
        job(db, entry)

    def chunks():
        with database() as db:
            yield "["
            for i, row in enumerate(
                db.execute(
                    "SELECT n,state,error,data FROM import_rows WHERE job_id=? ORDER BY n",
                    (entry,),
                )
            ):
                yield ("," if i else "") + json.dumps(
                    dict(row) | {"data": json.loads(row["data"])}
                )
            yield "]"

    return StreamingResponse(
        chunks(),
        media_type="application/json",
        headers={"Content-Disposition": f'attachment; filename="import-{entry}.json"'},
    )


if __name__ == "__main__":
    migrate()
    with (directory() / "worker.lock").open("w") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        if os.getenv("NX_SEED_TOP_ANIME", "0").lower() in {"1", "true", "yes", "on"}:
            from .seed_anime import seed
            print("Anime catalog seed:", seed(), flush=True)
        if os.getenv("NX_SEED_INDIA_SERIES", "0").lower() in {"1", "true", "yes", "on"}:
            try:
                from .seed_series import seed as seed_series
                print("Indian series seed:", seed_series(), flush=True)
            except Exception as exc:  # the worker must keep running without it
                print("Indian series seed failed:", exc, flush=True)
        next_schedule = 0
        while True:
            if time.monotonic() >= next_schedule:
                refresh.schedule()
                next_schedule = time.monotonic() + 60
            imported = tick()
            refreshed = refresh.tick()
            if not imported and not refreshed:
                time.sleep(0.4)
