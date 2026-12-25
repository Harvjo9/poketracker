import assert from 'node:assert/strict';
import {COLLECTIONS,SHINY_FORM_ITEMS} from '../app/src/main/assets/www/data.js';
import {artworkMappingStatus,strictEntryArt,entryArtSources,EXACT_FORM_IMAGES} from '../app/src/main/assets/www/entry-art.js';
import {HOME_ART_FILES} from '../app/src/main/assets/www/form-art-index.js';
import {SHINY_EXACT_SPRITES} from '../app/src/main/assets/www/shiny-art.js';
import {artworkMirror,nextArtworkSource} from '../app/src/main/assets/www/art-recovery.js';
const audited=COLLECTIONS.filter(c=>['variants','regional','shiny-forms','vivillon','alcremie','unown','furfrou'].includes(c.id));
const counts={};
for(const c of audited)for(const item of c.items||[]){
 const status=artworkMappingStatus(c.id,item),art=strictEntryArt(c.id,item);
 counts[status]=(counts[status]||0)+1;
 assert.ok(art.sources.length,c.id+' '+item.id);
 if(status.startsWith('shared-')){assert.equal(art.exact,false);assert.ok(art.shared);assert.match(art.label,/not depicted/);}
 if(c.id==='shiny-forms'){assert.ok(art.sources[0].includes('/shiny/'),item.id);const first=entryArtSources(c.id,item)[0];assert.ok(first&&HOME_ART_FILES.has(first.split('/other/home/')[1]),item.id);}
}
assert.deepEqual(counts,{mapped:829,'shared-stamp':8,'shared-alpha':222});
const additions=SHINY_FORM_ITEMS.filter(i=>i.sourceCollection==='variants'&&!SHINY_EXACT_SPRITES['variants|'+i.originId]&&artworkMappingStatus('shiny-forms',i)==='mapped');
assert.equal(additions.length,34);
for(const i of additions){const file=EXACT_FORM_IMAGES['variants|'+i.originId];assert.ok(HOME_ART_FILES.has('shiny/'+file));assert.ok(strictEntryArt('shiny-forms',i).sources[0].endsWith('/shiny/'+file));}
const shiny=id=>SHINY_FORM_ITEMS.find(i=>i.id===id);
assert.ok(strictEntryArt('shiny-forms',shiny('variants|668:female')).sources[0].endsWith('/shiny/female/668.png'));
assert.ok(strictEntryArt('shiny-forms',shiny('alpha|alpha-basculin')).sources[0].endsWith('/shiny/10247.png'));
assert.ok(strictEntryArt('shiny-forms',shiny('alpha|alpha-hisuian-voltorb')).sources[0].endsWith('/shiny/10231.png'));
assert.equal(strictEntryArt('shiny-forms',shiny('variants|854:antique')).sharedReason,'stamp');
const unknown={id:'variants|unknown',speciesId:25,sourceCollection:'variants',originId:'unknown'};
assert.equal(strictEntryArt('shiny-forms',unknown).sources.length,0);
assert.equal(entryArtSources('shiny-forms',unknown).length,0);
const female=entryArtSources('shiny-forms',shiny('variants|668:female'))[0];
assert.match(artworkMirror(female),/\/shiny\/female\/668\.png$/);
assert.equal(nextArtworkSource(female,'').next,artworkMirror(female));
assert.equal(nextArtworkSource(artworkMirror(female),'').next,null);
console.log('Artwork audit:',counts,'34 repaired exact shiny mappings; representative Alpha and stamp art explicitly labelled.');

// Offline -> hung transport -> invalid response -> reconnect, in memory only.
const mem=new Map();globalThis.localStorage={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,String(v)),removeItem:k=>mem.delete(k)};
globalThis.window=globalThis;window.POKE_SYNC_CONFIG={supabaseUrl:'https://test.supabase.co',supabaseAnonKey:'test-key'};window.addEventListener=()=>{};globalThis.document={addEventListener(){}};
const network={onLine:false};Object.defineProperty(globalThis,'navigator',{value:network,configurable:true});
const user={id:'beta-test',email:'beta@example.test'};
mem.set('pldt_v01_session',JSON.stringify({user,access_token:'test-token',refresh_token:'test-refresh',expires_at:Math.floor(Date.now()/1000)+3600}));
const store=await import('../app/src/main/assets/www/store.js');store.set('check:main:25:Male',true);store.set('shiny-hunt:test',{count:1337});store.set('team:test',{members:['25']});
const before=JSON.stringify(store.getRecords());let calls=0,aborts=0,writes=0;
const realSetTimeout=globalThis.setTimeout;globalThis.setTimeout=(fn,ms,...args)=>realSetTimeout(fn,ms===20000?15:ms,...args);
globalThis.fetch=async(url,opts)=>{calls++;return new Promise((resolve,reject)=>opts.signal.addEventListener('abort',()=>{aborts++;reject(new Error('Aborted'));},{once:true}));};
const sync=await import('../app/src/main/assets/www/sync.js');await sync.initializeSync();
assert.deepEqual(await sync.syncNow(),{ok:false,reason:'Offline'});assert.equal(calls,0);assert.equal(JSON.stringify(store.getRecords()),before);
network.onLine=true;
await assert.rejects(sync.syncNow(),/timed out/);assert.equal(aborts,1);assert.equal(sync.syncStatus.mode,'error');assert.equal(JSON.stringify(store.getRecords()),before);
globalThis.fetch=async()=>({ok:true,text:async()=>'<html>gateway error</html>'});
await assert.rejects(sync.syncNow(),/invalid response/);assert.equal(JSON.stringify(store.getRecords()),before);
const remote=new Map();
globalThis.fetch=async(url,opts)=>{
 const payload=JSON.parse(opts.body);
 if(url.endsWith('/merge_user_entries')){writes++;for(const row of payload.p_entries)remote.set(row.entry_key,row);return {ok:true,text:async()=>''};}
 if(url.endsWith('/read_user_entries_page')){const rows=[...remote.values()].sort((a,b)=>a.entry_key<b.entry_key?-1:1).filter(r=>payload.p_after===null||r.entry_key>payload.p_after);return {ok:true,text:async()=>JSON.stringify(rows)};}
 throw Error('unexpected mock request');
};
const result=await sync.syncNow();assert.equal(result.ok,true);assert.ok(writes>=1);assert.equal(sync.syncStatus.mode,'connected');assert.equal(remote.get('shiny-hunt:test').value.count,1337);assert.deepEqual(store.get('team:test'),{members:['25']});assert.equal(store.checked('main:25:Male'),true);globalThis.setTimeout=realSetTimeout;
console.log('Offline and stalled transport test passed: no local loss, invalid response rejected, successful retry with all simulated records.');process.exit(0);
