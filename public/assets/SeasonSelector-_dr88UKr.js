import { c as e, n as t, r as n } from "./createLucideIcon-tMDatneP.js";
import { n as r } from "./MediaCard-3tFX-5UT.js";
var i = e(n(), 1),
  a = t(),
  o = ({ seasons: e, activeSeason: t, onSelectSeason: n, includeSpecials = false }) => {
    let o = r();
    if (
      ((0, i.useEffect)(() => {
        if (o.current) {
          let e = o.current.querySelector(`[data-active="true"]`);
          e &&
            e.scrollIntoView({
              inline: `nearest`,
              behavior: `smooth`,
              block: `nearest`,
            });
        }
      }, [t, o]),
      !e || e.length === 0)
    )
      return null;
    let s = e.filter((e) => e.number > 0),
      c = !includeSpecials && s.length > 0 ? s : e;
    return (0, a.jsx)(`div`, {
      className: `text-left`,
      children: (0, a.jsx)(`div`, {
        ref: o,
        role: `group`,
        "aria-label": `Seasons`,
        className: `fx-bleed flex items-center gap-2 overflow-x-auto py-1 scrollbar-none scroll-touch`,
        children: c.map((e) => {
          let r = e.number === t;
          return (0, a.jsxs)(
            `button`,
            {
              type: `button`,
              "data-active": r ? `true` : `false`,
              onClick: () => n(e.number),
              "aria-pressed": r,
              className: `flex-shrink-0 inline-flex items-center h-10 px-4 rounded-full text-sm font-bold transition-[background-color,color,transform] active:scale-95 cursor-pointer select-none ${r ? `bg-white text-[#0a0a0c]` : `glass-chip text-zinc-200 hover:text-fg hover:bg-white/[0.12]`}`,
              children: [
                (0, a.jsx)(`span`, {
                  children: e.name || `Season ${e.number}`,
                }),
                e.episodeCount > 0 &&
                  (0, a.jsx)(`span`, {
                    className: `ml-2 text-xs font-bold tabular-nums ${r ? `text-zinc-500` : `text-faint`}`,
                    children: e.episodeCount,
                  }),
              ],
            },
            e.id,
          );
        }),
      }),
    });
  };
export { o as t };
