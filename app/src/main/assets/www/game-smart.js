import {GAME_POOL_DATA} from './game-pools.js';
import {HOME_DEX_DEFINITIONS} from './home-game-dex.js';
import {referenceFor,TYPE_NAMES} from './pokemon-reference.js';
import {ALPHA_TARGETS} from './forms-catalog.js';
const knownAlpha=new Set(ALPHA_TARGETS.map(x=>x.speciesId));
// Species-level Z-A eligibility: native roster minus unobtainable Alpha species.
// https://www.serebii.net/legendsz-a/unobtainablealpha.shtml
// https://www.serebii.net/legendsz-a/transferonly.shtml
// Does not imply every form, gender or shiny combination is obtainable.
const zaAlphaExcluded=new Set([150,380,381,382,383,384,485,491,638,639,640,647,648,649,716,717,718,719,720,721,801,802,807,808,809]);
const zaAlphaGames=new Set(['game:legends-za','game:mega-dimension','home:lumiose','home:hyperspace']);
export const alphaSupported=(game,id)=>Boolean(game?.ids.includes(id)&&(['game:legends-arceus','home:hisui'].includes(game.id)?knownAlpha.has(id):zaAlphaGames.has(game.id)&&!zaAlphaExcluded.has(id)));

// GAME-OWNED keys are always scoped to a game or a specific HOME regional dex.
// National Living Dex or another game's registration never implies ownership here.
export const SMART_TRAITS=Object.freeze([
 {id:'shiny',label:'Shiny',icon:'✨'},
 {id:'alpha',label:'Alpha',icon:'🔴'},
 {id:'mega',label:'Mega',icon:'Ⓜ️'},
 {id:'gmax',label:'Gigantamax',icon:'⚡'}
]);

const titleCase=(text)=>String(text).replace(/\b\w/g,c=>c.toUpperCase());
export const HOME_GAME_OPTIONS=HOME_DEX_DEFINITIONS.filter(def=>def.kind==='species').map(def=>{
 const ids=def.rows.map(([number,id])=>id);
 return {
   id:'home:'+def.id,
   label:'HOME · '+({ 'kanto-lg':"Let's Go — Kanto",'kanto-gba':'FireRed/LeafGreen — Kanto',
     'galar':'Galar','isle-armor':'Isle of Armor','crown-tundra':'Crown Tundra',
     'sinnoh':'BDSP — Sinnoh','hisui':'Legends: Arceus — Hisui',
     'paldea':'Scarlet/Violet — Paldea','kitakami':'Scarlet/Violet — Kitakami',
     'blueberry':'Scarlet/Violet — Blueberry','lumiose':'Legends: Z-A — Lumiose',
     'hyperspace':'Legends: Z-A — Hyperspace'}[def.id]||titleCase(def.title)),
   kind:'home', generation:0, groupId:def.groupId, regionId:def.id,
   mode:'home',info:'Official Pokémon HOME origin Pokédex checklist. Only the matching game-origin checkmarks count.',
   ids
 };
});

export const GAME_OPTIONS=[
 ...HOME_GAME_OPTIONS,
 ...GAME_POOL_DATA.map(item=>({
  ...item,id:'game:'+item.id,
  label:item.label,
  kind:item.kind==='side'?'side':'main',
  ids:item.ids.filter(id=>Number.isInteger(id)&&id>=1&&id<=1025),
  info:item.info
 }))
];
const gameById=new Map(GAME_OPTIONS.map(game=>[game.id,game]));
export const getGameOption=id=>gameById.get(id)||null;
export const defaultGame='home:paldea';

