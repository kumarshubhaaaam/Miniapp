"""One-time, additive catalog seed; never changes existing titles or player settings."""
import json
import os
from pathlib import Path

from .catalog import identify, save
from .db import audit, database, migrate
from .models import Title
from . import refresh

DATA = Path(__file__).with_name('seed_data') / 'top_anime.json'
MARKER = 'top_anime_seed_v1'
REFRESH_MARKER = 'top_anime_seed_v1_refresh'


def seed():
    models = [Title.model_validate(row | {'status': 'published'})
              for row in json.loads(DATA.read_text(encoding='utf-8'))]
    if len(models) != 1000 or len({(m.media_type, m.tmdb_id) for m in models}) != 1000:
        raise ValueError('Anime seed must contain 1,000 distinct records')
    with database(True) as db:
        old = db.execute('SELECT value FROM settings WHERE key=?', (MARKER,)).fetchone()
        created = []
        skipped = 0
        if old:
            ids = json.loads(old[0])
        else:
            for model in models:
                if identify(db, model.model_dump()):
                    skipped += 1
                    continue
                created.append(save(db, model, added_via='automatic'))
            ids = created
            db.execute('INSERT INTO settings(key,value) VALUES(?,?)', (MARKER, json.dumps(ids)))
            audit(db, 'seed-anime', 'Add anime catalog', f'{len(created)} created; {skipped} skipped')
        queued = None
        if os.getenv('TMDB_TOKEN') and not db.execute('SELECT 1 FROM settings WHERE key=?', (REFRESH_MARKER,)).fetchone():
            if ids:
                queued = refresh.enqueue(db, 'seed-anime', 'metadata', ids=ids)['id']
            db.execute('INSERT INTO settings(key,value) VALUES(?,?)', (REFRESH_MARKER, str(queued or 0)))
        return {'created': len(created), 'skipped': skipped, 'already_seeded': bool(old), 'metadata_job': queued}


if __name__ == '__main__':
    migrate()
    print(json.dumps(seed()), flush=True)
