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

## Movie opening ident
- Movies alone now play the bundled NetXStream 10-second intro before mounting the actual player. Server switching/retry does not replay the intro; a new watch-page visit does.
- Original AAC audio preserved; unmuted autoplay attempted. Browsers that block autoplay offer Play intro with sound. Skip is always available, and a stalled/failed intro fails open to the movie.
- 4K H.264 MP4 on high-resolution displays with unconstrained network hints; 720p fallback on smaller displays/data-saving networks or UHD decode failure. Both are fast-start files served as versioned local assets.
- TV, anime, source authorization, existing theme, and admin left unchanged. Provider autoplay remains subject to browser and provider policy.
