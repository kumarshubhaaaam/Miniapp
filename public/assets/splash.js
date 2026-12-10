// One home splash per tab session, independent of React or network loading.
const key='nx.homeSplash.v1';
let shown=false,timer;
export function syncHomeSplash(path=location.pathname){
 const splash=document.getElementById('nx-home-splash');
 if(!splash)return;
 if(path!=='/') {clearTimeout(timer);splash.hidden=true;return;}
 if(shown)return;
 try{if(sessionStorage.getItem(key)==='1'){shown=true;return;}}catch{}
 shown=true;
 try{sessionStorage.setItem(key,'1')}catch{}
 splash.hidden=false;
 timer=setTimeout(()=>{splash.hidden=true},3000);
}
