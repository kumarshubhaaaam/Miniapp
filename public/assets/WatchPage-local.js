import {c as wrap,n as jsx,r as react} from './createLucideIcon-tMDatneP.js';
import {et as params,it as useQuery,Z as Link} from './index-GEh4lD6Z.js';
import {details,request} from './catalog.js';
import {resolveVideoSource} from './netx-player-sources.js';
import {l as saveProgress,s as getProgress} from './watchProgress-DoNZTp1F.js';
import {t as releaseState} from './releaseState-C2N0ZwEQ.js';
const R=wrap(react(),1),J=jsx(),h=J.jsx,hs=J.jsxs;
function NativePlayer({source,title,episode,season,onFailure}){
 const [state,setState]=R.useState('loading'),[retry,setRetry]=R.useState(0),last=R.useRef(0);
 const persist=(video,completed=false)=>{if(!Number.isFinite(video.duration)||!Number.isFinite(video.currentTime)||video.duration<=0)return;saveProgress({id:title.id,mediaType:title.type,title:title.title,poster:title.poster,backdrop:title.backdrop,year:title.year,season,episode,timestamp:video.currentTime,duration:video.duration,completed})};
 R.useEffect(()=>{setState('loading');const timeout=setTimeout(()=>setState(s=>s==='loading'?'slow':s),15000);return()=>clearTimeout(timeout)},[source.url,retry]);
 return hs('div',{className:'nx-watch-screen',children:[h('video',{key:retry,src:source.url,poster:title.backdrop||title.poster,controls:true,playsInline:true,preload:'metadata',className:'nx-watch-media',onLoadedMetadata:e=>{const v=e.currentTarget,p=getProgress(title.type,title.id,season,episode);if(p&&!p.completed&&p.timestamp>15&&p.timestamp<v.duration-10)v.currentTime=p.timestamp},onCanPlay:()=>setState('ready'),onWaiting:()=>setState('loading'),onPlaying:()=>setState('ready'),onError:()=>{setState('error');onFailure?.()},onTimeUpdate:e=>{if(Date.now()-last.current>5000){last.current=Date.now();persist(e.currentTarget)}},onPause:e=>persist(e.currentTarget),onEnded:e=>persist(e.currentTarget,true)}),state==='loading'?h('div',{className:'absolute pointer-events-none nx-player-status',role:'status',children:'Loading video…'}):null,state==='error'||state==='slow'?hs('div',{className:'absolute nx-player-status glass rounded-xl p-4',role:'alert',children:[h('p',{children:state==='error'?'Video unavailable or unsupported format.':'Video is taking longer than expected.'}),h('button',{className:'btn-glass px-3 py-2 mt-2',onClick:()=>setRetry(x=>x+1),children:'Retry'})]}):null]});
}
function blocksInlineShare(url){
 try{return ['hdplay4u.tv','www.hdplay4u.tv'].includes(new URL(url).hostname)}catch{return false}
}
function EmbedPlayer({source,alternate,onAlternate,onFailure}){
 const [state,setState]=R.useState('loading'),[retry,setRetry]=R.useState(0);
 const screen=R.useRef(null),[full,setFull]=R.useState(false),[fullError,setFullError]=R.useState('');
 const managed=blocksInlineShare(source.url);
 R.useEffect(()=>{const sync=()=>setFull(document.fullscreenElement===screen.current);document.addEventListener('fullscreenchange',sync);return()=>document.removeEventListener('fullscreenchange',sync)},[]);
 const toggleFull=async()=>{setFullError('');try{if(document.fullscreenElement===screen.current){await document.exitFullscreen()}else if(screen.current?.requestFullscreen){await screen.current.requestFullscreen()}else{setFullError('Fullscreen is not supported in this browser.')}}catch{setFullError('Fullscreen is unavailable in this browser.')}};
 R.useEffect(()=>{const t=setTimeout(()=>setState(v=>v==='loading'?'slow':v),6000);return()=>clearTimeout(t)},[source.url,retry]);
 R.useEffect(()=>{if(state==='slow'||state==='error')onFailure?.()},[state,onFailure]);
 const reload=()=>{setState('loading');setRetry(v=>v+1)};
 return hs(J.Fragment,{children:[hs('div',{ref:screen,className:'nx-watch-screen'+(managed?' nx-watch-managed-fullscreen':''),children:[
  h('iframe',{key:retry,title:'Video player',src:source.url,sandbox:'allow-scripts allow-same-origin allow-presentation',referrerPolicy:'strict-origin-when-cross-origin',allow:managed?"autoplay; encrypted-media; fullscreen 'none'; picture-in-picture; web-share 'none'":"autoplay; encrypted-media; fullscreen; picture-in-picture; web-share 'none'",allowFullScreen:!managed,loading:'eager',className:'nx-watch-media',onLoad:()=>setState('loaded'),onError:()=>setState('error')}),
  managed?h('div',{className:'nx-watch-share-shield','aria-hidden':true,onPointerDown:e=>{e.preventDefault();e.stopPropagation()},onClick:e=>{e.preventDefault();e.stopPropagation()}}):null,
  managed&&full?h('div',{className:'nx-watch-fullscreen-bar',children:h('button',{className:'btn-glass nx-watch-action',onClick:toggleFull,children:'Exit fullscreen'})}):null,
  state==='loading'?h('div',{className:'nx-watch-wait',role:'status',children:'Loading player…'}):null,
  state==='slow'||state==='error'?hs('div',{className:'nx-watch-notice',role:'status',children:[h('p',{children:'The player is taking longer than expected. The provider may restrict embedding.'}),h('button',{className:'btn-glass nx-watch-action',onClick:reload,children:'Retry'}),alternate?h('button',{className:'btn-glass nx-watch-action',onClick:onAlternate,children:'Try '+alternate}):null]}):null]}),
  hs('div',{className:'nx-watch-controls',children:[h('span',{className:'nx-watch-help',children:'If the video does not start, try reloading the player.'}),h('button',{className:'btn-glass nx-watch-action',onClick:reload,children:'Reload player'}),managed?h('button',{className:'btn-glass nx-watch-action',onClick:toggleFull,disabled:!document.fullscreenEnabled,children:'Fullscreen'}):null,fullError?h('span',{className:'nx-watch-help',role:'status',children:fullError}):null]})]});
}
function Players({sources,title,season,episode}){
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
  :h(EmbedPlayer,{source,alternate:hasChoice?'Server '+(next+1):null,onAlternate:()=>select(sources[next]),onFailure:switchOnFailure},source.url);
 if(!hasChoice)return player;
 return hs(J.Fragment,{children:[player,notice?h('span',{className:'nx-watch-help',role:'status',children:notice}):null,h('div',{className:'nx-watch-servers',role:'group','aria-label':'Playback server',children:sources.map((s,i)=>h('button',{className:'btn-glass nx-watch-action','aria-pressed':i===index,disabled:i===index,onClick:()=>select(s),children:'Server '+(i+1)+(i===0?'':' · Backup')},s.url))})]});
}
function validSource(s){
 if(!s||!['direct','embed'].includes(s.kind))return false;
 try{const u=new URL(s.url);return u.protocol==='https:'&&!u.username&&!u.password&&u.origin!==location.origin}catch{return false}
}
export default function Watch(){
 const p=params(),id=p.tmdbId||p.anilistId,season=Number(p.season||1),episode=Number(p.episode||1);
 const query=useQuery({queryKey:['watch-local',id],queryFn:async({signal})=>{
  const title=await details(id,undefined,signal,{watch:true});
  if(title.type==='movie'&&!title.upcoming&&releaseState({mediaType:title.type,releaseDate:title.releaseDate,status:title.status}).isReleased){title.moviePlayback=await request('/titles/'+id.slice(2)+'/playback',{},signal);}
  return title;
 },retry:1});
 const d=query.data;let sources=[],ep;
 if(d&&!d.upcoming&&releaseState({mediaType:d.type,releaseDate:d.releaseDate,status:d.status}).isReleased){
  ep=d.type==='anime'?d.allEpisodes?.[episode-1]:d.seasons?.find(s=>s.number===season)?.episodes?.find(e=>e.number===episode);
  if(d.type==='movie'){const playback=d.moviePlayback;sources=(Array.isArray(playback?.sources)&&playback.sources.length?playback.sources:[playback?.source]).filter(validSource)}
  else{let raw=ep&&releaseState({mediaType:'tv',episodeAirDate:ep.airDate}).isReleased?ep.playback_url:'';try{if(raw){const resolved=resolveVideoSource(raw,'auto',location.origin);if(validSource(resolved)&&(resolved.kind==='direct'||['YouTube','Vimeo'].includes(resolved.provider)))sources=[resolved]}}catch{}}
 }
 const metadata=[d?.year,d?.type==='movie'?'Movie':d?.type==='anime'?'Anime':d?'TV Show':null,d&&d.type!=='movie'?`Season ${season} · Episode ${episode}`:null].filter(Boolean);
 const back=d?`/${d.type==='tv'?'tv':d.type}/${id}`:'/';
 return hs('section',{className:'nx-watch fx-wrap',children:[
  h('div',{className:'nx-watch-ambient','aria-hidden':true}),
  hs('div',{className:'nx-watch-layout',children:[
   h(Link,{to:back,className:'nx-watch-back',children:hs(J.Fragment,{children:[h('span',{'aria-hidden':true,children:'‹'}),'Back to '+(d?'details':'home')]})}),
   hs('header',{className:'nx-watch-header',children:[hs('div',{className:'nx-watch-heading',children:[h('div',{className:'nx-watch-eyebrow',children:'NOW WATCHING'}),h('h1',{children:d?.title||'Player'}),metadata.length?h('div',{className:'nx-watch-meta',children:metadata.map(m=>h('span',{children:m},m))}):null]}),d?.poster?h('img',{className:'nx-watch-poster',src:d.poster,alt:'',loading:'lazy'}):null]}),
   hs('div',{className:'nx-watch-card',children:[
    query.isLoading?h('div',{className:'nx-watch-screen fx-skeleton',role:'status','aria-label':'Loading player'}):sources.length?h(Players,{sources,title:d,season,episode},`${id}-${season}-${episode}`):hs('div',{className:'nx-watch-screen nx-watch-empty',children:[h('span',{className:'nx-watch-empty-icon','aria-hidden':true,children:'▷'}),h('p',{children:query.isError?'Unable to load this title.':d?.upcoming?'Upcoming · Not released yet':'No compatible authorized playback source available.'}),query.isError?h('button',{className:'btn-glass nx-watch-action',onClick:()=>query.refetch(),children:'Retry'}):null]})
   ]}),
   d?hs('div',{className:'nx-watch-info',children:[h('h2',{children:ep?.name||'About this title'}),h('p',{children:ep?.overview||d.overview||'No description available.'})]}):null
  ]})
 ]});
}
