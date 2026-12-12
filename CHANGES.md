# Is update me kya badla (Hinglish)

## 1. Telegram me Fullscreen button
- `public/assets/nx-fullscreen.js` (naya): 1) browser fullscreen, 2) iPhone video fullscreen, 3) page-fullscreen + Telegram ka apna fullscreen (`Telegram.WebApp.requestFullscreen`, Telegram 8.0+) + landscape lock. Back button / Esc se bahar aao.
- Fullscreen button ab har player (embed + direct video) me hai; pehle `document.fullscreenEnabled` false hone par disabled ho jata tha (Telegram me yahi hota hai).
- `extra-guard.js`: mini app me Telegram ka SDK load karta hai (CSP me `telegram.org` allow kiya).

## 2. Movie ke naam wale links
- `/movie/nx369` -> `/movie/pushpa-2-the-rule-2024` (naam + saal; same naam+saal ho to `-id` jud jata hai).
- Migration `006_slug.sql` + `backend/slugs.py`: purani sab titles ko slug apne aap mil jata hai (DB ka backup bhi bante hi). Naya title add hote hi slug ban jata hai. Slug permanent rehta hai, title rename karne par link nahi tootta.
- Purane links (`/movie/nx369`, `/watch/nx369/1/1`, `/title/369`) 301 redirect hote hain naye link par.
- Slug ka format badalna ho (saal hatana ho) to `backend/slugs.py` ka `slugify()`.

## 3. Embed link security
- Public API (`/api/titles/..`, `/api/home`, `/api/site`) se provider URL aur embed templates hata diye.
- `/playback` ab asli URL nahi, ek random token (`/api/embed/<token>`) deta hai. Token: 30 min, max 30 use, sirf usi device/browser (User-Agent) par, sirf iframe/video me (naye tab me kholne par 403), dusri website se hotlink 403.
- Server token check karke provider par redirect karta hai. Serieson ke episode links bhi isi tarah (`/api/titles/<slug>/episodes/<s>/<e>/playback`).
- Normal browser me right-click, F12, Ctrl+U/S/Shift+I/J/C block (sirf deterrent).
- Limit: browser ko player load karna hi padta hai, isliye DevTools ke Network tab me redirect dikh sakta hai. Telegram app me DevTools nahi hota, to wahan practically safe hai.

## Deploy
`docker compose up -d --build` (volume mat hatana, `down -v` kabhi nahi).

## Monetag ads (sirf Telegram mini app me)
- Normal browser me kabhi ad nahi. Sab kuch Admin > Settings > "Mini app ads (Monetag)" se: ON/OFF, Monetag zone ID, kitne ghante me 1 ad (default 10), kitni files par 1 ad (default 3). Zone ID khali = ads band.
- Main site (mini app me khulne par): `public/assets/monetag-ads.js`. Har visitor ko `ads_site_hours` me ek ad. Last ad ka time usi device me save hota hai. Video/watch page par ad nahi aata (playback nahi rukta). Ad na mile to 30 min baad hi dobara try.
- File page (`/tg`, filestore ka "Send all files in Telegram"): `backend/tgapp/app.js`. Jitni files visitor ko mili unki ginti device me rakhi jaati hai; har `ads_every_files` files cross hone par ek ad, files bhejne ke baad.
- Direct bot chat me (mini app ke bahar) ad nahi dikh sakta: Monetag ka SDK JavaScript hai.
- CSP: ads ON hote hi Monetag ka script (`libtl.com`) allow hota hai. Ad na dikhe to `.env` me `NX_AD_HOSTS="https://host1 https://host2"` jodo (Telegram desktop > DevTools console me blocked host dikhega).
- Admin assets ka version badla (cache purana na rahe): `stable-admin-dist/assets/5c1e9a47d02b3f68`.
- Tests: `node tests/test-monetag-ads.mjs`, `python -m unittest tests.test_ads -v`.

## Update: mobile watch page, "Series" label, Indian series seed
- **Mobile fix**: watch page par season pills / episode grid poore page ko chauda kar dete the (buttons aur episodes screen se bahar). `public/assets/readiness.css` ke end me "Mobile fixes" block: grid column ab shrink hota hai, season tabs apne andar scroll hote hain, Previous/Next aur Reload/Fullscreen buttons mobile par barabar chaude.
- **TV Shows -> Series**: nav, footer, search tabs, My List, hero badge, detail pages, home title sab jagah. URL `/tv` wahi rakha (links na tootein). Migration `007_series_label.sql` home rail "Popular TV Series" ko "Popular Series" karta hai.
- **Naye shows (Panchayat, Bigg Boss + ~60)**: `backend/seed_data/india_series.json` + `backend/seed_series.py`. Worker start par TMDB se naam search karke add karta hai (sahi poster/description/episodes), mojooda titles ko nahi chhedta, ek baar ke baad dobara nahi lagta. `TMDB_TOKEN` zaroori hai. Band karne ke liye `NX_SEED_INDIA_SERIES=0`.
  - Aur shows jodne ke liye JSON me `{"title": "Naam", "year": 2020, "lang": "hi"}` line add karo ya chalao: `docker compose run --rm --no-deps worker python -m backend.seed_series "Show 1" "Show 2"`.
  - Ye shows home ke "Indian Web Series" rail me tab dikhte hain jab TMDB metadata (country India) aa jaye - seed ke baad worker khud refresh queue karta hai.
- Deploy: `docker compose up -d --build` (volume mat hatana).

## Update 2: "Please Disable Sandbox" + ads
- Player: framextv.fun kaam hi nahi karta sandboxed iframe me ("Please Disable Sandbox"). Ab sirf `NX_UNSANDBOXED_HOSTS` (default framextv.fun) wale hosts ka iframe bina sandbox ke chalta hai (`backend/embedguard.py` `sandbox` flag, `WatchPage-local.js`). Baaki sab players sandboxed rehte hain. Khali karo to sab sandboxed.
- Ads: master switch `NX_ADS_ALLOWED` (default 0). Off hone par Monetag ads kabhi nahi chalte (API ads_enabled false bhejti hai, CSP nahi khulta), admin setting ON ho tab bhi.
- Note: provider ke apne popup ads (framextv ke andar se) sandbox ke bina rok nahi sakte. Popup-free chahiye to aisa provider lo jo sandbox me chale (`NX_EMBED_TEMPLATE` / `NX_SERIES_EMBED_TEMPLATE`).

## Update 3: hero trailer phone par
- Hero banner ka trailer pehle sirf desktop (mouse + 768px+) par chalta tha, phone/touch par jaan-bujh kar band tha (`supportsHeroTrailer`). Ab phone par bhi chalta hai (muted, inline). Sirf 'reduce motion' aur data-saver wale users ko band rehta hai. Trailer tabhi dikhta hai jab title ka `trailer_url` (TMDB metadata) bhara ho.

## Update 4: fullscreen
- Embed player fullscreen me neeche ka 'Exit fullscreen' bar hata diya, ab video poori screen bharta hai. Bahar aane ke liye phone ka Back / Esc (Telegram me uska Back button).
