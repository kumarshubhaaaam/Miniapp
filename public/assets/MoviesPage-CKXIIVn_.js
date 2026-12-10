import { c as e, n as t, r as n } from "./createLucideIcon-tMDatneP.js";
import {
  i as r,
  n as i,
  o as a,
  r as o,
  t as s,
} from "./DiscoveryFilterBar-C7uIlPaq.js";
import { tt as c } from "./index-GEh4lD6Z.js";
import { n as l, t as u } from "./DiscoveryRail-CG4YpVb2.js";
var d = e(n(), 1),
  f = t(),
  p = [
    { id: `28`, label: `Action` },
    { id: `12`, label: `Adventure` },
    { id: `16`, label: `Animation` },
    { id: `35`, label: `Comedy` },
    { id: `80`, label: `Crime` },
    { id: `18`, label: `Drama` },
    { id: `14`, label: `Fantasy` },
    { id: `27`, label: `Horror` },
    { id: `9648`, label: `Mystery` },
    { id: `10749`, label: `Romance` },
    { id: `878`, label: `Sci-Fi` },
    { id: `53`, label: `Thrillers` },
  ],
  m = () => {
    let [e] = c(),
      [t, n] = (0, d.useState)(`rows`),
      m = e.get(`genre`) || void 0,
      h = e.get(`year`) ? Number(e.get(`year`)) : void 0,
      g = e.get(`rating`) ? Number(e.get(`rating`)) : void 0,
      _ = e.get(`sort`) || void 0,
      v = !!(m || h || g || _),
      {
        data: y,
        isLoading: b,
        isError: x,
        error: S,
      } = l(`movie`, { genre: m, year: h, minRating: g, sort: _ }, v),
      C = y?.results || [];
    return (0, f.jsxs)(`div`, {
      className: `fx-wrap pt-6 sm:pt-10 pb-16 space-y-10 sm:space-y-14`,
      children: [
        (0, f.jsx)(i, {
          title: `Movies`,
          subtitle: `Browse trending cinema, award-winning blockbusters, and curated genre collections.`,
          actions: (0, f.jsxs)(f.Fragment, {
            children: [
              (0, f.jsx)(o, {
                type: `movie`,
                placeholder: `Search movies`,
                className: `w-full sm:w-72`,
              }),
              !v && (0, f.jsx)(a, { value: t, onChange: n }),
            ],
          }),
          children: (0, f.jsx)(s, { type: `movie`, genres: p }),
        }),
        v
          ? (0, f.jsx)(r, {
              type: `movie`,
              items: C,
              isLoading: b,
              isError: x,
              error: S,
              noun: `Movies`,
              emptyHint: `Try adjusting your genre, year, or rating thresholds.`,
            })
          : (0, f.jsxs)(`div`, {
              className: `flex flex-col gap-10 sm:gap-14`,
              children: [
                (0, f.jsx)(u, {
                  title: `Trending Movies`,
                  subtitle: `Most watched titles across the network today`,
                  type: `movie`,
                  category: `trending`,
                  layout: t === `grid` ? `grid` : `rail`,
                }),
                (0, f.jsx)(u, {
                  title: `Popular Movies`,
                  subtitle: `Global crowd favorites and blockbuster hits`,
                  type: `movie`,
                  category: `popular`,
                  layout: t === `grid` ? `grid` : `rail`,
                }),
                (0, f.jsx)(u, {
                  title: `In Theaters / Now Playing`,
                  subtitle: `Current theatrical releases and recent premieres`,
                  type: `movie`,
                  category: `now_playing`,
                  layout: t === `grid` ? `grid` : `rail`,
                }),
                (0,f.jsx)(u,{title:`Upcoming Movies`,subtitle:`Scheduled releases`,type:`movie`,category:`upcoming`,layout:t===`grid`?`grid`:`rail`}),
                (0, f.jsx)(u, {
                  title: `Top Rated`,
                  subtitle: `Critically acclaimed cinema masterpieces`,
                  type: `movie`,
                  category: `top_rated`,
                  layout: t === `grid` ? `grid` : `rail`,
                }),
                (0, f.jsx)(u, {
                  title: `Action`,
                  subtitle: `High-octane blockbusters, stunts, and warfare`,
                  type: `movie`,
                  extraParams: { genre: `28` },
                  layout: t === `grid` ? `grid` : `rail`,
                }),
                (0, f.jsx)(u, {
                  title: `Sci-Fi`,
                  subtitle: `Futuristic odysseys and extraterrestrial mysteries`,
                  type: `movie`,
                  extraParams: { genre: `878` },
                  layout: t === `grid` ? `grid` : `rail`,
                }),
                (0, f.jsx)(u, {
                  title: `Comedy`,
                  subtitle: `Witty banter, parodies, and lighthearted cinema`,
                  type: `movie`,
                  extraParams: { genre: `35` },
                  layout: t === `grid` ? `grid` : `rail`,
                }),
                (0, f.jsx)(u, {
                  title: `Horror`,
                  subtitle: `Supernatural chills, slashers, and psychological dread`,
                  type: `movie`,
                  extraParams: { genre: `27` },
                  layout: t === `grid` ? `grid` : `rail`,
                }),
                (0, f.jsx)(u, {
                  title: `Thrillers`,
                  subtitle: `High-tension conspiracies, heists, and suspense`,
                  type: `movie`,
                  extraParams: { genre: `53` },
                  layout: t === `grid` ? `grid` : `rail`,
                }),
                (0, f.jsx)(u, {
                  title: `Adventure`,
                  subtitle: `Epic quests, expeditions, and uncharted journeys`,
                  type: `movie`,
                  extraParams: { genre: `12` },
                  layout: t === `grid` ? `grid` : `rail`,
                }),
              ],
            }),
      ],
    });
  };
export { m as MoviesPage, m as default };
