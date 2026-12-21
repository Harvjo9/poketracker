// Layout preferences are device-local, separate from collection records.
export const DISPLAY_KEY='poketrack_dex_display_v1';
export const SECTIONS=[['art','Artwork'],['shiny','Normal / Shiny'],['forms','Form selector'],['flavor','Pokédex flavor text'],['flavorGame','Flavor text game selector'],['gender','Gender controls'],['alpha','Alpha controls'],['tracking','Selected appearance tracking'],['typing','Typing'],['abilities','Abilities & descriptions'],['stats','Base stats'],['bio','Height, weight & species'],['breeding','Catch rate, egg groups & gender ratio'],['evolution','Evolution tree'],['games','Game availability'],['markers','Collection markers'],['living','Main Living Dex'],['tera','Tera types'],['favorites','Shiny & favorites'],['gallery','Forms gallery'],['special','Specialty collections'],['records','Special Pokémon & trainer trades'],['moves','Moves & learnsets'],['matchups','Type matchups'],['overview','Collection Overview']];
const keys=SECTIONS.map(s=>s[0]);
const classic=['art','shiny','flavor'];
const defaultClosed=['stats','bio','breeding','evolution','games','gallery','special','records','moves','matchups','overview'];
export function preset(mode){const m=['classic','collector','custom'].includes(mode)?mode:'collector';return {mode:m,order:[...keys],visible:m==='classic'?[...classic]:[...keys],collapsed:m==='classic'?[]:[...defaultClosed]};}
export function normalizeDisplay(raw){const p=preset(raw?.mode);if(!raw||typeof raw!=='object')return p;
 const unique=a=>[...new Set(Array.isArray(a)?a.filter(k=>keys.includes(k)):[])];
 p.order=[...unique(raw.order),...keys.filter(k=>!unique(raw.order).includes(k))];
 p.visible=Array.isArray(raw.visible)?unique(raw.visible):p.visible;
 if(p.mode==='collector')for(const key of ['records','moves','matchups','overview'])if(!raw.order?.includes(key)&&!p.visible.includes(key))p.visible.push(key);
 p.collapsed=Array.isArray(raw.collapsed)?unique(raw.collapsed):p.collapsed;
 if(p.mode==='collector')for(const key of ['moves','matchups','overview'])if(!raw.order?.includes(key)&&!p.collapsed.includes(key))p.collapsed.push(key);
 return p;
}
export function moveSection(p,key,delta){const i=p.order.indexOf(key),j=i+delta;if(i<0||j<0||j>=p.order.length)return p;const order=[...p.order];[order[i],order[j]]=[order[j],order[i]];return {...p,order,mode:'custom'};}
export function toggleVisibility(p,key,visible){if(!keys.includes(key))return p;return {...p,mode:'custom',visible:visible?[...new Set([...p.visible,key])]:p.visible.filter(k=>k!==key)};}
export function toggleCollapse(p,key){if(!keys.includes(key))return p;return {...p,collapsed:p.collapsed.includes(key)?p.collapsed.filter(k=>k!==key):[...p.collapsed,key]};}
export function visibleSections(p){return p.order.filter(k=>p.visible.includes(k));}
export function collapseAll(p,collapse){return {...p,collapsed:collapse?[...keys]:[]};}
export function chooseFlavor(data,id,version){const texts=data?.species?.[id]?.flavor||{};const available=Object.keys(texts).sort((a,b)=>Number(b)-Number(a));const key=available.includes(String(version))?String(version):available[0];return {key,text:key?texts[key]:null,available};}
export function selectedMetrics(data,form){const n=Number(form.file?.match(/^(\d+)\.png$/)?.[1]);const sid=form.speciesId,s=data?.species?.[sid];if(!s)return null;
 if(n>1025){const ref=data.forms?.[n];return ref?.species===sid?ref:null;}
 // Game-exclusive appearances have explicit reference IDs, independent of artwork.
 const historical={'historical-pikachu-cosplay':10085,'historical-pikachu-rock-star':10080,'historical-pikachu-belle':10081,'historical-pikachu-pop-star':10082,'historical-pikachu-phd':10083,'historical-pikachu-libre':10084,'historical-pikachu-partner':10158,'historical-eevee-partner':10159};
 const historicalId=historical[form.item?.id];if(historicalId){const ref=data.forms?.[historicalId];return ref?.species===sid?ref:null;}
 if(form.collection==='main'||form.collection==='alpha'||form.collection==='za-alpha')return data.forms?.[s.default]||null;
 if(form.collection==='variants'&&(n===sid||form.file==='female/'+sid+'.png'||[201,412,422,423,585,586,666,669,670,671,676,869].includes(sid)&&form.file?.startsWith(sid+'-')))return data.forms?.[s.default]||null;
 if(['vivillon','alcremie','unown','furfrou'].includes(form.collection))return data.forms?.[s.default]||null;
 return null;
}
export function evolutionFamily(data,id){const s=data?.species?.[id];return s?.chain?Object.entries(data.species).filter(([,v])=>v.chain===s.chain).map(([k,v])=>({id:Number(k),...v})):[];}

export function setAllVisibility(p,visible){return {...p,mode:'custom',visible:visible?[...keys]:[]};}
export function moveSectionTo(p,key,index){const order=p.order.filter(k=>k!==key);if(!p.order.includes(key)||!Number.isInteger(index))return p;order.splice(Math.max(0,Math.min(order.length,index)),0,key);return {...p,mode:'custom',order};}
