// Ordered, bounded keyset pagination. Do not assume the server's row limit.
export async function readAllEntries(read, pageSize=250){
 const result=Object.create(null);let cursor=null,count=0;
 for(let page=0;page<10001;page++){
  const rows=await read(cursor,pageSize);
  if(!Array.isArray(rows))throw new Error('Cloud returned an invalid record page.');
  if(!rows.length)return result;
  for(const row of rows){
   if(typeof row?.entry_key!=='string'||!row.entry_key||typeof row.updated_at!=='string'||!Number.isFinite(Date.parse(row.updated_at))||!Object.hasOwn(row,'value'))throw new Error('Cloud returned an invalid record.');
   if(Object.hasOwn(result,row.entry_key))throw new Error('Cloud page repeated a record. Sync stopped safely.');
   result[row.entry_key]={value:row.value,updated_at:new Date(row.updated_at).toISOString()};count++;
   if(count>50000)throw new Error('Cloud collection exceeds the current safe record limit.');
  }
  const next=rows.at(-1).entry_key;if(next===cursor)throw new Error('Cloud pagination did not advance.');cursor=next;
 }
 throw new Error('Cloud pagination limit reached.');
}
export function pageQuery(userId,cursor,limit){
 const p=new URLSearchParams({user_id:'eq.'+userId,select:'entry_key,value,updated_at',order:'entry_key.asc',limit:String(limit)});
 if(cursor!==null)p.set('entry_key','gt."'+cursor.replace(/\\/g,'\\\\').replace(/"/g,'\\"')+'"');
 return '/rest/v1/user_entries?'+p.toString();
}
