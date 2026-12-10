import { c as e, n as t, r as n } from "./createLucideIcon-tMDatneP.js";
import {
  a as r,
  i,
  n as a,
  o,
  r as s,
  s as c,
  t as l,
} from "./DetailFacts-BeoMi8L9.js";
import { $ as u, Q as d, d as f, et as p, l as m } from "./index-GEh4lD6Z.js";
import { NotFoundPage as h } from "./NotFoundPage-kZQA_84a.js";
import { n as g } from "./ShareButton-8qNml7LE.js";
import { i as _, t as v } from "./useWatchlist-De-qVLZX.js";
import { n as y, o as b, s as x } from "./watchProgress-DoNZTp1F.js";
import Countdown from "./Countdown.js";
var S = e(n(), 1),
  C = t(),
  w = () => {
    let { id: e, tmdbId: t } = p(),
      n = d(),
      w = u(),
      T = e || t,
      E = T || ``,
      D = m(T);
    (0, S.useEffect)(() => {
      if (E && E.includes(`-`)) {
        let e = m(E);
        e && w(`/movie/${e}${n.search}`, { replace: !0 });
      }
    }, [E, n.search, w]);
    let O = n.pathname,
      k = typeof window < `u` ? window.location.href : ``,
      A = E ? `/movie/${E}` : ``,
      j = f({ ids: [E], paths: [O, k, A] }),
      {
        data: M,
        isLoading: N,
        isError: P,
        error: F,
        refetch: I,
      } = g(D, `movie`, !!D && j === null),
      L = v(`movie`, D),
      R = () => {
        !D ||
          !M ||
          _({
            mediaType: `movie`,
            id: D,
            title: M.title,
            poster: M.poster,
            backdrop: M.backdrop,
            year: M.year,
          });
      };
    if (
      ((0, S.useEffect)(() => {
        M?.title &&
          (document.title = `${M.title} ${M.year ? `(${M.year}) ` : ``}— NetXStream`);
      }, [M?.title, M?.year]),
      j)
    )
      return (0, C.jsx)(h, { reason: j });
    if (N) return (0, C.jsx)(i, {});
    if (P || !M || !E)
      return (0, C.jsx)(s, {
        title: `Movie Not Found`,
        message:
          F instanceof Error
            ? F.message
            : `The requested movie could not be loaded.`,
        onRetry: () => I(),
      });
    let z = D ? x(`movie`, D) : E ? x(`movie`, E) : null,
      B = !!(z && !z.completed && z.timestamp > 15),
      V = `/watch/${D || E}`,
      H = B ? `Continue Watching` : `Watch Movie`,
      U = z ? b(z) : ``,
      W = B
        ? U
          ? `Resume at ${y(z.timestamp)} • ${U}`
          : `Resume at ${y(z.timestamp)}`
        : void 0,
      G = B && z && z.duration > 0 ? (z.timestamp / z.duration) * 100 : void 0;
    return (0, C.jsxs)(`div`, {
      className: `relative isolate w-full flex flex-col pb-16`,
      children: [
        (0, C.jsx)(c, {
          detail: M,
          playUrl: V,
          playLabel: H,
          resumeSubtitle: W,
          progressPercent: G,
          isSaved: L,
          onToggleWatchlist: R,
        }),
        (0, C.jsx)(`div`, {
          className: `fx-wrap pt-2 sm:pt-4`,
          children: (0,C.jsxs)(C.Fragment,{children:[(0,C.jsx)(Countdown,{date:M.releaseDate,enabled:M.countdownEnabled&&M.upcoming}),(0, C.jsx)(a, {
            tabs: [
              M.recommendations?.length > 0 && {
                id: `more`,
                label: `More like this`,
                content: (0, C.jsx)(r, {
                  items: M.recommendations,
                  title: `More Like This`,
                  hideHeader: !0,
                }),
              },
              M.cast?.length > 0 && {
                id: `cast`,
                label: `Cast`,
                content: (0, C.jsx)(o, { cast: M.cast }),
              },
              {
                id: `details`,
                label: `Details`,
                content: (0, C.jsx)(l, { detail: M }),
              },
            ],
          })]}),
        }),
      ],
    });
  };
export { w as MovieDetailPage, w as default };
