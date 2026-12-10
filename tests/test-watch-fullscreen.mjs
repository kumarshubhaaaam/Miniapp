import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const js=readFileSync(new URL('../public/assets/WatchPage-local.js',import.meta.url),'utf8');
const css=readFileSync(new URL('../public/assets/readiness.css',import.meta.url),'utf8');
function fixture(url,full=false){
 const calls=[];const screen={requestFullscreen:async()=>calls.push('enter')};
 const doc={fullscreenEnabled:true,fullscreenElement:full?screen:null,exitFullscreen:async()=>calls.push('exit'),addEventListener(){},removeEventListener(){}};
 const node=(tag,props)=>({tag,...props});let index=0;
 const R={useState(v){index++;return [index===3?full:v,()=>{}]},useRef:()=>({current:screen}),useEffect(){}};
 const body=js.slice(js.indexOf('function blocksInlineShare'),js.indexOf('function Players'));
 const tree=vm.runInNewContext(body+'\nEmbedPlayer({source:{url}})',{R,J:{Fragment:'fragment'},h:node,hs:node,URL,url,document:doc});
 const walk=n=>n&&typeof n==='object'?[n,...[n.children].flat().flatMap(walk)]:[];
 return {nodes:walk(tree),calls,screen};
}
test('managed fullscreen retains the shield in the parent and preserves sandbox',async()=>{
 const f=fixture('https://hdplay4u.tv/example');const iframe=f.nodes.find(x=>x.tag==='iframe');
 assert.equal(iframe.allowFullScreen,false);assert.match(iframe.allow,/fullscreen 'none'/);assert.equal(iframe.sandbox,'allow-scripts allow-same-origin allow-presentation');
 const parent=f.nodes.find(x=>x.className?.includes('nx-watch-managed-fullscreen'));assert.ok(parent.children.some(x=>x?.className==='nx-watch-share-shield'));
 await f.nodes.find(x=>x.children==='Fullscreen').onClick();assert.deepEqual(f.calls,['enter']);
 const full=fixture('https://hdplay4u.tv/example',true);await full.nodes.find(x=>x.children==='Exit fullscreen').onClick();assert.deepEqual(full.calls,['exit']);
});
test('other embeds retain original fullscreen permissions',()=>{const f=fixture('https://example.com/embed');assert.equal(f.nodes.find(x=>x.tag==='iframe').allowFullScreen,true);assert.ok(!f.nodes.some(x=>x.children==='Fullscreen'));});
test('rounded search form owns the focus treatment',()=>{const search=readFileSync(new URL('../public/assets/SearchPage-local.js',import.meta.url),'utf8');assert.match(search,/nx-search-form/);assert.match(search,/nx-search-input/);assert.match(css,/\.nx-search-form:focus-within/);assert.match(css,/\.nx-search-input:focus-visible\{outline:none!important;box-shadow:none!important/);});
