// Eligibility audit, December 4, 2026. Species-wide vs game/encounter/form scope matters.
// Sources are stored as reference URLs; a sprite is NOT evidence of obtainability.
export const SHINY_SOURCE='https://bulbapedia.bulbagarden.net/wiki/List_of_unobtainable_Shiny_Pok%C3%A9mon';
export const ZA_ALPHA_SOURCE='https://www.serebii.net/legendsz-a/unobtainablealpha.shtml';
export const PLA_ALPHA_SOURCE='https://www.serebii.net/legendsarceus/alphapokemon.shtml';
const locked=new Set([494,720,789,790,801,802,891,892,893,896,897,898,1009,1010,1014,1015,1016,1017,1020,1021,1022,1023,1024,1025]);
const limited=new Set([151,251,385,649,647,648,719,721,807,808,809,888,889,890,905,1001,1002,1003,1004,1007,1008]);
export const ZA_EXCLUDED=new Set([150,380,381,382,383,384,485,491,638,639,640,647,648,649,716,717,718,719,720,721,801,802,807,808,809]);
export function shinyEligibility(id){id=Number(id);if(!Number.isInteger(id)||id<1||id>1025)return {status:'unverified',required:false,note:'No species reference.'};
 if(locked.has(id))return {status:'locked',required:false,note:'No documented legitimate shiny release in the audited source.',sourceUrl:SHINY_SOURCE};
 if(limited.has(id))return {status:'event',required:true,note:'Limited historical distribution or reward; not necessarily available now.',sourceUrl:SHINY_SOURCE};
 return {status:'catalog',required:true,note:'Standard catalog target; individual encounter and game eligibility may vary.',sourceUrl:SHINY_SOURCE};
}
export const STATUS_LABELS={locked:'Shiny locked',event:'Limited / event',catalog:'Catalog target',obtainable:'Documented',unverified:'Unverified',optional:'Optional / registration only'};
export function requiredEntry(coll,item){return item.required!==false&&(!coll.gameDex||!String(item.id).startsWith('custom-'));}
export function eligibleProgress(coll,items,check){const required=items.filter(x=>requiredEntry(coll,x));const done=required.filter(x=>check(coll.id,x.id)).length;return {done,total:required.length,pct:required.length?Math.round((coll.id==='shiny-forms'?1000:100)*done/required.length)/(coll.id==='shiny-forms'?10:1):null,excluded:items.length-required.length,legacyOwned:items.filter(x=>!requiredEntry(coll,x)&&check(coll.id,x.id)).length};}
export function collectionRecordKey(collection,id){if(collection==='alpha-za')return 'game-trait:game:legends-za:'+id+':alpha';if(collection==='shiny-alpha-za')return 'game-trait:game:legends-za:'+id+':shiny-alpha';if(collection==='shiny-alpha-hisui')return 'coll:shiny-forms:alpha|'+id;return 'coll:'+collection+':'+id;}
export function mergeCatalog(existing,extra){const known=new Set(existing.map(x=>x.id));return [...existing,...extra.filter(x=>{if(known.has(x.id))return false;known.add(x.id);return true;})];}
export function genderSlots(rate){return rate===-1?['First','Second']:rate===0?['Male 1','Male 2']:rate===8?['Female 1','Female 2']:Number.isInteger(rate)&&rate>=1&&rate<=7?['Male','Female']:null;}
export function genderAudit(legacy,rate){const current=genderSlots(rate)||legacy;return {current,legacy:legacy.filter(k=>!current.includes(k)),changed:current.some((k,i)=>k!==legacy[i])};}
export function sortCatalog(rows,sort){return [...rows].sort((a,b)=>sort==='completion'?(b.progress.pct??-1)-(a.progress.pct??-1)||a.title.localeCompare(b.title):sort==='missing'?(b.progress.total-b.progress.done)-(a.progress.total-a.progress.done)||a.title.localeCompare(b.title):sort==='name'?a.title.localeCompare(b.title):0);}
export function homeRewardGroup(item){return ({'home-shiny-648':'scarlet-violet','home-shiny-905':'arceus','home-shiny-490':'bdsp','home-shiny-647':'sword-shield','home-shiny-808':'lets-go','home-shiny-721':'za'})[item.id]||null;}
