"""Short-lived, device-bound tokens so the real player URL never reaches the browser's page or API JSON.

The page only ever sees /api/embed/<random token>. The server checks the token, the browser's
User-Agent and the Sec-Fetch headers, and then redirects to the real player. A copied token
stops working on another device, in a new tab, after a few minutes, or after a few uses.
"""
import hashlib
import os
import secrets
import sqlite3
import time

from fastapi import HTTPException, Request
from fastapi.responses import RedirectResponse

from .db import directory

MANAGED_HOSTS = {"hdplay4u.tv", "www.hdplay4u.tv"}
# Players that refuse to run inside a sandboxed iframe ("Please Disable Sandbox"). Only these hosts get an
# unsandboxed frame; everything else stays sandboxed. Change with NX_UNSANDBOXED_HOSTS="host1,host2" (empty = none).
UNSANDBOXED_HOSTS = {h.strip().lower() for h in os.getenv("NX_UNSANDBOXED_HOSTS", "framextv.fun,www.framextv.fun").split(",") if h.strip()}
EMBED_TTL, EMBED_HITS = 30 * 60, 30          # iframe players
DIRECT_TTL, DIRECT_HITS = 6 * 3600, 400      # <video> files (range requests hit the link many times)
ALLOWED_DEST = {"iframe", "frame", "video", "audio", "embed", "object"}


def _db():
    db = sqlite3.connect(directory() / "embed_tokens.sqlite", timeout=10, isolation_level=None)
    db.execute("PRAGMA journal_mode=WAL")
    db.execute(
        "CREATE TABLE IF NOT EXISTS tokens(id TEXT PRIMARY KEY,url TEXT NOT NULL,ua TEXT NOT NULL,"
        "expires INTEGER NOT NULL,hits INTEGER NOT NULL DEFAULT 0,max_hits INTEGER NOT NULL)"
    )
    db.execute("CREATE INDEX IF NOT EXISTS tokens_exp ON tokens(expires)")
    return db


def _ua(request: Request):
    return hashlib.sha256(request.headers.get("user-agent", "").encode()).hexdigest()


def same_site_only(request: Request):
    """Reject requests that another website's page started (hotlinking)."""
    site = request.headers.get("sec-fetch-site")
    if site and site not in ("same-origin", "none"):
        raise HTTPException(403, "Forbidden")


def issue(request: Request, source):
    """Turn {'kind','url',...} into the same dict with a tokenised same-origin url."""
    url = source["url"]
    direct = source.get("kind") == "direct"
    ttl, hits = (DIRECT_TTL, DIRECT_HITS) if direct else (EMBED_TTL, EMBED_HITS)
    token = secrets.token_urlsafe(24)
    host = (url.split("/")[2] if url.count("/") >= 2 else "").lower()
    now = int(time.time())
    db = _db()
    try:
        db.execute("DELETE FROM tokens WHERE expires<?", (now,))
        db.execute("INSERT INTO tokens VALUES(?,?,?,?,0,?)", (token, url, _ua(request), now + ttl, hits))
    finally:
        db.close()
    return {
        "kind": source["kind"],
        "url": "/api/embed/" + token,
        "managed": host in MANAGED_HOSTS,
        "sandbox": host not in UNSANDBOXED_HOSTS,
        "provider": "Player",
        "label": source.get("label", ""),
        "events": bool(source.get("events")),
    }


def redeem(request: Request, token: str):
    same_site_only(request)
    dest = request.headers.get("sec-fetch-dest")
    if dest is not None:
        # Typing the link into a new tab (document) or fetching it from a script is refused.
        if dest not in ALLOWED_DEST or request.headers.get("sec-fetch-site", "same-origin") != "same-origin":
            raise HTTPException(403, "Forbidden")
    else:
        origin = f"{request.url.scheme}://{request.headers.get('host', '')}"
        if not (request.headers.get("referer", "") + "/").startswith(origin + "/"):
            raise HTTPException(403, "Forbidden")
    db = _db()
    try:
        row = db.execute("SELECT url,ua,expires,hits,max_hits FROM tokens WHERE id=?", (token,)).fetchone()
        if not row or row[2] < time.time() or row[3] >= row[4] or row[1] != _ua(request):
            raise HTTPException(404, "Not found")
        db.execute("UPDATE tokens SET hits=hits+1 WHERE id=?", (token,))
    finally:
        db.close()
    return RedirectResponse(
        row[0],
        status_code=302,
        headers={"Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow", "Referrer-Policy": "strict-origin-when-cross-origin"},
    )
