// Shiny hunt logs are independent of planning lists, game records and owned checklists.
import {get,set,checked,getRecords} from './store.js';
export const HUNT_PREFIX='shiny-hunt:';
const MAX=1000000000;
const h=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clean=(v,n=160)=>String(v??'').trim().slice(0,n);
const fmt=n=>Number(n||0).toLocaleString();
const id=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
const now=()=>Date.now();
const GENERAL='https://bulbapedia.bulbagarden.net/wiki/Shiny_Pok%C3%A9mon';
const MASUDA='https://bulbapedia.bulbagarden.net/wiki/Masuda_method';
const PLA='https://www.serebii.net/legendsarceus/shinypokemon.shtml';
const SV='https://www.serebii.net/scarletviolet/shinypokemon.shtml';
const ZA='https://www.serebii.net/legendsz-a/shinypokemon.shtml';
const SWSH='https://www.serebii.net/swordshield/shinypokemon.shtml';
export const UNITS=[['encounters','Encounters'],['resets','Soft resets'],['eggs','Eggs'],['spawns','Eligible Pokémon spawns'],['checks','Individual Pokémon checked'],['attempts','Other attempts']];
export function shinyTargets(rows){
 const out=new Map();
 for(const r of rows||[]){
  if(!r.required||r.custom||!r.sid||!['shiny','shiny-forms','shiny-alpha-za','shiny-alpha-hisui'].includes(r.collection))continue;
  const alpha=r.collection.startsWith('shiny-alpha')||r.alpha||r.itemId?.startsWith('alpha|');
  const prefer=r.collection==='shiny-alpha-hisui'?2:r.collection==='shiny-forms'&&alpha?1:0;
  if(!out.has(r.key)||prefer>out.get(r.key).prefer)out.set(r.key,{key:r.key,sid:r.sid,gen:r.gen,name:r.name,title:r.title,collection:r.collection,itemId:r.itemId,alpha,prefer,owned:!!r.owned});
 }return [...out.values()].sort((a,b)=>a.sid-b.sid||a.name.localeCompare(b.name));
}
const roll=(base,n=1)=>-Math.expm1(n*Math.log1p(-1/base));
const preset=(id,label,p,source,unit='encounters',note='')=>({id,label,p,source,unit,note});
const unknown=preset('unknown','Unknown / variable odds',null,'','attempts','Counter only; no numerical estimate.');
const custom=preset('custom','Custom odds (1 in N)',null,'','attempts','Use your own verified per-attempt rate.');
export function oddsPresets(game){
 const g=game?.id||'',gen=Number(game?.generation),isMain=game?.kind==='main',list=[unknown,custom],lg=g.startsWith('game:lets-go-'),pla=g==='game:legends-arceus',za=['game:legends-za','game:mega-dimension'].includes(g),sv=/scarlet|violet/.test(g),sw=/sword|shield/.test(g),bdsp=/brilliant-diamond|shining-pearl/.test(g),breeding=isMain&&gen>=4&&!lg&&!pla&&!za;
 if(isMain&&gen>=2&&gen<=9)list.push(preset('base','Base unboosted odds',roll(gen<6?8192:4096),GENERAL,'encounters','Only applies to an eligible independent encounter. Fixed, locked and boosted encounters may differ.'));
 if(breeding){const base=gen<6?8192:4096,n=gen===4?5:6;list.push(preset('masuda','Masuda breeding',roll(base,n),MASUDA,'eggs','Approximation for eligible international breeding.'));if(gen>=6||['game:black-2','game:white-2'].includes(g))list.push(preset('masuda-charm','Masuda breeding + Shiny Charm',roll(base,8),MASUDA,'eggs','Approximate per egg; charm must be applicable.'));}
 if(lg)for(const [key,label,n] of [['combo31','31+ catch combo',12],['combo31-boost','31+ combo + lure + charm',15]])list.push(preset(key,label,roll(4096,n),GENERAL,'spawns','Only the next newly spawned Pokémon of the chained species after each catch qualifies.'));
 if(pla){for(const [key,label,n] of [['research10','Research level 10',2],['perfect','Perfect research',4],['research-charm','Research 10 + charm',5],['perfect-charm','Perfect research + charm',7],['mass-outbreak','Mass outbreak (no research/charm bonus)',26],['mass-outbreak-perfect','Mass outbreak + perfect research + charm',32],['massive','Massive mass outbreak (no research/charm bonus)',13],['massive-perfect','Massive mass outbreak + perfect research + charm',19]])list.push(preset(key,label,roll(4096,n),PLA,'spawns','Per eligible Pokémon; not per outbreak. For Shiny Alpha, count eligible Alpha spawns only.'));}
 if(za){list.push(preset('za-charm','Eligible wild spawn + Shiny Charm',roll(4096,4),ZA,'spawns','Per eligible wild spawn; fixed and gift encounters can differ. For Shiny Alpha count Alpha spawns only.'));if(g==='game:mega-dimension')list.push(preset('hyperspace','Hyperspace / donut boosts (variable)',null,ZA,'spawns','Portal effects, target type and guaranteed spawns vary. Use custom odds only if verified.'));}
 if(sv){for(const [key,label,n] of [['sv-charm','Wild + Shiny Charm',3],['sv-outbreak30','Outbreak 30–59 cleared',2],['sv-outbreak60','Outbreak 60+ cleared',3],['sv-sparkle3','Sparkling Power Lv. 3',4],['sv-max','Outbreak 60+ + Sparkling Lv. 3 + charm',8]])list.push(preset(key,label,roll(4096,n),SV,'spawns','Only eligible wild spawns; fixed encounters may ignore bonuses.'));}
 if(sw){list.push(preset('dynamax','Dynamax Adventures (no charm)',1/300,SWSH,'checks','Per individual eligible Pokémon checked at the end, not per entire adventure.'),preset('dynamax-charm','Dynamax Adventures + charm',1/100,SWSH,'checks','Per individual eligible Pokémon checked at the end, not per entire adventure.'));}
 return list;
}
export function chanceAtLeastOne(n,p){if(!Number.isFinite(p)||p<=0||p>1||!Number.isFinite(n)||n<0)return null;if(!n)return 0;if(p===1)return 1;return -Math.expm1(n*Math.log1p(-p));}
export function records(){return Object.entries(getRecords()).filter(([k,r])=>k.startsWith(HUNT_PREFIX)&&r?.value&&typeof r.value==='object').map(([k,r])=>({...r.value,id:k.slice(HUNT_PREFIX.length)})).sort((a,b)=>Number(b.updatedAt||0)-Number(a.updatedAt||0));}
const save=r=>set(HUNT_PREFIX+r.id,r);
const find=id=>records().find(r=>r.id===id);
function whole(n){const s=String(n??'').trim();if(!/^\d+$/.test(s)||!Number.isSafeInteger(Number(s))||Number(s)>MAX)throw Error('Enter a whole count from 0 to '+fmt(MAX)+'.');return Number(s);}
export function createHunt(raw,ctx,at=now(),key=id()){
 const target=ctx.targets.find(t=>t.key===raw.target);if(!target)throw Error('Choose an indexed shiny target.');
 const game=ctx.games.find(g=>g.id===raw.game);if(!game)throw Error('Choose a game.');
 const pr=oddsPresets(game).find(p=>p.id===raw.preset);if(!pr)throw Error('Choose an odds preset.');
 const unit=UNITS.some(u=>u[0]===raw.unit)?raw.unit:pr.unit;
 let p=pr.p;if(p&&unit!==pr.unit&&!(pr.id==='base'&&unit==='resets'))throw Error('Use the preset counter unit or verified custom odds.');if(pr.id==='custom'){const n=Number(raw.denominator);if(!Number.isFinite(n)||n<1||n>MAX)throw Error('Enter custom odds from 1 to 1,000,000,000.');p=1/n;}
 return {id:key,target:target.key,sid:target.sid,name:target.name,title:target.title,alpha:!!target.alpha,game:game.id,gameName:game.label,method:clean(raw.method)||pr.label,preset:pr.id,presetLabel:pr.label,probability:p,source:pr.source,oddsNote:pr.note,unit,location:clean(raw.location),notes:clean(raw.notes,2000),count:whole(raw.count||'0'),lost:0,status:'active',createdAt:at,updatedAt:at,activeSince:at,elapsed:0};
}
export const elapsedMs=(r,at=now())=>Math.max(0,Number(r.elapsed)||0)+(r.status==='active'?Math.max(0,at-(Number(r.activeSince)||at)):0);
export function updateHunt(r,action,value,at=now()){
 const next={...r,updatedAt:at};
 if(action==='adjust'||action==='count'){if(r.status!=='active'&&r.status!=='paused')throw Error('Reopen the hunt before changing the counter.');next.count=action==='count'?whole(value):Math.max(0,Math.min(MAX,r.count+Number(value)));if(!Number.isSafeInteger(next.count))throw Error('Invalid count.');}
 else if(action==='pause'&&r.status==='active'){next.status='paused';next.elapsed=elapsedMs(r,at);next.activeSince=null;}
 else if(action==='resume'&&(r.status==='paused'||r.status==='abandoned')){next.status='active';next.activeSince=at;next.finishedAt=null;}
 else if(action==='caught'||action==='abandon'){if(!['active','paused'].includes(r.status))throw Error('This hunt is already closed.');next.status=action==='caught'?'completed':'abandoned';next.elapsed=elapsedMs(r,at);next.activeSince=null;next.finishedAt=at;}
 else if(action==='lost'&&['active','paused'].includes(r.status)){next.lost=Math.min(MAX,(r.lost||0)+1);}
 else if(action==='lost-undo'&&['active','paused'].includes(r.status)){next.lost=Math.max(0,(r.lost||0)-1);}
 else if(action==='notes'){next.notes=clean(value.notes,2000);next.location=clean(value.location);}
 else throw Error('Unsupported hunt change.');
 return next;
}
export function huntStats(list){const counts=Object.fromEntries(UNITS.map(([id])=>[id,0]));let elapsed=0,lost=0;for(const r of list){if(r.unit in counts)counts[r.unit]+=r.count;elapsed+=elapsedMs(r);lost+=r.lost||0;}return {active:list.filter(r=>r.status==='active').length,paused:list.filter(r=>r.status==='paused').length,completed:list.filter(r=>r.status==='completed').length,abandoned:list.filter(r=>r.status==='abandoned').length,counts,elapsed,lost};}
const dur=ms=>{const m=Math.floor(ms/60000);return Math.floor(m/60)+'h '+m%60+'m';};
const day=ms=>ms?new Date(ms).toLocaleDateString():'—';
const btn=(a,v,l,cl='outline-btn',extra='')=>'<button type="button" class="'+cl+'" data-hunt-action="'+a+'" data-value="'+h(v)+'" '+extra+'>'+h(l)+'</button>';
const opt=(options,sel)=>options.map(([v,l])=>'<option value="'+h(v)+'" '+(v===sel?'selected':'')+'>'+h(l)+'</option>').join('');
const sel=(field,label,options,value,change=false)=>'<label>'+h(label)+'<select name="'+field+'" '+(change?'data-hunt-field="'+field+'"':'')+' required>'+opt(options,value)+'</select></label>';
const input=(field,label,value='',type='text',extra='')=>'<label>'+h(label)+'<input name="'+field+'" type="'+type+'" value="'+h(value)+'" '+extra+'></label>';
const textArea=(field,label,value)=>'<label>'+h(label)+'<textarea name="'+field+'" rows="3" maxlength="2000">'+h(value||'')+'</textarea></label>';
const page=(title,body)=>'<section class="page shiny-hunt-page"><div class="page-title"><h1>'+h(title)+'</h1></div><div class="hunt-actions"><button type="button" class="outline-btn" data-app-back>‹ Back</button></div>'+body+'</section>';
const labelOf=r=>UNITS.find(([u])=>u===r.unit)?.[1]||'Attempts';
const statusLabel=r=>({active:'Active',paused:'Paused',completed:'Caught',abandoned:'Abandoned'})[r.status]||r.status;
const art=(r,ctx)=>ctx.art?.(r)||'';
export const huntState=()=>({page:'hub',filter:'ongoing',id:'',query:'',draft:{target:'',game:'game:scarlet',preset:'unknown',unit:'encounters',count:'0',method:'',denominator:'',location:'',notes:''},confirm:''});
function newForm(s,ctx){
 const draft=s.draft,game=ctx.games.find(g=>g.id===draft.game)||ctx.games[0],presets=oddsPresets(game),pr=presets.find(p=>p.id===draft.preset)||presets[0];
 const q=s.query.toLowerCase().trim(),digits=q.replace(/^#/,'');
 const matches=ctx.targets.filter(t=>(!q||t.name.toLowerCase().includes(q)||(/^\d+$/.test(digits)&&t.sid===Number(digits))||t.title.toLowerCase().includes(q)));
 const choices=matches.slice(0,80);const current=ctx.targets.find(t=>t.key===draft.target);if(current&&!choices.some(x=>x.key===current.key))choices.unshift(current);
 return '<div class="setting-card"><h2>Choose a target</h2><form data-hunt-form="search" class="hunt-search">'+input('query','Search species, form or Dex number',s.query,'search')+'<button type="submit" class="outline-btn">Search</button></form><p class="small-note">'+matches.length+' matching catalog targets; showing up to 80. Availability varies by game and form.</p><form data-hunt-form="create" class="hunt-form">'+sel('target','Pokémon / exact shiny target',[['','Choose target'],...choices.map(t=>[t.key,t.name+' · '+t.title+(t.owned?' · Owned':'')])],draft.target,true)+sel('game','Game',ctx.games.map(g=>[g.id,g.label]),game?.id,true)+sel('preset','Odds preset',presets.map(p=>[p.id,p.label]),pr.id,true)+(pr.id==='custom'?input('denominator','Custom probability: 1 in N',draft.denominator,'number','min="1" max="1000000000" step="any" required'):'')+(pr.p?'<p class="small-note">Estimated 1 in '+(1/pr.p).toLocaleString(undefined,{maximumFractionDigits:2})+' per eligible attempt.</p>':'')+(pr.note?'<p class="small-note">'+h(pr.note)+'</p>':'')+(pr.source?'<a href="'+h(pr.source)+'" rel="noopener noreferrer">Odds reference</a>':'')+sel('unit','Counter unit',UNITS,draft.unit,true)+input('method','Method / technique (optional)',draft.method,'text','list="hunt-methods"')+'<datalist id="hunt-methods">'+['Random encounters','Soft resets','Masuda breeding','Poké Radar','SOS chaining','Chain fishing','DexNav','Mass outbreak','Massive mass outbreak','Dynamax Adventures','Catch combo','Shiny Alpha','Hyperspace / donut','Fossil revival','Research encounters'].map(m=>'<option value="'+h(m)+'"></option>').join('')+'</datalist>'+input('count','Starting count',draft.count,'number','min="0" max="1000000000" step="1" required')+input('location','Location / area (optional)',draft.location)+textArea('notes','Notes',draft.notes)+'<p class="small-note">Odds assume eligible independent attempts; do not count non-Alpha spawns when hunting a specific Alpha. If each reset checks multiple Pokémon, use individual checks or a verified per-reset custom probability. Catalog inclusion does not prove a form is obtainable in the selected game.</p><button class="primary-btn" type="submit">Start hunt</button></form></div>';
}
function hub(s,ctx){
 const list=records(),stats=huntStats(list),visible=list.filter(r=>s.filter==='all'||(s.filter==='ongoing'?['active','paused'].includes(r.status):r.status===s.filter));
 return '<div class="setting-card hunt-summary"><div><strong>'+stats.active+'</strong><small>Active</small></div><div><strong>'+stats.paused+'</strong><small>Paused</small></div><div><strong>'+stats.completed+'</strong><small>Caught</small></div></div>'+btn('new','','＋ New hunt','primary-btn')+' '+btn('stats','','Statistics')+'<div class="hunt-filter">'+[['ongoing','Active / paused'],['completed','Caught'],['abandoned','Abandoned'],['all','All']].map(([v,l])=>btn('filter',v,l,'outline-btn','aria-pressed="'+(s.filter===v)+'"')).join('')+'</div>'+visible.map(r=>'<button type="button" class="setting-card hunt-row" data-hunt-action="open" data-value="'+h(r.id)+'">'+art(r,ctx)+'<span><b>'+h(r.name)+'</b><small>'+h(r.gameName)+' · '+h(statusLabel(r))+'</small><strong>'+fmt(r.count)+' '+h(labelOf(r).toLowerCase())+'</strong></span><span aria-hidden="true">›</span></button>').join('')+(!visible.length?'<div class="setting-card"><p>No matching hunts yet.</p></div>':'')+'<p class="small-note">Your original Completion Center Hunting Lists remain separate. This is an encounter log with optional explicit collection registration.</p>';
}
function detail(s,r,ctx){
 const ongoing=['active','paused'].includes(r.status),p=r.probability,prob=chanceAtLeastOne(r.count,p),t=ctx.targets.find(t=>t.key===r.target),owned=checked(r.target),rate=p?(1/p).toLocaleString(undefined,{maximumFractionDigits:2}):'';
 return '<div class="setting-card hunt-head">'+art(r,ctx)+'<div><h2>'+h(r.name)+'</h2><p>'+h(r.gameName)+' · '+h(statusLabel(r))+'</p><small>'+h(r.method)+'</small></div><button class="outline-btn" type="button" data-mon="'+r.sid+'">Dex entry</button></div><div class="setting-card hunt-counter"><small>'+h(labelOf(r))+'</small><strong>'+fmt(r.count)+'</strong>'+(ongoing?'<div class="hunt-count-buttons">'+[-1,1,5,10].map(n=>btn('adjust',n,n>0?'+'+n:String(n),n===1?'primary-btn':'outline-btn')).join('')+'</div><form data-hunt-form="count" class="hunt-inline">'+input('count','Set counter',r.count,'number','min="0" max="1000000000" step="1" required')+'<button type="submit" class="outline-btn">Set</button></form>':'')+'<p>'+dur(elapsedMs(r))+' elapsed while active · '+fmt(r.lost||0)+' lost / fled</p>'+(ongoing?'<div class="hunt-actions">'+btn('lost','','Log lost shiny')+(r.lost?btn('lost-undo','','Undo lost count'):'')+'</div>':'')+'</div><div class="setting-card"><h3>Odds</h3>'+(p?'<p>Approx. 1 in '+rate+' per eligible '+h(labelOf(r).toLowerCase())+' unit'+'</p><strong>Chance of at least one: '+(prob*100).toFixed(2)+'%</strong><p class="small-note">Assumes all counted attempts had the same independent odds; not a guarantee or prediction. '+h(r.oddsNote||'')+'</p>':'<p>No numeric estimate selected. '+h(r.oddsNote||'')+'</p>')+(r.source?'<a href="'+h(r.source)+'" rel="noopener noreferrer">Odds reference</a>':'')+'</div><div class="setting-card"><h3>Hunt details</h3><p>Started '+h(day(r.createdAt))+(r.finishedAt?' · Closed '+h(day(r.finishedAt)):'')+'</p><form data-hunt-form="notes" class="hunt-form">'+input('location','Location / area',r.location)+textArea('notes','Notes',r.notes)+'<button type="submit" class="outline-btn">Save details</button></form></div><div class="setting-card"><h3>Hunt status</h3><div class="hunt-actions">'+(r.status==='active'?btn('pause','','Pause'):r.status==='paused'||r.status==='abandoned'?btn('resume','','Resume'):'')+(ongoing?btn('confirm','caught','✓ Caught shiny','primary-btn')+btn('confirm','abandon','Abandon'):'')+'</div>'+(r.status==='completed'?'<p>'+(!t?'Collection target is no longer indexed.':owned?'✓ Exact target is marked owned.':'Not marked owned yet.')+'</p>'+(!owned&&t?btn('link','','Confirm ownership in '+t.title,'primary-btn'):'')+'<p class="small-note">Only the selected collection target is linked; no other Dex checkbox is inferred.</p>':'')+(s.confirm?'<p>Confirm '+h(s.confirm==='caught'?'you caught this shiny':s.confirm==='abandon'?'abandoning this hunt':'permanently deleting this hunt log')+'?</p><div class="hunt-actions">'+btn('confirm-yes',s.confirm,'Confirm','primary-btn')+btn('confirm-no','','Cancel')+'</div>':btn('confirm','delete','Delete hunt log'))+'</div>'+btn('hub','','Back to hunts');
}
function statistics(ctx){const s=huntStats(records());return '<div class="setting-card hunt-summary"><div><strong>'+s.completed+'</strong><small>Caught</small></div><div><strong>'+s.lost+'</strong><small>Lost / fled</small></div><div><strong>'+dur(s.elapsed)+'</strong><small>Active time</small></div></div><div class="setting-card"><h3>Total recorded by counter unit</h3>'+UNITS.map(([u,l])=>'<div class="hunt-stat-row"><span>'+h(l)+'</span><b>'+fmt(s.counts[u])+'</b></div>').join('')+'<p class="small-note">Counts are not combined across different counter units. Elapsed time is wall-clock time while a hunt is active, including when the app is closed. Pause to stop it.</p></div>'+btn('hub','','Back to hunts');}
export function renderHunts(s,ctx){if(s.page==='new')return page('New Shiny Hunt',newForm(s,ctx));if(s.page==='stats')return page('Hunting Statistics',statistics(ctx));const r=find(s.id);return s.page==='detail'&&r?page('Shiny Hunt',detail(s,r,ctx)):page('Shiny Hunting Center',hub(s,ctx));}
function fields(form){return Object.fromEntries(['target','game','preset','unit','count','method','denominator','location','notes'].map(k=>[k,String(form.get(k)??'')]));}
export function huntChange(s,field,value,form,ctx){if(s.page!=='new')return;s.draft={...s.draft,...fields(form),[field]:value};if(field==='game'){s.draft.preset='unknown';s.draft.denominator='';}if(field==='preset'){const g=ctx.games.find(g=>g.id===s.draft.game);const pr=oddsPresets(g).find(p=>p.id===value);if(pr&&pr.id!=='unknown'&&pr.id!=='custom')s.draft.unit=pr.unit;}ctx.render();}
export function huntSubmit(s,kind,form,ctx){try{if(kind==='search'){s.query=clean(form.get('query'));return ctx.render();}if(kind==='create'){const r=createHunt(fields(form),ctx);s.id=r.id;s.page='detail';save(r);return ctx.render();}const r=find(s.id);if(!r)throw Error('Hunt no longer exists.');if(kind==='count')save(updateHunt(r,'count',form.get('count')));else if(kind==='notes')save(updateHunt(r,'notes',fields(form)));else return;ctx.render();}catch(e){ctx.notify(e.message);}}
export function huntAction(s,a,v,ctx){try{
 if(a==='new'){Object.assign(s,huntState(),{page:'new'});return ctx.render();}
 if(a==='hub'||a==='stats'){s.page=a;s.confirm='';return ctx.render();}
 if(a==='filter'){s.filter=v;return ctx.render();}
 if(a==='open'){if(!find(v))return;s.id=v;s.page='detail';s.confirm='';return ctx.render();}
 const r=find(s.id);if(!r)throw Error('Hunt no longer exists.');
 if(a==='confirm'){if(['caught','abandon','delete'].includes(v))s.confirm=v;return ctx.render();}
 if(a==='confirm-no'){s.confirm='';return ctx.render();}
 if(a==='confirm-yes'){if(s.confirm!==v)return;s.confirm='';if(v==='delete'){s.page='hub';s.id='';set(HUNT_PREFIX+r.id,null);return ctx.render();}save(updateHunt(r,v,''));return ctx.render();}
 if(a==='link'){if(r.status!=='completed'||!ctx.targets.some(t=>t.key===r.target))throw Error('Only caught, indexed targets can be registered.');if(!checked(r.target))set('check:'+r.target,true);return ctx.render();}
 save(updateHunt(r,a,v));ctx.render();
 }catch(e){ctx.notify(e.message);}}
