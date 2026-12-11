import {api,button,confirmAction,dialog,el,field,pager,state,toast} from "../core.js";
import {input,table} from "./shared.js";

export function movieSearch(onSaved) {
  const query=input("search"), body=el("div","stack"), results=el("div","stack");
  const status=el("p","muted");
  status.setAttribute("role","status");
  body.append(field("Search TMDB movies",query),status,results);
  const modal=dialog("Find a movie",body);
  let controller,timer;
  const cancel=()=>{clearTimeout(timer);controller?.abort();};
  modal.addEventListener("close",cancel,{once:true});
  query.focus();

  async function load(page) {
    cancel();
    controller=new AbortController();
    const {signal}=controller, term=query.value.trim();
    if(term.length<2){results.replaceChildren();status.textContent="Enter at least two characters.";return;}
    results.inert=true;status.textContent="Searching…";
    try {
      const data=await api("/admin/tmdb/movies?"+new URLSearchParams({q:term,page}),{signal});
      if(signal.aborted)return;
      const rows=data.items.map(movie=>{
        const poster=el("span"), imdb=el("span","muted","…"), actions=el("div","toolbar");
        if(movie.poster_url){
          const img=el("img");img.alt="";img.width=48;img.height=72;
          img.loading="lazy";img.decoding="async";img.src=movie.poster_url;poster.append(img);
        }
        const path="/admin/tmdb/movies/"+movie.tmdb_id;
        async function lookup(){
          try {
            const known=await api(path,{signal});
            if(signal.aborted)return;
            imdb.textContent=known.imdb_id||"—";
            if(!known.entry){
              actions.replaceChildren(button("Add draft",async event=>{
                const control=event.currentTarget;control.disabled=true;
                try {
                  await api(path,{method:"POST"});
                  toast("Draft added");await onSaved();
                  if(!signal.aborted)await lookup();
                } catch(e){toast(e.message);if(e.status===409&&!signal.aborted)await lookup();}
                finally {control.disabled=false;}
              },"pill small"));
              return;
            }
            function action(label,verb){
              return button(label,()=>confirmAction(label+" "+movie.title+"?",movie.title,async()=>{
                await api("/admin/actions",{method:"POST",data:{action:verb,ids:[known.entry]}});
                await onSaved();if(!signal.aborted)await lookup();
              }),"pill small");
            }
            actions.replaceChildren(known.status==="published"?action("Unpublish","unpublish"):action("Publish","publish"),action("Remove","delete"));
          } catch(e){
            if(!signal.aborted){imdb.textContent="Unavailable";actions.replaceChildren(button("Retry",lookup,"pill small"));}
          }
        }
        lookup();
        return [poster,movie.title,movie.year??"—",movie.rating?.toFixed(1)??"—",movie.tmdb_id,imdb,actions];
      });
      status.textContent=data.total?data.total+" results":"No movies found";
      results.replaceChildren(...(rows.length?[table(["Poster","Title","Year","Rating","TMDB ID","IMDb ID","Actions"],rows),pager(page,data.total,data.size,load)]:[]));
    } catch(e){
      if(!signal.aborted){status.textContent="";results.replaceChildren(state("Search unavailable",e.message,()=>load(page)));}
    } finally {if(!signal.aborted)results.inert=false;}
  }
  query.oninput=()=>{
    cancel();results.inert=true;
    if(query.value.trim().length<2){results.replaceChildren();status.textContent="Enter at least two characters.";return;}
    timer=setTimeout(()=>load(1),250);
  };
}
