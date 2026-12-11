// Telegram Mini App lockdown.
//
// Runs only when the site is opened inside a Telegram Mini App. In a normal browser
// this module does nothing, so the public website behaves exactly as before.
//
// Inside the Mini App it removes every ordinary way a visitor could learn or pass on the
// site's own address: share buttons and the share dialog, "copy link" actions, the system
// share sheet, long-press / right-click link menus, text selection and drag-out of links,
// clipboard writes, and links that would open the site in a new tab or window.
//
// Telegram shows no address bar for a Mini App, so with these paths closed the visitor
// has no way to read the site URL from the interface.

const FLAG = "nx.tgMini.v1";

function detect() {
  // Remembered for the tab session: the launch parameters live in the URL hash, and the
  // single-page router drops the hash on the first navigation.
  try {
    if (sessionStorage.getItem(FLAG) === "1") return true;
  } catch {}
  let hit = false;
  try {
    hit =
      /(?:^#|&)tgWeb(?:AppData|AppVersion|AppPlatform|AppThemeParams)=/.test(location.hash || "") ||
      !!window.TelegramWebviewProxy ||
      !!(window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initData);
  } catch {}
  if (hit) {
    try {
      sessionStorage.setItem(FLAG, "1");
    } catch {}
  }
  return hit;
}

// Evaluated once, when the page starts (bootstrap.js imports this module first).
const mini = detect();

export function isTgMini() {
  return mini;
}

function sameSite(value) {
  try {
    return new URL(String(value), location.href).origin === location.origin;
  } catch {
    return false;
  }
}

function inField(node) {
  const tag = node && node.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || !!(node && node.isContentEditable);
}

function lockdown() {
  const root = document.documentElement;
  root.setAttribute("data-tg-mini", "1");

  // Visual layer: no selecting, no iOS long-press callout, no dragging links or images.
  const style = document.createElement("style");
  style.textContent =
    "html[data-tg-mini] body{-webkit-touch-callout:none}" +
    "html[data-tg-mini] body *:not(input):not(textarea):not([contenteditable]){-webkit-user-select:none;user-select:none}" +
    "html[data-tg-mini] a,html[data-tg-mini] img{-webkit-user-drag:none;-webkit-touch-callout:none}" +
    "html[data-tg-mini] [data-testid$='share-btn']{display:none!important}";
  (document.head || root).appendChild(style);

  // Event layer: long-press menu, copy / cut, selection start and drag start.
  const block = (event) => {
    if (!inField(event.target)) event.preventDefault();
  };
  for (const type of ["contextmenu", "copy", "cut", "dragstart", "selectstart"]) {
    document.addEventListener(type, block, true);
  }

  // Links that would open this site in another tab or window.
  document.addEventListener(
    "click",
    (event) => {
      const link = event.target && event.target.closest && event.target.closest("a[href]");
      if (!link) return;
      const target = link.getAttribute("target");
      if (target && target !== "_self" && sameSite(link.href)) {
        event.preventDefault();
        event.stopPropagation();
      }
    },
    true,
  );

  // API layer: the system share sheet and any clipboard write.
  const refuse = () => Promise.reject(new DOMException("Not allowed", "NotAllowedError"));
  const hide = (object, name, value) => {
    try {
      Object.defineProperty(object, name, { value, configurable: true, writable: true });
    } catch {}
  };
  hide(navigator, "share", undefined);
  hide(navigator, "canShare", undefined);
  if (navigator.clipboard) {
    hide(navigator.clipboard, "writeText", refuse);
    hide(navigator.clipboard, "write", refuse);
  }
  try {
    const exec = document.execCommand && document.execCommand.bind(document);
    if (exec) {
      document.execCommand = (command, ...rest) =>
        /^(copy|cut)$/i.test(String(command)) ? false : exec(command, ...rest);
    }
  } catch {}
  try {
    const open = window.open.bind(window);
    window.open = (url, ...rest) => (sameSite(url) ? null : open(url, ...rest));
  } catch {}
}

if (mini) lockdown();