export const smartOwnershipKey=(game,speciesId)=>{
 if(!game||!Number.isInteger(speciesId)||speciesId<1||speciesId>1025)throw new Error('Invalid game or Pokémon');
 return game.kind==='home'?
  `coll:game:${game.groupId}:${game.regionId}:${speciesId}`:
  `game-owned:${game.id.slice(5)}:${speciesId}`;
};
export const smartTraitKey=(game,speciesId,trait)=>{
 if(!game||!SMART_TRAITS.some(t=>t.id===trait))throw new Error('Invalid game or trait');
 return `game-trait:${game.id}:${speciesId}:${trait}`;
};
export const speciesInGame=(game,speciesId)=>Boolean(game?.ids.includes(speciesId));
export function filteredGameSpecies(game,check,filters={},nameLookup=null){
 if(!game)return [];
 const desired=filters.status||'all',trait=filters.trait||'all',text=String(filters.query||'').toLowerCase().trim();
 return game.ids.filter(id=>{
  const owned=check(smartOwnershipKey(game,id));
  if(desired==='owned'&&!owned||desired==='missing'&&owned)return false;
  if(trait==='alpha'&&!alphaSupported(game,id))return false;
  if(trait!=='all'&&!check(smartTraitKey(game,id,trait)))return false;
  if(text){
   const name=String(nameLookup?.(id)||'').toLowerCase();
   if(!name.includes(text)&&!(/^#?\d+$/.test(text)&&id===Number(text.replace('#',''))))return false;
  }
  return true;
 });
}
export function randomPool(game,check,filters={}){
 return filteredGameSpecies(game,check,filters).filter(id=>{
 const ref=referenceFor(id);
 if(filters.excludeLegendary&&(!ref||ref.legendary)||filters.excludeMythical&&(!ref||ref.mythical)||filters.excludeStarters&&(!ref||ref.starter)||filters.finalOnly&&(!ref||!ref.final))return false;
 if(filters.mode==='monotype'&&(!TYPE_NAMES.includes(filters.type)||!ref?.types.includes(filters.type)))return false;
 return true;
 });
}
export function makeRandomTeam({game,check,status='all',trait='all',locked=[],random=Math.random,allowDuplicates=false,size=6,...rules}){
 const pool=randomPool(game,check,{status,trait,...rules});
 // Never include a locked Pokémon that is not present in this game's candidate pool.
 const kept=new Set();
 const result=Array.from({length:Math.max(1,Math.min(6,Number.isInteger(size)?size:6))},(_,i)=>{
  const sid=Number(locked?.[i])||null;
  if(!sid||!pool.includes(sid)||(!allowDuplicates&&kept.has(sid)))return null;kept.add(sid);return sid;
 });
 const used=new Set(result.filter(Boolean));
 const candidates=pool.filter(id=>allowDuplicates||!used.has(id));
 for(let i=0;i<result.length;i++){
  if(result[i])continue;
  if(!candidates.length)break;
  let choices=candidates;
  if(rules.mode==='balanced'){
   const counts=new Map();for(const sid of result.filter(Boolean))for(const t of referenceFor(sid)?.types||[])counts.set(t,(counts.get(t)||0)+1);
   const score=id=>(referenceFor(id)?.types||[]).reduce((n,t)=>n+(counts.get(t)||0),0);
   const best=Math.min(...candidates.map(score));choices=candidates.filter(id=>score(id)===best);
  }
  const j=Math.max(0,Math.min(choices.length-1,Math.floor(random()*choices.length)));
  const chosen=choices[j];result[i]=chosen;
  if(!allowDuplicates)candidates.splice(candidates.indexOf(chosen),1);
 }
 return result;
}
export const gamePoolNote=game=>{
 if(!game)return '';
 if(game.kind==='home')return 'HOME origin registration: only this exact game Dex is checked. Other HOME games and your National Living Dex never count as owned here.';
 if(game.mode==='champions')return 'Champions roster snapshot: verify current in-game ranked regulation and individual forms. Battle eligibility changes over time.';
 if(game.mode==='connected-era')return 'Colosseum/XD linked-battle species pool, NOT a list of story-obtainable Shadow Pokémon. Story restrictions require separate verification.';
 if(game.mode==='indexed')return 'Version-indexed species pool. A Pokémon appearing here does not guarantee it can be caught locally, transferred in, or used under every battle rule.';
 return game.info||'Species candidates; verify special rules for this game.';
};
