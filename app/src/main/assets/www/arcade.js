import {referenceFor,TYPE_NAMES,displayName} from './pokemon-reference.js';
import {typeFactor} from './discovery.js';

export const MODES=[
 ['silhouette',"Who's That Pokémon?",'Identify mystery Pokémon from their silhouette.'],
 ['trivia','Pokémon Trivia','Types, abilities, regions and Pokédex facts.'],
 ['type','Type Matchup Challenge','Choose the correct damage multiplier.'],
 ['evolution','Evolution Challenge','Identify the previous evolution.'],
 ['number','Pokédex Number Guessing','Match names to National Dex numbers.'],
 ['clue','Pokédex Clues','Identify Pokémon using reference facts.'],
 ['stats','Base Stat Challenge','Compare two Pokémon base stats.'],
 ['region','Name That Region','Identify the generation’s debut region.'],
 ['gym','Gym Leader Trivia','Match Gym Leaders to towns and badges.'],
 ['memory','Pokémon Memory Match','Find matching Pokémon name and number cards.'],
 ['daily','Daily Challenge','A repeatable daily mix of ten questions.']
];
const regions=['Kanto','Johto','Hoenn','Sinnoh','Unova','Kalos','Alola','Galar / Hisui','Paldea'];
const h=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const unique=a=>[...new Set(a)];
export function shuffle(a,rng=Math.random){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
const pick=(a,r)=>a[Math.floor(r()*a.length)];
export function dayKey(date=new Date()){return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');}
export function dailyRng(day){let n=2166136261;for(const c of day)n=Math.imul(n^c.charCodeAt(0),16777619);return ()=>{n=(n+0x6D2B79F5)|0;let t=Math.imul(n^(n>>>15),1|n);t^=t+Math.imul(t^(t>>>7),61|t);return ((t^(t>>>14))>>>0)/4294967296;};}
export const arcadeState=()=>({mode:'',gen:0,difficulty:'normal',questions:[],index:0,chosen:null,score:0,finished:false,day:'',cards:[],open:[],matched:[],turns:0});
const statsNames=['HP','Attack','Defense','Special Attack','Special Defense','Speed'];
const num=id=>'#'+String(id).padStart(4,'0');
const typeLabel=x=>displayName(x);
function make(prompt,answer,alternatives,rng,count,extra={}){
 const wrong=shuffle(unique(alternatives).filter(v=>v!==answer),rng).slice(0,count-1);
 if(wrong.length!==count-1)return null;
 return {prompt,answer,options:shuffle([answer,...wrong],rng),...extra};
}
function statFor(ctx,m){const s=ctx.ency?.species?.[m.id];const f=ctx.ency?.forms?.[s?.default];return Array.isArray(f?.stats)?f.stats:null;}
export function question(mode,pool,ctx,rng,count){
 const m=pick(pool,rng), ref=referenceFor(m?.id);if(!m)return null;
 const others=pool.filter(x=>x.id!==m.id), names=others.map(x=>x.name), numbers=others.map(x=>num(x.id));
 const namesByType=others.filter(x=>referenceFor(x.id)?.types?.some(t=>ref?.types?.includes(t))).map(x=>x.name);
 const nameChoices=unique([...shuffle(namesByType,rng),...shuffle(names,rng)]).slice(0,Math.max(count*3,8));
 if(mode==='silhouette')return make('Identify this Pokémon',m.name,nameChoices,rng,count,{art:m.id,clue:'National Dex species · artwork needed'});
 if(mode==='number')return rng()<.5?make('Which Pokémon is '+num(m.id)+'?',m.name,names,rng,count):make('What is '+m.name+'’s National Dex number?',num(m.id),numbers,rng,count);
 if(mode==='region')return make('Which debut region group is associated with '+m.name+'?',regions[m.gen-1],regions,rng,count);
 if(mode==='type'){const a=pick(TYPE_NAMES,rng),d=pick(TYPE_NAMES,rng),v=typeFactor(a,d);return make('A '+typeLabel(a)+' attack against a pure '+typeLabel(d)+' Pokémon deals…',v+'×',['0×','0.5×','1×','2×'],rng,Math.min(count,4));}
 if(mode==='evolution'){const parent=ctx.ency?.species?.[m.id]?.parent;const p=ctx.species.find(x=>x.id===Number(parent));return p?make('Which Pokémon evolves directly into '+m.name+'?',p.name,ctx.species.filter(x=>x.id!==m.id&&x.id!==p.id).map(x=>x.name),rng,count):null;}
 if(mode==='clue'&&ref?.types?.length){const first=ref.types.map(typeLabel).join(' / ');const genus=ctx.ency?.species?.[m.id]?.genus;const choices=genus?others.filter(x=>ctx.ency?.species?.[x.id]?.genus!==genus).map(x=>x.name):nameChoices;return make('Who fits this Pokédex clue?',m.name,choices,rng,count,{clue:'Generation '+m.gen+' · '+first+' · '+(ctx.ency?.species?.[m.id]?.genus||'Species '+num(m.id))});}
 if(mode==='stats'){const other=pick(others,rng),sa=statFor(ctx,m),sb=other&&statFor(ctx,other);if(!sa||!sb)return null;const i=Math.floor(rng()*6),a=sa[i],b=sb[i];if(!Number.isFinite(a)||!Number.isFinite(b)||a===b)return null;return make('Which default form has higher base '+statsNames[i]+'?',a>b?m.name:other.name,[m.name,other.name],rng,2,{explanation:m.name+': '+a+' · '+other.name+': '+b});}
 if(mode==='gym'){const gs=ctx.gyms||[];if(gs.length<4)return null;const g=pick(gs,rng);return make('Which Gym Leader is listed for '+g.town+' in '+g.game+'?',g.name,gs.filter(x=>x.town!==g.town).map(x=>x.name),rng,count);}
 if(mode==='trivia'&&ref?.types?.length){if(rng()<.5)return make('Which type does '+m.name+' have in its default form?',typeLabel(pick(ref.types,rng)),TYPE_NAMES.filter(t=>!ref.types.includes(t)).map(typeLabel),rng,count);
 const abilities=ref.abilities||[];const ab=pick(abilities,rng);if(!ab)return null;const distractors=others.flatMap(x=>(referenceFor(x.id)?.abilities||[]).map(a=>a[0])).filter(x=>!abilities.some(a=>a[0]===x)).map(displayName);
 return make('Which ability can '+m.name+' have in the modern reference?',displayName(ab[0]),distractors,rng,count);}
 return null;
}
export function buildQuestions(s,ctx,rng=Math.random){
 const pool=ctx.species.filter(x=>!s.gen||x.gen===s.gen);if(pool.length<4)return [];
 const count=s.difficulty==='easy'?3:s.difficulty==='hard'?5:4;
 const mixed=['trivia','number','type','evolution','region','clue','stats','gym'];
 const out=[],seen=new Set();for(let i=0;i<400&&out.length<10;i++){
 const mode=s.mode==='daily'?pick(mixed,rng):s.mode;
 const q=question(mode,pool,ctx,rng,count);if(!q)continue;const key=q.prompt+'|'+q.answer+'|'+(q.art||'')+'|'+(q.clue||'');
 if(seen.has(key))continue;seen.add(key);out.push(q);
 }return out;
}
export function start(s,mode,ctx){
 Object.assign(s,{mode,index:0,chosen:null,score:0,finished:false,day:dayKey(),cards:[],open:[],matched:[],turns:0});
 if(mode==='memory'){const pool=ctx.species.filter(x=>!s.gen||x.gen===s.gen);const ms=shuffle(pool).slice(0,s.difficulty==='hard'?6:4);s.cards=shuffle(ms.flatMap(m=>[{id:m.id,label:m.name},{id:m.id,label:num(m.id)}]));s.questions=[];}
 else s.questions=buildQuestions(mode==='daily'?{...s,gen:0,difficulty:'normal'}:s,ctx,mode==='daily'?dailyRng(s.day):Math.random);
}
export function scoreKey(s){return s.mode==='daily'?'arcade:daily:'+s.day:'arcade:best:'+s.mode+':'+s.gen+':'+s.difficulty;}
function save(s,ctx){const key=scoreKey(s),prev=ctx.get(key,null);const score=s.mode==='memory'?s.turns:s.score,total=s.mode==='memory'?s.cards.length/2:s.questions.length;const best=s.mode==='memory'?Math.min(prev?.best??Infinity,score):Math.max(prev?.best??0,score);ctx.set(key,{best,last:score,total,played:(prev?.played||0)+1});}
export function action(s,a,v,ctx){
 if(a==='menu'){s.mode='';return;}
 if(a==='start'){if(MODES.some(x=>x[0]===v))start(s,v,ctx);return;}
 if(a==='gen'){s.gen=Number(v);return;}
 if(a==='difficulty'){s.difficulty=v;return;}
 if(a==='retry'){start(s,s.mode,ctx);return;}
 if(s.finished)return;
 if(a==='answer'&&s.chosen===null){const q=s.questions[s.index],i=Number(v);if(!q||!Number.isInteger(i)||i<0||i>=q.options.length)return;s.chosen=i;if(q.options[i]===q.answer)s.score++;return;}
 if(a==='next'&&s.chosen!==null){if(s.index+1>=s.questions.length){s.finished=true;save(s,ctx);}else{s.index++;s.chosen=null;}return;}
 if(a==='skip'&&s.chosen===null){s.chosen=-1;return;}
 if(a==='card'){const i=Number(v);if(s.mode!=='memory'||!s.cards[i]||s.matched.includes(i)||s.open.includes(i))return;if(s.open.length===2)s.open=[];s.open.push(i);if(s.open.length===2){s.turns++;if(s.cards[s.open[0]].id===s.cards[s.open[1]].id){s.matched.push(...s.open);s.open=[];if(s.matched.length===s.cards.length){s.finished=true;save(s,ctx);}}}}
}
const b=(a,v,label,cls='outline-btn',extra='')=>'<button type="button" class="'+cls+'" data-arcade-action="'+a+'" data-value="'+h(v)+'" '+extra+'>'+h(label)+'</button>';
const wrap=(title,body)=>'<section class="page arcade-page"><div class="page-title"><h1>'+h(title)+'</h1></div>'+body+'</section>';
export function renderArcade(s,ctx){
 if(!s.mode)return wrap('Trainer Arcade','<button class="outline-btn" data-app-back>‹ Back</button><div class="setting-card arcade-settings"><h2>Choose your challenge</h2><p class="small-note">Daily uses all generations; type and Gym quizzes are not generation-restricted. Difficulty changes answer count or memory pairs.</p><div class="arcade-filters"><label>Generation<select data-arcade-field="gen">'+['All generations',...regions].map((x,i)=>'<option value="'+i+'" '+(s.gen===i?'selected':'')+'>'+h(x)+'</option>').join('')+'</select></label><label>Difficulty<select data-arcade-field="difficulty">'+['easy','normal','hard'].map(x=>'<option '+(s.difficulty===x?'selected':'')+'>'+x+'</option>').join('')+'</select></label></div></div><div class="arcade-grid">'+MODES.map(([id,name,desc])=>{const rec=ctx.get(id==='daily'?'arcade:daily:'+dayKey():'arcade:best:'+id+':'+s.gen+':'+s.difficulty,null);return '<button class="setting-card arcade-tile" data-arcade-action="start" data-value="'+id+'"><strong>'+h(name)+'</strong><small>'+h(desc)+'</small>'+(rec?'<span>Best: '+rec.best+(id==='memory'?' turns':' / '+rec.total)+'</span>':'')+'</button>';}).join('')+'</div>');
 const title=MODES.find(x=>x[0]===s.mode)?.[1]||'Trainer Arcade';
 const menu=b('menu','','‹ Arcade');const retry=b('retry','','Play again','primary-btn');
 if(s.finished)return wrap(title,menu+'<div class="setting-card arcade-result"><h2>Challenge complete!</h2><strong>'+(s.mode==='memory'?s.turns+' turns':s.score+' / '+s.questions.length)+'</strong><p>Personal best: '+h(ctx.get(scoreKey(s),{}).best??'—')+'</p>'+retry+'</div>');
 if(s.mode==='memory')return wrap(title,menu+'<div class="setting-card"><p>Find the National Dex number that matches each Pokémon. '+s.matched.length/2+' / '+s.cards.length/2+' matched · '+s.turns+' turns</p><div class="arcade-memory">'+s.cards.map((c,i)=>{const face=s.open.includes(i)||s.matched.includes(i);return b('card',i,face?c.label:'?',s.matched.includes(i)?'arcade-card matched':'arcade-card',s.matched.includes(i)?'disabled':'aria-label="'+(face?h(c.label):'Hidden card '+(i+1))+'"');}).join('')+'</div></div>');
 const q=s.questions[s.index];if(!q)return wrap(title,menu+'<div class="setting-card"><p>Not enough reference data is loaded for this challenge. Try another generation or game.</p>'+retry+'</div>');
 const reveal=s.chosen!==null;
 return wrap(title,menu+'<div class="setting-card arcade-question"><div class="arcade-meter"><span>Question '+(s.index+1)+' / '+s.questions.length+'</span><strong>'+s.score+' correct</strong></div><h2>'+h(q.prompt)+'</h2>'+(q.art?'<div class="arcade-art '+(reveal?'':'silhouette')+'">'+ctx.art(q.art)+'</div>':'')+(q.clue?'<p>'+h(q.clue)+'</p>':'')+'<div class="arcade-answers">'+q.options.map((o,i)=>b('answer',i,o,'outline-btn '+(reveal&&o===q.answer?'correct':reveal&&i===s.chosen?'wrong':''),reveal?'disabled':'')).join('')+'</div>'+(reveal?'<p role="status">'+(q.options[s.chosen]===q.answer?'Correct!':'Answer: '+h(q.answer))+(q.explanation?' · '+h(q.explanation):'')+'</p>'+b('next','',s.index+1===s.questions.length?'Finish':'Next question','primary-btn'):b('skip','','Skip / artwork unavailable'))+'</div>');
}
