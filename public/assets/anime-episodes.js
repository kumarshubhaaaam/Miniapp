// One canonical identity per episode. Legacy one-number links use original catalog order.
export function episodePairs(title){
 return (title?.seasons||[]).flatMap(s=>(s.episodes||[]).map(e=>({...e,season:s.number})));
}
export function orderedEpisodes(title){
 return episodePairs(title).sort((a,b)=>a.season-b.season||a.number-b.number);
}
export function findEpisode(title,season,episode){
 return episodePairs(title).find(e=>e.season===season&&e.number===episode);
}
export function animeWatchPath(id,season,episode){return `/watch/anime/${id}/${season}/${episode}`}
export function legacyEpisode(title,index=1){
 const safe=Number.isSafeInteger(index)&&index>0?index:1;
 return episodePairs(title)[safe-1]||{season:1,number:safe};
}

// The expected origin is represented by a digest so the playback JSON never
// contains an external URL. Only the authenticated iframe can report progress.
export async function originDigest(origin){
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(origin));
 return Array.from(new Uint8Array(bytes),x=>x.toString(16).padStart(2,'0')).join('');
}
export function bindEmbedProgress({win,frame,expectedDigest,resume,onSave,now=Date.now,digest=originDigest}){
 let active=true,lastSaved=0,latest=null,pending=resume&&!resume.completed&&resume.timestamp>15?resume.timestamp:null;
 let requestedAt=null,originCheck=null,checkedOrigin=null;
 const flush=()=>{if(latest){onSave(latest);lastSaved=now()}};
 const onMessage=async event=>{
  if(!active||!frame.contentWindow||event.source!==frame.contentWindow||typeof event.origin!=='string'||!event.origin.startsWith('https://'))return;
  const data=event.data;
  if(!data||typeof data!=='object'||(data.event!=='frameXTV:timeupdate'&&data.type!=='frameXTV:timeupdate'))return;
  const {currentTime,duration}=data;
  if(typeof currentTime!=='number'||typeof duration!=='number'||!Number.isFinite(currentTime)||!Number.isFinite(duration)||duration<=0||currentTime<0||currentTime>duration+1)return;
  if(checkedOrigin!==event.origin){checkedOrigin=event.origin;originCheck=Promise.resolve().then(()=>digest(event.origin)).catch(()=>null)}
  const check=originCheck;
  if(await check!==expectedDigest||!active||event.source!==frame.contentWindow)return;
  if(pending!==null){
   if(pending>=duration-10||Math.abs(currentTime-pending)<=5){pending=null}
   else if(requestedAt===null){
    requestedAt=now();
    // Include both common command keys; the provider contract is seek {time}.
    frame.contentWindow.postMessage({type:'seek',action:'seek',time:pending},event.origin);
    return;
   }else if(now()-requestedAt<10000){return}
   else {pending=null}
  }
  latest={timestamp:Math.min(currentTime,duration),duration};
  if(now()-lastSaved>=5000||currentTime>=duration*0.92)flush();
 };
 win.addEventListener('message',onMessage);
 win.addEventListener('pagehide',flush);
 return ()=>{active=false;win.removeEventListener('message',onMessage);win.removeEventListener('pagehide',flush);flush()};
}
