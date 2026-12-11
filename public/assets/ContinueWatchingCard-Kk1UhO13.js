import { c as e, n as t, r as n } from "./createLucideIcon-tMDatneP.js";
import { t as r } from "./play-BTaVq8-i.js";
import { C as i, L as a, Z as o, u as s } from "./index-GEh4lD6Z.js";
import { c, o as l } from "./watchProgress-DoNZTp1F.js";
var u = e(n(), 1),
  d = t(),
  f = ({
    item: e,
    onRemove: t,
    className: n = ``,
    showResumeButton: f = !1,
  }) => {
    let [p, m] = (0, u.useState)(!1),
      [h, g] = (0, u.useState)(!1),
      _ = s(e.id),
      v =
        e.mediaType === `anime`
          ? (e.episodeIdentity===2 ? `/watch/anime/${e.id}/${e.season ?? 1}/${e.episode ?? 1}` : `/watch/anime/${e.id}/${e.episode ?? 1}`)
          : e.mediaType === `tv`
            ? `/watch/${e.id}/${e.season || 1}/${e.episode || 1}`
            : `/watch/${_}`,
      y =
        e.duration > 0
          ? Math.min(
              100,
              Math.max(0, Math.round((e.timestamp / e.duration) * 100)),
            )
          : 0,
      b = l(e),
      x =
        e.mediaType === `tv`
          ? `S${e.season || 1} · E${e.episode || 1}`
          : e.mediaType === `anime`
            ? `S${e.season ?? 1} · E${e.episode ?? 1}`
            : `Movie`;
    return (0, d.jsxs)(`div`, {
      "data-testid": `continue-watching-card`,
      className: `group relative flex flex-col flex-shrink-0 w-[236px] sm:w-[272px] lg:w-[300px] text-left select-none rounded-[14px] ${n}`,
      children: [
        (0, d.jsxs)(o, {
          to: v,
          className: `relative aspect-video w-full rounded-[14px] overflow-hidden bg-surface border border-white/[0.07] block shadow-[0_10px_30px_-18px_rgba(0,0,0,0.8)] transition-[transform,border-color] duration-300 ease-[var(--ease-glass)] [@media(hover:hover)]:group-hover:-translate-y-1 [@media(hover:hover)]:group-hover:border-white/25 focus-visible:ring-2 focus-visible:ring-accent`,
          title: `Resume ${e.title || `video`}`,
          children: [
            e.poster && !p
              ? (0, d.jsxs)(d.Fragment, {
                  children: [
                    (0, d.jsx)(`img`, {
                      src: e.poster,
                      alt: ``,
                      "aria-hidden": !0,
                      loading: `lazy`,
                      decoding: `async`,
                      className: `absolute inset-0 w-full h-full object-cover scale-125 blur-2xl saturate-150 brightness-75`,
                    }),
                    (0, d.jsx)(`img`, {
                      src: e.poster,
                      alt: e.title || `Media poster`,
                      loading: `lazy`,
                      decoding: `async`,
                      onLoad: () => g(!0),
                      onError: () => m(!0),
                      className: `relative h-full aspect-[2/3] object-cover shadow-[8px_0_24px_-8px_rgba(0,0,0,0.6)] transition-opacity duration-500 ${h ? `opacity-100` : `opacity-0`}`,
                    }),
                    !h &&
                      (0, d.jsx)(`div`, {
                        className: `absolute inset-0 fx-skeleton`,
                      }),
                  ],
                })
              : (0, d.jsxs)(`div`, {
                  className: `w-full h-full flex flex-col items-center justify-center gap-1.5 p-3 text-center bg-gradient-to-b from-white/[0.06] to-transparent`,
                  children: [
                    (0, d.jsx)(a, { className: `w-6 h-6 text-faint` }),
                    (0, d.jsx)(`span`, {
                      className: `text-xs font-semibold text-muted line-clamp-1`,
                      children: e.title,
                    }),
                  ],
                }),
            (0, d.jsx)(`div`, {
              className: `absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent pointer-events-none`,
            }),
            (0, d.jsx)(`span`, {
              className: `absolute left-[calc(37.5%+0.625rem)] bottom-3.5 z-10 inline-flex items-center h-6 px-2.5 rounded-full bg-black/45 backdrop-blur-md border border-white/10 text-[11px] font-bold text-fg`,
              children: x,
            }),
            (0, d.jsx)(`div`, {
              className: `absolute inset-y-0 left-[37.5%] right-0 flex items-center justify-center pb-4 pointer-events-none`,
              children: (0, d.jsx)(`span`, {
                className: `w-12 h-12 rounded-full flex items-center justify-center bg-white/15 backdrop-blur-md border border-white/20 text-fg shadow-[0_10px_30px_-8px_rgba(0,0,0,0.7)] transition-[background-color,color,transform] duration-300 [@media(hover:hover)]:group-hover:bg-white [@media(hover:hover)]:group-hover:text-[#0a0a0c] [@media(hover:hover)]:group-hover:scale-105`,
                children: (0, d.jsx)(r, {
                  className: `w-5 h-5 fill-current ml-0.5`,
                }),
              }),
            }),
            (0, d.jsx)(`div`, {
              className: `absolute left-2.5 right-2.5 bottom-1.5 h-[3px] rounded-full bg-white/20 overflow-hidden`,
              children: (0, d.jsx)(`div`, {
                "data-testid": `continue-watching-progress-bar`,
                className: `h-full bg-accent rounded-full transition-[width] duration-300`,
                style: { width: `${y}%` },
              }),
            }),
          ],
        }),
        (0, d.jsx)(`button`, {
          type: `button`,
          onClick: (n) => {
            (n.preventDefault(),
              n.stopPropagation(),
              c(e.mediaType, e.id, e.season, e.episode),
              t && t());
          },
          title: `Remove from Continue Watching`,
          "aria-label": `Remove from Continue Watching`,
          className: `absolute top-2 right-2 z-20 w-8 h-8 flex items-center justify-center rounded-full bg-black/45 backdrop-blur-md border border-white/15 text-fg hover:bg-black/70 opacity-100 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 focus-visible:opacity-100 transition-opacity cursor-pointer`,
          children: (0, d.jsx)(i, { className: `w-4 h-4` }),
        }),
        (0, d.jsxs)(`div`, {
          className: `pt-2.5 px-0.5 min-w-0`,
          children: [
            (0, d.jsx)(o, {
              to: v,
              className: `block text-[13px] sm:text-sm font-bold leading-snug text-zinc-100 truncate group-hover:text-fg transition-colors`,
              title: e.title,
              children: e.title || `Untitled`,
            }),
            b &&
              (0, d.jsx)(`div`, {
                className: `mt-0.5 text-xs font-medium text-muted truncate`,
                children: b,
              }),
            f &&
              (0, d.jsxs)(o, {
                to: v,
                className: `btn-primary mt-2.5 inline-flex items-center gap-1.5 h-9 px-4 rounded-full text-xs font-bold transition-colors active:scale-95`,
                children: [
                  (0, d.jsx)(r, { className: `w-3.5 h-3.5 fill-current` }),
                  (0, d.jsx)(`span`, { children: `Resume` }),
                ],
              }),
          ],
        }),
      ],
    });
  };
export { f as t };
