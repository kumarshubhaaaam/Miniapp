import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const js=readFileSync(new URL('../public/assets/WatchPage-local.js',import.meta.url),'utf8');
const players=js.slice(js.indexOf('function Players'),js.indexOf('function validSource'));
const src=[{kind:'embed',url:'https://primary.example.org/embed/1'},{kind:'embed',url:'https://backup.example.org/embed/1'}];
function fixture(selected=null,sources=src){
 const changes=[]; let i=0;
 const R={useState(v){const n=i++;return [n===0?selected:v,x=>changes.push([n,x])]},useRef:v=>({current:v}),useCallback:f=>f};
 const node=(tag,props)=>({tag,...props});
 const tree=vm.runInNewContext(players+'\nPlayers({sources,title:{}})',{R,J:{Fragment:'fragment'},h:node,hs:node,EmbedPlayer:'embed',NativePlayer:'native',sources});
 return {changes,player:tree.tag==='fragment'?tree.children[0]:tree};
}
test('failed primary selects configured backup',()=>{const f=fixture();f.player.onFailure();assert.ok(f.changes.some(([i,v])=>i===0&&v===src[1].url));});
test('failed final server does not loop back',()=>{const f=fixture(src[1].url);f.player.onFailure();assert.equal(f.changes.length,0);});
test('single source failure does not invent backup',()=>{const f=fixture(null,[src[0]]);f.player.onFailure();assert.equal(f.changes.length,0);});
test('iframe timeout is bounded and loaded frames do not trigger failure',()=>{assert.match(js,/v==='loading'\?'slow':v\),6000/);assert.match(js,/state==='slow'\|\|state==='error'\)onFailure/);});
