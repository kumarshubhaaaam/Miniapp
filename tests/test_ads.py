"""Monetag ads: switched on/off from the admin settings; the CSP is only widened while ads are ON."""
import os
import tempfile
import unittest

from backend import ads
from backend.db import database, migrate

CSP = "default-src 'self'; script-src 'self' https://telegram.org; connect-src 'self'; frame-src https://www.youtube-nocookie.com; object-src 'none'"


def put(**values):
    with database(True) as db:
        for key, value in values.items():
            db.execute("INSERT OR REPLACE INTO settings VALUES(?,?)", (key, value))


class Ads(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.old = os.environ.get("NX_DATA")
        os.environ["NX_DATA"] = self.temp.name
        migrate()

    def tearDown(self):
        os.environ.pop("NX_AD_HOSTS", None)
        if self.old is None:
            os.environ.pop("NX_DATA", None)
        else:
            os.environ["NX_DATA"] = self.old
        self.temp.cleanup()

    def test_off_by_default(self):
        self.assertFalse(ads.enabled())

    def test_needs_switch_and_zone(self):
        put(ads_enabled="1")
        self.assertFalse(ads.enabled())
        put(ads_zone_id="1234567")
        self.assertTrue(ads.enabled())
        put(ads_enabled="0")
        self.assertFalse(ads.enabled())
        put(ads_enabled="1", ads_zone_id="abc")
        self.assertFalse(ads.enabled())

    def test_csp_only_adds_monetag(self):
        csp = ads.relax_csp(CSP)
        self.assertIn("script-src 'self' https://libtl.com", csp)
        self.assertIn("connect-src 'self' https:", csp)
        self.assertIn("frame-src https: ", csp)
        self.assertIn("object-src 'none'", csp)
        script = [d for d in csp.split("; ") if d.startswith("script-src")][0].split()
        self.assertNotIn("https:", script)  # no blanket script permission

    def test_extra_hosts_are_validated(self):
        os.environ["NX_AD_HOSTS"] = "https://cdn.example.com http://evil.example https://x'; script-src * bad"
        csp = ads.relax_csp(CSP)
        self.assertIn("https://cdn.example.com", csp)
        self.assertNotIn("evil.example", csp)
        self.assertNotIn("script-src *", csp)


if __name__ == "__main__":
    unittest.main()
