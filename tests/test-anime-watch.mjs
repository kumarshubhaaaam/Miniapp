import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const read=name=>readFileSync(new URL('../public/assets/'+name,import.meta.url),'utf8');
const js=read('WatchPage-local.js');
const between=(from,to)=>js.slice(js.indexOf(from),js.indexOf(to));

// ---------- frameXTV progress + resume ----------
const hookSrc=between('const FRAME_EVENT','function Players');
function frameEnv({resume=null,origin='https://site.test'}={}){
 const saved=[],posted=[],listeners=[];let cleanup;let now=1_000_000;
 const frameWindow={postMessage:(data,target)=>posted.push([data,target])};
 const win={addEventListener:(t,f)=>listeners.push([t,f]),removeEventListener:(t,f)=>{const i=listeners.findIndex(l=>l[1]===f);if(i>=0)listeners.splice(i,1)}};
 const R={useEffect(fn){cleanup=fn()}};
 const title={id:'frieren-2023',type:'anime',title:'Frieren',poster:'p',backdrop:'b',year:'2023'};
 const ctx={R,window:win,location:{origin},Date:{now:()=>now},saveProgress:x=>saved.push(x),getProgress:()=>resume,title,frameRef:{current:{contentWindow:frameWindow}},JSON,Number,Math};
 vm.runInNewContext(hookSrc+'\nuseFrameProgress(frameRef,true,title,2,5)',ctx);
 const send=(data,{source=frameWindow,origin:from='https://player.example.org'}={})=>listeners.filter(l=>l[0]==='message').forEach(l=>l[1]({data,source,origin:from}));
 return {saved,posted,listeners,send,frameWindow,stop:()=>cleanup&&cleanup(),tick:ms=>{now+=ms}};
}
const tick=(time,duration=1400)=>({event:'frameXTV:timeupdate',currentTime:time,duration});

test('timeupdate from our iframe is saved with season, episode, time and duration',()=>{
 const f=frameEnv();f.send(tick(42));
 assert.equal(f.saved.length,1);
 assert.deepEqual({...f.saved[0]},{id:'frieren-2023',mediaType:'anime',title:'Frieren',poster:'p',backdrop:'b',year:'2023',season:2,episode:5,timestamp:42,duration:1400,completed:false});
});
test('messages from another window, our own origin, an opaque origin or a non-https origin are ignored',()=>{
 const f=frameEnv();
 f.send(tick(42),{source:{postMessage(){}}});
 f.send(tick(42),{origin:'https://site.test'});
 f.send(tick(42),{origin:'null'});
 f.send(tick(42),{origin:'http://player.example.org'});
 f.send(tick(42),{origin:'https://player.example.org/path'});
 assert.equal(f.saved.length,0);assert.equal(f.posted.length,0);
});
test('other events and broken numbers are ignored; JSON string payloads work',()=>{
 const f=frameEnv();
 f.send({event:'frameXTV:play'});f.send({event:'frameXTV:timeupdate',currentTime:'x',duration:10});
 f.send({event:'frameXTV:timeupdate',currentTime:5,duration:0});f.send('not json');f.send(null);
 assert.equal(f.saved.length,0);
 f.send(JSON.stringify(tick(30)));assert.equal(f.saved.length,1);assert.equal(f.saved[0].timestamp,30);
});
test('saving is throttled to one write per 5 seconds and the last position is saved on leave',()=>{
 const f=frameEnv();f.send(tick(20));f.tick(1000);f.send(tick(21));assert.equal(f.saved.length,1);
 f.tick(6000);f.send(tick(27));assert.equal(f.saved.length,2);
 f.tick(1000);f.send(tick(28));f.stop();assert.equal(f.saved.at(-1).timestamp,28);assert.equal(f.listeners.length,0);
});
test('resume sends one seek to the origin that sent a valid message, and only at the start of the video',()=>{
 const resume={timestamp:300,duration:1400,completed:false};
 const f=frameEnv({resume});f.send(tick(0.4));f.send(tick(1));
 assert.equal(f.posted.length,1);assert.equal(f.posted[0][1],'https://player.example.org');
 assert.equal(f.posted[0][0].time,300);assert.equal(f.posted[0][0].type,'seek');
 const moved=frameEnv({resume});moved.send(tick(120));assert.equal(moved.posted.length,0);
 for(const bad of [{timestamp:10,duration:1400,completed:false},{timestamp:300,duration:1400,completed:true},{timestamp:1395,duration:1400,completed:false}]){
  const g=frameEnv({resume:bad});g.send(tick(0.5));assert.equal(g.posted.length,0,JSON.stringify(bad));
 }
});

