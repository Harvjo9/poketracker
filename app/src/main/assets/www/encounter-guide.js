import {DEX_GAME_INDEX} from './game-dex-index.js';
// Read-only reference data; never touches ownership or sync records.
const norm=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'');
const source='https://www.serebii.net/pokedex-sv/';
const shinySource='https://www.serebii.net/games/shiny.shtml';
const curated=[];
function add(id,games,kind,place,detail,link){for(const game of games.split('|'))curated.push({id,game,kind,place,detail,link});}
add(133,'sword|shield','Wild','Route 4','', 'https://pokemondb.net/pokedex/eevee');
add(133,'the-crown-tundra-sword|the-crown-tundra-shield','Wild','Giant’s Bed; Ballimere Lake','Crown Tundra DLC','https://pokemondb.net/pokedex/eevee');
add(133,'legends-arceus','Wild','Horseshoe Plains; space-time distortions','', 'https://pokemondb.net/pokedex/eevee');
add(133,'scarlet|violet','Wild','South Province (Area Two); West Province (Area Three)','',source+'eevee/');
add(133,'ruby|sapphire|emerald|black|white','Trade / transfer','From a compatible game','No local wild encounter in this version. Breeding may be possible after obtaining a parent.','https://pokemondb.net/pokedex/eevee');
add(25,'scarlet|violet','Wild','East Province (Area One); South Province (Areas Two and Four); West Province (Area Three)','',source+'pikachu/');
add(25,'the-teal-mask-scarlet|the-teal-mask-violet','Wild','Apple Hills; Kitakami Road; Kitakami Wilds; Oni Mountain; Paradise Barrens; Timeless Woods; Wistful Fields','Teal Mask DLC',source+'pikachu/');
add(4,'scarlet|violet','Trade / transfer','Pokémon HOME or trade with DLC players','Base-game acquisition; DLC encounters listed separately.',source+'charmander/');
for(const [biome,ids] of [['Canyon',[7,252,387,498,650,725]],['Coastal',[1,152,258,656,728,810]],['Polar',[155,255,390,393,501,813]],['Savanna',[4,158,495,653,722,816]]])for(const id of ids)add(id,'the-indigo-disk-scarlet|the-indigo-disk-violet','Wild',biome+' Biome','Indigo Disk DLC · spend 3,000 BP on this biome’s upgrade.','https://www.serebii.net/scarletviolet/terariumstarters.shtml');
add(133,'legends-za','Wild','Wild Zone 19; Bleu, Jaune, Magenta, Rouge and Vert districts','',source+'eevee/');
add(133,'mega-dimension','Wild','Hyperspace Lumiose','Normal 2- or 5-star zones; Fire, Water, Grass, Electric, Psychic, Ice, Dark or Fairy 4-star zones.',source+'eevee/');
add(25,'legends-za','Wild','Wild Zones 3 and 6; Vert District','',source+'pikachu/');
add(25,'mega-dimension','Wild','Hyperspace Lumiose','Electric 2- or 4-star zones.',source+'pikachu/');
add(4,'legends-za','Wild','Wild Zone 20','',source+'charmander/');
add(4,'mega-dimension','Wild','Hyperspace Lumiose','Fire-type 2-, 3- and 5-star hyperspace zones.',source+'charmander/');
add(1007,'scarlet','Static encounter','Area Zero','Catchable specimen; shiny locked.',source+'koraidon/');
add(1007,'violet','Trade / transfer','Trade from Scarlet','No native catch in Violet.',source+'koraidon/');
add(1008,'violet','Static encounter','Area Zero','Catchable specimen; shiny locked.',source+'miraidon/');
add(1008,'scarlet','Trade / transfer','Trade from Violet','No native catch in Scarlet.',source+'miraidon/');
for(const id of [906,909,912])add(id,'scarlet|violet','Shiny restriction','Cabo Poco','Starter gift is shiny locked; this does not apply to bred offspring.',shinySource);
for(const id of [1007,1008])add(id,id===1007?'scarlet':'violet','Shiny restriction','Area Zero','Story and wild encounters are shiny locked; distribution availability is separate.',shinySource);
const gameMatch=(label,game)=>String(label||'').split('/').some(x=>norm(x)===norm(game.label)||norm('Pokémon '+x)===norm(game.label));
const keyFor=g=>g.id.replace(/^game:/,'');
export const curatedGameRecords=g=>curated.filter(r=>r.game===keyFor(g));
export function guideGames(options){return options.filter(g=>g.id.startsWith('game:'));}
export function matchingRecords(groups,game){const seen=new Set(),result=[];for(const group of groups){const kind={'trainer':'NPC trade','gifts':'Gift','special-encounters':'Special encounter'}[group.c.id];if(!kind)continue;for(const r of group.entries){if(!gameMatch(r.game,game))continue;const k=norm(kind+'|'+r.location+'|'+r.requested+'|'+r.requirement+'|'+r.name);if(seen.has(k))continue;seen.add(k);result.push({kind,place:r.location||r.name,detail:[r.requested?'Trade: '+r.requested:'',r.trainer?'From '+r.trainer:'',r.requirement,r.level?'Lv. '+r.level:''].filter(Boolean).join(' · '),link:r.sourceUrl});}}return result;}
export function referenceRows(data,formId,game){return data?.forms?.[formId]?.[keyFor(game)]||[];}
export function selectGuideGame(data,formId,sid,games,chosen,groups){return games.find(g=>g.id===chosen)||[...games].reverse().find(g=>referenceRows(data,formId,g).length||curated.some(r=>r.id===sid&&r.game===keyFor(g))||matchingRecords(groups,g).length)||games.find(g=>g.ids.includes(sid))||games[0];}
export function renderEncounterGuide({data,formId,sid,name,games,chosen,groups,ency,parentName,escape:e}){
 const game=selectGuideGame(data,formId,sid,games,chosen,groups);if(!game)return '';
 const rows=referenceRows(data,formId,game), speciesRecords=matchingRecords(groups,game),manual=curated.filter(r=>r.id===sid&&r.game===keyFor(game));
 const isDefault=Number(formId)===Number(ency?.species?.[sid]?.default);
 const evolution=ency?.species?.[sid]?.evolution||[];const specific=evolution.filter(r=>r.game===DEX_GAME_INDEX[keyFor(game)]?.group);
 const refUrl='https://www.serebii.net/pokedex-sv/';
 const entry=(title,detail,link)=>`<div class="encounter-row"><b>${e(title)}</b>${detail?`<small>${e(detail)}</small>`:''}${link&&/^https:\/\//.test(link)?`<a href="${e(link)}" rel="noopener noreferrer">Reference</a>`:''}</div>`;
 const byArea=new Map();
 for(const [location,method,lo,hi,chance,cond] of rows){if(!byArea.has(location))byArea.set(location,[]);byArea.get(location).push([method,lo,hi,chance,cond]);}
 const wild=[...byArea].map(([location,items])=>`<div class="encounter-row"><b>${e(location)}</b>${items.map(([method,lo,hi,chance,cond])=>`<small>${e(method)}${lo>0?' · Lv. '+lo+(lo!==hi?'–'+hi:''):''}${chance!=null?' · '+chance+'% documented slots':''}${cond.length?' · '+e(cond.join('; ')):''}</small>`).join('')}</div>`).join('');
 return `<div class="encounter-guide"><label class="viewer-select">Game / expansion<select data-encounter-game>${games.map(g=>`<option value="${e(g.id)}" ${g.id===game.id?'selected':''}>${e(g.label)}</option>`).join('')}</select></label><p class="small-note">${formId?'Exact indexed form encounters.':'No exact form identifier; only species-level references can be shown.'} ${!isDefault?'Gifts and supplemental records below may refer to the standard form.':''}</p>
 ${rows.length?`<details open class="encounter-group"><summary>Documented encounters (${byArea.size} areas)</summary>${wild}<p class="small-note">Percentages are documented encounter slot chances under listed conditions, not catch odds. Rates and conditions may be incomplete. <a href="https://pokeapi.co/docs/v2#pokemon-section">PokéAPI reference</a></p></details>`:''}
 ${manual.length||speciesRecords.length?`<details open class="encounter-group"><summary>Other acquisition references</summary>${[...manual,...speciesRecords].map(r=>entry(r.kind+' · '+r.place,r.detail,r.link)).join('')}</details>`:''}
 ${!rows.length&&!manual.length&&!speciesRecords.length?`<p class="small-note">No documented encounter or gift record for this selection. ${data?.coverage?.[keyFor(game)]?'This version has some encounter data, but this species/form is not listed.':'Detailed encounter coverage is missing for this version.'} This does not establish that the Pokémon is unavailable or transfer-only.</p>`:''}
 ${parentName&&evolution.length?`<details class="encounter-group"><summary>Evolution from ${e(parentName)}</summary>${(specific.length?specific:evolution).map(r=>entry(r.conditions?.join(' · ')||r.method,'Recorded in '+String(r.game||'unspecified').replaceAll('-',' '))).join('')}<p class="small-note">${specific.length?'Methods documented in this version group.':'Historical evolution methods; exact edition requirements are unverified.'} Verify parent and method availability in the selected game.</p></details>`:''}
 <p class="small-note">Shiny status is shown only where documented for a particular encounter. No entry means unknown. <a href="${shinySource}">Shiny restrictions guide</a></p><p class="small-note"><a href="${refUrl}" rel="noopener noreferrer">More recent game locations and maps (Serebii)</a></p></div>`;
}
