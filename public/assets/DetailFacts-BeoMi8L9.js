import { c as e, n as t, r as n, t as r } from "./createLucideIcon-tMDatneP.js";
import { t as i } from "./play-BTaVq8-i.js";
import { t as a } from "./rotate-ccw-CBW0MYcc.js";
import { t as o } from "./user-BzAwx1Qr.js";
import {
  C as s,
  G as c,
  I as l,
  J as u,
  M as d,
  Z as f,
  f as p,
} from "./index-GEh4lD6Z.js";
import { t as m } from "./ShareButton-8qNml7LE.js";
import { t as h } from "./releaseState-C2N0ZwEQ.js";
import { n as g, r as _, t as v } from "./HeroTrailer-DvCjqfFO.js";
import { n as y, t as b } from "./MediaCard-3tFX-5UT.js";
import { n as x } from "./RailParts-Cmv10-9X.js";
var S = r(`plus`, [
    [`path`, { d: `M5 12h14`, key: `1ays0h` }],
    [`path`, { d: `M12 5v14`, key: `s699le` }],
  ]),
  C = r(`video`, [
    [
      `path`,
      {
        d: `m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5`,
        key: `ftymec`,
      },
    ],
    [
      `rect`,
      { x: `2`, y: `6`, width: `14`, height: `12`, rx: `2`, key: `158x01` },
    ],
  ]),
  w = e(n(), 1),
  T = t(),
  E = ({ video: e, isOpen: t, onClose: n, title: r }) => {
    let i = (0, w.useRef)(null);
    return (
      (0, w.useEffect)(() => {
        if (!t) return;
        let e = (e) => {
          e.key === `Escape` && n();
        };
        return (
          window.addEventListener(`keydown`, e),
          setTimeout(() => i.current?.focus(), 50),
          (document.body.style.overflow = `hidden`),
          () => {
            (window.removeEventListener(`keydown`, e),
              (document.body.style.overflow = ``));
          }
        );
      }, [t, n]),
      !t || !e || !e.key
        ? null
        : (0, T.jsx)(`div`, {
            role: `dialog`,
            "aria-modal": `true`,
            "aria-label": r ? `${r} Trailer` : `Media Trailer`,
            className: `fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-200`,
            onClick: n,
            children: (0, T.jsxs)(`div`, {
              className: `relative w-full max-w-4xl bg-zinc-950 border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl`,
              onClick: (e) => e.stopPropagation(),
              children: [
                (0, T.jsxs)(`div`, {
                  className: `flex items-center justify-between px-4 py-3 border-b border-zinc-850 bg-zinc-900/60`,
                  children: [
                    (0, T.jsxs)(`div`, {
                      className: `flex items-center space-x-2`,
                      children: [
                        (0, T.jsx)(`span`, {
                          className: `w-2 h-2 rounded-full bg-red-500`,
                        }),
                        (0, T.jsx)(`h3`, {
                          className: `text-xs sm:text-sm font-semibold text-zinc-200 truncate`,
                          children:
                            e.name || `${r || `Title`} Official Trailer`,
                        }),
                      ],
                    }),
                    (0, T.jsx)(`button`, {
                      ref: i,
                      onClick: n,
                      "aria-label": `Close trailer`,
                      className: `p-1.5 min-w-[32px] min-h-[32px] flex items-center justify-center rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-all active:scale-95 cursor-pointer focus:outline-none focus:ring-2 focus:ring-white`,
                      children: (0, T.jsx)(s, { className: `w-4 h-4` }),
                    }),
                  ],
                }),
                (0, T.jsx)(`div`, {
                  className: `relative aspect-video w-full bg-black`,
                  children: (0, T.jsx)(`iframe`, {
                    sandbox: `allow-scripts allow-same-origin allow-presentation`,
                    referrerPolicy: `strict-origin-when-cross-origin`,
                    src: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(e.key)}?autoplay=1&rel=0&modestbranding=1`,
                    title: e.name || `Official Trailer`,
                    allow: `accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture`,
                    allowFullScreen: !0,
                    className: `w-full h-full border-0`,
                  }),
                }),
              ],
            }),
          })
    );
  };
function D(e) {
  if (!e || e <= 0) return null;
  let t = Math.floor(e / 60),
    n = e % 60;
  return t > 0 && n > 0 ? `${t}h ${n}m` : t > 0 ? `${t}h` : `${n}m`;
}
var O = ({
    detail: e,
    playUrl: t,
    playLabel: n = `Watch Now`,
    resumeSubtitle: r,
    isSaved: a = !1,
    onToggleWatchlist: o,
    progressPercent: s,
  }) => {
    let [c, l] = (0, w.useState)(!1),
      [d, p] = (0, w.useState)(!1),
      [y, b] = (0, w.useState)(!1),
      [x, O] = (0, w.useState)(!1),
      [k, A] = (0, w.useState)(!1),
      [j, M] = (0, w.useState)(!0),
      [N, P] = (0, w.useState)(!1),
      [F, I] = (0, w.useState)(!1);
    (0, w.useEffect)(() => A(!0), []);
    let L = (0, w.useRef)(null);
    (0, w.useLayoutEffect)(() => {
      let e = L.current;
      if (!e || y) return;
      let t = () => O(e.scrollHeight > e.clientHeight + 1);
      t();
      let n = new ResizeObserver(t);
      return (n.observe(e), () => n.disconnect());
    }, [e.overview, y]);
    let R = h({
        mediaType: e.type,
        releaseDate: e.releaseDate,
        status: e.status,
      }).isReleased && !e.upcoming,
      z =
        e.videos.find(
          (e) =>
            e.site === `YouTube` &&
            (e.type === `Trailer` || e.type === `Teaser`) &&
            e.official,
        ) ||
        e.videos.find(
          (e) =>
            e.site === `YouTube` &&
            (e.type === `Trailer` || e.type === `Teaser`),
        ) ||
        e.videos[0],
      B = D(e.runtime),
      V = _(e.videos, e.trailer),
      H =
        e.type === `anime` ? `Anime` : e.type === `tv` ? `TV Series` : `Movie`,
      U = e.type === `anime` ? `Anime` : e.type === `tv` ? `Series` : `Film`,
      W = [
        e.year,
        H,
        B,
        e.type === `tv` && e.numberOfSeasons
          ? `${e.numberOfSeasons} season${e.numberOfSeasons === 1 ? `` : `s`}`
          : null,
        e.type === `anime` && e.episodes ? `${e.episodes} episodes` : null,
      ].filter(Boolean),
      G = `btn-glass inline-flex items-center justify-center gap-2 h-12 sm:h-[52px] px-5 sm:px-6 rounded-full text-[15px] font-bold transition-[transform,background-color] duration-200 hover:-translate-y-px active:scale-[0.97] cursor-pointer`;
    return (0, T.jsxs)(`div`, {
      className: `relative w-full`,
      children: [
        (e.poster || e.backdrop) &&
          (0, T.jsxs)(`div`, {
            "aria-hidden": !0,
            className: `pointer-events-none absolute inset-x-0 top-0 h-[150%] -z-10 overflow-hidden`,
            children: [
              (0, T.jsx)(`div`, {
                style: { backgroundImage: `url("${e.poster || e.backdrop}")` },
                className: `absolute inset-[-15%] bg-cover bg-center blur-[90px] saturate-[1.8] brightness-50 scale-110 opacity-50`,
              }),
              (0, T.jsx)(`div`, {
                className: `absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_0%,transparent_0%,rgba(8,8,11,0.55)_60%,var(--color-canvas)_100%)]`,
              }),
            ],
          }),
        (0, T.jsxs)(`section`, {
          className: `relative isolate -mt-[var(--nav-h)] min-h-[clamp(520px,82svh,860px)] flex flex-col justify-end overflow-hidden`,
          children: [
            (0, T.jsxs)(`div`, {
              className: `absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,#000_55%,transparent_100%)]`,
              children: [
                (e.backdrop || e.poster) &&
                  (0, T.jsxs)(`picture`, {
                    children: [
                      e.poster &&
                        (0, T.jsx)(`source`, {
                          media: `(max-width: 639px)`,
                          srcSet: e.poster,
                        }),
                      (0, T.jsx)(`img`, {
                        src: e.backdrop || e.poster,
                        alt: ``,
                        "aria-hidden": `true`,
                        fetchPriority: `high`,
                        className: `w-full h-full object-cover object-[center_20%] animate-[fx-kenburns_14s_ease-out_both]`,
                      }),
                    ],
                  }),
                k &&
                  V &&
                  (0, T.jsx)(v, {
                    videoKey: V,
                    play: !c,
                    muted: j,
                    delay: 3e3,
                    onVisibleChange: P,
                  }),
                (0, T.jsx)(`div`, {
                  className: `absolute inset-0 bg-[linear-gradient(to_bottom,rgba(8,8,11,0.6)_0%,transparent_22%),linear-gradient(to_top,rgba(8,8,11,0.8)_0%,rgba(8,8,11,0.55)_35%,rgba(8,8,11,0.1)_72%),linear-gradient(to_right,rgba(8,8,11,0.85)_0%,rgba(8,8,11,0.35)_45%,transparent_72%)]`,
                }),
              ],
            }),
            (0, T.jsxs)(`div`, {
              className: `fx-wrap pt-[calc(var(--nav-h)+3rem)] pb-8 sm:pb-12 flex items-end justify-between gap-10`,
              children: [
                (0, T.jsxs)(`div`, {
                  className: `min-w-0 max-w-[min(720px,100%)] flex flex-col gap-4 sm:gap-5 animate-[fx-rise_.7s_var(--ease-glass)_both]`,
                  children: [
                    (0, T.jsxs)(`div`, {
                      className: `flex flex-wrap items-center gap-2.5`,
                      children: [
                        (0, T.jsx)(`span`, {
                          className: `glass-chip px-3 py-1.5 rounded-full text-[11px] font-extrabold uppercase tracking-[0.14em] text-fg`,
                          children: U,
                        }),
                        e.status &&
                          (0, T.jsx)(`span`, {
                            className: `text-xs font-bold text-muted`,
                            children: e.status
                              .replace(/_/g, ` `)
                              .toLowerCase()
                              .replace(/^\w/, (e) => e.toUpperCase()),
                          }),
                      ],
                    }),
                    (0, T.jsxs)(`div`, {
                      className: `space-y-2`,
                      children: [
                        (0, T.jsxs)(`h1`, {
                          className: `relative`,
                          children: [
                            e.logo &&
                              (0, T.jsx)(`img`, {
                                src: e.logo,
                                alt: ``,
                                "aria-hidden": !0,
                                decoding: `async`,
                                onLoad: () => I(!0),
                                className: `block w-auto h-auto max-h-[clamp(80px,12vw,180px)] max-w-[min(560px,90%)] object-contain object-left drop-shadow-[0_4px_30px_rgba(0,0,0,0.55)] ${F ? `animate-[fx-fade_.5s_ease-out_both]` : `absolute opacity-0 pointer-events-none`}`,
                              }),
                            (0, T.jsx)(`span`, {
                              className:
                                e.logo && F
                                  ? `sr-only`
                                  : `block font-display font-extrabold text-[clamp(40px,6vw,88px)] leading-[0.92] tracking-[-0.028em] [font-stretch:86%] text-fg [text-wrap:balance] drop-shadow-[0_2px_24px_rgba(0,0,0,0.35)]`,
                              children: e.title,
                            }),
                          ],
                        }),
                        e.originalTitle &&
                          e.originalTitle !== e.title &&
                          (0, T.jsxs)(`p`, {
                            className: `text-sm text-muted`,
                            children: [
                              `Original: `,
                              (0, T.jsx)(`span`, {
                                className: `text-zinc-200`,
                                children: e.originalTitle,
                              }),
                            ],
                          }),
                        e.tagline &&
                          (0, T.jsx)(`p`, {
                            className: `text-base sm:text-lg italic text-zinc-200/80`,
                            children: e.tagline,
                          }),
                      ],
                    }),
                    (0, T.jsxs)(`div`, {
                      className: `flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-sm font-semibold text-zinc-200/90`,
                      children: [
                        e.rating &&
                          (0, T.jsxs)(`span`, {
                            className: `inline-flex items-center gap-1 text-star font-bold`,
                            children: [
                              `★ `,
                              (0, T.jsx)(`span`, { children: e.rating }),
                            ],
                          }),
                        W.map((t, n) =>
                          (0, T.jsxs)(
                            `span`,
                            {
                              className: `inline-flex items-center gap-2.5`,
                              children: [
                                (n > 0 || e.rating) &&
                                  (0, T.jsx)(`span`, {
                                    className: `w-1 h-1 rounded-full bg-white/40`,
                                  }),
                                t,
                              ],
                            },
                            t,
                          ),
                        ),
                      ],
                    }),
                    e.genres.length > 0 &&
                      (0, T.jsxs)(`div`, {
                        className: `flex flex-wrap items-center gap-1.5`,
                        children: [
                          e.genres
                            .slice(0, 5)
                            .map((e) =>
                              (0, T.jsx)(
                                `span`,
                                {
                                  className: `glass-chip px-3 h-7 inline-flex items-center rounded-full text-xs font-semibold text-zinc-200`,
                                  children: e,
                                },
                                e,
                              ),
                            ),
                          e.studios &&
                            e.studios.length > 0 &&
                            (0, T.jsxs)(`span`, {
                              className: `text-xs text-muted ml-1`,
                              children: [`by `, e.studios.join(`, `)],
                            }),
                        ],
                      }),
                    e.overview &&
                      (0, T.jsxs)(`div`, {
                        className: `flex flex-col items-start gap-1`,
                        children: [
                          (0, T.jsx)(`p`, {
                            ref: L,
                            className: `text-[15px] sm:text-base leading-relaxed text-zinc-200/85 max-w-[64ch] ${y ? `` : `max-sm:line-clamp-4 sm:line-clamp-5`}`,
                            children: e.overview,
                          }),
                          (x || y) &&
                            (0, T.jsx)(`button`, {
                              type: `button`,
                              onClick: () => b((e) => !e),
                              className: `text-sm font-bold text-fg hover:underline underline-offset-4 cursor-pointer`,
                              children: y ? `Show less` : `Read more`,
                            }),
                        ],
                      }),
                    (0, T.jsxs)(`div`, {
                      className: `flex flex-wrap items-center gap-2.5 sm:gap-3 pt-1`,
                      children: [
                        (0, T.jsx)(`div`, {
                          className: `relative inline-flex flex-col gap-2`,
                          children: R
                            ? (0, T.jsxs)(f, {
                                to: t,
                                "data-testid": `detail-play-btn`,
                                className: `btn-primary inline-flex items-center justify-center gap-2.5 h-12 sm:h-[52px] px-6 sm:px-7 rounded-full text-[15px] font-bold shadow-[0_10px_30px_-12px_rgba(0,0,0,0.6)] transition-[transform,background-color] duration-200 hover:-translate-y-px active:scale-[0.97]`,
                                children: [
                                  (0, T.jsx)(i, {
                                    className: `w-5 h-5 fill-current`,
                                  }),
                                  (0, T.jsx)(`span`, { children: n }),
                                ],
                              })
                            : (0, T.jsxs)(`div`, {
                                className: `relative inline-flex group/btn`,
                                children: [
                                  (0, T.jsxs)(`button`, {
                                    type: `button`,
                                    "data-testid": `detail-play-btn`,
                                    "aria-disabled": `true`,
                                    tabIndex: 0,
                                    "aria-describedby": `unreleased-play-tooltip`,
                                    title: `Not released yet`,
                                    onMouseEnter: () => p(!0),
                                    onMouseLeave: () => p(!1),
                                    onPointerEnter: () => p(!0),
                                    onPointerLeave: () => p(!1),
                                    onFocus: () => p(!0),
                                    onBlur: () => p(!1),
                                    onClick: (e) => {
                                      (e.preventDefault(),
                                        e.stopPropagation(),
                                        p((e) => !e));
                                    },
                                    onKeyDown: (e) => {
                                      (e.key === `Enter` || e.key === ` `) &&
                                        (e.preventDefault(),
                                        e.stopPropagation(),
                                        p((e) => !e));
                                    },
                                    className: `inline-flex items-center justify-center gap-2.5 h-12 sm:h-[52px] px-6 sm:px-7 rounded-full bg-white/10 border border-white/10 text-muted text-[15px] font-bold cursor-not-allowed select-none`,
                                    children: [
                                      (0, T.jsx)(i, {
                                        className: `w-5 h-5 fill-current`,
                                      }),
                                      (0, T.jsx)(`span`, { children: n }),
                                    ],
                                  }),
                                  (0, T.jsx)(`div`, {
                                    id: `unreleased-play-tooltip`,
                                    role: `tooltip`,
                                    "data-testid": `unreleased-tooltip`,
                                    className: `glass-strong absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1.5 rounded-xl text-xs font-bold text-fg whitespace-nowrap z-30 pointer-events-none transition-all duration-150 group-hover/btn:opacity-100 group-hover/btn:visible group-focus-within/btn:opacity-100 group-focus-within/btn:visible ${d ? `opacity-100 visible` : `opacity-0 invisible`}`,
                                    children: (0, T.jsx)(`span`, {
                                      children: `Not released yet`,
                                    }),
                                  }),
                                ],
                              }),
                        }),
                        o &&
                          (0, T.jsxs)(`button`, {
                            type: `button`,
                            "data-testid": `detail-watchlist-btn`,
                            onClick: o,
                            className: `${G} ${a ? `text-accent!` : ``}`,
                            "aria-label": a
                              ? `Remove ${e.title} from My List`
                              : `Add ${e.title} to My List`,
                            children: [
                              a
                                ? (0, T.jsx)(u, { className: `w-5 h-5` })
                                : (0, T.jsx)(S, { className: `w-5 h-5` }),
                              (0, T.jsx)(`span`, {
                                children: a ? `In My List` : `My List`,
                              }),
                            ],
                          }),
                        z &&
                          (0, T.jsxs)(`button`, {
                            type: `button`,
                            onClick: () => l(!0),
                            className: G,
                            children: [
                              (0, T.jsx)(C, { className: `w-5 h-5` }),
                              (0, T.jsx)(`span`, { children: `Trailer` }),
                            ],
                          }),
                        (0, T.jsx)(m, {
                          title: e.title,
                          description: e.overview,
                          poster: e.poster || e.backdrop,
                          mediaType: e.type,
                          variant: `hero`,
                          iconOnly: !0,
                          "data-testid": `detail-share-btn`,
                        }),
                        N &&
                          (0, T.jsx)(g, {
                            muted: j,
                            onToggle: () => M((e) => !e),
                          }),
                      ],
                    }),
                    r &&
                      R &&
                      (0, T.jsxs)(`div`, {
                        className: `flex items-center gap-3 max-w-sm`,
                        children: [
                          typeof s == `number` &&
                            (0, T.jsx)(`span`, {
                              className: `relative flex-1 h-1 rounded-full bg-white/20 overflow-hidden`,
                              children: (0, T.jsx)(`span`, {
                                className: `absolute inset-y-0 left-0 bg-accent rounded-full`,
                                style: {
                                  width: `${Math.min(100, Math.max(0, s))}%`,
                                },
                              }),
                            }),
                          (0, T.jsx)(`span`, {
                            "data-testid": `detail-resume-subtitle`,
                            className: `text-xs font-semibold text-muted whitespace-nowrap`,
                            children: r,
                          }),
                        ],
                      }),
                  ],
                }),
                e.poster &&
                  (0, T.jsx)(`div`, {
                    className: `hidden lg:block shrink-0 w-[clamp(200px,17vw,280px)] aspect-[2/3] rounded-[22px] overflow-hidden border border-white/15 shadow-[0_40px_90px_-30px_rgba(0,0,0,0.9)] rotate-[1.5deg] animate-[fx-rise_.8s_var(--ease-glass)_both]`,
                    children: (0, T.jsx)(`img`, {
                      src: e.poster,
                      alt: `${e.title} poster`,
                      decoding: `async`,
                      className: `w-full h-full object-cover`,
                    }),
                  }),
              ],
            }),
          ],
        }),
        z &&
          (0, T.jsx)(E, {
            video: z,
            isOpen: c,
            onClose: () => l(!1),
            title: e.title,
          }),
      ],
    });
  },
  k = ({ member: e }) => {
    let [t, n] = (0, w.useState)(!1),
      [r, i] = (0, w.useState)(!1);
    return (0, T.jsxs)(`div`, {
      className: `flex-shrink-0 w-[92px] sm:w-[112px] text-center group`,
      children: [
        (0, T.jsx)(`div`, {
          className: `relative aspect-square w-full rounded-full overflow-hidden bg-surface border border-white/10 shadow-[0_10px_30px_-18px_rgba(0,0,0,0.8)] mb-2.5`,
          children:
            e.profile && !r
              ? (0, T.jsxs)(T.Fragment, {
                  children: [
                    (0, T.jsx)(`img`, {
                      src: e.profile,
                      alt: e.name,
                      loading: `lazy`,
                      onLoad: () => n(!0),
                      onError: () => i(!0),
                      className: `w-full h-full object-cover object-top transition-[opacity,transform] duration-500 group-hover:scale-105 ${t ? `opacity-100` : `opacity-0`}`,
                    }),
                    !t &&
                      (0, T.jsx)(`div`, {
                        className: `absolute inset-0 fx-skeleton`,
                      }),
                  ],
                })
              : (0, T.jsx)(`div`, {
                  className: `w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-white/[0.08] to-transparent text-faint`,
                  children: (0, T.jsx)(o, {
                    className: `w-7 h-7 sm:w-8 sm:h-8`,
                  }),
                }),
        }),
        (0, T.jsx)(`h5`, {
          className: `text-[13px] font-bold text-zinc-100 leading-snug line-clamp-2`,
          children: e.name,
        }),
        e.character &&
          (0, T.jsx)(`p`, {
            className: `mt-0.5 text-xs text-muted leading-snug line-clamp-2`,
            children: e.character,
          }),
      ],
    });
  },
  A = ({ cast: e, title: t = `Cast & Characters` }) => {
    let n = y();
    if (!e || e.length === 0) return null;
    let r = e.slice(0, 20);
    return (0, T.jsx)(`section`, {
      className: `text-left`,
      "aria-label": t,
      children: (0, T.jsx)(`div`, {
        ref: n,
        className: `fx-bleed flex items-start gap-4 sm:gap-6 overflow-x-auto pb-2 scrollbar-none snap-x focus:outline-none`,
        children: r.map((e, t) =>
          (0, T.jsx)(
            `div`,
            { className: `snap-start`, children: (0, T.jsx)(k, { member: e }) },
            `${e.id}-${t}`,
          ),
        ),
      }),
    });
  },
  j = ({ items: e, title: t = `More Like This`, hideHeader: n = !1 }) => {
    let r = y();
    if (!e || e.length === 0) return null;
    let i = e.filter((e) => !!(e.id && e.title && !p(e.id))).slice(0, 20);
    return i.length === 0
      ? null
      : (0, T.jsxs)(`section`, {
          className: `flex flex-col gap-4 text-left`,
          "aria-label": t,
          children: [
            !n && (0, T.jsx)(x, { title: t, count: i.length }),
            (0, T.jsx)(`div`, {
              ref: r,
              className: `fx-bleed flex items-start gap-3 sm:gap-4 overflow-x-auto pt-1 pb-3 scrollbar-none snap-x focus:outline-none`,
              children: i.map((e) =>
                (0, T.jsx)(
                  `div`,
                  {
                    className: `snap-start flex-shrink-0`,
                    children: (0, T.jsx)(b, {
                      id: e.id,
                      title: e.title,
                      type: e.type,
                      year: e.year,
                      poster: e.poster,
                      rating: e.rating,
                      genres: e.genres,
                      anilistId: e.anilistId,
                      episodeCount: e.episodeCount,
                    }),
                  },
                  e.id,
                ),
              ),
            }),
          ],
        });
  },
  M = () =>
    (0, T.jsxs)(`div`, {
      "aria-busy": `true`,
      className: `w-full flex flex-col select-none`,
      children: [
        (0, T.jsxs)(`section`, {
          className: `relative -mt-[var(--nav-h)] min-h-[clamp(520px,82svh,860px)] flex flex-col justify-end overflow-hidden`,
          children: [
            (0, T.jsx)(`div`, {
              className: `absolute inset-0 fx-skeleton opacity-60 [mask-image:linear-gradient(to_bottom,#000_55%,transparent)]`,
            }),
            (0, T.jsxs)(`div`, {
              className: `fx-wrap relative pt-[calc(var(--nav-h)+3rem)] pb-8 sm:pb-12 flex flex-col gap-4`,
              children: [
                (0, T.jsx)(`div`, {
                  className: `h-7 w-24 rounded-full fx-skeleton`,
                }),
                (0, T.jsx)(`div`, {
                  className: `h-12 sm:h-20 w-[min(560px,85%)] rounded-2xl fx-skeleton`,
                }),
                (0, T.jsx)(`div`, {
                  className: `h-4 w-60 rounded-full fx-skeleton`,
                }),
                (0, T.jsxs)(`div`, {
                  className: `flex gap-1.5`,
                  children: [
                    (0, T.jsx)(`div`, {
                      className: `h-7 w-20 rounded-full fx-skeleton`,
                    }),
                    (0, T.jsx)(`div`, {
                      className: `h-7 w-24 rounded-full fx-skeleton`,
                    }),
                    (0, T.jsx)(`div`, {
                      className: `h-7 w-16 rounded-full fx-skeleton`,
                    }),
                  ],
                }),
                (0, T.jsx)(`div`, {
                  className: `h-16 w-[min(620px,95%)] rounded-xl fx-skeleton`,
                }),
                (0, T.jsxs)(`div`, {
                  className: `flex gap-3 pt-1`,
                  children: [
                    (0, T.jsx)(`div`, {
                      className: `h-12 w-40 rounded-full fx-skeleton`,
                    }),
                    (0, T.jsx)(`div`, {
                      className: `h-12 w-28 rounded-full fx-skeleton`,
                    }),
                    (0, T.jsx)(`div`, {
                      className: `h-12 w-12 rounded-full fx-skeleton`,
                    }),
                  ],
                }),
              ],
            }),
          ],
        }),
        (0, T.jsxs)(`div`, {
          className: `fx-wrap py-6 sm:py-8 space-y-6`,
          children: [
            (0, T.jsxs)(`div`, {
              className: `flex gap-6 border-b border-white/[0.08] pb-3`,
              children: [
                (0, T.jsx)(`div`, {
                  className: `h-5 w-20 rounded-full fx-skeleton`,
                }),
                (0, T.jsx)(`div`, {
                  className: `h-5 w-28 rounded-full fx-skeleton`,
                }),
                (0, T.jsx)(`div`, {
                  className: `h-5 w-14 rounded-full fx-skeleton`,
                }),
              ],
            }),
            (0, T.jsx)(`div`, {
              className: `flex gap-3 sm:gap-4 overflow-hidden`,
              children: [1, 2, 3, 4, 5, 6].map((e) =>
                (0, T.jsxs)(
                  `div`,
                  {
                    className: `w-[136px] sm:w-[160px] md:w-[178px] flex-shrink-0 space-y-2`,
                    children: [
                      (0, T.jsx)(`div`, {
                        className: `aspect-[2/3] w-full rounded-[14px] fx-skeleton`,
                      }),
                      (0, T.jsx)(`div`, {
                        className: `h-3.5 w-3/4 rounded-full fx-skeleton`,
                      }),
                    ],
                  },
                  e,
                ),
              ),
            }),
          ],
        }),
      ],
    }),
  N = ({
    title: e = `Title Unavailable`,
    message:
      t = `We could not locate this title in our catalog. It may have been removed or is temporarily unavailable.`,
    onRetry: n,
  }) =>
    (0, T.jsx)(`div`, {
      className: `min-h-[60vh] w-full flex items-center justify-center px-4 py-12`,
      children: (0, T.jsxs)(`div`, {
        className: `glass max-w-md w-full rounded-3xl p-6 sm:p-8 text-center space-y-5`,
        children: [
          (0, T.jsx)(`div`, {
            className: `w-12 h-12 rounded-2xl bg-white/[0.08] border border-white/10 text-fg flex items-center justify-center mx-auto`,
            children: (0, T.jsx)(c, { className: `w-6 h-6` }),
          }),
          (0, T.jsxs)(`div`, {
            className: `space-y-1.5`,
            children: [
              (0, T.jsx)(`h2`, {
                className: `font-display text-xl sm:text-2xl font-bold text-fg tracking-[-0.01em]`,
                children: e,
              }),
              (0, T.jsx)(`p`, {
                className: `text-sm text-muted leading-relaxed`,
                children: t,
              }),
            ],
          }),
          (0, T.jsxs)(`div`, {
            className: `flex flex-col sm:flex-row items-center justify-center gap-2 pt-2`,
            children: [
              n &&
                (0, T.jsxs)(`button`, {
                  type: `button`,
                  onClick: n,
                  className: `btn-primary w-full sm:w-auto inline-flex items-center justify-center gap-1.5 h-11 px-5 rounded-full text-sm font-bold transition-colors cursor-pointer`,
                  children: [
                    (0, T.jsx)(a, { className: `w-3.5 h-3.5` }),
                    (0, T.jsx)(`span`, { children: `Try Again` }),
                  ],
                }),
              (0, T.jsxs)(f, {
                to: `/search`,
                className: `btn-glass w-full sm:w-auto inline-flex items-center justify-center gap-1.5 h-11 px-5 rounded-full text-sm font-bold transition-colors`,
                children: [
                  (0, T.jsx)(d, { className: `w-3.5 h-3.5` }),
                  (0, T.jsx)(`span`, { children: `Search Catalog` }),
                ],
              }),
              (0, T.jsxs)(f, {
                to: `/`,
                className: `btn-glass w-full sm:w-auto inline-flex items-center justify-center gap-1.5 h-11 px-5 rounded-full text-sm font-bold transition-colors`,
                children: [
                  (0, T.jsx)(l, { className: `w-3.5 h-3.5` }),
                  (0, T.jsx)(`span`, { children: `Home` }),
                ],
              }),
            ],
          }),
        ],
      }),
    }),
  P = ({ tabs: e, initial: t }) => {
    let n = e.filter((e) => !!e),
      [r, i] = (0, w.useState)(t && n.some((e) => e.id === t) ? t : n[0]?.id),
      a = (0, w.useRef)(null),
      [o, s] = (0, w.useState)(null);
    if (
      ((0, w.useLayoutEffect)(() => {
        let e = a.current;
        if (!e) return;
        let t = () => {
          let t = e.querySelector(`[data-tab="${r}"]`);
          t && s({ left: t.offsetLeft, width: t.offsetWidth });
        };
        t();
        let n = new ResizeObserver(t);
        return (
          n.observe(e),
          document.fonts?.ready.then(t).catch(() => {}),
          () => n.disconnect()
        );
      }, [r, n.length]),
      n.length === 0)
    )
      return null;
    let c = n.find((e) => e.id === r) ?? n[0];
    return (0, T.jsxs)(`div`, {
      className: `flex flex-col gap-6 sm:gap-8`,
      children: [
        (0, T.jsx)(`div`, {
          className: `relative border-b border-white/[0.08] fx-bleed overflow-x-auto no-scrollbar`,
          children: (0, T.jsxs)(`div`, {
            ref: a,
            role: `tablist`,
            className: `relative flex items-center gap-6 sm:gap-8 w-max`,
            children: [
              n.map((e) => {
                let t = e.id === c.id;
                return (0, T.jsxs)(
                  `button`,
                  {
                    type: `button`,
                    role: `tab`,
                    id: `tab-${e.id}`,
                    "aria-selected": t,
                    "aria-controls": `panel-${e.id}`,
                    "data-tab": e.id,
                    onClick: () => i(e.id),
                    className: `relative h-12 text-[15px] font-bold whitespace-nowrap transition-colors cursor-pointer ${t ? `text-fg` : `text-muted hover:text-fg`}`,
                    children: [
                      e.label,
                      typeof e.count == `number` &&
                        e.count > 0 &&
                        (0, T.jsx)(`span`, {
                          className: `ml-1.5 text-xs font-bold text-faint tabular-nums`,
                          children: e.count,
                        }),
                    ],
                  },
                  e.id,
                );
              }),
              o &&
                (0, T.jsx)(`span`, {
                  "aria-hidden": !0,
                  className: `absolute bottom-0 h-[3px] rounded-full bg-fg transition-[left,width] duration-300 ease-[var(--ease-glass)]`,
                  style: { left: o.left, width: o.width },
                }),
            ],
          }),
        }),
        (0, T.jsx)(
          `div`,
          {
            role: `tabpanel`,
            id: `panel-${c.id}`,
            "aria-labelledby": `tab-${c.id}`,
            className: `animate-[fx-rise_.45s_var(--ease-glass)_both]`,
            children: c.content,
          },
          c.id,
        ),
      ],
    });
  },
  F = ({ detail: e }) => {
    let t =
        e.runtime && e.runtime > 0
          ? `${Math.floor(e.runtime / 60) ? `${Math.floor(e.runtime / 60)}h ` : ``}${e.runtime % 60 ? `${e.runtime % 60}m` : ``}`.trim()
          : null,
      n = [
        [`Released`, e.releaseDate || e.year],
        [`Runtime`, t],
        [
          `Status`,
          e.status
            ?.replace(/_/g, ` `)
            .toLowerCase()
            .replace(/^\w/, (e) => e.toUpperCase()),
        ],
        [
          `Rating`,
          e.rating
            ? `★ ${e.rating}${e.voteCount ? ` · ${e.voteCount.toLocaleString()} votes` : ``}`
            : null,
        ],
        [`Seasons`, e.numberOfSeasons ? String(e.numberOfSeasons) : null],
        [
          `Episodes`,
          e.numberOfEpisodes
            ? String(e.numberOfEpisodes)
            : e.episodes
              ? String(e.episodes)
              : null,
        ],
        [`Format`, e.format],
        [`Genres`, e.genres.length ? e.genres.join(`, `) : null],
        [`Studios`, e.studios?.length ? e.studios.join(`, `) : null],
        [`Director`, e.crew?.filter(c=>c.job===`Director`).map(c=>c.name).join(`, `)],
        [`Writer`, e.crew?.filter(c=>/writer|screenplay/i.test(c.job)).map(c=>c.name).join(`, `)],
        [`Creators`, e.creators?.join(`, `)],
        [`Languages`,e.languages?.join(`, `)],
        [`Countries`,e.countries?.join(`, `)],
        [`Certification`,e.certification],
        [`IMDb ID`,e.imdbId],
        [
          `Original title`,
          e.originalTitle && e.originalTitle !== e.title
            ? e.originalTitle
            : null,
        ],
      ].filter(([, e]) => !!e);
    return (0, T.jsxs)(`div`, {
      className: `grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] gap-8 lg:gap-14`,
      children: [
        e.overview &&
          (0, T.jsxs)(`div`, {
            className: `space-y-3`,
            children: [
              (0, T.jsx)(`h3`, {
                className: `font-display text-xl font-bold tracking-[-0.01em] text-fg`,
                children: `About`,
              }),
              (0, T.jsx)(`p`, {
                className: `text-[15px] leading-relaxed text-zinc-200/85`,
                children: e.overview,
              }),
            ],
          }),
        (0, T.jsx)(`dl`, {
          className: `grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5`,
          children: n.map(([e, t]) =>
            (0, T.jsxs)(
              `div`,
              {
                className: `min-w-0`,
                children: [
                  (0, T.jsx)(`dt`, {
                    className: `text-xs font-bold uppercase tracking-[0.12em] text-faint`,
                    children: e,
                  }),
                  (0, T.jsx)(`dd`, {
                    className: `mt-1 text-[15px] font-semibold text-zinc-100`,
                    children: t,
                  }),
                ],
              },
              e,
            ),
          ),
        }),
      ],
    });
  };
export { j as a, M as i, P as n, A as o, N as r, O as s, F as t };
