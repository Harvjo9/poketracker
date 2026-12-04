export const TYPES=['normal','fire','water','electric','grass','ice','fighting','poison','ground','flying','psychic','bug','rock','ghost','dragon','dark','steel','fairy'];
const CHART=[
 [[],['rock','steel'],['ghost']],
 [['grass','ice','bug','steel'],['fire','water','rock','dragon'],[]],
 [['fire','ground','rock'],['water','grass','dragon'],[]],
 [['water','flying'],['electric','grass','dragon'],['ground']],
 [['water','ground','rock'],['fire','grass','poison','flying','bug','dragon','steel'],[]],
 [['grass','ground','flying','dragon'],['fire','water','ice','steel'],[]],
 [['normal','ice','rock','dark','steel'],['poison','flying','psychic','bug','fairy'],['ghost']],
 [['grass','fairy'],['poison','ground','rock','ghost'],['steel']],
 [['fire','electric','poison','rock','steel'],['grass','bug'],['flying']],
 [['grass','fighting','bug'],['electric','rock','steel'],[]],
 [['fighting','poison'],['psychic','steel'],['dark']],
 [['grass','psychic','dark'],['fire','fighting','poison','flying','ghost','steel','fairy'],[]],
 [['fire','ice','flying','bug'],['fighting','ground','steel'],[]],
 [['psychic','ghost'],['dark'],['normal']],
 [['dragon'],['steel'],['fairy']],
 [['psychic','ghost'],['fighting','dark','fairy'],[]],
 [['ice','rock','fairy'],['fire','water','electric','steel'],[]],
 [['fighting','dragon','dark'],['fire','poison','steel'],[]]
];
export function typeFactor(a,d){const row=CHART[TYPES.indexOf(a)];return !row?1:row[2].includes(d)?0:row[0].includes(d)?2:row[1].includes(d)?.5:1;}
export function defensive(types){return TYPES.map(t=>[t,types.reduce((m,d)=>m*typeFactor(t,d),1)]);}
export function offensive(types){return TYPES.map(t=>[t,types.length?Math.max(...types.map(a=>typeFactor(a,t))):1]);}
export const STAT_NAMES=['HP','Attack','Defense','Sp. Atk','Sp. Def','Speed','Total'];
export const DEFAULT_FILTERS={query:'',primary:'',secondary:'',generation:'',ability:'',move:'',game:'',method:'',stat:'6',minStat:'',status:'',special:'',egg:'',maxCatch:'',minHeight:'',maxHeight:'',minWeight:'',maxWeight:'',forms:'all',sort:'dex'};
export function normalizeFilters(raw){return Object.fromEntries(Object.entries(DEFAULT_FILTERS).map(([k,v])=>[k,typeof raw?.[k]==='string'?raw[k]:v]));}
export const pretty=v=>String(v??'').replace(/-/g,' ').replace(/\b\w/g,x=>x.toUpperCase());
const norm=v=>String(v??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[- ]+/g,' ').trim();
export function learnRows(data,formId,game){return game?data?.learn?.[formId]?.[game]||[]:Object.values(data?.learn?.[formId]||{}).flat();}
export function matchingLearners(data,move,game,method=''){return Object.keys(data?.learn||{}).filter(id=>learnRows(data,id,game).some(r=>String(r[0])===String(move)&&(!method||String(r[1])===String(method))));}
const starterRoots=new Set([1,4,7,152,155,158,252,255,258,387,390,393,495,498,501,650,653,656,722,725,728,810,813,816,906,909,912]);
const ultra=new Set([793,794,795,796,797,798,799,803,804,805,806]);
const paradox=new Set([984,985,986,987,988,989,990,991,992,993,994,995,1005,1006,1009,1010,1020,1021,1022,1023]);
export function advancedSearch(data,ency,monLookup,raw,owned=()=>false){
 if(!data||!ency)return [];
 const f=normalizeFilters(raw),moveIds=f.move?new Set(Object.entries(data.moves).filter(([id,m])=>id===f.move||norm(m.name).includes(norm(f.move))).map(([id])=>id)):null;
 const ability=norm(f.ability),q=norm(f.query).replace(/^#/,'');
 const finalParents=new Set(Object.values(data.species).map(s=>s.parent).filter(Boolean));
 const root=id=>{const seen=new Set();while(data.species[id]?.parent&&!seen.has(id)){seen.add(id);id=data.species[id].parent;}return id;};
 const results=[];
 for(const [id,form] of Object.entries(data.forms)){
 const sid=form.species,mon=monLookup(sid),s=data.species[sid],bio=ency.species[sid],metrics=ency.forms[id];if(!mon||!s||!bio)continue;
 if(f.forms==='base'&&!form.default||f.forms==='alternate'&&form.default)continue;
 if(q&&!(String(sid)===q||norm(mon.name).includes(q)||norm(form.name).includes(q)))continue;
 if(f.primary&&form.types[0]!==f.primary||f.secondary==='none'&&form.types.length!==1||f.secondary&&f.secondary!=='none'&&form.types[1]!==f.secondary)continue;
 if(f.generation&&String(mon.gen)!==f.generation)continue;
 if(ability&&!form.abilities.some(([a])=>norm(a).includes(ability)))continue;
 if(f.game&&!data.learn[id]?.[f.game])continue;
 if((moveIds||f.method)&&!learnRows(data,id,f.game).some(r=>(!moveIds||moveIds.has(String(r[0])))&&(!f.method||String(r[1])===f.method)))continue;
 if(f.status&&!owned(sid,f.status))continue;
 if(f.special==='legendary'&&!s.legendary||f.special==='mythical'&&!s.mythical||f.special==='ultra'&&!ultra.has(sid)||f.special==='paradox'&&!paradox.has(sid)||f.special==='starter'&&!starterRoots.has(root(sid))||f.special==='final'&&finalParents.has(sid)||f.special==='regional'&&!/(alola|galar|hisui|paldea)/.test(form.name))continue;
 if(f.egg&&!bio.eggs?.includes(f.egg))continue;
 const bounds=[[f.maxCatch,bio.catch,'max'],[f.minHeight,metrics?.height==null?null:metrics.height/10,'min'],[f.maxHeight,metrics?.height==null?null:metrics.height/10,'max'],[f.minWeight,metrics?.weight==null?null:metrics.weight/10,'min'],[f.maxWeight,metrics?.weight==null?null:metrics.weight/10,'max']];
 if(bounds.some(([v,n,kind])=>v!==''&&(n==null||!Number.isFinite(Number(v))||(kind==='min'?n<Number(v):n>Number(v)))))continue;
 const stats=metrics?.stats,score=stats?.length===6?(f.stat==='6'?stats.reduce((a,b)=>a+b,0):stats[Number(f.stat)]):null;
 if(f.minStat!==''&&(score==null||score<Number(f.minStat)))continue;
 results.push({id:Number(id),...form,score});
 }
 return results.sort((a,b)=>f.sort==='stat'?(b.score??-1)-(a.score??-1)||a.species-b.species:a.species-b.species||a.id-b.id);
}
export function formForViewer(data,ency,form){const id=Number(form.file?.match(/^(\d+)\.png$/)?.[1]);if(id>1025)return data?.forms[id]?.species===form.speciesId?id:null;if(['main','alpha','za-alpha','vivillon','alcremie','unown','furfrou'].includes(form.collection))return ency?.species[form.speciesId]?.default??null;return null;}
export function newTargetKey(formId,shiny){return String(formId)+(shiny?':shiny':':normal');}
export function listProgress(list){const items=Array.isArray(list?.items)?list.items:[];return {total:items.length,done:items.filter(i=>i.checked).length};}

// Presentation helpers never change the form identifier or collection keys.
export function displayFormName(form, speciesName=''){
 const raw=String(form?.name||''),base=String(speciesName||'');
 if(form?.default&&base)return base;
 const stem=base.toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,'-').replace(/-$/,'');
 const matches=stem&&raw.startsWith(stem+'-');
 const name=base&&matches?base:pretty(raw);
 const suffix=matches?raw.slice(stem.length+1):'';
 if(suffix==='mega')return 'Mega '+base;
 if(/^mega-[xy]$/.test(suffix))return 'Mega '+base+' '+suffix.at(-1).toUpperCase();
 if(suffix==='gmax')return 'Gigantamax '+base;
 const regional={alola:'Alolan',galar:'Galarian',hisui:'Hisuian',paldea:'Paldean'};
 if(regional[suffix])return regional[suffix]+' '+base;
 if(matches)return base+' · '+pretty(suffix);
 if(!base&&/-gmax$/.test(raw))return 'Gigantamax '+pretty(raw.slice(0,-5));
 if(!base&&/-mega(?:-[xy])?$/.test(raw)){const m=raw.match(/^(.*)-mega(?:-([xy]))?$/);return 'Mega '+pretty(m[1])+(m[2]?' '+m[2].toUpperCase():'');}
 return name;
}
export function filterCount(raw){const f=normalizeFilters(raw);return Object.keys(DEFAULT_FILTERS).filter(k=>k!=='query'&&k!=='stat'&&f[k]!==DEFAULT_FILTERS[k]).length;}
export function formChoices(data,query,monLookup,baseOnly=false,limit=12){
 const q=norm(query).replace(/^#/,'');if(!q)return [];
 return Object.entries(data?.forms||{}).filter(([id,f])=>!baseOnly||f.default).map(([id,f])=>({id,f,label:displayFormName(f,monLookup(f.species)?.name||'')})).filter(({id,f,label})=>String(f.species)===q||id===q||norm(label).includes(q)||norm(f.name).includes(q)).sort((a,b)=>Number(norm(b.label)===q)-Number(norm(a.label)===q)||Number(b.f.default)-Number(a.f.default)||a.f.species-b.f.species||Number(a.id)-Number(b.id)).slice(0,limit);
}
export function evolutionInstructions(entry,parentName=''){
 const method=String(entry?.method||'').replace(/-/g,' ');
 const conditions=(entry?.conditions||[]).filter(c=>!(parentName&&c.toLowerCase()==='required form: '+parentName.toLowerCase()));
 const result=conditions.map(c=>{
  let m=c.match(/^Level: (.+)$/i);if(m)return 'Reach level '+m[1];
  m=c.match(/^Use item: (.+)$/i);if(m)return 'Use '+pretty(m[1]);
  m=c.match(/^Hold item: (.+)$/i);if(m)return 'Hold '+pretty(m[1]);
  m=c.match(/^Friendship: (.+)$/i);if(m)return 'Friendship ≥ '+m[1];
  m=c.match(/^Time of day: (.+)$/i);if(m)return 'During '+m[1].toLowerCase();
  return c;
 });
 const first=/^trade$/i.test(method)?'Trade':/^level up$/i.test(method)&&!result.some(x=>x.startsWith('Reach level'))?'Level up':!result.length?pretty(method):'';
 return [first,...result].filter(Boolean).join(' · ')||'Requirements not listed';
}
export function familyTree(species,id){
 const selected=species?.[id];if(!selected)return [];
 const entries=Object.entries(species).filter(([k,v])=>selected.chain!=null?v.chain===selected.chain:k===String(id));
 const ids=new Set(entries.map(([k])=>Number(k)));
 const build=([k,v],seen)=>{const id=Number(k);if(seen.has(id))return null;const next=new Set([...seen,id]);return {id,...v,children:entries.filter(([,s])=>s.parent===id).map(x=>build(x,next)).filter(Boolean)};};
 return entries.filter(([,v])=>!ids.has(v.parent)).map(x=>build(x,new Set())).filter(Boolean);
}
export function statWinner(a,b){return Number.isFinite(a)&&Number.isFinite(b)?a>b?'left':b>a?'right':'tie':'none';}
