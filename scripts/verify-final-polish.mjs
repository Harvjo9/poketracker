import assert from 'node:assert/strict';
import fs from 'node:fs';
import {ingredientParts} from '../app/src/main/assets/www/cooking-art.js';
import {COOKING_RECIPES} from '../app/src/main/assets/www/cooking-data.js';
import {mainPageFor,STARTUP_OPTIONS} from '../app/src/main/assets/www/startup-page.js';
const mem=new Map();globalThis.localStorage={getItem:k=>mem.get(k)||null,setItem:(k,v)=>mem.set(k,v)};
const {itemCatalog,findItem}=await import('../app/src/main/assets/www/item-dex.js');
const {renderCooking,cookingRecord}=await import('../app/src/main/assets/www/cooking.js');
for(const cake of COOKING_RECIPES.filter(r=>r.group==='cake')){
 const parts=ingredientParts(cake);assert.equal(parts.length,2);assert.equal(parts[1].name,'Cake-Lure Base');assert.ok(!/^\d/.test(parts[0].name));
 const html=renderCooking({page:'cooking-detail',cookingId:cake.id});assert.ok(html.includes('data-open-item="Cake-Lure Base"'));assert.ok(html.includes('data-open-item="'+parts[0].name+'"'));
}
for(const page of ['cooking','cooking-list','cooking-detail','cooking-berries','item-dex','item-detail'])assert.equal(mainPageFor('adventure',page),'resources');
assert.equal(mainPageFor('about'),null);assert.ok(STARTUP_OPTIONS.some(([id])=>id==='resources'));
const real=JSON.parse(fs.readFileSync(new URL('../app/src/main/assets/www/assets/item-dex.json',import.meta.url),'utf8'));
for(const name of ['Fire Stone','Poké Ball','Cake-Lure Base','Hyper Tanga Berry'])assert.ok(findItem(real,name),name);
const before=itemCatalog(real);const first=before[0];before.pop();assert.equal(itemCatalog(real).length,before.length+1);assert.equal(findItem(real,first.name),first);
const app=fs.readFileSync(new URL('../app/src/main/assets/www/app.js',import.meta.url),'utf8');
assert.ok(app.includes('data-go="about"'));assert.ok(app.includes("state.view==='about'?aboutPage():settings()"));assert.ok(app.includes("data-adv-art-alt',picture.dataset.artOriginalAlt"));assert.ok(app.includes("root.querySelector('.toast')?.remove()"));assert.ok(app.includes('Promise.all'));
console.log('Final polish verified: Hisui recipe ingredients and links, catalog indexing, startup area, credits, reference artwork retry and non-destructive toast expiration.');
