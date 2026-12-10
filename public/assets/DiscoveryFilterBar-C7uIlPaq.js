import { c as e, n as t, r as n, t as r } from "./createLucideIcon-tMDatneP.js";
import { t as i } from "./layout-grid-DE1VmHcJ.js";
import {
  $ as a,
  C as o,
  G as s,
  M as c,
  q as l,
  tt as u,
} from "./index-GEh4lD6Z.js";
import { t as d } from "./MediaCard-3tFX-5UT.js";
import { n as f } from "./Skeleton-CGkxhlsE.js";
var p = r(`rows-2`, [
    [
      `rect`,
      { width: `18`, height: `18`, x: `3`, y: `3`, rx: `2`, key: `afitv7` },
    ],
    [`path`, { d: `M3 12h18`, key: `1i2n21` }],
  ]),
  m = r(`sliders-horizontal`, [
    [`path`, { d: `M10 5H3`, key: `1qgfaw` }],
    [`path`, { d: `M12 19H3`, key: `yhmn1j` }],
    [`path`, { d: `M14 3v4`, key: `1sua03` }],
    [`path`, { d: `M16 17v4`, key: `1q0r14` }],
    [`path`, { d: `M21 12h-9`, key: `1o4lsq` }],
    [`path`, { d: `M21 19h-5`, key: `1rlt1p` }],
    [`path`, { d: `M21 5h-7`, key: `1oszz2` }],
    [`path`, { d: `M8 10v4`, key: `tgpxqk` }],
    [`path`, { d: `M8 12H3`, key: `a7s4jb` }],
  ]),
  h = e(n(), 1),
  g = t();
