import { c as e, n as t, r as n } from "./createLucideIcon-tMDatneP.js";
import { t as r } from "./volume-x-Cn_keWMJ.js";
import { T as i } from "./index-GEh4lD6Z.js";
import { startHeroTrailer, validTrailerKey } from "./hero-trailer-runtime.js";
var a = e(n(), 1),
  o = /vertical|#shorts|9\s*[x:]\s*16/i;
function s(e, t) {
  if (validTrailerKey(t?.key)) return t.key;
  if (!e?.length) return;
  let n = e.filter((e) => e.site === `YouTube` && validTrailerKey(e.key)),
    r = n.filter((e) => !o.test(e.name || ``)),
    i = r.length ? r : n,
    a = (e) =>
      (e.type === `Trailer` ? 2 : +(e.type === `Teaser`)) +
      (e.official ? 2 : 0);
  return [...i].sort((e, t) => a(t) - a(e))[0]?.key;
}
function c() {
  if (typeof window > `u`) return !1;
  let e = navigator.connection;
  return (
    window.matchMedia(`(min-width: 768px)`).matches &&
    !window.matchMedia(`(prefers-reduced-motion: reduce)`).matches &&
    !e?.saveData
  );
}
var l = t(),
  u = ({ videoKey, play, muted, delay = 2500, onVisibleChange }) => {
    const [visible, setVisible] = a.useState(false);
    const host = a.useRef(null), control = a.useRef(null);
    const mutedRef = a.useRef(muted), callback = a.useRef(onVisibleChange);
    mutedRef.current = muted; callback.current = onVisibleChange;
    a.useEffect(() => {
      setVisible(false); callback.current?.(false);
      let startTimer;
      const stop = () => {
        clearTimeout(startTimer);
        control.current?.stop(); control.current = null;
      };
      const schedule = () => {
        stop(); setVisible(false); callback.current?.(false);
        if (!play || !validTrailerKey(videoKey) || !c() || document.hidden || !host.current) return;
        startTimer = setTimeout(() => {
          if (document.hidden || !host.current) return;
          control.current = startHeroTrailer({host:host.current,videoKey,
            getMuted:()=>mutedRef.current,
            onVisible:(value)=>{setVisible(value);callback.current?.(value);}
          });
        }, delay);
      };
      schedule();
      document.addEventListener('visibilitychange', schedule);
      return () => {
        document.removeEventListener('visibilitychange', schedule);
        stop(); callback.current?.(false);
      };
    }, [videoKey,play,delay]);
    a.useEffect(()=>{control.current?.setMuted(muted)},[muted]);
    return (0,l.jsx)(`div`, {
      ref:host, "aria-hidden":true,
      className:`absolute inset-0 overflow-hidden pointer-events-none transition-opacity duration-1000 ${visible ? `opacity-100` : `opacity-0`}`,
      style:{visibility:visible ? `visible` : `hidden`},
    });
  },
  d = ({ muted: e, onToggle: t, className: n = `` }) =>
    (0, l.jsx)(`button`, {
      type: `button`,
      onClick: t,
      "aria-label": e ? `Unmute trailer` : `Mute trailer`,
      title: e ? `Unmute trailer` : `Mute trailer`,
      className: `btn-glass w-12 h-12 sm:w-[52px] sm:h-[52px] rounded-full inline-flex items-center justify-center transition-colors cursor-pointer animate-[fx-fade_.4s_ease-out_both] ${n}`,
      children: e
        ? (0, l.jsx)(r, { className: `w-5 h-5` })
        : (0, l.jsx)(i, { className: `w-5 h-5` }),
    });
export { d as n, s as r, u as t };
