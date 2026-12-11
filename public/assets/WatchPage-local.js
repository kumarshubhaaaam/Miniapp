import {c as wrap,n as jsx,r as react} from './createLucideIcon-tMDatneP.js';
import {et as params,it as useQuery,Z as Link,$ as useNavigate,tt as useSearchParams} from './index-GEh4lD6Z.js';
import {details,request} from './catalog.js';
import {useFullscreen} from './nx-fullscreen.js';
import {l as saveProgress,s as getProgress} from './watchProgress-DoNZTp1F.js';
import {t as releaseState} from './releaseState-C2N0ZwEQ.js';
import {t as SeasonSelector} from './SeasonSelector-_dr88UKr.js';
import {animeWatchPath,findEpisode,orderedEpisodes,legacyEpisode,bindEmbedProgress} from './anime-episodes.js';
const R=wrap(react(),1),J=jsx(),h=J.jsx,hs=J.jsxs;
function NativePlayer({source,title,episode,season,onFailure}){
 const [state,setState]=R.useState('loading'),[retry,setRetry]=R.useState(0),last=R.useRef(0);
 const box=R.useRef(null),vid=R.useRef(null),fs=useFullscreen(box,vid);
 const persist=(video,completed=false)=>{if(!Number.isFinite(video.duration)||!Number.isFinite(video.currentTime)||video.duration<=0)return;saveProgress({id:title.id,mediaType:title.type,title:title.title,poster:title.poster,backdrop:title.backdrop,year:title.year,season,episode,timestamp:video.currentTime,duration:video.duration,completed})};
 R.useEffect(()=>{setState('loading');const timeout=setTimeout(()=>setState(s=>s==='loading'?'slow':s),15000);return()=>clearTimeout(timeout)},[source.url,retry]);
 return hs(J.Fragment,{children:[hs('div',{ref:box,className:'nx-watch-screen'+fs.className,children:[h('video',{ref:vid,key:retry,src:source.url,poster:title.backdrop||title.poster,controls:true,controlsList:'nodownload noremoteplayback',disablePictureInPicture:false,disableRemotePlayback:true,onContextMenu:e=>e.preventDefault(),playsInline:true,preload:'metadata',className:'nx-watch-media',onLoadedMetadata:e=>{const v=e.currentTarget,p=getProgress(title.type,title.id,season,episode);if(p&&!p.completed&&p.timestamp>15&&p.timestamp<v.duration-10)v.currentTime=p.timestamp},onCanPlay:()=>setState('ready'),onWaiting:()=>setState('loading'),onPlaying:()=>setState('ready'),onError:()=>{setState('error');onFailure?.()},onTimeUpdate:e=>{if(Date.now()-last.current>5000){last.current=Date.now();persist(e.currentTarget)}},onPause:e=>persist(e.currentTarget),onEnded:e=>persist(e.currentTarget,true)}),fs.full?h('button',{className:'btn-glass nx-watch-action nx-fs-exit',onClick:fs.exit,children:'Exit fullscreen'}):null,state==='loading'?h('div',{className:'absolute pointer-events-none nx-player-status',role:'status',children:'Loading video…'}):null,state==='error'||state==='slow'?hs('div',{className:'absolute nx-player-status glass rounded-xl p-4',role:'alert',children:[h('p',{children:state==='error'?'Video unavailable or unsupported format.':'Video is taking longer than expected.'}),h('button',{className:'btn-glass px-3 py-2 mt-2',onClick:()=>setRetry(x=>x+1),children:'Retry'})]}):null]}),
  hs('div',{className:'nx-watch-controls',children:[h('span',{className:'nx-watch-help',children:' '}),h('button',{className:'btn-glass nx-watch-action',onClick:fs.toggle,children:fs.full?'Exit fullscreen':'Fullscreen'}),fs.error?h('span',{className:'nx-watch-help',role:'status',children:fs.error}):null]})]});
}
function EmbedPlayer({source,title,season,episode,alternate,onAlternate,onFailure,onRefresh}){
 const [state,setState]=R.useState('loading'),[retry,setRetry]=R.useState(0);
 const screen=R.useRef(null),frame=R.useRef(null),fs=useFullscreen(screen);
 R.useEffect(()=>{
  if(!frame.current||!title||!source.message_origin_sha256)return;
  return bindEmbedProgress({win:window,frame:frame.current,expectedDigest:source.message_origin_sha256,resume:getProgress(title.type,title.id,season,episode),onSave:({timestamp,duration})=>saveProgress({id:title.id,mediaType:title.type,title:title.title,poster:title.poster,backdrop:title.backdrop,year:title.year,season,episode,timestamp,duration})});
 },[source.url,retry,title?.id,season,episode]);
 const managed=!!source.managed;
 R.useEffect(()=>{const t=setTimeout(()=>setState(v=>v==='loading'?'slow':v),6000);return()=>clearTimeout(t)},[source.url,retry]);
 R.useEffect(()=>{if(state==='slow'||state==='error')onFailure?.()},[state,onFailure]);
 const reload=()=>{onRefresh?.();setState('loading');setRetry(v=>v+1)};
 return hs(J.Fragment,{children:[hs('div',{ref:screen,className:'nx-watch-screen nx-has-bar'+(managed?' nx-watch-managed-fullscreen':'')+fs.className,children:[
  h('iframe',{ref:frame,key:retry,title:'Video player',src:source.url,sandbox:'allow-scripts allow-same-origin allow-presentation',referrerPolicy:'strict-origin-when-cross-origin',allow:managed?"autoplay; encrypted-media; fullscreen 'none'; picture-in-picture; web-share 'none'":"autoplay; encrypted-media; fullscreen; picture-in-picture; web-share 'none'",allowFullScreen:!managed,loading:'eager',className:'nx-watch-media',onLoad:()=>setState('loaded'),onError:()=>setState('error')}),
  managed?h('div',{className:'nx-watch-share-shield','aria-hidden':true,onPointerDown:e=>{e.preventDefault();e.stopPropagation()},onClick:e=>{e.preventDefault();e.stopPropagation()}}):null,
  fs.full?h('div',{className:'nx-watch-fullscreen-bar',children:h('button',{className:'btn-glass nx-watch-action',onClick:fs.exit,children:'Exit fullscreen'})}):null,
  state==='loading'?h('div',{className:'nx-watch-wait',role:'status',children:'Loading player…'}):null,
  state==='slow'||state==='error'?hs('div',{className:'nx-watch-notice',role:'status',children:[h('p',{children:'The player is taking longer than expected. The provider may restrict embedding.'}),h('button',{className:'btn-glass nx-watch-action',onClick:reload,children:'Retry'}),alternate?h('button',{className:'btn-glass nx-watch-action',onClick:onAlternate,children:'Try '+alternate}):null]}):null]}),
  hs('div',{className:'nx-watch-controls',children:[h('span',{className:'nx-watch-help',children:'If the video does not start, try reloading the player.'}),h('button',{className:'btn-glass nx-watch-action',onClick:reload,children:'Reload player'}),h('button',{className:'btn-glass nx-watch-action',onClick:fs.toggle,children:fs.full?'Exit fullscreen':'Fullscreen'}),fs.error?h('span',{className:'nx-watch-help',role:'status',children:fs.error}):null]})]});
}
function Players({sources,title,season,episode,onRefresh}){
 const [selected,setSelected]=R.useState(null),[notice,setNotice]=R.useState('');
 const index=Math.max(0,sources.findIndex(s=>s.url===selected)),source=sources[index];
 const next=(index+1)%sources.length,hasChoice=sources.length>1;
 const attempted=R.useRef(new Set());
 const switchOnFailure=R.useCallback(()=>{
  attempted.current.add(source.url);
  const backup=sources.slice(index+1).find(s=>!attempted.current.has(s.url));
  if(backup){setNotice('Backup server selected.');setSelected(backup.url)}
 },[source.url,index,sources]);
 const select=s=>{attempted.current.clear();setNotice('');setSelected(s.url)};
 const player=source.kind==='direct'
  ?h(NativePlayer,{source,title,season,episode,onFailure:switchOnFailure},source.url)
  :h(EmbedPlayer,{source,title,season,episode,alternate:hasChoice?'Server '+(next+1):null,onAlternate:()=>select(sources[next]),onFailure:switchOnFailure,onRefresh},source.url);
 if(!hasChoice)return player;
 return hs(J.Fragment,{children:[player,notice?h('span',{className:'nx-watch-help',role:'status',children:notice}):null,h('div',{className:'nx-watch-servers',role:'group','aria-label':'Playback server',children:sources.map((s,i)=>h('button',{className:'btn-glass nx-watch-action','aria-pressed':i===index,disabled:i===index,onClick:()=>select(s),children:'Server '+(i+1)+(i===0?'':' · Backup')},s.url))})]});
}
function validSource(s){
 if(!s||!['direct','embed'].includes(s.kind)||typeof s.url!=='string')return false;
 try{const u=new URL(s.url,location.origin);
  if(u.origin===location.origin)return u.pathname.startsWith('/api/embed/');
  return false}catch{return false}
}
function AnimeEpisodes({title,season,episode}){
 const [selected,setSelected]=R.useState(season);
 R.useEffect(()=>setSelected(season),[season,title.id]);
 const list=orderedEpisodes(title),index=list.findIndex(e=>e.season===season&&e.number===episode);
 const previous=index>0?list[index-1]:null,next=index>=0?list[index+1]:null;
 const released=e=>!title.upcoming&&releaseState({mediaType:'tv',episodeAirDate:e.airDate}).isReleased;
 const nav=(item,label)=>item&&released(item)?h(Link,{className:'btn-glass nx-watch-action',to:animeWatchPath(title.id,item.season,item.number),children:label}):h('button',{className:'btn-glass nx-watch-action',disabled:true,children:label});
 return hs('div',{className:'nx-watch-info space-y-4',children:[
  h('div',{className:'flex flex-wrap gap-2',children:[nav(previous,'Previous episode'),nav(next,'Next episode')]}),
  h('h2',{children:'Episodes'}),h(SeasonSelector,{seasons:title.seasons,activeSeason:selected,onSelectSeason:setSelected,includeSpecials:true}),
  h('div',{className:'grid grid-cols-[repeat(auto-fill,minmax(68px,1fr))] sm:grid-cols-[repeat(auto-fill,minmax(84px,1fr))] gap-2',children:list.filter(e=>e.season===selected).map(e=>{
   const active=e.season===season&&e.number===episode,available=released(e);
   const props={className:`glass-chip flex flex-col items-center justify-center h-12 rounded-2xl text-sm font-bold ${active?'bg-white text-black':''}`,'aria-current':active?'page':undefined,children:available?`Episode ${e.number}`:`E${e.number} · Upcoming`};
   return available?h(Link,{...props,to:animeWatchPath(title.id,e.season,e.number)},e.id):h('button',{...props,disabled:true,title:'Not released yet'},e.id);
  })})
 ]});
}
export default function Watch(){
 const p=params(),navigate=useNavigate(),[search]=useSearchParams(),id=p.tmdbId||p.anilistId;
 const isAnime=!!p.anilistId,legacy=isAnime&&p.season===undefined,legacyIndex=Number(p.episode||search.get('episode')||1);
 const requestedSeason=Number(p.season??1),requestedEpisode=Number(p.episode??1);
 const query=useQuery({queryKey:['watch-local',id,requestedSeason,requestedEpisode,legacy?legacyIndex:null],queryFn:async({signal})=>{
  const title=await details(id,isAnime?'anime':undefined,signal,{watch:true});
  const pair=legacy?legacyEpisode(title,legacyIndex):{season:requestedSeason,number:requestedEpisode};
  if(isAnime&&(legacy||id!==title.id))return {...title,canonicalPath:animeWatchPath(title.id,pair.season,pair.number)};
  const ref=encodeURIComponent(title.id);
  if(title.upcoming)return title;
  if(title.type==='movie'){
   if(releaseState({mediaType:title.type,releaseDate:title.releaseDate,status:title.status}).isReleased)title.moviePlayback=await request('/titles/'+ref+'/playback',{},signal);
  }else{
   const e=findEpisode(title,pair.season,pair.number);
   if(e&&releaseState({mediaType:'tv',episodeAirDate:e.airDate}).isReleased)title.moviePlayback=await request('/titles/'+ref+'/episodes/'+pair.season+'/'+pair.number+'/playback',{},signal);
  }
  return title;
 },retry:1});
 const d=query.data,season=requestedSeason,episode=requestedEpisode;let sources=[],ep;
 R.useEffect(()=>{if(d?.canonicalPath)navigate(d.canonicalPath,{replace:true})},[d?.canonicalPath,navigate]);
 const released=d&&!d.upcoming&&releaseState({mediaType:d.type,releaseDate:d.releaseDate,status:d.status}).isReleased;
 if(d&&d.type!=='movie')ep=findEpisode(d,season,episode);
 const future=!!d&&(!released||!!ep&&!releaseState({mediaType:'tv',episodeAirDate:ep.airDate}).isReleased||d.moviePlayback?.reason==='unreleased');
 if(released&&!future&&!d.canonicalPath){
  const playback=d.moviePlayback;sources=(Array.isArray(playback?.sources)&&playback.sources.length?playback.sources:[playback?.source]).filter(validSource);
 }
 const metadata=[d?.year,d?.type==='movie'?'Movie':d?.type==='anime'?'Anime':d?'TV Show':null,d&&d.type!=='movie'?`Season ${season} · Episode ${episode}`:null].filter(Boolean);
 const back=d?`/${d.type==='tv'?'tv':d.type}/${d.id}`:'/';
 return hs('section',{className:'nx-watch fx-wrap',children:[
  h('div',{className:'nx-watch-ambient','aria-hidden':true}),
  hs('div',{className:'nx-watch-layout',children:[
   h(Link,{to:back,className:'nx-watch-back',children:hs(J.Fragment,{children:[h('span',{'aria-hidden':true,children:'‹'}),'Back to '+(d?'details':'home')]})}),
   hs('header',{className:'nx-watch-header',children:[hs('div',{className:'nx-watch-heading',children:[h('div',{className:'nx-watch-eyebrow',children:'NOW WATCHING'}),h('h1',{children:d?.title||'Player'}),metadata.length?h('div',{className:'nx-watch-meta',children:metadata.map(m=>h('span',{children:m},m))}):null]}),d?.poster?h('img',{className:'nx-watch-poster',src:d.poster,alt:'',loading:'lazy'}):null]}),
   hs('div',{className:'nx-watch-card',children:[
    query.isLoading||d?.canonicalPath?h('div',{className:'nx-watch-screen fx-skeleton',role:'status','aria-label':'Loading player'}):sources.length?h(Players,{sources,title:d,season,episode,onRefresh:()=>query.refetch()},`${d.id}-${season}-${episode}`):hs('div',{className:'nx-watch-screen nx-watch-empty',children:[h('span',{className:'nx-watch-empty-icon','aria-hidden':true,children:'▷'}),h('p',{children:query.isError?'Unable to load this title.':future?'Not released yet':'No compatible authorized playback source available.'}),query.isError?h('button',{className:'btn-glass nx-watch-action',onClick:()=>query.refetch(),children:'Retry'}):null]})
   ]}),
   d?.type==='anime'&&!d.canonicalPath?h(AnimeEpisodes,{title:d,season,episode}):null,
   d?hs('div',{className:'nx-watch-info',children:[h('h2',{children:ep?.name||'About this title'}),h('p',{children:ep?.overview||d.overview||'No description available.'})]}):null
  ]})
 ]});
}
