// Global defaults; per-title Trailer URL parameters override these settings.
export const highlightDefaults = Object.freeze({ mode: 'smart', start: 20, length: 20 });
const MAX = 86400;
export function seconds(value) {
  if (typeof value === 'number') return Number.isInteger(value) && value >= 0 && value <= MAX ? value : undefined;
  if (typeof value !== 'string' || !value.trim()) return undefined;
  if (/^\d+$/.test(value)) return seconds(Number(value));
  const m = value.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/i);
  if (!m || !m.slice(1).some(Boolean)) return undefined;
  return seconds(Number(m[1]||0)*3600+Number(m[2]||0)*60+Number(m[3]||0));
}
export function parseHighlight(url) {
  let u; try { u = new URL(url); } catch { return {}; }
  if (u.protocol !== 'https:' || !['youtube.com','www.youtube.com','m.youtube.com','youtu.be','www.youtube-nocookie.com'].includes(u.hostname)) return {};
  const raw=u.searchParams.get('nx_mode');
  const start=seconds(u.searchParams.get('start')??u.searchParams.get('t'));
  const end=seconds(u.searchParams.get('end'));
  const mode=['smart','manual','full','backdrop'].includes(raw)?raw:((start!==undefined||end!==undefined)?'manual':undefined);
  return {mode,start,end};
}
export function resolveHighlight(options={},duration=0) {
  const mode=options.mode||highlightDefaults.mode;
  const total=Number.isFinite(duration)&&duration>0?duration:undefined;
  if(mode==='backdrop')return {mode,enabled:false};
  if(mode==='full')return {mode,enabled:true,start:0};
  const length=Math.max(1,seconds(highlightDefaults.length)||20);
  let start=mode==='manual'?(seconds(options.start)??0):(seconds(highlightDefaults.start)??20);
  if(mode==='smart'&&total!==undefined) start=Math.min(start,Math.max(0,Math.floor(total-length)));
  let end=mode==='manual'?(seconds(options.end)??start+length):start+length;
  if(total!==undefined)end=Math.min(end,total);
  if(end<=start || (total!==undefined&&start>=total))return {mode,enabled:false};
  return {mode,enabled:true,start,end};
}
