import config from "./config.js";
import {prepareImage,prepareVisible} from "./readiness.js";

export async function request(path, params = {}, signal) {
  const url = new URL(config.apiBase + path, location.origin);
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") url.searchParams.set(key, value);
  }
  const controller = new AbortController(); const abort=()=>controller.abort();
  if(signal?.aborted)abort(); else signal?.addEventListener("abort",abort,{once:true});
  const timer=setTimeout(abort,8000);try {
    const response=await fetch(url,{signal:controller.signal,headers:{Accept:"application/json"}});
    if(!response.ok)throw new Error(response.status===404?"Title not found":"Catalog temporarily unavailable");
    return await response.json();
  }finally{clearTimeout(timer);signal?.removeEventListener("abort",abort)}
}

export function card(row) {
  const type = row.media_type === "series" ? "tv" : row.media_type;
  const id = row.slug || "nx" + row.id;   // movie-name link, e.g. pushpa-2-the-rule-2024
  return {id, type, anilistId: type === "anime" ? id : undefined,
    title: row.title, originalTitle: row.original_title, overview: row.description,
    poster: row.poster_url || undefined, backdrop: row.backdrop_url || undefined,
    logo:row.logo_url || undefined, year: row.year ? String(row.year) : undefined,
    releaseDate:row.effective_release || row.release_date,
    rating: row.rating != null ? Number(row.rating).toFixed(1) : undefined, genres:row.genres || [], upcoming:!!row.upcoming};
}

const genreNames = {28:"Action",12:"Adventure",16:"Animation",35:"Comedy",80:"Crime",18:"Drama",14:"Fantasy",27:"Horror",9648:"Mystery",10749:"Romance",878:"Science Fiction",53:"Thriller",10759:"Action & Adventure",10765:"Sci-Fi & Fantasy",10751:"Family",10768:"War & Politics"};
export async function discover(options, signal) {
  const {category, type, genre, sort, minRating, minScore, seasonYear, year, query, page, section, status, season} = options;
  const order = /\.asc$/.test(sort || "") ? "oldest" : /rating|vote_average|SCORE/i.test(sort || "") || ["trending","top_rated"].includes(category) ? "rating" :
    /newest|date|START_DATE/.test(sort || "") || ["now_playing","new_releases","on_the_air"].includes(category) ? "newest" : "order";
  const rows = await request("/titles", {media_type:type === "tv" ? "series" : type === "all" ? undefined : type,
    q:query, sort:order, section, upcoming:category === "upcoming" ? true : ["trending","popular","now_playing","new_releases","top_rated"].includes(category) ? false : undefined, genre:genreNames[genre] || genre, min_rating:minRating ?? (minScore ? minScore/10 : undefined),
    year:year || seasonYear, release_status:status || (category === "airing" ? "RELEASING" : undefined), season,
    page:page || 1, size:Math.min(100, Math.max(1, Number(options.perPage)||24))}, signal);
  return {success:true, page:rows.page, totalResults:rows.total, totalPages:Math.ceil(rows.total/rows.size), results:rows.items.map(card)};
}

export async function home(signal) {
  let early=null;try{early=window.__nxHome;window.__nxHome=null}catch{}
  let payload=null;
  if(early){try{const r=await early;if(r&&r.ok)payload=await r.json()}catch{}}
  const {sections,settings} = payload&&payload.sections?payload:await request("/home", {}, signal);
  const hero = sections.find(section => section.source === "hero")?.items.map(card) || [];
  prepareImage(hero[0]?.backdrop||hero[0]?.poster);
  return {hero, settings, sections:sections.filter(section => section.source !== "hero" && section.items.length).map(section =>
    ({id:section.id, title:section.name, source:section.source, data:{success:true,results:section.items.map(card)}}))};
}

function trailer(url) {
  if (!url) return;
  let parsed; try {parsed = new URL(url);} catch {return;}
  const host = parsed.hostname;
  const key = host === "youtu.be" ? parsed.pathname.slice(1) :
    ["www.youtube.com","youtube.com","www.youtube-nocookie.com","m.youtube.com"].includes(host) ?
    (parsed.pathname === "/watch" ? parsed.searchParams.get("v") : parsed.pathname.match(/^\/embed\/([^/]+)$/)?.[1]) : undefined;
  if (/^[\w-]{11}$/.test(key || "")) return {key,site:"YouTube",type:"Trailer",official:true};

}

export async function details(id,type,signal,options={}) {
  if (!/^(?:nx[1-9]\d*|[a-z0-9][a-z0-9-]{0,127})$/.test(id)) throw new Error("Title not found");
  const ref = encodeURIComponent(id);
  const [row, related] = await Promise.all([request("/titles/"+ref,{},signal), options.watch?Promise.resolve([]):request("/titles/"+ref+"/related",{},signal)]);
  const item = card(row);
  if (type && item.type !== type) throw new Error("Title not found");
  const video = trailer(row.trailer_url);
  const seasons = (row.seasons || []).map(s => ({...s, id:`${id}-s${s.number}`, name:s.name || "Season "+s.number, episodeCount:(s.episodes || []).length,
    episodes:(s.episodes || []).map(ep=>({...ep,id:`${id}-s${s.number}-e${ep.number}`,name:ep.title,overview:ep.description,still:ep.image_url,airDate:ep.air_date}))}));
  const episodes = seasons.flatMap(s=>(s.episodes || []).map(ep=>({...ep,season:s.number})));
  if(!options.watch) await prepareVisible([item.backdrop||item.poster,item.poster,item.logo,...(row.credits||[]).slice(0,4).map(c=>c.profile_url)],signal);
  return {...item, status:row.upcoming ? "NOT_YET_RELEASED" : row.release_status, tagline:row.tagline, runtime:row.runtime, voteCount:row.vote_count, countdownEnabled:row.countdown_enabled!==false, certification:row.certification, imdbId:row.imdb_id, languages:row.languages||[], countries:row.production_countries||[], studios:row.production_companies||[], crew:row.crew||[], creators:row.creators||[],
    trailer:video, videos:video?[video]:[], playback:row.upcoming ? "" : row.playback_url, seasons, allEpisodes:episodes,
    numberOfSeasons:seasons.length, numberOfEpisodes:episodes.length, episodes:episodes.length,
    cast:row.credits?.length?row.credits.map((c,i)=>({...c,id:`${id}-cast-${i}`,profile:c.profile_url})):(row.cast || []).map((name,i)=>({name,id:`${id}-cast-${i}`})),
    recommendations:related.flatMap(s=>s.items.map(card))};
}
