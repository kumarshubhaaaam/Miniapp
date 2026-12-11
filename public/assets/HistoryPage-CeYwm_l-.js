import { c as e, n as t, r as n } from "./createLucideIcon-tMDatneP.js";
import { t as r } from "./rotate-ccw-CBW0MYcc.js";
import { t as i } from "./trash-2-DgcPlllm.js";
import {
  C as a,
  J as o,
  L as s,
  O as c,
  U as l,
  X as u,
  Z as d,
  u as f,
} from "./index-GEh4lD6Z.js";
import { c as p, r as m, t as h } from "./watchProgress-DoNZTp1F.js";
import { t as g } from "./ContinueWatchingCard-Kk1UhO13.js";
var _ = e(n(), 1),
  v = t(),
  y = () => {
    let [e, t] = (0, _.useState)([]),
      [n, y] = (0, _.useState)(!1),
      b = (0, _.useCallback)(() => {
        t(m());
      }, []);
    (0, _.useEffect)(() => {
      ((document.title = `Watch History — NetXStream`), b());
      let e = () => b();
      return (
        window.addEventListener(`framextv:progress_updated`, e),
        window.addEventListener(`storage`, e),
        () => {
          (window.removeEventListener(`framextv:progress_updated`, e),
            window.removeEventListener(`storage`, e));
        }
      );
    }, [b]);
    let x = e.filter((e) => !e.completed && e.timestamp >= 15),
      S = e.filter((e) => e.completed),
      C = (e) => {
        (p(e.mediaType, e.id, e.season, e.episode), b());
      },
      w = () => {
        (h(), y(!1), b());
      },
      T = (e) =>
        e.mediaType === `anime`
          ? (e.episodeIdentity===2 ? `/watch/anime/${e.id}/${e.season ?? 1}/${e.episode ?? 1}` : `/watch/anime/${e.id}/${e.episode ?? 1}`)
          : e.mediaType === `tv`
            ? `/watch/${e.id}/${e.season || 1}/${e.episode || 1}`
            : `/watch/${f(e.id)}`,
      E = e.length > 0,
      D = (e, t) =>
        (0, v.jsxs)(`h2`, {
          className: `flex items-baseline gap-2.5 font-display font-bold text-[22px] sm:text-[26px] leading-tight tracking-[-0.02em] [font-stretch:92%] text-fg`,
          children: [
            e,
            (0, v.jsx)(`span`, {
              className: `font-sans text-xs font-bold text-faint tabular-nums tracking-normal`,
              children: t,
            }),
          ],
        }),
      O = `grid grid-cols-1 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 min-[1600px]:grid-cols-5 gap-x-4 gap-y-6`;
    return (0, v.jsxs)(`div`, {
      className: `fx-wrap pt-6 sm:pt-10 pb-16 flex flex-col gap-10 sm:gap-14`,
      children: [
        (0, v.jsxs)(`header`, {
          className: `flex flex-col sm:flex-row sm:items-end justify-between gap-4`,
          children: [
            (0, v.jsxs)(`div`, {
              className: `space-y-2`,
              children: [
                (0, v.jsx)(`h1`, {
                  className: `font-display font-extrabold text-[clamp(36px,5vw,64px)] leading-[0.95] tracking-[-0.028em] [font-stretch:88%] text-fg`,
                  children: `Watch History`,
                }),
                (0, v.jsx)(`p`, {
                  className: `text-sm sm:text-base text-muted`,
                  children: `Playback progress saved on this device`,
                }),
              ],
            }),
            E &&
              (0, v.jsxs)(`button`, {
                type: `button`,
                "data-testid": `clear-history-btn`,
                onClick: () => y(!0),
                className: `btn-glass self-start sm:self-auto inline-flex items-center gap-2 h-10 px-4 rounded-full text-sm font-bold hover:text-rose-300! transition-colors cursor-pointer`,
                children: [
                  (0, v.jsx)(i, { className: `w-4 h-4` }),
                  (0, v.jsx)(`span`, { children: `Clear history` }),
                ],
              }),
          ],
        }),
        E
          ? (0, v.jsxs)(v.Fragment, {
              children: [
                x.length > 0 &&
                  (0, v.jsxs)(`section`, {
                    className: `flex flex-col gap-5`,
                    "data-testid": `history-in-progress-section`,
                    children: [
                      D(`Continue Watching`, x.length),
                      (0, v.jsx)(`div`, {
                        className: O,
                        children: x.map((e) =>
                          (0, v.jsx)(
                            `div`,
                            {
                              "data-testid": `history-item-inprogress`,
                              children: (0, v.jsx)(g, {
                                item: e,
                                onRemove: b,
                                className: `w-full!`,
                                showResumeButton: !0,
                              }),
                            },
                            `inprogress-${e.mediaType}-${e.id}-${e.season || 1}-${e.episode || 1}`,
                          ),
                        ),
                      }),
                    ],
                  }),
                S.length > 0 &&
                  (0, v.jsxs)(`section`, {
                    className: `flex flex-col gap-5`,
                    "data-testid": `history-completed-section`,
                    children: [
                      D(`Completed`, S.length),
                      (0, v.jsx)(`div`, {
                        className: O,
                        children: S.map((e) => {
                          let t = T(e),
                            n =
                              e.mediaType === `tv`
                                ? `S${e.season || 1} · E${e.episode || 1}`
                                : e.mediaType === `anime`
                                  ? `S${e.season ?? 1} · E${e.episode ?? 1}`
                                  : `Movie`;
                          return (0, v.jsxs)(
                            `div`,
                            {
                              "data-testid": `history-item-completed`,
                              className: `group relative flex flex-col`,
                              children: [
                                (0, v.jsxs)(d, {
                                  to: t,
                                  title: `Watch ${e.title || `again`} again`,
                                  className: `relative aspect-video w-full rounded-[14px] overflow-hidden bg-surface border border-white/[0.07] block transition-[transform,border-color] duration-300 [@media(hover:hover)]:group-hover:-translate-y-1 [@media(hover:hover)]:group-hover:border-white/25`,
                                  children: [
                                    e.poster
                                      ? (0, v.jsxs)(v.Fragment, {
                                          children: [
                                            (0, v.jsx)(`img`, {
                                              src: e.poster,
                                              alt: ``,
                                              "aria-hidden": !0,
                                              loading: `lazy`,
                                              decoding: `async`,
                                              className: `absolute inset-0 w-full h-full object-cover scale-125 blur-2xl saturate-150 brightness-50`,
                                            }),
                                            (0, v.jsx)(`img`, {
                                              src: e.poster,
                                              alt: e.title || `Poster`,
                                              loading: `lazy`,
                                              decoding: `async`,
                                              className: `relative h-full aspect-[2/3] object-cover opacity-75`,
                                            }),
                                          ],
                                        })
                                      : (0, v.jsx)(`div`, {
                                          className: `w-full h-full flex items-center justify-center`,
                                          children: (0, v.jsx)(s, {
                                            className: `w-7 h-7 text-faint`,
                                          }),
                                        }),
                                    (0, v.jsxs)(`span`, {
                                      className: `absolute left-[calc(37.5%+0.625rem)] bottom-2.5 inline-flex items-center gap-1 h-6 px-2.5 rounded-full bg-black/45 backdrop-blur-md border border-white/10 text-[11px] font-bold text-fg`,
                                      children: [
                                        (0, v.jsx)(o, {
                                          className: `w-3 h-3 text-emerald-300`,
                                        }),
                                        `Watched · `,
                                        n,
                                      ],
                                    }),
                                    (0, v.jsx)(`span`, {
                                      className: `absolute inset-y-0 left-[37.5%] right-0 flex items-center justify-center pb-4`,
                                      children: (0, v.jsx)(`span`, {
                                        className: `w-12 h-12 rounded-full flex items-center justify-center bg-white/15 backdrop-blur-md border border-white/20 text-fg transition-[background-color,color] duration-300 [@media(hover:hover)]:group-hover:bg-white [@media(hover:hover)]:group-hover:text-[#0a0a0c]`,
                                        children: (0, v.jsx)(r, {
                                          className: `w-5 h-5`,
                                        }),
                                      }),
                                    }),
                                  ],
                                }),
                                (0, v.jsx)(`button`, {
                                  type: `button`,
                                  onClick: () => C(e),
                                  title: `Remove from history`,
                                  "aria-label": `Remove from history`,
                                  className: `absolute top-2 right-2 z-10 w-8 h-8 flex items-center justify-center rounded-full bg-black/45 backdrop-blur-md border border-white/15 text-fg hover:bg-black/70 opacity-100 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 focus-visible:opacity-100 transition-opacity cursor-pointer`,
                                  children: (0, v.jsx)(a, {
                                    className: `w-4 h-4`,
                                  }),
                                }),
                                (0, v.jsx)(d, {
                                  to: t,
                                  className: `pt-2.5 px-0.5 block text-[13px] sm:text-sm font-bold text-zinc-100 truncate group-hover:text-fg transition-colors`,
                                  children: e.title || `Untitled`,
                                }),
                                (0, v.jsxs)(d, {
                                  to: t,
                                  className: `btn-glass mt-2.5 self-start inline-flex items-center gap-1.5 h-9 px-4 rounded-full text-xs font-bold transition-colors active:scale-95`,
                                  children: [
                                    (0, v.jsx)(r, { className: `w-3.5 h-3.5` }),
                                    (0, v.jsx)(`span`, {
                                      children: `Watch Again`,
                                    }),
                                  ],
                                }),
                              ],
                            },
                            `completed-${e.mediaType}-${e.id}-${e.season || 1}-${e.episode || 1}`,
                          );
                        }),
                      }),
                    ],
                  }),
              ],
            })
          : (0, v.jsxs)(`div`, {
              "data-testid": `history-empty-state`,
              className: `glass rounded-3xl max-w-xl w-full mx-auto my-6 p-8 sm:p-12 text-center space-y-6`,
              children: [
                (0, v.jsx)(`div`, {
                  className: `w-14 h-14 rounded-2xl bg-white/[0.08] border border-white/10 flex items-center justify-center mx-auto`,
                  children: (0, v.jsx)(l, { className: `w-6 h-6 text-fg` }),
                }),
                (0, v.jsxs)(`div`, {
                  className: `space-y-2`,
                  children: [
                    (0, v.jsx)(`h2`, {
                      className: `font-display text-2xl font-bold tracking-[-0.01em] text-fg`,
                      children: `No watch history yet`,
                    }),
                    (0, v.jsx)(`p`, {
                      className: `text-sm text-muted leading-relaxed max-w-sm mx-auto`,
                      children: `Movies, TV series, and anime you start streaming will appear here so you can pick up where you left off.`,
                    }),
                  ],
                }),
                (0, v.jsxs)(d, {
                  to: `/`,
                  className: `btn-primary inline-flex items-center gap-2 h-11 px-5 rounded-full text-sm font-bold transition-colors`,
                  children: [
                    (0, v.jsx)(`span`, { children: `Discover something` }),
                    (0, v.jsx)(u, { className: `w-4 h-4` }),
                  ],
                }),
              ],
            }),
        n &&
          (0, v.jsxs)(`div`, {
            role: `dialog`,
            "aria-modal": `true`,
            "aria-labelledby": `confirm-clear-title`,
            className: `fixed inset-0 z-[80] flex items-end sm:items-center justify-center sm:p-4`,
            children: [
              (0, v.jsx)(`div`, {
                className: `absolute inset-0 bg-black/55 backdrop-blur-[6px] animate-[fx-fade_.2s_ease-out_both] cursor-pointer`,
                onClick: () => y(!1),
                "aria-hidden": `true`,
              }),
              (0, v.jsxs)(`div`, {
                className: `glass-strong relative w-full sm:max-w-md rounded-t-[28px] sm:rounded-3xl p-6 pb-[calc(env(safe-area-inset-bottom,0px)+1.5rem)] sm:pb-6 space-y-5 text-left animate-[fx-pop_.22s_var(--ease-glass)_both]`,
                children: [
                  (0, v.jsx)(`div`, {
                    className: `w-11 h-11 rounded-2xl bg-rose-500/15 border border-rose-500/25 text-rose-300 flex items-center justify-center`,
                    children: (0, v.jsx)(c, { className: `w-5 h-5` }),
                  }),
                  (0, v.jsxs)(`div`, {
                    className: `space-y-1.5`,
                    children: [
                      (0, v.jsx)(`h3`, {
                        id: `confirm-clear-title`,
                        className: `font-display text-xl font-bold text-fg`,
                        children: `Clear watch history?`,
                      }),
                      (0, v.jsx)(`p`, {
                        className: `text-sm text-muted leading-relaxed`,
                        children: `This removes all saved progress and resume points from this device. It can't be undone.`,
                      }),
                    ],
                  }),
                  (0, v.jsxs)(`div`, {
                    className: `flex items-center justify-end gap-2.5`,
                    children: [
                      (0, v.jsx)(`button`, {
                        type: `button`,
                        onClick: () => y(!1),
                        className: `btn-glass h-11 px-5 rounded-full text-sm font-bold transition-colors cursor-pointer`,
                        children: `Cancel`,
                      }),
                      (0, v.jsx)(`button`, {
                        type: `button`,
                        "data-testid": `confirm-clear-btn`,
                        onClick: w,
                        className: `h-11 px-5 rounded-full bg-rose-500 hover:bg-rose-400 text-white text-sm font-bold transition-colors cursor-pointer active:scale-95`,
                        children: `Clear history`,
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
export { y as HistoryPage, y as default };
