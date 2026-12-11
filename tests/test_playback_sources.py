import os
import tempfile
import unittest
from unittest.mock import patch
from fastapi.testclient import TestClient
from backend.auth import provision
from backend.playback import approved_origins, movie_playback, resolve
from backend.db import database
from backend.catalog import save
from backend.models import Title


def real_url(client, url):
    """The page only gets /api/embed/<token>; opening it from an iframe redirects to the real player."""
    r = client.get(url, headers={"Sec-Fetch-Dest": "iframe", "Sec-Fetch-Site": "same-origin", "User-Agent": "testclient"}, follow_redirects=False)
    assert r.status_code == 302, r.status_code
    return r.headers["location"]


class PlaybackTests(unittest.TestCase):
    def setUp(self):
        self.row = dict(media_type='movie',status='published',upcoming=False,tmdb_id=101,release_date='2000-01-01',playback_url='')
        self.base = 'https://primary.example.org'
        self.tmdb = 'https://secondary.example.org/{tmdb_id}'
        self.env = patch.dict(os.environ, {'NX_ALLOW_ANY_EMBED':'0', 'NX_EMBED_TEMPLATE':self.tmdb, 'NX_IMDB_EMBED_TEMPLATE':'', 'NX_APPROVED_EMBED_ORIGINS':'https://video.example.org', 'NX_LICENSED_MOVIE_SOURCES':'{"101":"https://video.example.org/embed/demo"}'})
        self.env.start()
        self.addCleanup(self.env.stop)

    def test_manual_priority(self):
        self.assertEqual(movie_playback(self.row | {'playback_url':'https://media.example.org/demo.mp4'})['reason'], 'manual')
        self.assertEqual(movie_playback(self.row | {'playback_url':'https://media.example.org/demo.mp4'})['source']['kind'], 'direct')

    def test_manual_template_with_missing_id(self):
        for key in ('imdb_id', 'tmdb_id'):
            row = self.row | {key:None, 'playback_url':'https://video.example.org/{'+key+'}'}
            self.assertEqual(movie_playback(row), {'source':None, 'reason':'unsupported', 'sources':[]})

    def test_manual_unsupported_not_replaced(self):
        for base in ('', self.base):
            self.assertEqual(movie_playback(self.row | {'playback_url':'https://unknown.example.org/embed/demo'}, primary_embed_base=base), {'source':None,'reason':'unsupported','sources':[]})

    def test_cleared_movie_fallback(self):
        self.assertEqual(movie_playback(self.row)['reason'], 'licensed_fallback')
        self.assertEqual(movie_playback(self.row)['source']['url'],'https://video.example.org/embed/demo')
        self.assertEqual(movie_playback(self.row | {'tmdb_id':102})['source']['url'], self.tmdb.replace('{tmdb_id}', '102'))
        self.assertIsNone(movie_playback(self.row | {'tmdb_id':None})['source'])

    def test_unreleased_draft_and_other_media(self):
        for update in ({'upcoming':True},{'status':'draft'},{'media_type':'series'},{'release_date':'2199-01-01'},{'release_date':None},{'release_date':None,'release_status':'Planned'}):
            self.assertIsNone(movie_playback(self.row | update)['source'])

    def test_manual_movie_configured_backup(self):
        row = self.row | {'added_via':'manual','imdb_id':'tt4154664','tmdb_id':102}
        result = movie_playback(row, self.tmdb, primary_embed_base=self.base)
        self.assertEqual([s['url'] for s in result['sources']], [self.base+'/tt4154664',self.tmdb.replace('{tmdb_id}','102')])
        result = movie_playback(row | {'imdb_id':None}, self.tmdb, primary_embed_base=self.base)
        self.assertEqual(result['source']['url'],self.tmdb.replace('{tmdb_id}','102'))
        with patch.dict(os.environ,{'NX_EMBED_TEMPLATE':'','NX_LICENSED_MOVIE_SOURCES':'{}'}):
            result = movie_playback(row, primary_embed_base=self.base)
            self.assertEqual(len(result['sources']),1)

    def test_origin_validation(self):
        with patch.dict(os.environ,{'NX_APPROVED_EMBED_ORIGINS':'https://video.example.org,https://bad.example.org/path,https://bad.example.org;script-src,https://127.0.0.1,https://user@example.org,https://foo.local,https://video.example.org'}):
            self.assertEqual(approved_origins(),['https://video.example.org', 'https://secondary.example.org'])
        for url in ('javascript:alert(1)','http://video.example.org/embed/demo','https://video.example.org.evil.org/embed/demo','https://video.example.org@evil.org/embed/demo','https://video.example.org:8443/embed/demo','https://127.0.0.1/file.mp4','https://foo.local/file.mp4'):
            self.assertIsNone(resolve(url, approved_origins()))

    def test_official_embeds(self):
        self.assertEqual(resolve('https://www.youtube.com/watch?v=abcdefghijk')['provider'],'YouTube')
        self.assertEqual(resolve('https://player.vimeo.com/video/123')['provider'],'Vimeo')

    def test_bad_registry_fails_closed(self):
        with patch.dict(os.environ,{'NX_LICENSED_MOVIE_SOURCES':'{bad'}):
            self.assertEqual(movie_playback(self.row)['reason'], 'template')

    def test_server_order_and_duplicates(self):
        row = self.row | {'imdb_id':'tt4154664'}
        primary, secondary = self.base + '/tt4154664', self.tmdb.replace('{tmdb_id}', '101')
        manual = 'https://media.example.org/movie.mp4'
        for override, expected in [('', [primary, secondary]), (manual, [manual, primary, secondary]), (primary, [primary, secondary])]:
            result = movie_playback(row | {'playback_url':override}, self.tmdb, primary_embed_base=self.base + '/')
            self.assertEqual([s['url'] for s in result['sources']], expected)
            self.assertEqual([s['label'] for s in result['sources']], [f'Server {i+1}' for i in range(len(expected))])
            self.assertEqual(result['source'] | {'label':'Server 1'}, result['sources'][0])
            self.assertEqual(result['reason'], 'manual' if override else 'primary')

    def test_missing_or_invalid_imdb_uses_tmdb(self):
        for imdb in (None, 'tt12', 'tt4154664/other'):
            result = movie_playback(self.row | {'imdb_id':imdb}, self.tmdb, primary_embed_base=self.base)
            self.assertEqual([s['url'] for s in result['sources']], [self.tmdb.replace('{tmdb_id}', '101')])

    def test_empty_or_invalid_base_keeps_legacy_source(self):
        legacy = 'https://legacy.example.org/{imdb_id}'
        row = self.row | {'imdb_id':'tt4154664'}
        for base in ('', 'http://bad.example.org', 'https://example.org/?id='):
            for tmdb, expected in [(101, 'https://video.example.org/embed/demo'), (102, 'https://legacy.example.org/tt4154664')]:
                result = movie_playback(row | {'tmdb_id':tmdb}, self.tmdb, legacy, base)
                self.assertEqual([s['url'] for s in result['sources']], [expected])

    def test_api_and_csp(self):
        try:
            from backend.main import app
        except ModuleNotFoundError as e:
            self.skipTest(f"Runtime dependency unavailable: {e.name}")
        with tempfile.TemporaryDirectory() as tmp, patch.dict(os.environ,{'NX_DATA':tmp}), TestClient(app, base_url='https://testserver') as client:
            with database(True) as db:
                entry=save(db, Title(title='Licensed demo',status='published',tmdb_id=101,imdb_id='tt4154664',release_date='2000-01-01'))
                draft=save(db, Title(title='Private demo',tmdb_id=102))
            result=client.get(f'/api/titles/{entry}/playback')
            self.assertEqual(result.status_code,200)
            self.assertEqual(result.json()['reason'],'licensed_fallback')
            self.assertIn('no-store',result.headers['cache-control'])
            self.assertEqual(client.get(f'/api/titles/{draft}/playback').status_code,404)
            provision('tester', 'playback-test-password')
            login = client.post('/api/admin/login', json={'username':'tester','password':'playback-test-password'})
            client.headers['X-CSRF-Token'] = login.json()['csrf']
            settings = '/api/admin/settings'
            self.assertEqual(client.put(settings, json={'primary_embed_base':'http://example.org'}).status_code, 422)
            self.assertEqual(client.put(settings, json={'primary_embed_base':self.base+'/'}).status_code, 200)
            self.assertEqual(client.get(settings).json()['primary_embed_base'], self.base)
            result = client.get(f'/api/titles/{entry}/playback').json()
            self.assertTrue(result['source']['url'].startswith('/api/embed/'))
            self.assertEqual(real_url(client, result['source']['url']), self.base+'/tt4154664')
            token_url = result['source']['url']
            # the link only works from an iframe on this site, on the same device, and is not in any public JSON
            self.assertEqual(client.get(token_url, headers={'Sec-Fetch-Dest':'document','Sec-Fetch-Site':'none','User-Agent':'testclient'}, follow_redirects=False).status_code, 403)
            self.assertEqual(client.get(token_url, headers={'Sec-Fetch-Dest':'iframe','Sec-Fetch-Site':'same-origin','User-Agent':'other-device'}, follow_redirects=False).status_code, 404)
            self.assertEqual(client.get(token_url, headers={'Sec-Fetch-Dest':'iframe','Sec-Fetch-Site':'cross-site','User-Agent':'testclient'}, follow_redirects=False).status_code, 403)
            for public_path in (f'/api/titles/{entry}', '/api/site', '/api/home'):
                body = client.get(public_path).text
                self.assertNotIn(self.base, body, public_path)
                self.assertNotIn('embed_template', body, public_path)
            slug = client.get(f'/api/titles/{entry}').json()['slug']
            self.assertEqual(client.get(f'/api/titles/{slug}').json()['id'], entry)
            self.assertEqual(client.get(f'/movie/nx{entry}', follow_redirects=False).headers['location'], f'/movie/{slug}')
            self.assertEqual(len(result['sources']), 2)
            for url in ('/', f'/watch/nx{entry}'):
                csp=client.get(url).headers['content-security-policy']
                self.assertIn(self.base, csp.split('frame-src ')[1].split(';')[0].split())
                self.assertIn('https://video.example.org',csp)
                self.assertIn('https://player.vimeo.com',csp)
            self.assertNotIn('https://video.example.org',client.get('/admin').headers['content-security-policy'])
            self.assertEqual(client.put(settings, json={'primary_embed_base':''}).status_code, 200)
            self.assertEqual(client.get(f'/api/titles/{entry}/playback').json()['reason'], 'licensed_fallback')

if __name__=='__main__': unittest.main()
