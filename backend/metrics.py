"""Anonymous daily playback request counts, not confirmed or unique viewers."""
import sqlite3
from contextlib import closing
from datetime import datetime, timedelta, timezone
from .db import directory

IST=timezone(timedelta(hours=5,minutes=30))
def today():return datetime.now(IST).date().isoformat()
def connect():
    db=sqlite3.connect(directory()/'playback_metrics.sqlite',timeout=1)
    db.execute('CREATE TABLE IF NOT EXISTS counts(day TEXT NOT NULL,title_id INTEGER NOT NULL,n INTEGER NOT NULL,PRIMARY KEY(day,title_id))')
    return db

def record(title_id):
    try:
        with closing(connect()) as db,db:
            db.execute('INSERT INTO counts VALUES(?,?,1) ON CONFLICT(day,title_id) DO UPDATE SET n=n+1',(today(),title_id))
            db.execute('DELETE FROM counts WHERE day<?',((datetime.now(IST).date()-timedelta(days=30)).isoformat(),))
    except sqlite3.Error:
        # Metrics must never interrupt playback.
        return

def snapshot():
    with closing(connect()) as db:
        start=(datetime.now(IST).date()-timedelta(days=6)).isoformat()
        total=db.execute('SELECT coalesce(sum(n),0) FROM counts WHERE day=?',(today(),)).fetchone()[0]
        ranked=db.execute('SELECT title_id,sum(n) AS total FROM counts WHERE day>=? GROUP BY title_id ORDER BY total DESC,title_id LIMIT 100',(start,)).fetchall()
        return total,ranked
