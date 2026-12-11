"""Name-based public links: /movie/pushpa-2-the-rule-2024 instead of /movie/nx369."""
import re
import unicodedata

from fastapi import HTTPException

SLUG = re.compile(r"[a-z0-9][a-z0-9-]{0,127}")
OLD_ID = re.compile(r"(?:nx)?([1-9][0-9]{0,11})")


def slugify(title, year=None):
    text = unicodedata.normalize("NFKD", title or "").encode("ascii", "ignore").decode()
    text = re.sub(r"[^a-z0-9]+", "-", text.replace("&", " and ").lower()).strip("-")
    text = text[:80].strip("-") or "title"
    if year:
        text = f"{text}-{year}" if text else str(year)
    return text


def assign(db, entry):
    """Give one title a permanent slug (kept even if the title is renamed later)."""
    row = db.execute("SELECT title,year,slug FROM titles WHERE id=?", (entry,)).fetchone()
    if not row or row["slug"]:
        return row["slug"] if row else None
    base = slugify(row["title"], row["year"])
    if OLD_ID.fullmatch(base):
        base = f"{base}-{entry}"
    slug = base
    if db.execute("SELECT 1 FROM titles WHERE slug=?", (slug,)).fetchone():
        slug = f"{base}-{entry}"
    db.execute("UPDATE titles SET slug=? WHERE id=?", (slug, entry))
    return slug


def backfill(db):
    for row in db.execute("SELECT id FROM titles WHERE slug IS NULL ORDER BY id").fetchall():
        assign(db, row["id"])


def resolve(db, ref):
    """Accept a slug, or the old nx369 / 369 forms, and return the numeric title id."""
    ref = str(ref or "").strip().lower()
    old = OLD_ID.fullmatch(ref)
    if old:
        return int(old[1])
    if SLUG.fullmatch(ref):
        row = db.execute("SELECT id FROM titles WHERE slug=?", (ref,)).fetchone()
        if row:
            return row[0]
    raise HTTPException(404, "Title not found")


def slug_for(db, entry):
    row = db.execute("SELECT slug FROM titles WHERE id=?", (entry,)).fetchone()
    return row[0] if row and row[0] else None


def legacy_episode(seasons, flat):
    """Old anime links counted episodes across every season (/watch/anime/x/7). Return (season, episode)."""
    count = 0
    for season in seasons or []:
        for episode in season.get("episodes") or []:
            count += 1
            if count == flat:
                return season["number"], episode["number"]
    return 1, flat
