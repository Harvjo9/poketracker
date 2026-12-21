import {HISTORICAL_DISTRIBUTIONS} from './historical-events.js';
// Documented starter distribution records only; NOT a complete event history.
// Each record has a stable key so progress cannot change when new events are added.
// Primary references are official Pokémon Company news/championship announcements.
const CORE_EVENTS = [
 {id:'2026-za-shiny-xerneas',name:'Shiny Xerneas · Legends: Z-A Mystery Gift',speciesId:716,year:2026,generation:9,shiny:true,method:'Password Mystery Gift',game:'Pokémon Legends: Z-A',ends:'2027-01-07',sourceUrl:'https://www.pokemon.com/us/news/get-shiny-xerneas-in-pokemon-legends-z-a-via-mystery-gift'},
 {id:'2026-za-vivillon-spewpa',name:'Spewpa · Random Vivillon Pattern Mystery Gift',speciesId:665,year:2026,generation:9,method:'Mystery Gift',game:'Pokémon Legends: Z-A',ends:'2026-11-18',sourceUrl:'https://www.pokemon.com/us/news/receive-a-spewpa-that-can-evolve-into-a-random-vivillon-pattern-in-pokemon-legends-z-a'},
 {id:'2026-home-alpha-chikorita',name:'Alpha Chikorita · Pokémon HOME transfer gift',speciesId:152,year:2026,generation:9,method:'Pokémon HOME Mystery Gift',game:'Pokémon HOME / Legends: Z-A',sourceUrl:'https://www.pokemon.com/uk/pokemon-news/news-and-updates-from-the-pokemon-day-2026-pokemon-presents'},
 {id:'2026-home-alpha-tepig',name:'Alpha Tepig · Pokémon HOME transfer gift',speciesId:498,year:2026,generation:9,method:'Pokémon HOME Mystery Gift',game:'Pokémon HOME / Legends: Z-A',sourceUrl:'https://www.pokemon.com/uk/pokemon-news/news-and-updates-from-the-pokemon-day-2026-pokemon-presents'},
 {id:'2026-home-alpha-totodile',name:'Alpha Totodile · Pokémon HOME transfer gift',speciesId:158,year:2026,generation:9,method:'Pokémon HOME Mystery Gift',game:'Pokémon HOME / Legends: Z-A',sourceUrl:'https://www.pokemon.com/uk/pokemon-news/news-and-updates-from-the-pokemon-day-2026-pokemon-presents'},
 {id:'2023-sv-mew',name:'Mew · Scarlet/Violet Mystery Gift',speciesId:151,year:2023,generation:9,method:'Password Mystery Gift',game:'Pokémon Scarlet / Violet',sourceUrl:'https://press.pokemon.com/en-CA/POKEMON-REVEALS-NEW-ENTERTAINMENT-EXPERIENCES-AND-UPDATES-ACROSS-THE-F'}
];
const CORE_WORLDS = [
 {id:'worlds-2022-victini',name:'2022 Worlds · Victini (Livestream)',speciesId:494,year:2022,generation:8,method:'Livestream password',game:'Pokémon Sword / Shield',sourceUrl:'https://worlds.2022.pokemon.com/en-us/news/video-game-distribution/'},
 {id:'worlds-2022-sinistea',name:'2022 Worlds · Sinistea (London in-person)',speciesId:854,year:2022,generation:8,method:'On-site distribution',game:'Pokémon Sword / Shield',sourceUrl:'https://worlds.2022.pokemon.com/en-us/news/video-game-distribution/'},
 {id:'worlds-2023-gastrodon',name:'2023 Worlds · Eduardo’s Gastrodon',speciesId:423,year:2023,generation:9,method:'Livestream password',game:'Pokémon Scarlet / Violet',sourceUrl:'https://worlds.2023.pokemon.com/en-us/news/obtain-gastrodon-and-charizard-ex-during-worlds/'},
 {id:'worlds-2024-sylveon',name:'2024 Worlds · Tomoya’s Sylveon',speciesId:700,year:2024,generation:9,method:'Livestream password',game:'Pokémon Scarlet / Violet',sourceUrl:'https://worlds.2024.pokemon.com/en-us/news/get-a-pokemon-during-the-2024-pokemon-world-championships-live-stream/'},
 {id:'worlds-2025-toedscool',name:'2025 Worlds · Toedscool',speciesId:948,year:2025,generation:9,method:'Mystery Gift password',game:'Pokémon Scarlet / Violet',sourceUrl:'https://worlds.2025.pokemon.com/en-us/virtual/rewards/'}
];
export const EVENT_DISTRIBUTIONS=[...CORE_EVENTS,...HISTORICAL_DISTRIBUTIONS.filter(x=>!x.worlds)];
export const WORLDS_DISTRIBUTIONS=[...CORE_WORLDS,...HISTORICAL_DISTRIBUTIONS.filter(x=>x.worlds)];
export const DISTRIBUTION_SNAPSHOT='2026-11-13 archive + existing official records';
const MYTHICAL=new Set([151,251,385,386,489,490,491,492,493,494,647,648,649,719,720,721,801,802,807,808,809,893,1025]);
export const DISTRIBUTION_TYPES=['All','Shiny','Mythical','Pokémon HOME','World Championships','Movie','Pokémon Center','Birthday','Egg'];
export function distributionTypeMatches(item,type){
 const n=item.name||'';
 switch(type){
 case 'All':return true;
 case 'Shiny':return item.shiny===true&&!/shiny chance/i.test(n);
 case 'Mythical':return MYTHICAL.has(item.speciesId)&&item.speciesId!==489;
 case 'Pokémon HOME':return /Pokémon HOME/i.test(item.game||'');
 case 'World Championships':return item.worlds===true||/worlds|world championships|wcs/i.test(n);
 case 'Movie':return /movie|cinema|theatr|映画|영화/i.test(n);
 case 'Pokémon Center':return /pok[ée] ?center|pokémon center|ポケセン|ポケモンセンター|포켓몬센터/i.test(n);
 case 'Birthday':return /birthday|誕生日|バースデー/i.test(n);
 case 'Egg':return /\begg\b/i.test(n);
 default:return false;
 }
}
