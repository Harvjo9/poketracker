import {get,set} from './store.js';
import {DONUT_BERRIES,DONUT_FLAVORS,DONUT_POWERS} from './donut-guide.js';
import {COOKING_RECIPES} from './cooking-data.js';
import {ingredientParts,ingredientKey} from './cooking-art.js';
const h=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const itemSlug=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').replace(/^pok-ball$/,'poke-ball');
const human=v=>String(v||'').replace(/-/g,' ').replace(/\b\w/g,x=>x.toUpperCase());
const categories=[['balls','Poké Balls','●'],['berries','Berries','🫐'],['evolution','Evolution items','🌿'],['held','Held items','🎗'],['mega','Mega Stones','💎'],['z','Z-Crystals','♦'],['machines','TMs, HMs & TRs','💿'],['key','Key items','🔑'],['fossils','Fossils','🦴'],['training','Mints, vitamins & training','✨'],['medicine','Medicine','✚'],['cooking','Cooking & crafting','🍳'],['other','Other items','📦']];
const fossil=/fossil|old-amber|dome-fossil|helix-fossil/;
export function itemCategory(i){
 const c=i.category,id=i.id;
 if(['standard-balls','special-balls','apricorn-balls'].includes(c)||/(^|-)ball$/.test(id)&&!['light-ball','iron-ball','smoke-ball','snowball'].includes(id))return 'balls';
 if(id.endsWith('-berry')||['effort-drop','in-a-pinch','picky-healing','type-protection','baking-only','catching-bonus'].includes(c))return 'berries';
 if(fossil.test(id))return 'fossils';
 if(c==='mega-stones')return 'mega';
 if(c==='z-crystals')return 'z';
 if(c==='all-machines'||/^(tm|hm|tr)\d+/.test(id))return 'machines';
 if(c==='evolution'||['linking-cord','black-augurite','peat-block','auspicious-armor','malicious-armor','syrupy-apple','unremarkable-teacup','masterpiece-teacup','metal-alloy','upgrade','up-grade'].includes(id))return 'evolution';
 if(['vitamins','nature-mints','effort-training','training','species-candies'].includes(c)||id.endsWith('-mint'))return 'training';
 if(['healing','pp-recovery','revival','status-cures','medicine'].includes(c))return 'medicine';
 if(['curry-ingredients','sandwich-ingredients','tm-materials','picnic'].includes(c)||id.endsWith('-herba-mystica'))return 'cooking';
 if(['held-items','choice','bad-held-items','plates','species-specific','type-enhancement','scarves','jewels','memories'].includes(c))return 'held';
 if(['event-items','gameplay','plot-advancement','dex-completion','apricorn-box','data-cards'].includes(c))return 'key';
 return 'other';
}
const supplements=DONUT_BERRIES.filter(b=>b.hyper).map(b=>({id:itemSlug(b.name),name:b.name,category:'berry',categoryName:'Hyperspace Berries',texts:{'mega-dimension':'Hyperspace berry used in Ansha’s donuts. Flavor values: '+DONUT_FLAVORS.map((f,i)=>f+' '+b.flavors[i]).join(', ')+'.'},effect:'Base level boost +'+b.level+'; '+b.calories+' calories per berry.',locations:{},generations:[9],machines:{},art:false,berry:true}));
// Hisui crafting ingredients omitted by the upstream item catalog. Derived from the existing recipe reference.
for(const part of new Map(COOKING_RECIPES.filter(r=>r.group==='cake').flatMap(ingredientParts).map(x=>[x.itemKey,x])).values()){
 supplements.push({id:part.itemKey,name:part.name,category:'crafting',categoryName:'Hisui crafting ingredients',texts:{'legends-arceus':'Crafting ingredient used in Hisui food recipes.'},locations:{},generations:[8],machines:{},effect:'Used for lure cake crafting.',art:false,cookingArt:'./assets/cooking/ingredient-'+part.key+'.png'});
}
// The bundled reference catalog is immutable for the lifetime of the loaded dataset.
const catalogCache=new WeakMap();
function indexedCatalog(data){if(!data?.items)return {rows:[],byKey:new Map()};if(catalogCache.has(data))return catalogCache.get(data);const catalog=new Map(data.items.map(r=>[r.id,r]));for(const b of supplements)if(!catalog.has(b.id))catalog.set(b.id,b);const rows=[...catalog.values()].sort((a,b)=>a.name.localeCompare(b.name)),byKey=new Map();for(const i of rows){for(const key of [i.id,itemSlug(i.name)])if(!byKey.has(key))byKey.set(key,i);}const indexed={rows,byKey};catalogCache.set(data,indexed);return indexed;}
export function itemCatalog(data){return indexedCatalog(data).rows.slice();}
export function findItem(data,value){return indexedCatalog(data).byKey.get(itemSlug(value));}
const itemGames=i=>[...new Set([...Object.keys(i.texts||{}),...Object.keys(i.locations||{}),...Object.keys(i.machines||{})])];
export const itemRecord=id=>get('itemdex:'+id,{favorite:false,owned:{}});
const save=(id,r)=>set('itemdex:'+id,r);
const scope=s=>s.itemGame||'general';
const owned=(i,s)=>Boolean(itemRecord(i.id).owned?.[scope(s)]);
const btn=(a,t,v='')=>'<button type="button" class="outline-btn" data-adv-action="'+a+'" data-value="'+h(v)+'">'+h(t)+'</button>';
const option=(v,l,c)=>'<option value="'+h(v)+'" '+(v===c?'selected':'')+'>'+h(l)+'</option>';
const label=(data,g)=>data?.games?.[g]||human(g);
const catLabel=c=>categories.find(x=>x[0]===c)?.[1]||'Other items';
function art(i){const berry=DONUT_BERRIES.some(b=>itemSlug(b.name)===i.id);const local=i.cookingArt|| (i.art?'./assets/item-dex/'+i.id+'.png':berry?'./assets/cooking/ingredient-donut-'+ingredientKey(i.name)+'.png':'./assets/item-dex/'+i.id+'.png');return '<span class="item-dex-art"><img src="'+h(local)+'" alt="" data-adv-art loading="lazy" data-adv-art-alt="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/'+h(i.id)+'.png"><span hidden aria-label="Artwork unavailable">'+(categories.find(x=>x[0]===itemCategory(i))?.[2]||'◇')+'</span></span>';}
const recipesFor=i=>COOKING_RECIPES.filter(r=>ingredientParts(r).some(p=>itemSlug(p.name)===i.id||itemSlug(p.name)===itemSlug(i.name)));
export function evolutionUses(i,ency){const results=[];const key=itemSlug(i.name);for(const [id,s] of Object.entries(ency?.species||{}))for(const e of s.evolution||[]){if((e.conditions||[]).some(c=>/^(use|hold) item:/i.test(c)&&[i.id,key].includes(itemSlug(c.split(':').slice(1).join(':').trim())))){results.push({id:Number(id),parent:s.parent,game:e.game,condition:e.conditions.join(' · '),method:e.method});}}return results;}
function list(s,ctx){
 const data=ctx.itemData,all=itemCatalog(data);if(!all.length)return '<div class="adv-panel"><p>Item reference is loading or unavailable. Try reopening the app.</p></div>';
 const g=s.itemGame||'',c=s.itemCategory||'',q=(s.itemQuery||'').toLowerCase().trim(),filter=s.itemFilter||'all';
 const rows=all.filter(i=>(!c||itemCategory(i)===c)&&(!g||itemGames(i).includes(g))&&(!q||[i.name,i.id,i.effect,...Object.values(i.machines||{}),...Object.values(i.locations||{}).map(x=>x.text)].some(v=>String(v).toLowerCase().includes(q)))&&(filter==='all'||filter==='favorite'&&itemRecord(i.id).favorite||filter==='owned'&&owned(i,s)||filter==='missing'&&!owned(i,s)));
 const groups=Object.keys(data.games||{}).filter(id=>all.some(i=>itemGames(i).includes(id)));
 const base=all.filter(i=>(!c||itemCategory(i)===c)&&(!g||itemGames(i).includes(g)));
 return '<div class="adv-panel item-dex-controls"><h2>Item Dex</h2><p>'+all.length.toLocaleString()+' catalog entries · '+base.filter(i=>owned(i,s)).length+'/'+base.length+' marked owned'+(g?' in '+h(label(data,g)):' (general checklist)')+'</p><form data-adv-form="item-filter"><div class="adv-fields"><label>Search<input name="query" type="search" value="'+h(s.itemQuery||'')+'" placeholder="Item, effect, move or location"></label><label>Category<select name="category">'+option('','All categories',c)+categories.map(([id,t])=>option(id,t,c)).join('')+'</select></label><label>Game reference<select name="game">'+option('','All games',g)+groups.map(id=>option(id,label(data,id),g)).join('')+'</select></label><label>Show<select name="filter">'+[['all','All items'],['owned','Owned'],['missing','Not marked owned'],['favorite','Favorites']].map(([k,l])=>option(k,l,filter)).join('')+'</select></label></div><button class="outline-btn" type="submit">Apply filters</button></form><p class="small-note">Game filters indicate documented descriptions, moves or location records, not guaranteed availability. Ownership is optional and separate by game.</p><p>'+rows.length+' matches</p></div><div class="cook-list">'+rows.slice(0,s.itemLimit||60).map(i=>'<button type="button" class="adv-trainer-row item-dex-row" data-adv-action="item-detail" data-value="'+h(i.id)+'">'+art(i)+'<span><b>'+h(i.name)+'</b><small>'+h(catLabel(itemCategory(i)))+(owned(i,s)?' · ✓ Owned':'')+(itemRecord(i.id).favorite?' · ♥':'')+(g&&i.machines?.[g]?' · '+h(i.machines[g]):'')+'</small></span><span>›</span></button>').join('')+(rows.length?'':'<p>No matching items.</p>')+'</div>'+(rows.length>(s.itemLimit||60)?btn('item-more','Show more'):'');
}
function home(s,ctx){const all=itemCatalog(ctx.itemData);if(!all.length)return list(s,ctx);return '<div class="adv-panel"><h2>Item Dex</h2><p>'+all.length.toLocaleString()+' items · '+all.filter(i=>itemRecord(i.id).favorite).length+' favorites</p><div class="adv-actions">'+btn('item-category','All items','')+btn('item-favorites','♥ Favorites')+'</div></div><div class="adv-grid">'+categories.map(([id,n,icon])=>{const rows=all.filter(i=>itemCategory(i)===id);return '<button class="adv-tile" data-adv-action="item-category" data-value="'+id+'"><span>'+icon+'</span><b>'+h(n)+'</b><small>'+rows.length+' items</small></button>';}).join('')+'</div><div class="adv-panel"><p class="small-note">Reference data: <a href="https://pokeapi.co/docs/v2#items">PokéAPI</a> · locations: <a href="https://www.serebii.net/itemdex/">Serebii ItemDex</a>. Item descriptions and locations vary by game.</p></div>';}
function detail(s,ctx){
 const data=ctx.itemData,i=findItem(data,s.itemId);if(!i)return '<div class="adv-panel"><p>Item unavailable.</p>'+btn('item-category','Search catalog')+'</div>';
 const games=itemGames(i),g=s.itemDetailGame??s.itemGame??'',d=g?i.texts?.[g]:'',recent=Object.entries(i.texts||{}).at(-1),loc=g?i.locations?.[g]:null,rec=itemRecord(i.id),active=g||'general',evo=evolutionUses(i,ctx.ency),recipes=recipesFor(i);
 return '<div class="adv-panel item-dex-detail">'+art(i)+'<h2>'+h(i.name)+'</h2><p>'+h(catLabel(itemCategory(i)))+' · '+h(i.categoryName||human(i.category))+'</p><div class="adv-actions">'+btn('item-owned',rec.owned?.[active]?'✓ Owned':'Mark owned')+btn('item-favorite',rec.favorite?'♥ Favorited':'♡ Favorite')+'</div><form data-adv-form="item-game"><label>Game / ownership scope<select name="game">'+option('','General / all games',g)+[...new Set([...games,...(g?[g]:[])])].map(v=>option(v,label(data,v),g)).join('')+'</select></label><button type="submit" class="outline-btn">Apply game</button></form><p class="small-note">Tracking scope: '+h(g?label(data,g):'General checklist')+'. No effect on Pokémon or cooking completion.</p><h3>Use & description</h3>'+(i.effect?'<p>'+h(i.effect)+'</p>':'')+(d?'<p>'+h(d)+'</p>':!g&&recent?'<p>'+h(recent[1])+'</p><small>Reference: '+h(label(data,recent[0]))+'</small>':'<p>No game-specific description recorded.</p>')+(g&&i.machines?.[g]?'<p><b>Teaches:</b> '+h(i.machines[g])+'</p>':!g&&Object.keys(i.machines||{}).length?'<details><summary>Move taught by game</summary>'+Object.entries(i.machines).map(([k,v])=>'<p><b>'+h(label(data,k))+'</b> · '+h(v)+'</p>').join('')+'</details>':'')+'<h3>Where to find it</h3>'+(g?loc?'<p>'+h(loc.text)+'</p><a href="'+h(loc.source)+'">Location reference</a>':'<p>Exact location not indexed for this game.</p>':Object.keys(i.locations||{}).length?'<details open><summary>Documented locations</summary>'+Object.entries(i.locations).map(([k,v])=>'<p><b>'+h(label(data,k))+'</b> — '+h(v.text)+' <a href="'+h(v.source)+'">Source</a></p>').join('')+'</details>':'<p>Exact locations not indexed.</p>')+'<p><a href="https://www.serebii.net/itemdex/">Open full ItemDex location guide</a> · <a href="https://pokeapi.co/api/v2/item/'+h(i.id)+'/">PokéAPI reference</a></p>'+(games.length?'<details><summary>Documented game references ('+games.length+')</summary><p>'+h(games.map(x=>label(data,x)).join(' · '))+'</p></details>':'')+(i.generations?.length?'<p class="small-note">Data indices: generations '+h(i.generations.join(', '))+'.</p>':'')+(evo.length?'<h3>Pokémon evolutions</h3>'+evo.map(e=>'<button type="button" class="adv-trainer-row item-evo-row" data-adv-mon="'+e.id+'"><span><b>'+h(ctx.mon?.(e.parent)?.name||'#'+e.parent)+' → '+h(ctx.mon?.(e.id)?.name||'#'+e.id)+'</b><small>'+h(label(data,e.game))+' · '+h(e.condition)+'</small></span><span>›</span></button>').join(''):'')+(recipes.length?'<h3>Cooking recipes</h3><p>'+recipes.length+' recipes use this ingredient.</p>'+btn('item-recipes','View recipes',i.name):'')+'</div>';
}
export function renderItemDex(s,ctx){return s.page==='item-detail'?detail(s,ctx):s.page==='item-list'?list(s,ctx):home(s,ctx);}
export function openItemReference(s,ctx,value){const i=findItem(ctx.itemData,value);s.itemGame='';s.itemDetailGame='';s.itemCategory='';s.itemFilter='all';s.itemLimit=60;if(i){s.itemId=i.id;s.page='item-detail';}else{s.itemQuery=value||'';s.page='item-list';}}
export function itemAction(s,a,v,ctx){const reset=()=>{s.itemCategory='';s.itemGame='';s.itemQuery='';s.itemFilter='all';s.itemLimit=60;};
 if(a==='item-category'||a==='item-favorites'){reset();s.itemCategory=a==='item-category'?v:'';s.itemFilter=a==='item-favorites'?'favorite':'all';s.page='item-list';}
 else if(a==='item-detail'){s.itemId=v;s.itemDetailGame=s.itemGame||'';s.page='item-detail';}
 else if(a==='item-more')s.itemLimit=(s.itemLimit||60)+60;
 else if(a==='item-recipes'){s.cookingGroup='';s.cookingFilter='all';s.cookingEffect='';s.cookingType='';s.donutFlavor='';s.donutStars='';s.cookingQuery=v;s.cookingLimit=60;s.page='cooking-list';}
 else if(['item-owned','item-favorite'].includes(a)){const i=findItem(ctx.itemData,s.itemId);if(i){const r=itemRecord(i.id),g=s.itemDetailGame||'general';save(i.id,a==='item-favorite'?{...r,favorite:!r.favorite}:{...r,owned:{...r.owned,[g]:!r.owned?.[g]}});}}
 ctx.render();
}
export function itemSubmit(s,kind,f,ctx){const val=k=>String(f.get(k)||'').trim();if(kind==='item-filter'){s.itemQuery=val('query');s.itemCategory=val('category');s.itemGame=val('game');s.itemFilter=val('filter');s.itemLimit=60;}else if(kind==='item-game')s.itemDetailGame=val('game');ctx.render();}
