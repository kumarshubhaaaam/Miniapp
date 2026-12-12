"""Additive, idempotent seed of popular Indian series / TV shows (Panchayat, Bigg Boss, ...).

Titles are looked up by name through TMDB search, so the real TMDB id, poster and
description are used. Needs TMDB_TOKEN. Existing titles are never changed.

  python -m backend.seed_series                      # add everything in seed_data/india_series.json
  python -m backend.seed_series "Mirzapur" "Paatal Lok"   # add any extra shows by name
"""
import json
import os
import re
import sys
import time
from pathlib import Path

from . import refresh, tmdb
from .db import audit, database, migrate
from .live import exists, to_title
from .catalog import save

DATA = Path(__file__).with_name('seed_data') / 'india_series.json'
MARKER = 'india_series_seed_done'


def norm(text):
    return re.sub(r'[^0-9a-zऀ-෿]+', ' ', (text or '').casefold()).strip()


def key(entry):
    return '|'.join((entry['title'], str(entry.get('year') or ''), entry.get('lang') or ''))


def resolve(entry):
    """Return the best TMDB TV match for an entry, or None. Never guesses on a name mismatch."""
    params = {'query': entry['title'], 'include_adult': 'false', 'page': 1}
    rows = tmdb.request('search/tv', params).get('results', [])
    want = norm(entry['title'])
    pool = [r for r in rows if want in (norm(r.get('name')), norm(r.get('original_name')))]
    if not pool:
        return None
    lang, year = entry.get('lang'), entry.get('year')

    def score(r):
        return (
            r.get('original_language') == lang if lang else 0,
            'IN' in (r.get('origin_country') or []),
            str(year) == (r.get('first_air_date') or '')[:4] if year else 0,
            r.get('vote_count') or 0,
        )

    return max(pool, key=score)


def seed(entries=None, force=False):
    if not os.getenv('TMDB_TOKEN'):
        return {'created': 0, 'skipped': 0, 'unresolved': [], 'note': 'TMDB_TOKEN is not set'}
    entries = entries if entries is not None else json.loads(DATA.read_text(encoding='utf-8'))
    with database() as db:
        row = db.execute('SELECT value FROM settings WHERE key=?', (MARKER,)).fetchone()
    done = set(json.loads(row[0])) if row and not force else set()
    resolved, unresolved = [], []
    for entry in entries:
        if key(entry) in done:
            continue
        try:
            match = resolve(entry)
        except ValueError:
            unresolved.append(entry['title'])  # TMDB hiccup: retried on the next start
            continue
        model = to_title(match, 'tv') if match else None
        if model:
            resolved.append((entry, model))
        else:
            done.add(key(entry))  # no such show on TMDB: do not search for it forever
            unresolved.append(entry['title'])
        time.sleep(0.25)
    created, skipped = [], 0
    with database(True) as db:
        for entry, model in resolved:
            if exists(db, model):
                skipped += 1
            else:
                created.append(save(db, model, added_via='automatic'))
            done.add(key(entry))
        db.execute('INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value',
                   (MARKER, json.dumps(sorted(done))))
        queued = refresh.enqueue(db, 'seed-series', 'metadata', ids=created)['id'] if created else None
        audit(db, 'seed-series', 'Add Indian series', f'{len(created)} created; {skipped} existing')
    return {'created': len(created), 'skipped': skipped, 'unresolved': unresolved, 'metadata_job': queued}


if __name__ == '__main__':
    migrate()
    names = [{'title': n} for n in sys.argv[1:]]
    print(json.dumps(seed(names or None, force=bool(names))), flush=True)
