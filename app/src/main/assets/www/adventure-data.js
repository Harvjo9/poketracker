// Curated factual progression directory, December 2026. Missing teams/artwork are explicit.
export const SOURCES={
 gyms:'https://bulbapedia.bulbagarden.net/wiki/Gym',
 elite:'https://bulbapedia.bulbagarden.net/wiki/Elite_Four',
 badges:'https://bulbapedia.bulbagarden.net/wiki/Badge',
 frlg:'https://pokemondb.net/firered-leafgreen/gymleaders-elitefour',
 rb:'https://pokemondb.net/red-blue/gymleaders-elitefour',
 yellow:'https://pokemondb.net/yellow/gymleaders-elitefour',
 alola:'https://bulbapedia.bulbagarden.net/wiki/Island_challenge',
 hisui:'https://bulbapedia.bulbagarden.net/wiki/Noble_Pokemon',
 za:'https://legends.pokemon.com/en-gb/gameplay',
 sv:'https://pokemondb.net/scarlet-violet/gymleaders-elitefour'
};
const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const gym=(name,town,type,badge)=>({id:'gym-'+slug(town),name,town,type,badge:badge+' Badge',role:'Gym Leader',source:SOURCES.gyms});
const gyms=rows=>rows.map(r=>gym(...r));
const league=(rows,town='Pokémon League')=>rows.map(([name,type,role='Elite Four'])=>({id:'league-'+slug(name),name,type,town,role,source:SOURCES.elite}));
const kanto=gyms([['Brock','Pewter City','Rock','Boulder'],['Misty','Cerulean City','Water','Cascade'],['Lt. Surge','Vermilion City','Electric','Thunder'],['Erika','Celadon City','Grass','Rainbow'],['Koga','Fuchsia City','Poison','Soul'],['Sabrina','Saffron City','Psychic','Marsh'],['Blaine','Cinnabar Island','Fire','Volcano'],['Giovanni','Viridian City','Ground','Earth']]);
const johto=gyms([['Falkner','Violet City','Flying','Zephyr'],['Bugsy','Azalea Town','Bug','Hive'],['Whitney','Goldenrod City','Normal','Plain'],['Morty','Ecruteak City','Ghost','Fog'],['Chuck','Cianwood City','Fighting','Storm'],['Jasmine','Olivine City','Steel','Mineral'],['Pryce','Mahogany Town','Ice','Glacier'],['Clair','Blackthorn City','Dragon','Rising']]);
const hoenn=gyms([['Roxanne','Rustboro City','Rock','Stone'],['Brawly','Dewford Town','Fighting','Knuckle'],['Wattson','Mauville City','Electric','Dynamo'],['Flannery','Lavaridge Town','Fire','Heat'],['Norman','Petalburg City','Normal','Balance'],['Winona','Fortree City','Flying','Feather'],['Tate and Liza','Mossdeep City','Psychic','Mind'],['Wallace','Sootopolis City','Water','Rain']]);
const sinnoh=gyms([['Roark','Oreburgh City','Rock','Coal'],['Gardenia','Eterna City','Grass','Forest'],['Maylene','Veilstone City','Fighting','Cobble'],['Crasher Wake','Pastoria City','Water','Fen'],['Fantina','Hearthome City','Ghost','Relic'],['Byron','Canalave City','Steel','Mine'],['Candice','Snowpoint City','Ice','Icicle'],['Volkner','Sunyshore City','Electric','Beacon']]);
const unova=gyms([['Cilan / Chili / Cress','Striaton City','Varies by starter','Trio'],['Lenora','Nacrene City','Normal','Basic'],['Burgh','Castelia City','Bug','Insect'],['Elesa','Nimbasa City','Electric','Bolt'],['Clay','Driftveil City','Ground','Quake'],['Skyla','Mistralton City','Flying','Jet'],['Brycen','Icirrus City','Ice','Freeze'],['Drayden','Opelucid City','Dragon','Legend']]);
const kalos=gyms([['Viola','Santalune City','Bug','Bug'],['Grant','Cyllage City','Rock','Cliff'],['Korrina','Shalour City','Fighting','Rumble'],['Ramos','Coumarine City','Grass','Plant'],['Clemont','Lumiose City','Electric','Voltage'],['Valerie','Laverre City','Fairy','Fairy'],['Olympia','Anistar City','Psychic','Psychic'],['Wulfric','Snowbelle City','Ice','Iceberg']]);
const galar=gyms([['Milo','Turffield','Grass','Grass'],['Nessa','Hulbury','Water','Water'],['Kabu','Motostoke','Fire','Fire'],['Bea','Stow-on-Side','Fighting','Fighting'],['Opal','Ballonlea','Fairy','Fairy'],['Gordie','Circhester','Rock','Rock'],['Piers','Spikemuth','Dark','Dark'],['Raihan','Hammerlocke','Dragon','Dragon']]);
const paldea=gyms([['Katy','Cortondo','Bug','Bug'],['Brassius','Artazon','Grass','Grass'],['Iono','Levincia','Electric','Electric'],['Kofu','Cascarrafa','Water','Water'],['Larry','Medali','Normal','Normal'],['Ryme','Montenevera','Ghost','Ghost'],['Tulip','Alfornada','Psychic','Psychic'],['Grusha','Glaseado Mountain','Ice','Ice']]);
const challenge=(id,name,town,type,badge,role,source)=>({id,name,town,type,badge,role,source});
const alola=[['hala','Hala','Melemele','Fighting','Fightinium Z'],['olivia','Olivia','Akala','Rock','Rockium Z'],['nanu','Nanu','Ula’ula','Dark','Darkinium Z'],['hapu','Hapu','Poni','Ground','Groundium Z']].map(([id,n,t,ty,b])=>challenge('grand-'+id,n,t,ty,b,'Grand trial · Kahuna',SOURCES.alola));
const hisui=[['kleavor','Kleavor / Lian','Obsidian Fieldlands','Bug / Rock','Kleavor quelled'],['lilligant','Hisuian Lilligant / Arezu','Crimson Mirelands','Grass / Fighting','Lilligant quelled'],['arcanine','Hisuian Arcanine / Palina','Cobalt Coastlands','Fire / Rock','Arcanine quelled'],['electrode','Hisuian Electrode / Melli','Coronet Highlands','Electric / Grass','Electrode quelled'],['avalugg','Hisuian Avalugg / Gaeric','Alabaster Icelands','Ice / Rock','Avalugg quelled']].map(([id,n,t,ty,b])=>challenge('noble-'+id,n,t,ty,b,'Noble encounter',SOURCES.hisui));
const za=['Z','Y','X','W','V','U','T','S','R','Q','P','O','N','M','L','K','J','I','H','G','F','E','D','C','B','A']; // actual story skips ranks; track documented attained milestones, not fabricated individual matches
export const ZA_RANKS=za;export const ZA_SKIPPED=za.slice(5,20);const zaGoals=za.filter(x=>!ZA_SKIPPED.includes(x)).map(x=>challenge('rank-'+x.toLowerCase(),'Reach Rank '+x,'Lumiose City','Varies','Rank '+x+' attained','Z-A Royale milestone','https://bulbapedia.bulbagarden.net/wiki/Z-A_Royale'));
const blueberry=[['Crispin','Savanna Biome','Fire'],['Amarys','Canyon Biome','Steel'],['Lacey','Coastal Biome','Fairy'],['Drayton','Polar Biome','Dragon']].map(([n,t,ty])=>challenge('bb-'+slug(n),n,t,ty,n+' defeated','BB Elite Trial',SOURCES.elite));
export const REGION_GAMES={
 Kanto:['Red','Blue','Yellow','FireRed','LeafGreen',"Let's Go Pikachu","Let's Go Eevee",'Gold','Silver','Crystal','HeartGold','SoulSilver'],
 Johto:['Gold','Silver','Crystal','HeartGold','SoulSilver'],
 Hoenn:['Ruby','Sapphire','Emerald','Omega Ruby','Alpha Sapphire'],
 Sinnoh:['Diamond','Pearl','Platinum','Brilliant Diamond','Shining Pearl'],
 Unova:['Black','White','Black 2','White 2'],
 Kalos:['X','Y'],
 Alola:['Sun','Moon','Ultra Sun','Ultra Moon'],
 Galar:['Sword','Shield'],
 Hisui:['Legends: Arceus'],
 Paldea:['Scarlet','Violet'],
 'Blueberry Academy':['Scarlet','Violet'],
 Lumiose:['Legends: Z-A']
};
const original=[['Lorelei','Ice'],['Bruno','Fighting'],['Agatha','Ghost'],['Lance','Dragon'],['Blue','Mixed','Champion']];
const johtoLeague=[['Will','Psychic'],['Koga','Poison'],['Bruno','Fighting'],['Karen','Dark'],['Lance','Dragon','Champion']];
const standardLeague={
 Hoenn:[['Sidney','Dark'],['Phoebe','Ghost'],['Glacia','Ice'],['Drake','Dragon'],['Steven','Steel','Champion']],
 Sinnoh:[['Aaron','Bug'],['Bertha','Ground'],['Flint','Fire'],['Lucian','Psychic'],['Cynthia','Mixed','Champion']],
 Unova:[['Shauntal','Ghost'],['Marshal','Fighting'],['Grimsley','Dark'],['Caitlin','Psychic'],['Alder','Mixed','Champion']],
 Kalos:[['Malva','Fire'],['Siebold','Water'],['Wikstrom','Steel'],['Drasna','Dragon'],['Diantha','Mixed','Champion']],
 Alola:[['Hala','Fighting'],['Olivia','Rock'],['Acerola','Ghost'],['Kahili','Flying'],['Professor Kukui','Mixed','Final challenger']],
 Galar:[['Marnie','Dark','Champion Cup'],['Hop','Mixed','Champion Cup'],['Bede','Fairy','Champion Cup'],['Nessa','Water','Champion Cup'],['Bea','Fighting','Champion Cup'],['Raihan','Dragon','Champion Cup'],['Leon','Mixed','Champion']],
 Paldea:[['Rika','Ground'],['Poppy','Steel'],['Larry','Flying'],['Hassel','Dragon'],['Geeta','Mixed','Top Champion'],['Nemona','Mixed','Final rival']],
 'Blueberry Academy':[['Kieran','Mixed','BB Champion']],
 Hisui:[['Volo','Mixed','Postgame challenge']],
 Lumiose:[['Z-A Royale','Varies','Final rank challenge']]
};
const kantoArt={
 'Boulder':'d/dd/Boulder_Badge.png/50px-Boulder_Badge.png','Cascade':'9/9c/Cascade_Badge.png/50px-Cascade_Badge.png','Thunder':'a/a6/Thunder_Badge.png/50px-Thunder_Badge.png','Rainbow':'b/b5/Rainbow_Badge.png/50px-Rainbow_Badge.png','Soul':'7/7d/Soul_Badge.png/50px-Soul_Badge.png','Marsh':'6/6b/Marsh_Badge.png/50px-Marsh_Badge.png','Volcano':'1/12/Volcano_Badge.png/50px-Volcano_Badge.png','Earth':'7/78/Earth_Badge.png/50px-Earth_Badge.png'
};
const regionalArt={
 Johto:['4/4a/Zephyr_Badge.png/51px-Zephyr_Badge.png','0/08/Hive_Badge.png/50px-Hive_Badge.png','a/a7/Plain_Badge.png/52px-Plain_Badge.png','4/48/Fog_Badge.png/57px-Fog_Badge.png','b/b9/Storm_Badge.png/61px-Storm_Badge.png','7/7b/Mineral_Badge.png/49px-Mineral_Badge.png','e/e6/Glacier_Badge.png/43px-Glacier_Badge.png','5/58/Rising_Badge.png/45px-Rising_Badge.png'],
 Hoenn:['6/63/Stone_Badge.png/50px-Stone_Badge.png','9/97/Knuckle_Badge.png/50px-Knuckle_Badge.png','3/34/Dynamo_Badge.png/50px-Dynamo_Badge.png','c/c4/Heat_Badge.png/50px-Heat_Badge.png','6/63/Balance_Badge.png/50px-Balance_Badge.png','6/62/Feather_Badge.png/50px-Feather_Badge.png','c/cc/Mind_Badge.png/50px-Mind_Badge.png','9/9b/Rain_Badge.png/50px-Rain_Badge.png'],
 Sinnoh:['0/0b/Coal_Badge.png/54px-Coal_Badge.png','8/8c/Forest_Badge.png/54px-Forest_Badge.png','2/27/Cobble_Badge.png/49px-Cobble_Badge.png','1/13/Fen_Badge.png/50px-Fen_Badge.png','2/28/Relic_Badge.png/55px-Relic_Badge.png','f/fe/Mine_Badge.png/54px-Mine_Badge.png','0/09/Icicle_Badge.png/55px-Icicle_Badge.png','0/0c/Beacon_Badge.png/52px-Beacon_Badge.png']
};
export function badgeArt(region,t){const path=region==='Kanto'?kantoArt[t.badge?.replace(' Badge','')]:regionalArt[region]?.find(x=>x.includes('/'+t.badge?.replaceAll(' ','_')+'.png/'));return path?'https://archives.bulbagarden.net/media/upload/thumb/'+path:'';}
// Numeric National Dex identifiers and battle levels; no modern type inference for historic games.
const frlg={
 Brock:[[74,12],[95,14]],Misty:[[120,18],[121,21]],'Lt. Surge':[[100,21],[25,18],[26,24]],Erika:[[71,29],[114,24],[45,29]],Koga:[[109,37],[109,37],[89,39],[110,43]],Sabrina:[[64,38],[122,37],[49,38],[65,43]],Blaine:[[58,42],[77,40],[78,42],[59,47]],Giovanni:[[111,45],[51,42],[31,44],[34,45],[111,50]],
 Lorelei:[[87,52],[91,51],[80,52],[124,54],[131,54]],Bruno:[[95,51],[107,53],[106,53],[95,54],[68,56]],Agatha:[[94,54],[42,54],[93,53],[24,56],[94,58]],Lance:[[130,56],[148,54],[148,54],[142,58],[149,60]]
};
const rematch={Lorelei:[[87,64],[91,63],[221,63],[124,66],[131,66]],Bruno:[[208,65],[107,65],[106,65],[208,66],[68,68]],Agatha:[[94,66],[169,66],[200,65],[24,68],[94,70]],Lance:[[130,68],[149,66],[230,66],[142,70],[149,72]]};
const champion=(starter,rem)=>{const head=rem?[[214,72],[65,73],[248,72]]:[[18,59],[65,57],[112,59]];const tail=starter==='Bulbasaur'?[[103,59],[130,61],[6,63]]:starter==='Charmander'?[[59,59],[103,61],[9,63]]:[[130,59],[59,61],[3,63]];return [...head,...tail.map(([id,lv],i)=>[id,rem?(i===2?75:73):lv])];};
const rb={...frlg,Giovanni:[[111,45],[51,42],[31,44],[34,45],[112,50]],...Object.fromEntries(['Lorelei','Bruno','Agatha','Lance'].map(n=>[n,frlg[n].map(([id,lv])=>[id,lv+2])]))};
const yellow={...rb,Brock:[[74,10],[95,12]],'Lt. Surge':[[26,28]],Erika:[[114,30],[70,32],[44,32]],Koga:[[48,44],[48,46],[48,48],[49,50]],Sabrina:[[63,50],[64,50],[65,50]],Blaine:[[38,48],[78,50],[59,54]],Giovanni:[[51,50],[53,53],[31,53],[34,55],[112,55]]};
const yellowChampion={Vaporeon:[[28,61],[65,59],[103,61],[38,61],[82,63],[134,65]],Jolteon:[[28,61],[65,59],[103,61],[91,61],[38,63],[135,65]],Flareon:[[28,61],[65,59],[103,61],[82,61],[91,63],[136,65]]};
export function battles(game,trainer){
 if(game.startsWith("Let's Go")){const first={"Brock":[[74,11],[95,12]],"Misty":[[54,18],[121,19]],"Lt. Surge":[[100,25],[81,25],[26,26]],"Erika":[[114,33],[70,33],[45,34]],"Koga":[[110,43],[89,43],[42,43],[49,44]],"Sabrina":[[122,43],[80,43],[124,43],[65,44]],"Lorelei":[[87,51],[124,51],[91,51],[80,51],[131,52]],"Bruno":[[95,52],[106,52],[107,52],[62,52],[68,53]],"Agatha":[[24,53],[94,53],[42,53],[110,53],[94,54]],"Lance":[[117,54],[142,54],[130,54],[6,54],[149,55]]},rem={"Brock":[[95,56],[141,56],[139,56],[142,56],[76,57]],"Misty":[[55,56],[87,56],[121,56],[134,56],[130,57]],"Lt. Surge":[[101,56],[135,56],[125,56],[82,56],[26,57]],"Erika":[[114,56],[47,56],[71,56],[103,56],[45,57]],"Koga":[[73,56],[42,56],[110,56],[49,56],[89,57]],"Sabrina":[[122,56],[124,56],[97,56],[80,56],[65,57]]},source='https://pokemondb.net/lets-go-pikachu-eevee/gymleaders-elitefour';if(trainer.name==='Trace'){const t=[[18,56],[45,56],[105,56],[78,56],[80,56],[game.endsWith('Pikachu')?135:26,57]];return [{label:'First battle',team:t,source},{label:'Rematch',team:t.map(([id,lv])=>[id,lv+10]),source}];}const t=first[trainer.name];return t?[{label:'First battle',team:t,source},...(rem[trainer.name]?[{label:'Rematch',team:rem[trainer.name],source}]:[])]:[];}
 if(['Red','Blue','Yellow'].includes(game)){const y=game==='Yellow',source=y?SOURCES.yellow:SOURCES.rb;if(trainer.name==='Blue'&&trainer.role==='Champion')return y?Object.entries(yellowChampion).map(([n,team])=>({label:'Rival Eevee evolves into '+n,team,source})):['Bulbasaur','Charmander','Squirtle'].map(starter=>({label:'Your starter: '+starter,team:champion(starter,false).map(([id,lv])=>[id,lv+2]),source}));const team=(y?yellow:rb)[trainer.name];return team?[{label:'First battle',team,source}]:[];}
 if(!['FireRed','LeafGreen'].includes(game))return [];if(trainer.name==='Blue'&&trainer.role==='Champion')return ['Bulbasaur','Charmander','Squirtle'].flatMap(starter=>[false,true].map(rem=>({label:(rem?'Rematch':'First battle')+' · Your starter: '+starter,team:champion(starter,rem),source:SOURCES.frlg})));const first=frlg[trainer.name];return first?[{label:'First battle',team:first,source:SOURCES.frlg},...(rematch[trainer.name]?[{label:'Rematch',team:rematch[trainer.name],source:SOURCES.frlg}]:[])]:[];}
