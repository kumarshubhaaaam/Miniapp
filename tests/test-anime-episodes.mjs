import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
const source=readFileSync(new URL('../public/assets/anime-episodes.js',import.meta.url),'utf8');
const url='data:text/javascript;base64,'+Buffer.from(source).toString('base64');
const {findEpisode,orderedEpisodes,legacyEpisode,animeWatchPath,bindEmbedProgress,originDigest}=await import(url);
const title={seasons:[{number:1,episodes:[{number:1,name:'S1'},{number:3}]},{number:2,episodes:[{number:1,name:'S2'},{number:2}]}]};
test('season and episode form a unique identity; old index maps to real pair',()=>{
 assert.equal(findEpisode(title,2,1).name,'S2');assert.equal(findEpisode(title,1,2),undefined);
 assert.deepEqual(orderedEpisodes(title).map(e=>[e.season,e.number]),[[1,1],[1,3],[2,1],[2,2]]);
 assert.equal(animeWatchPath('demo',legacyEpisode(title,3).season,legacyEpisode(title,3).number),'/watch/anime/demo/2/1');
});
function fixture(resume){
 const handlers=new Map(),saves=[],commands=[];let time=100000;
 const frame={contentWindow:{postMessage:(...args)=>commands.push(args)}};
 const win={addEventListener:(name,fn)=>handlers.set(name,fn),removeEventListener:(name)=>handlers.delete(name)};
 const cleanup=bindEmbedProgress({win,frame,expectedDigest:'trusted',resume,onSave:row=>saves.push(row),now:()=>time,digest:async origin=>origin==='https://trusted.example.org'?'trusted':'wrong'});
 const send=(currentTime,duration,overrides={})=>handlers.get('message')({source:frame.contentWindow,origin:'https://trusted.example.org',data:{event:'frameXTV:timeupdate',currentTime,duration},...overrides});
 return {send,saves,commands,cleanup,handlers,advance:ms=>time+=ms};
}
test('only the expected origin and iframe can save finite playback progress',async()=>{
 const f=fixture();await f.send(15,100,{source:{}});await f.send(15,100,{origin:'https://evil.example.org'});await f.send(NaN,100);await f.send(20,0);await f.send(200,100);assert.equal(f.saves.length,0);
 await f.send(30,100);assert.deepEqual(f.saves,[{timestamp:30,duration:100}]);
 await f.send(32,100);assert.equal(f.saves.length,1);f.advance(5001);await f.send(40,100);assert.equal(f.saves.at(-1).timestamp,40);f.cleanup();assert.equal(f.handlers.size,0);
});
test('resume uses a validated target origin and does not overwrite progress with start time',async()=>{
 const f=fixture({timestamp:55,completed:false});await f.send(0,100,{origin:'https://evil.example.org'});assert.equal(f.commands.length,0);
 await f.send(0,100);assert.equal(f.commands[0][0].type,'seek');assert.equal(f.commands[0][0].time,55);assert.equal(f.commands[0][1],'https://trusted.example.org');assert.equal(f.saves.length,0);
 await f.send(2,100);assert.equal(f.saves.length,0);await f.send(55,100);assert.deepEqual(f.saves,[{timestamp:55,duration:100}]);
});
test('progress storage separates anime seasons and migrates old flat nx records',async()=>{
 const storage=new Map();globalThis.localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)};globalThis.window={localStorage,dispatchEvent(){}};
 const progressSource=readFileSync(new URL('../public/assets/watchProgress-DoNZTp1F.js',import.meta.url),'utf8').replace('"./anime-episodes.js"',JSON.stringify(url));
 const progress=await import('data:text/javascript;base64,'+Buffer.from(progressSource).toString('base64'));
 const seed={id:'nx5',mediaType:'anime',episode:3,season:1,timestamp:30,duration:100,updatedAt:Date.now()};localStorage.setItem('framextv_watch_progress_v1',JSON.stringify([seed]));
 progress.normalizeAnimeProgress({...title,type:'anime',id:'demo',legacyId:'nx5'});
 assert.equal(progress.s('anime','demo',2,1).timestamp,30);assert.equal(progress.s('anime','demo',1,1),null);
 progress.l({...seed,id:'demo',season:1,episode:1,timestamp:20});assert.equal(progress.s('anime','demo',1,1).timestamp,20);assert.equal(progress.s('anime','demo',2,1).timestamp,30);
 delete globalThis.localStorage;delete globalThis.window;
});
test('origin digest is SHA-256 of exact origin',async()=>{assert.equal(await originDigest('https://framextv.fun'),'641483d261566fcf347ff997df3221b4580d7dcf7c0b17fa8ca6b802f5cd397c')});
