// Compact device presentation, separate from collection ownership and display preferences.
const priority=['stats','evolution','moves','collections','abilities','games','biology','records','forms'];
const labels={stats:'Stats',evolution:'Evolutions',moves:'Moves',collections:'Collections'};
export const panelKey=id=>'device-panel:'+id;
export const panelOpen=(groups,id)=>Boolean(groups?.has(panelKey(id)));
export function orderedDevicePages(pages){return [...pages].sort((a,b)=>priority.indexOf(a.id)-priority.indexOf(b.id));}
export function deviceAccordion(pages,content,groups,sectionNames,escape){
 return orderedDevicePages(pages).map(page=>{
  const open=panelOpen(groups,page.id);
  const sections=page.sections.filter(id=>content[id]&&content[id].trim());
  return `<section class="device-accordion"><button type="button" class="device-accordion-head" data-entry-accordion="${escape(page.id)}" aria-expanded="${open}"><span class="device-section-icon" aria-hidden="true">${escape(page.icon)}</span><b>${escape(labels[page.id]||page.title)}</b><span class="device-chevron" aria-hidden="true">${open?'▴':'▾'}</span></button>${open?`<div class="device-accordion-content">${sections.map(id=>`<section data-dex-section="${escape(id)}" class="device-inner-section">${sections.length>1?`<h4>${escape(sectionNames[id]||id)}</h4>`:''}${content[id]}</section>`).join('')||'<p class="small-note">Reference unavailable.</p>'}</div>`:''}</section>`;
 }).join('');
}
// Keep the reference order within standard and hidden ability groups.
export function abilityChoices(ref,descriptions){
 return (ref?.abilities||[]).map(([name,hidden])=>{
  const texts=descriptions?.[name]||{},latest=Object.keys(texts).sort((a,b)=>Number(b)-Number(a))[0];
  return {name,hidden:Boolean(hidden),description:latest?texts[latest]:null};
 }).sort((a,b)=>Number(a.hidden)-Number(b.hidden));
}
export function firstAbility(ref,descriptions,selectedName){
 const choices=abilityChoices(ref,descriptions);
 return choices.find(a=>a.name===selectedName)||choices[0]||null;
}