// ---------- which episode plays, next / previous ----------
const logicSrc=between('const num=','function EpisodeNav');
const seasons=[
 {number:0,episodes:[{number:1,name:'Special',airDate:'2020-01-01'}]},
 {number:2,episodes:[{number:2,name:'B2',airDate:'2024-01-02'},{number:1,name:'B1',airDate:'2024-01-01'}]},
 {number:1,episodes:[{number:1,name:'A1',airDate:'2023-01-01'},{number:2,name:'A2',airDate:'2023-01-08'}]}
];
function logic({progress=null,future=new Set()}={}){
 const releaseState=({episodeAirDate})=>({isReleased:!future.has(episodeAirDate)});
 return vm.runInNewContext(logicSrc+'\n({playOrder,flatEpisode,startEpisode,watchUrl,aired})',{releaseState,latestProgress:()=>progress,Number,Math});
}
test('episodes are played season by season, specials last, never by flat index',()=>{
 const {playOrder}=logic();
 assert.deepEqual(Array.from(playOrder({seasons}),e=>e.season+'x'+e.episode),['1x1','1x2','2x1','2x2','0x1']);
});
test('old flat episode numbers map to season + episode, unknown ones fall back to season 1',()=>{
 const {flatEpisode}=logic();const d={seasons};
 assert.deepEqual({...flatEpisode(d,3)},{season:2,episode:1});
 assert.deepEqual({...flatEpisode(d,2)},{season:1,episode:2});
 assert.deepEqual({...flatEpisode(d,99)},{season:1,episode:99});
});
test('watch links: anime /watch/anime/<slug>/<season>/<episode>, tv /watch/<slug>/<season>/<episode>',()=>{
 const {watchUrl}=logic();
 assert.equal(watchUrl({type:'anime'},'frieren-2023',2,5),'/watch/anime/frieren-2023/2/5');
 assert.equal(watchUrl({type:'tv'},'show-2020',1,3),'/watch/show-2020/1/3');
});
test('a bare anime link starts at saved progress, else the first released episode',()=>{
 const d={id:'x',type:'anime',seasons};
 assert.deepEqual({...logic().startEpisode(d)},{season:1,episode:1});
 assert.deepEqual({...logic({progress:{season:2,episode:1,timestamp:200,completed:false}}).startEpisode(d)},{season:2,episode:1});
 // finished or too short a watch: begin again; an episode that no longer exists is ignored
 assert.deepEqual({...logic({progress:{season:1,episode:2,timestamp:200,completed:true}}).startEpisode(d)},{season:1,episode:1});
 assert.deepEqual({...logic({progress:{season:9,episode:9,timestamp:200,completed:false}}).startEpisode(d)},{season:1,episode:1});
 assert.deepEqual({...logic({future:new Set(['2023-01-01'])}).startEpisode(d)},{season:1,episode:2});
});

// ---------- Next / Previous / episode list / Back ----------
function nav({season,episode,future=new Set()}){
 const logicApi=logic({future});
 const src=between('function EpisodeNav','export default function Watch');
 const node=(tag,props)=>({tag,...props});
 const R={useState:v=>[v,()=>{}],useEffect(){}};
 const tree=vm.runInNewContext(logicSrc+src+'\nEpisodeNav({d,id,season,episode})',{R,h:node,hs:node,Link:'Link',SeasonSelector:'SeasonSelector',releaseState:({episodeAirDate})=>({isReleased:!future.has(episodeAirDate)}),latestProgress:()=>null,Number,Math,d:{type:'anime',seasons},id:'frieren-2023',season,episode});
 const walk=n=>n&&typeof n==='object'?[n,...[n.children].flat().flatMap(walk)]:[];
 const all=walk(tree);void logicApi;
 return {all,prev:all.find(x=>x['data-testid']==='watch-prev'),next:all.find(x=>x['data-testid']==='watch-next')};
}
test('Next and Previous cross season borders with season + episode links',()=>{
 let n=nav({season:1,episode:2});
 assert.equal(n.prev.to,'/watch/anime/frieren-2023/1/1');assert.equal(n.next.to,'/watch/anime/frieren-2023/2/1');
 n=nav({season:2,episode:1});
 assert.equal(n.prev.to,'/watch/anime/frieren-2023/1/2');assert.equal(n.next.to,'/watch/anime/frieren-2023/2/2');
});
test('first episode has no Previous link, the last one has no Next link',()=>{
 assert.equal(nav({season:1,episode:1}).prev.disabled,true);
 assert.equal(nav({season:0,episode:1}).next.disabled,true);
});
test('Next is disabled while the next episode has not aired and its chip is not a link',()=>{
 const n=nav({season:2,episode:1,future:new Set(['2024-01-02'])});
 assert.equal(n.next.disabled,true);assert.equal(n.next.to,undefined);
 const chip=n.all.find(x=>x.role==='listitem'&&x.title==='Episode 2 · Not released yet');
 assert.ok(chip&&chip['aria-disabled']==='true'&&chip.to===undefined);
});
test('the episode list shows the current season and marks the current episode',()=>{
 const n=nav({season:2,episode:1});
 const chips=n.all.filter(x=>x.role==='listitem');
 assert.deepEqual(chips.map(x=>x.children),[1,2]);
 assert.equal(chips[0]['aria-current'],'true');assert.equal(chips[1]['aria-current'],undefined);
 assert.ok(n.all.some(x=>x.tag==='SeasonSelector'));
});
test('Back to details returns to the anime page on the same season; legacy and unreleased cases are handled in the page',()=>{
 assert.match(js,/const back=d\?`\/\$\{d\.type==='tv'\?'tv':d\.type\}\/\$\{id\}\$\{d\.type!=='movie'&&season!==undefined&&!redirect\?'\?season='\+season:''\}`/);
 assert.match(js,/Not released yet/);assert.match(js,/playback\?\.reason==='unreleased'/);
 assert.match(js,/flatEpisode\(d,season\)/);assert.ok(!/allEpisodes/.test(js),'flat episode index is gone');
 assert.ok(!/e\.playable/.test(js),'episode requests no longer depend on a stored per-episode link');
});

