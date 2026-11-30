import {EXACT_FORM_IMAGES,entryArtSources} from './entry-art.js';
import {HOME_ART_FILES} from './form-art-index.js';
import {FORM_REFERENCE,GENDER_DIFFERENCES} from './form-reference.js';
import {referenceFor} from './pokemon-reference.js';
import {slots} from './data.js';
const HOME='https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/home/';
const OFFICIAL='https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/';
const GROUPS=['regional','variants','vivillon','alcremie','unown','furfrou','mega','gmax','alpha'];
const DEDICATED=new Set([201,666,676,869]);
const COSMETIC=new Set([201,412,422,423,585,586,666,669,670,671,676,869]);
export function viewerForms(mon,groups,zaKey=null){
 const forms=[{id:'base',name:mon.name,collection:'main',speciesId:mon.id,file:mon.id+'.png'}];
 if(GENDER_DIFFERENCES.has(mon.id)&&slots(mon.id).includes('Female')&&!groups.some(({c,entries})=>c.id==='variants'&&entries.some(x=>String(x.id).endsWith(':female'))))forms.push({id:'female',name:mon.name+' · Female',collection:'main',speciesId:mon.id,file:'female/'+mon.id+'.png'});
 for(const {c,entries} of groups){
  if(!GROUPS.includes(c.id)||c.id==='variants'&&DEDICATED.has(mon.id))continue;
  for(const item of entries){
   const id=c.id+'|'+item.id;
   let file=EXACT_FORM_IMAGES[id]||null;
   if(c.id==='alpha')file=EXACT_FORM_IMAGES['regional|'+String(item.id).replace(/^alpha-/,'')]||(mon.id===550?'10247.png':mon.id+'.png');
   if(!file&&['vivillon','alcremie','unown','furfrou'].includes(c.id)){
    const first=entryArtSources(c.id,item)[0];if(first?.startsWith(HOME))file=first.slice(HOME.length);
   }
   forms.push({id,name:item.name,collection:c.id,item,speciesId:mon.id,file});
  }
 }
 if(zaKey)forms.push({id:'za-alpha',name:'Legends: Z-A Alpha '+mon.name,collection:'za-alpha',key:zaKey,speciesId:mon.id,file:mon.id+'.png'});
 return forms;
}
export function selectForm(forms,id){return forms.find(f=>f.id===id)||forms[0];}
export function cycleForm(forms,id,step){const i=Math.max(0,forms.findIndex(f=>f.id===id));return forms[(i+step+forms.length)%forms.length];}
export function viewerReference(form){
 const n=Number(form.file?.match(/^(\d+)\.png$/)?.[1]);
 if(n>1025){const ref=FORM_REFERENCE.get(n);return ref?.speciesId===form.speciesId?ref:null;}
 if(form.collection==='main'||['alpha','za-alpha','gmax'].includes(form.collection)||COSMETIC.has(form.speciesId)&&['variants','vivillon','alcremie','unown','furfrou'].includes(form.collection))return referenceFor(form.speciesId);
 return null;
}
export function viewerImage(form,shiny){
 let file=form.file;
 if(form.collection==='alpha'&&form.item?.name.includes('Hisuian')&&file===form.speciesId+'.png')file=null;
 const path=file?(shiny?'shiny/':'')+file:null;
 if(path&&HOME_ART_FILES.has(path))return {url:HOME+path,label:['alpha','za-alpha'].includes(form.collection)?'Species/form artwork — Alpha size is not illustrated.':'Form artwork'};
 if(form.id==='base'&&!shiny)return {url:OFFICIAL+form.speciesId+'.png',label:'Default species artwork'};
 return {url:null,label:'Exact '+(shiny?'shiny ':'')+'artwork unavailable'};
}
export function viewerTracking(form,shiny,shinyTargets){
 if(form.collection==='main'){
  if(shiny)return [{key:'coll:shiny:'+form.speciesId,label:'National Shiny Dex (species-level)'}];
  const all=slots(form.speciesId);
  return (form.id==='female'?all.filter(s=>s.startsWith('Female')):all).map(s=>({key:'main:'+form.speciesId+':'+s,label:s}));
 }
 if(form.collection==='za-alpha')return shiny?[]:[{key:form.key,label:'Z-A Alpha registration (species-level)'}];
 if(shiny){const target=shinyTargets.get(form.id);return target?[{key:'coll:shiny-forms:'+target.id,label:target.name}]:[];}
 return [{key:'coll:'+form.collection+':'+form.item.id,label:form.collection==='mega'?'Mega registration (not a stored Mega Pokémon)':form.item.name}];
}
