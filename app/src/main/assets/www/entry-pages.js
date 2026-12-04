// Presentation only: never changes ownership or backup record IDs.
export const OVERVIEW_SECTIONS=['art','shiny','forms','gender','alpha','tracking','typing','flavor','flavorGame'];
export const ENTRY_PAGES=[
 {id:'stats',title:'Stats',icon:'📊',sections:['stats']},
 {id:'evolution',title:'Evolution',icon:'🌿',sections:['evolution']},
 {id:'moves',title:'Moves & learnsets',icon:'⚔️',sections:['moves']},
 {id:'abilities',title:'Abilities & typing',icon:'🛡️',sections:['typing','abilities','matchups']},
 {id:'games',title:'Game information',icon:'🎮',sections:['games']},
 {id:'collections',title:'All collections',icon:'🧩',sections:['markers','living','favorites','overview','special','tera']},
 {id:'biology',title:'Breeding & biology',icon:'🥚',sections:['bio','breeding']},
 {id:'records',title:'Special encounters',icon:'🎁',sections:['records']},
 {id:'forms',title:'Forms gallery',icon:'🎭',sections:['gallery']}
];
export const CATEGORY_IDS=['living','forms','special','records','games'];
export function entryPages(display){return ENTRY_PAGES.map(p=>({...p,sections:display.order.filter(k=>p.sections.includes(k)&&display.visible.includes(k))})).filter(p=>p.sections.length);}
export function entryPageForSection(id){return ENTRY_PAGES.find(p=>p.sections.includes(id))?.id||'overview';}
export function categoryPrefs(raw){return Array.isArray(raw)?[...new Set(raw.filter(x=>CATEGORY_IDS.includes(x)))]:['living'];}
export function adjacentSpecies(id,delta,max){const next=Number(id)+Number(delta);return Number.isInteger(next)&&next>=1&&next<=max?next:null;}
export function quickOwnership(monId,slots,selected,shiny,tracking){if(selected.collection==='main'&&!shiny)return slots.map(slot=>({key:'main:'+monId+':'+slot,label:slot}));return tracking;}

// Normal and shiny ownership always remain independent of preview state.
export function compactOwnership(monId,slots,selected,normalRows,shinyRows){
 const normal=quickOwnership(monId,slots,selected,false,normalRows);
 const labelFor=label=>({Male:'♂ Male',Female:'♀ Female','Male 1':'♂ 1','Male 2':'♂ 2','Female 1':'♀ 1','Female 2':'♀ 2',First:'Copy 1',Second:'Copy 2'})[label]||label;
 return [...normal.map(t=>({...t,label:labelFor(t.label),preview:'normal',gender:t.label.startsWith('Female')?'female':t.label.startsWith('Male')?'male':null})),...shinyRows.map(t=>({...t,label:'✨ Shiny',preview:'shiny',gender:null}))];
}
export function ownershipPreview(row,wasOwned,current){return {shiny:row.preview==='shiny'?!wasOwned:false,gender:row.gender||current.gender};}
