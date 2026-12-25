const validEntryKey=key=>typeof key==='string'&&key.length>0&&key.length<=256&&!['__proto__','constructor','prototype'].includes(key);
// Ordered, bounded keyset pagination. Do not assume the server's row limit.
export async function readAllEntries(read, pageSize=250){
 const result=Object.create(null);let cursor=null,count=0;
 for(let page=0;page<10001;page++){
  const rows=await read(cursor,pageSize);
  if(!Array.isArray(rows))throw new Error('Cloud returned an invalid record page.');
  if(!rows.length)return result;
  for(const row of rows){
   if(!validEntryKey(row?.entry_key)||typeof row.updated_at!=='string'||!Number.isFinite(Date.parse(row.updated_at))||!Object.hasOwn(row,'value'))throw new Error('Cloud returned an invalid record.');
   if(Object.hasOwn(result,row.entry_key))throw new Error('Cloud page repeated a record. Sync stopped safely.');
   result[row.entry_key]={value:row.value,updated_at:new Date(row.updated_at).toISOString()};count++;
   if(count>50000)throw new Error('Cloud collection exceeds the current safe record limit.');
  }
  const next=rows.at(-1).entry_key;if(next===cursor)throw new Error('Cloud pagination did not advance.');cursor=next;
 }
 throw new Error('Cloud pagination limit reached.');
}
// Pass the exact cursor as a JSON value, not a quoted PostgREST text filter.
export function rpcPage(cursor,limit){return {p_after:cursor,p_limit:limit};}
