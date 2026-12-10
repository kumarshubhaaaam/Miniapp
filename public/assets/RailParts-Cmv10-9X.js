import { n as e } from "./createLucideIcon-tMDatneP.js";
import { t } from "./chevron-left-BTNrlD2k.js";
import { K as n, Z as r } from "./index-GEh4lD6Z.js";
var i = e(),
  a = ({ title: e, subtitle: t, count: a, icon: o, action: s }) =>
    (0, i.jsxs)(`div`, {
      className: `flex items-end justify-between gap-4`,
      children: [
        (0, i.jsxs)(`div`, {
          className: `min-w-0`,
          children: [
            (0, i.jsxs)(`h2`, {
              className: `flex items-center gap-2.5 font-display font-bold text-[22px] sm:text-[26px] leading-tight tracking-[-0.02em] [font-stretch:92%] text-fg`,
              children: [
                o,
                (0, i.jsx)(`span`, { className: `truncate`, children: e }),
                typeof a == `number` &&
                  a > 0 &&
                  (0, i.jsx)(`span`, {
                    className: `font-sans text-xs font-bold text-faint tabular-nums tracking-normal`,
                    children: a,
                  }),
              ],
            }),
            t &&
              (0, i.jsx)(`p`, {
                className: `hidden sm:block mt-1 text-sm text-muted truncate`,
                children: t,
              }),
          ],
        }),
        s &&
          (0, i.jsxs)(r, {
            to: s.to,
            "data-testid": s.testId,
            className: `group/see shrink-0 inline-flex items-center gap-0.5 h-9 pl-3.5 pr-2.5 rounded-full text-[13px] font-bold text-muted hover:text-fg hover:bg-white/[0.07] transition-colors`,
            children: [
              (0, i.jsx)(`span`, { children: s.label ?? `See all` }),
              (0, i.jsx)(n, {
                className: `w-4 h-4 transition-transform group-hover/see:translate-x-0.5`,
              }),
            ],
          }),
      ],
    }),
  o = ({ dir: e, label: r, onClick: a, top: o = `top-[38%]` }) => {
    let s = e === `left` ? t : n;
    return (0, i.jsx)(`button`, {
      type: `button`,
      onClick: a,
      "aria-label": r,
      className: `glass absolute ${o} -translate-y-1/2 z-20 w-11 h-11 rounded-full hidden md:flex items-center justify-center text-fg opacity-0 group-hover/rail:opacity-100 focus-visible:opacity-100 hover:bg-white/15 hover:scale-105 transition-[opacity,transform,background-color] duration-200 cursor-pointer [@media(hover:none)]:hidden ${e === `left` ? `left-0 md:-left-2` : `right-0 md:-right-2`}`,
      children: (0, i.jsx)(s, { className: `w-5 h-5` }),
    });
  };
export { a as n, o as t };
