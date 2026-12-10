import test from 'node:test';
import assert from 'node:assert/strict';
import {startHeroTrailer, validTrailerKey, supportsHeroTrailer} from '../public/assets/hero-trailer-runtime.js';
const flush=()=>new Promise(resolve=>setImmediate(resolve));
function setup(opts={}) {
  let frame, player, events, destroyed=0, muted=0, unmuted=0, played=0;
  const host={style:{},append(el){frame=el;}};
  globalThis.window={location:{origin:'http://127.0.0.1:8099'}};
  globalThis.document={createElement(){return {style:{},attrs:{},setAttribute(k,v){this.attrs[k]=v},addEventListener(k,v){this[k]=v},remove(){this.removed=true}}}};
  const YT={Player:class {constructor(el,config){events=config.events;player=this;} destroy(){destroyed++} mute(){muted++} unMute(){unmuted++} playVideo(){played++}}};
  const seen=[];
  const controller=startHeroTrailer({host,videoKey:'dQw4w9WgXcQ',getMuted:()=>true,onVisible:v=>seen.push(v),getAPI:()=>Promise.resolve(YT),...opts});
  return {host,seen,controller,get frame(){return frame},get player(){return player},get events(){return events},get destroyed(){return destroyed},get muted(){return muted},get unmuted(){return unmuted},get played(){return played}};
}
test('validates video IDs',()=>{assert.equal(validTrailerKey('abc123ABC_-'),true);assert.equal(validTrailerKey('../bad'),false)});
test('only PLAYING reveals, and error immediately removes player',async()=>{const s=setup();await flush();assert.equal(s.host.style.visibility,'hidden');assert.equal(s.frame.referrerPolicy,'strict-origin-when-cross-origin');s.events.onReady({target:s.player});assert.equal(s.played,1);assert.equal(s.muted,1);assert.deepEqual(s.seen,[]);s.events.onStateChange({data:3,target:s.player});assert.deepEqual(s.seen,[]);s.events.onStateChange({data:1,target:s.player});assert.deepEqual(s.seen,[true]);assert.equal(s.host.style.visibility,'visible');s.events.onError({data:153});assert.deepEqual(s.seen,[true,false]);assert.equal(s.host.style.visibility,'hidden');assert.equal(s.frame.removed,true);assert.equal(s.destroyed,1)});
test('configuration error before playing never reveals the iframe',async()=>{const s=setup();await flush();s.events.onError({data:153});s.events.onStateChange({data:1,target:s.player});assert.deepEqual(s.seen,[false]);assert.equal(s.frame.removed,true)});
test('autoplay blocked falls back',async()=>{const s=setup();await flush();s.events.onAutoplayBlocked();assert.deepEqual(s.seen,[false]);assert.equal(s.host.style.visibility,'hidden')});
test('network or script failure stays on backdrop',async()=>{const s=setup({getAPI:()=>Promise.reject(new Error('offline'))});await flush();assert.deepEqual(s.seen,[false]);assert.equal(s.frame,undefined)});
test('timeout without confirmed playback stays on backdrop',async()=>{const s=setup({timeout:10});await new Promise(r=>setTimeout(r,30));assert.deepEqual(s.seen,[false]);assert.equal(s.frame.removed,true)});
test('stopping while API loads prevents stale player creation',async()=>{let resolve;const s=setup({getAPI:()=>new Promise(r=>resolve=r)});await flush();s.controller.stop();resolve({Player:class {constructor(){throw Error('must not construct')}}});await flush();assert.equal(s.frame,undefined);assert.deepEqual(s.seen,[])});
test('mute toggle works and cleanup ignores late events',async()=>{const s=setup();await flush();s.events.onStateChange({data:1,target:s.player});s.controller.setMuted(false);assert.equal(s.unmuted,1);s.controller.stop();s.events.onStateChange({data:1,target:s.player});assert.deepEqual(s.seen,[true]);assert.equal(s.destroyed,1)});

test('starts at 15 seconds with no fixed end parameter',async()=>{const s=setup();await flush();const url=new URL(s.frame.src);assert.equal(url.searchParams.get('start'),'15');assert.equal(url.searchParams.has('end'),false);s.controller.stop()});
test('short trailers can start from zero',async()=>{const s=setup();await flush();let seek;s.player.getDuration=()=>10;s.player.seekTo=(value)=>seek=value;s.events.onReady({target:s.player});assert.equal(seek,0);assert.equal(s.played,1);s.controller.stop()});

test('background trailer requests hidden controls and does not take pointer input',async()=>{const s=setup();await flush();const url=new URL(s.frame.src);for(const [key,value] of Object.entries({controls:'0',disablekb:'1',fs:'0',autoplay:'1',loop:'1',playsinline:'1'}))assert.equal(url.searchParams.get(key),value);assert.equal(s.frame.style.pointerEvents,'none');assert.equal(s.frame.tabIndex,-1);s.controller.stop()});

test('touch tablets with desktop width use the poster, fine-pointer desktop retains autoplay',()=>{
 const win=(matches)=>({matchMedia:q=>({matches:matches.includes(q)})});
 const desktop=['(min-width: 768px)','(hover: hover) and (pointer: fine)'];
 assert.equal(supportsHeroTrailer(win(desktop),{maxTouchPoints:0}),true);
 assert.equal(supportsHeroTrailer(win([...desktop,'(any-pointer: coarse)']),{maxTouchPoints:0}),false);
 assert.equal(supportsHeroTrailer(win(desktop),{maxTouchPoints:5}),false);
 assert.equal(supportsHeroTrailer(win(['(min-width: 768px)']),{maxTouchPoints:5}),false);
 assert.equal(supportsHeroTrailer(win(desktop),{connection:{saveData:true}}),false);
 assert.equal(supportsHeroTrailer(win([...desktop,'(prefers-reduced-motion: reduce)']),{}),false);
});
