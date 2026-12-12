// Smoke test of backend/tgapp/app.js with a fake DOM. Run: node tests/tg_page.test.js
const fs = require("fs"), vm = require("vm"), path = require("path");
const src = fs.readFileSync(path.join(__dirname, "../backend/tgapp/app.js"), "utf8");
let fails = 0;
const check = (c, m) => { console.log((c ? "  ok   " : "  FAIL ") + m); if (!c) fails++; };
const tick = () => new Promise(r => setTimeout(r, 5));

function run({ pathname = "/tg/PACK01", hash = "", tg = null, api = {} }) {
  const els = {};
  ["title", "meta", "action", "msg", "again", "card", "eyebrow"].forEach(id => els[id] = {
    textContent: "", hidden: false, disabled: false, className: "", handlers: {}, attrs: {},
    classList: { toggle() {} }, addEventListener(e, f) { this.handlers[e] = f; },
    setAttribute(k, v) { this.attrs[k] = v; },
  });
  const calls = [];
  const ctx = {
    document: { getElementById: id => els[id] },
    location: { pathname, hash, href: "" },
    window: {}, URLSearchParams, encodeURIComponent, decodeURIComponent, Promise, JSON, setTimeout,
    crypto: require("node:crypto").webcrypto, Uint8Array,
    fetch: async (url, opt) => { calls.push([url, opt && opt.body]); const r = api[url.split("?")[0]] || (url === "/api/ads/open" ? { ok: true } : undefined); return { json: async () => (typeof r === "function" ? r(opt) : r) }; },
  };
  ctx.window.Telegram = tg ? { WebApp: tg } : undefined;
  ctx.window.document = ctx.document;
  vm.createContext(ctx);
  vm.runInContext(src, Object.assign(ctx, { window: ctx.window }));
  return { els, calls, ctx };
}
const tgApp = (extra = {}) => ({ initData: "auth_date=1&hash=x", initDataUnsafe: { user: { id: 7, allows_write_to_pm: true } }, ready() {}, expand() {}, setHeaderColor() {}, setBackgroundColor() {}, close() { this.closed = true; }, ...extra });
const link = { ok: true, count: 3, label: "Movie Pack", start_url: "https://t.me/b?start=PACK01", open_url: "https://t.me/b/files?startapp=PACK01" };

(async () => {
  console.log("1) inside Telegram");
  let t = tgApp();
  let p = run({ tg: t, api: { "/api/tg/link/PACK01": link, "/api/tg/send": { status: "sent" } } });
  await tick();
  check(p.els.title.textContent === "Movie Pack" && p.els.meta.textContent === "3 files waiting", "title + file count shown");
  check(p.els.action.textContent === "Send" && !p.els.action.hidden, "send button visible");
  p.els.action.handlers.click(); await tick();
  const body = JSON.parse(p.calls.find(c => c[0] === "/api/tg/send")[1]);
  check(body.token === "PACK01" && body.initData === "auth_date=1&hash=x", "token + signed initData posted (no user id from the page)");
  check(p.els.msg.className.includes("ok") && p.els.action.textContent === "Open chat", "sent -> success + Open chat");
  p.els.action.handlers.click(); check(t.closed === true, "Open chat closes the mini app");
  check(p.els.card.attrs["data-state"] === "ok" && p.els.eyebrow.textContent === "Sent", "sent -> card state ok");

  console.log("2) token from start_param (direct link) and statuses");
  for (const [status, expect] of [["join_required", /Join the channels/], ["start_required", /Start the bot/], ["banned", /cannot use/], ["auth", /open the link again/], ["error", /went wrong/]]) {
    t = tgApp({ initDataUnsafe: { start_param: "PACK01", user: { id: 7, allows_write_to_pm: true } } });
    p = run({ pathname: "/tg", tg: t, api: { "/api/tg/link/PACK01": link, "/api/tg/send": { status } } });
    await tick(); p.els.action.handlers.click(); await tick();
    check(expect.test(p.els.msg.textContent), `status ${status} -> message`);
    const want = { join_required: ["warn", "Join required"], start_required: ["warn", "Start the bot"], banned: ["bad", "Error"], auth: ["bad", "Error"], error: ["bad", "Error"] }[status];
    check(p.els.card.attrs["data-state"] === want[0] && p.els.eyebrow.textContent === want[1], `status ${status} -> card state ${want[0]}`);
  }

  console.log("2b) Telegram polish: site colours, dark always");
  const colors = [];
  t = tgApp({ setHeaderColor: c => colors.push(["h", c]), setBackgroundColor: c => colors.push(["b", c]) });
  p = run({ tg: t, api: { "/api/tg/link/PACK01": link } }); await tick();
  check(colors.length === 2 && colors.every(c => c[1] === "#08080b"), "header + background set to the site background");
  check(p.els.card.attrs["data-state"] === "ready" && p.els.eyebrow.textContent === "Ready", "loaded -> card ready");

  console.log("3) browser (no Telegram) and bad links");
  p = run({ tg: null, api: { "/api/tg/link/PACK01": link } }); await tick();
  check(p.els.action.textContent === "Open in Telegram", "browser -> Open in Telegram button");
  p = run({ pathname: "/tg", tg: null }); await tick();
  check(p.els.title.textContent === "Link not found", "no token -> link not found");
  p = run({ tg: tgApp(), api: { "/api/tg/link/PACK01": { ok: false } } }); await tick();
  check(p.els.title.textContent === "Link not found", "revoked link -> link not found");
  p = run({ pathname: "/tg", hash: "#tgWebAppData=auth_date%3D1%26hash%3Dx&tgWebAppStartParam=PACK01", api: { "/api/tg/link/PACK01": link } }); await tick();
  check(p.els.action.textContent === "Send", "SDK missing: token + initData still read from URL hash");

  console.log(fails ? `\n${fails} FAILED` : "\nALL OK");
  process.exit(fails ? 1 : 0);
})();
