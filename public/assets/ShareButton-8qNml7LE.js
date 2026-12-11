import { c as e, n as t, r as n } from "./createLucideIcon-tMDatneP.js";
import { n as r } from "./config-BJvlMDV0.js";
import { n as i, t as a } from "./ShareModal-B2_6Rvxv.js";
import { h as o, it as s, l as c, ot as l } from "./index-GEh4lD6Z.js";
import {details} from "./catalog.js";
import { isTgMini } from "./tg-guard.js";
async function d(id,type,signal){return details(id,type,signal)}
async function f(id,season,signal){const result=await details(id,"tv",signal);return result.seasons.find(s=>s.number===season)?.episodes||[]}
function p(e, t) {
  if (!e) return !1;
  if (t === `tv`) {
    let t = Array.isArray(e.seasons)
      ? e.seasons.filter(
          (e) => e && typeof e.number == `number` && e.number > 0,
        )
      : [];
    return !(
      t.length === 0 ||
      (typeof e.numberOfSeasons == `number` &&
        e.numberOfSeasons > 1 &&
        t.length < e.numberOfSeasons)
    );
  }
  if (t === `anime`) {
    let t = Array.isArray(e.seasons) && e.seasons.length > 0,
      n = typeof e.episodes == `number` && e.episodes > 0;
    return !!(t || n);
  }
  let n = Array.isArray(e.cast) && e.cast.length > 0,
    r = Array.isArray(e.videos) && e.videos.length > 0;
  return !!(n || r);
}
function m(e, t, n = !0) {
  let r = c(e?.trim() || ``),
    i = l();
  return s({
    queryKey: [`media-details`, t, r],
    queryFn: async ({signal}) => {
      if (!r) throw Error(`No title identifier provided`);
      return d(r,t,signal);
    },
    enabled: n && !!r,
    staleTime: 6e5,
    initialData: () => {
      let e = i.getQueryData([`media-details`, t, r]);
      if (p(e, t)) return e;
    },
    initialDataUpdatedAt: 0,
    retry: (e, t) =>
      t?.message?.includes(`404`) ||
      t?.message?.includes(`not found`) ||
      t?.message?.includes(`Not Found`)
        ? !1
        : e < 1,
  });
}
function h(e, t, n = !0) {
  let r = c(e?.trim() || ``);
  return s({
    queryKey: [`tv-season`, r, t],
    queryFn: async ({signal}) => {
      if (!r) throw Error(`No TV series ID provided`);
      return f(r,t,signal);
    },
    enabled: n && !!r && t >= 0,
    staleTime: 6e5,
    retry: 1,
  });
}
var g = e(n(), 1),
  _ = t(),
  v = ({
    title: e,
    url: t,
    description: n,
    poster: r,
    mediaType: o = `movie`,
    variant: s = `secondary`,
    label: c = `Share`,
    className: l = ``,
    iconOnly: u = !1,
    "data-testid": d = `share-btn`,
  }) => {
    let [f, p] = (0, g.useState)(!1);
    if (isTgMini()) return null;
    return (0, _.jsxs)(_.Fragment, {
      children: [
        (0, _.jsxs)(`button`, {
          type: `button`,
          onClick: (e) => {
            (e.preventDefault(), e.stopPropagation(), p(!0));
          },
          "data-testid": d,
          title: c ? `${c} ${e}` : `Share ${e}`,
          "aria-label": c ? `${c} ${e}` : `Share ${e}`,
          className: `${(() => {
            switch (s) {
              case `hero`:
                return `btn-glass inline-flex items-center justify-center gap-2 h-12 sm:h-[52px] rounded-full text-[15px] font-bold transition-[transform,background-color] duration-200 hover:-translate-y-px active:scale-[0.97] cursor-pointer [&>svg]:w-5! [&>svg]:h-5! [&>svg]:text-fg! ${u ? `w-12 sm:w-[52px]` : `px-5 sm:px-6`}`;
              case `glass`:
                return `btn-glass inline-flex items-center justify-center gap-2 h-11 px-5 rounded-full text-sm font-bold transition-colors cursor-pointer active:scale-[0.97] [&>svg]:text-fg!`;
              case `detail`:
                return `inline-flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 hover:text-white text-xs sm:text-sm font-medium transition-all active:scale-[0.98] cursor-pointer self-stretch xs:self-start w-full xs:w-auto`;
              case `header`:
                return `btn-glass inline-flex items-center justify-center gap-2 h-10 min-w-10 px-3 sm:px-4 rounded-full text-sm font-bold transition-colors active:scale-95 cursor-pointer [&>svg]:text-fg!`;
              case `action`:
                return `btn-glass inline-flex items-center gap-2 h-10 px-4 rounded-full text-sm font-bold transition-colors cursor-pointer active:scale-95 [&>svg]:text-fg!`;
              case `primary`:
                return `inline-flex items-center justify-center space-x-2 px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl bg-white hover:bg-zinc-200 text-black text-xs sm:text-sm font-bold transition-all shadow-md active:scale-[0.98] cursor-pointer`;
              case `ghost`:
                return `inline-flex items-center justify-center p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-900 transition-colors cursor-pointer`;
              case `icon`:
                return `inline-flex items-center justify-center p-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 hover:text-white transition-all cursor-pointer active:scale-95`;
              default:
                return `inline-flex items-center justify-center space-x-2 px-3.5 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 hover:text-white text-xs sm:text-sm font-medium transition-all cursor-pointer active:scale-95`;
            }
          })()} ${l}`,
          children: [
            (0, _.jsx)(i, {
              className: `w-3.5 h-3.5 sm:w-4 sm:h-4 text-zinc-400 group-hover:text-white shrink-0`,
            }),
            !u &&
              (0, _.jsx)(`span`, {
                className: s === `header` ? `hidden md:inline` : ``,
                children: c,
              }),
          ],
        }),
        (0, _.jsx)(a, {
          isOpen: f,
          onClose: () => p(!1),
          title: e,
          url: t,
          description: n,
          poster: r,
          mediaType: o,
        }),
      ],
    });
  };
export { m as n, h as r, v as t };
