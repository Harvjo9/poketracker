import {mergeRecords,newerLocalThan,owner,setOwner,subscribe,getRecords} from './store.js';
import {readAllEntries,rpcPage} from './sync-pages.js';
import {parsePokeTrackMagicLink} from './magic-link.js';
const conf=window.POKE_SYNC_CONFIG||{};
const SETUP_URL='pldt_v01_supabase_url';
const SETUP_KEY='pldt_v01_supabase_public_key';
const url=String(localStorage.getItem(SETUP_URL)||conf.supabaseUrl||'').trim().replace(/\/$/,'');
const key=String(localStorage.getItem(SETUP_KEY)||conf.supabaseAnonKey||'').trim();
export function privateCloudKey(value){
 const v=String(value||'');
 if(v.startsWith('sb_secret_'))return true;
 try{const [head,payload,sig]=v.split('.');if(head&&payload&&sig){const normalized=payload.replace(/-/g,'+').replace(/_/g,'/');const decoded=JSON.parse(atob(normalized));return decoded.role==='service_role';}}catch{}
 return false;
}
export function saveCloudConfig(rawUrl,rawKey){
 let address;try{address=new URL(String(rawUrl).trim())}catch{throw new Error('Enter a valid Supabase project URL.')}
 if(address.protocol!=='https:'||!/^[a-z0-9-]+\.supabase\.co$/i.test(address.hostname)||address.username||address.password||address.port||address.pathname!=='/'&&address.pathname!==''||address.search||address.hash)throw new Error('Use your project HTTPS URL ending in .supabase.co, with no extra path.');
 const publicKey=String(rawKey).trim();
 if(privateCloudKey(publicKey)||publicKey.length<20||!(/^[A-Za-z0-9_.-]+$/.test(publicKey)))throw new Error('Use the public publishable / anon key from Supabase.');
 localStorage.setItem(SETUP_URL,address.origin);localStorage.setItem(SETUP_KEY,publicKey);
}

