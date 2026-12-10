import getpass
import hashlib
import hmac
import os
import secrets
import time
from fastapi import APIRouter, Depends, HTTPException, Request, Response
from pydantic import Field
from .db import audit, database, migrate
from .models import Model, Name

router = APIRouter(prefix="/api/admin")
COOKIE = "nx_session"
TTL = 8 * 3600


def digest(token):
    return hashlib.sha256(token.encode()).hexdigest()


def derive(password, salt):
    return hashlib.scrypt(
        password.encode(), salt=bytes.fromhex(salt), n=32768, r=8, p=1, maxmem=64 << 20
    ).hex()


def provision(username, password):
    if not 12 <= len(password) <= 256 or not 1 <= len(username.strip()) <= 100:
        raise ValueError("Use a username and a password of 12–256 characters")
    salt = secrets.token_hex(16)
    hashed = salt + "." + derive(password, salt)
    with database(True) as db:
        db.execute(
            "INSERT INTO admins(username,password_hash) VALUES(?,?) ON CONFLICT(username) DO UPDATE SET password_hash=excluded.password_hash",
            (username, hashed),
        )
        db.execute(
            "DELETE FROM sessions WHERE admin_id=(SELECT id FROM admins WHERE username=?)",
            (username,),
        )
        audit(db, "console", "Set administrator credentials", username)


def rate(key, maximum, window):
    now = int(time.time())
    with database(True) as db:
        db.execute("DELETE FROM limits WHERE expires<=?", (now,))
        db.execute(
            "INSERT INTO limits VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET count=count+1",
            (key, now + window),
        )
        count = db.execute("SELECT count FROM limits WHERE key=?", (key,)).fetchone()[0]
    if count > maximum:
        raise HTTPException(
            429, "Too many requests", headers={"Retry-After": str(window)}
        )


def current(request: Request):
    now = int(time.time())
    token = digest(request.cookies.get(COOKIE, ""))
    with database() as db:
        row = db.execute(
            """SELECT username,csrf FROM sessions JOIN admins ON admins.id=admin_id
                            WHERE token=? AND expires>?""",
            (token, now),
        ).fetchone()
    if not row:
        raise HTTPException(401, "Sign in required")
    if request.method not in ("GET", "HEAD", "OPTIONS") and not hmac.compare_digest(
        row["csrf"].encode(), request.headers.get("x-csrf-token", "").encode()
    ):
        raise HTTPException(403, "Invalid request token")
    return dict(row)


class Credentials(Model):
    model_config = {"extra": "forbid", "str_strip_whitespace": False}
    username: Name
    password: str = Field(min_length=1, max_length=256)


@router.post("/login")
def login(data: Credentials, request: Request, response: Response):
    if (
        request.headers.get("sec-fetch-site") == "cross-site"
        or request.headers.get("content-type", "").split(";")[0] != "application/json"
    ):
        raise HTTPException(403, "Invalid login origin")
    rate("login:" + request.client.host, 10, 300)
    with database() as db:
        row = db.execute(
            "SELECT * FROM admins WHERE username=?", (data.username,)
        ).fetchone()
    salt, expected = row["password_hash"].split(".") if row else ("01" * 16, "00" * 64)
    valid = hmac.compare_digest(derive(data.password, salt), expected)
    if not row or not valid:
        raise HTTPException(401, "Invalid credentials")
    token, csrf = secrets.token_urlsafe(32), secrets.token_urlsafe(32)
    with database(True) as db:
        db.execute(
            "DELETE FROM sessions WHERE expires<=? OR token=?",
            (int(time.time()), digest(request.cookies.get(COOKIE, ""))),
        )
        db.execute(
            "INSERT INTO sessions VALUES(?,?,?,?)",
            (digest(token), row["id"], csrf, int(time.time()) + TTL),
        )
        audit(db, data.username, "Sign in", data.username)
    response.set_cookie(
        COOKIE,
        token,
        max_age=TTL,
        httponly=True,
        samesite="strict",
        secure=os.getenv("NX_COOKIE_SECURE", "1") != "0",
        path="/api/admin",
    )
    return dict(username=data.username, csrf=csrf)


@router.get("/session")
def session(user=Depends(current)):
    return user


@router.post("/logout")
def logout(request: Request, response: Response, user=Depends(current)):
    with database(True) as db:
        db.execute(
            "DELETE FROM sessions WHERE token=?",
            (digest(request.cookies.get(COOKIE, "")),),
        )
        audit(db, user["username"], "Sign out", user["username"])
    response.delete_cookie(COOKIE, path="/api/admin")
    return {"ok": True}


if __name__ == "__main__":
    migrate()
    provision(input("Administrator username: ").strip(), getpass.getpass("Password: "))
