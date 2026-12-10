"""Telegram mini app for file-share links: page, headers and the relay to the bot (a fake bot server runs in a thread)."""
import json
import os
import threading
import unittest
from http.server import BaseHTTPRequestHandler, HTTPServer

from tests.runtime import Runtime

SECRET = "test-secret-123"
seen = []


class FakeBot(BaseHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def _send(self, code, data):
        raw = json.dumps(data).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def do_GET(self):
        if self.headers.get("X-Secret") != SECRET:
            return self._send(404, {})
        if self.path == "/api/miniapp/link/PACK01":
            return self._send(200, {"ok": True, "count": 3, "label": "Movie Pack", "start_url": "https://t.me/b?start=PACK01"})
        self._send(200, {"ok": False})

    def do_POST(self):
        if self.headers.get("X-Secret") != SECRET:
            return self._send(404, {})
        body = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        seen.append(body)
        self._send(200, {"status": "sent"})


class TgFiles(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.fake = HTTPServer(("127.0.0.1", 0), FakeBot)
        threading.Thread(target=cls.fake.serve_forever, daemon=True).start()
        cls.env = {k: os.environ.get(k) for k in ("TG_BOT_API", "TG_SECRET")}
        os.environ["TG_BOT_API"] = f"http://127.0.0.1:{cls.fake.server_port}"
        os.environ["TG_SECRET"] = SECRET
        cls.rt = Runtime().__enter__()
        cls.c = cls.rt.http

    @classmethod
    def tearDownClass(cls):
        cls.rt.__exit__(None, None, None)
        cls.fake.shutdown()
        for k, v in cls.env.items():
            os.environ.pop(k, None) if v is None else os.environ.__setitem__(k, v)

    def test_page_headers_allow_telegram_only_here(self):
        for path in ("/tg", "/tg/PACK01"):
            r = self.c.get(path)
            self.assertEqual(r.status_code, 200)
            self.assertIn("https://telegram.org", r.headers["content-security-policy"])
            self.assertIn("frame-ancestors https://web.telegram.org", r.headers["content-security-policy"])
            self.assertNotIn("x-frame-options", r.headers)
        home = self.c.get("/")  # the bot's NetXStream menu button opens this inside Telegram (Telegram Web uses an iframe)
        self.assertNotIn("x-frame-options", home.headers)
        self.assertIn("frame-ancestors https://web.telegram.org", home.headers["content-security-policy"])
        self.assertNotIn("script-src 'self' https://telegram.org", home.headers["content-security-policy"])  # no Telegram script on the site
        for path in ("/admin", "/api/titles?size=1"):  # admin and API stay unframeable
            r = self.c.get(path)
            self.assertEqual(r.headers["x-frame-options"], "DENY", path)
            self.assertIn("frame-ancestors 'none'", r.headers["content-security-policy"], path)

    def test_static_files(self):
        self.assertEqual(self.c.get("/tg-static/app.js").status_code, 200)
        self.assertEqual(self.c.get("/tg-static/app.css").status_code, 200)
        self.assertEqual(self.c.get("/tg-static/../main.py").status_code, 404)
        self.assertEqual(self.c.get("/tg-static/secret.txt").status_code, 404)
        self.assertEqual(self.c.get("/tg-static/index.html").status_code, 404)
        self.assertEqual(self.c.get("/tg-static/..%2Fmain.py").status_code, 404)
        self.assertEqual(self.c.get("/tg-static/%2e%2e/main.py").status_code, 404)

    def test_site_fonts_served_same_origin(self):
        for font in ("manrope.woff2", "bricolage-grotesque.woff2"):
            r = self.c.get(f"/tg-static/{font}")
            self.assertEqual(r.status_code, 200, font)
            self.assertEqual(r.headers["content-type"], "font/woff2")
            self.assertTrue(r.content.startswith(b"wOF2"), font)
        self.assertEqual(self.c.get("/tg-static/other.woff2").status_code, 404)

    def test_page_uses_only_same_origin_assets(self):
        page = self.c.get("/tg/PACK01").text
        css = self.c.get("/tg-static/app.css").text
        self.assertNotIn("fonts.googleapis", page + css)
        self.assertNotRegex(css, r"url\((?!/tg-static/)")  # every url() is a /tg-static file
        self.assertNotRegex(page + css, r"index-[A-Za-z0-9_-]{8}\.css|/assets/[0-9a-f]{16}")  # no hashed build names
        for ident in ("card", "eyebrow", "title", "meta", "action", "msg", "again"):
            self.assertIn(f'id="{ident}"', page)

    def test_link_info_relay(self):
        self.assertEqual(self.c.get("/api/tg/link/PACK01").json()["count"], 3)
        self.assertFalse(self.c.get("/api/tg/link/UNKNOWN9").json()["ok"])
        self.assertFalse(self.c.get("/api/tg/link/bad!").json()["ok"])

    def test_send_relay(self):
        seen.clear()
        r = self.c.post("/api/tg/send", json={"token": "PACK01", "initData": "auth_date=1&hash=x"})
        self.assertEqual(r.json(), {"status": "sent"})
        self.assertEqual(seen, [{"token": "PACK01", "initData": "auth_date=1&hash=x"}])
        self.assertEqual(self.c.post("/api/tg/send", json={"token": "PACK01", "initData": ""}).json(), {"status": "auth"})
        self.assertEqual(self.c.post("/api/tg/send", json={"token": "x", "initData": "a=b"}).json(), {"status": "invalid"})
        self.assertEqual(self.c.post("/api/tg/send", content=b"not json").json(), {"status": "error"})

    def test_movie_site_untouched(self):
        for path in ("/", "/movies", "/search"):
            self.assertEqual(self.c.get(path).status_code, 200, path)
        self.assertEqual(self.c.get("/api/titles?size=1").status_code, 200)


if __name__ == "__main__":
    unittest.main()