// ---------- fullscreen + routes + links ----------
test('the anime player is the shared embed player: Fullscreen button, page-fullscreen hook and progress listener',()=>{
 const body=between('function EmbedPlayer','function Players');
 assert.match(body,/useFullscreen\(screen\)/);assert.match(body,/useFrameProgress\(frame,!!source\.events/);
 assert.match(read('nx-fullscreen.js'),/Telegram\.WebApp|tgApp/);
});
test('the anime watch route takes season and episode, and the links point at it',()=>{
 assert.match(read('index-GEh4lD6Z.js'),/route\("\/watch\/anime\/:anilistId\/:season\?\/:episode\?",\$m\)/);
 for(const file of ['ContinueWatchingCard-Kk1UhO13.js','HistoryPage-CeYwm_l-.js'])assert.match(read(file),/`\/watch\/anime\/\$\{e\.id\}\/\$\{e\.season \|\| 1\}\/\$\{e\.episode \|\| 1\}`/,file);
 const detail=read('AnimeDetailPage-C2z29DfR.js');
 assert.match(detail,/`\/watch\/anime\/\$\{e\}\/\$\{seasonNumber\}\/\$\{t\}`/);
 assert.ok(!/\/anime\/\$\{i\.id\}/.test(detail),'season buttons no longer navigate to /anime/<slug>-s2');
});
test('anime cards use the name slug from the API (never an nx id when a slug exists)',async()=>{
 globalThis.location={origin:'http://x'};
 const src=read('catalog.js').replace(/^import .*$/gm,'').replace(/export /g,'');
 const {card}=vm.runInNewContext(src+'\n({card})',{});
 const c=card({id:7,slug:'frieren-2023',media_type:'anime',title:'Frieren'});
 assert.equal(c.id,'frieren-2023');assert.equal(c.anilistId,'frieren-2023');assert.equal(c.type,'anime');
 const media=read('MediaCard-3tFX-5UT.js');assert.match(media,/`\/anime\/\$\{E\}`/);
});

// ---------- saved progress is per season ----------
test('anime progress is stored per season + episode; old season-less rows count as season 1',async()=>{
 const store=new Map();
 globalThis.window={dispatchEvent(){}, localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)}};
 globalThis.localStorage=window.localStorage;
 const wp=await import('../public/assets/watchProgress-DoNZTp1F.js');
 const row=(season,episode,timestamp)=>({id:'frieren-2023',mediaType:'anime',season,episode,timestamp,duration:1400});
 wp.l(row(1,1,100));wp.l(row(2,1,200));
 assert.equal(wp.s('anime','frieren-2023',1,1).timestamp,100);
 assert.equal(wp.s('anime','frieren-2023',2,1).timestamp,200);
 assert.equal(wp.r().length,2);
 store.set('framextv_watch_progress_v1',JSON.stringify([{id:'old',mediaType:'anime',episode:4,timestamp:50,duration:1400,updatedAt:Date.now()}]));
 assert.equal(wp.s('anime','old',1,4).timestamp,50);
 assert.equal(wp.s('anime','old',2,4),null);
});
