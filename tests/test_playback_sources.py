import os
import tempfile
import unittest
from unittest.mock import patch
from fastapi.testclient import TestClient
from backend.playback import approved_origins, movie_playback, resolve
from backend.db import database
from backend.catalog import save
from backend.models import Title

class PlaybackTests(unittest.TestCase):
    def setUp(self):
        self.row = dict(media_type='movie',status='published',upcoming=False,tmdb_id=101,release_date='2000-01-01',playback_url='')
        self.env = patch.dict(os.environ, {'NX_APPROVED_EMBED_ORIGINS':'https://video.example.org', 'NX_LICENSED_MOVIE_SOURCES':'{"101":"https://video.example.org/embed/demo"}'})
        self.env.start()
        self.addCleanup(self.env.stop)

    def test_manual_priority(self):
        self.assertEqual(movie_playback(self.row | {'playback_url':'https://media.example.org/demo.mp4'})['reason'], 'manual')
        self.assertEqual(movie_playback(self.row | {'playback_url':'https://media.example.org/demo.mp4'})['source']['kind'], 'direct')

    def test_manual_unsupported_not_replaced(self):
        self.assertEqual(movie_playback(self.row | {'playback_url':'https://unknown.example.org/embed/demo'}), {'source':None,'reason':'unsupported'})

    def test_cleared_movie_fallback(self):
        self.assertEqual(movie_playback(self.row)['reason'], 'licensed_fallback')
        self.assertEqual(movie_playback(self.row)['source']['url'],'https://video.example.org/embed/demo')
        self.assertIsNone(movie_playback(self.row | {'tmdb_id':102})['source'])
        self.assertIsNone(movie_playback(self.row | {'tmdb_id':None})['source'])

    def test_unreleased_draft_and_other_media(self):
        for update in ({'upcoming':True},{'status':'draft'},{'media_type':'series'},{'release_date':'2199-01-01'},{'release_date':None},{'release_date':None,'release_status':'Planned'}):
            self.assertIsNone(movie_playback(self.row | update)['source'])

    def test_origin_validation(self):
        with patch.dict(os.environ,{'NX_APPROVED_EMBED_ORIGINS':'https://video.example.org,https://bad.example.org/path,https://bad.example.org;script-src,https://127.0.0.1,https://user@example.org,https://foo.local,https://video.example.org'}):
            self.assertEqual(approved_origins(),['https://video.example.org'])
        for url in ('javascript:alert(1)','http://video.example.org/embed/demo','https://video.example.org.evil.org/embed/demo','https://video.example.org@evil.org/embed/demo','https://video.example.org:8443/embed/demo','https://127.0.0.1/file.mp4','https://foo.local/file.mp4'):
            self.assertIsNone(resolve(url, approved_origins()))

    def test_official_embeds(self):
        self.assertEqual(resolve('https://www.youtube.com/watch?v=abcdefghijk')['provider'],'YouTube')
        self.assertEqual(resolve('https://player.vimeo.com/video/123')['provider'],'Vimeo')

    def test_bad_registry_fails_closed(self):
        with patch.dict(os.environ,{'NX_LICENSED_MOVIE_SOURCES':'{bad'}):
            self.assertIsNone(movie_playback(self.row)['source'])

    def test_api_and_csp(self):
        try:
            from backend.main import app
        except ModuleNotFoundError as e:
            self.skipTest(f"Runtime dependency unavailable: {e.name}")
        with tempfile.TemporaryDirectory() as tmp, patch.dict(os.environ,{'NX_DATA':tmp}), TestClient(app) as client:
            with database(True) as db:
                entry=save(db, Title(title='Licensed demo',status='published',tmdb_id=101,release_date='2000-01-01'))
                draft=save(db, Title(title='Private demo',tmdb_id=102))
            result=client.get(f'/api/titles/{entry}/playback')
            self.assertEqual(result.status_code,200)
            self.assertEqual(result.json()['reason'],'licensed_fallback')
            self.assertIn('no-store',result.headers['cache-control'])
            self.assertEqual(client.get(f'/api/titles/{draft}/playback').status_code,404)
            for url in ('/', f'/watch/nx{entry}'):
                csp=client.get(url).headers['content-security-policy']
                self.assertIn('https://video.example.org',csp)
                self.assertIn('https://player.vimeo.com',csp)
            self.assertNotIn('https://video.example.org',client.get('/admin').headers['content-security-policy'])

if __name__=='__main__': unittest.main()