function _({ value: e, onChange: t, options: n, label: r }) {
  return (0, g.jsx)(`div`, {
    role: `radiogroup`,
    "aria-label": r,
    className: `glass-chip inline-flex items-center p-1 rounded-full shrink-0`,
    children: n.map((n) => {
      let r = n.value === e;
      return (0, g.jsxs)(
        `button`,
        {
          type: `button`,
          role: `radio`,
          "aria-checked": r,
          onClick: () => t(n.value),
          className: `inline-flex items-center gap-1.5 h-9 px-3.5 sm:px-4 rounded-full text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${r ? `bg-white text-[#0a0a0c]` : `text-muted hover:text-fg`}`,
          children: [n.icon, (0, g.jsx)(`span`, { children: n.label })],
        },
        n.value,
      );
    }),
  });
}
var v = ({ type: e, placeholder: t, className: n = `` }) => {
    let r = a(),
      [i, o] = (0, h.useState)(``);
    return (0, g.jsxs)(`form`, {
      role: `search`,
      onSubmit: (t) => {
        (t.preventDefault(),
          i.trim() && r(`/search?q=${encodeURIComponent(i.trim())}&type=${e}`));
      },
      className: `glass-chip flex items-center gap-2.5 h-11 pl-4 pr-1.5 rounded-full focus-within:border-white/25 focus-within:bg-white/[0.1] transition-colors ${n}`,
      children: [
        (0, g.jsx)(c, { className: `w-4 h-4 text-muted shrink-0` }),
        (0, g.jsx)(`input`, {
          type: `text`,
          value: i,
          onChange: (e) => o(e.target.value),
          placeholder: t,
          "aria-label": t,
          className: `flex-1 min-w-0 bg-transparent text-sm font-semibold text-fg placeholder:text-faint outline-none focus-visible:shadow-none`,
        }),
        (0, g.jsx)(`button`, {
          type: `submit`,
          disabled: !i.trim(),
          className: `btn-primary h-8 px-3.5 rounded-full text-xs font-bold disabled:opacity-0 transition-opacity cursor-pointer disabled:cursor-default`,
          children: `Find`,
        }),
      ],
    });
  },
  y = ({ title: e, subtitle: t, actions: n, children: r }) =>
    (0, g.jsxs)(`div`, {
      className: `flex flex-col gap-5`,
      children: [
        (0, g.jsxs)(`div`, {
          className: `flex flex-col md:flex-row md:items-end justify-between gap-4`,
          children: [
            (0, g.jsxs)(`div`, {
              className: `min-w-0 space-y-2`,
              children: [
                (0, g.jsx)(`h1`, {
                  className: `font-display font-extrabold text-[clamp(36px,5vw,64px)] leading-[0.95] tracking-[-0.028em] [font-stretch:88%] text-fg`,
                  children: e,
                }),
                (0, g.jsx)(`p`, {
                  className: `text-sm sm:text-base text-muted max-w-[60ch]`,
                  children: t,
                }),
              ],
            }),
            n &&
              (0, g.jsx)(`div`, {
                className: `flex flex-wrap items-center gap-2.5 md:justify-end`,
                children: n,
              }),
          ],
        }),
        r,
      ],
    }),
  b = ({ value: e, onChange: t }) =>
    (0, g.jsx)(_, {
      label: `Layout`,
      value: e,
      onChange: t,
      options: [
        {
          value: `rows`,
          label: `Rails`,
          icon: (0, g.jsx)(p, { className: `w-4 h-4` }),
        },
        {
          value: `grid`,
          label: `Grid`,
          icon: (0, g.jsx)(i, { className: `w-4 h-4` }),
        },
      ],
    }),
  x = ({
    type: e,
    items: t,
    isLoading: n,
    isError: r,
    error: i,
    noun: a,
    emptyHint: o,
  }) =>
    (0, g.jsxs)(`section`, {
      className: `flex flex-col gap-5`,
      children: [
        (0, g.jsxs)(`div`, {
          className: `flex items-baseline gap-3`,
          children: [
            (0, g.jsxs)(`h2`, {
              className: `font-display text-2xl sm:text-[28px] font-bold tracking-[-0.02em] text-fg`,
              children: [`Filtered `, a],
            }),
            !n &&
              !r &&
              (0, g.jsx)(`span`, {
                className: `text-sm font-bold text-faint tabular-nums`,
                children: t.length,
              }),
          ],
        }),
        n
          ? (0, g.jsx)(f, { count: 14 })
          : r
            ? (0, g.jsxs)(`div`, {
                className: `glass rounded-3xl p-8 text-center space-y-3 max-w-lg`,
                children: [
                  (0, g.jsx)(s, { className: `w-8 h-8 text-fg mx-auto` }),
                  (0, g.jsxs)(`p`, {
                    className: `font-bold text-fg`,
                    children: [`Couldn't load these `, a.toLowerCase()],
                  }),
                  (0, g.jsx)(`p`, {
                    className: `text-sm text-muted`,
                    children:
                      i instanceof Error
                        ? i.message
                        : `Upstream service unavailable`,
                  }),
                ],
              })
            : t.length === 0
              ? (0, g.jsxs)(`div`, {
                  className: `glass rounded-3xl p-10 text-center space-y-2 max-w-lg mx-auto`,
                  children: [
                    (0, g.jsx)(m, { className: `w-7 h-7 text-muted mx-auto` }),
                    (0, g.jsx)(`p`, {
                      className: `font-display text-xl font-bold text-fg`,
                      children: `Nothing matches these filters`,
                    }),
                    (0, g.jsx)(`p`, {
                      className: `text-sm text-muted`,
                      children: o,
                    }),
                  ],
                })
              : (0, g.jsx)(`div`, {
                  className: `grid grid-cols-2 min-[420px]:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 min-[1600px]:grid-cols-7 gap-x-3 gap-y-6 sm:gap-x-4 sm:gap-y-8`,
                  children: t.map((t) =>
                    (0, g.jsx)(
                      d,
                      {
                        id: t.id,
                        type: e,
                        title: t.title,
                        poster: t.poster,
                        year: t.year,
                        rating: t.rating, upcoming:t.upcoming,
                        genres: t.genres,
                        anilistId: e === `anime` ? t.id : void 0,
                        className: `w-full`,
                      },
                      `filtered-${e}-${t.id}`,
                    ),
                  ),
                }),
      ],
    }),
  S = [
    { id: `popularity.desc`, label: `Most Popular` },
    { id: `vote_average.desc`, label: `Top Rated` },
    { id: `primary_release_date.desc`, label: `Newest First` },
    { id: `primary_release_date.asc`, label: `Oldest First` },
  ],
  C = [
    { id: `TRENDING_DESC`, label: `Trending Now` },
    { id: `POPULARITY_DESC`, label: `Most Popular` },
    { id: `SCORE_DESC`, label: `Highest Rated` },
    { id: `START_DATE_DESC`, label: `Newest Releases` },
  ],
  w = [
    { id: `WINTER`, label: `Winter` },
    { id: `SPRING`, label: `Spring` },
    { id: `SUMMER`, label: `Summer` },
    { id: `FALL`, label: `Fall` },
  ],
  T = [
    { id: `RELEASING`, label: `Airing` },
    { id: `FINISHED`, label: `Completed` },
  ],
  E = [
    { id: `8`, label: `★ 8.0+` },
    { id: `7`, label: `★ 7.0+` },
    { id: `6`, label: `★ 6.0+` },
  ],
  D = new Date().getFullYear(),
  O = Array.from({ length: 15 }, (e, t) => {
    let n = String(D - t);
    return { id: n, label: n };
  }),
  k = ({ type: e, genres: t }) => {
    let [n, r] = u(),
      i = n.get(`genre`) || ``,
      a = n.get(`year`) || ``,
      s = n.get(`rating`) || ``,
      c = n.get(`sort`) || ``,
      d = n.get(`season`) || ``,
      f = n.get(`status`) || ``,
      p = e === `anime` ? C : S,
      m = (e, t) => {
        r(
          (n) => {
            let r = new URLSearchParams(n);
            return (t ? r.set(e, t) : r.delete(e), r.delete(`page`), r);
          },
          { replace: !1 },
        );
      },
      h = () => {
        r(
          (e) => {
            let t = new URLSearchParams(e);
            return (
              t.delete(`genre`),
              t.delete(`year`),
              t.delete(`rating`),
              t.delete(`sort`),
              t.delete(`season`),
              t.delete(`status`),
              t.delete(`page`),
              t
            );
          },
          { replace: !1 },
        );
      },
      _ = !!(i || a || s || c || d || f),
      v = (e, t, n, r, i, a) => {
        let o = !!n;
        return (0, g.jsxs)(
          `span`,
          {
            className: `relative inline-flex shrink-0`,
            children: [
              (0, g.jsxs)(`select`, {
                "data-testid": e,
                value: n,
                onChange: (e) => m(r, e.target.value),
                "aria-label": t,
                className: `appearance-none h-10 pl-4 pr-9 rounded-full text-sm font-bold cursor-pointer transition-colors focus:outline-none ${o ? `bg-white text-[#0a0a0c]` : `glass-chip text-zinc-200 hover:text-fg hover:bg-white/[0.12]`}`,
                children: [
                  (0, g.jsx)(`option`, {
                    value: ``,
                    className: `bg-[#15151b] text-white`,
                    children: i,
                  }),
                  a.map((e) =>
                    (0, g.jsx)(
                      `option`,
                      {
                        value: e.id,
                        className: `bg-[#15151b] text-white`,
                        children: e.label,
                      },
                      e.id,
                    ),
                  ),
                ],
              }),
              (0, g.jsx)(l, {
                "aria-hidden": !0,
                className: `pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 ${o ? `text-[#0a0a0c]` : `text-muted`}`,
              }),
            ],
          },
          r,
        );
      };
    return (0, g.jsxs)(`div`, {
      "data-testid": `discovery-filter-bar`,
      className: `-mx-[var(--g)] px-[var(--g)] flex items-center gap-2 overflow-x-auto no-scrollbar py-1 scroll-touch`,
      children: [
        v(
          `filter-select-genre`,
          `Filter by genre`,
          i,
          `genre`,
          `All genres`,
          t,
        ),
        v(`filter-select-year`, `Filter by year`, a, `year`, `Any year`, O),
        v(
          `filter-select-rating`,
          `Filter by rating`,
          s,
          `rating`,
          `Any rating`,
          E,
        ),
        e === `anime` &&
          v(
            `filter-select-season`,
            `Filter by season`,
            d,
            `season`,
            `Any season`,
            w,
          ),
        e === `anime` &&
          v(
            `filter-select-status`,
            `Filter by status`,
            f,
            `status`,
            `Any status`,
            T,
          ),
        v(`filter-select-sort`, `Sort order`, c, `sort`, `Sort: default`, p),
        _ &&
          (0, g.jsxs)(`button`, {
            type: `button`,
            "data-testid": `filter-reset-btn`,
            onClick: h,
            className: `shrink-0 inline-flex items-center gap-1.5 h-10 px-4 rounded-full text-sm font-bold text-muted hover:text-fg hover:bg-white/[0.08] transition-colors cursor-pointer`,
            children: [
              (0, g.jsx)(o, { className: `w-4 h-4` }),
              (0, g.jsx)(`span`, { children: `Reset` }),
            ],
          }),
      ],
    });
  };
export { _ as a, x as i, y as n, b as o, v as r, k as t };
