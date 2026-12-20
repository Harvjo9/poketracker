import assert from 'node:assert/strict';
import fs from 'node:fs';
const mem=new Map();globalThis.localStorage={getItem:k=>mem.get(k)||null,setItem:(k,v)=>mem.set(k,v)};
const {itemCatalog,itemCategory,findItem,itemRecord,itemAction,itemSubmit,renderItemDex,openItemReference,evolutionUses}=await import('../app/src/main/assets/www/item-dex.js');
const {get,set,exportBackup}=await import('../app/src/main/assets/www/store.js');
const {renderAdventure,adventureState}=await import('../app/src/main/assets/www/adventure.js');
const mk=(id,name,category,texts={},locations={},machines={})=>({id,name,category,categoryName:category,texts,locations,machines,effect:'Test effect',generations:[9],art:false});
const sample={games:{'scarlet-violet':'Scarlet / Violet','legends-arceus':'Legends: Arceus','legends-za':'Legends: Z-A','mega-dimension':'Mega Dimension'},items:[
 mk('fire-stone','Fire Stone','evolution',{'scarlet-violet':'Evolves certain Pokémon'},{'scarlet-violet':{text:'Delibird Presents',source:'https://www.serebii.net/scarletviolet/items.shtml'}}),
 mk('poke-ball','Poké Ball','standard-balls',{'scarlet-violet':'Catch Pokémon'}),
 mk('charizardite-x','Charizardite X','mega-stones',{'legends-za':'Mega Evolution'}),
 mk('tm01','TM01','all-machines',{}, {},{'scarlet-violet':'Take Down'}),
 mk('pecha-berry','Pecha Berry','medicine',{'legends-arceus':'Berry'}),
 mk('leftovers','Leftovers','held-items',{'scarlet-violet':'Heals HP'}),
 mk('linking-cord','Linking Cord','evolution',{'legends-arceus':'Evolves certain Pokémon'}, {'legends-arceus':{text:'Jubilife Village',source:'https://www.serebii.net/itemdex/linkingcord.shtml'}})
]};
const realPath=new URL('../app/src/main/assets/www/assets/item-dex.json',import.meta.url);
const data=fs.existsSync(realPath)?JSON.parse(fs.readFileSync(realPath,'utf8')):sample;
const catalog=itemCatalog(data);
assert.ok(catalog.length>=sample.items.length+33);assert.equal(new Set(catalog.map(r=>r.id)).size,catalog.length);
assert.equal(itemCategory(findItem(data,'Poké Ball')),'balls');assert.equal(itemCategory(findItem(data,'Fire Stone')),'evolution');
assert.equal(itemCategory(findItem(data,'Hyper Tanga Berry')),'berries');assert.equal(itemCategory(findItem(data,'Charizardite X')),'mega');assert.equal(itemCategory(findItem(data,'TM01')),'machines');
assert.ok(evolutionUses(findItem(data,'Fire Stone'),{species:{38:{parent:37,evolution:[{game:'scarlet-violet',method:'use-item',conditions:['Use item: fire stone']}]}}}).length===1);
const ctx={itemData:sample,ency:{species:{38:{parent:37,evolution:[{game:'scarlet-violet',conditions:['Use item: fire stone']}]}}},mon:id=>({name:id===38?'Ninetales':'Vulpix'}),render(){},notify:x=>assert.fail(x)};
const s=adventureState();s.page='item-dex';assert.ok(renderAdventure(s,ctx).includes('Item Dex'));
itemAction(s,'item-category','evolution',ctx);assert.ok(renderItemDex(s,ctx).includes('Fire Stone')&&!renderItemDex(s,ctx).includes('Leftovers'));
const form=o=>({get:k=>o[k]||''});
itemSubmit(s,'item-filter',form({category:'evolution',game:'scarlet-violet',filter:'all',query:'fire'}),ctx);
assert.ok(renderItemDex(s,ctx).includes('Fire Stone')&&!renderItemDex(s,ctx).includes('Linking Cord'));
itemAction(s,'item-detail','fire-stone',ctx);assert.ok(renderItemDex(s,ctx).includes('Delibird Presents')&&renderItemDex(s,ctx).includes('Ninetales'));
set('check:main:25:Male',true);itemAction(s,'item-owned','',ctx);itemAction(s,'item-favorite','',ctx);
assert.equal(itemRecord('fire-stone').owned['scarlet-violet'],true);assert.equal(itemRecord('fire-stone').favorite,true);
itemSubmit(s,'item-game',form({game:''}),ctx);assert.ok(renderItemDex(s,ctx).includes('General checklist'));
itemAction(s,'item-owned','',ctx);assert.equal(itemRecord('fire-stone').owned.general,true);assert.equal(get('check:main:25:Male'),true);assert.ok(exportBackup().records['itemdex:fire-stone']);
openItemReference(s,ctx,'Pecha Berry');assert.equal(s.page,'item-detail');assert.ok(renderItemDex(s,ctx).includes('Cooking recipes'));
itemAction(s,'item-recipes','Pecha Berry',ctx);assert.equal(s.page,'cooking-list');assert.equal(s.cookingQuery,'Pecha Berry');
openItemReference(s,ctx,'unknown item');assert.equal(s.page,'item-list');assert.ok(renderItemDex(s,ctx).includes('No matching items'));
if(data!==sample){
 assert.ok(data.items.length>1800);
 assert.ok(data.items.some(i=>i.art));
 assert.ok(data.items.some(i=>Object.keys(i.machines).length));
 assert.ok(data.items.some(i=>Object.keys(i.locations).length));
 assert.ok(data.items.every(i=>i.id&&i.name&&i.texts&&i.locations));
 console.log('Packaged catalog:',data.items.length,'entries,',data.items.filter(i=>i.art).length,'local item art,',data.items.filter(i=>Object.keys(i.locations).length).length,'location-linked items');
}
console.log('Item categories, game filters, ownership isolation, favorite, evolution links, cooking links and backup passed.');