export function portrait(game,t){if(['Red','Blue','Yellow'].includes(game)&&t.name==='Brock')return 'https://img.pokemondb.net/sprites/trainers/red-blue/brock.png';return ['FireRed','LeafGreen'].includes(game)&&([...Object.keys(frlg),'Blue'].includes(t.name))?'https://img.pokemondb.net/sprites/trainers/firered-leafgreen/'+slug(t.name)+'.png':'';}
const isJohto=g=>REGION_GAMES.Johto.includes(g);
export function profile(region,game){
 if(!REGION_GAMES[region]?.includes(game))return null;
 let targets=({Kanto:kanto,Johto:johto,Hoenn:hoenn,Sinnoh:sinnoh,Unova:unova,Kalos:kalos,Alola:alola,Galar:galar,Hisui:hisui,Paldea:paldea,'Blueberry Academy':blueberry,Lumiose:zaGoals})[region].map(x=>({...x}));
 let opponents=(region==='Kanto'?(isJohto(game)?[]:original):region==='Johto'?johtoLeague:standardLeague[region]||[]).map(x=>[...x]);
 let completion='Championship Certificate',condition='Confirm you defeated the League and became Champion.';
 if(region==='Kanto'&&isJohto(game)){targets[4].name='Janine';targets[6].town='Seafoam Islands';targets[7].name='Blue';targets[7].type='Mixed';completion='Kanto Badge Tour Certificate';condition='Confirm completion of your Kanto postgame badge tour (not a second League title).';}
 if(region==='Kanto'&&game.startsWith("Let's Go"))opponents.at(-1)[0]='Trace';
 if(region==='Hoenn'&&game==='Emerald'){targets[7].name='Juan';opponents.at(-1)[0]='Wallace';opponents.at(-1)[1]='Water';}
 if(region==='Sinnoh'&&game==='Platinum')targets=[targets[0],targets[1],targets[4],targets[2],targets[3],...targets.slice(5)];
 if(region==='Unova'){if(game.endsWith('2')){targets=[gym('Cheren','Aspertia City','Normal','Basic'),gym('Roxie','Virbank City','Poison','Toxic'),...targets.slice(2,6),targets[7],gym('Marlon','Humilau City','Water','Wave')];opponents.at(-1)[0]='Iris';opponents.at(-1)[1]='Dragon';}else{if(game==='White')targets[7].name='Iris';condition='Confirm League Champion victory against Alder in the postgame.';}}
 if(region==='Galar'&&game==='Shield'){targets[3]=gym('Allister','Stow-on-Side','Ghost','Ghost');targets[5]=gym('Melony','Circhester','Ice','Ice');opponents=opponents.map(x=>x[0]==='Bea'?['Allister','Ghost','Champion Cup']:x);}
 if(region==='Alola'){if(game.startsWith('Ultra')){opponents[0]=['Molayne','Steel'];opponents.at(-1)[0]='Hau';}condition='Confirm completion of the island challenge and first League victory. Grand trials are tracked here; individual trials are not yet indexed.';}
 if(region==='Hisui'){completion='Hisui Adventure Certificate';condition='Confirm main story completion after the Noble encounters. This is not a League title.';}
 if(region==='Lumiose'){completion='Z-A Royale Certificate';condition='Confirm Rank A and your chosen story completion milestone. Not a Gym League title.';}
 if(region==='Blueberry Academy'){completion='BB League Certificate';condition='Confirm victory over the BB League Champion after all four Elite Trials.';}
 if(region==='Paldea')condition='Confirm Champion Assessment victory and your Champion rank.';
 return {region,game,targets,opponents:league(opponents),completion,condition,traditional:targets.every(t=>t.role==='Gym Leader'),partial:region==='Alola'||region==='Lumiose',source:region==='Alola'?SOURCES.alola:region==='Hisui'?SOURCES.hisui:region==='Lumiose'?SOURCES.za:SOURCES.gyms};
}
