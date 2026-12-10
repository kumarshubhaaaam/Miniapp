import os
import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
from datetime import date, timedelta, datetime, timezone
from backend import tmdb, refresh
from backend.admin import edit
from backend.catalog import save, detail, listing, Filters, related
from backend.models import Title
from backend.db import database, migrate


class MetadataUpgrade(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.env = patch.dict(
            os.environ, {"NX_DATA": self.temp.name, "TMDB_TOKEN": "test-only"}
        )
        self.env.start()
        self.addCleanup(self.env.stop)
        migrate()

    def test_regional_classification_and_related(self):
        yesterday = (date.today() - timedelta(days=3)).isoformat()
        tomorrow = (date.today() + timedelta(days=3)).isoformat()
        with database(True) as db:

            def add(title, **fields):
                return save(
                    db,
                    Title(
                        title=title, status="published", genres=["Adventure"], **fields
                    ),
                )

            current = add("Released", release_date=yesterday)
            upcoming = add(
                "India premiere", india_release_date=tomorrow, release_date=yesterday
            )
            other = add("Related film", release_date=yesterday)
            series = add("Related series", media_type="series", release_date=yesterday)
            no_date=add("No date")
            save(db, Title(title="Private", genres=["Adventure"]))
            self.assertTrue(detail(db, upcoming, True)["upcoming"])
            for source in [
                "latest",
                "trending",
                "movie",
                "series",
                "anime",
                "upcoming",
            ]:
                section = {"source": source}
                ids = [
                    x["id"] for x in listing(db, Filters(), section=section)["items"]
                ]
                self.assertEqual(upcoming in ids, source == "upcoming", source)
            self.assertEqual(listing(db, Filters(upcoming=True))["total"], 1)
            matches = [
                x["id"] for section in related(db, current) for x in section["items"]
            ]
            self.assertCountEqual(matches, [other, series,no_date])
        edit(
            upcoming,
            Title(title="India premiere", release_override=yesterday),
            None,
            {"username": "editor"},
        )
        with database() as db:
            self.assertFalse(detail(db, upcoming)["upcoming"])

    def test_provider_movie_and_series(self):
        obj = {
            "title": "Movie",
            "overview": "Overview",
            "tagline": "Tagline",
            "runtime": 111,
            "vote_count": 12,
            "vote_average": 7,
            "release_date": "2027-01-01",
            "release_dates": {
                "results": [
                    {
                        "iso_3166_1": "IN",
                        "release_dates": [
                            {
                                "release_date": "2027-01-04T00:00:00Z",
                                "certification": "U",
                            }
                        ],
                    }
                ]
            },
            "credits": {
                "cast": [
                    {
                        "name": "Performer",
                        "character": "Role",
                        "profile_path": "/actor.jpg",
                    }
                ],
                "crew": [{"name": "Filmmaker", "job": "Director"}],
            },
            "production_companies": [{"name": "Studio"}],
            "production_countries": [{"name": "India"}],
            "external_ids": {"imdb_id": "tt0000001"},
            "videos": {
                "results": [
                    {
                        "type": "Trailer",
                        "official": True,
                        "site": "YouTube",
                        "key": "abcdefghijk",
                    }
                ]
            },
            "images": {"logos": [{"file_path": "/logo.png"}]},
        }
        with patch.object(tmdb, "request", return_value=obj) as req:
            film = Title.model_validate(tmdb.fetch("movie", 9))
            self.assertEqual(str(film.india_release_date), "2027-01-04")
            self.assertEqual(
                (film.runtime, film.vote_count, film.tagline, film.certification),
                (111, 12, "Tagline", "U"),
            )
            self.assertEqual(
                (film.credits[0].character, film.crew[0].job), ("Role", "Director")
            )
            self.assertTrue(
                film.logo_url and film.trailer_url and film.credits[0].profile_url
            )
            self.assertIn("credits", req.call_args.args[1]["append_to_response"])
        tv = {
            "name": "Series",
            "created_by": [{"name": "Creator"}],
            "seasons": [{"season_number": 1}],
        }
        season = {
            "name": "First",
            "episodes": [
                {
                    "episode_number": 1,
                    "name": "Episode",
                    "runtime": 24,
                    "overview": "Plot",
                    "still_path": "/still.jpg",
                    "air_date": "2026-01-01",
                }
            ],
        }
        with patch.object(tmdb, "request", side_effect=[tv, season]):
            parsed = Title.model_validate(
                tmdb.fetch("series", 2) | {"media_type": "series"}
            )
            self.assertEqual(parsed.creators, ["Creator"])
            self.assertEqual(parsed.seasons[0].episodes[0].runtime, 24)

    def test_refresh_preserves_ten_titles_overrides_retry_and_schedule(self):
        with database(True) as db:
            ids = [
                save(
                    db,
                    Title(
                        title=f"Original {i}",
                        tmdb_id=10 + i,
                        status="published",
                        featured=True,
                        display_order=i,
                        categories=["Handpicked"],
                        collections=["Program"],
                        playback_url="https://licensed.example/film.mp4",
                        description="Editorial text",
                        manual_overrides=["description"],
                    ),
                )
                for i in range(10)
            ]
            job = refresh.enqueue(db, "editor", "metadata")["id"]

        def provider(media, tmdb_id, dates):
            if tmdb_id == 12:
                raise ValueError("TMDB connection failed")
            return {
                "title": f"Fetched {tmdb_id}",
                "tagline": "Fresh",
                "description": "Replace",
                "playback_url": "https://wrong.example/",
                "status": "draft",
            }

        with patch.object(tmdb, "fetch", side_effect=provider):
            while refresh.tick():
                pass
        progress = refresh.progress(job, 1)
        self.assertEqual((progress["updated"], progress["failed"]), (9, 1))
        second = refresh.retry(job, {"username": "editor"})["id"]
        with patch.object(tmdb, "fetch", return_value={"tagline": "Fresh"}):
            self.assertTrue(refresh.tick())
        self.assertEqual(refresh.progress(second, 1)["updated"], 1)
        with database() as db:
            self.assertEqual(listing(db, Filters())["total"], 10)
            for i, entry in enumerate(ids):
                t = detail(db, entry)
                self.assertEqual(
                    (t["tmdb_id"], t["status"], t["featured"], t["display_order"]),
                    (10 + i, "published", True, i),
                )
                self.assertEqual(
                    (t["description"], t["tagline"], t["playback_url"]),
                    ("Editorial text", "Fresh", "https://licensed.example/film.mp4"),
                )
                self.assertEqual(
                    (t["categories"], t["collections"]), (["Handpicked"], ["Program"])
                )
        refresh.schedule()
        with database(True) as db:
            db.execute("UPDATE worker_schedule SET next_run=0")
        refresh.schedule()
        refresh.schedule()
        with database() as db:
            self.assertEqual(
                db.execute(
                    "SELECT count(*) FROM refresh_jobs WHERE kind='dates'"
                ).fetchone()[0],
                1,
            )

    def test_episode_sources_survive(self):
        original = [
            {
                "number": 1,
                "episodes": [
                    {
                        "number": 1,
                        "title": "Old",
                        "playback_url": "https://licensed.example/a",
                    },
                    {"number": 2, "title": "Local"},
                ],
            }
        ]
        updated = refresh.merge_seasons(
            original, [{"number": 1, "episodes": [{"number": 1, "title": "Updated"}]}]
        )
        self.assertEqual(
            updated[0]["episodes"][0]["playback_url"], "https://licensed.example/a"
        )
        self.assertEqual(updated[0]["episodes"][1]["title"], "Local")
