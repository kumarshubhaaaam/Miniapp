# NetXStream Personal Template V1

The reusable public UI lives under `public/`. `public/template.json` configures the wordmark, monogram and same-origin API base. The backend adapter is `public/assets/catalog.js`, the image readiness helper is `readiness.js`, and the original CSS remains unchanged. The UI is delivered as bundled JavaScript, not original editable React source; original JSX and source maps were not supplied. Branding text in individual pages may still require editing.

The build emits distinct versioned public and CMS asset trees. `stable-admin-dist/` is the original rollback export, copied byte for byte; the second-upgrade admin source is not used for deployment. The API adapter exposes only local, published catalog data. Use your own authorized, age-appropriate media and artwork. No third-party stream fallback is enabled.

## Staging install
This consolidated source archive does not need the old patch installers. Extract into a fresh directory. For a new staging instance, check that port 8099 and the Compose project name are not already in use. The existing project uses a persistent catalog volume; do not start a second instance against it. Use a distinct project name, image tag and port if keeping both instances running.

For a fresh staging installation only: copy `.env.example` to `.env`, set your own TMDB token if desired, build with `docker compose build web`, create the administrator with `docker compose run --rm --no-deps web python -m backend.auth`, then start `docker compose up -d --no-build`. Never use `down -v` on an existing catalog.

The database volume remains separate. An empty catalog is expected until titles are published and featured in the staging CMS. Import the optional synthetic `preview-catalog.json` through the CMS and publish/feature the desired rows. Alternatively import your own authorized catalog via the existing admin import. The file contains no media URLs or credentials.

Access with the existing SSH tunnel to loopback port 8099. If needed, provision a staging admin using `sudo docker compose -p netxstream-theme-staging run --rm web python -m backend.auth`. Configure `TMDB_TOKEN` only in the staging `.env` if metadata enrichment is needed. No token is bundled.

## Tests
Run `python -m unittest tests.test_template tests.test_upgrade -v` from the project. With all locked dependencies and Chromium installed, run `python -m unittest tests.test_backend tests.test_personal_browser -v`. Old reference regression tests target the previous theme, not the new template. The new browser script is an initial integration smoke test, not a full animation regression test. Production deployment requires separate verification and approval.
