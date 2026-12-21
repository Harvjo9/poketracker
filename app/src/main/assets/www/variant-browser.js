import {requiredEntry} from './collection-eligibility.js';
// Presentation filter only. All original collection IDs and totals are unchanged.
export const VARIANT_SCOPES=[['forms','Forms'],['regional','Regional'],['optional','Optional']];
export function variantScopeItems(coll,items,scope='forms'){
 return items.filter(item=>scope==='optional'?!requiredEntry(coll,item):requiredEntry(coll,item)&&(scope==='regional'?item.sourceCollection==='regional':item.sourceCollection!=='regional'));
}
export function variantGroups(coll,items,scope,query,byId,check){
 const q=String(query||'').trim().toLowerCase(),rows=new Map();
 for(const item of variantScopeItems(coll,items,scope)){const id=item.speciesId??'custom';if(!rows.has(id))rows.set(id,[]);rows.get(id).push(item);}
 const groups=new Map();
 for(const [id,entries] of rows){
  const mon=byId(id),title=mon?.name||'Custom entries',gen=mon?.gen||0;
  if(q&&!title.toLowerCase().includes(q)&&String(id)!==q&&!entries.some(item=>item.name.toLowerCase().includes(q)))continue;
  const row={id,title,entries,gen,done:entries.filter(item=>check(coll.id,item.id)).length,total:entries.length};
  if(!groups.has(gen))groups.set(gen,[]);groups.get(gen).push(row);
 }
 return [...groups].sort(([a],[b])=>(a||99)-(b||99)).map(([gen,rows])=>({gen,rows:rows.sort((a,b)=>(Number(a.id)||99999)-(Number(b.id)||99999)),done:rows.reduce((n,r)=>n+r.done,0),total:rows.reduce((n,r)=>n+r.total,0)}));
}
