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
import { Z as f, et as p, tt as useSearchParams } from "./index-GEh4lD6Z.js";
import { t as releaseState } from "./releaseState-C2N0ZwEQ.js";
import { n as m } from "./ShareButton-8qNml7LE.js";
import { n as h } from "./MediaCard-3tFX-5UT.js";
import { t as g } from "./SeasonSelector-_dr88UKr.js";
import { i as _, t as v } from "./useWatchlist-De-qVLZX.js";
import { a as y, n as b, o as x } from "./watchProgress-DoNZTp1F.js";
var S = e(n(), 1),
  C = t(),
  w = ({ anilistId: e, season: seasonNumber, episodes: list = [] }) => {
    let t = list.length,
      [n, i] = (0, S.useState)(0),
      a = h();
    if (
      ((0, S.useEffect)(() => {
        if (a.current) {
          let e = a.current.querySelector(`[data-active="true"]`);
          e &&
            e.scrollIntoView({
              inline: `nearest`,
              behavior: `smooth`,
              block: `nearest`,
            });
        }
      }, [n, a]),
      !t)
    )
      return (0, C.jsx)(`div`, {
        className: `glass-chip p-5 rounded-2xl text-sm text-muted`,
        children: `No episodes listed for this season yet.`,
      });
    let o = Math.ceil(t / 25),
      s = n * 25 + 1,
      c = Math.min((n + 1) * 25, t),
      l = list.slice(s - 1, c);
    return (0, C.jsxs)(`div`, {
      className: `space-y-4 text-left`,
      children: [
        o > 1 &&
          (0, C.jsx)(`div`, {
            ref: a,
            className: `fx-bleed flex items-center gap-2 overflow-x-auto py-1 scrollbar-none scroll-touch`,
            children: Array.from({ length: o }, (e, r) => {
              let a = r * 25 + 1,
                o = Math.min((r + 1) * 25, t),
                s = r === n;
              return (0, C.jsxs)(
                `button`,
                {
                  type: `button`,
                  "data-active": s ? `true` : `false`,
                  onClick: () => i(r),
                  className: `flex-shrink-0 inline-flex items-center h-10 px-4 rounded-full text-sm font-bold tabular-nums transition-[background-color,color,transform] active:scale-95 cursor-pointer ${s ? `bg-white text-[#0a0a0c]` : `glass-chip text-zinc-200 hover:text-fg hover:bg-white/[0.12]`}`,
                  children: [a, `–`, o],
                },
                r,
              );
            }),
          }),
        (0, C.jsx)(`div`, {
          className: `grid grid-cols-[repeat(auto-fill,minmax(68px,1fr))] sm:grid-cols-[repeat(auto-fill,minmax(84px,1fr))] gap-2`,
          children: l.map((ep) => {
            let t = ep.number,
              n = `/watch/anime/${e}/${seasonNumber}/${t}`,
              aired = releaseState({ mediaType: `tv`, episodeAirDate: ep.airDate }).isReleased;
            if (!aired)
              return (0, C.jsx)(
                `span`,
                {
                  "aria-disabled": `true`,
                  title: `Episode ${t} · Not released yet`,
                  className: `glass-chip flex items-center justify-center h-12 rounded-2xl text-center opacity-40 cursor-not-allowed`,
                  children: (0, C.jsx)(`span`, {
                    className: `text-sm font-bold tabular-nums text-zinc-100`,
                    children: t,
                  }),
                },
                t,
              );
            return (0, C.jsxs)(
              f,
              {
                to: n,
                className: `group glass-chip flex items-center justify-center gap-1.5 h-12 rounded-2xl hover:bg-white hover:text-[#0a0a0c] transition-[background-color,color,transform] cursor-pointer active:scale-95 text-center`,
                title: `Watch Episode ${t}${ep.name ? ` · ${ep.name}` : ``}`,
                children: [
                  (0, C.jsx)(r, {
                    className: `w-3 h-3 fill-current text-muted group-hover:text-[#0a0a0c] transition-colors`,
                  }),
                  (0, C.jsx)(`span`, {
                    className: `text-sm font-bold tabular-nums text-zinc-100 group-hover:text-[#0a0a0c]`,
                    children: t,
                  }),
                ],
              },
              t,
            );
          }),
        }),
      ],
    });
  },
  T = () => {
    let { anilistId: e } = p(),
      [query, setQuery] = useSearchParams(),
      {
        data: n,
        isLoading: r,
        isError: f,
        error: h,
        refetch: T,
      } = m(e, `anime`),
      E = v(`anime`, e),
      D = () => {
        !e ||
          !n ||
          _({
            mediaType: `anime`,
            id: e,
            title: n.title,
            poster: n.poster,
            backdrop: n.backdrop,
            year: n.year,
          });
      };
    if (
      ((0, S.useEffect)(() => {
        n?.title &&
          (document.title = `${n.title} ${n.year ? `(${n.year}) ` : ``}— NetXStream`);
      }, [n?.title, n?.year]),
      (r ||
        (n &&
          !n?.seasons &&
          !n?.episodes &&
          n?.status !== `NOT_YET_RELEASED`)) &&
        !f)
    )
      return (0, C.jsx)(a, {});
    if (f || !n || !e)
      return (0, C.jsx)(c, {
        title: `Anime Not Found`,
        message:
          h instanceof Error
            ? h.message
            : `The requested anime title could not be loaded from AniList.`,
        onRetry: () => T(),
      });
    let seasons = n.seasons || [],
      listed = seasons.filter((t) => t.number > 0),
      firstSeason = (listed.length ? listed : seasons)[0]?.number || 1,
      A = e ? y(`anime`, e) : null,
      j = !!(A && !A.completed && A.timestamp > 15),
      asked = parseInt(query.get(`season`) || ``, 10),
      O = seasons.some((t) => t.number === asked) ? asked : j && seasons.some((t) => t.number === (A.season || 1)) ? A.season || 1 : firstSeason,
      k = (r) => {
        setQuery(
          (t) => {
            let q = new URLSearchParams(t);
            return (q.set(`season`, String(r)), q);
          },
          { replace: !0 },
        );
      },
      activeEpisodes = [...(seasons.find((t) => t.number === O)?.episodes || [])].sort((a, b) => a.number - b.number),
      firstAired = activeEpisodes.find((x) => releaseState({ mediaType: `tv`, episodeAirDate: x.airDate }).isReleased),
      M = j
        ? `/watch/anime/${e}/${A.season || 1}/${A.episode || 1}`
        : firstAired
          ? `/watch/anime/${e}/${O}/${firstAired.number}`
          : `/watch/anime/${e}`,
      N = j ? `Continue S${A.season || 1} · E${A.episode || 1}` : `Watch Anime`,
      P = A ? x(A) : ``,
      F = j
        ? P
          ? `Resume at ${b(A.timestamp)} • ${P}`
          : `Resume at ${b(A.timestamp)}`
        : void 0,
      I = j && A && A.duration > 0 ? (A.timestamp / A.duration) * 100 : void 0,
      L = seasons.length > 0 || n.status === `NOT_YET_RELEASED`;
    return (0, C.jsxs)(`div`, {
      className: `relative isolate w-full flex flex-col pb-16`,
      children: [
        (0, C.jsx)(l, {
          detail: n,
          playUrl: M,
          playLabel: N,
          resumeSubtitle: F,
          progressPercent: I,
          isSaved: E,
          onToggleWatchlist: D,
        }),
        (0, C.jsx)(`div`, {
          className: `fx-wrap pt-2 sm:pt-4`,
          children: (0, C.jsx)(o, {
            tabs: [
              L && {
                id: `episodes`,
                label: `Episodes`,
                content: (0, C.jsxs)(`div`, {
                  className: `flex flex-col gap-5`,
                  children: [
                    n.seasons &&
                      n.seasons.length > 1 &&
                      (0, C.jsx)(g, {
                        seasons: n.seasons,
                        activeSeason: O,
                        onSelectSeason: k,
                      }),
                    seasons.length > 0
                      ? (0, C.jsx)(
                          w,
                          {
                            anilistId: e,
                            season: O,
                            episodes: activeEpisodes,
                          },
                          O,
                        )
                      : n.status === `NOT_YET_RELEASED`
                        ? (0, C.jsxs)(`div`, {
                            className: `glass-chip p-5 rounded-2xl text-sm text-muted`,
                            children: [
                              `This season is scheduled for release (`,
                              n.year || `Upcoming`,
                              `). Episodes will appear once aired.`,
                            ],
                          })
                        : null,
                  ],
                }),
              },
              n.relatedAnime &&
                n.relatedAnime.length > 0 && {
                  id: `related`,
                  label: `Franchise`,
                  content: (0, C.jsx)(i, {
                    items: n.relatedAnime,
                    title: `Franchise & Related Content`,
                    hideHeader: !0,
                  }),
                },
              n.recommendations?.length > 0 && {
                id: `more`,
                label: `More like this`,
                content: (0, C.jsx)(i, {
                  items: n.recommendations,
                  title: `You May Also Like`,
                  hideHeader: !0,
                }),
              },
              n.cast?.length > 0 && {
                id: `cast`,
                label: `Characters`,
                content: (0, C.jsx)(s, {
                  cast: n.cast,
                  title: `Characters & Voice Cast`,
                }),
              },
              {
                id: `details`,
                label: `Details`,
                content: (0, C.jsx)(u, { detail: n }),
              },
            ],
          }),
        }),
      ],
    });
  };
export { T as AnimeDetailPage, T as default };
