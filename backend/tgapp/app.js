/* Telegram mini app: "Send all files in Telegram". All text is set with textContent (nothing from the server is parsed as HTML). */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var el = { title: $("title"), meta: $("meta"), action: $("action"), msg: $("msg"), again: $("again"), card: $("card"), eyebrow: $("eyebrow") };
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

  function fail(title, text) { setState("bad", "Error"); el.title.textContent = title; el.meta.textContent = ""; button(null); say(text, "bad"); }

  function ready() {
    el.title.textContent = info.label || "Your files are ready";
    el.meta.textContent = plural(info.count) + " waiting";
    el.again.hidden = true;
    setState("ready", "Ready");
    if (!initData) {                                    // opened in a normal browser, not inside Telegram
      say("Open this page inside Telegram to get the files in your chat.");
      button(info.open_url ? "Open in Telegram" : null, function () { location.href = info.open_url; });
      return;
    }
    say("");
    button("Send all files in Telegram", send);
  }

  function post(url, body) {
    return fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), credentials: "omit" })
      .then(function (r) { return r.json(); });
  }

  function send() {
    setState("ready", "Sending");
    button("Sending…", null, { disabled: true, busy: true });
    say("");
    var needAccess = user && user.allows_write_to_pm === false && tg && tg.requestWriteAccess;
    var access = needAccess ? new Promise(function (res) { try { tg.requestWriteAccess(function () { res(); }); } catch (e) { res(); } }) : Promise.resolve();
    access.then(function () { return post("/api/tg/send", { token: token, initData: initData }); })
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
  el.again.addEventListener("click", function () { say(""); el.again.hidden = true; button("Send all files in Telegram", send); });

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
