# Dedicated admin domain

This patch leaves frontend assets, catalog migrations, player and existing authentication unchanged. It blocks admin pages, API routes and CMS bundles unless the actual HTTP Host is `admin.netxstream.online`. It ignores X-Forwarded-Host. A GET or HEAD on the admin hostname root redirects to `/admin`. This is hostname separation, not a substitute for access control.

## Deploy safely

1. Back up the live source, `.env`, and SQLite data (including the named Compose volume). Retain the existing Compose project name and volume mapping. Do not use `docker compose down -v`.
2. Apply the updated source to the existing project, preserving `.env`. Set `NX_ADMIN_HOST=admin.netxstream.online` and `NX_COOKIE_SECURE=1` in `.env`. Compose passes the variables to the container. If your live Compose file differs, merge the environment entries rather than replacing the file.
3. If the existing web container is published on `127.0.0.1:8099`, add this separate block to the existing Caddyfile (leave the public domain block alone):

```caddy
admin.netxstream.online {
    header X-Robots-Tag "noindex, nofollow"
    reverse_proxy 127.0.0.1:8099
}
```

Use the actual live loopback port if different. Validate and reload Caddy, then rebuild the existing project using the same project name as before. Caddy normally preserves the original Host header. Use HTTPS end to end (Cloudflare Full (strict), valid origin certificate).

4. Check expected status codes after deploy:

```sh
curl -s -o /dev/null -w '%{http_code}\n' https://netxstream.online/admin
curl -s -o /dev/null -w '%{http_code}\n' https://netxstream.online/api/admin/session
curl -s -o /dev/null -w '%{http_code}\n' https://admin.netxstream.online/
```

Expected: 404, 404, and 307 respectively when Cloudflare Access is not intercepting the request. On the admin domain the existing API still requires login. Browser login must be re-established on the new hostname.

5. For approved-email-only access, configure Cloudflare Access for the entire admin hostname, and ensure origin access cannot bypass it (e.g. use a Cloudflare Tunnel with no public ingress to the admin virtual host, or validate Access tokens at the origin). DNS proxy alone is not authentication. This patch does not configure Cloudflare Access, provision a tunnel, or validate Access JWTs.

## Verification

Eight dedicated hostname-gate unit tests passed, Python syntax check passed, frontend build passed. Full runtime login and live routing have not been tested; the available environment lacks ijson. Existing session and password handling remain unchanged.
