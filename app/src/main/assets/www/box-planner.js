import {getRecords,set,checked} from './store.js';
export const PREFIX='box-plan:';
export const CATEGORIES=[['national','Living Dex'],['shiny','Shiny Dex'],['alpha','Alpha Dex'],['shiny-alpha','Shiny Alpha Dex'],['forms','Forms & regional'],['origin','Game-origin Dex'],['all','All specimen targets']];
const h=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clean=(v,n=80)=>String(v??'').trim().slice(0,n);
const uid=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
const sizeOf=n=>{const x=Number(n);if(![6,12,18,24,30,36,42,48,54,60].includes(x))throw Error('Choose a supported box capacity.');return x;};
const catOf=x=>{if(!CATEGORIES.some(([k])=>k===x))throw Error('Choose a collection category.');return x;};
export function boxTargets(rows){
 const map=new Map();
 for(const row of rows||[]){
  if(!row.required||row.custom||!row.sid||!['specimen','origin'].includes(row.kind))continue;
  const categories=['all'];
  if(row.collection==='national')categories.push('national');
  else if(row.kind==='origin')categories.push('origin');
  else if(row.shiny&&row.alpha)categories.push('shiny-alpha');
  else if(row.shiny)categories.push('shiny');
  else if(row.alpha)categories.push('alpha');
  else if(['forms','living'].includes(row.group))categories.push('forms');
  const old=map.get(row.key);
  if(old){old.categories=[...new Set([...old.categories,...categories])];continue;}
  map.set(row.key,{key:row.key,sid:row.sid,name:row.name,title:row.title,collection:row.collection,itemId:row.itemId,owned:!!row.owned,categories});
 }
 return [...map.values()].sort((a,b)=>a.sid-b.sid||a.name.localeCompare(b.name)||a.key.localeCompare(b.key));
}
export function boxes(){return Object.entries(getRecords()).filter(([k,r])=>k.startsWith(PREFIX)&&r?.value&&Array.isArray(r.value.slots)).map(([k,r])=>({...r.value,id:k.slice(PREFIX.length)})).sort((a,b)=>a.storage.localeCompare(b.storage)||a.name.localeCompare(b.name,undefined,{numeric:true}));}
const find=id=>boxes().find(x=>x.id===id);
const save=b=>set(PREFIX+b.id,b);
function details(raw){const name=clean(raw.name);if(!name)throw Error('Enter a box name.');return {name,storage:clean(raw.storage)||'Pokémon HOME',category:catOf(raw.category),capacity:sizeOf(raw.capacity),notes:clean(raw.notes,1000)};}
export function createBox(raw,id=uid()){const b=details(raw);return {...b,id,slots:Array(b.capacity).fill(null)};}
export function editBox(b,raw){const d=details(raw);if(d.capacity<b.capacity&&b.slots.slice(d.capacity).some(Boolean))throw Error('Clear the occupied slots before shrinking this box.');return {...b,...d,slots:Array.from({length:d.capacity},(_,i)=>b.slots[i]||null)};}
function indexOf(b,i){const n=Number(i);if(!Number.isInteger(n)||n<0||n>=b.capacity)throw Error('Invalid box slot.');return n;}
export function put(b,i,target){const slots=b.slots.slice();slots[indexOf(b,i)]=target?{key:target.key,sid:target.sid,name:target.name,title:target.title}:null;return {...b,slots};}
export function swap(b,a,z){const slots=b.slots.slice(),i=indexOf(b,a),j=indexOf(b,z);[slots[i],slots[j]]=[slots[j],slots[i]];return {...b,slots};}
export function filterTargets(targets,category,query='',ownership='all'){
 const q=clean(query).toLowerCase(), digits=q.replace(/^#/,'');
 return targets.filter(t=>t.categories.includes(category)&&(ownership==='all'||(ownership==='owned'?t.owned:!t.owned))&&(!q||t.name.toLowerCase().includes(q)||t.title.toLowerCase().includes(q)||(/^\d+$/.test(digits)&&t.sid===Number(digits))));
}
export function suggest(b,list,targets,ownership='all'){
 const used=new Set([...list.filter(x=>x.storage.toLowerCase()===b.storage.toLowerCase()&&x.id!==b.id),b].flatMap(x=>x.slots.filter(Boolean).map(t=>t.key)));
 const empty=b.slots.filter(x=>!x).length;
 return filterTargets(targets,b.category,'',ownership).filter(t=>!used.has(t.key)).slice(0,empty);
}
export function fill(b,targets){let i=0;const used=new Set(b.slots.filter(Boolean).map(t=>t.key));const queue=targets.filter(t=>{if(used.has(t.key))return false;used.add(t.key);return true;});return {...b,slots:b.slots.map(s=>s||((i<queue.length)?(({key,sid,name,title})=>({key,sid,name,title}))(queue[i++]):null))};}
export const boxState=()=>({page:'hub',id:'',slot:0,query:'',category:'national',ownership:'all',move:null,confirm:'',suggestFilter:'all'});
const btn=(a,v,label,cls='outline-btn',other='')=>'<button type="button" class="'+cls+'" data-box-action="'+a+'" data-value="'+h(v)+'" '+other+'>'+h(label)+'</button>';
const opts=(rows,value)=>rows.map(([k,l])=>'<option value="'+h(k)+'" '+(String(value)===String(k)?'selected':'')+'>'+h(l)+'</option>').join('');
const field=(name,label,choices,value)=>'<label>'+h(label)+'<select name="'+name+'">'+opts(choices,value)+'</select></label>';
const inp=(name,label,value,extra='')=>'<label>'+h(label)+'<input name="'+name+'" value="'+h(value||'')+'" '+extra+'></label>';
const page=(title,body)=>'<section class="page box-planner"><div class="page-title"><h1>'+h(title)+'</h1></div><button type="button" class="outline-btn" data-app-back>‹ Back</button>'+body+'</section>';
const stats=b=>({filled:b.slots.filter(Boolean).length,owned:b.slots.filter(t=>t&&checked(t.key)).length});
function editForm(b,ctx){const d=b||ctx.defaultBox||{};const storage=[...new Set(['Pokémon HOME',...ctx.games.map(g=>g.label),...boxes().map(x=>x.storage)])];return '<form class="setting-card box-form" data-box-form="'+(b?'edit':'new')+'">'+inp('name','Box name',b?.name,'maxlength="80" required placeholder="e.g. Living Dex 001–030"')+inp('storage','Storage / game',d.storage||'Pokémon HOME','list="box-storage" maxlength="80"')+'<datalist id="box-storage">'+storage.map(g=>'<option value="'+h(g)+'"></option>').join('')+'</datalist>'+field('category','Planning category',CATEGORIES,d.category||'national')+field('capacity','Slots',[6,12,18,24,30,36,42,48,54,60].map(n=>[n,n+' slots']),d.capacity||30)+'<label>Notes<textarea name="notes" rows="3" maxlength="1000">'+h(b?.notes||'')+'</textarea></label><button class="primary-btn" type="submit">'+(b?'Save box':'Create box')+'</button></form>';}
function hub(){const list=boxes(),groups=new Map();for(const b of list){if(!groups.has(b.storage))groups.set(b.storage,[]);groups.get(b.storage).push(b);}return '<div class="setting-card box-summary"><div><b>'+list.length+'</b><small>Boxes</small></div><div><b>'+list.reduce((n,b)=>n+stats(b).filled,0)+'</b><small>Planned slots</small></div><div><b>'+list.reduce((n,b)=>n+b.capacity-stats(b).filled,0)+'</b><small>Empty slots</small></div></div>'+btn('new','','＋ New box','primary-btn')+(!list.length?'<div class="setting-card"><p>No boxes yet. Create one for HOME, a game or your custom collections.</p></div>':'')+[...groups].map(([g,rows])=>'<h2>'+h(g)+'</h2>'+rows.map(b=>{const s=stats(b);return '<button type="button" class="setting-card box-list-row" data-box-action="open" data-value="'+h(b.id)+'"><span>▦</span><span><b>'+h(b.name)+'</b><small>'+h(CATEGORIES.find(([k])=>k===b.category)?.[1]||'Custom')+' · '+s.filled+'/'+b.capacity+' planned · '+s.owned+' owned</small></span><span>›</span></button>';}).join('')).join('')+'<p class="small-note">This planner does not access or change your real game or Pokémon HOME storage. Ownership is read from your existing checklists.</p>';}
function boxView(s,b,ctx){const st=stats(b),byKey=new Map(ctx.targets.map(t=>[t.key,t]));return '<div class="setting-card"><div class="box-head"><div><h2>'+h(b.name)+'</h2><p>'+h(b.storage)+' · '+h(CATEGORIES.find(([k])=>k===b.category)?.[1])+'</p></div>'+btn('edit','','Edit')+'</div><div class="box-summary"><div><b>'+st.filled+'/'+b.capacity+'</b><small>Planned</small></div><div><b>'+st.owned+'</b><small>Owned</small></div><div><b>'+(b.capacity-st.filled)+'</b><small>Empty</small></div></div>'+(b.notes?'<p>'+h(b.notes)+'</p>':'')+'<div class="box-grid">'+b.slots.map((r,i)=>'<button type="button" class="box-cell'+(r?' planned':'')+(r&&checked(r.key)?' owned':'')+(s.move===i?' move-selected':'')+'" data-box-action="slot" data-value="'+i+'" aria-label="'+h('Slot '+(i+1)+(r?' '+r.name:' empty'))+'"><small>'+(i+1)+'</small>'+(r?(ctx.art(byKey.get(r.key)||r)||'<span>◉</span>')+'<span class="box-cell-name">'+h(r.name)+'</span><span class="box-ownership">'+(checked(r.key)?'✓':'○')+'</span>':'<span class="box-plus">+</span>')+'</button>').join('')+'</div><p class="small-note">'+(s.move!==null?'Tap a destination to move or swap.':'Tap any slot to change its plan. ✓ = owned in checklist; ○ = not marked owned.')+'</p>'+(s.move!==null?btn('cancel-move','','Cancel move'):'')+'</div>'+btn('suggest','','Suggest Pokémon','primary-btn')+' '+btn('next-box','','New box in same storage')+'<div class="setting-card">'+(s.confirm==='delete'?'<p>Delete this box plan? Your checklist will not change.</p>'+btn('delete-confirm','','Delete box','primary-btn')+btn('cancel','','Cancel'):btn('delete','','Delete box'))+'</div>';}
function slotView(s,b,ctx){const r=b.slots[s.slot],matches=filterTargets(ctx.targets,s.category,s.query,s.ownership),show=matches.slice(0,60);return '<div class="setting-card"><h2>Slot '+(s.slot+1)+'</h2>'+(r?'<p>'+h(r.name)+' · '+h(r.title)+'</p>'+btn('move','','Move / swap')+' '+btn('clear','','Clear slot')+' <button type="button" class="outline-btn" data-mon="'+r.sid+'">Dex entry</button>':'<p>Empty slot</p>')+'</div><form class="setting-card box-form" data-box-form="search">'+inp('query','Search name, form or Dex number',s.query)+field('category','Category',CATEGORIES,s.category)+field('ownership','Ownership',[['all','All'],['owned','Owned'],['missing','Missing']],s.ownership)+'<button class="primary-btn" type="submit">Search</button></form><p class="small-note">'+matches.length+' matches · showing '+show.length+'</p>'+show.map(t=>'<button type="button" class="setting-card box-target" data-box-action="assign" data-value="'+h(t.key)+'">'+(ctx.art(t)||'')+'<span><b>'+h(t.name)+'</b><small>#'+t.sid+' · '+h(t.title)+' · '+(t.owned?'Owned':'Missing')+'</small></span><span>＋</span></button>').join('');}
function suggestions(s,b,ctx){const rows=suggest(b,boxes(),ctx.targets,s.suggestFilter);return '<div class="setting-card"><h2>Suggested organization</h2><p>Dex-number order. Already planned exact targets in this storage group are skipped. Existing slots stay where they are.</p><form class="box-form" data-box-form="suggest-filter">'+field('ownership','Include targets',[['all','All'],['owned','Owned only'],['missing','Missing only']],s.suggestFilter)+'<button class="outline-btn" type="submit">Refresh suggestions</button></form><p>'+rows.length+' empty slot'+(rows.length===1?'':'s')+' can be filled.</p>'+rows.map(t=>'<div class="box-suggestion"><span>#'+t.sid+' '+h(t.name)+'</span><small>'+h(t.title)+(t.owned?' · Owned':' · Missing')+'</small></div>').join('')+(rows.length?btn('apply','','Fill '+rows.length+' empty slots','primary-btn'):'<p>No unused matching targets.</p>')+'</div>';}
export function renderBoxes(s,ctx){const b=find(s.id);if(s.page==='new')return page('New storage box',editForm(null,ctx));if(s.page==='next'&&b)return page('New storage box',editForm(null,{...ctx,defaultBox:b}));if(!b)return page('Pokémon Box Planner',hub());if(s.page==='edit')return page('Edit box',editForm(b,ctx));if(s.page==='slot')return page('Choose Pokémon',slotView(s,b,ctx));if(s.page==='suggest')return page('Box suggestions',suggestions(s,b,ctx));return s.page==='box'?page('Pokémon Box Planner',boxView(s,b,ctx)):page('Pokémon Box Planner',hub());}
export function boxSubmit(s,kind,form,ctx){try{const raw=Object.fromEntries(form.entries());if(kind==='new'){const b=createBox(raw);s.id=b.id;s.page='box';save(b);}else if(kind==='edit'){const b=editBox(find(s.id),raw);s.page='box';save(b);}else if(kind==='search'){s.query=clean(raw.query);s.category=catOf(raw.category);s.ownership=['owned','missing'].includes(raw.ownership)?raw.ownership:'all';}else if(kind==='suggest-filter')s.suggestFilter=['owned','missing'].includes(raw.ownership)?raw.ownership:'all';ctx.render();}catch(e){ctx.notify(e.message);}}
export function boxAction(s,a,v,ctx){try{
 if(a==='new'){Object.assign(s,boxState(),{page:'new'});return ctx.render();}
 if(a==='open'){if(!find(v))return;Object.assign(s,boxState(),{page:'box',id:v});return ctx.render();}
 const b=find(s.id);if(!b)throw Error('Box no longer exists.');
 if(a==='edit'){s.page='edit';}else if(a==='next-box'){s.page='next';}
 else if(a==='slot'){const n=indexOf(b,v);if(s.move!==null){const from=s.move;s.move=null;save(swap(b,from,n));}else{s.slot=n;s.category=b.category;s.query='';s.ownership='all';s.page='slot';}}
 else if(a==='assign'){const t=ctx.targets.find(t=>t.key===v);if(!t)throw Error('Target no longer indexed.');s.page='box';save(put(b,s.slot,t));}
 else if(a==='move'){if(!b.slots[s.slot])throw Error('Slot is empty.');s.move=s.slot;s.page='box';}
 else if(a==='cancel-move'){s.move=null;}
 else if(a==='clear'){s.page='box';save(put(b,s.slot,null));}
 else if(a==='suggest'){s.page='suggest';s.suggestFilter='all';}
 else if(a==='apply'){const rows=suggest(b,boxes(),ctx.targets,s.suggestFilter);s.page='box';save(fill(b,rows));}
 else if(a==='delete'){s.confirm='delete';}
 else if(a==='cancel'){s.confirm='';}
 else if(a==='delete-confirm'&&s.confirm==='delete'){s.page='hub';s.id='';s.confirm='';set(PREFIX+b.id,null);}
 ctx.render();
 }catch(e){ctx.notify(e.message);}}
