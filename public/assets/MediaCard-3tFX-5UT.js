import {posterSrcSet,posterSizes} from "./responsive-artwork.js";
import { c as e, n as t, r as n } from "./createLucideIcon-tMDatneP.js";
import { t as r } from "./play-BTaVq8-i.js";
import { L as i, Y as a, Z as o, u as s } from "./index-GEh4lD6Z.js";
import { t as c } from "./useApiQueries-DhJJ6VAI.js";
import { i as l, t as u } from "./useWatchlist-De-qVLZX.js";
var d = e(n(), 1);
function f(e, t = {}) {
  let n = (0, d.useRef)(null);
  return e || n;
}
var p = t(),
  m = ({
    id: e,
    title: t,
    type: n,
    year: f,
    poster: m,
    rating: h,
    season: g,
    episode: _,
    anilistId: v,
    episodeCount: y,
    className: b = ``,
    directPlay: x = !1, upcoming=false,
  }) => {
    let [S, C] = (0, d.useState)(!1),
      [w, T] = (0, d.useState)(!1),
      E = v || (n === `anime` ? e : void 0),
      D = E || n === `anime` ? `anime` : n === `tv` ? `tv` : `movie`,
      O = E || e,
      k = u(D, O),
      A = c(
        e,
        n === `tv` ? `tv` : `movie`,
        g || 1,
        _ || 1,
        !m && n !== `anime`,
      ),
      j = A.data?.title?.replace(/\s*\(\d{4}\).*$/, ``) || t,
      M = A.data?.year || f,
      N = A.data?.poster || m,
      P = s(e),
      F = E ? `/anime/${E}` : n === `tv` ? `/tv/${e}` : `/movie/${P}`,
      I = E
        ? `/watch/anime/${E}`
        : n === `tv`
          ? `/watch/${e}/${g || 1}/${_ || 1}`
          : `/watch/${P}`,
      L = x && !upcoming ? I : F,
      R = (e) => {
        (e.preventDefault(),
          e.stopPropagation(),
          l({ mediaType: D, id: O, title: j, poster: N, year: M }));
      },
      z = b.includes(`w-full`)
        ? `w-full`
        : `w-[136px] sm:w-[160px] md:w-[178px] lg:w-[192px] min-[1600px]:w-[210px] flex-shrink-0`,
      B = E || n === `anime` ? `Anime` : n === `tv` ? `Series` : `Film`;
    return (0, p.jsxs)(o, {
      to: L,
      "data-testid": `media-card`,
      "data-media-id": O,
      "data-media-type": D,
      className: `group/card relative flex flex-col ${z} text-left cursor-pointer select-none rounded-[14px] focus-visible:outline-none ${b}`,
      title: `View ${j} Details`,
      children: [
        (0, p.jsxs)(`div`, {
          className: `relative aspect-[2/3] w-full rounded-[14px] overflow-hidden bg-surface border border-white/[0.07] shadow-[0_10px_30px_-18px_rgba(0,0,0,0.8)] transition-[transform,box-shadow,border-color] duration-300 ease-[var(--ease-glass)] [@media(hover:hover)]:group-hover/card:-translate-y-1 [@media(hover:hover)]:group-hover/card:border-white/25 [@media(hover:hover)]:group-hover/card:shadow-[0_22px_44px_-20px_rgba(0,0,0,0.9)] group-active/card:scale-[0.98] group-focus-visible/card:ring-2 group-focus-visible/card:ring-accent group-focus-visible/card:ring-offset-2 group-focus-visible/card:ring-offset-canvas`,
          children: [
            N && !w
              ? (0, p.jsxs)(p.Fragment, {
                  children: [
                    (0, p.jsx)(`img`, {
                      src: N,
                      srcSet: posterSrcSet(N),
                      sizes: posterSizes,
                      alt: j,
                      loading: `lazy`,
                      decoding: `async`,
                      onLoad: () => C(!0),
                      onError: () => T(!0),
                      className: `w-full h-full object-cover transition-[opacity,transform] duration-500 [@media(hover:hover)]:group-hover/card:scale-[1.04] ${S ? `opacity-100` : `opacity-0`}`,
                    }),
                    !S &&
                      (0, p.jsx)(`div`, {
                        className: `absolute inset-0 fx-skeleton`,
                      }),
                  ],
                })
              : (0, p.jsxs)(`div`, {
                  className: `w-full h-full flex flex-col items-center justify-center gap-2 p-3 text-center bg-gradient-to-b from-white/[0.06] to-transparent`,
                  children: [
                    (0, p.jsx)(i, { className: `w-7 h-7 text-faint` }),
                    (0, p.jsx)(`span`, {
                      className: `text-xs font-semibold text-muted line-clamp-3`,
                      children: j,
                    }),
                  ],
                }),
            upcoming && (0,p.jsx)(`span`,{className:`absolute top-2 right-2 z-10 px-2 py-1 rounded-full bg-black/70 text-xs font-bold border border-white/20`,children:`Upcoming`}),
            h &&
              (0, p.jsxs)(`span`, {
                className: `absolute top-2 left-2 z-10 inline-flex items-center gap-1 h-6 px-2 rounded-full bg-black/45 backdrop-blur-md border border-white/10 text-[11px] font-bold text-fg tabular-nums`,
                children: [
                  (0, p.jsx)(`span`, { className: `text-star`, children: `★` }),
                  h,
                ],
              }),
            (0, p.jsx)(`div`, {
              className: `absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent opacity-0 [@media(hover:hover)]:group-hover/card:opacity-100 group-focus-visible/card:opacity-100 transition-opacity duration-300 pointer-events-none`,
            }),
            (0, p.jsx)(`div`, {
              className: `absolute inset-0 flex items-center justify-center opacity-0 [@media(hover:hover)]:group-hover/card:opacity-100 group-focus-visible/card:opacity-100 transition-opacity duration-300 pointer-events-none`,
              children: (0, p.jsx)(`span`, {
                className: `w-12 h-12 rounded-full bg-white text-[#0a0a0c] flex items-center justify-center shadow-[0_10px_30px_-8px_rgba(0,0,0,0.7)] scale-90 [@media(hover:hover)]:group-hover/card:scale-100 transition-transform duration-300 ease-[var(--ease-glass)]`,
                children: (0, p.jsx)(r, {
                  className: `w-5 h-5 fill-current ml-0.5`,
                }),
              }),
            }),
            (0, p.jsx)(`button`, {
              type: `button`,
              "data-testid": `card-watchlist-btn`,
              onClick: R,
              "aria-label": k
                ? `Remove ${j} from My List`
                : `Add ${j} to My List`,
              title: k ? `In My List` : `Add to My List`,
              className: `absolute bottom-2 right-2 z-20 w-9 h-9 flex items-center justify-center rounded-full transition-[opacity,transform,background-color] duration-200 cursor-pointer active:scale-90 ${k ? `bg-accent text-on-accent shadow-[0_6px_18px_-6px_rgba(0,0,0,0.7)]` : `bg-black/45 backdrop-blur-md border border-white/15 text-fg hover:bg-black/65 opacity-0 [@media(hover:hover)]:group-hover/card:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:hidden`}`,
              children: (0, p.jsx)(a, {
                className: `w-4 h-4 ${k ? `fill-current` : ``}`,
              }),
            }),
          ],
        }),
        (0, p.jsxs)(`div`, {
          className: `pt-2.5 px-0.5 min-w-0`,
          children: [
            (0, p.jsx)(`h4`, {
              className: `text-[13px] sm:text-sm font-bold leading-snug text-zinc-100 truncate group-hover/card:text-fg transition-colors`,
              children: j,
            }),
            (0, p.jsxs)(`div`, {
              className: `mt-0.5 flex items-center gap-1.5 text-xs font-medium text-muted truncate`,
              children: [
                M && (0, p.jsx)(`span`, { children: M }),
                M &&
                  (0, p.jsx)(`span`, {
                    className: `text-faint`,
                    children: `·`,
                  }),
                (0, p.jsx)(`span`, { children: B }),
                g && _
                  ? (0, p.jsxs)(p.Fragment, {
                      children: [
                        (0, p.jsx)(`span`, {
                          className: `text-faint`,
                          children: `·`,
                        }),
                        (0, p.jsxs)(`span`, { children: [`S`, g, ` E`, _] }),
                      ],
                    })
                  : y
                    ? (0, p.jsxs)(p.Fragment, {
                        children: [
                          (0, p.jsx)(`span`, {
                            className: `text-faint`,
                            children: `·`,
                          }),
                          (0, p.jsxs)(`span`, { children: [y, ` eps`] }),
                        ],
                      })
                    : null,
              ],
            }),
          ],
        }),
      ],
    });
  };
export { f as n, m as t };
