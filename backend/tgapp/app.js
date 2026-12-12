/* Telegram mini app: "Send all files in Telegram". All text is set with textContent (nothing from the server is parsed as HTML). */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var el = { title: $("title"), meta: $("meta"), action: $("action"), msg: $("msg"), again: $("again"), card: $("card"), eyebrow: $("eyebrow"), types: $("types") };
  var BG = "#08080b";                                  // the site canvas colour (same dark theme whatever Telegram theme is set)
  var tg = window.Telegram && window.Telegram.WebApp;
  var TOKEN_RE = /^[A-Za-z0-9_-]{6,64}$/;

  function hashParams() { return new URLSearchParams(location.hash.replace(/^#/, "")); }

  // initData: from the SDK, or straight from the URL hash when the SDK script could not load.
  var initData = (tg && tg.initData) || hashParams().get("tgWebAppData") || "";
  var user = tg && tg.initDataUnsafe && tg.initDataUnsafe.user;

  function findToken() {
    var m = location.pathname.match(/^\/tg\/([^/]+)\/?$/);
    var t = (m && decodeURIComponent(m[1])) || (tg && tg.initDataUnsafe && tg.initDataUnsafe.start_param) || hashParams().get("tgWebAppStartParam") || "";
    return TOKEN_RE.test(t) ? t : "";
  }
  var token = findToken();
  var info = null;
  var onAction = null;

  if (tg) {
    try { tg.ready(); tg.expand(); tg.setHeaderColor(BG); tg.setBackgroundColor(BG); if (tg.setBottomBarColor) tg.setBottomBarColor(BG); } catch (e) {}
  }

  // card look: loading (skeleton) | ready | ok | warn | bad, plus the small label above the title
  function setState(state, label) {
    if (el.card) el.card.setAttribute("data-state", state);
    if (el.eyebrow) el.eyebrow.textContent = label || "";
  }
  function say(text, kind) { el.msg.textContent = text || ""; el.msg.className = "msg" + (kind ? " " + kind : ""); }
  function button(text, handler, opts) {
    opts = opts || {};
    el.action.hidden = !text;
    el.action.textContent = text || "";
    el.action.disabled = !!opts.disabled;
    el.action.classList.toggle("busy", !!opts.busy);
    onAction = handler || null;
  }
  function haptic(kind) { try { tg.HapticFeedback.notificationOccurred(kind); } catch (e) {} }
  function closeApp() { if (tg && tg.close) tg.close(); }
  function openTelegramUrl(url) {
    if (!url) return;
    if (tg && tg.openTelegramLink) tg.openTelegramLink(url); else location.href = url;
  }
  function plural(n) { return n + (n === 1 ? " file" : " files"); }

  // per-type chips (Videos / Images / Audio / Other); icons are the same lucide shapes the site uses, built with the DOM (no innerHTML)
  var TYPE_ICONS = {
    video: [["path", { d: "m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5" }], ["rect", { x: 2, y: 6, width: 14, height: 12, rx: 2 }]],
    image: [["rect", { x: 3, y: 3, width: 18, height: 18, rx: 2 }], ["circle", { cx: 9, cy: 9, r: 2 }], ["path", { d: "m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21" }]],
    audio: [["path", { d: "M9 18V5l12-2v13" }], ["circle", { cx: 6, cy: 18, r: 3 }], ["circle", { cx: 18, cy: 16, r: 3 }]],
    other: [["path", { d: "M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7z" }], ["path", { d: "M14 2v4a2 2 0 0 0 2 2h4" }]]
  };
  var TYPE_LABELS = { video: ["Video", "Videos"], image: ["Image", "Images"], audio: ["Audio", "Audio"], other: ["Other", "Other"] };
  function typeIcon(kind) {
    var NS = "http://www.w3.org/2000/svg", svg = document.createElementNS(NS, "svg");
    var base = { viewBox: "0 0 24 24", width: 16, height: 16, fill: "none", stroke: "currentColor", "stroke-width": 2, "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" };
    Object.keys(base).forEach(function (k) { svg.setAttribute(k, base[k]); });
    TYPE_ICONS[kind].forEach(function (p) {
      var node = document.createElementNS(NS, p[0]);
      Object.keys(p[1]).forEach(function (k) { node.setAttribute(k, p[1][k]); });
      svg.appendChild(node);
    });
    return svg;
  }
  function showTypes(types) {
    var box = el.types;
    if (!box) return;
    while (box.firstChild) box.removeChild(box.firstChild);
    var shown = 0;
    ["video", "image", "audio", "other"].forEach(function (k) {
      var n = types && Number(types[k]);
      if (!(n > 0)) return;
      var chip = document.createElement("span"), count = document.createElement("b"), label = document.createElement("span");
      chip.className = "chip";
      count.textContent = String(n);
      label.textContent = TYPE_LABELS[k][n === 1 ? 0 : 1];
      chip.appendChild(typeIcon(k)); chip.appendChild(count); chip.appendChild(label);
      box.appendChild(chip);
      shown++;
    });
    box.hidden = !shown;
  }

  // Monetag gate: the server decides when an ad is due (Admin > Monetization).
  var memory = "";
  function visitor() {
    try { memory = localStorage.getItem("nx.ad.v") || memory; } catch (e) {}
    if (!memory) memory = Array.from(crypto.getRandomValues(new Uint8Array(16)), function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
    try { localStorage.setItem("nx.ad.v", memory); } catch (e) {}
    return memory;
  }
  function sdk(zone) {
    var name = "show_" + zone;
    return new Promise(function (resolve, reject) {
      if (typeof window[name] === "function") return resolve(window[name]);
      var tag = document.createElement("script");
      tag.src = "https://libtl.com/sdk.js";
      tag.setAttribute("data-zone", zone);
      tag.setAttribute("data-sdk", name);
      tag.onload = function () { typeof window[name] === "function" ? resolve(window[name]) : reject(); };
      tag.onerror = function () { tag.remove(); reject(); };
      document.head.appendChild(tag);
    });
  }
  function claim(ymid, tries) {
    return post("/api/ads/claim", { v: visitor(), ymid: ymid }).then(function (r) {
      if (r.ok || tries < 1) return !!r.ok;
      return new Promise(function (res) { setTimeout(res, 1500); }).then(function () { return claim(ymid, tries - 1); });
    });
  }
  function showAd(o) {
    return (o.ready ? Promise.resolve(o.ready) : sdk(o.zone))
      .then(function (show) { return show(o.format === "popup" ? { type: "pop", ymid: o.ymid } : { ymid: o.ymid }); })
      .then(function () { return claim(o.ymid, 7); }, function () { return !o.strict && post("/api/ads/claim", { v: visitor(), ymid: o.ymid, skip: 1 }).then(function (r) { return !!r.ok; }); });
  }
  function locked(o) {
    setState("ready", "Locked");
    button("Unlock", function () {
      button("Wait…", null, { disabled: true, busy: true });
      showAd(o).then(function (ok) { if (ok) deliver(); else locked(o); }, function () { locked(o); });
    });
  }

  function fail(title, text) { showTypes(null); setState("bad", "Error"); el.title.textContent = title; el.meta.textContent = ""; button(null); say(text, "bad"); }

  function ready() {
    el.title.textContent = info.label || "Your files are ready";
    el.meta.textContent = plural(info.count) + " waiting";
    showTypes(info.types);
    el.again.hidden = true;
    setState("ready", "Ready");
    if (!initData) {                                    // opened in a normal browser, not inside Telegram
      say("Open this page inside Telegram to get the files in your chat.");
      button(info.open_url ? "Open in Telegram" : null, function () { location.href = info.open_url; });
      return;
    }
    say("");
    button("Send", send);
  }

  function post(url, body) {
    return fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), credentials: "omit" })
      .then(function (r) { return r.json(); });
  }

  function send() {
    button("Wait…", null, { disabled: true, busy: true });
    say("");
    post("/api/ads/open", { v: visitor(), place: "files", key: token }).then(function (o) {
      if (o.ok || !o.zone) return deliver();
      return sdk(o.zone).then(function (show) { o.ready = show; }, function () {}).then(function () {
        if (o.format === "popup") return locked(o);
        return showAd(o).then(function (ok) { if (ok) deliver(); else locked(o); });
      });
    }).catch(function () { done({ status: "error" }); });
  }

  function deliver() {
    setState("ready", "Sending");
    button("Sending…", null, { disabled: true, busy: true });
    var needAccess = user && user.allows_write_to_pm === false && tg && tg.requestWriteAccess;
    var access = needAccess ? new Promise(function (res) { try { tg.requestWriteAccess(function () { res(); }); } catch (e) { res(); } }) : Promise.resolve();
    access.then(function () { return post("/api/tg/send", { token: token, initData: initData, v: visitor() }); })
      .then(done, function () { done({ status: "error" }); });
  }

  function done(r) {
    var s = (r && r.status) || "error";
    if (s === "sent") {
      haptic("success");
      setState("ok", "Sent");
      say("Sending your files to the chat. They arrive in a few seconds.", "ok");
      button("Open chat", closeApp);
      el.again.hidden = false;
    } else if (s === "ad") {
      setState("ready", "Locked");
      button("Unlock", send);
    } else if (s === "join_required") {
      haptic("warning");
      setState("warn", "Join required");
      say("Join the channels shown in the bot chat, tap Verify there, and your files will arrive.");
      button("Open chat", closeApp);
      el.again.hidden = false;
    } else if (s === "start_required") {
      setState("warn", "Start the bot");
      say("Start the bot once so it is allowed to send you files, then come back and tap again.");
      button("Start the bot", function () { openTelegramUrl(info && info.start_url); });
      el.again.hidden = false;
    } else if (s === "busy") {
      setState("ok", "On the way");
      say("Your files are already on the way. Check the chat.", "ok");
      button("Open chat", closeApp);
    } else if (s === "banned") {
      fail("Not allowed", "You cannot use this bot.");
    } else if (s === "invalid") {
      fail("Link not found", "This link is wrong or has been removed.");
    } else if (s === "auth") {
      fail("Session expired", "Close this window and open the link again.");
    } else {
      haptic("error");
      setState("bad", "Error");
      say("Something went wrong. Please try again.", "bad");
      button("Try again", send);
    }
  }

  el.action.addEventListener("click", function () { if (onAction) onAction(); });
  el.again.addEventListener("click", function () { say(""); el.again.hidden = true; button("Send", send); });

  function load() {
    if (!token) { fail("Link not found", "This link is incomplete. Open it again from the original message."); return; }
    setState("loading");
    el.title.textContent = "Loading…";
    fetch("/api/tg/link/" + encodeURIComponent(token), { credentials: "omit" })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (d && d.ok) { info = d; ready(); }
        else if (d && d.error) { fail("Please wait", "The service is busy right now."); button("Try again", load); }
        else fail("Link not found", "This link is wrong or has been removed.");
      })
      .catch(function () { fail("No connection", "Check your internet and try again."); button("Try again", load); });
  }
  load();
})();
