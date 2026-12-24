import assert from 'node:assert/strict';
import {readAllEntries,rpcPage} from '../app/src/main/assets/www/sync-pages.js';
const data=new Map();globalThis.localStorage={getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
globalThis.window=globalThis;window.POKE_SYNC_CONFIG={supabaseUrl:'https://test.supabase.co',supabaseAnonKey:'test-key'};window.addEventListener=()=>{};globalThis.document={addEventListener(){}};
Object.defineProperty(globalThis,'navigator',{value:{onLine:true},configurable:true});
const user={id:'test-account',email:'test@example.test'};localStorage.setItem('pldt_v01_session',JSON.stringify({access_token:'test-token',refresh_token:'test-refresh',expires_at:Math.floor(Date.now()/1000)+3600,user}));
const keys=['alpha:25','bracket:(test)','escape:"quoted"','literal,comma','slash:\\','team:test',...Array.from({length:701},(_,i)=>'owned:'+String(i).padStart(5,'0'))].sort();
const remote=new Map(keys.map(k=>[k,{entry_key:k,value:true,updated_at:'2026-12-20T00:00:00.000Z'}]));
const {set,get,getRecords}=await import('../app/src/main/assets/www/store.js');set('new:local',true);set('team:test',false);
let reads=0,uploads=0,fail=false;
globalThis.fetch=async(url,opt)=>{
 assert.equal(opt.method,'POST');assert.equal(opt.headers.Authorization,'Bearer test-token');
 const payload=JSON.parse(opt.body);let result;
 if(url.endsWith('/rpc/read_user_entries_page')){reads++;assert(Object.hasOwn(payload,'p_after'));assert.equal(payload.p_limit,250);let rows=[...remote.values()].sort((a,b)=>a.entry_key<b.entry_key?-1:1);result=rows.filter(r=>payload.p_after===null||r.entry_key>payload.p_after).slice(0,Math.min(payload.p_limit,101));if(fail)result=rows.slice(0,101);}
 else if(url.endsWith('/rpc/merge_user_entries')){uploads++;for(const r of payload.p_entries){const old=remote.get(r.entry_key);if(!old||old.updated_at<r.updated_at)remote.set(r.entry_key,r);}result=payload.p_entries.length;}
 else throw Error(url);
 return {ok:true,text:async()=>JSON.stringify(result)};
};
const sync=await import('../app/src/main/assets/www/sync.js');
assert.deepEqual(rpcPage('a:"\\b,(',250),{p_after:'a:"\\b,(',p_limit:250});
await sync.initializeSync();const result=await sync.syncNow();assert(result.ok);assert.equal(sync.syncStatus.mode,'connected');assert.equal(Object.keys(getRecords()).length,keys.length+1);assert.equal(get('team:test'),false);assert.equal(remote.get('team:test').value,false);assert.equal(remote.get('new:local').value,true);assert(reads>12);assert(uploads>0);
const before=JSON.stringify(getRecords()),uploadBefore=uploads;fail=true;await assert.rejects(sync.syncNow(),/repeated/);assert.equal(JSON.stringify(getRecords()),before);assert.equal(uploads,uploadBefore);assert.equal(sync.syncStatus.mode,'error');
console.log('Cloud pagination regression passed: exact JSON cursor, 708 records, capped pages, pending upload, false values, repeat rejection before write, local records preserved.');process.exit(0);
