export const EFFECTS=[['shiny','Shiny hunting'],['alpha','Alpha hunting'],['encounter','Encounter hunting'],['catch','Catching'],['title','Marks / titles'],['egg','Eggs / breeding'],['large','Larger Pokémon'],['small','Smaller Pokémon'],['exp','Experience'],['items','Items / drops'],['raid','Raids'],['combat','Combat boosts'],['healing','Healing / friendship'],['contest','Contest stats'],['athletic','Pokéathlon'],['lure','Attract Pokémon / lure'],['sleep','Snorlax strength'],['special','Legendary / mythical encounters']];
const sandwichPowers={'sparkling':'shiny','encounter':'encounter','catching':'catch','title':'title','egg':'egg','humungo':'large','teensy':'small','exp. point':'exp','item drop':'items','raid':'raid'};
const flavors={Sweet:['shiny','alpha','large','small'],Spicy:['combat'],Sour:['items','combat'],Bitter:['combat'],Fresh:['encounter','catch']};
export const effectLabel=k=>EFFECTS.find(([id])=>id===k)?.[1]||k;
export function recipeEffects(r){
 if(r.group==='sandwich')return [...new Set(String(r.powers).split(';').map(p=>sandwichPowers[p.trim().split(/ Power(?:s)?:?/i)[0].toLowerCase()]).filter(Boolean))];
 if(r.group==='donut')return r.flavor==='Mix'?[...new Set(Object.values(flavors).flat())]:r.flavor?flavors[r.flavor]||[]:['special'];
 return ({curry:['healing','exp'],poffin:['contest'],block:['contest'],juice:['athletic'],quest:r.num===18?['lure','special']:['lure'],sleep:['sleep'],cake:['lure']})[r.group]||[];
}
export const possibleEffect=r=>r.group==='donut'&&!!r.flavor;
