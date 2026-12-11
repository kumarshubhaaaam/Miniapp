# NetXStream advanced update

Based on NetXStream-Admin-Domain.zip. Public original theme stylesheet, both fonts, navigation, existing hero, existing catalog, auth and deployment configuration retained. Additive stylesheet adapts poster grids and phone rails. TMDB images use responsive `srcset`/`sizes`; local and other provider URLs stay intact. No existing database migration needed for new features; aggregate metrics use separate SQLite file in the existing data volume.

## Included
- Discover more panel on homepage: randomized picks, swipe/save deck, mood-based genre collections, top-rated titles, weekly Top 10 by playback requests, upcoming movie radar, descriptive keyword and actor search, local playback recap. Search uses published catalog metadata, not a generative AI service. No external search auto-import from this endpoint. Radar is upcoming movies only.
- Existing watchlist and progress reused. Recap reports up to 30 recent entries, not lifetime totals or total watch time. Swipe also has accessible buttons.
- Direct video: opt-in next episode after actual ended event (navigation only; autoplay subject to browser), 10-second jumps, browser PiP, resolution/buffer info. Theater toggle supports either player type. Existing backup source logic/resume remains. Iframe player behavior unchanged.
- Admin dashboard adds daily count of playback requests with available configured sources. Public weekly ranking uses those counts, NOT unique viewers, actual completed views or confirmed provider health. No user identifiers stored by new metrics; counts pruned after ~30 days when recording. Traffic/bots can inflate counts. No fake seed stats.
- Manual verified catalog SQLite snapshot: `sudo docker exec netxstream-theme-staging-web-1 python -m backend.backup`. Snapshot is placed under data/backups. Contains sensitive catalog/admin data, keep private. Does not include artwork, configuration or separate metrics; use separate volume backups for full disaster recovery.

## Not implemented / dependent on further work
Actual LLM search, watch-together rooms, synchronized cross-device accounts/watchlists, Telegram notification and bot search workflows, full yearly Wrapped, actor/franchise pages, exact episode release calendar, personalized recommendations, recap/credits skipping (needs accurate timestamps), iframe auto-next and gestures, actual live viewer statistics, source health probes, automated scheduling and restore, homepage drag/drop, scheduled publishing, user issue reporting, maintenance mode and passkey integration. Do not mark these as shipped. Existing admin-host restriction preserved; Cloudflare Access and permanent Caddy mount remain external setup tasks.

## Deployment
Use current Compose project name and existing catalog volume. Preserve existing `.env` and `NX_ADMIN_HOST=admin.netxstream.online`; do not run `docker compose down -v`. Before replacing project files, create a verified backup and keep the previous ZIP/image. Run `docker compose build web` then `docker compose up -d --no-deps web worker` from the deployed project directory after confirming volume/project settings. Test public and admin hosts. This archive is source, not a deployed release. No actual VPS operation performed.

## Validation
45 JavaScript tests (43 previous + 2 responsive artwork tests); 19 focused Python tests (discovery, admin host, template and operations); frontend build and Python syntax checked. Full backend integration unavailable locally because `ijson` is not installed; browser/device screenshots and live playback not verified. Do not deploy directly to production without a staging smoke test.
