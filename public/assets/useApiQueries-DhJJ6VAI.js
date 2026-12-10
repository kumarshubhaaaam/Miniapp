import {it as useQuery} from './index-GEh4lD6Z.js';
import {details} from './catalog.js';
function meta(id,type,season=1,episode=1,enabled=true){return useQuery({queryKey:['meta',type,id,season,episode],queryFn:({signal})=>details(id,type,signal),enabled:enabled&&/^nx[1-9]\d*$/.test(id||''),retry:1,staleTime:60000})}
export {meta as t};
