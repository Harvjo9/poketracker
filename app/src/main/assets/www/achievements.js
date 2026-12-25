import {getRecords,get,set} from './store.js';
export const MEDAL='trainer-medal:',BASE='trainer-challenge:baseline:',CLAIM='trainer-challenge:claim:';
const h=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const n=v=>Number.isFinite(v)&&v>=0?Math.floor(v):0;
const mk=(id,category,title,description,metric,target,xp,icon)=>({id,category,title,description,metric,target,xp,icon});
export const MEDALS=[
 mk('first-species','Collection','First Steps','Complete one Living Dex species.','species',1,20,'✦'),
 mk('species-25','Collection','Research Assistant','Complete 25 Living Dex species.','species',25,40,'✦'),
 mk('species-100','Collection','Dex Explorer','Complete 100 Living Dex species.','species',100,75,'✦'),
 mk('species-500','Collection','Field Professor','Complete 500 Living Dex species.','species',500,150,'✦'),
 mk('species-all','Collection','Living Dex Master','Complete every species in the indexed Living Dex.','species',0,250,'✦'),
 mk('shiny-1','Collection','Something Sparkles','Register a shiny species in the Shiny Dex.','shiny',1,30,'✨'),
 mk('shiny-25','Collection','Sparkling Collection','Register 25 shiny species.','shiny',25,75,'✨'),
 mk('shiny-alpha-1','Collection','Giant Sparkle','Register a Shiny Alpha target.','shinyAlpha',1,50,'✧'),
 mk('hunt-1','Hunting','Ready to Hunt','Create your first Shiny Hunting Center log.','hunts',1,20,'⌕'),
 mk('caught-1','Hunting','The Payoff','Confirm a catch in a hunt log.','caught',1,50,'⌕'),
 mk('caught-10','Hunting','Dedicated Hunter','Confirm ten catches in hunt logs.','caught',10,125,'⌕'),
 mk('arcade-1','Arcade','Arcade Rookie','Finish an Arcade game.','arcade',1,20,'★'),
 mk('arcade-10','Arcade','Arcade Regular','Finish ten Arcade games.','arcade',10,50,'★'),
 mk('arcade-50','Arcade','Arcade Ace','Finish 50 Arcade games.','arcade',50,125,'★'),
 mk('perfect-1','Arcade','Perfect Recall','Earn a perfect quiz score.','perfect',1,40,'★'),
 mk('box-1','Organization','Box Organizer','Create a storage box plan.','boxes',1,20,'▦'),
 mk('box-30','Organization','Neatly Filed','Plan 30 storage slots.','planned',30,40,'▦'),
 mk('box-150','Organization','Storage Specialist','Plan 150 storage slots.','planned',150,80,'▦'),
 mk('run-1','Adventures','A New Journey','Save a playthrough.','runs',1,25,'⚑'),
 mk('run-win','Adventures','Journey Complete','Complete a saved playthrough.','completedRuns',1,60,'⚑')
];
const task=(id,title,metric,target,xp)=>({id,title,metric,target,xp});
export const CHALLENGES={daily:[task('dex','Add 3 Living Dex registrations','copies',3,15),task('arcade','Finish an Arcade game','arcade',1,15),task('boxes','Plan 5 new box slots','planned',5,15)],weekly:[task('dex','Add 15 Living Dex registrations','copies',15,50),task('arcade','Finish 5 Arcade games','arcade',5,50),task('hunt','Start 2 new hunt logs','hunts',2,40),task('boxes','Plan 30 new box slots','planned',30,40)]};
export function metrics(index,records){
 const rows=Object.entries(records||{}),values=p=>rows.filter(([k,r])=>k.startsWith(p)&&r?.value&&typeof r.value==='object').map(([k,r])=>[k,r.value]);
 const hunts=values('shiny-hunt:').map(x=>x[1]).filter(r=>['active','paused','completed','abandoned'].includes(r.status));
 const boxes=values('box-plan:').map(x=>x[1]).filter(r=>Array.isArray(r.slots));
 const arcade=values('arcade:').filter(([k])=>k.startsWith('arcade:best:')||k.startsWith('arcade:daily:'));
 const runs=values('adventure:run:').map(x=>x[1]).filter(r=>r.region&&r.game||r.sideGame);
 const alpha=new Set((index?.rows||[]).filter(r=>r.required&&r.owned&&r.shiny&&r.alpha).map(r=>r.key));
 return {species:n(index?.completeSpecies),speciesTotal:n(index?.speciesTotal),copies:n(index?.national?.done),shiny:n(index?.catalog?.find(c=>c.id==='shiny')?.done),shinyAlpha:alpha.size,hunts:hunts.length,caught:hunts.filter(r=>r.status==='completed').length,arcade:arcade.reduce((sum,[,v])=>sum+n(v.played),0),perfect:arcade.filter(([k,v])=>!k.startsWith('arcade:best:memory:')&&n(v.total)>0&&v.best===v.total).length,boxes:boxes.length,planned:boxes.reduce((sum,b)=>sum+b.slots.filter(Boolean).length,0),runs:runs.length,completedRuns:runs.filter(r=>r.certificate||r.completedAt).length};
}
export function localDay(d=new Date()){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
export function periodKey(period,date=new Date()){if(period==='daily')return localDay(date);if(period!=='weekly')throw Error('Invalid challenge period.');const d=new Date(date.getFullYear(),date.getMonth(),date.getDate(),12);d.setDate(d.getDate()-(d.getDay()+6)%7);return localDay(d);}
const baseKey=(p,d)=>BASE+p+':'+d;
const claimKey=(p,d,id)=>CLAIM+p+':'+d+':'+id;
export const target=(m,stats)=>m.id==='species-all'?Math.max(1,n(stats.speciesTotal)):m.target;
export function medalProgress(m,stats){return {current:n(stats[m.metric]),target:target(m,stats),ready:n(stats[m.metric])>=target(m,stats)};}
export function challengeProgress(t,stats,base){const current=base?Math.max(0,n(stats[t.metric])-n(base[t.metric])):0;return {current,target:t.target,ready:!!base&&current>=t.target};}
export function summary(records=getRecords()){
 let xp=0,medals=0,challenges=0;
 for(const m of MEDALS){if(records[MEDAL+m.id]?.value===true){xp+=m.xp;medals++;}}
 for(const [key,r] of Object.entries(records)){if(r?.value!==true||!key.startsWith(CLAIM))continue;const match=key.slice(CLAIM.length).match(/^(daily|weekly):(\d{4}-\d{2}-\d{2}):([a-z]+)$/);if(!match)continue;const t=CHALLENGES[match[1]].find(t=>t.id===match[3]);if(t){xp+=t.xp;challenges++;}}
 return {xp,medals,challenges,level:1+Math.floor(xp/100),next:xp%100};
}
export function startPeriod(period,stats,date=new Date()){const d=periodKey(period,date),key=baseKey(period,d);if(get(key,null))return false;const baseline=Object.fromEntries(CHALLENGES[period].map(t=>[t.metric,n(stats[t.metric])]));set(key,baseline);return true;}
export function claimMedal(id,stats){const m=MEDALS.find(x=>x.id===id);if(!m)throw Error('Unknown achievement.');if(get(MEDAL+id,false))return false;if(!medalProgress(m,stats).ready)throw Error('This milestone is not complete yet.');set(MEDAL+id,true);return true;}
export function claimChallenge(period,id,stats,date=new Date()){
 const d=periodKey(period,date),t=CHALLENGES[period].find(x=>x.id===id);if(!t)throw Error('Unknown challenge.');const k=claimKey(period,d,id);if(get(k,false))return false;if(!challengeProgress(t,stats,get(baseKey(period,d),null)).ready)throw Error('Start the period and complete the challenge first.');set(k,true);return true;
}
export function passportAchievements(){const s=summary();return '<div class="adv-panel trainer-achievement-passport"><h3>Trainer Achievements</h3><p>Level '+s.level+' · '+s.xp+' XP · '+s.medals+'/'+MEDALS.length+' medals</p><button class="outline-btn" type="button" data-go="trainer-achievements">View medals & challenges</button></div>';}
const btn=(action,value,label,cls='outline-btn',extra='')=>'<button type="button" class="'+cls+'" data-achievement-action="'+action+'" data-value="'+h(value)+'" '+extra+'>'+h(label)+'</button>';
const bar=(current,max)=>'<div class="achievement-bar" role="progressbar" aria-valuemin="0" aria-valuemax="'+max+'" aria-valuenow="'+Math.min(max,current)+'"><span style="width:'+Math.max(0,Math.min(100,current/max*100))+'%"></span></div>';
const progress=(p)=>bar(p.current,p.target)+'<small>'+Math.min(p.current,p.target).toLocaleString()+' / '+p.target.toLocaleString()+'</small>';
export const achievementState=()=>({page:'medals',category:'all'});
function card(m,stats){const claimed=get(MEDAL+m.id,false),p=medalProgress(m,stats);return '<div class="setting-card achievement-card"><span class="achievement-icon '+(claimed?'earned':'')+'" aria-hidden="true">'+h(m.icon)+'</span><div class="achievement-info"><b>'+h(m.title)+'</b><small>'+h(m.description)+'</small>'+progress(p)+'<small>+'+m.xp+' XP</small></div>'+(claimed?'<span class="achievement-earned">✓ Earned</span>':p.ready?btn('claim-medal',m.id,'Claim','primary-btn'):'<span class="achievement-locked">Locked</span>')+'</div>';}
function medals(s,stats){const cats=['all',...new Set(MEDALS.map(m=>m.category))];return '<div class="achievement-tabs">'+cats.map(c=>btn('category',c,c==='all'?'All':c,'outline-btn','aria-pressed="'+(s.category===c)+'"')).join('')+'</div>'+MEDALS.filter(m=>s.category==='all'||m.category===s.category).map(m=>card(m,stats)).join('');}
function challenges(stats,now){return ['daily','weekly'].map(p=>{const d=periodKey(p,now),base=get(baseKey(p,d),null);return '<div class="setting-card"><h2>'+(p==='daily'?'Daily challenges':'Weekly challenges')+'</h2><p class="small-note">'+(p==='daily'?'Local date ':'Week starting Monday ')+h(d)+'</p>'+(!base?'<p>Start this period to measure new progress from now.</p>'+btn('start',p,'Start '+p+' challenges','primary-btn'):'')+CHALLENGES[p].map(t=>{const claimed=get(claimKey(p,d,t.id),false),pr=challengeProgress(t,stats,base);return '<div class="challenge-row"><div><b>'+h(t.title)+'</b>'+progress(pr)+'<small>+'+t.xp+' XP</small></div>'+(claimed?'<span class="achievement-earned">✓ Earned</span>':pr.ready?btn('claim-task',p+':'+t.id,'Claim','primary-btn'):'')+'</div>';}).join('')+'</div>';}).join('')+'<p class="small-note">Challenges count net increases after you start that period, using local device dates. Claim before the period ends. Deleting or undoing entries can reduce unclaimed progress; earned medals and XP remain earned.</p>';}
export function renderAchievements(s,ctx){const a=summary(),stats=ctx.stats;return '<section class="page achievement-page"><div class="page-title"><h1>Trainer Achievements</h1></div><button type="button" class="outline-btn" data-app-back>‹ Back</button><div class="setting-card achievement-profile"><div class="achievement-level">LV '+a.level+'</div><div><h2>Trainer Level '+a.level+'</h2><p>'+a.xp.toLocaleString()+' XP · '+a.medals+'/'+MEDALS.length+' medals · '+a.challenges+' challenges</p>'+bar(a.next,100)+'<small>'+a.next+'/100 XP to next level</small></div></div><div class="achievement-tabs">'+btn('tab','medals','Medals','outline-btn','aria-pressed="'+(s.page==='medals')+'"')+btn('tab','challenges','Challenges','outline-btn','aria-pressed="'+(s.page==='challenges')+'"')+'</div>'+(s.page==='challenges'?challenges(stats,ctx.now||new Date()):medals(s,stats))+'<p class="small-note">PokéPanion personal milestones, not official in-game achievements. Claim each reward once; claims do not modify your game or checklist records.</p></section>';}
export function achievementAction(s,a,v,ctx){try{if(a==='tab'&&['medals','challenges'].includes(v))s.page=v;else if(a==='category'&&['all',...MEDALS.map(m=>m.category)].includes(v))s.category=v;else if(a==='claim-medal')claimMedal(v,ctx.stats);else if(a==='start')startPeriod(v,ctx.stats,ctx.now);else if(a==='claim-task'){const [period,id]=v.split(':');claimChallenge(period,id,ctx.stats,ctx.now);}ctx.render();}catch(e){ctx.notify(e.message);}}
