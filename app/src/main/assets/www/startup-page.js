// Local appearance preferences, never part of collection records or cloud sync.
export const STARTUP_KEY='poketrack_startup_page_v1';
export const LAST_PAGE_KEY='poketrack_last_main_page_v1';
export const STARTUP_OPTIONS=[
 ['home','Home (default)'],['dex','Pokédex'],['passport','Trainer Passport'],['collections','Collections'],['resources','Trainer Resources'],['last','Last visited page']
];
const MAIN_PAGES=new Set(['home','dex','passport','collections','resources']);
const getStorage=()=>{try{return globalThis.localStorage;}catch{return null;}};
const read=(key,storage)=>{try{return storage?.getItem(key)||null;}catch{return null;}};
const write=(key,value,storage)=>{try{if(!storage)return false;storage.setItem(key,value);return true;}catch{return false;}};
export function readStartupPage(storage=getStorage()){
 const saved=read(STARTUP_KEY,storage);
 return STARTUP_OPTIONS.some(([key])=>key===saved)?saved:'home';
}
export function saveStartupPage(value,storage=getStorage()){
 return STARTUP_OPTIONS.some(([key])=>key===value)&&write(STARTUP_KEY,value,storage);
}
export function startupTarget(choice,storage=getStorage()){
 const page=choice==='last'?read(LAST_PAGE_KEY,storage):choice;
 const safe=MAIN_PAGES.has(page)?page:'home';
 return safe==='passport'?{view:'adventure',adventurePage:'passport'}:{view:safe,adventurePage:null};
}
// Resume the last safe main area rather than a stale edit dialog, Pokémon,
// filter, or subpage. Settings must not replace the destination while editing it.
export function mainPageFor(view,adventurePage){
 if(['settings','about','home-layout'].includes(view))return null;
 if(view==='adventure')return ['hub','guide','league','profile','credits','game-completion'].includes(adventurePage)||String(adventurePage).startsWith('cooking')||String(adventurePage).startsWith('item-')?'resources':'passport';
 if(view==='teams')return 'passport';
 if(view==='collection')return 'collections';
 if(['discovery','completion','favorites','team-builder','smart-search','randomizer','arcade','shiny-hunt','box-planner','trainer-achievements'].includes(view))return 'resources';
 return MAIN_PAGES.has(view)?view:null;
}
export function rememberMainPage(view,adventurePage,storage=getStorage()){
 const page=mainPageFor(view,adventurePage);
 if(page&&read(LAST_PAGE_KEY,storage)!==page)write(LAST_PAGE_KEY,page,storage);
}
