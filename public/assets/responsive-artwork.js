// Only transform the canonical TMDB image CDN; arbitrary provider URLs stay intact.
export function posterSrcSet(src){
 if(typeof src!=='string')return undefined;
 try{const u=new URL(src);if(u.origin!=='https://image.tmdb.org'||!/^\/t\/p\/(?:original|w\d+)\/[^/]+$/.test(u.pathname))return undefined;
 return [92,154,185,342,500,780].map(w=>`${u.origin}${u.pathname.replace(/\/t\/p\/[^/]+\//,`/t/p/w${w}/`)}${u.search} ${w}w`).join(', ')}catch{return undefined}
}
export const posterSizes='auto, (min-width: 1600px) 220px, (min-width: 1024px) 200px, (min-width: 768px) 180px, (min-width: 420px) 160px, 44vw';
