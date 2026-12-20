import {DONUT_EFFECTS,donutStats} from './donut-guide.js';
export const EFFECTS=[['shiny','Shiny hunting'],['alpha','Alpha hunting'],['encounter','Encounter hunting'],['catch','Catching'],['title','Marks / titles'],['egg','Eggs / breeding'],['large','Larger Pokémon'],['small','Smaller Pokémon'],['exp','Experience'],['items','Items / drops'],['raid','Raids'],['combat','Combat boosts'],['move','Move power'],['attack','Attack boosts'],['speed','Speed'],['bighaul','Big Haul'],['mega','Mega Evolution'],['defense','Defense boosts'],['resistance','Resistance'],['healing','Healing / friendship'],['contest','Contest stats'],['athletic','Pokéathlon'],['lure','Attract Pokémon / lure'],['sleep','Snorlax strength'],['special','Legendary / mythical encounters']];
const sandwichPowers={'sparkling':'shiny','encounter':'encounter','catching':'catch','title':'title','egg':'egg','humungo':'large','teensy':'small','exp. point':'exp','item drop':'items','raid':'raid'};

export const effectLabel=k=>EFFECTS.find(([id])=>id===k)?.[1]||k;
export function recipeEffects(r){
 if(r.group==='sandwich')return [...new Set(String(r.powers).split(';').map(p=>sandwichPowers[p.trim().split(/ Power(?:s)?:?/i)[0].toLowerCase()]).filter(Boolean))];
 if(r.group==='donut')return r.flavor?[...new Set(donutStats(r.ingredients).dominant.flatMap(f=>DONUT_EFFECTS[f]||[]))]:['special'];
 return ({curry:['healing','exp'],poffin:['contest'],block:['contest'],juice:['athletic'],quest:r.num===18?['lure','special']:['lure'],sleep:['sleep'],cake:['lure']})[r.group]||[];
}
export const possibleEffect=r=>r.group==='donut'&&!!r.flavor;
