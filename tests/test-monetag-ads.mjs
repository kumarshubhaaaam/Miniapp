// Monetag ad timing (public/assets/monetag-ads.js). Run: node tests/test-monetag-ads.mjs
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import path from "node:path";

// The module imports tg-guard.js, which needs a browser-like page. Not in Telegram: nothing may run.
globalThis.window = globalThis;
globalThis.document = { addEventListener() { throw new Error("must not listen outside Telegram"); } };
globalThis.location = { hash: "", href: "https://site.example/", origin: "https://site.example", pathname: "/" };
globalThis.sessionStorage = { getItem: () => null, setItem() {} };
globalThis.localStorage = { getItem: () => null, setItem() {} };

const { due } = await import(pathToFileURL(path.resolve("public/assets/monetag-ads.js")).href);
const H = 3600 * 1000;
const now = 1_000_000_000_000;

assert.equal(due(now, 0, 0, 10), true, "first ever open shows an ad");
assert.equal(due(now, now - 9 * H, 0, 10), false, "9 hours later: not yet");
assert.equal(due(now, now - 10 * H, 0, 10), true, "10 hours later: show");
assert.equal(due(now, now - 30 * H, 0, 10), true);
assert.equal(due(now, now - 3 * H, 0, 2.5), true, "admin can change the hours");
assert.equal(due(now, 0, now + 1000, 10), false, "no-fill back-off blocks a retry");
assert.equal(due(now, 0, now - 1, 10), true, "back-off over");
assert.equal(due(now, 0, 0, 0), false, "0 hours is invalid, never spam");
assert.equal(due(now, 0, 0, NaN), false);
console.log("monetag-ads: all checks passed");
