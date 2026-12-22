import {AUDIT_TRADES,AUDIT_GIFTS,AUDIT_ENCOUNTERS} from './catalog-audit.js';
import {ADDITIONAL_VARIANTS} from './linked-forms.js';
import {shinyEligibility,mergeCatalog,genderAudit,ZA_SHINY_ALPHA_IDS,ZA_EXCLUDED,ZA_ALPHA_SOURCE,PLA_ALPHA_SOURCE} from './collection-eligibility.js';
import {EXTRA_TRADES,EXTRA_MARKS,EXTRA_BALLS,EXTRA_RIBBONS,EXTRA_REWARDS,EXTRA_GIFTS,EXTRA_EVENTS,EXTRA_WORLDS,EXTRA_ENCOUNTERS} from './collection-expansion.js';
import {getGameOption,alphaSupported} from './game-smart.js';
import {REGIONAL_FORMS,FORM_VARIANTS,GMAX_FORMS,MEGA_REGISTRATIONS,ALPHA_TARGETS,FORM_CATALOG_COUNTS} from './forms-catalog.js';
import {TRAINER_TRADES,GIFTS,HOME_REWARDS,SPECIAL_ENCOUNTERS} from './special-records.js';
import {EVENT_DISTRIBUTIONS,WORLDS_DISTRIBUTIONS} from './distributions.js';
import {buildShinyFormEntries,SHINY_FORMS_CATALOG_NOTE} from './shiny-forms.js';
import {TERA_TYPE_ENTRIES,TERA_NOTE} from './terastal.js';
// Catalog snapshot: PokéAPI species IDs 1–1025, November 2026.
// Collection items marked 'starter' are illustrative starter requirements, NOT complete or verified HOME catalogs.
const noGender = new Set('81,82,100,101,120,121,132,137,144,145,146,150,151,201,233,243,244,245,249,250,251,292,337,338,343,344,374,375,376,377,378,379,382,383,384,385,386,436,437,462,474,479,480,481,482,483,484,486,487,489,490,491,492,493,494,599,600,601,615,622,623,638,639,640,643,644,646,647,648,649,703,716,717,718,719,720,721,772,773,774,781,785,786,787,788,789,790,791,792,793,794,795,796,797,798,799,800,801,802,803,804,805,806,807,808,809,854,855,870,880,881,882,883,888,889,890,893,894,895,896,897,898,924,925,984,985,986,987,988,989,990,991,992,993,994,995,999,1000,1001,1002,1003,1004,1005,1006,1007,1008,1009,1010,1012,1013,1020,1021,1022,1023,1025'.split(',').map(Number));
const maleOnly = new Set('32,33,34,106,107,128,236,237,313,381,414,475,538,539,627,628,641,642,645,859,860,861,916,1014,1015,1016'.split(',').map(Number));
const femaleOnly = new Set('29,30,31,113,115,124,238,241,242,314,380,413,416,440,478,488,548,549,629,630,669,670,671,758,761,762,763,856,857,858,868,869,905,957,958,959,1017'.split(',').map(Number));
const GENS = [151,251,386,493,649,721,809,905,1025];
export const MAX_DEX = 1025;
export const GEN_NAMES = ['Kanto','Johto','Hoenn','Sinnoh','Unova','Kalos','Alola','Galar / Hisui','Paldea'];
export function generation(id){return GENS.findIndex(n=>id<=n)+1;}
export function legacySlots(id){return noGender.has(id)?['First','Second']:maleOnly.has(id)?['Male 1','Male 2']:femaleOnly.has(id)?['Female 1','Female 2']:['Male','Female'];}
let genderReference=null;
export function installGenderReference(reference){genderReference=reference||null;}
export function slotReview(id){return genderAudit(legacySlots(id),genderReference?.[id]?.gender);}
export function slots(id){return slotReview(id).current;}
export function prettyName(slug){return slug.replace(/-/g,' ').replace(/\b\w/g,c=>c.toUpperCase()).replace(/\bMr Mime\b/,'Mr. Mime').replace(/\bMime Jr\b/,'Mime Jr.').replace(/\bFarfetchd\b/,"Farfetch’d").replace(/\bSirfetchd\b/,"Sirfetch’d").replace(/\bFlabebe\b/,'Flabébé').replace(/\bNidoran F\b/,'Nidoran ♀').replace(/\bNidoran M\b/,'Nidoran ♂').replace(/\bHo Oh\b/,'Ho-Oh').replace(/\bPorygon Z\b/,'Porygon-Z');}
export function sprite(id){return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;}
export async function loadSpecies(){const response=await fetch('./assets/names.txt');if(!response.ok)throw new Error('Could not load bundled Pokédex.');const names=(await response.text()).trim().split(/[|\n]/).filter(Boolean);if(names.length!==MAX_DEX)throw new Error(`Pokédex file mismatch: ${names.length}`);return names.map((slug,index)=>({id:index+1,slug,name:prettyName(slug),gen:generation(index+1)}));}
const labels = (str)=>str.split('|').map(s=>({id:s.toLowerCase().replace(/[^a-z0-9]+/g,'-'),name:s}));
const forms = (str)=>str.split('|').map(s=>{const [id,name]=s.split('~');return {id,name:name||id};});
const alcremieCreams='Vanilla Cream|Ruby Cream|Matcha Cream|Mint Cream|Lemon Cream|Salted Cream|Ruby Swirl|Caramel Swirl|Rainbow Swirl'.split('|');
const alcremieSweets='Strawberry|Love|Berry|Clover|Flower|Star|Ribbon'.split('|');
const alcremie=alcremieCreams.flatMap(cream=>alcremieSweets.map(sweet=>({id:(cream+'-'+sweet).toLowerCase().replace(/[^a-z0-9]+/g,'-'),name:`${cream} · ${sweet} Sweet`,speciesId:869})));
const unown='ABCDEFGHIJKLMNOPQRSTUVWXYZ!?'.split('').map(char=>({id:char==='!'?'exclamation':char==='?'?'question':char.toLowerCase(),name:`Unown ${char}`,speciesId:201}));
const vivillon=labels('Archipelago|Continental|Elegant|Fancy|Garden|High Plains|Icy Snow|Jungle|Marine|Meadow|Modern|Monsoon|Ocean|Poké Ball|Polar|River|Sandstorm|Savanna|Sun|Tundra').map(item=>({...item,name:`${item.name} Pattern`,speciesId:666}));
export const GAME_GROUPS = [
 {gen:1,games:['Red','Blue','Yellow']},
 {gen:2,games:['Gold','Silver','Crystal']},
 {gen:3,games:['Ruby','Sapphire','Emerald','FireRed','LeafGreen']},
 {gen:4,games:['Diamond','Pearl','Platinum','HeartGold','SoulSilver']},
 {gen:5,games:['Black','White','Black 2','White 2']},
 {gen:6,games:['X','Y','Omega Ruby','Alpha Sapphire']},
 {gen:7,games:['Sun','Moon','Ultra Sun','Ultra Moon',"Let's Go, Pikachu!","Let's Go, Eevee!"]},
 {gen:8,games:['Sword','Shield','Brilliant Diamond','Shining Pearl','Legends: Arceus']},
 {gen:9,games:['Scarlet','Violet','Legends: Z-A']}
];
export const HOME_GAME_GROUPS = [
 {id:'lets-go',name:"Let's Go (Kanto)",subtitle:'Pokémon HOME reward checklist'},
 {id:'sword-shield',name:'Sword / Shield',subtitle:'Galar · Isle of Armor · Crown Tundra'},
 {id:'firered-leafgreen',name:'FireRed / LeafGreen',subtitle:'Kanto — Switch HOME reward group'},
 {id:'bdsp',name:'Brilliant Diamond / Shining Pearl',subtitle:'Sinnoh'},
 {id:'arceus',name:'Legends: Arceus',subtitle:'Hisui'},
 {id:'scarlet-violet',name:'Scarlet / Violet',subtitle:'Paldea · Kitakami · Blueberry'},
 {id:'za',name:'Legends: Z-A',subtitle:'Lumiose and expansion Pokédexes'}
];
// A 'starter' catalog deliberately does not claim to be the complete set of Pokémon HOME-eligible entries.
export const COLLECTIONS = [
 {id:'shiny',title:'Shiny Dex',emoji:'✨',group:'living',fullSpecies:true,complete:false,description:'Separate shiny checklist, one per National species. Known species-wide shiny locks are excluded; limited releases are labeled. Other species are catalog targets, not encounter-level verification.'},
 {id:'shiny-forms',title:'Shiny Forms Dex',emoji:'🌟',group:'living',starter:true,description:SHINY_FORMS_CATALOG_NOTE,items:[]},
 {id:'variants',title:'Variant Forms',emoji:'🎭',group:'forms',complete:true,description:'259 HOME-oriented form entries from 51 Pokémon families. Select a Pokémon family to see its distinct forms. Regional forms are tracked separately.',items:FORM_VARIANTS},
 {id:'regional',title:'Regional Variants',emoji:'🌎',group:'forms',complete:true,description:'58 regional forms. Choose Alola, Galar, Hisui or Paldea; each region has its own progress.',items:REGIONAL_FORMS},
 {id:'vivillon',title:'Vivillon Dex',emoji:'🦋',group:'forms',complete:true,description:'20 named patterns; one of each.',items:vivillon},
 {id:'alcremie',title:'Alcremie Dex',emoji:'🍰',group:'forms',complete:true,description:'63 cream-and-sweet combinations; one of each.',items:alcremie},
 {id:'unown',title:'Unown Dex',emoji:'🔤',group:'forms',complete:true,description:'A–Z plus ! and ?; one of each.',items:unown},
 {id:'furfrou',title:'Furfrou Dex',emoji:'🐩',group:'forms',complete:true,description:'Natural coat and the nine named trims; one of each.',items:labels('Natural Form|Heart Trim|Star Trim|Diamond Trim|Debutante Trim|Matron Trim|Dandy Trim|La Reine Trim|Kabuki Trim|Pharaoh Trim').map(x=>({...x,speciesId:676}))},
 {id:'tera-types',title:'Tera Type Dex',emoji:'💎',group:'special',complete:true,description:TERA_NOTE,items:TERA_TYPE_ENTRIES},
 {id:'gmax',title:'Gigantamax Factor',emoji:'⚡',group:'special',complete:true,description:'32 eligible Pokémon species with Gigantamax Factor. One per species. Normal Dynamax is not a distinct stored form.',items:GMAX_FORMS},
 {id:'mega',title:'Mega Registrations',emoji:'Ⓜ️',group:'special',starter:true,description:'Mega Evolution HOME registration records, not storable Mega specimens. This list includes forms beyond official reward requirements; verify origin and Mega Stones separately.',items:MEGA_REGISTRATIONS},
 {id:'titan',title:'Titan Dex',emoji:'⛰️',group:'special',starter:true,description:'Special Titan Pokémon, one each. Confirm HOME-preserved status when finalizing.',items:labels('Klawf — Stony Cliff Titan|Bombirdier — Open Sky Titan|Orthworm — Lurking Steel Titan|Great Tusk — Quaking Earth Titan|Iron Treads — Quaking Earth Titan|Dondozo — False Dragon Titan|Tatsugiri — False Dragon Titan')},
 {id:'alpha',title:'Alpha Dex',emoji:'🔴',group:'special',complete:true,description:'222 species eligible for Alpha status in Legends: Arceus; Legendary/Mythical and unavailable gift species excluded. Track one each.',items:ALPHA_TARGETS},
 {id:'ride',title:'Ride Pokémon',emoji:'🏇',group:'special',starter:true,description:'Pokémon ridden in games, such as Gogoat or Legends: Arceus mounts. Starter targets.',items:labels('X/Y — Gogoat|X/Y — Rhyhorn|X/Y — Mamoswine|X/Y — Lapras|Legends: Arceus — Wyrdeer|Legends: Arceus — Ursaluna|Legends: Arceus — Basculegion|Legends: Arceus — Sneasler|Legends: Arceus — Hisuian Braviary|Scarlet/Violet — Koraidon|Scarlet/Violet — Miraidon')},
 {id:'trainer',title:'Trainer Trades',emoji:'🤝',group:'records',starter:true,description:'Documented in-game NPC trades. Version-specific records; add your own targets.',items:TRAINER_TRADES},
 {id:'gifts',title:'Gift Pokémon',emoji:'🎁',group:'records',starter:true,description:'Documented character gifts and eggs; track each independently.',items:GIFTS},
 {id:'home-rewards',title:'HOME Rewards',emoji:'🏆',group:'records',starter:true,description:'Documented completion gifts; manually mark received, not automatically inferred from progress.',items:HOME_REWARDS},
 {id:'special-encounters',title:'Special Encounters',emoji:'⭐',group:'records',starter:true,description:'Scripted and unique encounters, including non-transferable partner records.',items:SPECIAL_ENCOUNTERS},
 {id:'events',title:'Event Dex',emoji:'🎁',group:'records',starter:true,description:'Historical event gift archive (Generations I–IX and HOME). Track each catalog entry independently. Archive titles and dates can be incomplete; Worlds gifts have their own collection.',items:EVENT_DISTRIBUTIONS},
 {id:'worlds',title:'Worlds Distributions',emoji:'🏆',group:'records',starter:true,description:'World Championships gifts from official records and the historical archive. Older or regional distributions may be missing.',items:WORLDS_DISTRIBUTIONS},
 {id:'balls',title:'Poké Ball Dex',emoji:'🔴',group:'records',starter:true,description:'One representative of each ball type, without needing to attach a Pokémon. Starter catalog.',items:labels('Poké Ball|Great Ball|Ultra Ball|Master Ball|Premier Ball|Cherish Ball|Luxury Ball|Heal Ball|Net Ball|Nest Ball|Dive Ball|Dusk Ball|Quick Ball|Repeat Ball|Timer Ball|Safari Ball|Sport Ball|Fast Ball|Level Ball|Lure Ball|Heavy Ball|Love Ball|Friend Ball|Moon Ball|Dream Ball|Beast Ball|Strange Ball|Feather Ball|Wing Ball|Jet Ball|Leaden Ball|Gigaton Ball|Origin Ball')},
 {id:'marks',title:'Mark Dex',emoji:'🎗️',group:'records',starter:true,description:'Marks as individual checklist items. Pokémon association is optional. Starter catalog.',items:labels('Lunchtime Mark|Sleepy-Time Mark|Dusk Mark|Dawn Mark|Cloudy Mark|Rainy Mark|Stormy Mark|Snowy Mark|Blizzard Mark|Dry Mark|Sandstorm Mark|Misty Mark|Destiny Mark|Fishing Mark|Curry Mark|Uncommon Mark|Rare Mark|Rowdy Mark|Calmness Mark|Jumbo Mark|Mini Mark|Mightiest Mark|Partner Mark')},
 {id:'ribbons',title:'Ribbon Dex',emoji:'🎀',group:'records',starter:true,description:'Ribbons preserved through HOME. One of each type; starter catalog.',items:labels('Champion Ribbon|Sinnoh Champion Ribbon|Kalos Champion Ribbon|Galar Champion Ribbon|Paldea Champion Ribbon|Best Friends Ribbon|Effort Ribbon|Artist Ribbon|Footprint Ribbon|Master Rank Ribbon|Tower Master Ribbon|Twinkling Star Ribbon|Contest Memory Ribbon|Battle Memory Ribbon')},
 {id:'eevee',title:'Eevee Dex',emoji:'🦊',group:'special',starter:true,description:'Each generation of Eevee, its evolutions, and selected variants. Expandable.',items:labels('Eevee — Gen I|Eevee — Gen II|Eevee — Gen III|Eevee — Gen IV|Eevee — Gen V|Eevee — Gen VI|Eevee — Gen VII|Eevee — Gen VIII|Eevee — Gen IX|Vaporeon|Jolteon|Flareon|Espeon|Umbreon|Leafeon|Glaceon|Sylveon|Gigantamax Eevee|Shiny Eevee')},
 {id:'pikachu',title:'Pikachu Dex',emoji:'⚡',group:'special',starter:true,description:'Pikachu forms and special variants. Starter targets, expandable.',items:labels('Pikachu|Shiny Pikachu|Gigantamax Pikachu|Original Cap Pikachu|Hoenn Cap Pikachu|Sinnoh Cap Pikachu|Unova Cap Pikachu|Kalos Cap Pikachu|Alola Cap Pikachu|Partner Cap Pikachu|World Cap Pikachu')}
 ];
