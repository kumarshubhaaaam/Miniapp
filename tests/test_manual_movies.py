import os
import tempfile
import sqlite3
import unittest
from unittest.mock import patch

from fastapi.testclient import TestClient

from backend import live, movie_lookup
from backend.auth import provision
from backend.catalog import detail, save
from backend.db import ROOT, database, migrate
from backend.main import app
from backend.models import Title



def real_url(client, url):
    """The page only gets /api/embed/<token>; opening it from an iframe redirects to the real player."""
    r = client.get(url, headers={"Sec-Fetch-Dest": "iframe", "Sec-Fetch-Site": "same-origin", "User-Agent": "testclient"}, follow_redirects=False)
    assert r.status_code == 302, r.status_code
    return r.headers["location"]


class ManualMovies(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        env = patch.dict(os.environ, {"NX_DATA": tmp.name, "TMDB_TOKEN": "test-only", "NX_ALLOW_ANY_EMBED": "0"})
        env.start()
        self.addCleanup(env.stop)
        self.client = TestClient(app, base_url="https://testserver")
        self.client.__enter__()
        self.addCleanup(self.client.__exit__, None, None, None)
        provision("editor", "test-password-123")
        res = self.client.post("/api/admin/login", json={"username": "editor", "password": "test-password-123"})
        self.client.headers["X-CSRF-Token"] = res.json()["csrf"]
        self.client.put("/api/admin/settings", json={
            "imdb_embed_template": "https://manual.example.org/watch/{imdb_id}",
            "embed_template": "https://auto.example.org/{tmdb_id}"
        }).raise_for_status()
        movie_lookup._request.cache_clear()
        self.addCleanup(movie_lookup._request.cache_clear)

    def test_search_draft_lifecycle_and_origin(self):
        movie = {"id": 42, "title": "Fixture movie", "release_date": "2001-02-03", "vote_count": 12,
                 "vote_average": 7.5, "poster_path": "/poster.jpg", "imdb_id": "tt0000042"}
        def provider(path, params):
            if path == "search/movie":
                return {"results": [movie], "total_results": 1}
            self.assertEqual(path, "movie/42")
            return movie

        path = "/api/admin/tmdb/movies"
        with patch("backend.tmdb.request", side_effect=provider) as remote:
            for _ in range(2):
                found = self.client.get(path, params={"q": "Fixture"}).json()["items"][0]
                self.assertEqual((found["tmdb_id"], found["year"], found["rating"]), (42, 2001, 7.5))
                self.assertTrue(found["poster_url"].endswith("/poster.jpg"))
            self.assertEqual(self.client.get(path + "/42").json(), {"imdb_id":"tt0000042", "entry":None, "status":None})
            self.assertEqual(self.client.get("/api/admin/titles").json()["total"], 0)
            draft = self.client.post(path + "/42")
            self.assertEqual(draft.status_code, 201)
            self.assertEqual(remote.call_count, 2)
            self.assertEqual(self.client.post(path + "/42").status_code, 409)
            self.assertEqual(self.client.post("/api/admin/titles", json={"title":"Fixture movie","year":2001}).status_code, 409)
        obj = draft.json()
        self.assertEqual((obj["status"], obj["added_via"]), ("draft", "manual"))
        entry = obj["id"]
        play = f"/api/titles/{entry}/playback"
        self.assertEqual(self.client.get(play).status_code, 404)
        def action(value):
            self.client.post("/api/admin/actions", json={"ids":[entry], "action":value}).raise_for_status()
        action("publish")
        src = self.client.get(play).json()["source"]["url"]
        self.assertTrue(src.startswith("/api/embed/"))
        self.assertEqual(real_url(self.client, src), "https://manual.example.org/watch/tt0000042")
        with database(True) as db:
            row = detail(db, entry)
            model = Title.model_validate({k:v for k,v in row.items() if k in Title.model_fields})
            model.imdb_id = None
            save(db, model, entry)
        self.assertIsNone(self.client.get(play).json()["source"])
        model.playback_url = "https://media.example.org/movie.mp4"
        with database(True) as db:
            save(db, model, entry)
        self.assertEqual(self.client.get(play).json()["reason"], "manual")
        action("unpublish")
        self.assertEqual(self.client.get(play).status_code, 404)
        action("delete")
        self.assertEqual(self.client.get("/api/admin/titles").json()["total"], 0)

    def test_automatic_origin_survives_updates(self):
        movie = {"id": 75, "title": "Automatic fixture", "release_date": "2002-01-01", "media_type":"movie"}
        with patch.dict(live._searched, clear=True), patch("backend.tmdb.request", return_value={"results":[movie]}):
            live.search_through("automatic fixture 75")
        with database(True) as db:
            row = db.execute("SELECT id,status,added_via FROM titles WHERE tmdb_id=75").fetchone()
            self.assertEqual(tuple(row)[1:], ("draft", "automatic"))
            model = Title(title=movie["title"], tmdb_id=75, imdb_id="tt0000075", release_date="2002-01-01", status="published")
            save(db, model, row["id"])
        result = self.client.get(f"/api/titles/{row['id']}/playback").json()
        self.assertEqual([real_url(self.client, s["url"]) for s in result["sources"]], ["https://auto.example.org/75"])


class ExistingCatalog(unittest.TestCase):
    def test_upgrade_keeps_catalog_settings_and_known_origin(self):
        with tempfile.TemporaryDirectory() as tmp, patch.dict(os.environ, {"NX_DATA": tmp}):
            with sqlite3.connect(os.path.join(tmp, "catalog.sqlite")) as db:
                for script in sorted((ROOT / "backend/migrations").glob("00[1-4]_*.sql")):
                    db.executescript(script.read_text())
                db.execute("PRAGMA user_version=4")
                for name in ("Known creation", "Unrecorded creation"):
                    db.execute("INSERT INTO titles(media_type,title,status,featured,display_order,metadata,created_at,updated_at) "
                               "VALUES('movie',?,'published',0,0,'{}','2001-01-02','2001-01-02')", (name,))
                db.execute("INSERT INTO audit(actor,action,target) VALUES('editor','Create title','1')")
                db.execute("INSERT INTO settings VALUES('imdb_embed_template','https://example.org/{imdb_id}')")
            migrate()
            migrate()
            with database() as db:
                self.assertEqual([tuple(row) for row in db.execute("SELECT id,status,added_via FROM titles ORDER BY id")],
                                 [(1,"published","manual"),(2,"published","legacy")])
                self.assertEqual(db.execute("SELECT value FROM settings WHERE key='imdb_embed_template'").fetchone()[0],
                                 "https://example.org/{imdb_id}")