const SESSION_KEY='pldt_v01_session';
const LAST_SUCCESSFUL_SYNC_KEY='poketrack_last_sync_at_v1';
const listeners=new Set();
let session=null;let running=false;let scheduled=null;let syncInterval=null;let authGeneration=0;let initialized=false;
export const configured=()=>Boolean(url&&key&&!privateCloudKey(key)&&/^https:\/\//.test(url));
export const sessionUser=()=>session?.user||null;
const validSession=s=>!!s?.user?.id&&typeof s.access_token==='string'&&!!s.access_token&&typeof s.refresh_token==='string'&&!!s.refresh_token;
const accountMatches=s=>validSession(s)&&(!owner()||owner()===s.user.id);
function discardSession(){authGeneration++;clearTimeout(scheduled);scheduled=null;session=null;localStorage.removeItem(SESSION_KEY);}
export let syncStatus={mode:configured()?'signed-out':'unconfigured',message:configured()?'Sign in to sync':'Cloud setup required',lastSync:localStorage.getItem(LAST_SUCCESSFUL_SYNC_KEY)||null};
export function onSyncChange(fn){listeners.add(fn);return()=>listeners.delete(fn)}
function status(mode,message,additional={}){syncStatus={...syncStatus,mode,message,...additional};listeners.forEach(fn=>fn(syncStatus));}
function headers(token,extra={}){return {'apikey':key,'Content-Type':'application/json',...(token?{'Authorization':`Bearer ${token}`}:{}) ,...extra};}
const REQUEST_TIMEOUT_MS=20000;
async function request(path,method='GET',payload=null,access=null,extra={}){
 const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),REQUEST_TIMEOUT_MS);
 try{
  const res=await fetch(url+path,{method,headers:headers(access,extra),signal:controller.signal,...(payload!==null?{body:JSON.stringify(payload)}:{})});
  if(!res.ok){const raw=(await res.text()).slice(0,500);let reason=raw;try{const data=JSON.parse(raw);reason=data.msg||data.message||data.error_description||data.error||raw;}catch{}const err=new Error(`${reason} (${res.status})`);err.httpStatus=res.status;throw err;}
  const raw=await res.text();if(!raw)return null;
  try{return JSON.parse(raw)}catch{throw new Error('Cloud returned an invalid response. Local progress is retained.');}
 }catch(error){if(controller.signal.aborted)throw new Error('Cloud request timed out. Local progress is retained; retry when connected.');throw error;}
 finally{clearTimeout(timeout);}
}
function saveSession(result){if(!validSession(result))throw Error('Invalid cloud session.');if(owner()&&owner()!==result.user?.id){status('error','This device has progress from another sync account. Export a backup, clear local data, then sign in again.');return false;}const saved={access_token:result.access_token,refresh_token:result.refresh_token,expires_at:Math.floor(Date.now()/1000)+(result.expires_in||3600),user:result.user};setOwner(saved.user.id);localStorage.setItem(SESSION_KEY,JSON.stringify(saved));authGeneration++;session=saved;status('syncing',`Signed in as ${session.user.email||'your account'}; checking for changes…`);queueSync(0);return true;}
async function refresh(){if(!session?.refresh_token)return false;const active=session;try{const next=await request('/auth/v1/token?grant_type=refresh_token','POST',{refresh_token:active.refresh_token});if(session!==active)return false;return saveSession(next);}catch(e){if(session!==active)return false;if([400,401,403].includes(e.httpStatus)){discardSession();status('signed-out','Session expired. Please sign in again.');return false;}throw new Error('Could not refresh session. Your sign-in is retained; retry when connected.');}}
async function validToken(){if(!session)return null;if(session.expires_at<Math.floor(Date.now()/1000)+90){if(!await refresh())return null;}return session.access_token;}
export async function initializeSync(){if(!configured()||initialized)return;initialized=true;try{session=JSON.parse(localStorage.getItem(SESSION_KEY)||'null');}catch{session=null;}if(session){if(!accountMatches(session)){discardSession();status('error','Saved session does not match this device’s progress. Sign in with the original account.');}else{setOwner(session.user.id);status('syncing','Signed in. Checking your cloud records…');queueSync(100)}}else{status('signed-out','Sign in to sync across devices')}subscribe(()=>queueSync(1800));window.addEventListener('online',()=>queueSync(300));window.addEventListener('offline',()=>{if(session)status('offline','Offline — saved progress remains on this device. Reconnect to retry cloud sync.');});document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')queueSync(500)});syncInterval=setInterval(()=>{if(session)queueSync(0)},30000)}
export async function requestEmailCode(email){if(!configured())throw new Error('Set up Supabase first.');if(!/^\S+@\S+\.\S+$/.test(email))throw new Error('Enter a valid email address.');await request('/auth/v1/otp','POST',{email,create_user:true});status('signed-out','Check your email for the sign-in link. Copy its link address without opening it.');}
export async function verifyMagicLink(link){if(!configured())throw new Error('Cloud sync is not configured.');const payload=parsePokeTrackMagicLink(link,url);const result=await request('/auth/v1/verify','POST',payload);if(!result?.access_token||!result?.refresh_token||!result?.user?.id)throw new Error('Could not sign in with that link. Request a new link and try again.');if(!saveSession(result))throw new Error('This device has progress from a different cloud account. Export a backup before switching accounts.');return result.user;}
export async function verifyEmailCode(email,code){const result=await request('/auth/v1/verify','POST',{email,token:code.trim(),type:'email'});if(!result?.access_token)throw new Error('No session returned. Check the email OTP template.');if(!saveSession(result))throw new Error('A different account already owns the local progress on this device.');return result.user;}
export async function signOut(){const previous=session;discardSession();status('signed-out','Signed out. Local progress remains on this device.');if(previous?.access_token){try{await request('/auth/v1/logout','POST',{},previous.access_token)}catch{}}}
export function queueSync(delay=900){if(!session||!configured())return;clearTimeout(scheduled);scheduled=setTimeout(()=>{syncNow().catch(e=>{if(session)status('error',`Sync issue: ${e.message}`)})},delay)}
export async function syncNow(){
 if(!configured()||!session)return {ok:false,reason:'Sign in to sync'};
 if(!accountMatches(session)){discardSession();status('error','Local data belongs to another account.');return {ok:false,reason:'Account mismatch'};}
 if(running)return {ok:false,reason:'Sync already running'};
 if(!navigator.onLine){status('offline','Offline — progress stays on this device and will sync when online.');return {ok:false,reason:'Offline'};}
 running=true;
 status('syncing','Comparing device and cloud progress…');
 try{
  const token=await validToken();if(!token)return {ok:false,reason:'Sign in again'};
  if(!accountMatches(session))throw new Error('Account changed during sync.');
  const id=session.user.id, generation=authGeneration;
  const ensureAccount=()=>{if(authGeneration!==generation||session?.user?.id!==id||!accountMatches(session))throw new Error('Account changed during sync. Retry after signing in.');};
  const read=()=>readAllEntries(async(cursor,limit)=>{ensureAccount();try{return await request('/rest/v1/rpc/read_user_entries_page','POST',rpcPage(cursor,limit),token);}catch(err){if(err.httpStatus===404||/PGRST202|schema cache|function.*not found/i.test(err.message))throw new Error('Cloud setup needs the safe pagination SQL upgrade. All local progress remains saved.');throw err;}});
  // Read the current cloud state before proposing any writes.
  const remote=await read();ensureAccount();
  const updates=newerLocalThan(remote);
  for(let index=0;index<updates.length;index+=250){
   ensureAccount();const batch=updates.slice(index,index+250).map(item=>({
    entry_key:item.key,value:item.value,updated_at:item.updated_at
   }));
   // The SQL function performs an atomic, timestamp-guarded UPSERT. A stale
   // device cannot overwrite a newer cloud entry after the first fetch.
   try{
    await request('/rest/v1/rpc/merge_user_entries','POST',{p_entries:batch},token);
   }catch(err){
    if(/merge_user_entries|PGRST202|schema cache|function.*not found/i.test(err.message)){
     throw new Error('Cloud setup needs the v0.3.3 Supabase SQL upgrade. Your local entries are still saved.');
    }
    throw err;
   }
  }
  // Re-read after uploads: another device may have written between both calls.
  const finalRecords=await read();ensureAccount();
  mergeRecords(finalRecords);
  const lastSync=new Date().toISOString();
  localStorage.setItem(LAST_SUCCESSFUL_SYNC_KEY,lastSync);
  const pending=newerLocalThan(finalRecords).length;
  status('connected',pending?'Cloud checked; local changes queued':'Cloud sync up to date',{lastSync,remoteCount:Object.keys(finalRecords).length,localCount:Object.keys(getRecords()).length,uploadedCount:updates.length,pending});if(pending)queueSync(500);return {ok:true,pending};
 }catch(error){
  if(session)status(navigator.onLine?'error':'offline',navigator.onLine?'Could not sync: '+error.message+' · Local progress is retained. If the project is paused, restore it in Supabase and retry.':'Offline — local progress is retained.',{localCount:Object.keys(getRecords()).length});
  throw error;
 }finally{running=false;}
}
