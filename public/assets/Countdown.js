import {c as wrap,n as jsx,r as react} from './createLucideIcon-tMDatneP.js';
const R=wrap(react(),1),J=jsx();
export default function Countdown({date,enabled=true}){
 const target=/^\d{4}-\d{2}-\d{2}$/.test(date||'')?Date.parse(date+'T00:00:00+05:30'):NaN;
 const [now,setNow]=R.useState(Date.now);R.useEffect(()=>{if(!enabled||!Number.isFinite(target))return;const tick=()=>setNow(Date.now());tick();const timer=setInterval(tick,1000);document.addEventListener('visibilitychange',tick);return()=>{clearInterval(timer);document.removeEventListener('visibilitychange',tick)}},[target,enabled]);
 if(!enabled||!Number.isFinite(target)||now>=target)return null;
 let seconds=Math.ceil((target-now)/1000);const values=[Math.floor(seconds/86400),Math.floor(seconds/3600)%24,Math.floor(seconds/60)%60,seconds%60];
 return J.jsxs('section',{className:'nx-countdown',children:[J.jsx('span',{children:'Upcoming · Date-based countdown (IST)'}),J.jsx('div',{className:'nx-countdown-grid',children:values.map((n,i)=>J.jsxs('div',{className:'glass rounded-xl nx-countdown-unit',children:[J.jsx('strong',{children:String(n).padStart(2,'0')}),J.jsx('small',{children:['Days','Hours','Minutes','Seconds'][i]})]},i))})]});
}
