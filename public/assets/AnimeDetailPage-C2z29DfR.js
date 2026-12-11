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
import { $ as d, Z as f, et as p } from "./index-GEh4lD6Z.js";
import { n as m } from "./ShareButton-8qNml7LE.js";
import { n as h } from "./MediaCard-3tFX-5UT.js";
import { t as g } from "./SeasonSelector-_dr88UKr.js";
import { i as _, t as v } from "./useWatchlist-De-qVLZX.js";
import { a as y, n as b, o as x } from "./watchProgress-DoNZTp1F.js";
import {animeWatchPath,orderedEpisodes,findEpisode} from './anime-episodes.js';
import {t as releaseState} from './releaseState-C2N0ZwEQ.js';
var S = e(n(), 1),
  C = t(),
  w = ({id,season,episodes=[],upcoming=false}) => {
    let [page,setPage]=S.useState(0), rail=h();
    const pages=Math.ceil(episodes.length/25), active=Math.min(page,Math.max(0,pages-1));
    S.useEffect(()=>setPage(0),[id,season]);
    S.useEffect(()=>rail.current?.querySelector('[data-active="true"]')?.scrollIntoView({inline:'nearest',behavior:'smooth',block:'nearest'}),[active,rail]);
    if(!episodes.length)return C.jsx('p',{className:'glass-chip p-5 rounded-2xl text-sm text-muted',children:upcoming?'Not released yet':'No episodes available.'});
    return C.jsxs('div',{className:'space-y-4 text-left',children:[
      pages>1&&C.jsx('div',{ref:rail,className:'fx-bleed flex items-center gap-2 overflow-x-auto py-1 scrollbar-none scroll-touch',children:Array.from({length:pages},(_,i)=>C.jsx('button',{type:'button','data-active':i===active?'true':'false',onClick:()=>setPage(i),className:`flex-shrink-0 inline-flex items-center h-10 px-4 rounded-full text-sm font-bold tabular-nums transition-[background-color,color,transform] active:scale-95 cursor-pointer ${i===active?'bg-white text-[#0a0a0c]':'glass-chip text-zinc-200 hover:text-fg hover:bg-white/[0.12]'}`,children:`${episodes[i*25].number}–${episodes[Math.min((i+1)*25,episodes.length)-1].number}`},i))}),
      C.jsx('div',{className:'grid grid-cols-[repeat(auto-fill,minmax(68px,1fr))] sm:grid-cols-[repeat(auto-fill,minmax(84px,1fr))] gap-2',children:episodes.slice(active*25,(active+1)*25).map(ep=>{
       const released=!upcoming&&releaseState({mediaType:'tv',episodeAirDate:ep.airDate}).isReleased;
       const props={className:'group glass-chip flex items-center justify-center gap-1.5 h-12 rounded-2xl hover:bg-white hover:text-[#0a0a0c] transition-[background-color,color,transform] cursor-pointer active:scale-95 text-center',title:released?`Watch Episode ${ep.number}`:'Not released yet',children:[released?C.jsx(r,{className:'w-3 h-3 fill-current text-muted group-hover:text-[#0a0a0c] transition-colors'}):null,C.jsx('span',{className:'text-sm font-bold tabular-nums text-zinc-100 group-hover:text-[#0a0a0c]',children:released?ep.number:`${ep.number} · Soon`})]};
       return released?C.jsxs(f,{...props,to:animeWatchPath(id,season,ep.number)},ep.id):C.jsxs('button',{...props,disabled:true},ep.id);
      })})
    ]});
  },
  T = () => {
    let { anilistId: e } = p(),
      t = d(),
      {
        data: n,
        isLoading: r,
        isError: f,
        error: h,
        refetch: T,
      } = m(e, `anime`),
      [selectedSeason,setSeason] = S.useState(null),
      E = v(`anime`, n?.id||e),
      D = () => {
        !e ||
          !n ||
          _({
            mediaType: `anime`,
            id: n.id,
            title: n.title,
            poster: n.poster,
            backdrop: n.backdrop,
            year: n.year,
          });
      };
    S.useEffect(()=>setSeason(null),[e]);
    S.useEffect(()=>{if(n?.id&&n.id!==e)t(`/anime/${n.id}`,{replace:true})},[n?.id,e,t]);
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
            : `The requested anime title could not be loaded from the catalog.`,
        onRetry: () => T(),
      });
    let episodes=orderedEpisodes(n),
      O=selectedSeason??(n.seasons?.find(s=>s.number>0)||n.seasons?.[0])?.number??1,
      k=setSeason,
      A=y('anime',n.id),
      resume=A&&findEpisode(n,A.season??1,A.episode??1),
      j=!!(A&&!A.completed&&A.timestamp>15&&resume&&releaseState({mediaType:'tv',episodeAirDate:resume.airDate}).isReleased),
      first=episodes.find(ep=>ep.season>0&&ep.playable&&releaseState({mediaType:'tv',episodeAirDate:ep.airDate}).isReleased)||episodes.find(ep=>ep.season>0)||episodes[0]||{season:1,number:1},
      M=j?animeWatchPath(n.id,resume.season,resume.number):animeWatchPath(n.id,first.season,first.number),
      N=j?`Continue S${resume.season} · E${resume.number}`:'Watch Anime',
      P=A?x(A):'',
      F=j?(P?`Resume at ${b(A.timestamp)} • ${P}`:`Resume at ${b(A.timestamp)}`):undefined,
      I=j&&A.duration>0?(A.timestamp/A.duration)*100:undefined,
      L=episodes.length>0||n.status==='NOT_YET_RELEASED';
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
                    n.seasons?.length>1&&C.jsx(g,{seasons:n.seasons,activeSeason:O,onSelectSeason:k,includeSpecials:true}),
                    C.jsx(w,{id:n.id,season:O,episodes:episodes.filter(ep=>ep.season===O),upcoming:n.upcoming},`${n.id}-${O}`),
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
