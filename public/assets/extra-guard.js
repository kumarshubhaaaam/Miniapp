// Extra protection that sits next to tg-guard.js.
//  - Telegram Mini App: load Telegram's own script so the page gets Telegram.WebApp
//    (fullscreen, expand, back button).
//  - Normal browsers: make it harder to grab the player link. This is a deterrent only;
//    the real protection is on the server (the player link is a short-lived token that is bound
//    to the visitor's device and refuses to open in a new tab).
import { isTgMini } from "./tg-guard.js";

function inField(node) {
  const tag = node && node.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || !!(node && node.isContentEditable);
}

function loadTelegramSdk() {
  if (window.Telegram && window.Telegram.WebApp) return;
  const tag = document.createElement("script");
  tag.src = "https://telegram.org/js/telegram-web-app.js";
  tag.async = true;
  tag.onload = () => {
    try {
      const app = window.Telegram.WebApp;
      app.ready();
      app.expand();
    } catch {}
  };
  (document.head || document.documentElement).appendChild(tag);
}

function hardenBrowser() {
  const block = (event) => {
    if (!inField(event.target)) event.preventDefault();
  };
  document.addEventListener("contextmenu", block, true);
  document.addEventListener("dragstart", block, true);
  document.addEventListener(
    "keydown",
    (event) => {
      const key = String(event.key || "").toLowerCase();
      const mod = event.ctrlKey || event.metaKey;
      const devtools = key === "f12" || (mod && event.shiftKey && ["i", "j", "c"].includes(key)) || (event.metaKey && event.altKey && ["i", "j", "u"].includes(key));
      if (devtools || (mod && ["u", "s"].includes(key))) {
        event.preventDefault();
        event.stopPropagation();
      }
    },
    true,
  );
}

if (isTgMini()) loadTelegramSdk();
else hardenBrowser();
