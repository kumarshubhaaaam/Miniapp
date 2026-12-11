import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const js=readFileSync(new URL('../public/assets/WatchPage-local.js',import.meta.url),'utf8');
const intro=readFileSync(new URL('../public/assets/MovieIntro-local.js',import.meta.url),'utf8');
const wrapper=js.slice(js.indexOf('function MoviePlayers'),js.indexOf('function validSource'));
const h=(tag,props)=>({tag,...props});
function gate(complete){const changes=[];const R={useState:()=>[complete,v=>changes.push(v)],useCallback:f=>f};const node=vm.runInNewContext(wrapper+'\nMoviePlayers({title:{type:"movie"},sources:[1]})',{R,h,Players:'player',MovieIntro:'intro'});return {node,changes}}
test('movie player is not mounted until intro completes',()=>{const {node,changes}=gate(false);assert.equal(node.tag,'intro');node.onComplete();assert.deepEqual(changes,[true]);assert.equal(gate(true).node.tag,'player');assert.equal(gate(true).node.autoStart,true)});
test('only movies use the intro gate, not TV or anime',()=>{assert.match(js,/sources\.length\?h\(isMovie\?MoviePlayers:Players/)});
test('intro selects HD for constrained connections and UHD for large displays',()=>{const select=intro.slice(intro.indexOf('function preferredIntro'),intro.indexOf('export default'));const choose=(width,connection)=>vm.runInNewContext(select+'\npreferredIntro()',{UHD:'4k',HD:'hd',window:{screen:{width,height:500},devicePixelRatio:1},navigator:{connection}});assert.equal(choose(3840,{effectiveType:'4g'}),'4k');assert.equal(choose(3840,{saveData:true}),'hd');assert.equal(choose(3840,{effectiveType:'3g'}),'hd');assert.equal(choose(1280,{}),'hd')});
test('intro has completion, skip, sound permission and timeout paths',()=>{assert.match(intro,/onEnded:finish/);assert.match(intro,/onClick:finish,children:'Skip intro'/);assert.match(intro,/NotAllowedError/);assert.match(intro,/Play intro with sound/);assert.match(intro,/setTimeout\(finish,12000\)/);assert.match(intro,/if\(src===UHD\).*setSrc\(HD\)/)});
