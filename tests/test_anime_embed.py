"""Anime / series episodes: generated player link, token-only delivery, unreleased block, name-link redirects."""
import json
import os
import tempfile
import unittest
from unittest.mock import patch

from backend.playback import (
    DEFAULT_SERIES_TEMPLATE,
    approved_origins,
    episode_playback,
    series_template,
    series_url,
)

TODAY = "2026-12-11"
FRAME = "https://framextv.fun/embed/209867/{s}/{e}?autoplay=1&muted=0"


def anime(**changes):
    row = dict(
        media_type="anime", status="published", upcoming=False, tmdb_id=209867, release_date="2023-09-29",
        seasons=[
            dict(number=1, episodes=[dict(number=1, air_date="2023-09-29", playback_url=""), dict(number=2, air_date="2023-10-06")]),
            dict(number=2, episodes=[dict(number=1, air_date="2026-12-11"), dict(number=2, air_date="2026-12-12"), dict(number=3, air_date=None)]),
        ],
    )
    return row | changes


def urls(result):
    return [s["url"] for s in result["sources"]]


@patch.dict(os.environ, {"NX_SERIES_EMBED_TEMPLATE": "", "NX_ALLOW_ANY_EMBED": "0", "NX_EMBED_TEMPLATE": "", "NX_APPROVED_EMBED_ORIGINS": ""})
class EpisodePlaybackUnits(unittest.TestCase):
    def test_default_template_builds_tmdb_season_episode_link(self):
        self.assertEqual(series_template(), DEFAULT_SERIES_TEMPLATE)
        result = episode_playback(anime(), 1, 2, today=TODAY)
        self.assertEqual(urls(result), [FRAME.format(s=1, e=2)])
        self.assertEqual(result["reason"], "template")
        self.assertEqual(result["sources"][0]["label"], "Server 1")
        self.assertTrue(result["sources"][0]["events"])
        self.assertEqual(result["source"]["kind"], "embed")

    def test_admin_template_and_env_template_win_over_default(self):
        custom = "https://player.example.org/tv/{tmdb_id}-{season}-{episode}"
        self.assertEqual(urls(episode_playback(anime(), 1, 1, series_override=custom, today=TODAY)), ["https://player.example.org/tv/209867-1-1?autoplay=1&muted=0"])
        with patch.dict(os.environ, {"NX_SERIES_EMBED_TEMPLATE": "https://env.example.org/{tmdb_id}/{season}/{episode}?x=1"}):
            self.assertEqual(urls(episode_playback(anime(), 1, 1, today=TODAY)), ["https://env.example.org/209867/1/1?x=1"])
            self.assertEqual(urls(episode_playback(anime(), 1, 1, series_override=custom, today=TODAY))[0][:28], "https://player.example.org/t")

    def test_bad_templates_fall_back_to_the_default(self):
        for bad in ("http://x.example.org/{tmdb_id}/{season}/{episode}", "https://x.example.org/{tmdb_id}", "https://127.0.0.1/{tmdb_id}/{season}/{episode}", "javascript:{tmdb_id}{season}{episode}"):
            self.assertEqual(series_template(bad), DEFAULT_SERIES_TEMPLATE, bad)

    def test_origin_of_the_series_template_is_approved(self):
        self.assertIn("https://framextv.fun", approved_origins(series_override=""))
        self.assertIn("https://player.example.org", approved_origins(series_override="https://player.example.org/{tmdb_id}/{season}/{episode}"))

    def test_missing_tmdb_id_is_unavailable(self):
        for tmdb in (None, 0, -4, "209867"):
            result = episode_playback(anime(tmdb_id=tmdb), 1, 1, today=TODAY)
            self.assertEqual(result, {"source": None, "reason": "unavailable", "sources": []}, tmdb)

    def test_unlisted_episode_or_wrong_media_or_draft_is_unavailable(self):
        for args, row in [((1, 99), anime()), ((9, 1), anime()), ((1, 1), anime(media_type="movie")), ((1, 1), anime(status="draft"))]:
            self.assertEqual(episode_playback(row, *args, today=TODAY)["sources"], [])
        self.assertEqual(episode_playback(anime(media_type="series"), 1, 1, today=TODAY)["reason"], "template")

    def test_unreleased_episodes_never_get_a_source(self):
        future = episode_playback(anime(), 2, 2, today=TODAY)
        self.assertEqual(future, {"source": None, "reason": "unreleased", "sources": []})
        self.assertEqual(urls(episode_playback(anime(), 2, 1, today=TODAY)), [FRAME.format(s=2, e=1)])  # airs today: released
        self.assertEqual(episode_playback(anime(upcoming=True), 1, 1, today=TODAY)["reason"], "unreleased")
        # no episode date: the title's own date decides
        self.assertEqual(episode_playback(anime(release_date="2099-01-01"), 2, 3, today=TODAY)["reason"], "unreleased")
        self.assertEqual(urls(episode_playback(anime(), 2, 3, today=TODAY)), [FRAME.format(s=2, e=3)])

    def test_episode_own_link_wins_but_only_direct_youtube_vimeo(self):
        def with_link(url):
            row = anime()
            row["seasons"][0]["episodes"][0]["playback_url"] = url
            return episode_playback(row, 1, 1, today=TODAY)
        direct = with_link("https://media.example.org/e1.mp4")
        self.assertEqual((direct["reason"], direct["source"]["kind"], urls(direct)), ("manual", "direct", ["https://media.example.org/e1.mp4"]))
        self.assertEqual(with_link("https://www.youtube.com/watch?v=abcdefghijk")["source"]["url"], "https://www.youtube-nocookie.com/embed/abcdefghijk")
        # an unsupported own link is reported, not silently replaced by the series player
        self.assertEqual(with_link("https://unknown.example.org/embed/1"), {"source": None, "reason": "unsupported", "sources": []})

    def test_series_url_input_checks(self):
        self.assertEqual(series_url(1, 0, 1), "https://framextv.fun/embed/1/0/1?autoplay=1&muted=0")
        for bad in ((0, 1, 1), (1, -1, 1), (1, 1, 0), (True, 1, 1), (1, "1", 1), (None, 1, 1)):
            self.assertIsNone(series_url(*bad), bad)