// Append-only catalog changes; the old check keys remain stable.
for(const [id,extra] of [['trainer',EXTRA_TRADES],['marks',EXTRA_MARKS],['balls',EXTRA_BALLS],['ribbons',EXTRA_RIBBONS],['home-rewards',EXTRA_REWARDS],['gifts',EXTRA_GIFTS],['events',EXTRA_EVENTS],['worlds',EXTRA_WORLDS],['special-encounters',EXTRA_ENCOUNTERS]]){
 const coll=COLLECTIONS.find(c=>c.id===id);coll.items=mergeCatalog(coll.items,extra);
}
// Keep all previous IDs and avoid adding a second checkbox for an existing trade.
for(const [id,rows] of [['trainer',AUDIT_TRADES],['gifts',AUDIT_GIFTS],['special-encounters',AUDIT_ENCOUNTERS]]){
 const coll=COLLECTIONS.find(c=>c.id===id);
 const existing=coll.items;
 const duplicate=r=>existing.some(x=>x.speciesId===r.speciesId&&x.game===r.game&&x.name.toLowerCase()===r.name.toLowerCase());
 coll.items=mergeCatalog(existing,rows.filter(r=>!duplicate(r)));
 coll.description=id==='trainer'?'NPC trades across main-series games, grouped when identical. Game ownership stays independent.':id==='gifts'?'Starters, fossil revivals and NPC gifts; source-linked reference, not exhaustive.':'Source-linked fixed encounters, including legendary and guaranteed shiny Pokémon. Reference in progress.';
}
const historicalForms=[{"id":"historical-pikachu-cosplay","name":"Cosplay Pikachu","speciesId":25,"family":"Game-exclusive appearances","required":false,"eligibility":"optional","registration":true,"sourceUrl":"https://bulbapedia.bulbagarden.net/wiki/Pok%C3%A9dex_%28HOME%29","note":"Game-specific appearance; not a transferable HOME form."},{"id":"historical-pikachu-rock-star","name":"Pikachu Rock Star","speciesId":25,"family":"Game-exclusive appearances","required":false,"eligibility":"optional","registration":true,"sourceUrl":"https://bulbapedia.bulbagarden.net/wiki/Pok%C3%A9dex_%28HOME%29","note":"Game-specific appearance; not a transferable HOME form."},{"id":"historical-pikachu-belle","name":"Pikachu Belle","speciesId":25,"family":"Game-exclusive appearances","required":false,"eligibility":"optional","registration":true,"sourceUrl":"https://bulbapedia.bulbagarden.net/wiki/Pok%C3%A9dex_%28HOME%29","note":"Game-specific appearance; not a transferable HOME form."},{"id":"historical-pikachu-pop-star","name":"Pikachu Pop Star","speciesId":25,"family":"Game-exclusive appearances","required":false,"eligibility":"optional","registration":true,"sourceUrl":"https://bulbapedia.bulbagarden.net/wiki/Pok%C3%A9dex_%28HOME%29","note":"Game-specific appearance; not a transferable HOME form."},{"id":"historical-pikachu-phd","name":"Pikachu Ph.D.","speciesId":25,"family":"Game-exclusive appearances","required":false,"eligibility":"optional","registration":true,"sourceUrl":"https://bulbapedia.bulbagarden.net/wiki/Pok%C3%A9dex_%28HOME%29","note":"Game-specific appearance; not a transferable HOME form."},{"id":"historical-pikachu-libre","name":"Pikachu Libre","speciesId":25,"family":"Game-exclusive appearances","required":false,"eligibility":"optional","registration":true,"sourceUrl":"https://bulbapedia.bulbagarden.net/wiki/Pok%C3%A9dex_%28HOME%29","note":"Game-specific appearance; not a transferable HOME form."},{"id":"historical-pichu-spiky-eared","name":"Spiky-eared Pichu","speciesId":172,"family":"Game-exclusive appearances","required":false,"eligibility":"optional","registration":true,"sourceUrl":"https://bulbapedia.bulbagarden.net/wiki/Pok%C3%A9dex_%28HOME%29","note":"Game-specific appearance; not a transferable HOME form."},{"id":"historical-pikachu-partner","name":"Partner Pikachu","speciesId":25,"family":"Game-exclusive appearances","required":false,"eligibility":"optional","registration":true,"sourceUrl":"https://bulbapedia.bulbagarden.net/wiki/Pok%C3%A9dex_%28HOME%29","note":"Game-specific appearance; not a transferable HOME form."},{"id":"historical-eevee-partner","name":"Partner Eevee","speciesId":133,"family":"Game-exclusive appearances","required":false,"eligibility":"optional","registration":true,"sourceUrl":"https://bulbapedia.bulbagarden.net/wiki/Pok%C3%A9dex_%28HOME%29","note":"Game-specific appearance; not a transferable HOME form."}];
const variantCollection=COLLECTIONS.find(c=>c.id==='variants');variantCollection.items=mergeCatalog(variantCollection.items,historicalForms);variantCollection.description='Existing HOME-oriented forms plus optional game-exclusive appearances. Regional forms remain separate.';variantCollection.complete=false;
const pika=COLLECTIONS.find(c=>c.id==='pikachu');pika.items=mergeCatalog(pika.items,historicalForms.filter(x=>x.speciesId===25));const eevee=COLLECTIONS.find(c=>c.id==='eevee');eevee.items=mergeCatalog(eevee.items,historicalForms.filter(x=>x.speciesId===133));
COLLECTIONS.find(c=>c.id==='alpha').title='Alpha Dex · Hisui';
COLLECTIONS.find(c=>c.id==='marks').description='Expanded marks catalog. Optional Pokémon association; unverified marks do not count.';
COLLECTIONS.find(c=>c.id==='balls').description='Independent ball types, including historical and Hisui variants; special non-retained balls are optional.';
COLLECTIONS.find(c=>c.id==='ribbons').description='Expanded historical ribbon reference; event and game requirements vary.';
COLLECTIONS.find(c=>c.id==='mega').items=COLLECTIONS.find(c=>c.id==='mega').items.map(x=>({...x,registration:true}));
COLLECTIONS.find(c=>c.id==='ride').items=COLLECTIONS.find(c=>c.id==='ride').items.map(x=>({...x,registration:true}));
COLLECTIONS.find(c=>c.id==='titan').items=COLLECTIONS.find(c=>c.id==='titan').items.map(x=>x.name.includes('Dondozo')?{...x,required:false,eligibility:'unverified',requirement:'Former Titan Dondozo catchability not verified'}:x);
const alphaGame=getGameOption('game:legends-za'),zaIds=(alphaGame?.ids||[]).filter(id=>alphaSupported(alphaGame,id)&&!ZA_EXCLUDED.has(id));
const alphaZa=zaIds.map(id=>({id:String(id),speciesId:id,name:'Alpha #'+id,eligibility:'catalog',sourceUrl:ZA_ALPHA_SOURCE,game:'Legends: Z-A'}));
const shinyZa=alphaZa.filter(x=>ZA_SHINY_ALPHA_IDS.has(x.speciesId)).map(x=>({...x,name:'Shiny '+x.name,shiny:true,eligibility:'obtainable',sourceUrl:'https://www.serebii.net/legendsz-a/alphapokemon.shtml'}));
const shinyHisui=ALPHA_TARGETS.map(x=>({...x,name:'Shiny '+x.name,shiny:true,sourceUrl:PLA_ALPHA_SOURCE,game:'Legends: Arceus',sourceCollection:'alpha',originId:x.id}));
COLLECTIONS.push(
 {id:'alpha-za',title:'Alpha Dex · Z-A',emoji:'🔴',group:'special',starter:true,description:'Species-level native Z-A roster minus documented Alpha exclusions. Individual forms and encounters can differ.',items:alphaZa},
 {id:'shiny-alpha-za',title:'Shiny Alpha Dex · Z-A',emoji:'✨',group:'special',starter:true,description:'Documented repeatable wild Alpha species and starter families; DLC and other combinations need individual review.',items:shinyZa},
 {id:'shiny-alpha-hisui',title:'Shiny Alpha Dex · Hisui',emoji:'✨',group:'special',starter:true,description:'Existing Hisui Alpha form catalog, sharing the original Shiny Forms Alpha checkmarks. Story encounters may be locked.',items:shinyHisui}
);
export const SHINY_FORM_ITEMS = buildShinyFormEntries(COLLECTIONS).map(item=>{const s=shinyEligibility(item.speciesId);return !s.required||item.originId==='670:eternal'?{...item,required:false,eligibility:'locked',note:'Shiny availability audit; prior checkmarks retained.'}:item;});
COLLECTIONS.find(coll=>coll.id==='shiny-forms').items=SHINY_FORM_ITEMS;
// Append master aliases only after the existing shiny targets are generated. Preserve their original IDs and denominator.
variantCollection.items=mergeCatalog(variantCollection.items,[...REGIONAL_FORMS.map(x=>({...x,id:'regional|'+x.id,family:'Regional Forms',sourceCollection:'regional',originId:x.id})),...ADDITIONAL_VARIANTS]);
variantCollection.description='Master form checklist. Identical entries share ownership with their dedicated form Dexes. Main Living and Shiny Dexes remain independent. Optional game-exclusive appearances do not count toward completion.';
function matchSpeciesId(name){const n=name.toLowerCase();if(n.startsWith('lycanroc'))return 745;if(n.startsWith('oricorio'))return 741;if(n.startsWith('rotom'))return 479;if(n.startsWith('toxtricity'))return 849;if(n.startsWith('furfrou'))return 676;return undefined;}
export function collectionById(id){return COLLECTIONS.find(x=>x.id===id);}
const ASSOCIATED_COLLECTIONS = new Set(['titan','ride','eevee','pikachu','trainer','events','worlds']);
function sidForEntry(name,species){
 const value=String(name).toLowerCase();
 const matches=species.filter(mon=>value.includes(mon.name.toLowerCase()));
 matches.sort((a,b)=>b.name.length-a.name.length);
 return matches[0]?.id;
}
export function collectionEntries(collection,species,custom=[]){
 if(!collection)return [];
 const raw=collection.fullSpecies?species.map(mon=>({id:String(mon.id),name:mon.name,speciesId:mon.id,...shinyEligibility(mon.id)})):collection.items||[];
 const ids=new Set(raw.map(item=>item.id));
 const all=[...raw,...custom.filter(item=>!ids.has(item.id))].map(item=>['alpha-za','shiny-alpha-za'].includes(collection.id)&&item.speciesId?{...item,name:(item.shiny?'Shiny ':'')+'Alpha '+(species.find(m=>m.id===item.speciesId)?.name||'#'+item.speciesId)}:item);
 if(!ASSOCIATED_COLLECTIONS.has(collection.id))return all;
 return all.map(item=>item.speciesId?item:{...item,speciesId:sidForEntry(item.name,species)});
}
export {FORM_CATALOG_COUNTS};
export const CATALOG_VERSION='2026-12-04-eligibility-audit';
