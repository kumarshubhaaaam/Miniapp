"""Search must not add titles to the catalog unless the admin switches "Auto-add titles from search" ON."""
import os
import tempfile
import unittest
from unittest.mock import patch

from backend import live
from backend.db import database, migrate

RESULTS = {
    "results": [
        {"id": 603, "media_type": "movie", "title": "The Matrix", "release_date": "1999-03-30", "vote_count": 10, "vote_average": 8.2},
        {"id": 1396, "media_type": "tv", "name": "Breaking Bad", "first_air_date": "2008-01-20", "vote_count": 10, "vote_average": 8.9, "genre_ids": [18]},
    ]
}


def count():
    with database() as db:
        return db.execute("SELECT count(*) FROM titles").fetchone()[0]


def set_setting(value):
    with database(True) as db:
        db.execute("INSERT OR REPLACE INTO settings VALUES('auto_add_on_search',?)", (value,))


class AutoAddOnSearch(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.env = patch.dict(os.environ, {"NX_DATA": self.temp.name, "TMDB_TOKEN": "test-token"})
        self.env.start()
        os.environ.pop("NX_LIVE_SEARCH", None)
        migrate()
        live._searched.clear()
        live._calls.clear()

    def tearDown(self):
        self.env.stop()
        self.temp.cleanup()

    def test_off_by_default_and_nothing_is_added(self):
        self.assertFalse(live.auto_add_enabled())
        with patch.object(live.tmdb, "request", return_value=RESULTS) as request:
            self.assertEqual(live.search_through("matrix"), 0)
            request.assert_not_called()
        self.assertEqual(count(), 0)

    def test_turning_it_on_adds_titles_and_off_stops_it(self):
        set_setting("1")
        self.assertTrue(live.auto_add_enabled())
        with patch.object(live.tmdb, "request", return_value=RESULTS):
            self.assertEqual(live.search_through("matrix"), 2)
        self.assertEqual(count(), 2)

        set_setting("0")
        self.assertFalse(live.auto_add_enabled())
        with patch.object(live.tmdb, "request", return_value=RESULTS) as request:
            self.assertEqual(live.search_through("another query"), 0)
            request.assert_not_called()
        self.assertEqual(count(), 2)

    def test_env_switch_still_wins_over_the_admin_setting(self):
        set_setting("1")
        with patch.dict(os.environ, {"NX_LIVE_SEARCH": "0"}):
            self.assertFalse(live.auto_add_enabled())
        with patch.dict(os.environ, {"TMDB_TOKEN": ""}):
            self.assertFalse(live.auto_add_enabled())


if __name__ == "__main__":
    unittest.main()
