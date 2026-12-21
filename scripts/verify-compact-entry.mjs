import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {compactOwnership} from '../app/src/main/assets/www/entry-pages.js';
const normal=[{key:'main:1:Male',label:'Male'},{key:'main:1:Female',label:'Female'}],shiny=[{key:'coll:shiny:1',label:'National Shiny Dex (species-level)'}];
const rows=compactOwnership(1,['Male','Female'],{collection:'main'},normal,shiny);
assert.deepEqual(rows.map(r=>r.key),['main:1:Male','main:1:Female','coll:shiny:1']);
assert.deepEqual(rows.map(r=>r.label),['♂ Male','♀ Female','✨ Shiny']);
assert.equal(compactOwnership(494,['First','Second'],{collection:'main'},[],[]).length,2);
assert.deepEqual(compactOwnership(81,['First','Second'],{collection:'main'},[],[]).map(x=>x.label),['Copy 1','Copy 2']);
assert.deepEqual(compactOwnership(32,['Male 1','Male 2'],{collection:'main'},[],[]).map(x=>x.label),['♂ 1','♂ 2']);
const variant=[{key:'coll:regional:alolan-vulpix',label:'Alolan Vulpix'}],vs=[{key:'coll:shiny-forms:regional|alolan-vulpix',label:'Shiny Alolan Vulpix'}];
assert.deepEqual(compactOwnership(37,['Male','Female'],{collection:'regional'},variant,vs).map(x=>x.key),[variant[0].key,vs[0].key]);
assert.deepEqual(compactOwnership(6,['Male','Female'],{collection:'mega'},[{key:'coll:mega:test',label:'Mega registration'}],[]).map(x=>x.key),['coll:mega:test']);
const root=new URL('../app/src/main/assets/www/',import.meta.url);
const app=await readFile(new URL('app.js',root),'utf8'),css=await readFile(new URL('entry-redesign.css',root),'utf8');
assert.match(css,/\.entry-compact-main \.viewer-stage\.viewer-single\{grid-template-columns:minmax\(0,1fr\)\}/);
assert.match(css,/\.entry-compact-main \.viewer-image img\{[^}]*object-position:center/);
assert.match(css,/\.entry-compact-main \.dex-flavor p\{[^}]*color:var\(--theme-ink\)/);
assert.ok(css.includes('.entry-check-square')&&css.includes('width:18px;height:18px'));
const overview=app.slice(app.indexOf('const main=\x60<div class="entry-main entry-compact-main"'),app.indexOf('const previous=adjacentSpecies'));
assert.ok(overview.includes('entry-compact-controls'));
assert.ok(overview.indexOf("part('art')")<overview.indexOf("part('tracking')")&&overview.indexOf("part('flavor')")<overview.indexOf("part('tracking')"));
assert.ok(overview.indexOf("part('flavor')")<overview.indexOf("part('typing')"));
assert.ok(app.includes('Toggle shiny artwork preview only'));
assert.ok(app.includes("data-entry-preview-alpha")&&app.includes("data-entry-preview-gender"));
assert.ok(app.includes("entryLayout==='sections'?renderDexSections(content)"));
console.log('Compact overview: normal/shiny check keys independent, preview-only controls, exact gender slots, full-width single artwork grid, theme contrast and flavor ordering verified.');


// Execute the actual ownership click branch for both preview states.
// A checkbox may change only its own collection key, not the preview or saved appearance.
const branch=app.slice(app.indexOf(' if(target.dataset.check){'),app.indexOf(' if(target.dataset.gen)'));
assert.ok(branch.includes('toggleCheck(id)'));
assert.doesNotMatch(branch,/viewerShiny|viewerGender|viewerForm|viewerAlpha|saveShinyPreference|entryPreview/);
assert.doesNotMatch(app,/data-entry-preview="|data-entry-gender="/);
const click=new Function('target','state','checked','get','set','toggleCheck','shinyEligibility','shinyFormsById','render','notify',branch);
const keys=['main:1:Male','main:1:Female','coll:shiny:1','coll:regional:alolan-vulpix','coll:shiny-forms:regional|alolan-vulpix'];
for(const viewerShiny of [false,true])for(const viewerGender of ['male','female']){
 const state={viewerShiny,viewerGender,viewerForm:'base',viewerAlpha:'standard'};
 const before={...state},owned=new Set();
 const toggle=id=>owned.has(id)?owned.delete(id):owned.add(id);
 for(const key of keys){
  for(const expected of [true,false]){
   click({dataset:{check:key}},state,id=>owned.has(id),()=>false,()=>{},toggle,()=>({required:true}),new Map(),()=>{},msg=>assert.fail(msg));
   assert.equal(owned.has(key),expected);
   assert.deepEqual(state,before);
  }
 }
 assert.equal(owned.size,0);
}
assert.ok(app.includes("state.viewerShiny=target.dataset.viewerColor==='shiny';saveShinyPreference();"));
console.log('Ownership and preview independence: checked/unchecked normal, shiny, gender and regional form keys preserve current artwork; the explicit preview control still works.');
