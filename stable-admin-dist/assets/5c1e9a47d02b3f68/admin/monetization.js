import{api,el,button,toast}from"../core.js";import{formFields}from"./shared.js";
export async function monetization(content){
const obj=await api("/admin/settings"),info=await api("/admin/monetag");
const card=el("section","surface stack");card.append(el("h2","","Monetag"));
const save=async(data)=>{await api("/admin/settings",{method:"PUT",data});toast("Saved");};
const group=(title,spec)=>card.append(el("h3","",title),formFields(spec,obj,save));
group("General",[["ads_enabled","Ads","bool"],["ads_zone_id","Zone"],["ads_format","Format","select",[["interstitial","Interstitial"],["popup","Popup"]]],["ads_strict","Strict","bool"]]);
group("Watch",[["ads_watch_on","On","bool"],["ads_watch_free","Free","number"]]);
group("Files",[["ads_files_on","On","bool"],["ads_files_free","Free","number"]]);
group("Postback",[["ads_verify","Verify","bool"]]);
const url=location.origin+"/api/ads/postback?key="+info.key+"&ymid={ymid}&event={event_type}";
const box=el("input","field");box.readOnly=true;box.value=url;box.setAttribute("aria-label","Postback URL");
card.append(box,button("Copy",async()=>{try{await navigator.clipboard.writeText(url);toast("Copied");}catch{box.select();}},"pill"),el("p","muted","Last: "+(info.last||"—")));
content.replaceChildren(card);}