def real_url(client, url):
    r = client.get(url, headers={"Sec-Fetch-Dest": "iframe", "Sec-Fetch-Site": "same-origin", "User-Agent": "testclient"}, follow_redirects=False)
    assert r.status_code == 302, r.status_code
    return r.headers["location"]


class AnimeApi(unittest.TestCase):
    """Whole app: token issue, provider URL never in JSON, settings, slug redirects."""

    def test_flow(self):
        try:
            from fastapi.testclient import TestClient
            from backend.main import app
        except ImportError as e:
            self.skipTest(f"Runtime dependency unavailable: {e}")
        from backend.auth import provision
        from backend.catalog import save
        from backend.db import database
        from backend.models import Title

        def seasons(rows):
            return [dict(number=n, episodes=[dict(number=i, title=f"Episode {i}", air_date=d) for i, d in eps]) for n, eps in rows]

        with tempfile.TemporaryDirectory() as tmp, patch.dict(os.environ, {"NX_DATA": tmp, "NX_ALLOW_ANY_EMBED": "0", "NX_EMBED_TEMPLATE": "", "NX_SERIES_EMBED_TEMPLATE": ""}), TestClient(app, base_url="https://testserver") as client:
            with database(True) as db:
                entry = save(db, Title(
                    media_type="anime", title="Frieren", year=2023, status="published", tmdb_id=209867, release_date="2023-09-29",
                    seasons=seasons([(1, [(1, "2023-09-29"), (2, "2023-10-06")]), (2, [(1, "2024-01-01"), (2, "2099-01-01")])]),
                ))
                nomedia = save(db, Title(media_type="anime", title="No Tmdb", year=2020, status="published", release_date="2020-01-01", seasons=seasons([(1, [(1, "2020-01-01")])])))
                manual = save(db, Title(
                    media_type="anime", title="Manual Show", year=2021, status="published", tmdb_id=5, release_date="2021-01-01",
                    seasons=[dict(number=1, episodes=[dict(number=1, title="One", air_date="2021-01-01", playback_url="https://media.example.org/one.mp4")])],
                ))
            slug = client.get(f"/api/titles/{entry}").json()["slug"]
            self.assertEqual(slug, "frieren-2023")

            # token issue: the page only gets /api/embed/<token>; the redirect goes to the generated player
            result = client.get(f"/api/titles/{slug}/episodes/1/2/playback")
            self.assertEqual(result.status_code, 200)
            self.assertIn("no-store", result.headers["cache-control"])
            body = result.json()
            self.assertEqual(body["reason"], "template")
            self.assertRegex(body["source"]["url"], r"^/api/embed/[A-Za-z0-9_-]{20,64}$")
            self.assertEqual(body["sources"], [body["source"]])
            self.assertTrue(body["source"]["events"])
            self.assertNotIn("framextv", result.text)
            self.assertNotIn("{tmdb_id}", result.text)
            self.assertEqual(real_url(client, body["source"]["url"]), "https://framextv.fun/embed/209867/1/2?autoplay=1&muted=0")
            token = body["source"]["url"]
            self.assertEqual(client.get(token, headers={"Sec-Fetch-Dest": "document", "Sec-Fetch-Site": "none", "User-Agent": "testclient"}, follow_redirects=False).status_code, 403)
            self.assertEqual(client.get(token, headers={"Sec-Fetch-Dest": "iframe", "Sec-Fetch-Site": "same-origin", "User-Agent": "another-device"}, follow_redirects=False).status_code, 404)
            self.assertEqual(client.get(token, headers={"Sec-Fetch-Dest": "iframe", "Sec-Fetch-Site": "cross-site", "User-Agent": "testclient"}, follow_redirects=False).status_code, 403)
            self.assertEqual(client.get(f"/api/titles/{slug}/episodes/1/2/playback", headers={"Sec-Fetch-Site": "cross-site"}).status_code, 403)

            # old numeric id references still resolve
            self.assertEqual(client.get(f"/api/titles/nx{entry}/episodes/2/1/playback").json()["reason"], "template")

            # unreleased / unlisted / no TMDB id: clean "unavailable" with no source and no token
            for path, reason in [(f"{slug}/episodes/2/2", "unreleased"), (f"{slug}/episodes/1/99", "unavailable"), (f"{slug}/episodes/7/1", "unavailable"), (f"no-tmdb-2020/episodes/1/1", "unavailable")]:
                data = client.get(f"/api/titles/{path}/playback").json()
                self.assertEqual((data["source"], data["sources"], data["reason"]), (None, [], reason), path)

            # the episode's own direct link still works and is also only handed out as a token
            data = client.get(f"/api/titles/manual-show-2021/episodes/1/1/playback").json()
            self.assertEqual((data["reason"], data["source"]["kind"]), ("manual", "direct"))
            self.assertNotIn("media.example.org", json.dumps(data))
            self.assertEqual(real_url(client, data["source"]["url"]), "https://media.example.org/one.mp4")

            # admin setting: validated, used for new links, never in public JSON
            provision("tester", "anime-test-password")
            login = client.post("/api/admin/login", json={"username": "tester", "password": "anime-test-password"})
            client.headers["X-CSRF-Token"] = login.json()["csrf"]
            settings = "/api/admin/settings"
            self.assertEqual(client.get(settings).json()["series_embed_template"], "")
            for bad in ("https://p.example.org/{tmdb_id}", "http://p.example.org/{tmdb_id}/{season}/{episode}", "https://p.example.org/{season}/{episode}"):
                self.assertEqual(client.put(settings, json={"series_embed_template": bad}).status_code, 422, bad)
            template = "https://player.example.org/watch/{tmdb_id}/{season}/{episode}?lang=en"
            self.assertEqual(client.put(settings, json={"series_embed_template": template}).status_code, 200)
            self.assertEqual(client.get(settings).json()["series_embed_template"], template)
            token = client.get(f"/api/titles/{slug}/episodes/2/1/playback").json()["source"]["url"]
            self.assertEqual(real_url(client, token), "https://player.example.org/watch/209867/2/1?lang=en")
            for public_path in (f"/api/titles/{slug}", "/api/site", "/api/home", f"/api/titles/{slug}/related", "/api/titles?media_type=anime"):
                text = client.get(public_path).text
                for secret in ("player.example.org", "framextv", "series_embed_template", "embed_template"):
                    self.assertNotIn(secret, text, (public_path, secret))
            self.assertEqual(client.put(settings, json={"series_embed_template": ""}).status_code, 200)

            # listings, search and home carry the name slug that the cards link to
            for path in ("/api/titles?media_type=anime", "/api/titles?q=Frieren&media_type=anime"):
                items = client.get(path).json()["items"]
                self.assertIn(slug, [i["slug"] for i in items], path)
            self.assertEqual(client.get(f"/anime/{slug}", follow_redirects=False).status_code, 200)

            # old links: /anime/nx<id> and the watch forms (flat episode numbers become season + episode)
            def goes(path, target):
                r = client.get(path, follow_redirects=False)
                self.assertEqual((r.status_code, r.headers.get("location")), (301, target), path)
            goes(f"/anime/nx{entry}", f"/anime/{slug}")
            goes(f"/watch/anime/nx{entry}", f"/watch/anime/{slug}")
            goes(f"/watch/anime/nx{entry}/1", f"/watch/anime/{slug}/1/1")
            goes(f"/watch/anime/nx{entry}/3", f"/watch/anime/{slug}/2/1")
            goes(f"/watch/anime/nx{entry}/2/1", f"/watch/anime/{slug}/2/1")
            goes(f"/watch/anime/{slug}/4", f"/watch/anime/{slug}/2/2")
            goes(f"/watch/anime/{slug}/99", f"/watch/anime/{slug}/1/99")
            goes(f"/watch/anime/{slug}?episode=3&from=home", f"/watch/anime/{slug}/2/1?from=home")
            goes(f"/watch/anime/nx{entry}/3?t=5", f"/watch/anime/{slug}/2/1?t=5")
            goes(f"/title/{entry}", f"/anime/{slug}")
            goes(f"/watch/{entry}", f"/watch/anime/{slug}")
            for ok in (f"/watch/anime/{slug}", f"/watch/anime/{slug}/2/1", f"/anime/{slug}"):
                self.assertEqual(client.get(ok, follow_redirects=False).status_code, 200, ok)
            self.assertEqual(client.get(f"/watch/anime/{slug}/1/2/3", follow_redirects=False).status_code, 404)
            self.assertEqual(client.get("/watch/anime/nx999999", follow_redirects=False).status_code, 200)  # unknown id: the app shows "not found"


class LegacyEpisodeMapping(unittest.TestCase):
    def test_flat_index_to_season_episode(self):
        try:
            from backend.slugs import legacy_episode
        except ImportError as e:
            self.skipTest(f"Runtime dependency unavailable: {e}")
        seasons = [dict(number=1, episodes=[dict(number=1), dict(number=2)]), dict(number=2, episodes=[dict(number=1), dict(number=2)])]
        self.assertEqual([legacy_episode(seasons, n) for n in (1, 2, 3, 4)], [(1, 1), (1, 2), (2, 1), (2, 2)])
        self.assertEqual(legacy_episode(seasons, 9), (1, 9))
        self.assertEqual(legacy_episode([], 3), (1, 3))


if __name__ == "__main__":
    unittest.main()
