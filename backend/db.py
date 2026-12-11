import os
import sqlite3
from contextlib import contextmanager
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def directory():
    path = Path(os.getenv("NX_DATA", ROOT / "data"))
    path.mkdir(mode=0o700, parents=True, exist_ok=True)
    return path


@contextmanager
def database(write=False):
    db = sqlite3.connect(
        directory() / "catalog.sqlite", timeout=15, isolation_level=None
    )
    db.row_factory = sqlite3.Row
    try:
        db.execute("PRAGMA foreign_keys=ON")
        db.execute("BEGIN IMMEDIATE" if write else "BEGIN")
        yield db
        if write and db.total_changes:
            db.execute("UPDATE revision SET version=version+1 WHERE id=1")
        db.commit()
    except BaseException:
        db.rollback()
        raise
    finally:
        db.close()


def migrate():
    with sqlite3.connect(directory() / "catalog.sqlite", timeout=30) as db:
        db.execute("PRAGMA journal_mode=WAL")
    with database(True) as db:
        version = db.execute("PRAGMA user_version").fetchone()[0]
        files = sorted((ROOT / "backend/migrations").glob("*.sql"))
        if version and int(files[-1].stem.split("_")[0]) > version:
            # The writer reservation also serializes simultaneous web/worker startup.
            # A separate read connection includes all committed WAL pages in the snapshot.
            import tempfile

            backup_dir = directory() / "backups"
            backup_dir.mkdir(mode=0o700, exist_ok=True)
            with tempfile.NamedTemporaryFile(dir=backup_dir, suffix=".tmp") as tmp:
                with (
                    sqlite3.connect(directory() / "catalog.sqlite") as reader,
                    sqlite3.connect(tmp.name) as backup,
                ):
                    reader.backup(backup)
                    if backup.execute("PRAGMA quick_check").fetchone()[0] != "ok":
                        raise RuntimeError("Database backup verification failed")
                os.link(
                    tmp.name,
                    backup_dir
                    / (Path(tmp.name).stem + f"-before-v{version + 1}.sqlite"),
                )
        for file in files:
            number = int(file.stem.split("_")[0])
            if number <= version:
                continue
            statement = ""
            for line in file.read_text().splitlines(True):
                statement += line
                if sqlite3.complete_statement(statement):
                    db.execute(statement)
                    statement = ""
            if statement.strip():
                raise ValueError("Incomplete migration")
            db.execute(f"PRAGMA user_version={number}")
        from . import slugs

        slugs.backfill(db)


def audit(db, actor, action, target):
    db.execute(
        "INSERT INTO audit(actor,action,target) VALUES(?,?,?)",
        (actor, action, str(target)),
    )
