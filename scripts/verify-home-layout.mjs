import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {renderHomeTiles,readHomeLayout,resourcePin} from '../app/src/main/assets/www/home-layout.js';
const root=new URL('../app/src/main/assets/www/',import.meta.url);
const app=await readFile(new URL('app.js',root),'utf8');
const css=await readFile(new URL('theme.css',root),'utf8');
const layoutCss=await readFile(new URL('adventure.css',root),'utf8');
const source=app.slice(app.indexOf('function home(){'),app.indexOf('function dex(){'));
let progress={done:0,total:1025,slotsOwned:0,pct:0};
const records={'adventure:run:one':{value:{earned:['one','two','three'],certificate:{}}},'adventure:lifetime:Kanto|Red':{value:{earned:['one','two'],certificate:{}}},'adventure:lifetime-migrated-v1':{value:true}};
const storage=new Map();globalThis.localStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,String(v))};
const {home,resourcesPage,rememberResourceGroups}=new Function('dexProgress','fmt','MAX_DEX','getRecords','renderHomeTiles','readHomeLayout','resourcePin',source+'\nreturn {home,resourcesPage,rememberResourceGroups};')(()=>progress,n=>Number(n).toLocaleString('en-US'),1025,()=>records,renderHomeTiles,readHomeLayout,resourcePin);
for(const [done,pct] of [[0,0],[205,20],[1025,100]]){
 progress={done,total:1025,slotsOwned:done*2,pct};const html=home();
 assert.deepEqual([...html.matchAll(/data-go="([^"]+)"/g)].map(x=>x[1]),['dex','passport','resources']);
 assert.ok(html.includes('featured-dex-art'));assert.ok(html.includes('<svg'));
 assert.ok(html.includes(done.toLocaleString('en-US')+' / 1,025 complete'));
 assert.ok(html.includes('aria-valuenow="'+pct+'"'));assert.ok(html.includes('width:'+pct+'%'));
 assert.ok(html.includes('2 lifetime milestones · 1 adventures · 1 championships'));
}
const resources=resourcesPage();
for(const id of ['collections','completion','guide','league','discovery','team-builder','randomizer','smart-search','favorites','cooking','arcade'])assert.ok(resources.includes('data-go="'+id+'"'),id);
assert.equal((resources.match(/<details /g)||[]).length,6);
assert.ok(!/<details[^>]*\sopen(?:\s|>)/.test(resources),'All categories start collapsed');
const fakeRoot={querySelectorAll:()=>[{open:false,dataset:{resourceGroup:'collections-completion'}},{open:true,dataset:{resourceGroup:'guides-references'}},{open:false,dataset:{resourceGroup:'team-tools'}}]};
rememberResourceGroups(fakeRoot);
let reopened=resourcesPage();
assert.ok(reopened.includes('data-resource-group="guides-references" open>'));
assert.ok(!reopened.includes('data-resource-group="collections-completion" open>'));
assert.ok(!reopened.includes('data-resource-group="team-tools" open>'));
const restarted=new Function('dexProgress','fmt','MAX_DEX','getRecords','renderHomeTiles','readHomeLayout','resourcePin',source+'\nreturn resourcesPage;')(()=>progress,n=>String(n),1025,()=>records,renderHomeTiles,readHomeLayout,resourcePin);
assert.ok(restarted().includes('data-resource-group="guides-references" open>'),'Expansion preference survives reload');
rememberResourceGroups({querySelectorAll:()=>[]});assert.ok(resourcesPage().includes('data-resource-group="guides-references" open>'),'Navigation away must not reset preference');
rememberResourceGroups({querySelectorAll:()=>[{open:false,dataset:{resourceGroup:'guides-references'}}]});assert.ok(!/<details[^>]*\sopen(?:\s|>)/.test(resourcesPage()),'Collapsed preference persisted');
assert.ok(app.includes("root.addEventListener('toggle'")&&app.includes("rememberResourceGroups(root);"));

const navSource=app.slice(app.indexOf('function nav()'),app.indexOf('function topbar()'));
const nav=new Function('state','adv',navSource+'\nreturn nav();')({view:'home'},{page:'passport'});
assert.deepEqual([...nav.matchAll(/data-go="([^"]+)"/g)].map(x=>x[1]),['home','passport','dex','resources','settings']);
assert.ok(app.includes("const state={view:initialStartup.view"));
assert.ok(css.includes('.featured-dex{display:flex;flex-direction:column'));
assert.ok(layoutCss.includes('.three-tile-home'));
for(const key of ['data-dex-filters-toggle','saveFilterPanels','renderDiscovery'])assert.ok(app.includes(key));
console.log('Three-tile Home, live progress, resource links and approved navigation verified.');

