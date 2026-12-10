"""Tests for the new public/stable-admin split, independent of a live catalog."""
import hashlib, os, re, tempfile, unittest
from pathlib import Path
from unittest.mock import patch
from backend.db import database, migrate, ROOT
from backend.catalog import save, detail, listing, Filters, related
from backend.models import Title
from tools.build import build

class TemplateTests(unittest.TestCase):
    def test_build_and_admin_identity(self):
        build()
        shell=(ROOT/'dist/index.html').read_text()
        version=re.search(r'/assets/([0-9a-f]{16})/bootstrap.js',shell)[1]
        for name in re.findall(r'/assets/'+version+r'/([^" ]+)',shell):
            self.assertTrue((ROOT/'dist/assets'/version/name).is_file(),name)
        stable=ROOT/'stable-admin-dist';self.assertEqual((ROOT/'dist/admin.html').read_bytes(),(stable/'index.html').read_bytes())
        admin_version=re.search(rb'/assets/([0-9a-f]{16})/app.js',(stable/'index.html').read_bytes())[1].decode()
        for f in (ROOT/'dist/assets'/admin_version).rglob('*'):
            if f.is_file():self.assertEqual(f.read_bytes(),(stable/'assets'/admin_version/f.relative_to(ROOT/'dist/assets'/admin_version)).read_bytes())
        css=(ROOT/'public/assets/index-CkplFQQi.css').read_bytes()
        self.assertEqual(hashlib.sha256(css).hexdigest(),CSS_HASH)
        self.assertIn(b'@keyframes fx-kenburns',css)
    def test_catalog_visibility_and_sorting(self):
        with tempfile.TemporaryDirectory() as tmp, patch.dict(os.environ,{'NX_DATA':tmp}):
            migrate()
            with database(True) as db:
                old=save(db,Title(title='Old demo',status='published',release_date='2001-01-01'))
                new=save(db,Title(title='New demo',status='published',release_date='2024-01-01'))
                future=save(db,Title(title='Future demo',status='published',release_date='2199-01-01',playback_url='https://example.com/video.mp4'))
                save(db,Title(title='Private demo'))
                self.assertEqual([r['id'] for r in listing(db,Filters(sort='oldest'))['items']],[old,new,future])
                self.assertEqual(detail(db,future,True)['playback_url'],'')
                self.assertEqual(listing(db,Filters(upcoming=True))['total'],1)
                self.assertEqual(listing(db,Filters(upcoming=False))['total'],2)
                self.assertIsInstance(related(db,old),list)
CSS_HASH='7acf49d7d1d8cc23cccff8130184f15301ba6ffb89a4fa6b4201949dc13af718'
