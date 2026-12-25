// Structural audit of the same bundled snapshot used by the app.
// Counts describe local coverage, not encounter legality or source freshness.
const h=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const size=x=>x&&typeof x==='object'?Object.keys(x).length:0;
const fmt=x=>Number(x).toLocaleString();
const tally=(items,key)=>items.reduce((acc,x)=>(acc[x[key]]=(acc[x[key]]||0)+1,acc),{});
export function referenceReview({species=[],encyclopedia,discovery,encounters,itemDex,index,homeDefs=[],mainGames=[],sideGames=[],gameOptions=[]}){
 const ids=new Set(species.map(x=>x.id)),missing=[];let baseReady=0;
 for(let i=1;i<=1025;i++){
  const s=encyclopedia?.species?.[i],f=encyclopedia?.forms?.[s?.default],d=discovery?.forms?.[s?.default];
  if(!ids.has(i)||!f||!Number.isFinite(f.height)||f.height<=0||!Number.isFinite(f.weight)||f.weight<=0||f.stats?.length!==6||!d?.types?.length||!d?.abilities?.length)missing.push(i);else baseReady++;
 }
 const audit=tally(index?.audit||[],'kind');
 const homeIssues=homeDefs.filter(d=>{
  const rows=d.rows||[],required=d.kind==='mega'?rows.filter(r=>!r.optional):rows;
  return required.length!==d.requiredCount||new Set(rows.map(r=>d.kind==='mega'?r.id:r[1])).size!==rows.length||rows.some(r=>!ids.has(d.kind==='mega'?r.sid:r[1]));
 }).map(d=>d.id);
 const gameIssues=gameOptions.filter(g=>!g.id||!Array.isArray(g.ids)||g.ids.some(id=>!ids.has(id))).map(g=>g.id||'unknown');
 const duplicateGames=gameOptions.length-new Set(gameOptions.map(g=>g.id)).size;
 const loaded=Boolean(encyclopedia&&discovery&&encounters&&itemDex);
 return {loaded,species:ids.size,baseReady,missing,forms:size(encyclopedia?.forms),moves:size(discovery?.moves),items:size(itemDex?.items),
 encounterVersions:size(encounters?.coverage),homeDexes:homeDefs.length,homeIssues,mainGames:mainGames.length,sideGames:sideGames.length,gamePools:gameOptions.length,gameIssues,duplicateGames,
 events:index?.catalog?.find(c=>c.id==='events')?.total||0,collections:index?.catalog?.length||0,artReview:audit['artwork mapping review']||0,sharedAlpha:audit['shared artwork · alpha']||0,sharedStamp:audit['shared artwork · stamp']||0,
 duplicateKeys:audit['duplicate key']||0,unknownSpecies:audit['unknown species']||0,denominatorIssues:audit['denominator mismatch']||0,aliasConflicts:audit['alias eligibility conflict']||0};
}
export function renderReferenceReview(r){
 const row=(label,value)=>'<div class="release-review-row"><b>'+h(label)+'</b><span>'+h(value)+'</span></div>';
 const pairs=[['Indexed National Dex',fmt(r.species)+' / 1,025'],['Base species with reference stats & types',r.loaded?fmt(r.baseReady)+' / 1,025':'Loading bundled references…'],['Reference forms',fmt(r.forms)],['Move references',fmt(r.moves)],['Item references',fmt(r.items)],['Encounter data versions',fmt(r.encounterVersions)],['HOME origin / registration Dexes',fmt(r.homeDexes)],['Main-game / spin-off completion trackers',r.mainGames+' / '+r.sideGames],['Historical event checklist entries',fmt(r.events)],['Collection views',fmt(r.collections)]];
 const flags=r.duplicateKeys+r.unknownSpecies+r.denominatorIssues+r.aliasConflicts+r.duplicateGames+r.homeIssues.length+r.gameIssues.length;
 return '<section class="setting-card release-review"><h2>Reference coverage & quality</h2><p class="small-note">Built-in snapshot checks, not a live availability or legality service.</p>'+pairs.map(([label,v])=>row(label,v)).join('')+'<details><summary>Catalog audit notes</summary>'+row('Structural flags',r.loaded?fmt(flags):'Loading…')+row('Unmapped form artwork in audited collections',fmt(r.artReview))+row('Shared Alpha illustrations (size not depicted)',fmt(r.sharedAlpha))+row('Shared stamp illustrations (stamp not depicted)',fmt(r.sharedStamp))+(r.loaded&&r.missing.length?'<p>Base reference gaps: '+h(r.missing.slice(0,20).join(', '))+(r.missing.length>20?' …':'')+'</p>':'')+(r.homeIssues.length?'<p>HOME list flags: '+h(r.homeIssues.join(', '))+'</p>':'')+(r.gameIssues.length?'<p>Game pool flags: '+h(r.gameIssues.join(', '))+'</p>':'')+'<p class="small-note">Shared illustrations are intentional; the matching form or species is shown but Alpha size or the authenticity stamp is not illustrated. A mapped image is not proof that it will load offline or that the form is obtainable. No live image download or visual comparison is performed by this audit. Historical catalog entries may be incomplete; game progress is manually confirmed.</p><button type="button" class="outline-btn" data-go="completion">Open Completion Center</button></details></section>';
}
