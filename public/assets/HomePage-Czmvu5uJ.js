import AdvancedDiscovery from "./AdvancedDiscovery.js";
import { isTgMini } from "./tg-guard.js";
import { c as e, n as t, r as n } from "./createLucideIcon-tMDatneP.js";
import { t as r } from "./code-xml-B_rL_cte.js";
import { n as i } from "./ShareModal-B2_6Rvxv.js";
import { X as a, Z as o, i as s } from "./index-GEh4lD6Z.js";
import { t as c } from "./ShareButton-8qNml7LE.js";
import { n as l, t as u } from "./MediaCard-3tFX-5UT.js";
import { n as d } from "./useWatchlist-De-qVLZX.js";
import { n as f, t as p } from "./RailParts-Cmv10-9X.js";
import { i as m } from "./watchProgress-DoNZTp1F.js";
import { t as h } from "./Hero-Dt41_3PI.js";
import { t as g } from "./DiscoveryRail-CG4YpVb2.js";
import { t as _ } from "./ContinueWatchingCard-Kk1UhO13.js";
var v = e(n(), 1),
  y = t(),
  b = ({ className: e = `` }) => {
    let t = (0, v.useRef)(null);
    l(t);
    let [n, r] = (0, v.useState)([]),
      [i, a] = (0, v.useState)(!1),
      [o, s] = (0, v.useState)(!0),
      c = (0, v.useCallback)(() => {
        r(m());
      }, []);
    (0, v.useEffect)(() => {
      c();
      let e = () => {
        c();
      };
      return (
        window.addEventListener(`framextv:progress_updated`, e),
        window.addEventListener(`storage`, e),
        window.addEventListener(`focus`, e),
        () => {
          (window.removeEventListener(`framextv:progress_updated`, e),
            window.removeEventListener(`storage`, e),
            window.removeEventListener(`focus`, e));
        }
      );
    }, [c]);
    let u = () => {
      if (t.current) {
        let { scrollLeft: e, scrollWidth: n, clientWidth: r } = t.current,
          i = e > 10,
          o = e < n - r - 10;
        (a((e) => (e === i ? e : i)), s((e) => (e === o ? e : o)));
      }
    };
    (0, v.useEffect)(() => {
      u();
      let e = t.current;
      if (e) {
        let t = 0,
          n = () => {
            (t && cancelAnimationFrame(t), (t = requestAnimationFrame(u)));
          };
        return (
          e.addEventListener(`scroll`, n, { passive: !0 }),
          window.addEventListener(`resize`, n),
          () => {
            (t && cancelAnimationFrame(t),
              e.removeEventListener(`scroll`, n),
              window.removeEventListener(`resize`, n));
          }
        );
      }
    }, [n]);
    let d = (e) => {
      if (t.current) {
        let n = t.current.clientWidth * 0.75;
        t.current.scrollBy({ left: e === `left` ? -n : n, behavior: `smooth` });
      }
    };
    return n.length === 0
      ? null
      : (0, y.jsxs)(`section`, {
          "data-testid": `continue-watching-row`,
          className: `relative w-full flex flex-col gap-4 group/rail ${e}`,
          children: [
            (0, y.jsx)(f, {
              title: `Continue Watching`,
              subtitle: `Pick up right where you left off`,
              action: { to: `/history`, label: `History` },
            }),
            (0, y.jsxs)(`div`, {
              className: `relative`,
              children: [
                i &&
                  (0, y.jsx)(p, {
                    dir: `left`,
                    label: `Scroll left`,
                    onClick: () => d(`left`),
                    top: `top-[40%]`,
                  }),
                (0, y.jsx)(`div`, {
                  ref: t,
                  className: `fx-bleed flex items-start gap-3 sm:gap-4 overflow-x-auto no-scrollbar pt-1 pb-3 scroll-touch`,
                  children: n.map((e) =>
                    (0, y.jsx)(
                      _,
                      { item: e, onRemove: c },
                      `${e.mediaType}-${e.id}-${e.season || 1}-${e.episode || 1}`,
                    ),
                  ),
                }),
                o &&
                  (0, y.jsx)(p, {
                    dir: `right`,
                    label: `Scroll right`,
                    onClick: () => d(`right`),
                    top: `top-[40%]`,
                  }),
              ],
            }),
          ],
        });
  },
  x = ({ className: e = `` }) => {
    let { items: t } = d(),
      n = (0, v.useRef)(null);
    l(n);
    let [r, i] = (0, v.useState)(!1),
      [a, o] = (0, v.useState)(!0),
      s = () => {
        if (n.current) {
          let { scrollLeft: e, scrollWidth: t, clientWidth: r } = n.current,
            a = e > 10,
            s = e < t - r - 10;
          (i((e) => (e === a ? e : a)), o((e) => (e === s ? e : s)));
        }
      };
    if (
      ((0, v.useEffect)(() => {
        s();
        let e = n.current;
        if (e) {
          let t = 0,
            n = () => {
              (t && cancelAnimationFrame(t), (t = requestAnimationFrame(s)));
            };
          return (
            e.addEventListener(`scroll`, n, { passive: !0 }),
            window.addEventListener(`resize`, n),
            () => {
              (t && cancelAnimationFrame(t),
                e.removeEventListener(`scroll`, n),
                window.removeEventListener(`resize`, n));
            }
          );
        }
      }, [t]),
      t.length === 0)
    )
      return null;
    let c = (e) => {
      if (n.current) {
        let t = n.current.clientWidth * 0.75;
        n.current.scrollBy({ left: e === `left` ? -t : t, behavior: `smooth` });
      }
    };
    return (0, y.jsxs)(`section`, {
      "data-testid": `home-my-list-row`,
      className: `relative w-full flex flex-col gap-4 group/rail ${e}`,
      children: [
        (0, y.jsx)(f, {
          title: `My List`,
          subtitle: `Titles saved for later`,
          count: t.length,
          action: { to: `/my-list`, testId: `my-list-view-all-link` },
        }),
        (0, y.jsxs)(`div`, {
          className: `relative`,
          children: [
            r &&
              (0, y.jsx)(p, {
                dir: `left`,
                label: `Scroll left`,
                onClick: () => c(`left`),
              }),
            (0, y.jsx)(`div`, {
              ref: n,
              className: `fx-bleed flex items-start gap-3 sm:gap-4 overflow-x-auto no-scrollbar pt-1 pb-3 scroll-touch`,
              children: t.map((e) =>
                (0, y.jsx)(
                  u,
                  {
                    id: e.id,
                    type: e.mediaType,
                    title: e.title,
                    poster: e.poster,
                    year: e.year,
                    anilistId: e.mediaType === `anime` ? e.id : void 0,
                  },
                  `home-list-${e.mediaType}-${e.id}`,
                ),
              ),
            }),
            a &&
              (0, y.jsx)(p, {
                dir: `right`,
                label: `Scroll right`,
                onClick: () => c(`right`),
              }),
          ],
        }),
      ],
    });
  },
  S = () => {
    let {data:e,isLoading:t,isError:failed,refetch}=s(),
      u=e?.hero||[], n=u[0];
    return (0, y.jsxs)(`div`, {
      className: `relative isolate min-h-full flex flex-col font-sans w-full`,
      children: [
        (0, y.jsx)(h, { item: n, items: u, isLoading: t, underNav: !0, autoplay: e?.settings?.hero_autoplay, interval: e?.settings?.hero_interval_ms }),
        (0, y.jsxs)(`div`, {
          className: `fx-wrap relative flex flex-col gap-10 sm:gap-14 pt-2 sm:pt-4 pb-16`,
          children: [
            (0, y.jsx)(b, {}),
            (0, y.jsx)(x, {}),
            t ? (0,y.jsxs)(`div`,{className:`space-y-5`,children:[(0,y.jsx)(`div`,{className:`fx-skeleton h-7 w-48 rounded-xl`}), (0,y.jsx)(`div`,{className:`flex gap-3 overflow-hidden`,children:Array.from({length:7},(_,i)=>(0,y.jsx)(`div`,{className:`fx-skeleton shrink-0 w-[136px] sm:w-[160px] aspect-[2/3] rounded-[14px]`},i))})]}) : failed ? (0,y.jsxs)(`div`,{role:`alert`,className:`glass rounded-2xl p-5`,children:[`Unable to load catalog. `,(0,y.jsx)(`button`,{className:`btn-glass px-4 py-2`,onClick:()=>refetch(),children:`Retry`})]}) : (e?.sections||[]).map(section=>(0,y.jsx)(g,{title:section.title,type:(section.source==='series'||section.source==='india_series')?'tv':section.source==='anime'?'anime':'movie',enabled:false,initialData:section.data,viewAllLink:(section.source==='series'||section.source==='india_series')?'/tv':section.source==='anime'?'/anime':'/movies'},section.id)),
            (0, y.jsx)(AdvancedDiscovery, {}),
            (0, y.jsxs)(`div`, {
              className: `grid md:grid-cols-2 gap-3 sm:gap-4 pt-2`,
              children: [
                (0, y.jsxs)(`div`, {
                  style: isTgMini() ? { display: `none` } : void 0,
                  className: `glass rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5`,
                  children: [
                    (0, y.jsx)(`div`, {
                      className: `w-11 h-11 rounded-2xl bg-white/[0.08] border border-white/10 flex items-center justify-center shrink-0`,
                      children: (0, y.jsx)(i, { className: `w-5 h-5 text-fg` }),
                    }),
                    (0, y.jsxs)(`div`, {
                      className: `flex-1 min-w-0 space-y-1`,
                      children: [
                        (0, y.jsx)(`p`, {
                          className: `font-display text-lg font-bold tracking-[-0.01em] text-fg`,
                          children: `Share NetXStream with Friends`,
                        }),
                        (0, y.jsx)(`p`, {
                          className: `text-sm text-muted leading-relaxed`,
                          children: `Enjoying free HD streaming? Share NetXStream with your friends and community.`,
                        }),
                      ],
                    }),
                    (0, y.jsx)(c, {
                      title: `NetXStream — Free HD Movies, TV Shows & Anime Streaming`,
                      description: `Stream thousands of movies, TV series, and anime in HD with instant playback, no subscriptions, and zero ads.`,
                      mediaType: `site`,
                      variant: `glass`,
                      label: `Share Platform`,
                      className: `shrink-0 self-start sm:self-auto`,
                      "data-testid": `homepage-share-btn`,
                    }),
                  ],
                }),
                (0, y.jsxs)(`div`, {
                  className: `glass rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5`,
                  children: [
                    (0, y.jsx)(`div`, {
                      className: `w-11 h-11 rounded-2xl bg-white/[0.08] border border-white/10 flex items-center justify-center shrink-0`,
                      children: (0, y.jsx)(r, { className: `w-5 h-5 text-fg` }),
                    }),
                    (0, y.jsxs)(`div`, {
                      className: `flex-1 min-w-0 space-y-1`,
                      children: [
                        (0, y.jsx)(`p`, {
                          className: `font-display text-lg font-bold tracking-[-0.01em] text-fg`,
                          children: `Developer API`,
                        }),
                        (0, y.jsx)(`p`, {
                          className: `text-sm text-muted leading-relaxed`,
                          children: `We currently do not offer a public API.`,
                        }),
                      ],
                    }),
                    (0, y.jsx)(`span`, {
                      className: `btn-glass inline-flex items-center gap-1.5 h-11 px-5 rounded-full text-sm font-bold shrink-0 self-start sm:self-auto opacity-60`,
                      children: `Unavailable`,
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
export { S as HomePage, S as default };
