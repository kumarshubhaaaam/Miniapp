const cache=new Map();
export function prepareImage(url,ms=3500){
 if(!url||typeof Image==='undefined')return Promise.resolve(false);
 if(cache.has(url))return cache.get(url);
 const promise=new Promise(resolve=>{const img=new Image();let done=false;const finish=ok=>{if(done)return;done=true;clearTimeout(timer);img.onload=img.onerror=null;resolve(ok);if(!ok)cache.delete(url)};const timer=setTimeout(()=>finish(false),ms);img.onload=()=>{if(img.decode)img.decode().then(()=>finish(true),()=>finish(false));else finish(true)};img.onerror=()=>finish(false);img.src=url;if(img.complete&&img.naturalWidth)img.onload()});
 cache.set(url,promise);if(cache.size>96)cache.delete(cache.keys().next().value);return promise;
}
export async function prepareVisible(urls,signal){
 if(signal?.aborted)throw new DOMException('Cancelled','AbortError');
 const jobs=[...new Set(urls.filter(Boolean))].slice(0,14).map(url=>prepareImage(url));
 if(typeof document!=='undefined'&&document.fonts)jobs.push(Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,1800))]));
 await Promise.allSettled(jobs);if(signal?.aborted)throw new DOMException('Cancelled','AbortError');
}
