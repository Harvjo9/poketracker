// The historical archive remains append-only. These details are reviewed overlays,
// not new ownership targets. An absent field is unknown, never an assumed value.
const SV='https://bulbapedia.bulbagarden.net/wiki/List_of_event_Pok%C3%A9mon_distributions_(Scarlet_and_Violet)';
const SWSH='https://bulbapedia.bulbagarden.net/wiki/List_of_event_Pok%C3%A9mon_distributions_(Sword_and_Shield)';
const reviewed={
 'archive-b776f89da94b83b17937':{ot:'Roy (varies by language)',trainerId:'230512',level:5,region:'Worldwide',startDate:'2024-07-24',endDate:'2025-01-31',method:'Password Mystery Gift',ability:'Blaze',moves:['Tackle','Ember'],ribbons:['Classic Ribbon','Partner Ribbon'],metadataSource:SV},

 'worlds-2022-victini':{ball:'Cherish Ball',specimenSource:'https://projectpokemon.org/home/files/file/4805-world-championships-2022-victory-victini/',ot:'Victory (varies by language)',trainerId:'220818',level:50,startDate:'2022-08-18',endDate:'2022-08-22',region:'Worldwide',heldItem:'Starf Berry',ability:'Victory Star',metadataSource:SWSH},
 'worlds-2022-sinistea':{ball:'Cherish Ball',specimenSource:'https://projectpokemon.org/home/files/file/4807-world-championships-2022-wcs22-sinistea/',ot:'WCS22',trainerId:'220818',level:50,form:'Antique',region:'United Kingdom',startDate:'2022-08-18',endDate:'2022-08-21',method:'Local communication',heldItem:'Moomoo Milk',ability:'Cursed Body',moves:['Memento','Metronome','Aromatherapy','Celebrate'],ribbons:['Event Ribbon'],metadataSource:SWSH},
 'worlds-2023-gastrodon':{ball:'Cherish Ball',specimenSource:'https://projectpokemon.org/home/files/file/5193-wc-0506-eduardo-gastrodon-east-sea/',ot:'Eduardo',trainerId:'230811',level:50,form:'East Sea',region:'Worldwide',shiny:false,startDate:'2023-08-10',endDate:'2023-08-14',heldItem:'Leftovers',ability:'Storm Drain',moves:['Earth Power','Icy Wind','Yawn','Protect'],ribbons:['Battle Champion Ribbon'],metadataSource:SV},
 'worlds-2024-sylveon':{shiny:false,ball:'Cherish Ball',specimenSource:'https://projectpokemon.org/home/files/file/5457-wc-0512-tomoya-sylveon/',ot:'トモヤ',trainerId:'240816',level:50,region:'Worldwide',startDate:'2024-08-16',endDate:'2024-08-19',heldItem:'Choice Specs',ability:'Pixilate',ribbons:['Battle Champion Ribbon','Partner Ribbon'],metadataSource:SV},
 'worlds-2025-toedscool':{shiny:false,ball:'Cherish Ball',specimenSource:'https://projectpokemon.org/home/files/file/5738-wc-0524-worlds25-toedscool/',ot:'Worlds25 (varies by language)',trainerId:'250815',level:50,region:'United States',startDate:'2025-08-14',endDate:'2025-08-29',method:'Attendee serial code',heldItem:'Black Glasses',ability:'Mycelium Might',moves:['Celebrate','Giga Drain','Magical Leaf','Spikes'],ribbons:['Event Ribbon'],metadataSource:SV},
 'archive-7fc63b7bf997941b8a5e':{ot:'Worlds24 (varies by language)',trainerId:'240816',level:50,region:'United States',method:'Attendee serial code',endDate:'2024-08-30',ball:'Cherish Ball',heldItem:'Safety Goggles',moves:['Celebrate','Sunny Day','Splash','Dazzling Gleam'],ribbons:['Event Ribbon'],metadataSource:'https://projectpokemon.org/home/files/file/5452-wc-0511-worlds24-steenee/'},
 'archive-f723b1080e054fc31c3b':{ot:'Paul',trainerId:'230630',level:50,region:'Worldwide',year:2023,startDate:'2023-06-30',endDate:'2023-07-03',method:'Livestream password',heldItem:'Safety Goggles',ability:'Intimidate',ribbons:['Battle Champion Ribbon'],metadataSource:SV},
 '2023-sv-mew':{ot:'Player’s OT',trainerId:'Player’s ID',level:5,region:'Worldwide',shiny:false,startDate:'2023-08-08',endDate:'2023-09-18',ability:'Synchronize',moves:['Swift','Light Screen','Life Dew','Move varies by Tera Type'],ribbons:['Classic Ribbon'],metadataSource:SV},
 '2024-sv-dot-quaxly':{ot:'Dot (varies by language)',trainerId:'230804',level:5,region:'Worldwide',endDate:'2024-11-30',method:'Password Mystery Gift',ability:'Torrent',moves:['Pound','Water Gun'],ribbons:['Classic Ribbon','Partner Ribbon'],metadataSource:SV},
 '2024-sv-liko-sprigatito':{ot:'Liko (varies by language)',trainerId:'230414',level:5,region:'Worldwide',startDate:'2024-03-15',endDate:'2024-09-30',method:'Password Mystery Gift',ability:'Overgrow',moves:['Scratch','Leafage'],ribbons:['Classic Ribbon','Partner Ribbon'],metadataSource:SV}
};
export const isEventCollection=id=>id==='events'||id==='worlds';
export const eventFavoriteKey=(collection,id)=>'event-favorite:'+collection+':'+id;
export function enrichEvent(item){
 const overlay=reviewed[item.id]||{};
 // Archive titles for a subset of Gen I specimens explicitly encode OT and ID.
 // Keep these separate from verified event eligibility and specimen metadata.
 const filename=String(item.sourceUrl||'').split('/').pop();let archiveLabel;
 if(item.archiveDerived&&item.generation===1)try{const m=decodeURIComponent(filename).match(/^(?:RBY|RGBY|RB|RG) - ([\p{L}\p{N} _-]+) \((\d{4,5})\) Mew(?: \([^)]*\))?\.pk1$/u);if(m)archiveLabel={archiveOt:m[1],archiveTrainerId:m[2]};}catch{}
 const game=String(item.game||'').replace(/^Pokémon (?=Scarlet|Sword|Legends)/,'');
 return {...item,...archiveLabel,...overlay,game:game||undefined};
}
export const eventRegion=item=>item.region||'Unknown';
export const eventMethod=item=>item.method||'Unknown';
export function shinyStatus(item){if(item.shiny===true&&!/shiny chance/i.test(item.name||''))return 'Shiny';if(item.shiny===false)return 'Not shiny';if(/shiny chance/i.test(item.name||''))return 'Chance';return 'Unknown';}
export function eventExtraMatches(item,filters,favorite){return (filters.region==='All'||eventRegion(item)===filters.region)&&(filters.method==='All'||eventMethod(item)===filters.method)&&(filters.shiny==='All'||shinyStatus(item)===filters.shiny)&&(!filters.favorite||favorite);}
export function eventFields(item){
 const unknown='Not verified';
 const val=x=>x==null||x===''||Array.isArray(x)&&!x.length?unknown:Array.isArray(x)?x.join(', '):String(x);
 return [
 ['Game',item.game],['Generation',item.generation],['Region',item.region],
 ['Starts',item.startDate],['Ends',item.endDate||item.ends],['Year',item.year],
 ['Distribution method',item.method],['Shiny status',shinyStatus(item)],['Original Trainer',item.ot],
 ['Trainer ID',item.trainerId],['Level',item.level],['Form',item.form],['Poké Ball',item.ball],
 ['Ability',item.ability],['Held item',item.heldItem],['Moves',item.moves],['Ribbons / marks',item.ribbons],
 ...(item.archiveCard?[['Wonder Card',item.archiveCard]]:[]),...(item.languages?.length?[['Archive languages',item.languages]]:[]),
 ...(item.archiveOt?[['OT in archive filename',item.archiveOt],['ID in archive filename',item.archiveTrainerId]]:[]),
 ...(item.archiveCampaign?[['Archive campaign',item.archiveCampaign]]:[])
 ].map(([k,v])=>[k,val(v)]);
}
// Collapse version duplicates only when the actual trade metadata matches exactly.
// Never alter or combine the stored game-specific checklist keys.
export function groupTrainerTrades(rows){
 const groups=new Map();
 for(const row of rows){
  const known=row.speciesId&&(row.nickname||row.ot)&&row.requested&&row.location&&row.generation;
  const signature=known?JSON.stringify(Object.entries(row).filter(([k])=>!['id','game','sourceUrl'].includes(k)).sort(([a],[b])=>a.localeCompare(b))):row.id;
  if(!groups.has(signature))groups.set(signature,{...row,tradeVersions:[]});
  groups.get(signature).tradeVersions.push(row);
 }
 return [...groups.values()].map(row=>({...row,game:row.tradeVersions.map(x=>x.game||'Custom').join(' / ')}));
}
