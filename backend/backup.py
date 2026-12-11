"""Create a verified SQLite catalog snapshot without stopping the web or worker."""
import os
import sqlite3
import tempfile
from datetime import datetime, timezone
from pathlib import Path
from contextlib import closing
from .db import directory


def backup():
    root=directory(); source=root/'catalog.sqlite'
    if not source.is_file():raise FileNotFoundError(source)
    target=root/'backups';target.mkdir(mode=0o700,exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=target,suffix='.tmp',delete=False) as f:
        tmp=Path(f.name)
    try:
        with closing(sqlite3.connect(source)) as reader,closing(sqlite3.connect(tmp)) as writer:
            reader.backup(writer)
            if writer.execute('PRAGMA quick_check').fetchone()[0]!='ok':raise RuntimeError('Backup integrity failure')
        name=target/('catalog-'+datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%S%fZ')+'.sqlite')
        os.link(tmp,name)
        return name
    finally:tmp.unlink(missing_ok=True)

if __name__=='__main__':print(backup())
