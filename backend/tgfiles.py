"""Telegram mini app for file-share links ("Send all files in Telegram").

Flow:  desibaddie.online/<token>  ->  t.me/<bot>/<app>?startapp=<token>  ->  this page (/tg)  ->  POST /api/tg/send
       -> this server calls the bot (server to server, secret header) -> the bot forwards the files from its Database channel.

This server never sees the bot token: it only relays Telegram's signed initData, and the bot verifies it.
Env:  TG_BOT_API  public URL of the bot's web server, e.g. https://desibaddie.online
      TG_SECRET   same long random text as MINIAPP_SECRET in the bot's .env
"""
import os
import re
from pathlib import Path

import httpx
from fastapi import APIRouter, Request
from fastapi.responses import FileResponse, JSONResponse

from . import ads

router = APIRouter()
APP = Path(__file__).resolve().parent / "tgapp"
ROOT = Path(__file__).resolve().parents[1]
TOKEN = re.compile(r"[A-Za-z0-9_-]{6,64}")
STATIC = {"app.js": "text/javascript", "app.css": "text/css"}
# The site fonts: the built copies live in dist/assets/<hash>/ and the hash changes on every build, so it is read from dist/index.html.
FONTS = {"manrope.woff2", "bricolage-grotesque.woff2"}
NO_STORE = {"Cache-Control": "no-store"}


async def bot_call(method: str, path: str, **kw):
    """Call the bot's web server. Returns the JSON dict, or None when it is not configured / not reachable."""
    base, secret = os.getenv("TG_BOT_API", "").rstrip("/"), os.getenv("TG_SECRET", "")
    if not base or not secret:
        return None
    try:
        async with httpx.AsyncClient(timeout=httpx.Timeout(20.0), follow_redirects=False) as client:
            r = await client.request(method, base + path, headers={"X-Secret": secret}, **kw)
        return r.json() if r.status_code in (200, 400) else None
    except (httpx.HTTPError, ValueError):
        return None


def font_path(name: str):
    """Current built copy of an allow-listed site font (dist/assets/<hash>/<name>), else the source copy in public/assets."""
    if name not in FONTS:
        return None
    try:
        version = re.search(r"/assets/([0-9a-f]{16})/", (ROOT / "dist" / "index.html").read_text())[1]
        built = ROOT / "dist" / "assets" / version / name
        if built.is_file():
            return built
    except (OSError, TypeError):
        pass
    source = ROOT / "public" / "assets" / name
    return source if source.is_file() else None


@router.get("/tg", include_in_schema=False)
@router.get("/tg/{token}", include_in_schema=False)
def page(token: str = ""):
    return FileResponse(APP / "index.html", headers=NO_STORE)


@router.get("/tg-static/{name}", include_in_schema=False)
def static(name: str):
    if name in FONTS:
        path = font_path(name)
        if path is None:
            return JSONResponse({"detail": "Not found"}, 404)
        return FileResponse(path, media_type="font/woff2", headers={"Cache-Control": "public,max-age=86400"})
    if name not in STATIC:
        return JSONResponse({"detail": "Not found"}, 404)
    return FileResponse(APP / name, media_type=STATIC[name], headers={"Cache-Control": "no-cache"})


@router.get("/api/tg/link/{token}")
async def link(token: str):
    if not TOKEN.fullmatch(token):
        return JSONResponse({"ok": False}, headers=NO_STORE)
    data = await bot_call("GET", f"/api/miniapp/link/{token}")
    if data is None:
        return JSONResponse({"ok": False, "error": True}, headers=NO_STORE)
    return JSONResponse(data, headers=NO_STORE)


@router.post("/api/tg/send")
async def send(request: Request):
    try:
        body = await request.json()
        token, init_data = str(body.get("token", "")), str(body.get("initData", ""))
        visitor = str(body.get("v", ""))
    except Exception:
        return JSONResponse({"status": "error"}, headers=NO_STORE)
    if not TOKEN.fullmatch(token) or not init_data:
        return JSONResponse({"status": "invalid" if init_data else "auth"}, headers=NO_STORE)
    if ads.locked(visitor, "files", token):
        return JSONResponse({"status": "ad"}, headers=NO_STORE)
    data = await bot_call("POST", "/api/miniapp/send", json={"token": token, "initData": init_data})
    return JSONResponse(data if isinstance(data, dict) and "status" in data else {"status": "error"}, headers=NO_STORE)
