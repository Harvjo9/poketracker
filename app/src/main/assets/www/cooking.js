import {COOKING_GROUPS,COOKING_RECIPES} from './cooking-data.js';
import {get,set} from './store.js';
const h=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const button=(action,label,value='',cls='outline-btn')=>'<button type="button" class="'+cls+'" data-adv-action="'+action+'" data-value="'+h(value)+'">'+h(label)+'</button>';
const group=id=>COOKING_GROUPS.find(x=>x.id===id);
const all=()=>[...COOKING_RECIPES,...get('cooking:custom',[])];
export const cookingRecord=id=>get('cooking:recipe:'+id,{cooked:false,favorite:false,best:'',attempts:[],recipe:'',stats:{}});
const save=(id,record)=>set('cooking:recipe:'+id,record);
const recordFor=s=>all().find(r=>r.id===s.cookingId);
const getList=s=>all().filter(x=>!s.cookingGroup||x.group===s.cookingGroup).filter(x=>{const r=cookingRecord(x.id);return s.cookingFilter==='favorites'?r.favorite:s.cookingFilter==='cooked'?r.cooked:s.cookingFilter==='missing'?!r.cooked:true;}).filter(x=>!s.cookingQuery||[x.name,x.ingredients,x.powers,cookingRecord(x.id).recipe,...Object.values(cookingRecord(x.id).stats||{})].some(v=>String(v||'').toLowerCase().includes(s.cookingQuery.toLowerCase())));
function img(r){return '<span class="cook-art"><img src="./assets/cooking/'+h(r.id)+'.png" alt="'+h(r.name)+'" loading="lazy" data-adv-art><span hidden aria-label="Artwork unavailable">'+group(r.group).icon+'</span></span>';}
function field(n,l,v='',attrs=''){return '<label>'+h(l)+'<input name="'+h(n)+'" value="'+h(v)+'" '+attrs+'></label>';}
const option=(value,label,current)=>'<option value="'+h(value)+'" '+(current===value?'selected':'')+'>'+h(label)+'</option>';
export function renderCooking(s){
 if(s.page==='cooking-detail'){
  const r=recordFor(s);if(!r)return '<p>Recipe unavailable.</p>';
  const g=group(r.group),v=cookingRecord(r.id),stats=v.stats||{};
  return '<div class="adv-panel cook-detail">'+img(r)+'<h2>'+h(r.name)+'</h2><p>'+h(g.game)+(r.num?' · #'+r.num:'')+'</p><div class="adv-actions">'+button('cook-owned',v.cooked?'✓ Cooked':'Mark cooked')+button('cook-favorite',v.favorite?'♥ Favorited':'♡ Favorite')+'</div><h3>Recipe</h3><p>'+h(r.ingredients)+'</p>'+(r.powers?'<p>'+h(r.powers)+'</p>':'')+'<p><a href="'+h(g.source)+'" rel="noopener noreferrer">Game recipe & ingredient guide</a></p><form data-adv-form="cook-attempt"><h3>My cooking result</h3>'+(g.ratings.length?'<label>Game rating<select name="rating">'+option('','Not recorded','')+g.ratings.map(x=>option(x,x,'')).join('')+'</select></label><p>Best recorded: '+h(v.best||'Not recorded')+'</p>':'<p class="small-note">Record game-specific quality or stats below.</p>')+g.fields.map(x=>field('stat-'+x,x,stats[x]||'','maxlength="180"')).join('')+'<label>Exact ingredients / custom recipe<textarea name="recipe" maxlength="1200">'+h(v.recipe||'')+'</textarea></label><label>Personal rating (optional)<select name="personal">'+option('','Not rated','')+[1,2,3,4,5].map(x=>option(String(x),x+' / 5',String(v.personal||''))).join('')+'</select></label><button class="outline-btn" name="mode" value="recipe" type="submit">Save recipe & notes</button><button class="outline-btn" name="mode" value="attempt" type="submit">Record cooking attempt</button></form><details><summary>Cooking history ('+(v.attempts||[]).length+')</summary>'+ (v.attempts||[]).slice().reverse().map(a=>'<div class="cook-attempt"><b>'+h(a.date.slice(0,10))+'</b> · '+h(a.rating||'No game rating')+'<p>'+h(a.recipe)+'</p><small>'+h(Object.entries(a.stats||{}).filter(([,x])=>x).map(([k,x])=>k+': '+x).join(' · '))+'</small></div>').join('')+'</details></div>';
 }
 if(s.page==='cooking-custom')return '<form class="adv-panel" data-adv-form="cook-custom"><h2>New personal recipe</h2><label>Collection<select name="group">'+COOKING_GROUPS.map(g=>option(g.id,g.name,s.cookingGroup)).join('')+'</select></label>'+field('name','Recipe name','','required maxlength="100"')+'<label>Ingredients and quantities<textarea name="ingredients" required maxlength="1200"></textarea></label><label>Effects / method<textarea name="powers" maxlength="1000"></textarea></label><button class="outline-btn" type="submit">Save recipe</button></form>';
 if(s.page==='cooking-list'){
 const g=group(s.cookingGroup);const list=getList(s),total=all().filter(r=>!g||r.group===g.id);
 return '<div class="adv-panel"><h2>'+h(g?.name||'All recipes')+'</h2><p>'+h(g?.game||'All games')+' · '+total.filter(r=>cookingRecord(r.id).cooked).length+'/'+total.length+' cooked</p><form data-adv-form="cook-filter"><div class="adv-fields">'+field('query','Search recipe, ingredients, powers',s.cookingQuery||'','type="search"')+'<label>Show<select name="filter">'+[['all','All recipes'],['cooked','Cooked'],['missing','Missing'],['favorites','Favorites']].map(([x,y])=>option(x,y,s.cookingFilter||'all')).join('')+'</select></label></div><button class="outline-btn" type="submit">Apply filters</button></form>'+button('cook-custom','＋ Add custom recipe')+(g?'<a href="'+h(g.source)+'">Recipe reference</a>':'')+'</div><div class="cook-list">'+list.slice(0,s.cookingLimit||60).map(r=>{const v=cookingRecord(r.id);return '<button type="button" class="adv-trainer-row cook-row" data-adv-action="cook-detail" data-value="'+h(r.id)+'">'+img(r)+'<span><b>'+h((r.num?'#'+String(r.num).padStart(3,'0')+' · ':'')+r.name)+'</b><small>'+h([v.cooked?'Cooked':'Not cooked',v.best,v.favorite?'♥':''].filter(Boolean).join(' · '))+'</small></span><span>›</span></button>';}).join('')+(list.length?'':'<p>No matching recipes.</p>')+'</div>'+ (list.length>(s.cookingLimit||60)?button('cook-more','Show more'):'');
 }
 return '<div class="adv-panel"><h2>Your recipe book</h2><div class="adv-actions">'+button('cook-group','♥ Favorites','favorites')+button('cook-custom','＋ Custom recipe')+'</div></div><div class="adv-grid">'+COOKING_GROUPS.map(g=>{const list=all().filter(r=>r.group===g.id);return '<button class="adv-tile" data-adv-action="cook-group" data-value="'+g.id+'"><span>'+g.icon+'</span><b>'+h(g.name)+'</b><small>'+h(g.game)+'</small><small>'+list.filter(r=>cookingRecord(r.id).cooked).length+'/'+list.length+' cooked</small></button>';}).join('')+'</div>';
}
export function cookingAction(s,a,v,ctx){
 if(a==='cook-group'){s.cookingGroup=v==='favorites'?'':v;s.cookingFilter=v==='favorites'?'favorites':'all';s.cookingQuery='';s.cookingLimit=60;s.page='cooking-list';}
 if(a==='cook-custom')s.page='cooking-custom';
 if(a==='cook-more')s.cookingLimit=(s.cookingLimit||60)+60;
 if(a==='cook-detail'&&all().some(r=>r.id===v)){s.cookingId=v;s.page='cooking-detail';}
 const r=recordFor(s);if(r&&['cook-owned','cook-favorite'].includes(a)){const current=cookingRecord(r.id),key=a==='cook-owned'?'cooked':'favorite';save(r.id,{...current,[key]:!current[key]});}
 ctx.render();
}
export function cookingSubmit(s,kind,f,ctx,mode='attempt'){
 const val=k=>String(f.get(k)||'').trim();
 if(kind==='cook-filter'){s.cookingQuery=val('query');s.cookingFilter=val('filter');s.cookingLimit=60;}
 if(kind==='cook-custom'){const g=group(val('group')),name=val('name').slice(0,100);if(!g||!name||!val('ingredients'))throw Error('Enter a recipe name and ingredients.');const id='custom-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);set('cooking:custom',[...get('cooking:custom',[]),{group:g.id,id,name,ingredients:val('ingredients').slice(0,1200),powers:val('powers').slice(0,1000)}]);s.cookingId=id;s.page='cooking-detail';}
 if(kind==='cook-attempt'){const r=recordFor(s);if(!r)return;const g=group(r.group),v=cookingRecord(r.id),rating=val('rating'),stats=Object.fromEntries(g.fields.map(k=>[k,val('stat-'+k).slice(0,180)])),recipe=val('recipe').slice(0,1200),personal=val('personal');if(rating&&!g.ratings.includes(rating))throw Error('Invalid rating');const attempt={date:new Date().toISOString(),rating,stats,recipe,personal};const add=mode!=='recipe';save(r.id,{...v,stats,recipe,personal,cooked:v.cooked||add,best:add&&g.ratings.indexOf(rating)>g.ratings.indexOf(v.best)?rating:v.best,attempts:add?[...(v.attempts||[]),attempt].slice(-100):v.attempts||[]});}
 ctx.render();
}
