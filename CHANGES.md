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
