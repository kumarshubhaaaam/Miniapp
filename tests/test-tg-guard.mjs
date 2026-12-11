// Telegram mini app lockdown (public/assets/tg-guard.js): ordinary browsers are untouched,
// the mini app loses every share / copy / open-in-new-tab path. Run: node tests/test-tg-guard.mjs
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import path from "node:path";

const guard = pathToFileURL(path.resolve("public/assets/tg-guard.js")).href;
let run = 0;

function fakeEnvironment({ hash = "", stored = null, proxy = false } = {}) {
  const listeners = {};
  const store = new Map(stored ? [["nx.tgMini.v1", stored]] : []);
  const attrs = {};
  const styles = [];
  const execCalls = [];
  const opened = [];
  const doc = {
    documentElement: { setAttribute: (k, v) => (attrs[k] = v) },
    head: { appendChild: (n) => styles.push(n) },
    createElement: () => ({}),
    addEventListener: (type, fn, capture) => (listeners[type] ||= []).push({ fn, capture }),
    execCommand: (cmd) => (execCalls.push(cmd), true),
  };
  globalThis.document = doc;
  globalThis.location = { hash, href: "https://site.example/movie/nx1", origin: "https://site.example" };
  globalThis.sessionStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, v),
  };
  globalThis.window = globalThis;
  globalThis.window.open = (url) => (opened.push(url), { opened: url });
  if (proxy) globalThis.TelegramWebviewProxy = {};
  else delete globalThis.TelegramWebviewProxy;
  delete globalThis.Telegram;
  const written = [];
  const nav = { share: () => "native", canShare: () => true, clipboard: { writeText: (t) => (written.push(t), Promise.resolve()), write: () => Promise.resolve() } };
  Object.defineProperty(globalThis, "navigator", { value: nav, configurable: true, writable: true });
  return { listeners, store, attrs, styles, execCalls, opened, written, doc, nav };
}

async function load(env) {
  return import(guard + "?run=" + ++run);
}

const fire = (env, type, target = { tagName: "DIV" }) => {
  let prevented = false;
  for (const { fn } of env.listeners[type] || []) fn({ target, preventDefault: () => (prevented = true), stopPropagation() {} });
  return prevented;
};

// 1. Normal browser: nothing changes.
{
  const env = fakeEnvironment();
  const mod = await load(env);
  assert.equal(mod.isTgMini(), false);
  assert.equal(env.attrs["data-tg-mini"], undefined);
  assert.equal(Object.keys(env.listeners).length, 0);
  assert.equal(typeof env.nav.share, "function");
  assert.equal(env.doc.execCommand("copy"), true);
}

// 2. Telegram launch parameters in the hash switch the lockdown on and are remembered for the tab.
{
  const env = fakeEnvironment({ hash: "#tgWebAppData=abc&tgWebAppVersion=8.0&tgWebAppPlatform=android" });
  const mod = await load(env);
  assert.equal(mod.isTgMini(), true);
  assert.equal(env.store.get("nx.tgMini.v1"), "1");
  assert.equal(env.attrs["data-tg-mini"], "1");
  assert.equal(env.styles.length, 1);

  // long-press menu, copy, cut, drag and select are blocked on normal content...
  for (const type of ["contextmenu", "copy", "cut", "dragstart", "selectstart"]) assert.equal(fire(env, type), true, type);
  // ...but typing in the search box still works.
  assert.equal(fire(env, "copy", { tagName: "INPUT" }), false);

  // system share sheet and clipboard writes are gone.
  assert.equal(env.nav.share, undefined);
  assert.equal(env.nav.canShare, undefined);
  await assert.rejects(env.nav.clipboard.writeText("https://site.example/"), { name: "NotAllowedError" });
  await assert.rejects(env.nav.clipboard.write([]), { name: "NotAllowedError" });
  assert.equal(env.doc.execCommand("copy"), false);
  assert.equal(env.doc.execCommand("cut"), false);
  assert.equal(env.doc.execCommand("bold"), true);
  assert.deepEqual(env.execCalls, ["bold"]);

  // links that open the site itself in a new tab are stopped; others are left alone.
  const link = (href, target) => ({ tagName: "A", href, getAttribute: () => target, closest: function () { return this; } });
  assert.equal(fire(env, "click", link("https://site.example/embed/anime?id=1", "_blank")), true);
  assert.equal(fire(env, "click", link("https://site.example/movies", null)), false);
  assert.equal(fire(env, "click", link("https://t.me/somebot", "_blank")), false);

  // window.open to the site itself is refused, external still works.
  assert.equal(window.open("https://site.example/title/1"), null);
  assert.deepEqual(window.open("https://example.org/x"), { opened: "https://example.org/x" });
}

// 3. After the router drops the hash the stored flag keeps the lockdown on.
{
  const env = fakeEnvironment({ hash: "", stored: "1" });
  assert.equal((await load(env)).isTgMini(), true);
}

// 4. Telegram's in-app webview object also counts.
{
  const env = fakeEnvironment({ proxy: true });
  assert.equal((await load(env)).isTgMini(), true);
}

console.log("tg-guard: all checks passed");
