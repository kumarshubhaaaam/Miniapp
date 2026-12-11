// Monetag ad for the Telegram Mini App (the main site opened inside Telegram).
//
// Runs only inside the Mini App: in a normal browser this module does nothing at all.
// Admin > Settings controls it: ads_enabled, ads_zone_id and ads_site_hours (default 10).
// The visitor sees at most one ad per ads_site_hours. The time of the last ad is kept on the device.
import { isTgMini } from "./tg-guard.js";

const LAST = "nx.ad.last";   // when the last ad was shown (ms)
const RETRY = "nx.ad.retry"; // no ad was available: do not ask again before this time (ms)
const BACKOFF = 30 * 60 * 1000;
const FIRST_DELAY = 3000;
const SDK = "https://libtl.com/sdk.js";

const read = (key) => {
  try {
    return Number(localStorage.getItem(key)) || 0;
  } catch {
    return 0;
  }
};
const write = (key, value) => {
  try {
    localStorage.setItem(key, String(value));
  } catch {}
};

// True when an ad may be shown now. Pure function, so it can be tested without a browser.
export function due(now, last, retry, hours) {
  if (!(hours > 0)) return false;
  if (retry && now < retry) return false;
  return !last || now - last >= hours * 3600 * 1000;
}

let sdk = null;
function loadSdk(zone) {
  const name = "show_" + zone;
  if (sdk) return sdk;
  sdk = new Promise((resolve, reject) => {
    if (typeof window[name] === "function") return resolve(window[name]);
    const tag = document.createElement("script");
    tag.src = SDK;
    tag.dataset.zone = zone;
    tag.dataset.sdk = name;
    tag.onload = () => (typeof window[name] === "function" ? resolve(window[name]) : reject(new Error("no sdk")));
    tag.onerror = () => reject(new Error("sdk blocked"));
    document.head.appendChild(tag);
  }).catch((error) => {
    sdk = null;
    throw error;
  });
  return sdk;
}

// Ads stay away from video pages so playback is never interrupted.
const watching = () => /^\/(watch|player)(\/|$)/.test(location.pathname);

let busy = false;
async function maybeShow() {
  if (busy || watching()) return;
  if (read(RETRY) > Date.now()) return;
  busy = true;
  try {
    const r = await fetch("/api/site", { credentials: "omit" });
    const cfg = await r.json();
    const zone = String(cfg.ads_zone_id || "");
    if (!cfg.ads_enabled || !/^[0-9]{3,12}$/.test(zone)) return;
    if (!due(Date.now(), read(LAST), read(RETRY), Number(cfg.ads_site_hours))) return;
    const show = await loadSdk(zone);
    await show();
    write(LAST, Date.now());
  } catch {
    write(RETRY, Date.now() + BACKOFF);
  } finally {
    busy = false;
  }
}

if (isTgMini()) {
  setTimeout(maybeShow, FIRST_DELAY);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") maybeShow();
  });
}
