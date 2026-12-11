import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const js=readFileSync(new URL('../public/assets/WatchPage-local.js',import.meta.url),'utf8');
const css=readFileSync(new URL('../public/assets/readiness.css',import.meta.url),'utf8');
const fsSrc=readFileSync(new URL('../public/assets/nx-fullscreen.js',import.meta.url),'utf8');
const hookBody=fsSrc.slice(fsSrc.indexOf('export function tgApp')).replace(/export /g,'');
// Minimal hook runtime: state setters are recorded, effects are not run, callbacks are returned as-is.
function hookEnv({fullscreenEnabled,tg}){
 const log={calls:[],set:{}};const box={requestFullscreen:async()=>log.calls.push('real-enter')};
 const document={fullscreenEnabled,fullscreenElement:null,documentElement:{classList:{toggle(){},remove(){}}},addEventListener(){},removeEventListener(){}};
 const R={useState:v=>[v,x=>{log.set[String(v)]=x}],useEffect(){},useCallback:f=>f};
 const win={Telegram:tg?{WebApp:tg}:undefined};
 const api=vm.runInNewContext(hookBody+'\nuseFullscreen(boxRef)',{R,document,window:win,screen:{orientation:{lock:()=>Promise.resolve(),unlock(){}}},boxRef:{current:box}});
 return {api,log};
}
test('fullscreen uses the real API when the browser has it',async()=>{
 const {api,log}=hookEnv({fullscreenEnabled:true});await api.toggle();assert.deepEqual(log.calls,['real-enter']);
});
test('inside Telegram (no element fullscreen) it falls back to page + Telegram fullscreen',async()=>{
 const tg={initData:'x',isFullscreen:false,isVersionAtLeast:v=>v==='8.0',requestFullscreen:()=>{log.calls.push('tg-fullscreen')},disableVerticalSwipes:()=>{log.calls.push('tg-noswipe')}};
 const {api,log}=hookEnv({fullscreenEnabled:false,tg});await api.toggle();
 assert.deepEqual(log.calls,['tg-noswipe','tg-fullscreen']);assert.equal(log.set['false'],true);
});
test('plain browser without fullscreen support still gets page fullscreen',async()=>{
 const {api,log}=hookEnv({fullscreenEnabled:false});await api.toggle();assert.deepEqual(log.calls,[]);assert.equal(log.set['false'],true);
});
function embed(url,managed){
 const node=(tag,props)=>({tag,...props});
 const body=js.slice(js.indexOf('function EmbedPlayer'),js.indexOf('function Players'));
 const R={useState:v=>[v,()=>{}],useRef:()=>({current:null}),useEffect(){}};
 const tree=vm.runInNewContext(body+'\nEmbedPlayer({source})',{R,J:{Fragment:'fragment'},h:node,hs:node,useFullscreen:()=>({full:false,className:'',error:'',toggle(){},exit(){}}),source:{url,managed}});
 const walk=n=>n&&typeof n==='object'?[n,...[n.children].flat().flatMap(walk)]:[];
 return walk(tree);
}
test('managed players keep the share shield and a locked-down iframe, and still get a Fullscreen button',()=>{
 const nodes=embed('/api/embed/abcdefghijklmnopqrstuvwx',true);const iframe=nodes.find(x=>x.tag==='iframe');
 assert.equal(iframe.allowFullScreen,false);assert.match(iframe.allow,/fullscreen 'none'/);assert.equal(iframe.sandbox,'allow-scripts allow-same-origin allow-presentation');
 assert.ok(nodes.some(x=>x.className==='nx-watch-share-shield'));
 const button=nodes.find(x=>x.children==='Fullscreen');assert.ok(button);assert.ok(!button.disabled);
});
test('other embeds keep native fullscreen and also get the Fullscreen button',()=>{
 const nodes=embed('/api/embed/abcdefghijklmnopqrstuvwx',false);assert.equal(nodes.find(x=>x.tag==='iframe').allowFullScreen,true);
 assert.ok(nodes.some(x=>x.children==='Fullscreen'));assert.ok(!nodes.some(x=>x.className==='nx-watch-share-shield'));
});
test('the player never receives a provider URL, only a same-origin token link',()=>{
 assert.match(js,/startsWith\('\/api\/embed\/'\)/);assert.ok(!/hdplay4u/.test(js));
});
test('rounded search form owns the focus treatment',()=>{const search=readFileSync(new URL('../public/assets/SearchPage-local.js',import.meta.url),'utf8');assert.match(search,/nx-search-form/);assert.match(search,/nx-search-input/);assert.match(css,/\.nx-search-form:focus-within/);assert.match(css,/\.nx-search-input:focus-visible\{outline:none!important;box-shadow:none!important/);});
