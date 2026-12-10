import json
import os
import tempfile
import unittest
from unittest.mock import patch

from backend.catalog import detail, save
from backend.db import database, migrate
from backend.imports import apply_batch, normalize
from backend.models import Title
from backend.playback import movie_playback


class JsonMoviePriority(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        env = patch.dict(os.environ, {"NX_DATA": tmp.name, "TMDB_TOKEN": "test-only",
            "NX_ALLOW_ANY_EMBED": "0", "NX_LICENSED_MOVIE_SOURCES": "{}",
            "NX_IMDB_EMBED_TEMPLATE": "https://primary.example.org/{imdb_id}",
            "NX_EMBED_TEMPLATE": "https://backup.example.org/{tmdb_id}"})
        env.start()
        self.addCleanup(env.stop)
        migrate()
        self.raw = dict(title="Fixture", tmdb_id=42, imdb_id="tt0000042", status="published", release_date="2001-01-01")

    def import_one(self, raw, fmt="json", mode="skip"):
        with database(True) as db:
            entry = db.execute("INSERT INTO jobs(actor,format,mode,enrich,state,total) VALUES(?,?,?,0,'running',1)", ("test", fmt, mode)).lastrowid
            db.execute("INSERT INTO import_rows(job_id,n,data) VALUES(?,1,?)", (entry, json.dumps(raw)))
        apply_batch(entry)
        with database() as db:
            self.assertEqual(db.execute("SELECT failed FROM jobs WHERE id=?", (entry,)).fetchone()[0], 0)
            row = db.execute("SELECT id FROM titles WHERE media_type=? AND tmdb_id=?", (raw.get("media_type", "movie"), raw["tmdb_id"])).fetchone()
            return detail(db, row[0])

    def test_json_movie_has_imdb_then_tmdb(self):
        row = self.import_one(self.raw)
        self.assertEqual(row["added_via"], "manual")
        self.assertEqual([x["url"] for x in movie_playback(row)["sources"]], ["https://primary.example.org/tt0000042", "https://backup.example.org/42"])

    def test_update_converts_explicitly_imported_movie_but_skip_does_not(self):
        with database(True) as db:
            save(db, Title.model_validate(self.raw), added_via="automatic")
        self.assertEqual(self.import_one(self.raw)["added_via"], "automatic")
        self.assertEqual(self.import_one(self.raw, mode="update")["added_via"], "manual")

    def test_non_movie_and_csv_unchanged(self):
        self.assertEqual(self.import_one(self.raw, fmt="csv")["added_via"], "automatic")
        self.assertEqual(self.import_one(self.raw | {"media_type":"series"})["added_via"], "automatic")

    def test_lookup_and_missing_id(self):
        raw = {k:v for k,v in self.raw.items() if k != "imdb_id"}
        with patch("backend.imports.tmdb.request", return_value={"id":42,"imdb_id":"tt0000042"}) as request:
            model = normalize(raw, json_movie=True)
            request.assert_called_once_with("movie/42")
        self.assertEqual(model.model_dump(exclude_unset=True)["imdb_id"], "tt0000042")
        with patch("backend.imports.tmdb.request", side_effect=ValueError("unavailable")):
            model = normalize(raw, json_movie=True)
        self.assertIsNone(model.imdb_id)
        row = self.import_one(model.model_dump(mode="json", exclude_unset=True))
        self.assertEqual(movie_playback(row)["source"]["url"], "https://backup.example.org/42")
