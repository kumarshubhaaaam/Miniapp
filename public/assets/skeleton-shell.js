// Single source of truth for every loading skeleton (first paint, route change, home data, player).
// Pure HTML strings: no React/network needed, so it can be painted instantly and reused everywhere.
const b=(c,s)=>`<i class="fx-skeleton ${c}"${s?` style="${s}"`:''}></i>`;
const card=()=>`<div class="nx-sk-card">${b('nx-sk-poster')}<div class="nx-sk-lines">${b('nx-sk-l1')}${b('nx-sk-l2')}</div></div>`;
const cards=n=>Array.from({length:n},card).join('');
const rail=(w=44)=>`<div class="nx-sk-rail"><div class="nx-sk-rail-head">${b('nx-sk-rail-title',`width:${w}%`)}${b('nx-sk-pill')}</div><div class="nx-sk-row">${cards(8)}</div></div>`;
const hero=()=>`<div class="nx-sk-hero">${b('nx-sk-hero-bg')}<div class="nx-sk-hero-body fx-wrap">${b('nx-sk-badge')}${b('nx-sk-h1')}${b('nx-sk-meta')}${b('nx-sk-desc')}<div class="nx-sk-btns">${b('nx-sk-btn')}${b('nx-sk-btn nx-sk-btn2')}</div></div></div>`;
export const header=()=>`<div class="nx-sk-header"><div class="fx-wrap nx-sk-header-in">${b('nx-sk-logo')}<span class="nx-sk-spacer"></span>${b('nx-sk-nav')}${b('nx-sk-nav')}${b('nx-sk-nav')}${b('nx-sk-search')}</div></div>`;
export const railsHTML=(n=4)=>Array.from({length:n},(_,i)=>rail(i%2?36:48)).join('');
const home=()=>`${hero()}<div class="fx-wrap nx-sk-stack">${railsHTML(4)}</div>`;
const grid=()=>`<div class="fx-wrap nx-sk-page"><div class="nx-sk-bar">${b('nx-sk-chip')}${b('nx-sk-chip')}${b('nx-sk-chip')}${b('nx-sk-chip nx-sk-chip-w')}</div><div class="nx-sk-grid">${cards(14)}</div></div>`;
const detail=()=>`${hero()}<div class="fx-wrap nx-sk-stack">${rail(30)}${rail(40)}</div>`;
const watch=()=>`<div class="fx-wrap nx-sk-watch"><div class="nx-sk-watch-in">${b('nx-sk-back')}<div class="nx-sk-watch-head"><div class="nx-sk-watch-titles">${b('nx-sk-eyebrow')}${b('nx-sk-wtitle')}${b('nx-sk-wmeta')}</div>${b('nx-sk-wposter')}</div>${player()}<div class="nx-sk-ctrl">${b('nx-sk-cbtn')}${b('nx-sk-cbtn')}${b('nx-sk-cbtn')}</div><div class="nx-sk-info">${b('nx-sk-il1')}${b('nx-sk-il2')}${b('nx-sk-il3')}</div></div></div>`;
export const player=()=>`<div class="nx-sk-player">${b('nx-sk-player-bg')}<span class="nx-sk-play"><svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></span></div>`;
export function kindOf(path=location.pathname){
 const p=path.replace(/\/+$/,'')||'/';
 if(p==='/')return'home';
 if(/^\/watch\//.test(p))return'watch';
 if(/^\/(movie|tv|anime)\/[^/]+/.test(p))return'detail';
 return'grid';
}
// All variants are emitted; CSS shows the one matching data-sk, so the server (or bootstrap) only flips an attribute.
export const shellHTML=(kind='home',{withHeader=false}={})=>`<div class="nx-sk nx-sk-all" data-sk="${kind}" role="status" aria-busy="true" aria-label="Loading">${withHeader?header():''}<div class="nx-sk-v nx-sk-home">${home()}</div><div class="nx-sk-v nx-sk-grid-v">${grid()}</div><div class="nx-sk-v nx-sk-detail">${detail()}</div><div class="nx-sk-v nx-sk-watch-v">${watch()}</div></div>`;
// Route-change fallback: only the matching variant, no header (the real header is already mounted).
export const routeHTML=(path)=>{const k=kindOf(path);return `<div class="nx-sk nx-sk-route" data-sk="${k}" role="status" aria-busy="true" aria-label="Loading page"><div class="nx-sk-v nx-sk-${k==='grid'?'grid-v':k==='watch'?'watch-v':k}">${({home,grid,detail,watch})[k]()}</div></div>`};
