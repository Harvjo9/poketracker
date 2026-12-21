import fs from 'node:fs/promises';import assert from 'node:assert/strict';import {pathToFileURL} from 'node:url';
const www=process.cwd()+'/app/src/main/assets/www/';
const listeners=new Map(),mem=new Map(),scroll={scrollTop:470,scrollTo(x,y){this.scrollTop=y}},sheet={scrollTop:0,scrollTo(x,y){this.scrollTop=y}};
const root={innerHTML:'',addEventListener:(type,fn)=>listeners.set(type,fn),querySelectorAll:()=>[],querySelector:s=>s==='.detail-sheet'?sheet:null};
globalThis.window=globalThis;window.addEventListener=()=>{};globalThis.localStorage={getItem:k=>mem.get(k)||null,setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k)};
globalThis.document={getElementById:()=>root,documentElement:{dataset:{},style:{setProperty(){}}},body:{classList:{toggle(){}}},querySelector:s=>s==='.scroll-body'?scroll:null,addEventListener(){}};
globalThis.fetch=async p=>{const raw=await fs.readFile(www+p.replace(/^\.\//,''),'utf8');return {ok:true,text:async()=>raw,json:async()=>JSON.parse(raw)}};
await import(pathToFileURL(www+'app.js'));for(let i=0;i<50&&!root.innerHTML.includes('v0.19.0-dev');i++)await new Promise(r=>setTimeout(r,30));
assert.match(root.innerHTML,/v0\.19\.0-dev/);
const click=async dataset=>{const t={dataset,hasAttribute:k=>Object.keys(dataset).some(d=>'data-'+d.replace(/[A-Z]/g,m=>'-'+m.toLowerCase())===k),getAttribute:()=>null,classList:{contains:()=>false},closest:()=>t};await listeners.get('click')({target:t});};
await click({mon:'25'});assert.match(root.innerHTML,/entry-device-sheet/);assert.match(root.innerHTML,/Pikachu/);assert.match(root.innerHTML,/0\.4 m/);assert.match(root.innerHTML,/6 kg/);assert.match(root.innerHTML,/Static/);assert.match(root.innerHTML,/device-accordion-head/);
await click({entryAccordion:'stats'});assert.match(root.innerHTML,/dex-stat-list/);
await click({entryAccordion:'stats'});assert.doesNotMatch(root.innerHTML,/class="dex-stat-list"/);
await click({entryAccordion:'collections'});assert.match(root.innerHTML,/National Living Dex/);
await click({dexStyleChoice:'scanner'});assert.match(root.innerHTML,/entry-device-sheet dex-style-scope dex-style-scanner/);
await click({check:'coll:shiny:25'});assert.equal(mem.get('poketrack_viewer_shiny_v1'),undefined);assert.match(root.innerHTML,/Shiny owned/);
await click({viewerColor:'shiny'});assert.equal(mem.get('poketrack_viewer_shiny_v1'),'true');
await click({entryStep:'1'});assert.match(root.innerHTML,/Raichu/);assert.doesNotMatch(root.innerHTML,/device-accordion-head" data-entry-accordion="collections" aria-expanded="true"/);
window.PokeTrackBack();assert.doesNotMatch(root.innerHTML,/entry-device-sheet/);
console.log('Actual app render and click handlers passed: reference measurements, ability, accordion expand/collapse, collections, style switch, independent shiny checkbox/preview, next and back.');
process.exit(0)

