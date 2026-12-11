import "./tg-guard.js";
import "./extra-guard.js";
import "./monetag-ads.js";
import {syncHomeSplash} from "./splash.js";
syncHomeSplash();
// Keep the initial loading state visible even if an entry module cannot load.
import('./index-GEh4lD6Z.js').catch(error=>{
  console.error('NetXStream startup failed',error);
  const root=document.getElementById('root');
  const panel=document.createElement('div');panel.className='nx-boot';panel.setAttribute('role','alert');
  const text=document.createElement('span');text.textContent='Unable to load NetXStream.';
  const retry=document.createElement('button');retry.className='btn-glass px-4 py-2';retry.textContent='Retry';retry.onclick=()=>location.reload();
  panel.append(text,retry);root.replaceChildren(panel);
});
