# NetXStream — consolidated staging source

This is the merged source reconstructed from the supplied Integrated V1 archive and the successive Hero Trailer, Highlights, Intro Skip and Movie Playback patches. The final hero uses the restored layout, a 15-second default start, and no fixed highlight end. The floating highlight preview was reverted. Admin assets are preserved.

- `public/`: bundled public frontend, styles, fonts, template configuration, player and animation code.
- `backend/`: FastAPI, SQLite migrations, admin APIs, metadata and playback resolution.
- `stable-admin-dist/`: original stable admin asset export.
- `tests/` and `tools/`: build and test code.
- `compose.yaml`, `Dockerfile`, `.env.example`: staging configuration.

See TEMPLATE_GUIDE.md for installation. This archive is for source backup/development; it is not a live VPS export. The server database, environment secrets, admin credentials, reference archive, original editable React source and generated build files are not included. Do not overwrite an active deployment without backup and verification.

Playback requires authorized sources. The fallback registry is per-title and empty by default.

## Consolidation verification

All four patch manifests were verified against the preceding files. Frontend build succeeded. 10 mocked trailer tests, 7 playback unit tests, and 6 template/metadata tests passed; one API/CSP test skipped because ijson is unavailable. Full runtime and browser validation were not repeated.

## Telegram Mini App lockdown and search auto-add

- `public/assets/tg-guard.js` runs only inside a Telegram Mini App (detected from Telegram's launch parameters, remembered per tab). There it removes the share buttons and share dialog, the "Share NetXStream" home card, the anime "Embed Code & Direct Link" panel, copy / long-press / text-selection / link-drag, `navigator.share`, clipboard writes and any link or `window.open` that would open the site's own address. In a normal browser nothing changes.
- Searching no longer adds titles to the catalog by default. Admin > Settings > "Auto-add titles from search" switches it ON or OFF immediately (setting `auto_add_on_search`). `NX_LIVE_SEARCH=0` still forces it off. Titles already in the catalog keep loading their full TMDB details when opened.
- Tests: `node tests/test-tg-guard.mjs` and `python -m unittest tests.test_auto_add -v`.
