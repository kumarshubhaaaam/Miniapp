import { c as e, n as t, r as n } from "./createLucideIcon-tMDatneP.js";
import { t as r } from "./trash-2-DgcPlllm.js";
import {
  A as i,
  D as a,
  L as o,
  O as s,
  X as c,
  Y as l,
  Z as u,
} from "./index-GEh4lD6Z.js";
import { n as d, t as f } from "./MediaCard-3tFX-5UT.js";
import { n as p } from "./useWatchlist-De-qVLZX.js";
var m = e(n(), 1),
  h = t(),
  g = () => {
    let { items: e, clear: t } = p(),
      [n, g] = (0, m.useState)(`all`),
      [_, v] = (0, m.useState)(!1),
      y = d();
    (0, m.useEffect)(() => {
      document.title = `My List — NetXStream`;
    }, []);
    let b = e.filter((e) => e.mediaType === `movie`).length,
      x = e.filter((e) => e.mediaType === `tv`).length,
      S = e.filter((e) => e.mediaType === `anime`).length,
      C = e.filter((e) => n === `all` || e.mediaType === n),
      w = [
        { id: `all`, label: `All`, count: e.length, icon: l },
        { id: `movie`, label: `Movies`, count: b, icon: o },
        { id: `tv`, label: `TV Series`, count: x, icon: a },
        { id: `anime`, label: `Anime`, count: S, icon: i },
      ];
    return (0, h.jsxs)(`div`, {
      className: `fx-wrap pt-6 sm:pt-10 pb-16 flex flex-col gap-8 sm:gap-10`,
      children: [
        (0, h.jsxs)(`header`, {
          className: `flex flex-col gap-5`,
          children: [
            (0, h.jsxs)(`div`, {
              className: `flex flex-col sm:flex-row sm:items-end justify-between gap-4`,
              children: [
                (0, h.jsxs)(`div`, {
                  className: `space-y-2`,
                  children: [
                    (0, h.jsxs)(`h1`, {
                      className: `flex items-baseline gap-3 font-display font-extrabold text-[clamp(36px,5vw,64px)] leading-[0.95] tracking-[-0.028em] [font-stretch:88%] text-fg`,
                      children: [
                        `My List`,
                        e.length > 0 &&
                          (0, h.jsxs)(`span`, {
                            "data-testid": `my-list-total-count`,
                            className: `font-sans text-base font-bold tracking-normal text-faint tabular-nums`,
                            children: [
                              e.length,
                              ` `,
                              e.length === 1 ? `title` : `titles`,
                            ],
                          }),
                      ],
                    }),
                    (0, h.jsx)(`p`, {
                      className: `text-sm sm:text-base text-muted`,
                      children: `Your saved movies, TV shows, and anime series`,
                    }),
                  ],
                }),
                e.length > 0 &&
                  (0, h.jsxs)(`button`, {
                    type: `button`,
                    "data-testid": `my-list-clear-btn`,
                    onClick: () => v(!0),
                    className: `btn-glass self-start sm:self-auto inline-flex items-center gap-2 h-10 px-4 rounded-full text-sm font-bold hover:text-rose-300! transition-colors cursor-pointer`,
                    children: [
                      (0, h.jsx)(r, { className: `w-4 h-4` }),
                      (0, h.jsx)(`span`, { children: `Clear list` }),
                    ],
                  }),
              ],
            }),
            e.length > 0 &&
              (0, h.jsx)(`div`, {
                ref: y,
                className: `-mx-[var(--g)] px-[var(--g)] overflow-x-auto no-scrollbar py-1`,
                children: (0, h.jsx)(`div`, {
                  className: `flex items-center gap-2 w-max`,
                  children: w.map((e) => {
                    let t = e.icon,
                      r = n === e.id;
                    return (0, h.jsxs)(
                      `button`,
                      {
                        type: `button`,
                        "data-testid": `my-list-filter-${e.id}`,
                        onClick: () => g(e.id),
                        "aria-pressed": r,
                        className: `inline-flex items-center gap-2 h-10 px-4 rounded-full text-sm font-bold transition-[background-color,color,transform] active:scale-95 cursor-pointer whitespace-nowrap ${r ? `bg-white text-[#0a0a0c]` : `glass-chip text-zinc-200 hover:text-fg hover:bg-white/[0.12]`}`,
                        children: [
                          (0, h.jsx)(t, {
                            className: `w-4 h-4 ${r ? `` : `text-muted`}`,
                          }),
                          (0, h.jsx)(`span`, { children: e.label }),
                          (0, h.jsx)(`span`, {
                            className: `text-xs tabular-nums ${r ? `text-zinc-500` : `text-faint`}`,
                            children: e.count,
                          }),
                        ],
                      },
                      e.id,
                    );
                  }),
                }),
              }),
          ],
        }),
        e.length === 0
          ? (0, h.jsxs)(`div`, {
              "data-testid": `my-list-empty-state`,
              className: `glass rounded-3xl max-w-xl w-full mx-auto my-6 p-8 sm:p-12 text-center space-y-6`,
              children: [
                (0, h.jsx)(`div`, {
                  className: `w-14 h-14 rounded-2xl bg-white/[0.08] border border-white/10 flex items-center justify-center mx-auto`,
                  children: (0, h.jsx)(l, { className: `w-6 h-6 text-fg` }),
                }),
                (0, h.jsxs)(`div`, {
                  className: `space-y-2`,
                  children: [
                    (0, h.jsx)(`h2`, {
                      className: `font-display text-2xl font-bold tracking-[-0.01em] text-fg`,
                      children: `Your list is empty`,
                    }),
                    (0, h.jsx)(`p`, {
                      className: `text-sm text-muted leading-relaxed max-w-sm mx-auto`,
                      children: `Save movies, shows, and anime you want to watch later. Tap the bookmark on any title to add it here.`,
                    }),
                  ],
                }),
                (0, h.jsxs)(`div`, {
                  className: `flex flex-wrap items-center justify-center gap-2.5`,
                  children: [
                    (0, h.jsxs)(u, {
                      to: `/movies`,
                      className: `btn-primary inline-flex items-center gap-2 h-11 px-5 rounded-full text-sm font-bold transition-colors`,
                      children: [
                        (0, h.jsx)(o, { className: `w-4 h-4` }),
                        (0, h.jsx)(`span`, { children: `Explore Movies` }),
                      ],
                    }),
                    (0, h.jsxs)(u, {
                      to: `/tv`,
                      className: `btn-glass inline-flex items-center gap-2 h-11 px-5 rounded-full text-sm font-bold transition-colors`,
                      children: [
                        (0, h.jsx)(a, { className: `w-4 h-4` }),
                        (0, h.jsx)(`span`, { children: `Explore TV` }),
                      ],
                    }),
                    (0, h.jsxs)(u, {
                      to: `/anime`,
                      className: `btn-glass inline-flex items-center gap-2 h-11 px-5 rounded-full text-sm font-bold transition-colors`,
                      children: [
                        (0, h.jsx)(i, { className: `w-4 h-4` }),
                        (0, h.jsx)(`span`, { children: `Explore Anime` }),
                      ],
                    }),
                  ],
                }),
              ],
            })
          : C.length === 0
            ? (0, h.jsxs)(`div`, {
                className: `glass-chip rounded-3xl p-10 text-center space-y-4 max-w-md mx-auto`,
                children: [
                  (0, h.jsx)(`p`, {
                    className: `text-sm text-muted`,
                    children: `No saved titles in this category.`,
                  }),
                  (0, h.jsxs)(`button`, {
                    type: `button`,
                    onClick: () => g(`all`),
                    className: `btn-glass inline-flex items-center gap-1.5 h-10 px-4 rounded-full text-sm font-bold transition-colors cursor-pointer`,
                    children: [
                      (0, h.jsxs)(`span`, {
                        children: [`Show all titles (`, e.length, `)`],
                      }),
                      (0, h.jsx)(c, { className: `w-4 h-4` }),
                    ],
                  }),
                ],
              })
            : (0, h.jsx)(`div`, {
                "data-testid": `my-list-grid`,
                className: `grid grid-cols-2 min-[420px]:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 min-[1600px]:grid-cols-7 gap-x-3 gap-y-6 sm:gap-x-4 sm:gap-y-8`,
                children: C.map((e) =>
                  (0, h.jsx)(
                    f,
                    {
                      id: e.id,
                      type: e.mediaType,
                      title: e.title,
                      poster: e.poster,
                      year: e.year,
                      anilistId: e.mediaType === `anime` ? e.id : void 0,
                      className: `w-full`,
                    },
                    `${e.mediaType}:${e.id}`,
                  ),
                ),
              }),
        _ &&
          (0, h.jsxs)(`div`, {
            role: `dialog`,
            "aria-modal": `true`,
            "aria-labelledby": `clear-modal-title`,
            className: `fixed inset-0 z-[80] flex items-end sm:items-center justify-center sm:p-4`,
            children: [
              (0, h.jsx)(`div`, {
                className: `absolute inset-0 bg-black/55 backdrop-blur-[6px] animate-[fx-fade_.2s_ease-out_both] cursor-pointer`,
                onClick: () => v(!1),
                "aria-hidden": `true`,
              }),
              (0, h.jsxs)(`div`, {
                className: `glass-strong relative w-full sm:max-w-sm rounded-t-[28px] sm:rounded-3xl p-6 pb-[calc(env(safe-area-inset-bottom,0px)+1.5rem)] sm:pb-6 space-y-5 text-left animate-[fx-pop_.22s_var(--ease-glass)_both]`,
                children: [
                  (0, h.jsx)(`div`, {
                    className: `w-11 h-11 rounded-2xl bg-rose-500/15 border border-rose-500/25 text-rose-300 flex items-center justify-center`,
                    children: (0, h.jsx)(s, { className: `w-5 h-5` }),
                  }),
                  (0, h.jsxs)(`div`, {
                    className: `space-y-1.5`,
                    children: [
                      (0, h.jsx)(`h3`, {
                        id: `clear-modal-title`,
                        className: `font-display text-xl font-bold text-fg`,
                        children: `Clear My List?`,
                      }),
                      (0, h.jsxs)(`p`, {
                        className: `text-sm text-muted leading-relaxed`,
                        children: [
                          `This removes all `,
                          e.length,
                          ` saved titles from this device. It can't be undone.`,
                        ],
                      }),
                    ],
                  }),
                  (0, h.jsxs)(`div`, {
                    className: `flex items-center justify-end gap-2.5`,
                    children: [
                      (0, h.jsx)(`button`, {
                        type: `button`,
                        onClick: () => v(!1),
                        className: `btn-glass h-11 px-5 rounded-full text-sm font-bold transition-colors cursor-pointer`,
                        children: `Cancel`,
                      }),
                      (0, h.jsx)(`button`, {
                        type: `button`,
                        "data-testid": `confirm-clear-my-list-btn`,
                        onClick: () => {
                          (t(), v(!1));
                        },
                        className: `h-11 px-5 rounded-full bg-rose-500 hover:bg-rose-400 text-white text-sm font-bold transition-colors cursor-pointer`,
                        children: `Clear all`,
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),
      ],
    });
  };
export { g as MyListPage, g as default };
