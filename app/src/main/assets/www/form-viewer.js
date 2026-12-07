import {historicalArtSources,SHARED_STAMP_ART} from './linked-forms.js';
import {EXACT_FORM_IMAGES,entryArtSources} from './entry-art.js';
import {HOME_ART_FILES} from './form-art-index.js';
import {FORM_REFERENCE,GENDER_DIFFERENCES} from './form-reference.js';
import {referenceFor} from './pokemon-reference.js';
// Wild Zone 20 starter families and repeatable guaranteed wild Alpha encounters in zones 1–15.
// https://www.serebii.net/legendsz-a/alphapokemon.shtml
// https://bulbapedia.bulbagarden.net/wiki/List_of_in-game_event_Pok%C3%A9mon_in_Pok%C3%A9mon_Legends%3A_Z-A
// https://www.serebii.net/legendsz-a/shinypokemon.shtml
import {ZA_SHINY_ALPHA_IDS,shinyEligibility} from './collection-eligibility.js';
export const ZA_VERIFIED_SHINY_ALPHA=ZA_SHINY_ALPHA_IDS;
export const zaShinyAlphaKey=id=>'game-trait:game:legends-za:'+id+':shiny-alpha';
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
   if(c.id==='variants'&&item.sourceCollection==='regional')continue;
   const id=c.id+'|'+item.id;
   let file=item.artId?item.artId+'.png':EXACT_FORM_IMAGES[id]||null;
   if(c.id==='variants'&&SHARED_STAMP_ART.has(String(item.id)))file=mon.id+'.png';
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
export function viewerImage(form,shiny,style='home'){
 if(form.item?.id?.startsWith('historical-')){const sources=shiny?[]:historicalArtSources(form.item.id,style);return {url:sources[0]||null,sources,label:sources.length?'Game-exclusive appearance (not a transferable HOME form)':'Exact shiny artwork unavailable'};}
 let file=form.file;
 if(form.collection==='alpha'&&form.item?.name.includes('Hisuian')&&file===form.speciesId+'.png')file=null;
 const path=file?(shiny?'shiny/':'')+file:null;
 const exact=path&&HOME_ART_FILES.has(path);
 const numeric=Boolean(file&&/^(female\/)?\d+\.png$/.test(file));
 const female=Boolean(file?.startsWith('female/'));
 const classic=numeric?'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/'+path:null;
 const official=numeric&&!female?OFFICIAL+path:null;
 const home=exact?HOME+path:null;
 // Every fallback retains the selected form and shiny/gender identity. Cosmetic
 // suffixes only have HOME paths. Missing female artwork must not show male.
 const choices=style==='classic'?[classic,home,official]:style==='artwork'?[official,home,classic]:[home,official,classic];
 if(style==='home'&&form.id==='base'&&!shiny)choices.push(official);
 const sources=[...new Set(choices.filter(Boolean))];
 return {url:sources[0]||null,sources,label:sources.length?(['alpha','za-alpha'].includes(form.collection)?'Species/form artwork — Alpha size is not illustrated.':(form.collection==='variants'&&SHARED_STAMP_ART.has(String(form.item?.id))?'Shared illustration — stamp not depicted':'Form artwork (exact identity)')):'Exact '+(shiny?'shiny ':'')+'artwork unavailable'};
}
export function viewerTracking(form,shiny,shinyTargets){
 if(form.collection==='main'){
  if(shiny)return shinyEligibility(form.speciesId).required?[{key:'coll:shiny:'+form.speciesId,label:'National Shiny Dex (species-level)'}]:[];
  const all=slots(form.speciesId);
  return (form.id==='female'?all.filter(s=>s.startsWith('Female')):all).map(s=>({key:'main:'+form.speciesId+':'+s,label:s}));
 }
 if(form.collection==='za-alpha')return shiny?(ZA_VERIFIED_SHINY_ALPHA.has(form.speciesId)?[{key:zaShinyAlphaKey(form.speciesId),label:'Shiny Alpha · Legends: Z-A (species-level)'}]:[]):[{key:form.key,label:'Z-A Alpha registration (species-level)'}];
 if(shiny){const target=shinyTargets.get(form.id);return target&&target.required!==false?[{key:'coll:shiny-forms:'+target.id,label:target.name}]:[];}
 return [{key:'coll:'+form.collection+':'+form.item.id,label:form.collection==='mega'?'Mega registration (not a stored Mega Pokémon)':form.item.name}];
}

// UI dimensions are independent. Keep legacy identifiers and tracking keys.
export function viewerDimensions(forms){
 const explicitFemale=forms.find(f=>f.collection==='variants'&&String(f.item?.id).endsWith(':female'));
 const female=forms.find(f=>f.id==='female')||(explicitFemale?{...explicitFemale,id:'female',name:forms[0].name+' · Female',collection:'main'}:null);
 return {regular:forms.filter(f=>!['alpha','za-alpha'].includes(f.collection)&&f.id!=='female'),alpha:forms.filter(f=>['alpha','za-alpha'].includes(f.collection)),female};
}
export function viewerGenderOptions(form){return form.collection==='main'&&slots(form.speciesId).includes('Male')?['male','female']:[];}
export function resolveViewer(forms,formId,alphaId,gender){
 const dims=viewerDimensions(forms);
 const regular=selectForm(dims.regular,formId);
 const alpha=viewerAlphaOptions(forms,regular.id).find(f=>f.id===alphaId);
 // Do not assume every variant has an Alpha equivalent; use the explicitly catalogued Alpha form.
 if(alpha)return alpha;
 if(regular.id==='base'&&gender==='female'&&dims.female)return dims.female;
 return regular;
}
export function viewerGenderTracking(form,shiny,targets,gender){
 const rows=viewerTracking(form,shiny,targets);
 if(!shiny&&form.collection==='main'&&slots(form.speciesId).includes('Male'))return rows.filter(row=>row.key.endsWith(gender==='female'?':Female':':Male'));
 return rows;
}

export function viewerAlphaOptions(forms,formId){
 const dims=viewerDimensions(forms),regular=selectForm(dims.regular,formId);
 return dims.alpha.filter(f=>f.file&&regular.file&&f.file===regular.file);
}
export function viewerRegularFor(forms,selected){
 const dims=viewerDimensions(forms);
 if(selected.id==='female')return 'base';
 if(['alpha','za-alpha'].includes(selected.collection))return dims.regular.find(f=>f.file===selected.file)?.id||'base';
 return selected.id;
}
