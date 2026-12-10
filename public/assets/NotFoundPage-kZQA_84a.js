import { c as e, n as t, r as n } from "./createLucideIcon-tMDatneP.js";
import { I as r, L as i, M as a, Z as o } from "./index-GEh4lD6Z.js";
var s = e(n(), 1),
  c = t(),
  l = ({ reason: e = `not_found` }) => {
    let t = e === `dmca`;
    return (
      (0, s.useEffect)(() => {
        document.title = t
          ? `Content Unavailable (DMCA) — NetXStream`
          : `404 — Page Not Found — NetXStream`;
      }, [t]),
      (0, c.jsxs)(`div`, {
        "data-testid": `not-found-page`,
        "data-block-reason": e,
        className: `min-h-[75vh] w-full flex items-center justify-center px-4 py-12 relative overflow-hidden select-none`,
        children: [
          (0, c.jsx)(`div`, {
            className: `absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-accent/10 rounded-full blur-3xl pointer-events-none`,
          }),
          (0, c.jsx)(`div`, {
            className: `absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-white/5 rounded-full blur-2xl pointer-events-none`,
          }),
          (0, c.jsxs)(`div`, {
            className: `relative z-10 max-w-lg w-full glass rounded-3xl p-8 sm:p-10 text-center space-y-6 shadow-2xl`,
            children: [
              (0, c.jsxs)(`div`, {
                className: `inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.05] border border-white/[0.08] text-[11px] tabular-nums tracking-widest uppercase text-white/60`,
                children: [
                  (0, c.jsx)(`span`, {
                    className: `w-1.5 h-1.5 rounded-full bg-accent animate-pulse`,
                  }),
                  (0, c.jsx)(`span`, {
                    children: t ? `DMCA Takedown · 451` : `Error 404`,
                  }),
                ],
              }),
              (0, c.jsxs)(`div`, {
                className: `space-y-1`,
                children: [
                  (0, c.jsx)(`h1`, {
                    className: `text-7xl sm:text-8xl font-black tracking-tighter bg-gradient-to-b from-white via-zinc-200 to-zinc-600 bg-clip-text text-transparent drop-shadow-sm`,
                    children: t ? `DMCA` : `404`,
                  }),
                  (0, c.jsx)(`h2`, {
                    className: `text-xl sm:text-2xl font-bold text-white tracking-tight`,
                    children: t ? `Unavailable Due to DMCA` : `Page Not Found`,
                  }),
                ],
              }),
              (0, c.jsx)(`p`, {
                className: `text-xs sm:text-sm text-white/60 leading-relaxed max-w-sm mx-auto`,
                children: t
                  ? `This title has been removed and is unavailable on NetXStream in response to a DMCA takedown notice.`
                  : `The requested URL or content is not available, has been removed, or does not exist on FrameXTV.`,
              }),
              (0, c.jsxs)(`div`, {
                className: `flex flex-col sm:flex-row items-center justify-center gap-3 pt-2`,
                children: [
                  (0, c.jsxs)(o, {
                    to: `/`,
                    className: `w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl bg-white hover:bg-zinc-200 text-black text-xs sm:text-sm font-bold transition-all shadow-md cursor-pointer active:scale-[0.98]`,
                    children: [
                      (0, c.jsx)(r, { className: `w-4 h-4` }),
                      (0, c.jsx)(`span`, { children: `Back to Home` }),
                    ],
                  }),
                  (0, c.jsxs)(o, {
                    to: `/movies`,
                    className: `w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-white/[0.07] hover:bg-white/[0.12] border border-white/[0.08] text-white/80 hover:text-white text-xs sm:text-sm font-medium transition-all active:scale-[0.98]`,
                    children: [
                      (0, c.jsx)(i, { className: `w-4 h-4 text-white/60` }),
                      (0, c.jsx)(`span`, { children: `Browse Movies` }),
                    ],
                  }),
                  (0, c.jsxs)(o, {
                    to: `/search`,
                    className: `w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-white/[0.07] hover:bg-white/[0.12] border border-white/[0.08] text-white/80 hover:text-white text-xs sm:text-sm font-medium transition-all active:scale-[0.98]`,
                    children: [
                      (0, c.jsx)(a, { className: `w-4 h-4 text-white/60` }),
                      (0, c.jsx)(`span`, { children: `Search` }),
                    ],
                  }),
                ],
              }),
            ],
          }),
        ],
      })
    );
  };
export { l as NotFoundPage, l as default };
