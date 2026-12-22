import fs from 'node:fs/promises';import assert from 'node:assert/strict';import {pathToFileURL} from 'node:url';
const www=process.cwd()+'/app/src/main/assets/www/';
const listeners=new Map(),mem=new Map(),scroll={scrollTop:470,scrollTo(x,y){this.scrollTop=y}},sheet={scrollTop:0,scrollTo(x,y){this.scrollTop=y}};
const root={innerHTML:'',addEventListener:(type,fn)=>listeners.set(type,fn),querySelectorAll:()=>[],querySelector:s=>s==='.detail-sheet'?sheet:null};
globalThis.window=globalThis;window.addEventListener=()=>{};globalThis.localStorage={getItem:k=>mem.get(k)||null,setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k)};
globalThis.document={getElementById:()=>root,documentElement:{dataset:{},style:{setProperty(){}}},body:{classList:{toggle(){}}},querySelector:s=>s==='.scroll-body'?scroll:null,addEventListener(){}};
globalThis.fetch=async p=>{const raw=await fs.readFile(www+p.replace(/^\.\//,''),'utf8');return {ok:true,text:async()=>raw,json:async()=>JSON.parse(raw)}};
await import(pathToFileURL(www+'app.js'));for(let i=0;i<50&&!root.innerHTML.includes('v0.20.0-dev');i++)await new Promise(r=>setTimeout(r,30));
assert.match(root.innerHTML,/v0\.20\.0-dev/);
const click=async dataset=>{const t={dataset,hasAttribute:k=>Object.keys(dataset).some(d=>'data-'+d.replace(/[A-Z]/g,m=>'-'+m.toLowerCase())===k),getAttribute:()=>null,classList:{contains:()=>false},closest:()=>t};await listeners.get('click')({target:t});};
await click({mon:'25'});assert.match(root.innerHTML,/entry-device-sheet/);assert.match(root.innerHTML,/Pikachu/);assert.match(root.innerHTML,/0\.4 m/);assert.match(root.innerHTML,/6 kg/);assert.match(root.innerHTML,/Static/);assert.match(root.innerHTML,/device-accordion-head/);
const change=async (dataset,value)=>{const t={dataset,value,hasAttribute:k=>Object.keys(dataset).some(d=>'data-'+d.replace(/[A-Z]/g,m=>'-'+m.toLowerCase())===k)};await listeners.get('change')({target:t});};
const abilityBox=()=>root.innerHTML.match(/<div class="device-ability">.*?<\/p><\/div>/s)?.[0]||'';
assert.match(abilityBox(),/Lightning Rod \(Hidden\)/);
const abilityForm=abilityBox().match(/data-entry-ability="([^"]+)"/)[1];
const before=abilityBox();
await change({entryAbility:abilityForm},'lightning-rod');
assert.match(abilityBox(),/Hidden ability/);assert.match(abilityBox(),/value="lightning-rod" selected/);assert.notEqual(abilityBox().split('<p>')[1],before.split('<p>')[1]);
await click({dexStyleChoice:'retro'});assert.match(abilityBox(),/value="lightning-rod" selected/);
await change({entryAbility:abilityForm},'static');assert.match(abilityBox(),/value="static" selected/);
await click({entryAccordion:'stats'});assert.match(root.innerHTML,/dex-stat-list/);
await click({entryAccordion:'stats'});assert.doesNotMatch(root.innerHTML,/class="dex-stat-list"/);
await click({entryAccordion:'collections'});assert.match(root.innerHTML,/National Living Dex/);
await click({dexStyleChoice:'scanner'});assert.match(root.innerHTML,/entry-device-sheet dex-style-scope dex-style-scanner/);
await click({check:'coll:shiny:25'});assert.equal(mem.get('poketrack_viewer_shiny_v1'),undefined);assert.match(root.innerHTML,/Shiny owned/);
await click({viewerColor:'shiny'});assert.equal(mem.get('poketrack_viewer_shiny_v1'),'true');
await click({entryStep:'1'});assert.match(root.innerHTML,/Raichu/);assert.doesNotMatch(root.innerHTML,/device-accordion-head" data-entry-accordion="collections" aria-expanded="true"/);
window.PokeTrackBack();assert.doesNotMatch(root.innerHTML,/entry-device-sheet/);
await click({mon:'133'});assert.match(abilityBox(),/Run Away/);assert.match(abilityBox(),/Adaptability/);assert.match(abilityBox(),/Anticipation \(Hidden\)/);
await change({entryAbility:abilityBox().match(/data-entry-ability="([^"]+)"/)[1]},'adaptability');assert.match(abilityBox(),/value="adaptability" selected/);
await click({mon:'92'});assert.match(abilityBox(),/Levitate/);assert.doesNotMatch(abilityBox(),/data-entry-ability/);
await click({mon:'37'});assert.match(abilityBox(),/Flash Fire/);
await change({viewerForm:'regional|alolan-vulpix'},'regional|alolan-vulpix');
assert.match(abilityBox(),/Snow Cloak/);assert.match(abilityBox(),/Snow Warning \(Hidden\)/);assert.doesNotMatch(abilityBox(),/Flash Fire/);

console.log('Actual app render and click handlers passed: reference measurements, ability, accordion expand/collapse, collections, style switch, independent shiny checkbox/preview, next and back.');
process.exit(0)

