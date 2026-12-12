// Monetag ad gate, only inside the Telegram Mini App. Rules come from the server (Admin > Monetization).
import { isTgMini } from "./tg-guard.js";

const KEY = "nx.ad.v";
let memory = "";
function visitor() {
  try { memory = localStorage.getItem(KEY) || memory; } catch {}
  if (!memory) memory = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
  try { localStorage.setItem(KEY, memory); } catch {}
  return memory;
}
const post = (path, data) =>
  fetch("/api/ads/" + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ v: visitor(), ...data }) })
    .then((r) => r.json());

function sdk(zone) {
  const name = "show_" + zone;
  return new Promise((resolve, reject) => {
    if (typeof window[name] === "function") return resolve(window[name]);
    const tag = document.createElement("script");
    tag.src = "https://libtl.com/sdk.js";
    tag.dataset.zone = zone;
    tag.dataset.sdk = name;
    tag.onload = () => (typeof window[name] === "function" ? resolve(window[name]) : reject());
    tag.onerror = () => { tag.remove(); reject(); };
    document.head.appendChild(tag);
  });
}

export const gated = () => isTgMini();

// {ok:true} = free to continue. Otherwise an offer that watch() can show.
export async function open(place, key) {
  try {
    const offer = await post("open", { place, key });
    if (!offer.ok && offer.zone) offer.ready = await sdk(offer.zone).catch(() => null);
    return offer.ok || offer.zone ? offer : { ok: true };
  } catch {
    return { ok: true };
  }
}

export async function watch(offer) {
  try {
    const show = offer.ready || (await sdk(offer.zone));
    await show(offer.format === "popup" ? { type: "pop", ymid: offer.ymid } : { ymid: offer.ymid });
  } catch {
    if (offer.strict) return false;
    return post("claim", { ymid: offer.ymid, skip: 1 }).then((r) => !!r.ok, () => false); // no ad available
  }
  for (let i = 0; i < 8; i++) {
    try { if ((await post("claim", { ymid: offer.ymid })).ok) return true; } catch {}
    await new Promise((done) => setTimeout(done, 1500));
  }
  return false;
}
