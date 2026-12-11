import {WatchTogether} from './advanced-v2.js';
import {c as wrap,n as jsx,r as react} from './createLucideIcon-tMDatneP.js';
import {$ as useNavigate,et as params,it as useQuery,Z as Link} from './index-GEh4lD6Z.js';
import {details,request} from './catalog.js';
import {useFullscreen} from './nx-fullscreen.js';
import {a as latestProgress,l as saveProgress,s as getProgress} from './watchProgress-DoNZTp1F.js';
import {t as SeasonSelector} from './SeasonSelector-_dr88UKr.js';
import {t as releaseState} from './releaseState-C2N0ZwEQ.js';
const R=wrap(react(),1),J=jsx(),h=J.jsx,hs=J.jsxs;
function NativePlayer({source,title,episode,season,onFailure,onEnded}){
 const [state,setState]=R.useState('loading'),[retry,setRetry]=R.useState(0),last=R.useRef(0);
 const box=R.useRef(null),vid=R.useRef(null),fs=useFullscreen(box,vid);
 const [stats,setStats]=R.useState(null),[toolNotice,setToolNotice]=R.useState('');
 const jump=delta=>{const v=vid.current;if(v&&Number.isFinite(v.duration))v.currentTime=Math.max(0,Math.min(v.duration,v.currentTime+delta))};
 const pip=async()=>{try{if(document.pictureInPictureElement)await document.exitPictureInPicture();else if(vid.current?.requestPictureInPicture)await vid.current.requestPictureInPicture();else setToolNotice('Picture-in-picture is not supported on this device.')}catch{setToolNotice('Picture-in-picture unavailable.')}};
 const measure=()=>{const v=vid.current;if(!v)return;let buffered=0;for(let i=0;i<v.buffered.length;i++)if(v.buffered.start(i)<=v.currentTime&&v.buffered.end(i)>=v.currentTime)buffered=v.buffered.end(i)-v.currentTime;setStats(`${v.videoWidth||0} × ${v.videoHeight||0} · ${Math.round(buffered)}s buffered`)};
 const persist=(video,completed=false)=>{if(!Number.isFinite(video.duration)||!Number.isFinite(video.currentTime)||video.duration<=0)return;saveProgress({id:title.id,mediaType:title.type,title:title.title,poster:title.poster,backdrop:title.backdrop,year:title.year,season,episode,timestamp:video.currentTime,duration:video.duration,completed})};
 R.useEffect(()=>{setState('loading');const timeout=setTimeout(()=>setState(s=>s==='loading'?'slow':s),15000);return()=>clearTimeout(timeout)},[source.url,retry]);
 return hs(J.Fragment,{children:[hs('div',{ref:box,className:'nx-watch-screen'+fs.className,children:[h('video',{ref:vid,key:retry,src:source.url,poster:title.backdrop||title.poster,controls:true,controlsList:'nodownload noremoteplayback',disablePictureInPicture:false,disableRemotePlayback:true,onContextMenu:e=>e.preventDefault(),playsInline:true,preload:'metadata',className:'nx-watch-media',onLoadedMetadata:e=>{const v=e.currentTarget,p=getProgress(title.type,title.id,season,episode);if(p&&!p.completed&&p.timestamp>15&&p.timestamp<v.duration-10)v.currentTime=p.timestamp},onCanPlay:()=>setState('ready'),onWaiting:()=>setState('loading'),onPlaying:()=>setState('ready'),onError:()=>{setState('error');onFailure?.()},onTimeUpdate:e=>{if(Date.now()-last.current>5000){last.current=Date.now();persist(e.currentTarget)}},onPause:e=>persist(e.currentTarget),onEnded:e=>{persist(e.currentTarget,true);onEnded?.()}}),fs.full?h('button',{className:'btn-glass nx-watch-action nx-fs-exit',onClick:fs.exit,children:'Exit fullscreen'}):null,state==='loading'?h('div',{className:'absolute pointer-events-none nx-player-status',role:'status',children:'Loading video…'}):null,state==='error'||state==='slow'?hs('div',{className:'absolute nx-player-status glass rounded-xl p-4',role:'alert',children:[h('p',{children:state==='error'?'Video unavailable or unsupported format.':'Video is taking longer than expected.'}),h('button',{className:'btn-glass px-3 py-2 mt-2',onClick:()=>setRetry(x=>x+1),children:'Retry'})]}):null]}),
  hs('div',{className:'nx-watch-controls',children:[h('span',{className:'nx-watch-help',children:' '}),h('button',{className:'btn-glass nx-watch-action',onClick:fs.toggle,children:fs.full?'Exit fullscreen':'Fullscreen'}),fs.error?h('span',{className:'nx-watch-help',role:'status',children:fs.error}):null]}),hs('div',{className:'nx-player-tools',children:[h('button',{className:'btn-glass',onClick:()=>jump(-10),children:'−10s'}),h('button',{className:'btn-glass',onClick:()=>jump(10),children:'+10s'}),h('button',{className:'btn-glass',onClick:pip,children:'Mini player'}),h('button',{className:'btn-glass',onClick:measure,children:'Playback info'}),h(WatchTogether,{video:vid,title,season,episode}),stats?h('span',{className:'text-sm text-muted',role:'status',children:stats}):null,toolNotice?h('span',{className:'text-sm text-muted',role:'status',children:toolNotice}):null]})]});
}
function EmbedPlayer({source,alternate,onAlternate,onFailure,onRefresh,title,season,episode}){
 const [state,setState]=R.useState('loading'),[retry,setRetry]=R.useState(0);
 const screen=R.useRef(null),frame=R.useRef(null),fs=useFullscreen(screen);
 const managed=!!source.managed;
 useFrameProgress(frame,!!source.events&&!!title&&title.type!=='movie',title,season,episode);
 R.useEffect(()=>{const t=setTimeout(()=>setState(v=>v==='loading'?'slow':v),6000);return()=>clearTimeout(t)},[source.url,retry]);
 R.useEffect(()=>{if(state==='slow'||state==='error')onFailure?.()},[state,onFailure]);
 const reload=()=>{onRefresh?.();setState('loading');setRetry(v=>v+1)};
 return hs(J.Fragment,{children:[hs('div',{ref:screen,className:'nx-watch-screen nx-has-bar'+(managed?' nx-watch-managed-fullscreen':'')+fs.className,children:[
  h('iframe',{key:retry,ref:frame,title:'Video player',src:source.url,sandbox:'allow-scripts allow-same-origin allow-presentation',referrerPolicy:'strict-origin-when-cross-origin',allow:managed?"autoplay; encrypted-media; fullscreen 'none'; picture-in-picture; web-share 'none'":"autoplay; encrypted-media; fullscreen; picture-in-picture; web-share 'none'",allowFullScreen:!managed,loading:'eager',className:'nx-watch-media',onLoad:()=>setState('loaded'),onError:()=>setState('error')}),
  managed?h('div',{className:'nx-watch-share-shield','aria-hidden':true,onPointerDown:e=>{e.preventDefault();e.stopPropagation()},onClick:e=>{e.preventDefault();e.stopPropagation()}}):null,
  fs.full?h('div',{className:'nx-watch-fullscreen-bar',children:h('button',{className:'btn-glass nx-watch-action',onClick:fs.exit,children:'Exit fullscreen'})}):null,
  state==='loading'?h('div',{className:'nx-watch-wait',role:'status',children:'Loading player…'}):null,
  state==='slow'||state==='error'?hs('div',{className:'nx-watch-notice',role:'status',children:[h('p',{children:'The player is taking longer than expected. The provider may restrict embedding.'}),h('button',{className:'btn-glass nx-watch-action',onClick:reload,children:'Retry'}),alternate?h('button',{className:'btn-glass nx-watch-action',onClick:onAlternate,children:'Try '+alternate}):null]}):null]}),
  hs('div',{className:'nx-watch-controls',children:[h('span',{className:'nx-watch-help',children:'If the video does not start, try reloading the player.'}),h('button',{className:'btn-glass nx-watch-action',onClick:reload,children:'Reload player'}),h('button',{className:'btn-glass nx-watch-action',onClick:fs.toggle,children:fs.full?'Exit fullscreen':'Fullscreen'}),fs.error?h('span',{className:'nx-watch-help',role:'status',children:fs.error}):null]})]});
}
// The generated player (FrameXTV) reports playback with postMessage {event:'frameXTV:timeupdate',currentTime,duration}.
// Only messages from THIS iframe's window are used (event.source), and the sender must be a real https origin that is
// not this site. The provider address is never sent to the page, so it cannot be pinned here; the origin that sent the
// first valid message is used as the target for the resume seek.
const FRAME_EVENT='frameXTV:timeupdate';
function frameMessage(data){
 if(typeof data==='string'){try{data=JSON.parse(data)}catch{return null}}
 if(!data||typeof data!=='object')return null;
 if((data.event||data.type)!==FRAME_EVENT)return null;
 const body=data.data&&typeof data.data==='object'?data.data:data;
 const time=Number(body.currentTime),duration=Number(body.duration);
 if(!Number.isFinite(time)||!Number.isFinite(duration)||time<0||duration<=0)return null;
 return {time,duration};
}
function trustedFrameOrigin(origin,own){return typeof origin==='string'&&origin!==own&&/^https:\/\/[^/]+$/.test(origin)}
function useFrameProgress(frameRef,enabled,title,season,episode){
 R.useEffect(()=>{
  if(!enabled)return undefined;
  let last=0,origin='',seeked=false,latest=null;
  const resume=getProgress(title.type,title.id,season,episode);
  const persist=(m,completed=false)=>saveProgress({id:title.id,mediaType:title.type,title:title.title,poster:title.poster,backdrop:title.backdrop,year:title.year,season,episode,timestamp:m.time,duration:m.duration,completed});
  const onMessage=event=>{
   const win=frameRef.current&&frameRef.current.contentWindow;
   if(!win||event.source!==win||!trustedFrameOrigin(event.origin,location.origin))return;
   const m=frameMessage(event.data);if(!m)return;
   origin=event.origin;latest=m;
   if(!seeked){
    seeked=true;
    // Resume once, and only if the viewer has not already moved the video.
    if(resume&&!resume.completed&&resume.timestamp>15&&resume.timestamp<m.duration-10&&m.time<5){
     try{win.postMessage({type:'seek',event:'seek',action:'seek',time:resume.timestamp},origin)}catch{}
    }
   }
   if(Date.now()-last>5000){last=Date.now();persist(m)}
  };
  window.addEventListener('message',onMessage);
  return()=>{window.removeEventListener('message',onMessage);if(latest&&latest.time>=1)persist(latest)};
 },[enabled,title&&title.id,season,episode]);
}
function Players({sources,title,season,episode,onRefresh,onEnded}){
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
  ?h(NativePlayer,{source,title,season,episode,onFailure:switchOnFailure,onEnded},source.url)
  :h(EmbedPlayer,{source,alternate:hasChoice?'Server '+(next+1):null,onAlternate:()=>select(sources[next]),onFailure:switchOnFailure,onRefresh,title,season,episode},source.url);
 if(!hasChoice)return player;
 return hs(J.Fragment,{children:[player,notice?h('span',{className:'nx-watch-help',role:'status',children:notice}):null,h('div',{className:'nx-watch-servers',role:'group','aria-label':'Playback server',children:sources.map((s,i)=>h('button',{className:'btn-glass nx-watch-action','aria-pressed':i===index,disabled:i===index,onClick:()=>select(s),children:'Server '+(i+1)+(i===0?'':' · Backup')},s.url))})]});
}
function validSource(s){
 if(!s||!['direct','embed'].includes(s.kind)||typeof s.url!=='string')return false;
 try{const u=new URL(s.url,location.origin);
  if(u.origin===location.origin)return u.pathname.startsWith('/api/embed/');
  return false}catch{return false}
}
const num=v=>v===undefined?undefined:Number(v);
const whole=v=>Number.isInteger(v)&&v>=0;
// Playing order: regular seasons first, specials (season 0) last; episodes by number inside a season.
function playOrder(d){
 const seasons=[...(d?.seasons||[])].sort((a,b)=>(a.number===0)-(b.number===0)||a.number-b.number);
 return seasons.flatMap(s=>[...(s.episodes||[])].sort((a,b)=>a.number-b.number).map(e=>({...e,season:s.number,episode:e.number})));
}
const aired=e=>releaseState({mediaType:'tv',episodeAirDate:e.airDate}).isReleased;
// Old links counted episodes across all seasons (/watch/anime/x/7); the player needs season + episode.
function flatEpisode(d,n){const e=playOrder(d)[n-1];return e?{season:e.season,episode:e.episode}:{season:1,episode:n}}
function startEpisode(d){
 const order=playOrder(d),last=latestProgress(d.type,d.id);
 if(last&&!last.completed&&last.timestamp>15&&order.some(e=>e.season===(last.season||1)&&e.episode===(last.episode||1)))return {season:last.season||1,episode:last.episode||1};
 const first=order.find(aired)||order[0];
 return first?{season:first.season,episode:first.episode}:{season:1,episode:1};
}
const watchUrl=(d,id,season,episode)=>(d.type==='anime'?'/watch/anime/':'/watch/')+id+'/'+season+'/'+episode;
function EpisodeNav({d,id,season,episode}){
 const order=playOrder(d),at=order.findIndex(e=>e.season===season&&e.episode===episode);
 const [shown,setShown]=R.useState(season);
 R.useEffect(()=>setShown(season),[season]);
 if(!order.length)return null;
 const prev=at>0?order[at-1]:null,next=at>=0&&at<order.length-1?order[at+1]:null;
 const seasons=(d.seasons||[]).map(s=>({...s,episodeCount:(s.episodes||[]).length}));
 const list=order.filter(e=>e.season===shown);
 const step=(label,target,name)=>target?(aired(target)?h(Link,{to:watchUrl(d,id,target.season,target.episode),className:'btn-glass nx-watch-action','data-testid':'watch-'+name,children:label}):h('button',{className:'btn-glass nx-watch-action',disabled:true,title:'Not released yet','data-testid':'watch-'+name,children:label})):h('button',{className:'btn-glass nx-watch-action',disabled:true,'data-testid':'watch-'+name,children:label});
 return hs('div',{className:'nx-watch-episodes flex flex-col gap-4',children:[
  hs('div',{className:'nx-watch-controls',children:[step('‹ Previous episode',prev,'prev'),step('Next episode ›',next,'next')]}),
  seasons.length>1?h(SeasonSelector,{seasons,activeSeason:shown,onSelectSeason:setShown}):null,
  h('div',{className:'grid grid-cols-[repeat(auto-fill,minmax(68px,1fr))] gap-2',role:'list','aria-label':'Episodes',children:list.map(e=>{
   const current=e.season===season&&e.episode===episode;
   return aired(e)
    ?h(Link,{to:watchUrl(d,id,e.season,e.episode),role:'listitem','aria-current':current?'true':undefined,title:'Episode '+e.episode+(e.name?' · '+e.name:''),className:'glass-chip flex items-center justify-center h-12 rounded-2xl text-sm font-bold tabular-nums '+(current?'bg-white text-[#0a0a0c]':'text-zinc-100'),children:e.episode},e.season+'-'+e.episode)
    :h('span',{role:'listitem','aria-disabled':'true',title:'Episode '+e.episode+' · Not released yet',className:'glass-chip flex items-center justify-center h-12 rounded-2xl text-sm font-bold tabular-nums opacity-40 cursor-not-allowed',children:e.episode},e.season+'-'+e.episode);
  })})
 ]});
}
export default function Watch(){
 const p=params(),id=p.tmdbId||p.anilistId,navigate=useNavigate();
 const [autoNext,setAutoNext]=R.useState(false),[theater,setTheater]=R.useState(false);
 const titleQuery=useQuery({queryKey:['watch-title',id],queryFn:({signal})=>details(id,undefined,signal,{watch:true}),retry:1});
 const d=titleQuery.data,isMovie=d?.type==='movie';
 // What to play: movies need nothing; TV falls back to S1E1; anime sends bare / legacy links to a real season + episode.
 let season=num(p.season),episode=num(p.episode),redirect=null;
 if(d&&!isMovie){
  if(d.type==='anime'&&season===undefined&&episode===undefined){const t=startEpisode(d);redirect=watchUrl(d,id,t.season,t.episode)}
  else if(d.type==='anime'&&episode===undefined&&whole(season)){const t=flatEpisode(d,season);redirect=watchUrl(d,id,t.season,t.episode)}
  else{if(season===undefined)season=1;if(episode===undefined)episode=1}
 }
 R.useEffect(()=>{if(redirect)navigate(redirect,{replace:true})},[redirect]);
 const ep=d&&!isMovie&&!redirect?playOrder(d).find(e=>e.season===season&&e.episode===episode):undefined;
 const titleReleased=!!d&&!d.upcoming&&releaseState({mediaType:d.type,releaseDate:d.releaseDate,status:d.status}).isReleased;
 const epReleased=!!ep&&aired(ep);
 const nextEp=ep?playOrder(d)[playOrder(d).findIndex(e=>e.season===season&&e.episode===episode)+1]:null;
 const onEnded=()=>{if(autoNext&&nextEp&&aired(nextEp))navigate(watchUrl(d,id,nextEp.season,nextEp.episode))};
 const wantPlayback=titleReleased&&!redirect&&(isMovie||epReleased);
 const playQuery=useQuery({queryKey:['watch-play',id,isMovie?0:season,isMovie?0:episode],enabled:wantPlayback,staleTime:0,gcTime:0,retry:1,queryFn:({signal})=>{
  const ref=encodeURIComponent(id);
  return request(isMovie?'/titles/'+ref+'/playback':'/titles/'+ref+'/episodes/'+season+'/'+episode+'/playback',{},signal);
 }});
 const playback=playQuery.data;
 const sources=wantPlayback?(Array.isArray(playback?.sources)&&playback.sources.length?playback.sources:[playback?.source]).filter(validSource):[];
 const metadata=[d?.year,isMovie?'Movie':d?.type==='anime'?'Anime':d?'TV Show':null,d&&!isMovie&&season!==undefined?`Season ${season} · Episode ${episode}`:null].filter(Boolean);
 const back=d?`/${d.type==='tv'?'tv':d.type}/${id}${d.type!=='movie'&&season!==undefined&&!redirect?'?season='+season:''}`:'/';
 const loading=titleQuery.isLoading||!!redirect||(wantPlayback&&playQuery.isLoading);
 const failed=titleQuery.isError||(wantPlayback&&playQuery.isError);
 const retry=()=>{titleQuery.isError?titleQuery.refetch():playQuery.refetch()};
 const notReleased=!!d&&!redirect&&(!titleReleased||(!isMovie&&!!ep&&!epReleased)||playback?.reason==='unreleased');
 let message='No compatible authorized playback source available.';
 if(failed)message='Unable to load this title.';
 else if(notReleased)message='Not released yet'+(ep&&ep.airDate&&!epReleased?' · Airs '+String(ep.airDate).slice(0,10):'');
 else if(d&&!isMovie&&!ep)message='This episode is not listed.';
 return hs('section',{className:'nx-watch fx-wrap'+(theater?' nx-theater':''),children:[
  h('div',{className:'nx-watch-ambient','aria-hidden':true}),
  hs('div',{className:'nx-watch-layout',children:[
   h(Link,{to:back,className:'nx-watch-back',children:hs(J.Fragment,{children:[h('span',{'aria-hidden':true,children:'‹'}),'Back to '+(d?'details':'home')]})}),
   hs('header',{className:'nx-watch-header',children:[hs('div',{className:'nx-watch-heading',children:[h('div',{className:'nx-watch-eyebrow',children:'NOW WATCHING'}),h('h1',{children:d?.title||'Player'}),metadata.length?h('div',{className:'nx-watch-meta',children:metadata.map(m=>h('span',{children:m},m))}):null]}),d?.poster?h('img',{className:'nx-watch-poster',src:d.poster,alt:'',loading:'lazy'}):null]}),
   hs('div',{className:'nx-watch-card',children:[
    loading?h('div',{className:'nx-watch-screen fx-skeleton',role:'status','aria-label':'Loading player'}):sources.length?h(Players,{sources,title:d,season,episode,onEnded,onRefresh:()=>playQuery.refetch()},`${id}-${season}-${episode}`):hs('div',{className:'nx-watch-screen nx-watch-empty',children:[h('span',{className:'nx-watch-empty-icon','aria-hidden':true,children:'▷'}),h('p',{children:message}),failed?h('button',{className:'btn-glass nx-watch-action',onClick:retry,children:'Retry'}):null]})
   ]}),
   sources.length?hs('div',{className:'nx-player-tools',children:[h('button',{className:'btn-glass','aria-pressed':theater,onClick:()=>setTheater(v=>!v),children:theater?'Exit theater':'Theater mode'}),!isMovie&&sources.some(s=>s.kind==='direct')?h('label',{className:'flex items-center gap-2 text-sm',children:hs(J.Fragment,{children:[h('input',{type:'checkbox',checked:autoNext,onChange:e=>setAutoNext(e.target.checked)}),'Auto next (direct video)']})}):null]}):null,
   d&&!isMovie&&!redirect?h(EpisodeNav,{d,id,season,episode}):null,
   d?hs('div',{className:'nx-watch-info',children:[h('h2',{children:ep?.name||'About this title'}),h('p',{children:ep?.overview||d.overview||'No description available.'})]}):null
  ]})
 ]});
}
