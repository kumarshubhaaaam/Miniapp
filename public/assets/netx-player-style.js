export default `
.nx-player-page.nx-player-page{padding-top:calc(var(--nav-h) + clamp(20px,3vw,40px))}
.nx-pl-status{margin:0;min-width:0;font-size:13px;line-height:1.5;padding:10px 12px;border-radius:12px;background:#171c25;color:#a9cfff;overflow-wrap:anywhere;word-break:break-word}
.nx-pl-status.nx-pl-error{color:#ffc0b7;background:#291c1c}
.nx-player-page .nx-pl-card{min-width:0;background:#101015;border:1px solid rgba(255,255,255,.09);border-radius:24px;overflow:hidden}
.nx-player-page .nx-player-layout{display:grid;grid-template-columns:minmax(0,1fr);gap:16px;max-width:980px}
.nx-pl-form{display:grid;gap:12px;padding:clamp(16px,3vw,26px)}
.nx-pl-form>label{font-size:12px;font-weight:800}
.nx-pl-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px}
.nx-pl-input{min-width:0;width:100%;background:#08080b;border:1px solid rgba(255,255,255,.13);border-radius:15px;padding:14px 14px;font-size:16px;color:var(--color-fg);outline:none;transition:border-color .2s}
.nx-pl-input:focus{border-color:var(--color-accent)}
.nx-pl-form .nx-player-play{padding:0 26px;border:0}
.nx-pl-form .nx-player-play:disabled{opacity:.6;cursor:progress}
.nx-pl-hint{font-size:12px;color:var(--color-muted);line-height:1.5}
.nx-pl-enter{animation:nxPlIn .35s cubic-bezier(.2,.7,.2,1) both}
.nx-pl-screen-meta{min-height:54px;padding:10px 16px;display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;color:var(--color-muted);font-weight:700}
.nx-pl-title{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.nx-pl-actions{display:flex;gap:8px;flex-shrink:0}
.nx-pl-actions a,.nx-pl-actions button{cursor:pointer;color:var(--color-fg);padding:8px 12px;border-radius:999px;background:rgba(255,255,255,.07);font-size:12px;font-weight:700;text-decoration:none}
.nx-pl-actions a:hover,.nx-pl-actions button:hover{background:rgba(255,255,255,.13)}
.nx-pl-browser-head{padding:clamp(16px,3vw,24px) clamp(16px,3vw,26px) 4px;display:grid;gap:4px}
.nx-pl-browser-head h2{font-size:22px;letter-spacing:-.02em;line-height:1.15;overflow-wrap:anywhere}
.nx-pl-browser-head p{font-size:13px;color:var(--color-muted)}
.nx-pl-tabs{display:flex;gap:4px;margin:14px clamp(16px,3vw,26px) 0;background:#08080b;border:1px solid rgba(255,255,255,.08);padding:4px;border-radius:16px;overflow-x:auto;scrollbar-width:none}
.nx-pl-tabs::-webkit-scrollbar{display:none}
.nx-pl-tabs button{flex:1 0 auto;min-width:88px;border-radius:12px;padding:10px 14px;font-size:12px;font-weight:800;color:var(--color-muted);cursor:pointer;transition:background .2s,color .2s;white-space:nowrap}
.nx-pl-tabs button[aria-selected=true]{background:rgba(255,255,255,.13);color:var(--color-fg)}
.nx-pl-tabs button span{opacity:.65;margin-left:6px;font-weight:700}
.nx-pl-panel{display:grid;gap:6px;padding:14px clamp(10px,2vw,16px) clamp(14px,2.5vw,20px);animation:nxPlIn .28s cubic-bezier(.2,.7,.2,1) both}
.nx-pl-group{padding:10px 12px 2px;font-size:11px;font-weight:800;letter-spacing:.1em;color:var(--color-faint);text-transform:uppercase;overflow-wrap:anywhere}
.nx-pl-item{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:12px;width:100%;text-align:left;padding:10px 12px;border-radius:16px;border:1px solid transparent;color:var(--color-fg);text-decoration:none;cursor:pointer;background:transparent;content-visibility:auto;contain-intrinsic-size:auto 60px;transition:background .18s,border-color .18s}
.nx-pl-item:hover{background:rgba(255,255,255,.06)}
.nx-pl-item[aria-current=true]{background:rgba(255,255,255,.08);border-color:var(--color-accent)}
.nx-pl-ico{display:grid;place-items:center;width:40px;height:40px;border-radius:50%;background:#17171e;border:1px solid rgba(255,255,255,.1);color:var(--color-fg)}
.nx-pl-ico svg{width:17px;height:17px}
.nx-pl-name{min-width:0;font-size:14px;font-weight:700;line-height:1.35;overflow-wrap:anywhere}
.nx-pl-size{font-size:12px;color:var(--color-muted);font-weight:700;white-space:nowrap}
.nx-pl-more{margin:6px auto 0;min-height:44px;padding:0 22px;border-radius:999px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12);color:var(--color-fg);font-size:13px;font-weight:800;cursor:pointer}
.nx-pl-empty{padding:26px 12px;text-align:center;color:var(--color-muted);font-size:13px}
.nx-pl-skel{height:60px;border-radius:16px;background:linear-gradient(90deg,#14141b,#1b1b24,#14141b);background-size:200% 100%;animation:nxPlSkel 1.2s linear infinite}
@keyframes nxPlIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@keyframes nxPlSkel{to{background-position:-200% 0}}
@media (max-width:560px){.nx-pl-row{grid-template-columns:minmax(0,1fr)}.nx-pl-form .nx-player-play{min-height:48px}.nx-pl-item{gap:10px}.nx-pl-ico{width:36px;height:36px}.nx-pl-actions a,.nx-pl-actions button{padding:7px 10px}.nx-player-page .nx-pl-card{border-radius:19px}}
@media (prefers-reduced-motion:reduce){.nx-pl-enter,.nx-pl-panel,.nx-pl-skel{animation:none}}
`;
