"""Optional dedicated admin hostname. Never trust forwarded host headers."""
import os
import posixpath
import re
from pathlib import Path

from starlette.responses import JSONResponse, RedirectResponse


def restricted_path(path: str, root: Path) -> bool:
    path = posixpath.normpath('/' + path.lstrip('/'))
    for prefix in ('/admin', '/api/admin'):
        if path == prefix or path.startswith(prefix + '/'):
            return True
    if path == '/admin.html':
        return True
    asset = re.match(r'^/assets/([0-9a-f]{16})(?:/|$)', path)
    return bool(asset and (root / 'dist' / 'assets' / asset[1] / 'admin').is_dir())


def admin_host_gate(request, root: Path):
    configured = os.getenv('NX_ADMIN_HOST', '').strip().lower()
    if not configured:
        return None
    hosts = request.headers.getlist('host')
    allowed = len(hosts) == 1 and hosts[0].lower() in (configured, configured + ':443')
    if restricted_path(request.url.path, root) and not allowed:
        return JSONResponse({'detail': 'Not found'}, status_code=404,
                            headers={'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow'})
    if allowed and request.url.path == '/' and request.method in ('GET', 'HEAD'):
        return RedirectResponse('/admin', status_code=307,
                                headers={'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow'})
    return None
