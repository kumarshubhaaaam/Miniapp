"""Offline episode playback, URL privacy, release checks and canonical anime links."""
import hashlib
import os
import tempfile
import unittest
from unittest.mock import patch
from fastapi.testclient import TestClient
from backend.main import app
from backend.auth import provision
from backend.catalog import save
from backend.db import database
from backend.models import Title
from tools.build import build


class AnimePlaybackTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        build()

    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.env = patch.dict(os.environ, {"NX_DATA": self.temp.name, "TMDB_TOKEN": "", "NX_ALLOW_ANY_EMBED": "0", "NX_EMBED_TEMPLATE": "", "NX_IMDB_EMBED_TEMPLATE": "", "NX_APPROVED_EMBED_ORIGINS": ""})
        self.env.start(); self.addCleanup(self.env.stop)
        self.client = TestClient(app, base_url="https://testserver")
        self.client.__enter__(); self.addCleanup(self.client.__exit__, None, None, None)
        seasons = [{"number":1,"episodes":[{"number":1,"title":"First","air_date":"2020-01-01"},{"number":3,"title":"Third","air_date":"2020-01-02"}]},{"number":2,"episodes":[{"number":1,"title":"New season","air_date":"2021-01-01"},{"number":2,"title":"Direct","playback_url":"https://media.example.org/licensed.mp4"},{"number":3,"title":"Future","air_date":"2199-01-01","playback_url":"https://media.example.org/future.mp4"}]}]
        with database(True) as db:
            self.entry = save(db, Title(title="Anime Demo",year=2020,media_type="anime",status="published",tmdb_id=555,release_date="2020-01-01",seasons=seasons))
            self.missing = save(db, Title(title="Missing ID",media_type="anime",status="published",seasons=seasons))
            self.series = save(db, Title(title="Series Demo",media_type="series",status="published",tmdb_id=556,seasons=seasons))
            self.draft = save(db, Title(title="Draft Anime",media_type="anime",status="draft",tmdb_id=557,seasons=seasons))
            self.future = save(db, Title(title="Future Anime",media_type="anime",status="published",tmdb_id=558,release_date="2199-01-01",seasons=seasons))
        self.slug = "anime-demo-2020"

    def playback(self, ref=None, season=2, episode=1):
        return self.client.get(f"/api/titles/{ref or self.slug}/episodes/{season}/{episode}/playback")

    def redeem(self, url, **extra):
        return self.client.get(url, headers={"Sec-Fetch-Site":"same-origin","Sec-Fetch-Dest":"iframe","User-Agent":"testclient"}|extra, follow_redirects=False)

    def login(self):
        provision("anime-test", "strong-test-password")
        login = self.client.post("/api/admin/login",json={"username":"anime-test","password":"strong-test-password"})
        self.client.headers["X-CSRF-Token"] = login.json()["csrf"]

    def test_episode_token_and_season_identity(self):
        result = self.playback()
        self.assertEqual(result.status_code,200)
        self.assertIn("no-store",result.headers["cache-control"])
        body=result.json(); self.assertEqual(body["reason"],"template")
        source=body["source"]; self.assertEqual(source["kind"],"embed")
        self.assertTrue(source["url"].startswith("/api/embed/"))
        self.assertEqual(source["message_origin_sha256"],hashlib.sha256(b"https://framextv.fun").hexdigest())
        self.assertNotIn("framextv.fun",result.text)
        self.assertEqual(self.redeem(source["url"]).headers["location"],"https://framextv.fun/embed/555/2/1?autoplay=1&muted=0")
        self.assertEqual(self.redeem(self.playback(season=1).json()["source"]["url"]).headers["location"],"https://framextv.fun/embed/555/1/1?autoplay=1&muted=0")
        self.assertEqual(self.redeem(source["url"],**{"Sec-Fetch-Dest":"document"}).status_code,403)
        self.assertEqual(self.redeem(source["url"],**{"User-Agent":"other-device"}).status_code,404)
        self.assertEqual(self.redeem(source["url"],**{"Sec-Fetch-Site":"cross-site"}).status_code,403)
        self.assertEqual(self.playback(self.draft).status_code,404)
        self.assertEqual(self.playback(episode=9).json()["reason"],"unavailable")
        self.assertEqual(self.playback(self.missing).json()["reason"],"unavailable")
        self.assertEqual(self.redeem(self.playback(self.series).json()["source"]["url"]).headers["location"],"https://framextv.fun/embed/556/2/1?autoplay=1&muted=0")

    def test_manual_unreleased_and_public_payload(self):
        direct=self.playback(episode=2).json()
        self.assertEqual(direct["reason"],"manual")
        self.assertEqual(direct["source"]["kind"],"direct")
        self.assertEqual(self.redeem(direct["source"]["url"]).headers["location"],"https://media.example.org/licensed.mp4")
        self.assertEqual(self.playback(episode=3).json(),{"source":None,"sources":[],"reason":"unreleased"})
        self.assertEqual(self.playback(self.future).json()["reason"],"unreleased")
        detail=self.client.get(f"/api/titles/{self.slug}").json()
        self.assertEqual([ep["playable"] for ep in detail["seasons"][1]["episodes"]],[True,True,False])
        self.assertTrue(all(ep["playback_url"]=="" for season in detail["seasons"] for ep in season["episodes"]))
        for path in ("/api/home","/api/site",f"/api/titles/{self.slug}","/api/titles?media_type=anime"):
            body=self.client.get(path).text
            for forbidden in ("framextv.fun","embed_template","media.example.org"):
                self.assertNotIn(forbidden,body,path)

    def test_private_setting_and_csp(self):
        self.login()
        setting="/api/admin/settings"
        self.assertEqual(self.client.get(setting).json()["series_embed_template"],"https://framextv.fun/embed/{tmdb_id}/{season}/{episode}")
        for bad in ("http://video.example.org/{tmdb_id}/{season}/{episode}","https://video.example.org/{tmdb_id}/{episode}","https://video.example.org/{tmdb_id}/{season}/{episode}/{other}"):
            self.assertEqual(self.client.put(setting,json={"series_embed_template":bad}).status_code,422)
        template="https://video.example.org/show/{tmdb_id}/{season}/{episode}?muted=1"
        self.assertEqual(self.client.put(setting,json={"series_embed_template":template}).status_code,200)
        source=self.playback().json()["source"]
        self.assertEqual(self.redeem(source["url"]).headers["location"],"https://video.example.org/show/555/2/1?muted=1&autoplay=1")
        for path in ("/",f"/watch/anime/{self.slug}/2/1"):
            r=self.client.get(path); self.assertEqual(r.status_code,200)
            self.assertIn("https://video.example.org",r.headers["content-security-policy"])
        self.assertNotIn("video.example.org",self.client.get("/api/site").text)
        self.assertNotIn("video.example.org",self.client.get("/api/home").text)
        self.assertEqual(self.client.put(setting,json={"series_embed_template":""}).status_code,200)
        self.assertEqual(self.playback().json()["reason"],"unavailable")

    def test_slug_routes(self):
        def redirect(path,target):
            r=self.client.get(path,follow_redirects=False)
            self.assertEqual(r.status_code,301); self.assertEqual(r.headers["location"],target)
        redirect(f"/anime/nx{self.entry}",f"/anime/{self.slug}")
        redirect(f"/watch/anime/nx{self.entry}/1",f"/watch/anime/{self.slug}/1/1")
        redirect(f"/watch/anime/nx{self.entry}/3",f"/watch/anime/{self.slug}/2/1")
        redirect(f"/watch/anime/{self.slug}?episode=3",f"/watch/anime/{self.slug}/2/1")
        redirect(f"/watch/anime/nx{self.entry}/2/1",f"/watch/anime/{self.slug}/2/1")
        for path in (f"/anime/{self.slug}",f"/watch/anime/{self.slug}/2/1"):
            self.assertEqual(self.client.get(path).status_code,200)
        self.assertEqual(self.client.get(f"/anime/nx{self.draft}",follow_redirects=False).status_code,404)
        self.assertEqual(self.client.get("/api/titles?media_type=anime&q=Anime%20Demo").json()["items"][0]["slug"],self.slug)
