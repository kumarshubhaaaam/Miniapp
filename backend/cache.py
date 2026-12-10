from collections import OrderedDict
from datetime import datetime, timedelta, timezone
from hashlib import sha256
from threading import Lock

from fastapi.responses import JSONResponse, Response
from .db import database

# Immutable serialized responses, bounded in entries and bytes. A committed write
# in the web process or the worker advances the database revision atomically.
_cache = OrderedDict()
_lock = Lock()
MAX_ENTRIES = 96
MAX_RESPONSE = 256 * 1024


def public(request, render):
    with database() as db:
        revision = db.execute(
            "SELECT generation,version FROM revision WHERE id=1"
        ).fetchone()
        key = (
            str(request.url.path),
            request.url.query,
            *revision,
            datetime.now(timezone(timedelta(hours=5, minutes=30))).date().isoformat(),
        )
        etag = '"' + sha256(repr(key).encode()).hexdigest() + '"'
        if request.headers.get("if-none-match") == etag:
            return Response(status_code=304, headers={"ETag": etag})
        with _lock:
            payload = _cache.get(key)
            if payload is not None:
                _cache.move_to_end(key)
        if payload is None:
            payload = JSONResponse(render(db)).body
            if len(payload) <= MAX_RESPONSE:
                with _lock:
                    _cache[key] = payload
                    if len(_cache) > MAX_ENTRIES:
                        _cache.popitem(last=False)
    return Response(payload, media_type="application/json", headers={"ETag": etag})
