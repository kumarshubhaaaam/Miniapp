import {c as wrap,n as jsx,r as react} from './createLucideIcon-tMDatneP.js';
import {et as params,it as useQuery,Z as Link} from './index-GEh4lD6Z.js';
import {details,request} from './catalog.js';
import {resolveVideoSource} from './netx-player-sources.js';
import {l as saveProgress,s as getProgress} from './watchProgress-DoNZTp1F.js';
import {t as releaseState} from './releaseState-C2N0ZwEQ.js';
const R=wrap(react(),1),J=jsx(),h=J.jsx,hs=J.jsxs;
function NativePlayer({source,title,episode,season}){
 const [state,setState]=R.useState('loading'),[retry,setRetry]=R.useState(0),last=R.useRef(0);
 const persist=(video,completed=false)=>{if(!Number.isFinite(video.duration)||!Number.isFinite(video.currentTime)||video.duration<=0)return;saveProgress({id:title.id,mediaType:title.type,title:title.title,poster:title.poster,backdrop:title.backdrop,year:title.year,season,episode,timestamp:video.currentTime,duration:video.duration,completed})};
 R.useEffect(()=>{setState('loading');const timeout=setTimeout(()=>setState(s=>s==='loading'?'slow':s),15000);return()=>clearTimeout(timeout)},[source.url,retry]);
 return hs('div',{className:'relative aspect-video glass rounded-2xl overflow-hidden grid place-items-center',children:[h('video',{key:retry,src:source.url,poster:title.backdrop||title.poster,controls:true,playsInline:true,preload:'metadata',className:'w-full h-full',onLoadedMetadata:e=>{const v=e.currentTarget,p=getProgress(title.type,title.id,season,episode);if(p&&!p.completed&&p.timestamp>15&&p.timestamp<v.duration-10)v.currentTime=p.timestamp},onCanPlay:()=>setState('ready'),onWaiting:()=>setState('loading'),onPlaying:()=>setState('ready'),onError:()=>setState('error'),onTimeUpdate:e=>{if(Date.now()-last.current>5000){last.current=Date.now();persist(e.currentTarget)}},onPause:e=>persist(e.currentTarget),onEnded:e=>persist(e.currentTarget,true)}),state==='loading'?h('div',{className:'absolute pointer-events-none nx-player-status',role:'status',children:'Loading video…'}):null,state==='error'||state==='slow'?hs('div',{className:'absolute nx-player-status glass rounded-xl p-4',role:'alert',children:[h('p',{children:state==='error'?'Video unavailable or unsupported format.':'Video is taking longer than expected.'}),h('button',{className:'btn-glass px-3 py-2 mt-2',onClick:()=>setRetry(x=>x+1),children:'Retry'})]}):null]});
}
function EmbedPlayer({source,alternate,onAlternate}){
 const [state,setState]=R.useState('loading'),[retry,setRetry]=R.useState(0);
 R.useEffect(()=>{setState('loading');const t=setTimeout(()=>setState(v=>v==='loading'?'slow':v),12000);return()=>clearTimeout(t)},[source.url,retry]);
 return hs('div',{className:'relative aspect-video glass rounded-2xl overflow-hidden',children:[
  h('iframe',{key:retry,title:'Approved video player',src:source.url,sandbox:'allow-scripts allow-same-origin allow-presentation',referrerPolicy:'strict-origin-when-cross-origin',allow:'autoplay; encrypted-media; fullscreen; picture-in-picture',allowFullScreen:true,className:'w-full h-full',onLoad:()=>setState('loaded'),onError:()=>setState('error')}),
  state==='loading'?h('div',{className:'absolute inset-0 pointer-events-none fx-skeleton',role:'status','aria-label':'Loading player'}):null,
  state==='slow'||state==='error'?hs('div',{className:'absolute bottom-3 left-3 nx-player-status glass rounded-xl p-4',role:'alert',children:[h('p',{children:'Player did not load. The provider may restrict embedding.'}),h('button',{className:'btn-glass px-3 py-2 mt-2',onClick:()=>setRetry(v=>v+1),children:'Retry'}),
   alternate?h('button',{className:'btn-glass px-3 py-2 mt-2',onClick:onAlternate,children:'Try '+alternate}):null,
   alternate?h('a',{className:'btn-glass px-3 py-2 mt-2',href:source.url,target:'_blank',rel:'noopener noreferrer',children:'Open in new tab'}):null]}):null
 ]});
}
function Players({sources,title,season,episode}){
 const [selected,setSelected]=R.useState(null);
 const index=Math.max(0,sources.findIndex(s=>s.url===selected)),source=sources[index];
 const next=(index+1)%sources.length,hasChoice=sources.length>1;
 const player=source.kind==='direct'
  ?h(NativePlayer,{source,title,season,episode},source.url)
  :h(EmbedPlayer,{source,alternate:hasChoice?'Server '+(next+1):null,onAlternate:()=>setSelected(sources[next].url)},source.url);
 if(!hasChoice)return player;
 return hs(J.Fragment,{children:[player,h('div',{className:'flex gap-2',role:'group','aria-label':'Playback server',children:sources.map((s,i)=>h('button',{className:'btn-glass px-3 py-2','aria-pressed':i===index,disabled:i===index,onClick:()=>setSelected(s.url),children:'Server '+(i+1)},s.url))})]});
}
export default function Watch(){
 const p=params(),id=p.tmdbId||p.anilistId,season=Number(p.season||1),episode=Number(p.episode||1),query=useQuery({queryKey:['watch-local',id],queryFn:async({signal})=>{const title=await details(id,undefined,signal);if(title.type==='movie'&&!title.upcoming&&releaseState({mediaType:title.type,releaseDate:title.releaseDate,status:title.status}).isReleased){title.moviePlayback=await request('/titles/'+id.slice(2)+'/playback',{},signal);}return title},retry:1});const d=query.data;let sources=[];
 if(d&&!d.upcoming&&releaseState({mediaType:d.type,releaseDate:d.releaseDate,status:d.status}).isReleased){const ep=d.type==='anime'?d.allEpisodes?.[episode-1]:d.seasons?.find(s=>s.number===season)?.episodes?.find(e=>e.number===episode);if(d.type==='movie'){const playback=d.moviePlayback;sources=(playback?.sources||[playback?.source]).filter(s=>s&&(s.kind==='direct'||(s.kind==='embed'&&new URL(s.url).origin!==location.origin)))}else{let raw=ep&&releaseState({mediaType:'tv',episodeAirDate:ep.airDate}).isReleased?ep.playback_url:'';try{if(raw){const resolved=resolveVideoSource(raw,'auto',location.origin);if(resolved.kind==='direct'||['YouTube','Vimeo'].includes(resolved.provider))sources=[resolved]}}catch{}}}
 return hs('section',{className:'fx-wrap py-8 flex flex-col gap-5',children:[h('h1',{className:'font-display text-3xl font-bold',children:d?.title||'Player'}),query.isLoading?h('div',{className:'aspect-video rounded-2xl fx-skeleton'}):sources.length?h(Players,{sources,title:d,season,episode},id):h('div',{className:'aspect-video glass rounded-2xl grid place-items-center',children:h('p',{className:'text-muted p-4',children:d?.upcoming?'Upcoming · Not released yet':'No compatible authorized playback source available.'})}),query.isError?h('button',{className:'btn-glass px-4 py-2 self-start',onClick:()=>query.refetch(),children:'Retry'}):null,d?h(Link,{to:`/${d.type==='tv'?'tv':d.type}/${id}`,className:'btn-glass px-4 py-2 self-start',children:'Back to details'}):null]});
}
