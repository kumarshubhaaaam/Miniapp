# Cleanup report

Conservative cleanup of Miniapp-main-anime-fixed.zip. Existing source, configuration, tests, licenses, and rollback export are retained byte for byte except the seven files listed below. No deployment or database changes.

## Removed
Six unreferenced frontend modules and one retired offline extraction script (its reference/index.html input and frontend output tree are absent).

- `public/assets/hero-highlight-settings.js`
- `public/assets/pause-BAfRGEfv.js`
- `public/assets/playerPreferences-D5asU6f9.js`
- `public/assets/server-C30SbYrf.js`
- `public/assets/star-_rp1xx4K.js`
- `public/assets/zap-ZYTq1ZPc.js`
- `tools/extract_reference.py`

## Verification
- Frontend build succeeded before and after cleanup. Every retained built asset is byte-identical; only the public HTML asset fingerprint changed. Stable admin output is identical.
- All 43 JavaScript tests passed before and after cleanup, including anime watch, trailer, Telegram guard, fallback and fullscreen tests.
- Backend Python and retained public JavaScript syntax checks passed.
- Selected Python suite had identical baseline and cleaned results: 30 tests run, 1 failure, 1 setup error, 2 skipped. Existing origin-validation test expects no default series origin; current code includes one. API integration could not run because ijson is not installed locally. These were not changed as part of cleanup.
- Live playback, browser rendering, Docker deployment and production database were not verified.
- Original editable React sources and historical reference HTML were not supplied. Historical notes and tests are retained for recovery.
