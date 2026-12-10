"""Local, immutable variants of administrator-supplied artwork."""

import hashlib
import io
import re
import tempfile
from pathlib import Path
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import FileResponse
from PIL import Image, ImageOps, UnidentifiedImageError
from starlette.concurrency import run_in_threadpool
from .auth import current, rate
from .db import audit, database, directory

router = APIRouter()
WIDTHS = {
    "poster": (185, 342, 500, 780),
    "backdrop": (300, 780, 1280, 1920),
    "logo": (256, 512, 900),
}
MAX_UPLOAD = 12 << 20


def encode(payload, kind):
    key = hashlib.sha256(b"webp-v1:" + kind.encode() + b":" + payload).hexdigest()
    location = directory() / "artwork" / key
    try:
        with Image.open(
            io.BytesIO(payload), formats=["JPEG", "PNG", "WEBP", "AVIF"]
        ) as src:
            if src.width * src.height > 24_000_000:
                raise ValueError("Artwork exceeds 24 megapixels")
            image = ImageOps.exif_transpose(src).convert(
                "RGBA" if "A" in src.getbands() or "transparency" in src.info else "RGB"
            )
    except (Image.DecompressionBombError, UnidentifiedImageError, OSError) as exc:
        raise ValueError("Unsupported or invalid artwork") from exc
    widths = sorted({min(image.width, w) for w in WIDTHS[kind]})
    location.parent.mkdir(exist_ok=True)
    # Publish the complete variant set with a single same-filesystem rename.
    if not location.exists():
        with tempfile.TemporaryDirectory(dir=location.parent) as stage:
            bundle = Path(stage) / "variants"
            bundle.mkdir()
            for w in widths:
                fitted = image.resize(
                    (w, max(1, round(image.height * w / image.width))),
                    Image.Resampling.LANCZOS,
                )
                fitted.save(bundle / f"{w}.webp", "WEBP", quality=85, method=4)
            try:
                bundle.rename(location)
            except OSError:
                if not location.is_dir():
                    raise
    return {"url": f"/artwork/{key}/{widths[-1]}.webp", "widths": widths}


@router.post("/api/admin/artwork", status_code=201)
async def upload(
    request: Request, kind: Literal["poster", "backdrop", "logo"], user=Depends(current)
):
    rate("art:" + user["username"], 60, 300)
    body = bytearray()
    async for chunk in request.stream():
        if len(body) + len(chunk) > MAX_UPLOAD:
            raise HTTPException(413, "Artwork exceeds 12 MiB")
        body.extend(chunk)
    result = await run_in_threadpool(encode, bytes(body), kind)
    with database(True) as db:
        audit(db, user["username"], "Upload " + kind, result["url"])
    return result


@router.get("/artwork/{key}/{filename}")
def artwork(key: str, filename: str):
    if not re.fullmatch("[0-9a-f]{64}", key) or not re.fullmatch(
        r"[1-9][0-9]{0,3}\.webp", filename
    ):
        raise HTTPException(404, "Artwork not found")
    path = directory() / "artwork" / key / filename
    if not path.is_file():
        raise HTTPException(404, "Artwork not found")
    return FileResponse(path, media_type="image/webp")
