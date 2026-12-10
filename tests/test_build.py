import base64
import hashlib
import re
import unittest
from backend.db import ROOT


class BuildAcceptance(unittest.TestCase):
    def test_clean_release_and_original_fonts(self):
        reference = (ROOT / "reference/index.html").read_bytes()
        self.assertEqual(
            hashlib.sha256(reference).hexdigest(),
            "e1187d54ea322176b2afaf6128bc2b28f27000e110d9c09ea9c4aa588dc72112",
        )
        shell = (ROOT / "dist/index.html").read_text()
        self.assertLess(len(shell.encode()), 2048)
        release = ROOT / "dist" / re.search(r'src="/(assets/[^/]+)/app.js"', shell)[1]
        self.assertTrue((release / "app.js").is_file())
        for path in release.rglob("*"):
            self.assertNotIn(path.suffix, [".sqlite", ".pyc", ".py", ".csv", ".json"])
            if path.suffix in [".css", ".js", ".html"]:
                data = path.read_text()
                self.assertNotIn("data:image/webp;base64,", data)
                self.assertNotIn("nx-admin-data", data)
        css = (release / "assets/theme.css").read_text()
        for name, encoded in zip(
            ["bricolage-grotesque", "manrope"],
            re.findall(rb"data:font/woff2;base64,([a-zA-Z0-9+/=]+)", reference),
            strict=True,
        ):
            self.assertEqual(
                (release / f"assets/{name}.woff2").read_bytes(),
                base64.b64decode(encoded),
            )
            self.assertIn(name + ".woff2", css)
        self.assertIn("--ease-glass", css)
        self.assertIn("@keyframes fx-kenburns", css)
