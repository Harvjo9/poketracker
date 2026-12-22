// Offline strategy heuristics. Indexed moves are evidence, not proof of simultaneous legal sets.
import {TYPES,defensive,learnRows,pretty} from './discovery.js';
import {gameFor,groupFor,mechanics,ownedInTeam,member,analysis} from './team-builder.js';
const words=s=>s.split(' ');
const recovery=words('recover roost slack-off soft-boiled milk-drink synthesis morning-sun moonlight wish shore-up strength-sap rest heal-order life-dew');
const hazards=words('stealth-rock spikes toxic-spikes sticky-web');
const removal=words('rapid-spin defog mortal-spin tidy-up court-change');
const pivot=words('u-turn volt-switch flip-turn parting-shot teleport chilly-reception baton-pass');
const setup=words('swords-dance dragon-dance nasty-plot calm-mind quiver-dance bulk-up shell-smash agility shift-gear belly-drum coil victory-dance');
const disruption=words('taunt encore disable trick knock-off will-o-wisp thunder-wave toxic spore sleep-powder haze clear-smog yawn whirlwind roar');
const support=words('reflect light-screen aurora-veil wish heal-bell aromatherapy thunder-wave will-o-wisp tailwind helping-hand follow-me rage-powder wide-guard quick-guard life-dew heal-pulse pollen-puff safeguard coaching fake-out parting-shot');
const doubles=words('fake-out follow-me rage-powder helping-hand tailwind wide-guard quick-guard icy-wind electroweb pollen-puff coaching');
const weather=words('rain-dance sunny-day sandstorm snowscape hail');
const weatherAbility=words('drizzle drought sand-stream snow-warning');
const priorityAbility=words('prankster intimidate regenerator magic-bounce unaware');
const config=(label,description,signals,weights,nature,ev,item,ability=[],min=0)=>({label,description,signals,weights,nature,ev,item,ability,min});
export const ROLE_CONFIG={
 physical:config('Physical Sweeper','Fast, physical damage.',[],[0,1.8,0,0,0,1.5],'Jolly',[0,252,0,0,4,252],'Life Orb'),
 special:config('Special Sweeper','Fast, special damage.',[],[0,0,0,1.8,0,1.5],'Timid',[0,0,0,252,4,252],'Life Orb'),
 'physical-wall':config('Physical Wall','Physical bulk and staying power.',[...recovery,...disruption],[.9,0,1.8,0,.15,-.1],'Bold',[252,0,252,0,4,0],'Leftovers',['regenerator','unaware'],1),
 'special-wall':config('Special Wall','Special bulk and staying power.',[...recovery,...disruption],[.9,0,.15,0,1.8,-.1],'Calm',[252,0,4,0,252,0],'Leftovers',['regenerator','unaware'],1),
 support:config('Support','Screens, healing, speed control or teammate utility.',support,[.65,0,.5,0,.5,.2],'Careful',[252,0,4,0,252,0],'Sitrus Berry',priorityAbility,2),
 hazard:config('Hazard Setter','Sets hazards to punish switches.',hazards,[.55,0,.6,0,.6,.2],'Impish',[252,0,252,0,4,0],'Leftovers',[],1),
 removal:config('Hazard Removal','Clears or redirects entry hazards.',removal,[.6,.15,.55,.15,.55,.2],'Impish',[252,0,252,0,4,0],'Heavy-Duty Boots',[],1),
 pivot:config('Pivot','Switching moves to reposition the team.',pivot,[.55,.1,.4,.1,.4,.4],'Careful',[252,0,4,0,252,0],'Leftovers',['regenerator','intimidate'],1),
 setup:config('Setup Sweeper','Boosts offensive stats before attacking.',setup,[.1,.75,0,.75,0,1],'Jolly',[0,252,0,0,4,252],'Life Orb',[],1),
 trick:config('Trick Room Setter','Sets Trick Room; prefers lower Speed and bulk.',['trick-room'],[.8,0,.7,0,.7,-1.2],'Sassy',[252,0,4,0,252,0],'Mental Herb',[],1),
 weather:config('Weather Setter','Creates a weather condition.',weather,[.65,0,.4,0,.4,.15],'Calm',[252,0,4,0,252,0],'Leftovers',weatherAbility,1),
 disrupt:config('Disruptor','Status, denial and move interruption.',disruption,[.4,0,.4,0,.4,.7],'Timid',[252,0,4,0,0,252],'Sitrus Berry',priorityAbility,2),
 doubles:config('Doubles Support','Redirection, speed control and ally protection.',doubles,[.7,0,.5,0,.5,.4],'Careful',[252,0,4,0,252,0],'Sitrus Berry',priorityAbility,1)
};
const safeDamage=m=>m.category!=='status'&&m.power>0&&!['self-destruct','explosion','misty-explosion','fissure','guillotine','horn-drill','sheer-cold','last-resort','dream-eater','focus-punch','belch','counter','mirror-coat','comeuppance','facade','flail','reversal','endeavor','metronome','struggle','hyper-beam','giga-impact','blast-burn','hydro-cannon','frenzy-plant','rock-wrecker','roar-of-time','meteor-assault','eternabeam','sky-attack','solar-beam','solar-blade','skull-bash','dig','fly','dive','bounce','phantom-force','shadow-force'].includes(m.name);
const damageRank=(m,f,stats)=>m.power*(m.accuracy??100)/100+(f.types.includes(m.type)?35:0)+(m.category==='physical'?stats[1]:stats[3])*.25+(m.priority>0?10:0);
function indexFor(data,id,game,group){const entries=game==='national'?learnRows(data,id,''):group?learnRows(data,id,group):[];return [...new Set(entries.map(x=>x[0]))].map(k=>data.moves[k]).filter(Boolean);}
export function recommendations(ctx,opts={},t=null){
 const {data,ency}=ctx;if(!data||!ency)return [];
 const role=ROLE_CONFIG[opts.role]||ROLE_CONFIG.support,game=gameFor(opts.game).id,group=groupFor(game,data),rules=mechanics(game),pool=new Set(gameFor(game).ids),current=t?.members.filter(Boolean)||[],used=new Set(current.map(m=>data.forms[m.form]?.species)),weak=t?analysis(t,data,ency).rows.filter(x=>x.weak>=2):[];
 if(game!=='national'&&!group)return [];
 const out=[];
 for(const [id,f] of Object.entries(data.forms||{})){
  if(!f.default||!pool.has(f.species)||opts.type&&!f.types.includes(opts.type)||opts.excludeUsed&&used.has(f.species))continue;
  const species=data.species?.[f.species];if(!opts.legendary&&(species?.legendary||species?.mythical))continue;
  if(opts.owned&&!ownedInTeam(member({form:id}),game,data,ctx.check||(()=>false)))continue;
  const stats=ency.forms?.[id]?.stats;if(!stats||stats.length!==6)continue;
  const moves=indexFor(data,id,game,group);if(!moves.length)continue;
  const map=new Map(moves.map(m=>[m.name,m])),abilityNames=rules.ability?(f.abilities||[]).map(a=>a[0]):[];
  let signals=role.signals.filter(x=>map.has(x));if(opts.format==='doubles'&&['support','doubles','pivot','disrupt'].includes(opts.role))signals=[...new Set([...doubles.filter(x=>map.has(x)),...signals])];
  const preferred=role.ability.find(a=>abilityNames.includes(a));
  if(signals.length<role.min&&!(opts.role==='weather'&&preferred))continue;
  let category=opts.role==='physical'?'physical':opts.role==='special'?'special':stats[1]>=stats[3]?'physical':'special';
  const damage=moves.filter(m=>safeDamage(m)&&m.category===category).sort((a,b)=>damageRank(b,f,stats)-damageRank(a,f,stats));
  if(!damage.length&&['physical','special','setup'].includes(opts.role))continue;
  const chosen=[];const push=m=>{if(m&&chosen.length<4&&!chosen.some(x=>x.name===m.name))chosen.push(m);};
  // For support roles use actual role signals first, keep at least one attacking move where possible.
  const main=signals.filter(x=>!recovery.includes(x)||x!=='rest');let maxSignal=['physical','special'].includes(opts.role)?0:opts.role==='setup'?1:opts.role==='weather'&&preferred?0:3;
  if(opts.role==='setup'){const preferredSetup=category==='physical'?['dragon-dance','swords-dance','bulk-up','shift-gear','coil','victory-dance','shell-smash']:['quiver-dance','nasty-plot','calm-mind','shell-smash'];const hit=preferredSetup.find(x=>map.has(x));if(hit)push(map.get(hit));else continue;}
  else {for(const x of main.slice(0,maxSignal))push(map.get(x));if(!chosen.length&&maxSignal&&signals.length)push(map.get(signals[0]));}
  if(opts.format==='doubles'&&map.has('protect')&&chosen.length<=2)push(map.get('protect'));
  // Prioritize STAB, then distinct coverage; never insert undocumented moves.
  push(damage.find(m=>f.types.includes(m.type))||damage[0]);
  for(const m of damage){if(!chosen.some(x=>x.category!=='status'&&x.type===m.type))push(m);if(chosen.length>=4)break;}
  for(const m of damage)push(m);
  if(!chosen.length)continue;
  let score=stats.reduce((n,v,i)=>n+v*role.weights[i],0)+Math.min(signals.length,5)*12+(preferred?35:0);const effects=defensive(f.types);score+=weak.reduce((n,w)=>n+(effects.find(x=>x[0]===w.type)[1]<1?8*w.weak:effects.find(x=>x[0]===w.type)[1]>1?-6*w.weak:0),0);
  // In the general setup role favor the stronger attack stat rather than mixed spreads.
  let nature=role.nature,ev=[...role.ev];if(opts.role==='setup'&&category==='special'){nature='Timid';ev=[0,0,0,252,4,252];}
  if(opts.role==='physical-wall'&&category==='physical')nature='Impish';
  let item=role.item;if(opts.role==='support'&&chosen.some(m=>['reflect','light-screen','aurora-veil'].includes(m.name)))item='Light Clay';
  if(opts.role==='weather'){const weatherName=preferred||signals[0];item=({'drizzle':'Damp Rock','rain-dance':'Damp Rock','drought':'Heat Rock','sunny-day':'Heat Rock','sand-stream':'Smooth Rock','sandstorm':'Smooth Rock','snow-warning':'Icy Rock','hail':'Icy Rock','snowscape':'Icy Rock'})[weatherName]||item;}
  if(opts.role==='removal'&&gameFor(game).generation<8)item='Leftovers';
  const ability=preferred||abilityNames[0]||'';
  const planned=member({form:id,level:50,role:role.label,moves:chosen.map(m=>pretty(m.name)),ability,item:rules.item?item:'',nature:rules.nature?nature:'Hardy',ev:rules.modernStats?ev:Array(6).fill(0),iv:opts.role==='trick'&&rules.modernStats?[31,31,31,31,31,0]:undefined,notes:'Role-based planning suggestion; verify rules, items, ability history and move combinations.'});
  out.push({id:Number(id),score,planned,signals:signals.slice(0,5),preferred,stats,types:f.types,group});
 }
 return out.sort((a,b)=>b.score-a.score||a.id-b.id).slice(0,Math.max(1,Math.min(40,opts.limit||12)));
}
export function roleGaps(t,data){
 const members=t?.members.filter(Boolean)||[],roles=new Set(members.map(m=>m.role));const moves=new Set(members.flatMap(m=>m.moves).filter(Boolean).map(x=>x.toLowerCase().replace(/ /g,'-')));
 const gaps=[];if(![...roles].some(r=>/sweeper|attacker|revenge/i.test(r)))gaps.push('Offensive role not assigned');
 if(![...roles].some(r=>/support|wall|tank|pivot/i.test(r))&&!support.some(m=>moves.has(m)))gaps.push('Defensive or support role not identified');
 if(!hazards.some(m=>moves.has(m)))gaps.push('No selected entry hazard move');
 if(!removal.some(m=>moves.has(m)))gaps.push('No selected hazard management move');
 if(!doubles.some(m=>moves.has(m)))gaps.push('No selected doubles utility move');
 return gaps;
}
