import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
from starlette.requests import Request
from backend.admin_host import admin_host_gate


class AdminHostTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)
        (self.root / 'dist/assets/5c1e9a47d02b3f68/admin').mkdir(parents=True)
        self.env = patch.dict('os.environ', {'NX_ADMIN_HOST': 'admin.netxstream.online'})
        self.env.start()
        self.addCleanup(self.env.stop)

    def gate(self, path, host='netxstream.online', method='GET', extra=()):
        req = Request({'type': 'http', 'method': method, 'scheme': 'https', 'path': path,
                       'root_path': '', 'query_string': b'', 'headers': [(b'host', host.encode()), *extra]})
        return admin_host_gate(req, self.root)

    def test_public_admin_blocked(self):
        for path in ('/admin', '/admin/', '/admin/login', '/api/admin', '/api/admin/login', '/api/admin/titles', '/admin.html', '/assets/5c1e9a47d02b3f68/app.js'):
            with self.subTest(path=path):
                self.assertEqual(self.gate(path).status_code, 404)

    def test_public_unchanged(self):
        for path in ('/', '/anime', '/movies', '/tg', '/api/home', '/api/titles', '/assets/0000000000000000/index.js'):
            self.assertIsNone(self.gate(path))

    def test_admin_allowed(self):
        for path in ('/admin', '/api/admin/login', '/assets/5c1e9a47d02b3f68/app.js'):
            self.assertIsNone(self.gate(path, 'admin.netxstream.online'))
            self.assertIsNone(self.gate(path, 'ADMIN.NETXSTREAM.ONLINE:443'))

    def test_root_redirect(self):
        r = self.gate('/', 'admin.netxstream.online')
        self.assertEqual(r.status_code, 307)
        self.assertEqual(r.headers['location'], '/admin')

    def test_forwarded_host_ignored(self):
        self.assertEqual(self.gate('/api/admin/login', extra=((b'x-forwarded-host', b'admin.netxstream.online'),)).status_code, 404)

    def test_duplicate_host_rejected(self):
        self.assertEqual(self.gate('/admin', 'admin.netxstream.online', extra=((b'host', b'netxstream.online'),)).status_code, 404)

    def test_wrong_hostname(self):
        for host in ('admin.netxstream.online.evil.invalid', '127.0.0.1', 'netxstream.online:443'):
            self.assertEqual(self.gate('/admin', host).status_code, 404)

    def test_local_opt_out(self):
        with patch.dict('os.environ', {'NX_ADMIN_HOST': ''}):
            self.assertIsNone(self.gate('/admin'))
