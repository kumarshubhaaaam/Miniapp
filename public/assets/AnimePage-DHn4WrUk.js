import { isTgMini } from "./tg-guard.js";
import { c as e, n as t, r as n } from "./createLucideIcon-tMDatneP.js";
import { o as r } from "./config-BJvlMDV0.js";
import { t as i } from "./chevron-up-C2Px3Jvi.js";
import { t as a } from "./code-xml-B_rL_cte.js";
import {
  a as o,
  i as s,
  n as c,
  r as l,
  t as u,
} from "./DiscoveryFilterBar-C7uIlPaq.js";
import { t as d } from "./sliders-vertical-DaRX7xq-.js";
import {
  A as f,
  D as p,
  H as m,
  J as h,
  L as g,
  R as _,
  V as v,
  j as y,
  q as b,
  tt as x,
} from "./index-GEh4lD6Z.js";
import { t as S } from "./Hero-Dt41_3PI.js";
import { n as C, r as w, t as T } from "./DiscoveryRail-CG4YpVb2.js";
var E = e(n(), 1),
  D = t(),
  O = ({ onSwitchMode: e }) => {
    let [t, n] = (0, E.useState)(`21`),
      [o, s] = (0, E.useState)(`21`),
      [c, l] = (0, E.useState)(`tv`),
      [u, d] = (0, E.useState)(1),
      [m, x] = (0, E.useState)(1),
      [S, C] = (0, E.useState)(`sub`),
      [w, T] = (0, E.useState)(!1),
      [O, k] = (0, E.useState)(!1),
      A = [
        { title: `One Piece`, id: `21`, type: `tv`, season: 1, episode: 1 },
        { title: `Naruto`, id: `20`, type: `tv`, season: 1, episode: 1 },
        {
          title: `Attack on Titan`,
          id: `16498`,
          type: `tv`,
          season: 1,
          episode: 1,
        },
        {
          title: `Jujutsu Kaisen`,
          id: `113415`,
          type: `tv`,
          season: 1,
          episode: 1,
        },
        { title: `Your Name`, id: `21519`, type: `movie` },
        { title: `Spirited Away`, id: `199`, type: `movie` },
      ];
    (0, E.useEffect)(() => {
      let e = setTimeout(() => {
        s(t);
      }, 400);
      return () => clearTimeout(e);
    }, [t]);
    let j = (e) => {
        (n(e.id),
          s(e.id),
          l(e.type),
          e.season && d(e.season),
          e.episode && x(e.episode));
      },
      M = o.trim() || t.trim() || `21`,
      N = `/embed/anime?id=${M}&type=${c}${c === `tv` ? `&season=${u}&episode=${m}` : ``}&sub_type=${S}`,
      P = `${typeof window < `u` && window.location.origin && window.location.origin !== `null` ? window.location.origin : r}${N}`,
      F = `<iframe src="${`${r}${N}`}" width="100%" height="100%" frameborder="0" allowfullscreen></iframe>`;
    return (0, D.jsx)(`div`, {
      className: `min-h-full text-white/95 flex flex-col font-sans selection:bg-white selection:text-black w-full overflow-x-hidden`,
      children: (0, D.jsxs)(`main`, {
        className: `flex-1 w-full grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start`,
        children: [
          (0, D.jsxs)(`div`, {
            className: `order-1 lg:col-span-5 space-y-4 w-full`,
            children: [
              (0, D.jsxs)(`div`, {
                className: `bg-white/[0.04] border border-white/10 rounded-2xl p-5 shadow-xl space-y-5`,
                children: [
                  (0, D.jsxs)(`div`, {
                    className: `flex items-center justify-between border-b border-white/10 pb-3`,
                    children: [
                      (0, D.jsxs)(`div`, {
                        className: `flex items-center space-x-2`,
                        children: [
                          (0, D.jsx)(f, { className: `w-4 h-4 text-accent` }),
                          (0, D.jsx)(`h2`, {
                            className: `text-xs font-mono font-bold uppercase tracking-wider text-white`,
                            children: `Anime Stream Configurator`,
                          }),
                        ],
                      }),
                      (0, D.jsx)(`span`, {
                        className: `text-[10px] font-mono px-2 py-0.5 rounded bg-accent/15 text-accent border border-accent/30 font-semibold`,
                        children: `ANILIST RESOLVER`,
                      }),
                    ],
                  }),
                  (0, D.jsxs)(`div`, {
                    className: `space-y-2`,
                    children: [
                      (0, D.jsx)(`label`, {
                        className: `text-[11px] font-mono text-white/60 uppercase tracking-wider font-semibold`,
                        children: `Quick Anime Presets`,
                      }),
                      (0, D.jsx)(`div`, {
                        className: `flex flex-wrap gap-1.5`,
                        children: A.map((e) => {
                          let n = t === e.id && c === e.type;
                          return (0, D.jsx)(
                            `button`,
                            {
                              onClick: () => j(e),
                              className: `px-3 py-1.5 text-xs rounded-full transition-all font-sans font-medium ${n ? `bg-accent text-white font-bold shadow-md shadow-black/30` : `bg-white/[0.07] hover:bg-white/[0.12] border border-white/10 text-white/80 hover:text-white`}`,
                              children: e.title,
                            },
                            e.id + e.type,
                          );
                        }),
                      }),
                    ],
                  }),
                  (0, D.jsxs)(`div`, {
                    className: `space-y-1.5`,
                    children: [
                      (0, D.jsx)(`label`, {
                        className: `text-[11px] font-mono text-white/60 uppercase tracking-wider font-semibold`,
                        children: `Media Type`,
                      }),
                      (0, D.jsxs)(`div`, {
                        className: `grid grid-cols-2 gap-1.5 p-1 bg-white/[0.07] border border-white/10 rounded-xl text-xs`,
                        children: [
                          (0, D.jsxs)(`button`, {
                            onClick: () => l(`movie`),
                            className: `flex items-center justify-center space-x-2 py-1.5 rounded-lg font-medium transition-colors ${c === `movie` ? `bg-white text-black font-bold shadow-sm` : `text-white/60 hover:text-white`}`,
                            children: [
                              (0, D.jsx)(g, { className: `w-3.5 h-3.5` }),
                              (0, D.jsx)(`span`, { children: `Anime Movie` }),
                            ],
                          }),
                          (0, D.jsxs)(`button`, {
                            onClick: () => l(`tv`),
                            className: `flex items-center justify-center space-x-2 py-1.5 rounded-lg font-medium transition-colors ${c === `tv` ? `bg-white text-black font-bold shadow-sm` : `text-white/60 hover:text-white`}`,
                            children: [
                              (0, D.jsx)(p, { className: `w-3.5 h-3.5` }),
                              (0, D.jsx)(`span`, { children: `Anime Series` }),
                            ],
                          }),
                        ],
                      }),
                    ],
                  }),
                  (0, D.jsxs)(`div`, {
                    className: `space-y-1.5`,
                    children: [
                      (0, D.jsx)(`label`, {
                        className: `text-[11px] font-mono text-white/60 uppercase tracking-wider font-semibold`,
                        children: `Audio Preference`,
                      }),
                      (0, D.jsxs)(`div`, {
                        className: `grid grid-cols-2 gap-1.5 p-1 bg-white/[0.07] border border-white/10 rounded-xl text-xs`,
                        children: [
                          (0, D.jsx)(`button`, {
                            onClick: () => C(`sub`),
                            className: `flex items-center justify-center space-x-2 py-1.5 rounded-lg font-medium transition-colors ${S === `sub` ? `bg-accent text-white font-bold shadow-sm` : `text-white/60 hover:text-white`}`,
                            children: (0, D.jsx)(`span`, {
                              children: `Subtitled (SUB)`,
                            }),
                          }),
                          (0, D.jsx)(`button`, {
                            onClick: () => C(`dub`),
                            className: `flex items-center justify-center space-x-2 py-1.5 rounded-lg font-medium transition-colors ${S === `dub` ? `bg-accent text-white font-bold shadow-sm` : `text-white/60 hover:text-white`}`,
                            children: (0, D.jsx)(`span`, {
                              children: `Dubbed (DUB)`,
                            }),
                          }),
                        ],
                      }),
                    ],
                  }),
                  (0, D.jsxs)(`div`, {
                    className: `space-y-3.5`,
                    children: [
                      (0, D.jsxs)(`div`, {
                        children: [
                          (0, D.jsxs)(`div`, {
                            className: `flex items-center justify-between mb-1`,
                            children: [
                              (0, D.jsx)(`label`, {
                                className: `text-xs font-mono text-white/80 font-medium`,
                                children: `ANILIST ID`,
                              }),
                              (0, D.jsx)(`span`, {
                                className: `text-[10px] text-white/60 font-mono`,
                                children: `e.g. 21 (One Piece)`,
                              }),
                            ],
                          }),
                          (0, D.jsx)(`input`, {
                            type: `text`,
                            value: t,
                            onChange: (e) => n(e.target.value),
                            className: `w-full bg-white/[0.07] border border-white/10 rounded-xl px-3 py-2 text-sm font-mono text-white focus:outline-none focus:border-accent transition-colors`,
                            placeholder: `e.g. 21`,
                          }),
                        ],
                      }),
                      c === `tv` &&
                        (0, D.jsxs)(`div`, {
                          className: `grid grid-cols-2 gap-3`,
                          children: [
                            (0, D.jsxs)(`div`, {
                              children: [
                                (0, D.jsx)(`label`, {
                                  className: `block text-xs font-mono text-white/80 mb-1`,
                                  children: `Season`,
                                }),
                                (0, D.jsx)(`input`, {
                                  type: `number`,
                                  min: 1,
                                  value: u,
                                  onChange: (e) =>
                                    d(parseInt(e.target.value) || 1),
                                  className: `w-full bg-white/[0.07] border border-white/10 rounded-xl px-3 py-2 text-sm font-mono text-white focus:outline-none focus:border-accent transition-colors`,
                                }),
                              ],
                            }),
                            (0, D.jsxs)(`div`, {
                              children: [
                                (0, D.jsx)(`label`, {
                                  className: `block text-xs font-mono text-white/80 mb-1`,
                                  children: `Episode`,
                                }),
                                (0, D.jsx)(`input`, {
                                  type: `number`,
                                  min: 1,
                                  value: m,
                                  onChange: (e) =>
                                    x(parseInt(e.target.value) || 1),
                                  className: `w-full bg-white/[0.07] border border-white/10 rounded-xl px-3 py-2 text-sm font-mono text-white focus:outline-none focus:border-accent transition-colors`,
                                }),
                              ],
                            }),
                          ],
                        }),
                    ],
                  }),
                ],
              }),
              (0, D.jsxs)(`div`, {
                style: isTgMini() ? { display: `none` } : void 0,
                className: `bg-white/[0.04] border border-white/10 rounded-2xl overflow-hidden shadow-lg transition-all`,
                children: [
                  (0, D.jsxs)(`button`, {
                    onClick: () => k(!O),
                    className: `w-full p-4 flex items-center justify-between text-left text-xs font-mono font-bold uppercase tracking-wider text-white/80 hover:text-white transition-colors`,
                    children: [
                      (0, D.jsxs)(`div`, {
                        className: `flex items-center space-x-2`,
                        children: [
                          (0, D.jsx)(a, { className: `w-4 h-4 text-white/60` }),
                          (0, D.jsx)(`span`, {
                            children: `Advanced: Embed Code & Direct Link`,
                          }),
                        ],
                      }),
                      O
                        ? (0, D.jsx)(i, { className: `w-4 h-4 text-white/60` })
                        : (0, D.jsx)(b, { className: `w-4 h-4 text-white/60` }),
                    ],
                  }),
                  O &&
                    !isTgMini() &&
                    (0, D.jsxs)(`div`, {
                      className: `p-4 border-t border-white/10 space-y-3 bg-white/[0.04]`,
                      children: [
                        (0, D.jsxs)(`div`, {
                          className: `flex items-center justify-between text-xs font-mono`,
                          children: [
                            (0, D.jsx)(`span`, {
                              className: `text-white/60`,
                              children: `HTML IFrame Snippet`,
                            }),
                            (0, D.jsxs)(`button`, {
                              onClick: () => {
                                (navigator.clipboard.writeText(F),
                                  T(!0),
                                  setTimeout(() => T(!1), 2e3));
                              },
                              className: `flex items-center space-x-1 text-xs text-white/80 hover:text-white transition-colors`,
                              children: [
                                w
                                  ? (0, D.jsx)(h, {
                                      className: `w-3.5 h-3.5 text-white`,
                                    })
                                  : (0, D.jsx)(v, { className: `w-3.5 h-3.5` }),
                                (0, D.jsx)(`span`, {
                                  children: w ? `Copied` : `Copy Code`,
                                }),
                              ],
                            }),
                          ],
                        }),
                        (0, D.jsx)(`pre`, {
                          className: `p-3 bg-white/[0.07] border border-white/10 rounded-xl text-[11px] font-mono text-white/90 overflow-x-auto whitespace-pre-wrap break-all select-all`,
                          children: F,
                        }),
                        (0, D.jsxs)(`div`, {
                          className: `flex items-center justify-between text-[11px] font-mono text-white/60 pt-1`,
                          children: [
                            (0, D.jsxs)(`span`, { children: [`Path: `, N] }),
                            (0, D.jsxs)(`a`, {
                              href: P,
                              target: `_blank`,
                              rel: `noreferrer`,
                              className: `flex items-center space-x-1 text-accent hover:text-accent hover:underline font-medium`,
                              children: [
                                (0, D.jsx)(`span`, {
                                  children: `Launch Isolated Embed`,
                                }),
                                (0, D.jsx)(_, { className: `w-3 h-3` }),
                              ],
                            }),
                          ],
                        }),
                      ],
                    }),
                ],
              }),
            ],
          }),
          (0, D.jsxs)(`div`, {
            className: `order-2 lg:col-span-7 space-y-3`,
            children: [
              (0, D.jsxs)(`div`, {
                className: `flex items-center justify-between`,
                children: [
                  (0, D.jsxs)(`div`, {
                    className: `flex items-center space-x-2`,
                    children: [
                      (0, D.jsx)(y, { className: `w-4 h-4 text-accent` }),
                      (0, D.jsx)(`h3`, {
                        className: `text-xs font-mono font-bold uppercase tracking-wider text-white`,
                        children: `Live Anime Preview`,
                      }),
                    ],
                  }),
                  (0, D.jsxs)(`span`, {
                    className: `text-[11px] font-mono text-white/60`,
                    children: [
                      `AniList ID: `,
                      (0, D.jsx)(`span`, {
                        className: `text-white font-semibold`,
                        children: M,
                      }),
                      ` `,
                      c === `tv` && `(S${u}E${m})`,
                    ],
                  }),
                ],
              }),
              (0, D.jsx)(`div`, {
                className: `w-full aspect-video bg-white/[0.04] border border-white/10 rounded-2xl overflow-hidden shadow-2xl relative`,
                children: (0, D.jsx)(`iframe`, {
                  sandbox: `allow-scripts allow-same-origin allow-presentation`,
                  src: P,
                  title: `NetXStream Anime Live Embed Preview`,
                  className: `w-full h-full border-0`,
                  allowFullScreen: !0,
                  allow: `autoplay; encrypted-media; picture-in-picture; fullscreen`,
                }),
              }),
            ],
          }),
        ],
      }),
    });
  },
  k = [
    { id: `Action`, label: `Action` },
    { id: `Adventure`, label: `Adventure` },
    { id: `Comedy`, label: `Comedy` },
    { id: `Drama`, label: `Drama` },
    { id: `Fantasy`, label: `Fantasy` },
    { id: `Horror`, label: `Horror` },
    { id: `Mystery`, label: `Mystery` },
    { id: `Romance`, label: `Romance` },
    { id: `Sci-Fi`, label: `Sci-Fi` },
    { id: `Slice of Life`, label: `Slice of Life` },
    { id: `Sports`, label: `Sports` },
    { id: `Supernatural`, label: `Supernatural` },
    { id: `Thriller`, label: `Thriller` },
  ],
  A = () => {
    let [e, t] = (0, E.useState)(`browse`),
      [n] = x(),
      { data: r, isLoading: i } = w(`anime`, `trending`),
      a = r?.results?.[0],
      f = (r?.results ?? []).filter((e) => e.backdrop).slice(0, 5),
      p = n.get(`genre`) || void 0,
      h = n.get(`year`) ? parseInt(n.get(`year`), 10) : void 0,
      g = n.get(`rating`) ? parseFloat(n.get(`rating`)) : void 0,
      _ = n.get(`sort`) || void 0,
      v = n.get(`season`) || void 0,
      y = n.get(`status`) || void 0,
      b = !!(p || h || g || _ || v || y),
      {
        data: A,
        isLoading: j,
        isError: M,
        error: N,
      } = C(
        `anime`,
        {
          genre: p,
          year: h,
          minRating: g ? g * 10 : void 0,
          sort: _,
          season: v,
          status: y,
        },
        b,
      ),
      P = A?.results || [];
    return (0, D.jsxs)(`div`, {
      className: `relative isolate w-full flex flex-col`,
      children: [
        e === `browse` &&
          !b &&
          (0, D.jsx)(S, { item: a, items: f, isLoading: i, underNav: !0 }),
        (0, D.jsxs)(`div`, {
          className: `fx-wrap pb-16 space-y-10 sm:space-y-14 ${e === `browse` && !b ? `pt-2 sm:pt-4` : `pt-6 sm:pt-10`}`,
          children: [
            (0, D.jsx)(c, {
              title: `Anime`,
              subtitle: `Seasonal hits, all-time classics, and every episode from AniList's catalog.`,
              actions: (0, D.jsxs)(D.Fragment, {
                children: [
                  e === `browse` &&
                    (0, D.jsx)(l, {
                      type: `anime`,
                      placeholder: `Search anime or AniList ID`,
                      className: `w-full sm:w-72`,
                    }),
                  (0, D.jsx)(o, {
                    label: `Anime mode`,
                    value: e,
                    onChange: t,
                    options: [
                      {
                        value: `browse`,
                        label: `Discover`,
                        icon: (0, D.jsx)(m, { className: `w-4 h-4` }),
                      },
                      {
                        value: `configurator`,
                        label: `Embed configurator`,
                        icon: (0, D.jsx)(d, { className: `w-4 h-4` }),
                      },
                    ],
                  }),
                ],
              }),
              children:
                e === `browse` && (0, D.jsx)(u, { type: `anime`, genres: k }),
            }),
            e === `browse`
              ? (0, D.jsx)(D.Fragment, {
                  children: b
                    ? (0, D.jsx)(s, {
                        type: `anime`,
                        items: P,
                        isLoading: j,
                        isError: M,
                        error: N,
                        noun: `Anime`,
                        emptyHint: `Try adjusting your genre, season, or year thresholds.`,
                      })
                    : (0, D.jsxs)(`div`, {
                        className: `flex flex-col gap-10 sm:gap-14`,
                        children: [
                          (0, D.jsx)(T, {
                            title: `Trending Anime`,
                            subtitle: `Most watched Japanese animations and seasonal episodes`,
                            type: `anime`,
                            category: `trending`,
                          }),
                          (0, D.jsx)(T, {
                            title: `Popular Anime`,
                            subtitle: `All-time fan favorites with massive community followings`,
                            type: `anime`,
                            category: `popular`,
                          }),
                          (0, D.jsx)(T, {
                            title: `Currently Airing`,
                            subtitle: `Ongoing broadcast seasons with fresh weekly episodes`,
                            type: `anime`,
                            category: `airing`,
                          }),
                          (0, D.jsx)(T, {
                            title: `Top Rated`,
                            subtitle: `Highest AniList user score masterpieces`,
                            type: `anime`,
                            category: `top_rated`,
                          }),
                          (0, D.jsx)(T, {
                            title: `Action`,
                            subtitle: `Martial arts, shonen battles, and high-energy showdowns`,
                            type: `anime`,
                            extraParams: { genre: `Action` },
                          }),
                          (0, D.jsx)(T, {
                            title: `Adventure`,
                            subtitle: `Expansive world explorations, quests, and journeys`,
                            type: `anime`,
                            extraParams: { genre: `Adventure` },
                          }),
                          (0, D.jsx)(T, {
                            title: `Comedy`,
                            subtitle: `Slapstick humor, parodies, and slice of life laughs`,
                            type: `anime`,
                            extraParams: { genre: `Comedy` },
                          }),
                          (0, D.jsx)(T, {
                            title: `Romance`,
                            subtitle: `Heartwarming relationships, drama, and youth romances`,
                            type: `anime`,
                            extraParams: { genre: `Romance` },
                          }),
                          (0, D.jsx)(T, {
                            title: `Sci-Fi`,
                            subtitle: `Cybernetic futures, mecha suits, and time paradoxes`,
                            type: `anime`,
                            extraParams: { genre: `Sci-Fi` },
                          }),
                          (0, D.jsx)(T, {
                            title: `Fantasy`,
                            subtitle: `Magic academies, isekai realms, and legendary beasts`,
                            type: `anime`,
                            extraParams: { genre: `Fantasy` },
                          }),
                        ],
                      }),
                })
              : (0, D.jsx)(O, {}),
          ],
        }),
      ],
    });
  };
export { A as AnimePage, A as default };
