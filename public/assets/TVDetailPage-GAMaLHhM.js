import { c as e, n as t, r as n } from "./createLucideIcon-tMDatneP.js";
import { t as r } from "./play-BTaVq8-i.js";
import {
  a as i,
  i as a,
  n as o,
  o as s,
  r as c,
  s as l,
  t as u,
} from "./DetailFacts-BeoMi8L9.js";
import {
  $ as d,
  L as f,
  Q as p,
  Z as m,
  d as h,
  et as g,
  m as _,
  tt as v,
} from "./index-GEh4lD6Z.js";
import { NotFoundPage as y } from "./NotFoundPage-kZQA_84a.js";
import { n as b, r as x } from "./ShareButton-8qNml7LE.js";
import { t as S } from "./releaseState-C2N0ZwEQ.js";
import { t as C } from "./SeasonSelector-_dr88UKr.js";
import { i as w, t as T } from "./useWatchlist-De-qVLZX.js";
import { a as E, n as D, o as O } from "./watchProgress-DoNZTp1F.js";
var k = e(n(), 1),
  A = t(),
  j = ({ tvId: e, seasonNumber: t, episode: n }) => {
    let [i, a] = (0, k.useState)(!1),
      [o, s] = (0, k.useState)(!1),
      c = `/watch/${e}/${t}/${n.number}`,
      l = `/embed/tv/${e}/${t}/${n.number}`,
      u = _(c) || _(l),
      d = !u && S({ mediaType: `tv`, episodeAirDate: n.airDate }).isReleased,
      p = n.name || `Episode ${n.number}`,
      h = n.airDate
        ? new Date(n.airDate + `T00:00:00`).toLocaleDateString(void 0, {
            month: `short`,
            day: `numeric`,
            year: `numeric`,
          })
        : null,
      g = [n.runtime ? `${n.runtime}m` : null, h].filter(Boolean).join(` · `),
      v = (0, A.jsxs)(A.Fragment, {
        children: [
          n.still && !o
            ? (0, A.jsxs)(A.Fragment, {
                children: [
                  (0, A.jsx)(`img`, {
                    src: n.still,
                    alt: p,
                    loading: `lazy`,
                    decoding: `async`,
                    onLoad: () => a(!0),
                    onError: () => s(!0),
                    className: `w-full h-full object-cover transition-[opacity,transform] duration-500 ${d ? `[@media(hover:hover)]:group-hover:scale-[1.04]` : `grayscale opacity-50`} ${i ? `` : `opacity-0`}`,
                  }),
                  !i &&
                    (0, A.jsx)(`div`, {
                      className: `absolute inset-0 fx-skeleton`,
                    }),
                ],
              })
            : (0, A.jsxs)(`div`, {
                className: `w-full h-full flex flex-col items-center justify-center gap-1 bg-gradient-to-b from-white/[0.06] to-transparent`,
                children: [
                  (0, A.jsx)(f, { className: `w-6 h-6 text-faint` }),
                  (0, A.jsxs)(`span`, {
                    className: `text-xs font-semibold text-muted`,
                    children: [`Episode `, n.number],
                  }),
                ],
              }),
          (0, A.jsx)(`span`, {
            className: `absolute left-2 bottom-2 inline-flex items-center h-6 px-2 rounded-full bg-black/55 backdrop-blur-md border border-white/10 text-[11px] font-bold text-fg tabular-nums`,
            children: u ? `Unavailable` : `E${n.number}`,
          }),
          d &&
            (0, A.jsx)(`span`, {
              className: `absolute inset-0 flex items-center justify-center`,
              children: (0, A.jsx)(`span`, {
                className: `w-11 h-11 rounded-full flex items-center justify-center bg-black/35 backdrop-blur-md border border-white/25 text-fg transition-[background-color,color,transform] duration-300 [@media(hover:hover)]:group-hover:bg-white [@media(hover:hover)]:group-hover:text-[#0a0a0c] [@media(hover:hover)]:group-hover:scale-105`,
                children: (0, A.jsx)(r, {
                  className: `w-4 h-4 fill-current ml-0.5`,
                }),
              }),
            }),
        ],
      });
    return (0, A.jsxs)(`div`, {
      className: `group grid grid-cols-[132px_minmax(0,1fr)] sm:grid-cols-[220px_minmax(0,1fr)] items-start gap-3 sm:gap-5 p-2.5 sm:p-3 rounded-2xl border border-transparent transition-colors text-left ${d ? `hover:bg-white/[0.05] hover:border-white/[0.08]` : ``}`,
      children: [
        d
          ? (0, A.jsx)(m, {
              to: c,
              "aria-label": `Play episode ${n.number}: ${p}`,
              className: `relative aspect-video w-full rounded-xl overflow-hidden bg-surface border border-white/[0.07] block`,
              children: v,
            })
          : (0, A.jsx)(`div`, {
              className: `relative aspect-video w-full rounded-xl overflow-hidden bg-surface border border-white/[0.07] cursor-not-allowed`,
              title: `Not released yet`,
              children: v,
            }),
        (0, A.jsxs)(`div`, {
          className: `min-w-0 flex flex-col gap-1 sm:gap-1.5 py-0.5 sm:py-1`,
          children: [
            (0, A.jsxs)(`div`, {
              className: `flex items-start justify-between gap-3`,
              children: [
                d
                  ? (0, A.jsxs)(m, {
                      to: c,
                      className: `text-[15px] sm:text-base font-bold leading-snug text-zinc-100 group-hover:text-fg transition-colors line-clamp-2`,
                      children: [n.number, `. `, p],
                    })
                  : (0, A.jsxs)(`span`, {
                      className: `text-[15px] sm:text-base font-bold leading-snug text-muted line-clamp-2`,
                      children: [n.number, `. `, p],
                    }),
                u
                  ? (0, A.jsx)(`span`, {
                      className: `shrink-0 inline-flex items-center h-6 px-2.5 rounded-full text-[11px] font-bold bg-rose-500/15 border border-rose-500/30 text-rose-300`,
                      children: `Unavailable`,
                    })
                  : d
                    ? (0, A.jsxs)(m, {
                        to: c,
                        "aria-label": `Play episode ${n.number}`,
                        className: `btn-primary shrink-0 hidden min-[480px]:inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full text-xs font-bold transition-colors active:scale-95`,
                        children: [
                          (0, A.jsx)(r, {
                            className: `w-3.5 h-3.5 fill-current`,
                          }),
                          (0, A.jsx)(`span`, { children: `Play` }),
                        ],
                      })
                    : d
                      ? null
                      : (0, A.jsxs)(`div`, {
                          className: `relative group/ep-tooltip shrink-0`,
                          children: [
                            (0, A.jsx)(`button`, {
                              type: `button`,
                              "aria-disabled": `true`,
                              tabIndex: 0,
                              title: `Not released yet`,
                              onClick: (e) => {
                                (e.preventDefault(), e.stopPropagation());
                              },
                              onKeyDown: (e) => {
                                (e.key === `Enter` || e.key === ` `) &&
                                  (e.preventDefault(), e.stopPropagation());
                              },
                              className: `inline-flex items-center h-7 px-3 rounded-full glass-chip text-[11px] font-bold text-muted cursor-not-allowed select-none`,
                              children: `Soon`,
                            }),
                            (0, A.jsx)(`div`, {
                              role: `tooltip`,
                              className: `glass-strong absolute bottom-full right-0 mb-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold text-fg whitespace-nowrap z-20 pointer-events-none opacity-0 group-hover/ep-tooltip:opacity-100 group-focus-within/ep-tooltip:opacity-100 transition-opacity`,
                              children: `Not released yet`,
                            }),
                          ],
                        }),
              ],
            }),
            (g || Number(n.rating) > 0) &&
              (0, A.jsxs)(`div`, {
                className: `flex flex-wrap items-center gap-x-2 text-xs font-semibold text-muted`,
                children: [
                  g && (0, A.jsx)(`span`, { children: g }),
                  Number(n.rating) > 0 &&
                    (0, A.jsxs)(`span`, {
                      className: `text-star`,
                      children: [`★ `, Number(n.rating).toFixed(1)],
                    }),
                ],
              }),
            n.overview &&
              (0, A.jsx)(`p`, {
                className: `hidden min-[480px]:block max-w-[72ch] text-sm text-muted leading-relaxed line-clamp-2 sm:line-clamp-3`,
                children: n.overview,
              }),
          ],
        }),
      ],
    });
  },
  M = ({ tvId: e, seasonNumber: t, episodes: n, isLoading: r = !1 }) =>
    r
      ? (0, A.jsx)(`div`, {
          className: `space-y-2`,
          children: [1, 2, 3, 4].map((e) =>
            (0, A.jsxs)(
              `div`,
              {
                className: `grid grid-cols-[132px_minmax(0,1fr)] sm:grid-cols-[220px_minmax(0,1fr)] gap-3 sm:gap-5 p-2.5 sm:p-3`,
                children: [
                  (0, A.jsx)(`div`, {
                    className: `aspect-video rounded-xl fx-skeleton`,
                  }),
                  (0, A.jsxs)(`div`, {
                    className: `space-y-2 py-1`,
                    children: [
                      (0, A.jsx)(`div`, {
                        className: `h-4 w-2/3 rounded-full fx-skeleton`,
                      }),
                      (0, A.jsx)(`div`, {
                        className: `h-3 w-1/3 rounded-full fx-skeleton`,
                      }),
                    ],
                  }),
                ],
              },
              e,
            ),
          ),
        })
      : !n || n.length === 0
        ? (0, A.jsxs)(`div`, {
            className: `glass-chip p-8 rounded-2xl text-center text-muted text-sm`,
            children: [`No episodes listed for Season `, t, `.`],
          })
        : (0, A.jsx)(`div`, {
            className: `flex flex-col gap-1 -mx-2.5 sm:-mx-3`,
            children: n.map((n) =>
              (0, A.jsx)(j, { tvId: e, seasonNumber: t, episode: n }, n.id),
            ),
          }),
  N = () => {
    let { id: e, tmdbId: t } = g(),
      [n, r] = v(),
      f = p(),
      m = d(),
      _ = e || t,
      S = f.pathname,
      j = typeof window < `u` ? window.location.href : ``,
      N = _ ? `/tv/${_}` : ``,
      P = h({ ids: [_], paths: [S, j, N] }),
      F = P !== null,
      I = parseInt(n.get(`season`) || `1`, 10),
      L = isNaN(I) || I < 0 ? 1 : I,
      {
        data: R,
        isLoading: z,
        isError: B,
        error: V,
        refetch: H,
      } = b(_, `tv`, !!_ && !F),
      { data: U, isLoading: W } = x(_, L, !!R && !F),
      G = T(`tv`, _),
      K = () => {
        !_ ||
          !R ||
          w({
            mediaType: `tv`,
            id: _,
            title: R.title,
            poster: R.poster,
            backdrop: R.backdrop,
            year: R.year,
          });
      };
    if (
      ((0, k.useEffect)(() => {
        R?.title &&
          (document.title = `${R.title} ${R.year ? `(${R.year}) ` : ``}— NetXStream`);
      }, [R?.title, R?.year]),
      P)
    )
      return (0, A.jsx)(y, { reason: P });
    if (z) return (0, A.jsx)(a, {});
    if (B || !R || !_)
      return (0, A.jsx)(c, {
        title: `TV Show Not Found`,
        message:
          V instanceof Error
            ? V.message
            : `The requested TV series could not be loaded.`,
        onRetry: () => H(),
      });
    let q = (e) => {
        r(
          (t) => {
            let n = new URLSearchParams(t);
            return (n.set(`season`, String(e)), n);
          },
          { replace: !0 },
        );
      },
      J = _ ? E(`tv`, _) : null,
      Y = !!(J && !J.completed && J.timestamp > 15),
      X = Y
        ? `/watch/${_}/${J.season || 1}/${J.episode || 1}`
        : `/watch/${_}/${L}/1`,
      Z = Y
        ? `Continue S${J.season || 1} · E${J.episode || 1}`
        : `Watch S${L} E1`,
      Q = J ? O(J) : ``,
      $ = Y
        ? Q
          ? `Resume at ${D(J.timestamp)} • ${Q}`
          : `Resume at ${D(J.timestamp)}`
        : void 0,
      ee = Y && J && J.duration > 0 ? (J.timestamp / J.duration) * 100 : void 0;
    return (0, A.jsxs)(`div`, {
      className: `relative isolate w-full flex flex-col pb-16`,
      children: [
        (0, A.jsx)(l, {
          detail: R,
          playUrl: X,
          playLabel: Z,
          resumeSubtitle: $,
          progressPercent: ee,
          isSaved: G,
          onToggleWatchlist: K,
        }),
        (0, A.jsx)(`div`, {
          className: `fx-wrap pt-2 sm:pt-4`,
          children: (0, A.jsx)(o, {
            tabs: [
              {
                id: `episodes`,
                label: `Episodes`,
                content: (0, A.jsxs)(`div`, {
                  className: `flex flex-col gap-5`,
                  children: [
                    R.seasons &&
                      R.seasons.length > 0 &&
                      (0, A.jsx)(C, {
                        seasons: R.seasons,
                        activeSeason: L,
                        onSelectSeason: q,
                      }),
                    (0, A.jsx)(M, {
                      tvId: _,
                      seasonNumber: L,
                      episodes: U || [],
                      isLoading: W,
                    }),
                  ],
                }),
              },
              R.recommendations?.length > 0 && {
                id: `more`,
                label: `More like this`,
                content: (0, A.jsx)(i, {
                  items: R.recommendations,
                  title: `More Like This`,
                  hideHeader: !0,
                }),
              },
              R.cast?.length > 0 && {
                id: `cast`,
                label: `Cast`,
                content: (0, A.jsx)(s, { cast: R.cast }),
              },
              {
                id: `details`,
                label: `Details`,
                content: (0, A.jsx)(u, { detail: R }),
              },
            ],
          }),
        }),
      ],
    });
  };
export { N as TVDetailPage, N as default };
