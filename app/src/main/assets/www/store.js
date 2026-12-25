import {canonicalFormKey,linkedOwned} from './linked-forms.js';
// Poké Track local-first record store.
// The v0.1 keys and backup format are intentionally unchanged for upgrades.
const LOCAL_KEY='pldt_v01_entries';
const OWNER_KEY='pldt_v01_owner';
const CONFIRMED_BACKUP_KEY='poketrack_backup_saved_at_v1';
const MAX_BACKUP_RECORDS=50000;
// These are object-prototype properties, never legitimate Poké Track entry IDs.
export const validEntryKey=key=>typeof key==='string'&&key.length>0&&key.length<=256&&!['__proto__','constructor','prototype'].includes(key);
const own=(obj,key)=>Object.hasOwn(obj,key);
const validRow=row=>!!row&&typeof row==='object'&&!Array.isArray(row)&&own(row,'value')&&typeof row.updated_at==='string'&&Number.isFinite(Date.parse(row.updated_at));
const listeners=new Set();
let records={};
try{
 const saved=JSON.parse(localStorage.getItem(LOCAL_KEY)||'{}');
 if(saved&&typeof saved==='object'&&!Array.isArray(saved))records=saved;
}catch(err){console.warn('Saved progress could not be loaded',err);}
let lastTime=0;
for(const row of Object.values(records)){
 const t=Date.parse(row?.updated_at);
 if(Number.isFinite(t))lastTime=Math.max(lastTime,t);
}
const stamp=()=>new Date(lastTime=Math.max(Date.now(),lastTime+1)).toISOString();
export const get=(key,fallback=false)=>records[key]?.value??fallback;
export const record=(key)=>records[key];
export const getRecords=()=>({...records});
export const subscribe=(handler)=>{listeners.add(handler);return()=>listeners.delete(handler)};
function persist(next,changed=null){
 // Write first. If device storage fails, never pretend the new data was saved.
 localStorage.setItem(LOCAL_KEY,JSON.stringify(next));
 records=next;
 listeners.forEach(handler=>handler(changed));
}
export function set(key,value){
 if(!validEntryKey(key))throw new Error('Invalid checklist entry key.');
 if(key.startsWith('check:'))key='check:'+canonicalFormKey(key.slice(6));
 persist({...records,[key]:{value,updated_at:stamp()}},[key]);
}
export const checked=(key)=>linkedOwned(records,key);
export function toggleCheck(key){set(`check:${key}`,!checked(key));}
export function getCustomItems(id){const items=get(`items:${id}`,[]);return Array.isArray(items)?items:[];}
export function addCustomItem(id,name){
 const current=getCustomItems(id),clean=name.trim().slice(0,100);
 if(!clean)return false;
 const code=`custom-${clean.toLowerCase().replace(/[^a-z0-9]+/g,'-')}`;
 if(current.some(x=>x.id===code))return false;
 set(`items:${id}`,[...current,{id:code,name:clean}]);
 return true;
}
export function deleteCustomItem(id,code){set(`items:${id}`,getCustomItems(id).filter(x=>x.id!==code));}
export function mergeRecords(remote){
 let modified=false;
 const next={...records};
 for(const [key,row] of Object.entries(remote||{})){
  if(!validEntryKey(key)||!validRow(row))throw new Error('Invalid cloud entry; local progress has not changed.');
  const incoming=Date.parse(row.updated_at),previous=own(next,key)?Date.parse(next[key].updated_at):NaN;
  if(!Number.isFinite(previous)||incoming>previous){next[key]={value:row.value,updated_at:new Date(incoming).toISOString()};modified=true;}
 }
 if(modified){
  persist(next);
  for(const row of Object.values(next)){const t=Date.parse(row?.updated_at);if(Number.isFinite(t))lastTime=Math.max(t,lastTime);}
 }
 return modified;
}
export function newerLocalThan(remote){
 return Object.entries(records).filter(([key,row])=>!own(remote,key)||Date.parse(row.updated_at)>Date.parse(remote[key].updated_at)).map(([key,row])=>({key,...row}));
}
export function exportBackup(){
 return {format:'pokelivingdex-backup',version:1,exported_at:new Date().toISOString(),records:getRecords()};
}
export function inspectBackup(backup){
 if(backup?.format!=='pokelivingdex-backup'||backup?.version!==1||!backup.records||typeof backup.records!=='object'||Array.isArray(backup.records)){
  throw new Error('Not a recognized Poké Track backup file.');
 }
 const entries=Object.entries(backup.records);
 if(entries.length>MAX_BACKUP_RECORDS)throw new Error('This backup contains more entries than expected.');
 for(const [key,row] of entries){
  if(!validEntryKey(key)||!validRow(row)){
   throw new Error('Backup has an invalid saved entry. Your current progress has not changed.');
  }
 }
 const exportedAt=typeof backup.exported_at==='string'&&Number.isFinite(Date.parse(backup.exported_at))?backup.exported_at:null;
 return {count:entries.length,exportedAt,currentCount:Object.keys(records).length};
}
export function importBackup(backup){
 const info=inspectBackup(backup);
 const next={};
 for(const [key,row] of Object.entries(backup.records))next[key]={value:row.value,updated_at:stamp()};
 // All entries are validated first. Local records only change after successful storage write.
 persist(next);
 return info.count;
}
export function lastConfirmedBackupAt(){
 try{return localStorage.getItem(CONFIRMED_BACKUP_KEY)||null}catch{return null}
}
export function confirmBackupSaved(){
 const at=new Date().toISOString();
 localStorage.setItem(CONFIRMED_BACKUP_KEY,at);
 return at;
}
export const owner=()=>localStorage.getItem(OWNER_KEY);
export function setOwner(id){if(!owner())localStorage.setItem(OWNER_KEY,id);}
export function clearLocalData(){
 persist({});
 localStorage.removeItem(OWNER_KEY);
}
