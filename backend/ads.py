"""Monetag ads for the Telegram Mini App. All switches live in Admin > Monetization.

One finished ad unlocks the current item plus N more (N is set per place: watch / files).
The ledger is kept in its own ads.sqlite so ad events never reset the catalog cache.
"""
import hmac
import os
import re
import secrets
import sqlite3
import time
from contextlib import contextmanager

from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse

from .db import database, directory

router = APIRouter(prefix="/api/ads")
SDK_HOSTS = ("https://libtl.com", "https://*.libtl.com")
HOST = re.compile(r"https://(?:\*\.)?[a-z0-9.-]+\.[a-z]{2,}")
ID = re.compile(r"[A-Za-z0-9_-]{16,64}")
DAY = 86400
DEFAULTS = {"ads_enabled": 0, "ads_zone_id": "", "ads_format": "interstitial", "ads_verify": 0, "ads_strict": 0,
            "ads_watch_on": 1, "ads_watch_free": 5, "ads_files_on": 1, "ads_files_free": 3}


def config():
    with database() as db:
        rows = dict(db.execute("SELECT key,value FROM settings WHERE key LIKE 'ads_%'"))
    out = DEFAULTS | rows
    for k in ("ads_enabled", "ads_verify", "ads_strict", "ads_watch_on", "ads_files_on"):
        out[k] = str(out[k]).lower() in ("1", "true")
    return out


def enabled(cfg=None) -> bool:
    try:
        cfg = cfg or config()
    except Exception:
        return False
    return cfg["ads_enabled"] and bool(re.fullmatch(r"[0-9]{3,12}", str(cfg["ads_zone_id"])))


@contextmanager
def ledger():
    db = sqlite3.connect(directory() / "ads.sqlite", timeout=15, isolation_level=None)
    try:
        db.executescript("""CREATE TABLE IF NOT EXISTS wallet(v TEXT,place TEXT,credits INTEGER,PRIMARY KEY(v,place));
CREATE TABLE IF NOT EXISTS opened(v TEXT,place TEXT,k TEXT,at REAL,PRIMARY KEY(v,place,k));
CREATE TABLE IF NOT EXISTS offer(ymid TEXT PRIMARY KEY,v TEXT,place TEXT,k TEXT,paid INTEGER DEFAULT 0,done INTEGER DEFAULT 0,at REAL);
CREATE TABLE IF NOT EXISTS meta(k TEXT PRIMARY KEY,value TEXT);""")
        db.execute("BEGIN IMMEDIATE")
        yield db
        db.execute("COMMIT")
    finally:
        db.close()  # an unfinished transaction is rolled back


def secret():
    with ledger() as db:
        db.execute("INSERT OR IGNORE INTO meta VALUES('secret',?)", (secrets.token_urlsafe(24),))
        return db.execute("SELECT value FROM meta WHERE k='secret'").fetchone()[0]


def status():
    key = secret()
    with ledger() as db:
        row = db.execute("SELECT value FROM meta WHERE k='last'").fetchone()
    return {"key": key, "last": row[0] if row else ""}


def is_open(v, place, k):
    with ledger() as db:
        return bool(db.execute("SELECT 1 FROM opened WHERE v=? AND place=? AND k=? AND at>?", (v, place, k, time.time() - DAY)).fetchone())


def locked(v, place, k):
    """Server-side check used before files are sent."""
    cfg = config()
    return enabled(cfg) and cfg[f"ads_{place}_on"] and not is_open(v, place, k)


def reply(**data):
    return JSONResponse(data, headers={"Cache-Control": "no-store"})


async def body(request):
    try:
        data = await request.json()
        return {k: str(data.get(k, ""))[:200] for k in ("v", "place", "key", "ymid", "skip")}
    except Exception:
        return None


@router.post("/open")
async def open_item(request: Request):
    d, cfg = await body(request), config()
    if not d or d["place"] not in ("watch", "files") or not ID.fullmatch(d["v"]) or not d["key"]:
        return reply(ok=False)
    v, place, k, now = d["v"], d["place"], d["key"], time.time()
    if not enabled(cfg) or not cfg[f"ads_{place}_on"] or is_open(v, place, k):
        return reply(ok=True)
    with ledger() as db:
        db.execute("DELETE FROM opened WHERE at<?", (now - DAY,))
        db.execute("DELETE FROM offer WHERE at<?", (now - DAY,))
        if db.execute("UPDATE wallet SET credits=credits-1 WHERE v=? AND place=? AND credits>0", (v, place)).rowcount:
            db.execute("INSERT OR REPLACE INTO opened VALUES(?,?,?,?)", (v, place, k, now))
            return reply(ok=True)
        ymid = secrets.token_urlsafe(18)
        db.execute("INSERT INTO offer(ymid,v,place,k,at) VALUES(?,?,?,?,?)", (ymid, v, place, k, now))
    return reply(ok=False, ymid=ymid, zone=str(cfg["ads_zone_id"]), format=cfg["ads_format"], strict=cfg["ads_strict"])


@router.post("/claim")
async def claim(request: Request):
    d, cfg = await body(request), config()
    if not d:
        return reply(ok=False)
    with ledger() as db:
        row = db.execute("SELECT place,k,paid,done FROM offer WHERE ymid=? AND v=?", (d["ymid"], d["v"])).fetchone()
        if row and d["skip"] and not cfg["ads_strict"]:  # no ad available: this item only, no free ones
            db.execute("INSERT OR REPLACE INTO opened VALUES(?,?,?,?)", (d["v"], row[0], row[1], time.time()))
            return reply(ok=True)
        if not row or (cfg["ads_verify"] and not row[2]):
            return reply(ok=False)
        place, k, _, done = row
        if not done:
            db.execute("UPDATE offer SET done=1 WHERE ymid=?", (d["ymid"],))
            db.execute("INSERT OR REPLACE INTO wallet VALUES(?,?,?)", (d["v"], place, int(cfg[f"ads_{place}_free"])))
            db.execute("INSERT OR REPLACE INTO opened VALUES(?,?,?,?)", (d["v"], place, k, time.time()))
    return reply(ok=True)


@router.get("/postback")
def postback(key: str = "", ymid: str = "", event: str = ""):
    if not hmac.compare_digest(key.encode(), secret().encode()):
        return JSONResponse({"ok": False}, 403)
    with ledger() as db:
        db.execute("INSERT OR REPLACE INTO meta VALUES('last',?)", (time.strftime("%d %b %H:%M UTC", time.gmtime()),))
        if event in ("", "impression"):
            db.execute("UPDATE offer SET paid=1 WHERE ymid=?", (ymid,))
    return reply(ok=True)


def extra_hosts():
    return [h for h in os.getenv("NX_AD_HOSTS", "").split() if HOST.fullmatch(h)]


def relax_csp(csp: str) -> str:
    """Allow the Monetag SDK script, its network calls and ad frames. Only used while ads are ON."""
    scripts = " ".join((*SDK_HOSTS, *extra_hosts()))
    csp = csp.replace("script-src 'self'", "script-src 'self' " + scripts, 1)
    csp = csp.replace("connect-src 'self'", "connect-src 'self' https:", 1)
    csp = re.sub(r"frame-src ", "frame-src https: ", csp, count=1)
    return csp
