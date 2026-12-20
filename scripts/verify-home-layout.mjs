import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const root=new URL('../app/src/main/assets/www/',import.meta.url);
const app=await readFile(new URL('app.js',root),'utf8');
const css=await readFile(new URL('theme.css',root),'utf8');
const layoutCss=await readFile(new URL('adventure.css',root),'utf8');
const source=app.slice(app.indexOf('function home(){'),app.indexOf('function dex(){'));
let progress={done:0,total:1025,slotsOwned:0,pct:0};
const records={'adventure:run:one':{value:{earned:['one','two'],certificate:{}}}};
const {home,resourcesPage}=new Function('dexProgress','fmt','MAX_DEX','getRecords',source+'\nreturn {home,resourcesPage};')(()=>progress,n=>Number(n).toLocaleString('en-US'),1025,()=>records);
for(const [done,pct] of [[0,0],[205,20],[1025,100]]){
 progress={done,total:1025,slotsOwned:done*2,pct};const html=home();
 assert.deepEqual([...html.matchAll(/data-go="([^"]+)"/g)].map(x=>x[1]),['dex','passport','resources']);
 assert.ok(html.includes('featured-dex-art'));assert.ok(html.includes('<svg'));
 assert.ok(html.includes(done.toLocaleString('en-US')+' / 1,025 complete'));
 assert.ok(html.includes('aria-valuenow="'+pct+'"'));assert.ok(html.includes('width:'+pct+'%'));
 assert.ok(html.includes('2 milestones · 1 adventures · 1 championships'));
}
const resources=resourcesPage();
for(const id of ['collections','completion','guide','league','discovery','team-builder','randomizer','smart-search','favorites','cooking'])assert.ok(resources.includes('data-go="'+id+'"'),id);
assert.equal((resources.match(/<details /g)||[]).length,5);
const navSource=app.slice(app.indexOf('function nav()'),app.indexOf('function topbar()'));
const nav=new Function('state','adv',navSource+'\nreturn nav();')({view:'home'},{page:'passport'});
assert.deepEqual([...nav.matchAll(/data-go="([^"]+)"/g)].map(x=>x[1]),['home','passport','dex','resources','settings']);
assert.ok(app.includes("const state={view:initialStartup.view"));
assert.ok(css.includes('.featured-dex{display:flex;flex-direction:column'));
assert.ok(layoutCss.includes('.three-tile-home'));
for(const key of ['data-dex-filters-toggle','saveFilterPanels','renderDiscovery'])assert.ok(app.includes(key));
console.log('Three-tile Home, live progress, resource links and approved navigation verified.');

