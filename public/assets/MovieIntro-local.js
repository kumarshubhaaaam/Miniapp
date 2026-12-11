import {c as wrap,n as jsx,r as react} from './createLucideIcon-tMDatneP.js';
const R=wrap(react(),1),J=jsx(),h=J.jsx,hs=J.jsxs;
const UHD=new URL('./netx-intro-4k.mp4',import.meta.url).href;
const HD=new URL('./netx-intro-hd.mp4',import.meta.url).href;
function preferredIntro(){
 const screenWidth=Math.max(window.screen?.width||0,window.screen?.height||0)*(window.devicePixelRatio||1);
 const connection=navigator.connection;
 return screenWidth>=3000&&!connection?.saveData&&!['slow-2g','2g','3g'].includes(connection?.effectiveType)?UHD:HD;
}
export default function MovieIntro({onComplete}){
 const [src,setSrc]=R.useState(preferredIntro),[status,setStatus]=R.useState('loading');
 const video=R.useRef(null),done=R.useRef(false),timer=R.useRef(null);
 const finish=R.useCallback(()=>{
  if(done.current)return;
  done.current=true;clearTimeout(timer.current);video.current?.pause();onComplete();
 },[onComplete]);
 const arm=()=>{clearTimeout(timer.current);timer.current=setTimeout(finish,12000)};
 const play=()=>{
  const v=video.current;if(!v||done.current)return;
  setStatus('loading');arm();
  v.play().catch(error=>{if(done.current||video.current!==v)return;if(error?.name==='NotAllowedError'){clearTimeout(timer.current);setStatus('blocked')}else if(error?.name!=='AbortError'){if(src===UHD)setSrc(HD);else finish()}});
 };
 R.useEffect(()=>{play();return()=>clearTimeout(timer.current)},[src]);
 return hs('div',{className:'nx-watch-screen nx-movie-intro',children:[
  h('video',{key:src,ref:video,src,playsInline:true,preload:'auto',className:'nx-watch-media',disablePictureInPicture:true,disableRemotePlayback:true,'aria-label':'NetXStream movie intro',onPlaying:()=>{setStatus('playing');arm()},onTimeUpdate:()=>{if(video.current&&!video.current.paused)arm()},onWaiting:()=>{setStatus('loading');arm()},onEnded:finish,onError:()=>{if(src===UHD){setStatus('loading');setSrc(HD)}else finish()}}),
  status==='blocked'?h('button',{className:'btn-glass nx-watch-action nx-intro-start',onClick:play,children:'Play intro with sound'}):null,
  status==='loading'?h('span',{className:'nx-intro-status',role:'status',children:'Loading intro…'}):null,
  h('button',{className:'btn-glass nx-watch-action nx-intro-skip',onClick:finish,children:'Skip intro'})
 ]});
}
