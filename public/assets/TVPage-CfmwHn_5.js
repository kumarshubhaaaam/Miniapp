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
    { id: `10759`, label: `Action & Adventure` },
    { id: `16`, label: `Animation` },
    { id: `35`, label: `Comedy` },
    { id: `80`, label: `Crime` },
    { id: `99`, label: `Documentary` },
    { id: `18`, label: `Drama` },
    { id: `10751`, label: `Family` },
    { id: `10762`, label: `Kids` },
    { id: `9648`, label: `Mystery` },
    { id: `10763`, label: `News` },
    { id: `10764`, label: `Reality` },
    { id: `10765`, label: `Sci-Fi & Fantasy` },
    { id: `10766`, label: `Soap` },
    { id: `10767`, label: `Talk` },
    { id: `10768`, label: `War & Politics` },
    { id: `37`, label: `Western` },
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
      } = l(`tv`, { genre: m, year: h, minRating: g, sort: _ }, v),
      C = y?.results || [];
    return (0, f.jsxs)(`div`, {
      className: `fx-wrap pt-6 sm:pt-10 pb-16 space-y-10 sm:space-y-14`,
      children: [
        (0, f.jsx)(i, {
          title: `Series`,
          subtitle: `Prestige drama, binge-worthy sci-fi, and critically acclaimed episodic television.`,
          actions: (0, f.jsxs)(f.Fragment, {
            children: [
              (0, f.jsx)(o, {
                type: `tv`,
                placeholder: `Search series`,
                className: `w-full sm:w-72`,
              }),
              !v && (0, f.jsx)(a, { value: t, onChange: n }),
            ],
          }),
          children: (0, f.jsx)(s, { type: `tv`, genres: p }),
        }),
        v
          ? (0, f.jsx)(r, {
              type: `tv`,
              items: C,
              isLoading: b,
              isError: x,
              error: S,
              noun: `Series`,
              emptyHint: `Try adjusting your genre, year, or rating thresholds.`,
            })
          : (0, f.jsxs)(`div`, {
              className: `flex flex-col gap-10 sm:gap-14`,
              children: [
                (0, f.jsx)(u, {
                  title: `Trending Series`,
                  subtitle: `Most watched series across the network today`,
                  type: `tv`,
                  category: `trending`,
                  layout: t === `grid` ? `grid` : `rail`,
                }),
                (0, f.jsx)(u, {
                  title: `Popular Series`,
                  subtitle: `Binge-worthy crowd favorites and cultural phenomena`,
                  type: `tv`,
                  category: `popular`,
                  layout: t === `grid` ? `grid` : `rail`,
                }),
                (0, f.jsx)(u, {
                  title: `On The Air`,
                  subtitle: `Currently airing episodic television seasons`,
                  type: `tv`,
                  category: `on_the_air`,
                  layout: t === `grid` ? `grid` : `rail`,
                }),
                (0, f.jsx)(u, {
                  title: `Top Rated`,
                  subtitle: `Critically celebrated television across all time`,
                  type: `tv`,
                  category: `top_rated`,
                  layout: t === `grid` ? `grid` : `rail`,
                }),
                (0, f.jsx)(u, {
                  title: `Drama`,
                  subtitle: `Intense character arcs, prestige stories, and conflict`,
                  type: `tv`,
                  extraParams: { genre: `18` },
                  layout: t === `grid` ? `grid` : `rail`,
                }),
                (0, f.jsx)(u, {
                  title: `Comedy`,
                  subtitle: `Sitcoms, satirical wit, and laugh-out-loud writing`,
                  type: `tv`,
                  extraParams: { genre: `35` },
                  layout: t === `grid` ? `grid` : `rail`,
                }),
                (0, f.jsx)(u, {
                  title: `Crime`,
                  subtitle: `Police procedurals, syndicates, and detective mysteries`,
                  type: `tv`,
                  extraParams: { genre: `80` },
                  layout: t === `grid` ? `grid` : `rail`,
                }),
                (0, f.jsx)(u, {
                  title: `Sci-Fi`,
                  subtitle: `Dystopian worlds, alien encounters, and future sagas`,
                  type: `tv`,
                  extraParams: { genre: `10765` },
                  layout: t === `grid` ? `grid` : `rail`,
                }),
                (0, f.jsx)(u, {
                  title: `Action & Adventure`,
                  subtitle: `High-stakes thrill rides and expansive quests`,
                  type: `tv`,
                  extraParams: { genre: `10759` },
                  layout: t === `grid` ? `grid` : `rail`,
                }),
                (0, f.jsx)(u, {
                  title: `Mystery`,
                  subtitle: `Unsolved puzzles, cold cases, and twists`,
                  type: `tv`,
                  extraParams: { genre: `9648` },
                  layout: t === `grid` ? `grid` : `rail`,
                }),
              ],
            }),
      ],
    });
  };
export { m as TVPage, m as default };
