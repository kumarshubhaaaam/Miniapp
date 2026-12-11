import { c as e, n as t, r as n } from "./createLucideIcon-tMDatneP.js";
import { t as r } from "./info-DsrscAja.js";
import { t as i } from "./play-BTaVq8-i.js";
import { Z as a, u as o } from "./index-GEh4lD6Z.js";
import { n as s, t as c } from "./ShareButton-8qNml7LE.js";
import { n as l, r as u, t as d } from "./HeroTrailer-DvCjqfFO.js";
import {prepareImage} from "./readiness.js";
var f = e(n(), 1),
  p = t();
function m(e) {
  let t = e.type === `anime` || !!e.anilistId,
    n = e.type === `tv`,
    r = o(e.id);
  return {
    isAnime: t,
    isTv: n,
    watchUrl: e.anilistId
      ? `/watch/anime/${e.id}/${e.season ?? 1}/${e.episode ?? 1}`
      : t
        ? `/watch/anime/${e.id}/${e.season ?? 1}/${e.episode ?? 1}`
        : n
          ? `/watch/${e.id}/${e.season || 1}/${e.episode || 1}`
          : `/watch/${r}`,
    detailUrl: e.anilistId
      ? `/anime/${e.id}`
      : t
        ? `/anime/${e.id}`
        : n
          ? `/tv/${e.id}`
          : `/movie/${r}`,
  };
}
var h = ({ item: e, onData: t }) => {
    let n = e.type === `anime` || !!e.anilistId,
      { data: r } = s((n && e.anilistId) || e.id, n ? `anime` : e.type);
    return (
      (0, f.useEffect)(() => {
        r && t(e.id, { logo: r.logo, trailer: u(r.videos, r.trailer) });
      }, [r, e.id, t]),
      null
    );
  },
  g = (e) => (e ? `fx-hero-home` : `h-[clamp(440px,64svh,640px)]`),
  _ = `[@media(orientation:landscape)_and_(max-height:520px)]:h-auto [@media(orientation:landscape)_and_(max-height:520px)]:min-h-svh`,
  v = ({ item: e, items: t, isLoading: n = !1, underNav: o = !1, autoplay = true, interval = 8000 }) => {
    let s = t && t.length > 0 ? t : e ? [e] : [],
      u = s.length,
      [v, y] = (0, f.useState)(0),
      [b, x] = (0, f.useState)(!1),
      [S, C] = (0, f.useState)(!1),
      [w, T] = (0, f.useState)(!1),
      [E, D] = (0, f.useState)(!1),
      [O, k] = (0, f.useState)({}),
      [A, j] = (0, f.useState)({}),
      [M, N] = (0, f.useState)(!0),
      [P, F] = (0, f.useState)(!1),
      [heroVisible, setHeroVisible] = (0, f.useState)(!0),
      heroRef = (0, f.useRef)(null);
    (0, f.useEffect)(() => D(!0), []);
    (0, f.useEffect)(() => {
      const el = heroRef.current;
      if (!el || typeof IntersectionObserver === `undefined`) return;
      const observer = new IntersectionObserver(
        (entries) => setHeroVisible(entries[0]?.isIntersecting ?? !0),
        { threshold: 0.1 },
      );
      observer.observe(el);
      return () => observer.disconnect();
    }, [n, u > 0]);
    let I = (0, f.useCallback)(
        (e, t) =>
          k((n) =>
            n[e]?.logo === t.logo && n[e]?.trailer === t.trailer
              ? n
              : { ...n, [e]: t },
          ),
        [],
      ),
      L = (0, f.useRef)(null),
      R = Math.min(v, Math.max(u - 1, 0)),
      sequence=(0,f.useRef)(0),
      z = (0, f.useCallback)(async (e) => {
        if(u<2)return;const ticket=++sequence.current, target=((e%u)+u)%u;
        const item=s[target];await prepareImage(item.backdrop||item.poster);
        if(ticket!==sequence.current)return;F(!1);y(target);
      },[u,s]);
    (0,f.useEffect)(()=>()=>{sequence.current++},[u]);
    (0,f.useEffect)(()=>{if(u>1){const next=s[(R+1)%u];prepareImage(next.backdrop||next.poster)}},[R,u]);
    if (
      ((0, f.useEffect)(() => {
        let e = () => T(document.hidden);
        return (
          e(),document.addEventListener(`visibilitychange`, e),
          () => document.removeEventListener(`visibilitychange`, e)
        );
      }, []),
      n)
    )
      return (0, p.jsxs)(`section`, {
        "aria-busy": `true`,
        className: `relative w-full overflow-hidden select-none ${g(o)} ${_}`,
        children: [
          (0, p.jsx)(`div`, {
            className: `absolute inset-0 fx-skeleton opacity-60 [mask-image:linear-gradient(to_bottom,#000_55%,transparent)]`,
          }),
          (0, p.jsxs)(`div`, {
            className: `fx-wrap relative h-full flex flex-col justify-end gap-4 pb-[clamp(72px,12vh,128px)] ${o ? `fx-hero-content` : `pt-8`}`,
            children: [
              (0, p.jsx)(`div`, {
                className: `h-6 w-32 rounded-full fx-skeleton`,
              }),
              (0, p.jsx)(`div`, {
                className: `h-12 sm:h-20 w-[min(560px,85%)] rounded-2xl fx-skeleton`,
              }),
              (0, p.jsx)(`div`, {
                className: `h-4 w-56 rounded-full fx-skeleton`,
              }),
              (0, p.jsx)(`div`, {
                className: `h-12 w-[min(460px,90%)] rounded-xl fx-skeleton`,
              }),
              (0, p.jsxs)(`div`, {
                className: `flex gap-3 pt-1`,
                children: [
                  (0, p.jsx)(`div`, {
                    className: `h-12 w-36 rounded-full fx-skeleton`,
                  }),
                  (0, p.jsx)(`div`, {
                    className: `h-12 w-28 rounded-full fx-skeleton`,
                  }),
                ],
              }),
            ],
          }),
        ],
      });
    if (!u) return (0,p.jsx)(`section`,{className:`fx-wrap py-20 text-muted`,children:`No featured titles yet`});
    let B = s[R],
      { isAnime: V, isTv: H, watchUrl: U, detailUrl: W } = m(B),
      G = B.backdrop || B.poster,
      K = B.overview || B.synopsis,
      q = V ? `Anime` : H ? `Series` : `Film`,
      J = b || S || w || !heroVisible,
      Y = O[B.id] || {},
      X = !!(Y.logo && A[B.id]),
      Z = u > 1,
      Q = Z ? s[(R + 1) % u] : void 0,
      $ = (0, p.jsx)(
        `span`,
        {
          "aria-hidden": !0,
          onAnimationEnd: () => {if(autoplay&&!J) z(R + 1)},
          style: {
            animationPlayState: J || !autoplay ? `paused` : `running`,
            animationDuration: P ? `40s` : `${Math.max(2000,Number(interval)||8000)}ms`,
          },
          className: `absolute inset-0 origin-left bg-white rounded-full animate-[fx-fill_8s_linear_both]`,
        },
        `fill-${R}`,
      );
    return (0, p.jsxs)(`div`, {
      className: `relative w-full`,
      children: [
        (0, p.jsxs)(`div`, {
          "aria-hidden": !0,
          className: `pointer-events-none absolute inset-x-0 top-0 h-full -z-10 overflow-hidden`,
          children: [
            s.map((e, t) => {
              let n = e.poster || e.backdrop;
              return n
                ? (0, p.jsx)(
                    `div`,
                    {
                      style: { backgroundImage: `url("${n}")` },
                      className: `absolute inset-[-15%] bg-cover bg-center fx-hero-ambient saturate-[1.8] brightness-50 ${t === R ? `opacity-50` : `opacity-0`}`,
                    },
                    `amb-${e.id}`,
                  )
                : null;
            }),
            (0, p.jsx)(`div`, {
              className: `absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_0%,transparent_0%,rgba(8,8,11,0.55)_60%,var(--color-canvas)_100%)]`,
            }),
          ],
        }),
        (0, p.jsxs)(`section`, {
          ref: heroRef,
          "aria-roledescription": Z ? `carousel` : void 0,
          "aria-label": `Featured titles`,
          onKeyDown:event=>{if(event.key===`ArrowRight`||event.key===`ArrowLeft`){event.preventDefault();z(R+(event.key===`ArrowRight`?1:-1))}},
          onMouseEnter: () => x(!0),
          onMouseLeave: () => x(!1),
          onFocus: () => C(!0),
          onBlur: (e) => {
            e.currentTarget.contains(e.relatedTarget) || C(!1);
          },
          onTouchStart: (e) => {
            L.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
          },
          onTouchEnd: (e) => {
            let t = L.current;
            if (((L.current = null), !t || !Z)) return;
            let n = e.changedTouches[0].clientX - t.x,
              r = e.changedTouches[0].clientY - t.y;
            Math.abs(n) > 50 &&
              Math.abs(n) > Math.abs(r) * 1.5 &&
              z(R + (n < 0 ? 1 : -1));
          },
          className: `relative isolate w-full overflow-hidden select-none ${g(o)} ${_}`,
          children: [
            (0, p.jsxs)(`div`, {
              className: `absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,#000_62%,transparent_100%)]`,
              children: [
                s.map((e, t) => {
                  let n = e.backdrop || e.poster,
                    r = t === R;
                  return (0, p.jsx)(
                    `div`,
                    {
                      "aria-hidden": !r,
                      className: `absolute inset-0 overflow-hidden fx-hero-backdrop ${r ? `opacity-100` : `opacity-0`}`,
                      children:
                        n &&
                        (0, p.jsx)(`img`, {
                          src: n,
                          alt: r ? e.title : ``,
                          loading: `eager`,
                          fetchPriority: t === 0 ? `high` : `low`,
                          decoding: `async`,
                          onError:event=>{event.currentTarget.style.visibility="hidden"},onLoad:event=>{event.currentTarget.style.visibility="visible"},
                          className: `w-full h-full object-cover object-[center_22%] ${r ? `animate-[fx-kenburns_10s_ease-out_both]` : ``}`,
                        }),
                    },
                    `bg-${e.id}`,
                  );
                }),
                E &&
                  (0, p.jsx)(
                    d,
                    {
                      videoKey: Y.trailer,
                      play: !w && heroVisible,
                      muted: M,
                      onVisibleChange: F,
                    },
                    `trailer-${B.id}`,
                  ),
                (0, p.jsx)(`div`, {
                  className: `absolute inset-0 bg-[linear-gradient(to_bottom,rgba(8,8,11,0.6)_0%,transparent_24%),linear-gradient(to_top,rgba(8,8,11,0.75)_0%,rgba(8,8,11,0.45)_30%,transparent_62%),linear-gradient(to_right,rgba(8,8,11,0.88)_0%,rgba(8,8,11,0.45)_40%,transparent_70%)]`,
                }),
              ],
            }),
            E && (0, p.jsx)(h, { item: B, onData: I }),
            E && Q && (0, p.jsx)(h, { item: Q, onData: I }),
            (0, p.jsxs)(`div`, {
              className: `fx-wrap relative h-full flex flex-col justify-end pb-10 sm:pb-[clamp(64px,11vh,120px)] ${o ? `fx-hero-content` : `pt-8`}`,
              children: [
                (0, p.jsxs)(
                  `div`,
                  {
                    className: `max-w-[min(620px,100%)] flex flex-col gap-3.5 sm:gap-5 fx-hero-copy`,
                    children: [
                      (0, p.jsxs)(`div`, {
                        className: `flex items-center gap-2.5`,
                        children: [
                          (0, p.jsxs)(`span`, {
                            className: `glass-chip px-3 py-1.5 rounded-full text-[11px] font-extrabold uppercase tracking-[0.14em] text-fg`,
                            children: B.upcoming ? `Upcoming` : [`Featured `, q],
                          }),
                          B.rating &&
                            (0, p.jsxs)(`span`, {
                              className: `text-sm font-bold text-star`,
                              children: [`★ `, B.rating],
                            }),
                        ],
                      }),
                      (0, p.jsxs)(`h1`, {
                        className: `relative fx-hero-title`,
                        children: [
                          Y.logo &&
                            (0, p.jsx)(`img`, {
                              src: Y.logo,
                              alt: ``,
                              "aria-hidden": !0,
                              decoding: `async`,
                              onLoad: () => j((e) => ({ ...e, [B.id]: !0 })),
                              className: `block w-auto h-auto max-h-[clamp(72px,13vw,168px)] max-w-[min(520px,88%)] object-contain object-left drop-shadow-[0_4px_30px_rgba(0,0,0,0.55)] ${X ? `fx-hero-logo` : `fx-hero-logo opacity-0 pointer-events-none`}`,
                            }),
                          (0, p.jsx)(`span`, {
                            className: `fx-hero-title-text block font-display font-extrabold text-[clamp(38px,6.4vw,96px)] leading-[0.92] tracking-[-0.028em] [font-stretch:86%] text-fg [text-wrap:balance] line-clamp-3 drop-shadow-[0_2px_24px_rgba(0,0,0,0.35)] ${X ? `opacity-0` : ``}`,
                            children: B.title,
                          }),
                        ],
                      }),
                      (0, p.jsxs)(`div`, {
                        className: `flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm font-semibold text-zinc-200/90`,
                        children: [
                          B.year && (0, p.jsx)(`span`, { children: B.year }),
                          B.year &&
                            (0, p.jsx)(`span`, {
                              className: `w-1 h-1 rounded-full bg-white/40`,
                            }),
                          (0, p.jsx)(`span`, {
                            children: V ? `Anime` : H ? `TV Series` : `Movie`,
                          }),
                          B.genres &&
                            B.genres.length > 0 &&
                            (0, p.jsxs)(p.Fragment, {
                              children: [
                                (0, p.jsx)(`span`, {
                                  className: `w-1 h-1 rounded-full bg-white/40`,
                                }),
                                (0, p.jsx)(`span`, {
                                  children: B.genres.slice(0, 3).join(` · `),
                                }),
                              ],
                            }),
                        ],
                      }),
                      K &&
                        (0, p.jsx)(`p`, {
                          className: `text-[15px] sm:text-base leading-relaxed text-zinc-200/85 line-clamp-2 sm:line-clamp-3 max-w-[56ch]`,
                          children: K,
                        }),
                      (0, p.jsxs)(`div`, {
                        className: `flex flex-wrap items-center gap-2 sm:gap-3 pt-1`,
                        children: [
                          (0, p.jsxs)(a, {
                            to: B.upcoming || V ? W : U,
                            className: `btn-primary inline-flex items-center gap-2 sm:gap-2.5 h-12 sm:h-[52px] px-5 sm:px-7 rounded-full text-[15px] font-bold shadow-[0_10px_30px_-12px_rgba(0,0,0,0.6)] transition-[transform,background-color] duration-200 hover:-translate-y-px active:scale-[0.97]`,
                            children: [
                              (0, p.jsx)(i, {
                                className: `w-5 h-5 fill-current`,
                              }),
                              (0, p.jsx)(`span`, { children: B.upcoming ? `Upcoming` : `Watch Now` }),
                            ],
                          }),
                          (0, p.jsxs)(a, {
                            to: W,
                            className: `btn-glass inline-flex items-center gap-2 h-12 sm:h-[52px] px-4 sm:px-6 rounded-full text-[15px] font-bold transition-[transform,background-color] duration-200 hover:-translate-y-px active:scale-[0.97]`,
                            children: [
                              (0, p.jsx)(r, { className: `w-5 h-5` }),
                              (0, p.jsx)(`span`, { children: `Details` }),
                            ],
                          }),
                          (0, p.jsx)(c, {
                            title: B.title,
                            url: W,
                            description: K,
                            poster: G,
                            mediaType: B.type,
                            variant: `hero`,
                            iconOnly: !0,
                            "data-testid": `hero-share-btn`,
                          }),
                          P &&
                            (0, p.jsx)(l, {
                              muted: M,
                              onToggle: () => N((e) => !e),
                            }),
                        ],
                      }),
                    ],
                  },
                  `copy-${B.id}`,
                ),
                Z &&
                  (0, p.jsx)(`div`, {
                    className: `min-[1440px]:hidden flex items-center gap-1.5 mt-5 sm:mt-8`,
                    role: `tablist`,
                    "aria-label": `Choose featured title`,
                    children: s.map((e, t) =>
                      (0, p.jsx)(
                        `button`,
                        {
                          type: `button`,
                          role: `tab`,
                          "aria-selected": t === R,
                          "aria-label": `Show ${e.title}`,
                          onClick: () => z(t),
                          className: `py-2 cursor-pointer`,
                          children: (0, p.jsx)(`span`, {
                            className: `relative block h-1 rounded-full overflow-hidden bg-white/25 transition-[width] duration-500 ${t === R ? `w-12` : `w-6 hover:bg-white/45`}`,
                            children: t === R && $,
                          }),
                        },
                        `dot-${e.id}`,
                      ),
                    ),
                  }),
              ],
            }),
            Z &&
              (0, p.jsx)(`div`, {
                className: `hidden min-[1440px]:block absolute inset-x-0 bottom-[clamp(64px,11vh,120px)] pointer-events-none`,
                children: (0, p.jsx)(`div`, {
                  className: `fx-wrap flex justify-end`,
                  children: (0, p.jsx)(`div`, {
                    className: `pointer-events-auto flex items-end gap-2.5`,
                    role: `tablist`,
                    "aria-label": `Choose featured title`,
                    children: s.map((e, t) => {
                      let n = t === R,
                        r = e.backdrop || e.poster;
                      return (0, p.jsxs)(
                        `button`,
                        {
                          type: `button`,
                          role: `tab`,
                          "aria-selected": n,
                          "aria-label": `Show ${e.title}`,
                          onClick: () => z(t),
                          className: `group/thumb relative aspect-video rounded-xl overflow-hidden cursor-pointer border transition-[width,border-color,opacity] duration-500 ease-[var(--ease-glass)] ${n ? `w-40 border-white/60 opacity-100` : `w-[116px] border-white/10 opacity-60 hover:opacity-100`}`,
                          children: [
                            r &&
                              (0, p.jsx)(`img`, {
                                src: r,
                                alt: ``,
                                loading: `lazy`,
                                decoding: `async`,
                                className: `w-full h-full object-cover`,
                              }),
                            (0, p.jsx)(`span`, {
                              className: `absolute inset-0 bg-gradient-to-t from-black/70 to-transparent`,
                            }),
                            (0, p.jsx)(`span`, {
                              className: `absolute left-2 right-2 bottom-1.5 text-[11px] font-bold text-left text-fg truncate`,
                              children: e.title,
                            }),
                            n &&
                              (0, p.jsx)(`span`, {
                                className: `absolute left-0 right-0 bottom-0 h-[3px] bg-white/20 overflow-hidden`,
                                children: $,
                              }),
                          ],
                        },
                        `thumb-${e.id}`,
                      );
                    }),
                  }),
                }),
              }),
          ],
        }),
      ],
    });
  };
export { v as t };
