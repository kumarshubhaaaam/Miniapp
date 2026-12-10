import { c as e, r as t } from "./createLucideIcon-tMDatneP.js";
var n = e(t(), 1),
  r = `framextv_my_list_v1`,
  i = 200;
function a(e, t) {
  return `${e}:${String(t).trim()}`;
}
function o() {
  if (typeof window < `u`)
    try {
      window.dispatchEvent(new Event(`framextv:watchlist_updated`));
    } catch {}
}
function s() {
  if (typeof window > `u` || !window.localStorage) return [];
  try {
    let e = localStorage.getItem(r);
    if (!e) return [];
    let t = JSON.parse(e);
    if (!Array.isArray(t)) return [];
    let n = [],
      i = new Set();
    for (let e of t)
      if (
        e &&
        typeof e == `object` &&
        (e.mediaType === `movie` ||
          e.mediaType === `tv` ||
          e.mediaType === `anime`) &&
        typeof e.id == `string` &&
        e.id.trim().length > 0 &&
        typeof e.title == `string` &&
        e.title.trim().length > 0
      ) {
        let t = a(e.mediaType, e.id);
        i.has(t) ||
          (i.add(t),
          n.push({
            mediaType: e.mediaType,
            id: e.id.trim(),
            title: e.title.trim(),
            poster: typeof e.poster == `string` ? e.poster : void 0,
            backdrop: typeof e.backdrop == `string` ? e.backdrop : void 0,
            year: typeof e.year == `string` ? e.year : void 0,
            savedAt:
              typeof e.savedAt == `number` && !isNaN(e.savedAt)
                ? e.savedAt
                : Date.now(),
          }));
      }
    return n.sort((e, t) => t.savedAt - e.savedAt);
  } catch {
    return [];
  }
}
function c(e, t) {
  let n = a(e, t);
  return s().some((e) => a(e.mediaType, e.id) === n);
}
function l(e) {
  if (typeof window > `u` || !window.localStorage) return !1;
  let t = String(e.id).trim(),
    n = (e.title || ``).trim();
  if (!t || !n) return !1;
  let c = a(e.mediaType, t),
    l = s();
  if (l.some((e) => a(e.mediaType, e.id) === c)) return !0;
  let u = [
    {
      mediaType: e.mediaType,
      id: t,
      title: n,
      poster: e.poster,
      backdrop: e.backdrop,
      year: e.year,
      savedAt: Date.now(),
    },
    ...l,
  ].slice(0, i);
  try {
    return (localStorage.setItem(r, JSON.stringify(u)), o(), !0);
  } catch {
    return !1;
  }
}
function u(e, t) {
  if (typeof window > `u` || !window.localStorage) return !1;
  let n = a(e, t),
    i = s(),
    c = i.filter((e) => a(e.mediaType, e.id) !== n);
  if (c.length === i.length) return !1;
  try {
    return (localStorage.setItem(r, JSON.stringify(c)), o(), !0);
  } catch {
    return !1;
  }
}
function d(e) {
  return c(e.mediaType, e.id) ? (u(e.mediaType, e.id), !1) : (l(e), !0);
}
function f() {
  if (!(typeof window > `u` || !window.localStorage))
    try {
      (localStorage.removeItem(r), o());
    } catch {}
}
function p() {
  let [e, t] = (0, n.useState)(() => s()),
    r = (0, n.useCallback)(() => {
      t(s());
    }, []);
  return (
    (0, n.useEffect)(() => {
      r();
      let e = () => {
        r();
      };
      return (
        window.addEventListener(`framextv:watchlist_updated`, e),
        window.addEventListener(`storage`, e),
        window.addEventListener(`focus`, e),
        () => {
          (window.removeEventListener(`framextv:watchlist_updated`, e),
            window.removeEventListener(`storage`, e),
            window.removeEventListener(`focus`, e));
        }
      );
    }, [r]),
    {
      items: e,
      isSaved: (0, n.useCallback)((e, t) => c(e, t), []),
      toggle: (0, n.useCallback)((e) => d(e), []),
      add: (0, n.useCallback)((e) => l(e), []),
      remove: (0, n.useCallback)((e, t) => u(e, t), []),
      clear: (0, n.useCallback)(() => {
        f();
      }, []),
      count: e.length,
    }
  );
}
function m(e, t) {
  let [r, i] = (0, n.useState)(() => (t ? c(e, t) : !1));
  return (
    (0, n.useEffect)(() => {
      if (!t) {
        i(!1);
        return;
      }
      let n = () => {
        i(c(e, t));
      };
      return (
        n(),
        window.addEventListener(`framextv:watchlist_updated`, n),
        window.addEventListener(`storage`, n),
        window.addEventListener(`focus`, n),
        () => {
          (window.removeEventListener(`framextv:watchlist_updated`, n),
            window.removeEventListener(`storage`, n),
            window.removeEventListener(`focus`, n));
        }
      );
    }, [e, t]),
    r
  );
}
export { d as i, p as n, l as r, m as t };
