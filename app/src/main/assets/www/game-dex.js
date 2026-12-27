import {REGIONAL_DEXES,DEX_GAME_INDEX} from './game-dex-index.js';
import {GAME_OPTIONS,getGameOption,smartOwnershipKey,smartTraitKey,alphaSupported} from './game-smart.js';
import {TRAINER_TRADES,GIFTS,SPECIAL_ENCOUNTERS} from './special-records.js';
import {curatedGameRecords} from './encounter-guide.js';
export const DEX_GAMES=GAME_OPTIONS.filter(g=>g.id.startsWith('game:'));
const key=g=>g?.id?.replace(/^game:/,'');
const norm=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'');
export const gameForRun=r=>r&&!r.sideGame?DEX_GAMES.find(g=>norm(g.label)===norm(r.game)):null;
export const indexFor=g=>DEX_GAME_INDEX[key(g)]||null;
export function dexSections(g){return (indexFor(g)?.dexes||[]).map(id=>({id:String(id),...REGIONAL_DEXES[id]}));}
export function regionalNumbers(g,id){return dexSections(g).flatMap(d=>d.rows.filter(r=>r[1]===id).map(r=>({label:d.label,number:r[0],id:d.id})));}
export function regionalRoster(g,section='all'){
 const list=dexSections(g).filter(d=>section==='all'||d.id===section);
 return [...new Set(list.flatMap(d=>d.rows.map(row=>row[1])))];
}
export const DEX_AVAILABILITY=[['regional','Regional Pokédex'],['documented','Documented encounters / gifts'],['indexed','Broader indexed roster'],['transfer','Documented trade / transfer']];
export function defaultAvailability(g){return dexSections(g).length?'regional':'indexed';}
export function gameDexRoster(g,availability,section,encounters,ency){
 if(!g)return null;
 const regional=regionalRoster(g,section);
 if(availability==='regional')return regional;
 const k=key(g),positive=new Set(),transfer=new Set();
 for(const [form,editions] of Object.entries(encounters?.forms||{})){
  const id=Number(ency?.forms?.[form]?.species||(+form<=1025?form:0));
  if(id&&editions[k]?.length)positive.add(id);
 }
 for(const r of curatedGameRecords(g)){
  if(r.kind==='Trade / transfer')transfer.add(r.id);
  else if(r.kind!=='Shiny restriction')positive.add(r.id);
 }
 for(const r of [...TRAINER_TRADES,...GIFTS,...SPECIAL_ENCOUNTERS]){
  if(String(r.game||'').split('/').some(x=>norm(x)===norm(g.label)||norm('Pokémon '+x)===norm(g.label)))positive.add(r.speciesId);
 }
 if(availability==='documented')return [...positive].sort((a,b)=>a-b);
 if(availability==='transfer')return [...transfer].sort((a,b)=>a-b);
 // Older registry pools are candidates, not legal in-game rosters. Do not include
 // generation-wide candidates for games with known considerably smaller rosters.
 let candidates=g.ids;
 if(k.startsWith('lets-go-')||k==='legends-arceus')candidates=regional;
 if(k==='brilliant-diamond'||k==='shining-pearl')candidates=g.ids.filter(id=>id<=493);
 return [...new Set([...regional,...candidates,...positive,...transfer])].sort((a,b)=>a-b);
}
export function scopedStatus(g,id,check,status,trait){
 const owned=check(smartOwnershipKey(g,id));
 if(['owned','complete'].includes(status)&&!owned||['missing','unowned'].includes(status)&&owned)return false;
 if(trait==='all')return true;
 if(trait==='shiny-owned'||trait==='shiny-missing')return check(smartTraitKey(g,id,'shiny'))===(trait==='shiny-owned');
 if(trait==='alpha-eligible')return alphaSupported(g,id);
 if(trait==='alpha-owned'||trait==='alpha-missing')return alphaSupported(g,id)&&check(smartTraitKey(g,id,'alpha'))===(trait==='alpha-owned');
 return true;
}
export function gameFlavorVersion(g){return indexFor(g)?.version||'';}
export function gameGroup(g){return indexFor(g)?.group||'';}
export function adjacentInRoster(ids,id,delta){const i=ids.indexOf(id);return i<0?null:ids[i+delta]??null;}
export function gameScopeNote(g,mode,loaded=true){
 if(mode==='regional')return 'Regional list includes all entries, even version exclusives available through trade.';
 if(mode==='documented')return loaded?'Documented encounters, gifts and NPC trades only; incomplete coverage, not every evolution or obtainable Pokémon.':'Encounter data is loading; results may be incomplete.';
 if(mode==='transfer')return 'Only explicitly documented external trade or transfer references. Not a comprehensive transfer-only list.';
 return 'Indexed species candidates, not proof of catchability or legal transfer. Regional Dex is the more precise view.';
}
// Positive evidence only: missing encounters never prove that a form is absent.
export function documentedGameForms(game,id,data,ency,discovery){
 const k=key(game);
 return Object.entries(data?.forms||{}).filter(([form,editions])=>Number(ency?.forms?.[form]?.species||(+form<=1025?form:0))===id&&editions[k]?.length).map(([form])=>({id:Number(form),label:discovery?.forms?.[form]?.name||'Form #'+form}));
}
export function explicitTransferReferences(game,id){return curatedGameRecords(game).filter(r=>r.id===id&&r.kind==='Trade / transfer');}
