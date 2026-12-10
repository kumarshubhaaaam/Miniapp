import { c as e, n as t, r as n } from "./createLucideIcon-tMDatneP.js";
import { n as r, t as i } from "./config-BJvlMDV0.js";
import { G as a, it as o } from "./index-GEh4lD6Z.js";
import { n as s, t as c } from "./MediaCard-3tFX-5UT.js";
import { n as l, t as u } from "./RailParts-Cmv10-9X.js";
import { n as d, r as f } from "./Skeleton-CGkxhlsE.js";
var p = e(n(), 1);
import {discover} from "./catalog.js";
async function m(e,signal){return discover(e,signal)}
async function h(e,signal){return discover({...e,type:"anime"},signal)}
function g(e, t, n, r = !0) {
  let i = [
    `discovery-rail`,
    e,
    t || `all`,
    n?.genre || ``,
    n?.year || n?.seasonYear || ``,
    n?.sort || ``,
    n?.minRating || ``,
    n?.season || ``,
    n?.status || ``,
  ];
  return o({
    queryKey: i,
    queryFn: async ({signal}) =>
      e === `anime`
        ? h({
            category: t,
            genre: n?.genre,
            seasonYear: n?.seasonYear,
            season: n?.season,
            status: n?.status,
            sort: n?.sort,
            perPage: 20,
          },signal)
        : m({
            type: e,
            category: t,
            genre: n?.genre,
            year: n?.year,
            sort: n?.sort,
            minRating: n?.minRating,
            page: 1,
          },signal),
    enabled: r,
    staleTime: 30000,
    gcTime: 18e5,
    retry: 1,
  });
}
function _(e, t, n = !0) {
  let r = t.page || 1,
    i = [
      `discovery-filtered`,
      e,
      t.genre || ``,
      t.year || ``,
      t.sort || ``,
      t.minRating || ``,
      t.season || ``,
      t.seasonYear || ``,
      t.status || ``,
      r,
    ];
  return o({
    queryKey: i,
    queryFn: async ({signal}) =>
      e === `anime`
        ? h({
            genre: t.genre,
            seasonYear: t.seasonYear || t.year,
            season: t.season,
            status: t.status,
            sort: t.sort,
            page: r,
            perPage: 24,
          },signal)
        : m({
            type: e,
            genre: t.genre,
            year: t.year,
            sort: t.sort,
            minRating: t.minRating,
            page: r,
          },signal),
    enabled: n,
    staleTime: 30000,
    retry: 1,
  });
}
var v = t(),
  y = ({
    title: e,
    subtitle: t,
    type: n,
    category: r,
    layout: i = `rail`,
    extraParams: o,
    viewAllLink: m,
    enabled: h = !0,
    className: _ = ``,
    initialData: y,
  }) => {
    let b = (0, p.useRef)(null);
    s(b, { disabled: i !== `rail` });
    let [x, S] = (0, p.useState)(!1),
      [C, w] = (0, p.useState)(!0),
      T = !!(
        y &&
        y.success &&
        Array.isArray(y.results) &&
        y.results.length > 0
      ),
      { data: E, isLoading: D, isError: O, error: k } = g(n, r, o, h && !T),
      A = T ? y : E,
      j = !T && D,
      M = !T && O,
      N = T ? null : k,
      P = A?.results || [],
      F = () => {
        if (b.current) {
          let { scrollLeft: e, scrollWidth: t, clientWidth: n } = b.current,
            r = e > 10,
            i = e < t - n - 10;
          (S((e) => (e === r ? e : r)), w((e) => (e === i ? e : i)));
        }
      };
    (0, p.useEffect)(() => {
      if (i !== `rail`) return;
      F();
      let e = b.current;
      if (e) {
        let t = 0,
          n = () => {
            (t && cancelAnimationFrame(t), (t = requestAnimationFrame(F)));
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
    }, [P, i]);
    let I = (e) => {
      if (b.current) {
        let t = b.current.clientWidth * 0.75;
        b.current.scrollBy({ left: e === `left` ? -t : t, behavior: `smooth` });
      }
    };
    return j
      ? i === `grid`
        ? (0, v.jsx)(d, { count: 12 })
        : (0, v.jsx)(f, {})
      : M
        ? (0, v.jsx)(`div`, {
            className: `w-full py-4 px-4 rounded-2xl glass-chip flex items-center justify-between text-sm text-muted ${_}`,
            children: (0, v.jsxs)(`div`, {
              className: `flex items-center gap-2 text-zinc-400`,
              children: [
                (0, v.jsx)(a, { className: `w-4 h-4 text-zinc-500` }),
                (0, v.jsxs)(`span`, {
                  children: [
                    e,
                    `: Temporarily unable to load streams (`,
                    N instanceof Error ? N.message : `Upstream unavailable`,
                    `)`,
                  ],
                }),
              ],
            }),
          })
        : P.length === 0
          ? null
          : (0, v.jsxs)(`section`, {
              className: `relative flex flex-col gap-4 group/rail rail-containment ${i === `rail` ? `fx-bleed` : `w-full`} ${_}`,
              "data-testid": `discovery-rail`,
              children: [
                (0, v.jsx)(l, {
                  title: e,
                  subtitle: t,
                  count: P.length,
                  action: m ? { to: m } : void 0,
                }),
                i === `grid`
                  ? (0, v.jsx)(`div`, {
                      className: `grid grid-cols-2 min-[420px]:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 min-[1600px]:grid-cols-7 gap-x-3 gap-y-6 sm:gap-x-4 sm:gap-y-8 py-1`,
                      children: P.map((e) =>
                        (0, v.jsx)(
                          c,
                          {
                            id: e.id,
                            type: e.type,
                            title: e.title,
                            poster: e.poster,
                            year: e.year,
                            rating: e.rating, upcoming:e.upcoming,
                            anilistId: e.type === `anime` ? e.id : void 0,
                            className: `w-full`,
                          },
                          `${n}-${e.id}`,
                        ),
                      ),
                    })
                  : (0, v.jsxs)(`div`, {
                      className: `relative`,
                      children: [
                        x &&
                          (0, v.jsx)(u, {
                            dir: `left`,
                            label: `Scroll ${e} left`,
                            onClick: () => I(`left`),
                          }),
                        (0, v.jsx)(`div`, {
                          ref: b,
                          className: `fx-bleed flex items-start gap-3 sm:gap-4 overflow-x-auto no-scrollbar pt-1 pb-3 scroll-touch`,
                          children: P.map((e) =>
                            (0, v.jsx)(
                              c,
                              {
                                id: e.id,
                                type: e.type,
                                title: e.title,
                                poster: e.poster,
                                year: e.year,
                                rating: e.rating, upcoming:e.upcoming,
                                anilistId: e.type === `anime` ? e.id : void 0,
                              },
                              `${n}-${e.id}`,
                            ),
                          ),
                        }),
                        C &&
                          (0, v.jsx)(u, {
                            dir: `right`,
                            label: `Scroll ${e} right`,
                            onClick: () => I(`right`),
                          }),
                      ],
                    }),
              ],
            });
  };
export { _ as n, g as r, y as t };
