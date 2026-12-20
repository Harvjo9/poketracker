import {ingredientParts,CURRY_RANKS} from './cooking-art.js';
import {COOKING_GROUPS,COOKING_RECIPES} from './cooking-data.js';
import {get,set} from './store.js';
const h=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const button=(action,label,value='',cls='outline-btn')=>'<button type="button" class="'+cls+'" data-adv-action="'+action+'" data-value="'+h(value)+'">'+h(label)+'</button>';
const group=id=>COOKING_GROUPS.find(x=>x.id===id);
const all=()=>COOKING_RECIPES; // Legacy personal recipes remain in backups, not in the catalog.
export const cookingRecord=id=>get('cooking:recipe:'+id,{cooked:false,favorite:false,best:'',attempts:[],recipe:'',stats:{}});
const save=(id,record)=>set('cooking:recipe:'+id,record);
const recordFor=s=>all().find(r=>r.id===s.cookingId);
const getList=s=>all().filter(x=>!s.cookingGroup||x.group===s.cookingGroup).filter(x=>{const r=cookingRecord(x.id);return s.cookingFilter==='favorites'?r.favorite:s.cookingFilter==='cooked'?r.cooked:s.cookingFilter==='missing'?!r.cooked:true;}).filter(x=>!s.cookingQuery||[x.name,x.ingredients,x.powers,...Object.values(cookingRecord(x.id).stats||{})].some(v=>String(v||'').toLowerCase().includes(s.cookingQuery.toLowerCase())));
function img(r){return '<span class="cook-art"><img src="./assets/cooking/'+h(r.id)+'.png" alt="'+h(r.name)+'" loading="lazy" data-adv-art><span hidden aria-label="Artwork unavailable">'+group(r.group).icon+'</span></span>';}
function ingredients(r){return '<div class="cook-ingredients">'+ingredientParts(r).map(x=>'<div class="cook-ingredient"><span class="cook-ingredient-art"><img src="./assets/cooking/ingredient-'+h(x.key)+'.png" alt="'+h(x.name)+'" data-adv-art loading="lazy"><span hidden>◇</span></span><b>'+h(x.text)+'</b></div>').join('')+'</div>';}
function ratingPicture(g,r){const rank=g.id==='curry'?CURRY_RANKS.find(x=>x.name===r):null;if(rank)return '<span class="cook-rank-art"><img src="'+rank.local+'" alt="'+h(r)+'" data-adv-art data-adv-art-alt="'+rank.url+'"><span hidden>◇</span></span>';const stars=r.match(/^(\d+) star/);if(stars)return '<span class="cook-rating-stars" aria-hidden="true">'+('★'.repeat(Number(stars[1])))+('☆'.repeat((g.id==='donut'?5:3)-Number(stars[1])))+'</span>';return '<span class="cook-rating-stars" aria-hidden="true">'+('★'.repeat(Math.max(1,g.ratings.indexOf(r)+1)))+'</span>';}
function ratingPicker(g,v){return '<fieldset class="cook-ratings"><legend>Game rating</legend>'+g.ratings.map(r=>'<label class="cook-rating"><input type="radio" name="rating" value="'+h(r)+'" '+(v.best===r?'checked':'')+'>'+ratingPicture(g,r)+'<b>'+h(r)+'</b></label>').join('')+'<label class="cook-rating"><input type="radio" name="rating" value="" '+(!v.best?'checked':'')+'> Not recorded</label></fieldset>';}
function field(n,l,v='',attrs=''){return '<label>'+h(l)+'<input name="'+h(n)+'" value="'+h(v)+'" '+attrs+'></label>';}
const option=(value,label,current)=>'<option value="'+h(value)+'" '+(current===value?'selected':'')+'>'+h(label)+'</option>';
export function renderCooking(s){
 if(s.page==='cooking-detail'){
  const r=recordFor(s);if(!r)return '<p>Recipe unavailable.</p>';
  const g=group(r.group),v=cookingRecord(r.id),stats=v.stats||{};
  return '<div class="adv-panel cook-detail">'+img(r)+'<h2>'+h(r.name)+'</h2><p>'+h(g.game)+(r.num?' · #'+r.num:'')+'</p><div class="adv-actions">'+button('cook-owned',v.cooked?'✓ Cooked':'Mark cooked')+button('cook-favorite',v.favorite?'♥ Favorited':'♡ Favorite')+'</div><h3>Ingredients</h3>'+ingredients(r)+(r.powers?'<p>'+h(r.powers)+'</p>':'')+'<p><a href="'+h(g.source)+'" rel="noopener noreferrer">Game recipe & ingredient guide</a></p><form data-adv-form="cook-attempt"><h3>My cooking result</h3>'+(g.ratings.length?ratingPicker(g,v)+'<p>Best recorded: '+h(v.best||'Not recorded')+'</p>':'<p class="small-note">Record game-specific quality or stats below.</p>')+g.fields.map(x=>field('stat-'+x,x,stats[x]||'','maxlength="180"')).join('')+'<button class="outline-btn" name="mode" value="attempt" type="submit">Record cooking result</button></form><details><summary>Cooking history ('+(v.attempts||[]).length+')</summary>'+ (v.attempts||[]).slice().reverse().map(a=>'<div class="cook-attempt"><b>'+h(a.date.slice(0,10))+'</b> · '+h(a.rating||'No game rating')+'<p>'+h(a.recipe)+'</p><small>'+h(Object.entries(a.stats||{}).filter(([,x])=>x).map(([k,x])=>k+': '+x).join(' · '))+'</small></div>').join('')+'</details></div>';
 }
 if(s.page==='cooking-list'){
 const g=group(s.cookingGroup);const list=getList(s),total=all().filter(r=>!g||r.group===g.id);
 return '<div class="adv-panel"><h2>'+h(g?.name||'All recipes')+'</h2><p>'+h(g?.game||'All games')+' · '+total.filter(r=>cookingRecord(r.id).cooked).length+'/'+total.length+' cooked</p><form data-adv-form="cook-filter"><div class="adv-fields">'+field('query','Search recipe, ingredients, powers',s.cookingQuery||'','type="search"')+'<label>Show<select name="filter">'+[['all','All recipes'],['cooked','Cooked'],['missing','Missing'],['favorites','Favorites']].map(([x,y])=>option(x,y,s.cookingFilter||'all')).join('')+'</select></label></div><button class="outline-btn" type="submit">Apply filters</button></form>'+(g?'<a href="'+h(g.source)+'">Recipe reference</a>':'')+'</div><div class="cook-list">'+list.slice(0,s.cookingLimit||60).map(r=>{const v=cookingRecord(r.id);return '<button type="button" class="adv-trainer-row cook-row" data-adv-action="cook-detail" data-value="'+h(r.id)+'">'+img(r)+'<span><b>'+h((r.num?'#'+String(r.num).padStart(3,'0')+' · ':'')+r.name)+'</b><small>'+h([v.cooked?'Cooked':'Not cooked',v.best,v.favorite?'♥':''].filter(Boolean).join(' · '))+'</small></span><span>›</span></button>';}).join('')+(list.length?'':'<p>No matching recipes.</p>')+'</div>'+ (list.length>(s.cookingLimit||60)?button('cook-more','Show more'):'');
 }
 return '<div class="adv-panel"><h2>Your recipe book</h2><div class="adv-actions">'+button('cook-group','♥ Favorites','favorites')+'</div></div><div class="adv-grid">'+COOKING_GROUPS.map(g=>{const list=all().filter(r=>r.group===g.id);return '<button class="adv-tile" data-adv-action="cook-group" data-value="'+g.id+'"><span>'+g.icon+'</span><b>'+h(g.name)+'</b><small>'+h(g.game)+'</small><small>'+list.filter(r=>cookingRecord(r.id).cooked).length+'/'+list.length+' cooked</small></button>';}).join('')+'</div>';
}
export function cookingAction(s,a,v,ctx){
 if(a==='cook-group'){s.cookingGroup=v==='favorites'?'':v;s.cookingFilter=v==='favorites'?'favorites':'all';s.cookingQuery='';s.cookingLimit=60;s.page='cooking-list';}
 if(a==='cook-more')s.cookingLimit=(s.cookingLimit||60)+60;
 if(a==='cook-detail'&&all().some(r=>r.id===v)){s.cookingId=v;s.page='cooking-detail';}
 const r=recordFor(s);if(r&&['cook-owned','cook-favorite'].includes(a)){const current=cookingRecord(r.id),key=a==='cook-owned'?'cooked':'favorite';save(r.id,{...current,[key]:!current[key]});}
 ctx.render();
}
export function cookingSubmit(s,kind,f,ctx,mode='attempt'){
 const val=k=>String(f.get(k)||'').trim();
 if(kind==='cook-filter'){s.cookingQuery=val('query');s.cookingFilter=val('filter');s.cookingLimit=60;}
 if(kind==='cook-attempt'){const r=recordFor(s);if(!r)return;const g=group(r.group),v=cookingRecord(r.id),rating=val('rating'),stats=Object.fromEntries(g.fields.map(k=>[k,val('stat-'+k).slice(0,180)])),recipe=v.recipe||'',personal=v.personal||'';if(rating&&!g.ratings.includes(rating))throw Error('Invalid rating');const attempt={date:new Date().toISOString(),rating,stats,recipe,personal};const add=mode!=='recipe';save(r.id,{...v,stats,recipe,personal,cooked:v.cooked||add,best:add&&g.ratings.indexOf(rating)>g.ratings.indexOf(v.best)?rating:v.best,attempts:add?[...(v.attempts||[]),attempt].slice(-100):v.attempts||[]});}
 ctx.render();
}
