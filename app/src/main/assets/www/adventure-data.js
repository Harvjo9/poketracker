// Curated factual progression directory, December 2026. Missing teams/artwork are explicit.
export const SOURCES={
 gyms:'https://bulbapedia.bulbagarden.net/wiki/Gym',
 elite:'https://bulbapedia.bulbagarden.net/wiki/Elite_Four',
 badges:'https://bulbapedia.bulbagarden.net/wiki/Badge',
 trainerSprites:'https://play.pokemonshowdown.com/sprites/trainers/',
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
// Existing reference images, linked by their exact archive filename. Regional names are kept separate.
const ARCHIVE_ART="https://archives.bulbagarden.net/media/upload/";
const badgeFiles={
  "Kanto": {
    "Boulder Badge": "d/dd/Boulder_Badge.png",
    "Cascade Badge": "9/9c/Cascade_Badge.png",
    "Thunder Badge": "a/a6/Thunder_Badge.png",
    "Rainbow Badge": "b/b5/Rainbow_Badge.png",
    "Soul Badge": "7/7d/Soul_Badge.png",
    "Marsh Badge": "6/6b/Marsh_Badge.png",
    "Volcano Badge": "1/12/Volcano_Badge.png",
    "Earth Badge": "7/78/Earth_Badge.png"
  },
  "Johto": {
    "Zephyr Badge": "4/4a/Zephyr_Badge.png",
    "Hive Badge": "0/08/Hive_Badge.png",
    "Plain Badge": "a/a7/Plain_Badge.png",
    "Fog Badge": "4/48/Fog_Badge.png",
    "Storm Badge": "b/b9/Storm_Badge.png",
    "Mineral Badge": "7/7b/Mineral_Badge.png",
    "Glacier Badge": "e/e6/Glacier_Badge.png",
    "Rising Badge": "5/58/Rising_Badge.png"
  },
  "Hoenn": {
    "Stone Badge": "6/63/Stone_Badge.png",
    "Knuckle Badge": "9/97/Knuckle_Badge.png",
    "Dynamo Badge": "3/34/Dynamo_Badge.png",
    "Heat Badge": "c/c4/Heat_Badge.png",
    "Balance Badge": "6/63/Balance_Badge.png",
    "Feather Badge": "6/62/Feather_Badge.png",
    "Mind Badge": "c/cc/Mind_Badge.png",
    "Rain Badge": "9/9b/Rain_Badge.png"
  },
  "Sinnoh": {
    "Coal Badge": "0/0b/Coal_Badge.png",
    "Forest Badge": "8/8c/Forest_Badge.png",
    "Cobble Badge": "2/27/Cobble_Badge.png",
    "Fen Badge": "1/13/Fen_Badge.png",
    "Relic Badge": "2/28/Relic_Badge.png",
    "Mine Badge": "f/fe/Mine_Badge.png",
    "Icicle Badge": "0/09/Icicle_Badge.png",
    "Beacon Badge": "0/0c/Beacon_Badge.png"
  },
  "Unova": {
    "Trio Badge": "7/74/Trio_Badge.png",
    "Basic Badge": "8/85/Basic_Badge.png",
    "Insect Badge": "8/8a/Insect_Badge.png",
    "Bolt Badge": "5/5b/Bolt_Badge.png",
    "Quake Badge": "2/29/Quake_Badge.png",
    "Jet Badge": "9/9c/Jet_Badge.png",
    "Freeze Badge": "a/ac/Freeze_Badge.png",
    "Legend Badge": "c/c0/Legend_Badge.png",
    "Toxic Badge": "3/3e/Toxic_Badge.png",
    "Wave Badge": "0/00/Wave_Badge.png"
  },
  "Kalos": {
    "Bug Badge": "a/a5/Bug_Badge.png",
    "Cliff Badge": "3/39/Cliff_Badge.png",
    "Rumble Badge": "d/d4/Rumble_Badge.png",
    "Plant Badge": "7/7d/Plant_Badge.png",
    "Voltage Badge": "f/fc/Voltage_Badge.png",
    "Fairy Badge": "d/d1/Fairy_Badge.png",
    "Psychic Badge": "1/13/Psychic_Badge.png",
    "Iceberg Badge": "8/84/Iceberg_Badge.png"
  },
  "Galar": {
    "Grass Badge": "0/00/Grass_Badge.png",
    "Water Badge": "7/7a/Water_Badge.png",
    "Fire Badge": "c/cc/Fire_Badge.png",
    "Fighting Badge": "2/20/Fighting_Badge.png",
    "Fairy Badge": "e/e3/GalarFairy_Badge.png",
    "Rock Badge": "3/3e/Rock_Badge.png",
    "Dark Badge": "4/4d/Dark_Badge.png",
    "Dragon Badge": "2/27/Dragon_Badge.png",
    "Ghost Badge": "3/30/Ghost_Badge.png",
    "Ice Badge": "4/43/Ice_Badge.png"
  },
  "Paldea": {
    "Bug Badge": "9/95/SVbadge_VictoryRoad_Bug.png",
    "Grass Badge": "a/ac/SVbadge_VictoryRoad_Grass.png",
    "Electric Badge": "f/ff/SVbadge_VictoryRoad_Electric.png",
    "Water Badge": "4/4f/SVbadge_VictoryRoad_Water.png",
    "Normal Badge": "d/d6/SVbadge_VictoryRoad_Normal.png",
    "Ghost Badge": "4/4c/SVbadge_VictoryRoad_Ghost.png",
    "Psychic Badge": "2/2d/SVbadge_VictoryRoad_Psychic.png",
    "Ice Badge": "4/46/SVbadge_VictoryRoad_Ice.png"
  },
  "Alola": {
    "Fightinium Z": "0/08/Dream_Fightinium_Z_Sprite.png",
    "Rockium Z": "9/9b/Dream_Rockium_Z_Sprite.png",
    "Darkinium Z": "1/1e/Dream_Darkinium_Z_Sprite.png",
    "Groundium Z": "7/7e/Dream_Groundium_Z_Sprite.png"
  }
};
const portraitFiles={
  "HeartGold": {
    "Blaine": "thumb/2/22/HeartGold_SoulSilver_Blaine.png/160px-HeartGold_SoulSilver_Blaine.png",
    "Blue": "thumb/8/84/HeartGold_SoulSilver_Blue.png/160px-HeartGold_SoulSilver_Blue.png",
    "Brock": "thumb/7/7b/HeartGold_SoulSilver_Brock.png/160px-HeartGold_SoulSilver_Brock.png",
    "Bruno": "thumb/1/1b/HeartGold_SoulSilver_Bruno.png/160px-HeartGold_SoulSilver_Bruno.png",
    "Bugsy": "thumb/6/6b/HeartGold_SoulSilver_Bugsy.png/160px-HeartGold_SoulSilver_Bugsy.png",
    "Chuck": "thumb/b/bd/HeartGold_SoulSilver_Chuck.png/160px-HeartGold_SoulSilver_Chuck.png",
    "Clair": "thumb/f/fe/HeartGold_SoulSilver_Clair.png/160px-HeartGold_SoulSilver_Clair.png",
    "Erika": "thumb/4/4a/HeartGold_SoulSilver_Erika.png/160px-HeartGold_SoulSilver_Erika.png",
    "Falkner": "thumb/e/e0/HeartGold_SoulSilver_Falkner.png/160px-HeartGold_SoulSilver_Falkner.png",
    "Janine": "thumb/9/9a/HeartGold_SoulSilver_Janine.png/160px-HeartGold_SoulSilver_Janine.png",
    "Jasmine": "thumb/b/b3/HeartGold_SoulSilver_Jasmine.png/160px-HeartGold_SoulSilver_Jasmine.png",
    "Karen": "thumb/4/4b/HeartGold_SoulSilver_Karen.png/160px-HeartGold_SoulSilver_Karen.png",
    "Koga": "thumb/f/fc/HeartGold_SoulSilver_Koga.png/160px-HeartGold_SoulSilver_Koga.png",
    "Lance": "thumb/f/f5/HeartGold_SoulSilver_Lance.png/160px-HeartGold_SoulSilver_Lance.png",
    "Lt. Surge": "thumb/8/8f/HeartGold_SoulSilver_Lt_Surge.png/160px-HeartGold_SoulSilver_Lt_Surge.png",
    "Misty": "thumb/a/a2/HeartGold_SoulSilver_Misty.png/160px-HeartGold_SoulSilver_Misty.png",
    "Morty": "thumb/1/1c/HeartGold_SoulSilver_Morty.png/160px-HeartGold_SoulSilver_Morty.png",
    "Pryce": "thumb/0/02/HeartGold_SoulSilver_Pryce.png/160px-HeartGold_SoulSilver_Pryce.png",
    "Sabrina": "thumb/6/65/HeartGold_SoulSilver_Sabrina.png/160px-HeartGold_SoulSilver_Sabrina.png",
    "Whitney": "thumb/e/e1/HeartGold_SoulSilver_Whitney.png/160px-HeartGold_SoulSilver_Whitney.png",
    "Will": "thumb/8/80/HeartGold_SoulSilver_Will.png/160px-HeartGold_SoulSilver_Will.png"
  },
  "SoulSilver": {
    "Blaine": "thumb/2/22/HeartGold_SoulSilver_Blaine.png/160px-HeartGold_SoulSilver_Blaine.png",
    "Blue": "thumb/8/84/HeartGold_SoulSilver_Blue.png/160px-HeartGold_SoulSilver_Blue.png",
    "Brock": "thumb/7/7b/HeartGold_SoulSilver_Brock.png/160px-HeartGold_SoulSilver_Brock.png",
    "Bruno": "thumb/1/1b/HeartGold_SoulSilver_Bruno.png/160px-HeartGold_SoulSilver_Bruno.png",
    "Bugsy": "thumb/6/6b/HeartGold_SoulSilver_Bugsy.png/160px-HeartGold_SoulSilver_Bugsy.png",
    "Chuck": "thumb/b/bd/HeartGold_SoulSilver_Chuck.png/160px-HeartGold_SoulSilver_Chuck.png",
    "Clair": "thumb/f/fe/HeartGold_SoulSilver_Clair.png/160px-HeartGold_SoulSilver_Clair.png",
    "Erika": "thumb/4/4a/HeartGold_SoulSilver_Erika.png/160px-HeartGold_SoulSilver_Erika.png",
    "Falkner": "thumb/e/e0/HeartGold_SoulSilver_Falkner.png/160px-HeartGold_SoulSilver_Falkner.png",
    "Janine": "thumb/9/9a/HeartGold_SoulSilver_Janine.png/160px-HeartGold_SoulSilver_Janine.png",
    "Jasmine": "thumb/b/b3/HeartGold_SoulSilver_Jasmine.png/160px-HeartGold_SoulSilver_Jasmine.png",
    "Karen": "thumb/4/4b/HeartGold_SoulSilver_Karen.png/160px-HeartGold_SoulSilver_Karen.png",
    "Koga": "thumb/f/fc/HeartGold_SoulSilver_Koga.png/160px-HeartGold_SoulSilver_Koga.png",
    "Lance": "thumb/f/f5/HeartGold_SoulSilver_Lance.png/160px-HeartGold_SoulSilver_Lance.png",
    "Lt. Surge": "thumb/8/8f/HeartGold_SoulSilver_Lt_Surge.png/160px-HeartGold_SoulSilver_Lt_Surge.png",
    "Misty": "thumb/a/a2/HeartGold_SoulSilver_Misty.png/160px-HeartGold_SoulSilver_Misty.png",
    "Morty": "thumb/1/1c/HeartGold_SoulSilver_Morty.png/160px-HeartGold_SoulSilver_Morty.png",
    "Pryce": "thumb/0/02/HeartGold_SoulSilver_Pryce.png/160px-HeartGold_SoulSilver_Pryce.png",
    "Sabrina": "thumb/6/65/HeartGold_SoulSilver_Sabrina.png/160px-HeartGold_SoulSilver_Sabrina.png",
    "Whitney": "thumb/e/e1/HeartGold_SoulSilver_Whitney.png/160px-HeartGold_SoulSilver_Whitney.png",
    "Will": "thumb/8/80/HeartGold_SoulSilver_Will.png/160px-HeartGold_SoulSilver_Will.png"
  },
  "Omega Ruby": {
    "Brawly": "thumb/2/23/Omega_Ruby_Alpha_Sapphire_Brawly.png/160px-Omega_Ruby_Alpha_Sapphire_Brawly.png",
    "Drake": "thumb/3/3e/Omega_Ruby_Alpha_Sapphire_Drake.png/160px-Omega_Ruby_Alpha_Sapphire_Drake.png",
    "Flannery": "thumb/b/ba/Omega_Ruby_Alpha_Sapphire_Flannery.png/160px-Omega_Ruby_Alpha_Sapphire_Flannery.png",
    "Glacia": "thumb/3/3c/Omega_Ruby_Alpha_Sapphire_Glacia.png/160px-Omega_Ruby_Alpha_Sapphire_Glacia.png",
    "Tate and Liza": "thumb/0/09/Omega_Ruby_Alpha_Sapphire_Liza_%26_Tate.png/160px-Omega_Ruby_Alpha_Sapphire_Liza_%26_Tate.png",
    "Norman": "thumb/0/05/Omega_Ruby_Alpha_Sapphire_Norman.png/160px-Omega_Ruby_Alpha_Sapphire_Norman.png",
    "Phoebe": "thumb/f/f8/Omega_Ruby_Alpha_Sapphire_Phoebe.png/160px-Omega_Ruby_Alpha_Sapphire_Phoebe.png",
    "Roxanne": "thumb/b/bd/Omega_Ruby_Alpha_Sapphire_Roxanne.png/160px-Omega_Ruby_Alpha_Sapphire_Roxanne.png",
    "Sidney": "thumb/f/fa/Omega_Ruby_Alpha_Sapphire_Sidney.png/160px-Omega_Ruby_Alpha_Sapphire_Sidney.png",
    "Steven": "thumb/3/3f/Omega_Ruby_Alpha_Sapphire_Steven.png/160px-Omega_Ruby_Alpha_Sapphire_Steven.png",
    "Wallace": "thumb/e/e5/Omega_Ruby_Alpha_Sapphire_Wallace.png/160px-Omega_Ruby_Alpha_Sapphire_Wallace.png",
    "Wattson": "thumb/a/a0/Omega_Ruby_Alpha_Sapphire_Wattson.png/160px-Omega_Ruby_Alpha_Sapphire_Wattson.png",
    "Winona": "thumb/9/96/Omega_Ruby_Alpha_Sapphire_Winona.png/160px-Omega_Ruby_Alpha_Sapphire_Winona.png"
  },
  "Alpha Sapphire": {
    "Brawly": "thumb/2/23/Omega_Ruby_Alpha_Sapphire_Brawly.png/160px-Omega_Ruby_Alpha_Sapphire_Brawly.png",
    "Drake": "thumb/3/3e/Omega_Ruby_Alpha_Sapphire_Drake.png/160px-Omega_Ruby_Alpha_Sapphire_Drake.png",
    "Flannery": "thumb/b/ba/Omega_Ruby_Alpha_Sapphire_Flannery.png/160px-Omega_Ruby_Alpha_Sapphire_Flannery.png",
    "Glacia": "thumb/3/3c/Omega_Ruby_Alpha_Sapphire_Glacia.png/160px-Omega_Ruby_Alpha_Sapphire_Glacia.png",
    "Tate and Liza": "thumb/0/09/Omega_Ruby_Alpha_Sapphire_Liza_%26_Tate.png/160px-Omega_Ruby_Alpha_Sapphire_Liza_%26_Tate.png",
    "Norman": "thumb/0/05/Omega_Ruby_Alpha_Sapphire_Norman.png/160px-Omega_Ruby_Alpha_Sapphire_Norman.png",
    "Phoebe": "thumb/f/f8/Omega_Ruby_Alpha_Sapphire_Phoebe.png/160px-Omega_Ruby_Alpha_Sapphire_Phoebe.png",
    "Roxanne": "thumb/b/bd/Omega_Ruby_Alpha_Sapphire_Roxanne.png/160px-Omega_Ruby_Alpha_Sapphire_Roxanne.png",
    "Sidney": "thumb/f/fa/Omega_Ruby_Alpha_Sapphire_Sidney.png/160px-Omega_Ruby_Alpha_Sapphire_Sidney.png",
    "Steven": "thumb/3/3f/Omega_Ruby_Alpha_Sapphire_Steven.png/160px-Omega_Ruby_Alpha_Sapphire_Steven.png",
    "Wallace": "thumb/e/e5/Omega_Ruby_Alpha_Sapphire_Wallace.png/160px-Omega_Ruby_Alpha_Sapphire_Wallace.png",
    "Wattson": "thumb/a/a0/Omega_Ruby_Alpha_Sapphire_Wattson.png/160px-Omega_Ruby_Alpha_Sapphire_Wattson.png",
    "Winona": "thumb/9/96/Omega_Ruby_Alpha_Sapphire_Winona.png/160px-Omega_Ruby_Alpha_Sapphire_Winona.png"
  },
  "Diamond": {
    "Aaron": "thumb/b/bc/Diamond_Pearl_Aaron.png/160px-Diamond_Pearl_Aaron.png",
    "Bertha": "thumb/5/5e/Diamond_Pearl_Bertha.png/160px-Diamond_Pearl_Bertha.png",
    "Byron": "thumb/2/25/Diamond_Pearl_Byron.png/160px-Diamond_Pearl_Byron.png",
    "Candice": "thumb/1/1a/Diamond_Pearl_Candice.png/160px-Diamond_Pearl_Candice.png",
    "Crasher Wake": "thumb/a/a1/Diamond_Pearl_Crasher_Wake.png/160px-Diamond_Pearl_Crasher_Wake.png",
    "Cynthia": "thumb/3/38/Diamond_Pearl_Cynthia.png/160px-Diamond_Pearl_Cynthia.png",
    "Fantina": "thumb/e/ef/Diamond_Pearl_Fantina.png/160px-Diamond_Pearl_Fantina.png",
    "Flint": "thumb/a/a8/Diamond_Pearl_Flint.png/160px-Diamond_Pearl_Flint.png",
    "Gardenia": "thumb/e/e9/Diamond_Pearl_Gardenia.png/160px-Diamond_Pearl_Gardenia.png",
    "Lucian": "thumb/e/e1/Diamond_Pearl_Lucian.png/160px-Diamond_Pearl_Lucian.png",
    "Maylene": "thumb/1/15/Diamond_Pearl_Maylene.png/160px-Diamond_Pearl_Maylene.png",
    "Roark": "thumb/8/86/Diamond_Pearl_Roark.png/160px-Diamond_Pearl_Roark.png",
    "Volkner": "thumb/8/83/Diamond_Pearl_Volkner.png/160px-Diamond_Pearl_Volkner.png"
  },
  "Pearl": {
    "Aaron": "thumb/b/bc/Diamond_Pearl_Aaron.png/160px-Diamond_Pearl_Aaron.png",
    "Bertha": "thumb/5/5e/Diamond_Pearl_Bertha.png/160px-Diamond_Pearl_Bertha.png",
    "Byron": "thumb/2/25/Diamond_Pearl_Byron.png/160px-Diamond_Pearl_Byron.png",
    "Candice": "thumb/1/1a/Diamond_Pearl_Candice.png/160px-Diamond_Pearl_Candice.png",
    "Crasher Wake": "thumb/a/a1/Diamond_Pearl_Crasher_Wake.png/160px-Diamond_Pearl_Crasher_Wake.png",
    "Cynthia": "thumb/3/38/Diamond_Pearl_Cynthia.png/160px-Diamond_Pearl_Cynthia.png",
    "Fantina": "thumb/e/ef/Diamond_Pearl_Fantina.png/160px-Diamond_Pearl_Fantina.png",
    "Flint": "thumb/a/a8/Diamond_Pearl_Flint.png/160px-Diamond_Pearl_Flint.png",
    "Gardenia": "thumb/e/e9/Diamond_Pearl_Gardenia.png/160px-Diamond_Pearl_Gardenia.png",
    "Lucian": "thumb/e/e1/Diamond_Pearl_Lucian.png/160px-Diamond_Pearl_Lucian.png",
    "Maylene": "thumb/1/15/Diamond_Pearl_Maylene.png/160px-Diamond_Pearl_Maylene.png",
    "Roark": "thumb/8/86/Diamond_Pearl_Roark.png/160px-Diamond_Pearl_Roark.png",
    "Volkner": "thumb/8/83/Diamond_Pearl_Volkner.png/160px-Diamond_Pearl_Volkner.png"
  },
  "Platinum": {
    "Aaron": "thumb/b/bc/Diamond_Pearl_Aaron.png/160px-Diamond_Pearl_Aaron.png",
    "Bertha": "thumb/5/5e/Diamond_Pearl_Bertha.png/160px-Diamond_Pearl_Bertha.png",
    "Byron": "thumb/2/25/Diamond_Pearl_Byron.png/160px-Diamond_Pearl_Byron.png",
    "Candice": "thumb/1/1a/Diamond_Pearl_Candice.png/160px-Diamond_Pearl_Candice.png",
    "Crasher Wake": "thumb/a/a1/Diamond_Pearl_Crasher_Wake.png/160px-Diamond_Pearl_Crasher_Wake.png",
    "Cynthia": "thumb/3/38/Diamond_Pearl_Cynthia.png/160px-Diamond_Pearl_Cynthia.png",
    "Fantina": "thumb/e/ef/Diamond_Pearl_Fantina.png/160px-Diamond_Pearl_Fantina.png",
    "Flint": "thumb/a/a8/Diamond_Pearl_Flint.png/160px-Diamond_Pearl_Flint.png",
    "Gardenia": "thumb/e/e9/Diamond_Pearl_Gardenia.png/160px-Diamond_Pearl_Gardenia.png",
    "Lucian": "thumb/e/e1/Diamond_Pearl_Lucian.png/160px-Diamond_Pearl_Lucian.png",
    "Maylene": "thumb/1/15/Diamond_Pearl_Maylene.png/160px-Diamond_Pearl_Maylene.png",
    "Roark": "thumb/8/86/Diamond_Pearl_Roark.png/160px-Diamond_Pearl_Roark.png",
    "Volkner": "thumb/8/83/Diamond_Pearl_Volkner.png/160px-Diamond_Pearl_Volkner.png"
  },
  "Black": {
    "Alder": "thumb/7/71/Black_White_Alder.png/160px-Black_White_Alder.png",
    "Brycen": "thumb/b/b5/Black_White_Brycen.png/160px-Black_White_Brycen.png",
    "Burgh": "thumb/a/ae/Black_White_Burgh.png/160px-Black_White_Burgh.png",
    "Caitlin": "thumb/0/04/Black_White_Caitlin.png/160px-Black_White_Caitlin.png",
    "Cilan / Chili / Cress": "thumb/7/75/Black_White_Chili_Cilan_Cress.png/160px-Black_White_Chili_Cilan_Cress.png",
    "Clay": "thumb/d/d0/Black_White_Clay.png/160px-Black_White_Clay.png",
    "Drayden": "thumb/7/7a/Black_White_Drayden.png/160px-Black_White_Drayden.png",
    "Elesa": "thumb/e/e9/Black_White_Elesa.png/160px-Black_White_Elesa.png",
    "Grimsley": "thumb/8/8c/Black_White_Grimsley.png/160px-Black_White_Grimsley.png",
    "Iris": "thumb/e/eb/Black_White_Iris.png/160px-Black_White_Iris.png",
    "Lenora": "thumb/a/a6/Black_White_Lenora.png/160px-Black_White_Lenora.png",
    "Marshal": "thumb/1/18/Black_White_Marshal.png/160px-Black_White_Marshal.png",
    "Shauntal": "thumb/b/bf/Black_White_Shauntal.png/160px-Black_White_Shauntal.png"
  },
  "White": {
    "Alder": "thumb/7/71/Black_White_Alder.png/160px-Black_White_Alder.png",
    "Brycen": "thumb/b/b5/Black_White_Brycen.png/160px-Black_White_Brycen.png",
    "Burgh": "thumb/a/ae/Black_White_Burgh.png/160px-Black_White_Burgh.png",
    "Caitlin": "thumb/0/04/Black_White_Caitlin.png/160px-Black_White_Caitlin.png",
    "Cilan / Chili / Cress": "thumb/7/75/Black_White_Chili_Cilan_Cress.png/160px-Black_White_Chili_Cilan_Cress.png",
    "Clay": "thumb/d/d0/Black_White_Clay.png/160px-Black_White_Clay.png",
    "Drayden": "thumb/7/7a/Black_White_Drayden.png/160px-Black_White_Drayden.png",
    "Elesa": "thumb/e/e9/Black_White_Elesa.png/160px-Black_White_Elesa.png",
    "Grimsley": "thumb/8/8c/Black_White_Grimsley.png/160px-Black_White_Grimsley.png",
    "Iris": "thumb/e/eb/Black_White_Iris.png/160px-Black_White_Iris.png",
    "Lenora": "thumb/a/a6/Black_White_Lenora.png/160px-Black_White_Lenora.png",
    "Marshal": "thumb/1/18/Black_White_Marshal.png/160px-Black_White_Marshal.png",
    "Shauntal": "thumb/b/bf/Black_White_Shauntal.png/160px-Black_White_Shauntal.png"
  },
  "Scarlet": {
    "Amarys": "thumb/2/22/Scarlet_Violet_Amarys.png/160px-Scarlet_Violet_Amarys.png",
    "Brassius": "thumb/f/fd/Scarlet_Violet_Brassius.png/160px-Scarlet_Violet_Brassius.png",
    "Crispin": "thumb/2/2e/Scarlet_Violet_Crispin.png/160px-Scarlet_Violet_Crispin.png",
    "Drayton": "thumb/3/3b/Scarlet_Violet_Drayton.png/160px-Scarlet_Violet_Drayton.png",
    "Geeta": "thumb/9/98/Scarlet_Violet_Geeta.png/160px-Scarlet_Violet_Geeta.png",
    "Grusha": "thumb/0/01/Scarlet_Violet_Grusha.png/160px-Scarlet_Violet_Grusha.png",
    "Hassel": "thumb/e/ee/Scarlet_Violet_Hassel.png/160px-Scarlet_Violet_Hassel.png",
    "Iono": "thumb/0/00/Scarlet_Violet_Iono.png/160px-Scarlet_Violet_Iono.png",
    "Katy": "thumb/e/ef/Scarlet_Violet_Katy.png/160px-Scarlet_Violet_Katy.png",
    "Kieran": "thumb/e/e1/Scarlet_Violet_Kieran_The_Indigo_Disk.png/160px-Scarlet_Violet_Kieran_The_Indigo_Disk.png",
    "Kofu": "thumb/e/e3/Scarlet_Violet_Kofu.png/160px-Scarlet_Violet_Kofu.png",
    "Lacey": "thumb/8/83/Scarlet_Violet_Lacey.png/160px-Scarlet_Violet_Lacey.png",
    "Larry": "thumb/4/41/Scarlet_Violet_Larry.png/160px-Scarlet_Violet_Larry.png",
    "Nemona": "thumb/7/7f/Scarlet_Violet_Nemona.png/160px-Scarlet_Violet_Nemona.png",
    "Poppy": "thumb/7/70/Scarlet_Violet_Poppy.png/160px-Scarlet_Violet_Poppy.png",
    "Rika": "thumb/b/be/Scarlet_Violet_Rika.png/160px-Scarlet_Violet_Rika.png",
    "Ryme": "thumb/5/58/Scarlet_Violet_Ryme.png/160px-Scarlet_Violet_Ryme.png",
    "Tulip": "thumb/d/d1/Scarlet_Violet_Tulip.png/160px-Scarlet_Violet_Tulip.png"
  },
  "Violet": {
    "Amarys": "thumb/2/22/Scarlet_Violet_Amarys.png/160px-Scarlet_Violet_Amarys.png",
    "Brassius": "thumb/f/fd/Scarlet_Violet_Brassius.png/160px-Scarlet_Violet_Brassius.png",
    "Crispin": "thumb/2/2e/Scarlet_Violet_Crispin.png/160px-Scarlet_Violet_Crispin.png",
    "Drayton": "thumb/3/3b/Scarlet_Violet_Drayton.png/160px-Scarlet_Violet_Drayton.png",
    "Geeta": "thumb/9/98/Scarlet_Violet_Geeta.png/160px-Scarlet_Violet_Geeta.png",
    "Grusha": "thumb/0/01/Scarlet_Violet_Grusha.png/160px-Scarlet_Violet_Grusha.png",
    "Hassel": "thumb/e/ee/Scarlet_Violet_Hassel.png/160px-Scarlet_Violet_Hassel.png",
    "Iono": "thumb/0/00/Scarlet_Violet_Iono.png/160px-Scarlet_Violet_Iono.png",
    "Katy": "thumb/e/ef/Scarlet_Violet_Katy.png/160px-Scarlet_Violet_Katy.png",
    "Kieran": "thumb/e/e1/Scarlet_Violet_Kieran_The_Indigo_Disk.png/160px-Scarlet_Violet_Kieran_The_Indigo_Disk.png",
    "Kofu": "thumb/e/e3/Scarlet_Violet_Kofu.png/160px-Scarlet_Violet_Kofu.png",
    "Lacey": "thumb/8/83/Scarlet_Violet_Lacey.png/160px-Scarlet_Violet_Lacey.png",
    "Larry": "thumb/4/41/Scarlet_Violet_Larry.png/160px-Scarlet_Violet_Larry.png",
    "Nemona": "thumb/7/7f/Scarlet_Violet_Nemona.png/160px-Scarlet_Violet_Nemona.png",
    "Poppy": "thumb/7/70/Scarlet_Violet_Poppy.png/160px-Scarlet_Violet_Poppy.png",
    "Rika": "thumb/b/be/Scarlet_Violet_Rika.png/160px-Scarlet_Violet_Rika.png",
    "Ryme": "thumb/5/58/Scarlet_Violet_Ryme.png/160px-Scarlet_Violet_Ryme.png",
    "Tulip": "thumb/d/d1/Scarlet_Violet_Tulip.png/160px-Scarlet_Violet_Tulip.png"
  },
  "Legends: Arceus": {
    "Kleavor / Lian": "thumb/9/99/Legends_Arceus_Lian.png/160px-Legends_Arceus_Lian.png",
    "Hisuian Lilligant / Arezu": "thumb/f/f5/Legends_Arceus_Arezu.png/160px-Legends_Arceus_Arezu.png",
    "Hisuian Arcanine / Palina": "thumb/8/8d/Legends_Arceus_Palina.png/160px-Legends_Arceus_Palina.png",
    "Hisuian Electrode / Melli": "thumb/c/cb/Legends_Arceus_Melli.png/160px-Legends_Arceus_Melli.png",
    "Hisuian Avalugg / Gaeric": "thumb/8/80/Legends_Arceus_Gaeric.png/160px-Legends_Arceus_Gaeric.png",
    "Volo": "thumb/6/6d/Legends_Arceus_Volo.png/160px-Legends_Arceus_Volo.png"
  },
  "Sword": {
    "Nessa": "thumb/0/0e/Sword_Shield_Nessa.png/160px-Sword_Shield_Nessa.png"
  },
  "Shield": {
    "Nessa": "thumb/0/0e/Sword_Shield_Nessa.png/160px-Sword_Shield_Nessa.png"
  },
  "Sun": {
    "Hala": "thumb/0/08/Sun_Moon_Hala.png/160px-Sun_Moon_Hala.png"
  },
  "Moon": {
    "Hala": "thumb/0/08/Sun_Moon_Hala.png/160px-Sun_Moon_Hala.png"
  },
  "Ultra Sun": {
    "Hala": "thumb/0/08/Sun_Moon_Hala.png/160px-Sun_Moon_Hala.png"
  },
  "Ultra Moon": {
    "Hala": "thumb/0/08/Sun_Moon_Hala.png/160px-Sun_Moon_Hala.png"
  }
};
const nobleArtwork={'noble-kleavor':900,'noble-lilligant':10237,'noble-arcanine':10230,'noble-electrode':10232,'noble-avalugg':10243};
export function badgeArt(region,t){
 const path=badgeFiles[region]?.[t.badge];
 if(path)return ARCHIVE_ART+path;
 if(region==='Hisui'&&nobleArtwork[t.id])return 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/'+nobleArtwork[t.id]+'.png';
 if(region==='Blueberry Academy'&&portraitFiles.Scarlet[t.name])return ARCHIVE_ART+portraitFiles.Scarlet[t.name];
 return '';
}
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
// Character reference sprites from Pokémon Showdown's published trainer sprite directory.
// These are not guaranteed to be official or the exact selected game appearance.
const trainerReferences={"Red":{"Brock":"brock-gen1rb.png","Misty":"misty-gen1rb.png","Lt. Surge":"ltsurge-gen1rb.png","Erika":"erika-gen1rb.png","Koga":"koga-gen1rb.png","Sabrina":"sabrina-gen1rb.png","Blaine":"blaine-gen1rb.png","Giovanni":"giovanni-gen1rb.png","Lorelei":"lorelei-gen1rb.png","Bruno":"bruno-gen1rb.png","Agatha":"agatha-gen1rb.png","Lance":"lance-gen1rb.png","Blue":"blue-gen1rbchampion.png"},"Blue":{"Brock":"brock-gen1rb.png","Misty":"misty-gen1rb.png","Lt. Surge":"ltsurge-gen1rb.png","Erika":"erika-gen1rb.png","Koga":"koga-gen1rb.png","Sabrina":"sabrina-gen1rb.png","Blaine":"blaine-gen1rb.png","Giovanni":"giovanni-gen1rb.png","Lorelei":"lorelei-gen1rb.png","Bruno":"bruno-gen1rb.png","Agatha":"agatha-gen1rb.png","Lance":"lance-gen1rb.png","Blue":"blue-gen1rbchampion.png"},"Yellow":{"Brock":"brock-gen1.png","Misty":"misty-gen1.png","Lt. Surge":"ltsurge-gen1.png","Erika":"erika-gen1.png","Koga":"koga-gen1.png","Sabrina":"sabrina-gen1.png","Blaine":"blaine-gen1.png","Giovanni":"giovanni-gen1.png","Lorelei":"lorelei-gen1.png","Bruno":"bruno-gen1.png","Agatha":"agatha-gen1.png","Lance":"lance-gen1.png","Blue":"blue-gen1champion.png"},"FireRed":{"Brock":"brock-gen3.png","Misty":"misty-gen3.png","Lt. Surge":"ltsurge-gen3.png","Erika":"erika-gen3.png","Koga":"koga-gen3.png","Sabrina":"sabrina-gen3.png","Blaine":"blaine-gen3.png","Giovanni":"giovanni-gen3.png","Lorelei":"lorelei-gen3.png","Bruno":"bruno-gen3.png","Agatha":"agatha-gen3.png","Lance":"lance-gen3.png","Blue":"blue-gen3champion.png"},"LeafGreen":{"Brock":"brock-gen3.png","Misty":"misty-gen3.png","Lt. Surge":"ltsurge-gen3.png","Erika":"erika-gen3.png","Koga":"koga-gen3.png","Sabrina":"sabrina-gen3.png","Blaine":"blaine-gen3.png","Giovanni":"giovanni-gen3.png","Lorelei":"lorelei-gen3.png","Bruno":"bruno-gen3.png","Agatha":"agatha-gen3.png","Lance":"lance-gen3.png","Blue":"blue-gen3champion.png"},"Let's Go Pikachu":{"Brock":"brock-lgpe.png","Misty":"misty-lgpe.png","Lt. Surge":"ltsurge.png","Erika":"erika-lgpe.png","Koga":"koga-lgpe.png","Sabrina":"sabrina-lgpe.png","Blaine":"blaine-lgpe.png","Giovanni":"giovanni-lgpe.png","Lorelei":"lorelei-lgpe.png","Bruno":"bruno.png","Agatha":"agatha-lgpe.png","Lance":"lance-lgpe.png","Trace":"trace.png"},"Let's Go Eevee":{"Brock":"brock-lgpe.png","Misty":"misty-lgpe.png","Lt. Surge":"ltsurge.png","Erika":"erika-lgpe.png","Koga":"koga-lgpe.png","Sabrina":"sabrina-lgpe.png","Blaine":"blaine-lgpe.png","Giovanni":"giovanni-lgpe.png","Lorelei":"lorelei-lgpe.png","Bruno":"bruno.png","Agatha":"agatha-lgpe.png","Lance":"lance-lgpe.png","Trace":"trace.png"},"Gold":{"Brock":"brock-gen2.png","Misty":"misty-gen2.png","Lt. Surge":"ltsurge-gen2.png","Erika":"erika-gen2.png","Janine":"janine-gen2.png","Sabrina":"sabrina-gen2.png","Blaine":"blaine-gen2.png","Blue":"blue-gen2.png","Falkner":"falkner-gen2.png","Bugsy":"bugsy-gen2.png","Whitney":"whitney-gen2.png","Morty":"morty-gen2.png","Chuck":"chuck-gen2.png","Jasmine":"jasmine-gen2.png","Pryce":"pryce-gen2.png","Clair":"clair-gen2.png","Will":"will-gen2.png","Koga":"koga-gen2.png","Bruno":"bruno-gen2.png","Karen":"karen-gen2.png","Lance":"lance-gen2.png"},"Silver":{"Brock":"brock-gen2.png","Misty":"misty-gen2.png","Lt. Surge":"ltsurge-gen2.png","Erika":"erika-gen2.png","Janine":"janine-gen2.png","Sabrina":"sabrina-gen2.png","Blaine":"blaine-gen2.png","Blue":"blue-gen2.png","Falkner":"falkner-gen2.png","Bugsy":"bugsy-gen2.png","Whitney":"whitney-gen2.png","Morty":"morty-gen2.png","Chuck":"chuck-gen2.png","Jasmine":"jasmine-gen2.png","Pryce":"pryce-gen2.png","Clair":"clair-gen2.png","Will":"will-gen2.png","Koga":"koga-gen2.png","Bruno":"bruno-gen2.png","Karen":"karen-gen2.png","Lance":"lance-gen2.png"},"Crystal":{"Brock":"brock-gen2.png","Misty":"misty-gen2.png","Lt. Surge":"ltsurge-gen2.png","Erika":"erika-gen2.png","Janine":"janine-gen2.png","Sabrina":"sabrina-gen2.png","Blaine":"blaine-gen2.png","Blue":"blue-gen2.png","Falkner":"falkner-gen2.png","Bugsy":"bugsy-gen2.png","Whitney":"whitney-gen2.png","Morty":"morty-gen2.png","Chuck":"chuck-gen2.png","Jasmine":"jasmine-gen2.png","Pryce":"pryce-gen2.png","Clair":"clair-gen2.png","Will":"will-gen2.png","Koga":"koga-gen2.png","Bruno":"bruno-gen2.png","Karen":"karen-gen2.png","Lance":"lance-gen2.png"},"HeartGold":{"Brock":"brock.png","Misty":"misty.png","Lt. Surge":"ltsurge.png","Erika":"erika.png","Janine":"janine.png","Sabrina":"sabrina.png","Blue":"blue.png","Falkner":"falkner.png","Bugsy":"bugsy.png","Whitney":"whitney.png","Morty":"morty.png","Chuck":"chuck.png","Jasmine":"jasmine.png","Pryce":"pryce.png","Clair":"clair.png","Will":"will.png","Koga":"koga.png","Bruno":"bruno.png","Karen":"karen.png","Lance":"lance.png","Blaine":"blaine-gen2.png"},"SoulSilver":{"Brock":"brock.png","Misty":"misty.png","Lt. Surge":"ltsurge.png","Erika":"erika.png","Janine":"janine.png","Sabrina":"sabrina.png","Blue":"blue.png","Falkner":"falkner.png","Bugsy":"bugsy.png","Whitney":"whitney.png","Morty":"morty.png","Chuck":"chuck.png","Jasmine":"jasmine.png","Pryce":"pryce.png","Clair":"clair.png","Will":"will.png","Koga":"koga.png","Bruno":"bruno.png","Karen":"karen.png","Lance":"lance.png","Blaine":"blaine-gen2.png"},"Ruby":{"Roxanne":"roxanne-gen3.png","Brawly":"brawly-gen3.png","Wattson":"wattson-gen3.png","Flannery":"flannery-gen3.png","Norman":"norman-gen3.png","Winona":"winona-gen3.png","Tate and Liza":"tateandliza-gen3.png","Wallace":"wallace-gen3rs.png","Sidney":"sidney-gen3.png","Phoebe":"phoebe-gen3.png","Glacia":"glacia-gen3.png","Drake":"drake-gen3.png","Steven":"steven-gen3.png"},"Sapphire":{"Roxanne":"roxanne-gen3.png","Brawly":"brawly-gen3.png","Wattson":"wattson-gen3.png","Flannery":"flannery-gen3.png","Norman":"norman-gen3.png","Winona":"winona-gen3.png","Tate and Liza":"tateandliza-gen3.png","Wallace":"wallace-gen3rs.png","Sidney":"sidney-gen3.png","Phoebe":"phoebe-gen3.png","Glacia":"glacia-gen3.png","Drake":"drake-gen3.png","Steven":"steven-gen3.png"},"Emerald":{"Roxanne":"roxanne-gen3.png","Brawly":"brawly-gen3.png","Wattson":"wattson-gen3.png","Flannery":"flannery-gen3.png","Norman":"norman-gen3.png","Winona":"winona-gen3.png","Tate and Liza":"tateandliza-gen3.png","Juan":"juan-gen3.png","Sidney":"sidney-gen3.png","Phoebe":"phoebe-gen3.png","Glacia":"glacia-gen3.png","Drake":"drake-gen3.png","Wallace":"wallace-gen3.png"},"Omega Ruby":{"Roxanne":"roxanne-gen6.png","Brawly":"brawly-gen6.png","Wattson":"wattson.png","Flannery":"flannery-gen6.png","Norman":"norman-gen6.png","Winona":"winona-gen6.png","Tate and Liza":"tateandliza-gen6.png","Wallace":"wallace-gen6.png","Sidney":"sidney.png","Phoebe":"phoebe-gen6.png","Glacia":"glacia.png","Steven":"steven-gen6.png","Drake":"drake-gen3.png"},"Alpha Sapphire":{"Roxanne":"roxanne-gen6.png","Brawly":"brawly-gen6.png","Wattson":"wattson.png","Flannery":"flannery-gen6.png","Norman":"norman-gen6.png","Winona":"winona-gen6.png","Tate and Liza":"tateandliza-gen6.png","Wallace":"wallace-gen6.png","Sidney":"sidney.png","Phoebe":"phoebe-gen6.png","Glacia":"glacia.png","Steven":"steven-gen6.png","Drake":"drake-gen3.png"},"Diamond":{"Roark":"roark.png","Gardenia":"gardenia.png","Maylene":"maylene.png","Crasher Wake":"crasherwake.png","Fantina":"fantina.png","Byron":"byron.png","Candice":"candice.png","Volkner":"volkner.png","Aaron":"aaron.png","Bertha":"bertha.png","Flint":"flint.png","Lucian":"lucian.png","Cynthia":"cynthia-gen4.png"},"Pearl":{"Roark":"roark.png","Gardenia":"gardenia.png","Maylene":"maylene.png","Crasher Wake":"crasherwake.png","Fantina":"fantina.png","Byron":"byron.png","Candice":"candice.png","Volkner":"volkner.png","Aaron":"aaron.png","Bertha":"bertha.png","Flint":"flint.png","Lucian":"lucian.png","Cynthia":"cynthia-gen4.png"},"Platinum":{"Roark":"roark.png","Gardenia":"gardenia.png","Fantina":"fantina.png","Maylene":"maylene.png","Crasher Wake":"crasherwake.png","Byron":"byron.png","Candice":"candice.png","Volkner":"volkner.png","Aaron":"aaron.png","Bertha":"bertha.png","Flint":"flint.png","Lucian":"lucian.png","Cynthia":"cynthia-gen4.png"},"Brilliant Diamond":{"Roark":"roark.png","Gardenia":"gardenia.png","Maylene":"maylene.png","Crasher Wake":"crasherwake.png","Fantina":"fantina.png","Byron":"byron.png","Candice":"candice.png","Volkner":"volkner.png","Aaron":"aaron.png","Bertha":"bertha.png","Flint":"flint.png","Lucian":"lucian.png","Cynthia":"cynthia-gen4.png"},"Shining Pearl":{"Roark":"roark.png","Gardenia":"gardenia.png","Maylene":"maylene.png","Crasher Wake":"crasherwake.png","Fantina":"fantina.png","Byron":"byron.png","Candice":"candice.png","Volkner":"volkner.png","Aaron":"aaron.png","Bertha":"bertha.png","Flint":"flint.png","Lucian":"lucian.png","Cynthia":"cynthia-gen4.png"},"Black":{"Lenora":"lenora.png","Burgh":"burgh.png","Elesa":"elesa.png","Clay":"clay.png","Skyla":"skyla.png","Brycen":"brycen.png","Drayden":"drayden.png","Shauntal":"shauntal.png","Marshal":"marshal.png","Grimsley":"grimsley.png","Caitlin":"caitlin.png","Alder":"alder.png"},"White":{"Lenora":"lenora.png","Burgh":"burgh.png","Elesa":"elesa.png","Clay":"clay.png","Skyla":"skyla.png","Brycen":"brycen.png","Iris":"iris.png","Shauntal":"shauntal.png","Marshal":"marshal.png","Grimsley":"grimsley.png","Caitlin":"caitlin.png","Alder":"alder.png"},"Black 2":{"Cheren":"cheren-gen5bw2.png","Roxie":"roxie.png","Burgh":"burgh.png","Elesa":"elesa-gen5bw2.png","Clay":"clay.png","Skyla":"skyla.png","Drayden":"drayden.png","Marlon":"marlon.png","Shauntal":"shauntal.png","Marshal":"marshal.png","Grimsley":"grimsley.png","Caitlin":"caitlin.png","Iris":"iris-gen5bw2.png"},"White 2":{"Cheren":"cheren-gen5bw2.png","Roxie":"roxie.png","Burgh":"burgh.png","Elesa":"elesa-gen5bw2.png","Clay":"clay.png","Skyla":"skyla.png","Drayden":"drayden.png","Marlon":"marlon.png","Shauntal":"shauntal.png","Marshal":"marshal.png","Grimsley":"grimsley.png","Caitlin":"caitlin.png","Iris":"iris-gen5bw2.png"},"X":{"Viola":"viola.png","Grant":"grant.png","Korrina":"korrina.png","Ramos":"ramos.png","Clemont":"clemont.png","Valerie":"valerie.png","Olympia":"olympia.png","Wulfric":"wulfric.png","Malva":"malva.png","Siebold":"siebold.png","Wikstrom":"wikstrom.png","Drasna":"drasna.png","Diantha":"diantha.png"},"Y":{"Viola":"viola.png","Grant":"grant.png","Korrina":"korrina.png","Ramos":"ramos.png","Clemont":"clemont.png","Valerie":"valerie.png","Olympia":"olympia.png","Wulfric":"wulfric.png","Malva":"malva.png","Siebold":"siebold.png","Wikstrom":"wikstrom.png","Drasna":"drasna.png","Diantha":"diantha.png"},"Sun":{"Hala":"hala.png","Olivia":"olivia.png","Nanu":"nanu.png","Hapu":"hapu.png","Acerola":"acerola.png","Kahili":"kahili.png","Professor Kukui":"kukui.png"},"Moon":{"Hala":"hala.png","Olivia":"olivia.png","Nanu":"nanu.png","Hapu":"hapu.png","Acerola":"acerola.png","Kahili":"kahili.png","Professor Kukui":"kukui.png"},"Ultra Sun":{"Hala":"hala.png","Olivia":"olivia.png","Nanu":"nanu.png","Hapu":"hapu.png","Molayne":"molayne.png","Acerola":"acerola.png","Kahili":"kahili.png","Hau":"hau.png"},"Ultra Moon":{"Hala":"hala.png","Olivia":"olivia.png","Nanu":"nanu.png","Hapu":"hapu.png","Molayne":"molayne.png","Acerola":"acerola.png","Kahili":"kahili.png","Hau":"hau.png"},"Sword":{"Milo":"milo.png","Nessa":"nessa.png","Kabu":"kabu.png","Bea":"bea.png","Opal":"opal.png","Gordie":"gordie.png","Piers":"piers.png","Raihan":"raihan.png","Marnie":"marnie-league.png","Hop":"hop.png","Bede":"bede.png","Leon":"leon.png"},"Shield":{"Milo":"milo.png","Nessa":"nessa.png","Kabu":"kabu.png","Allister":"allister.png","Opal":"opal.png","Melony":"melony.png","Piers":"piers.png","Raihan":"raihan.png","Marnie":"marnie-league.png","Hop":"hop.png","Bede":"bede.png","Leon":"leon.png"},"Legends: Arceus":{"Kleavor / Lian":"lian.png","Hisuian Lilligant / Arezu":"arezu.png","Hisuian Arcanine / Palina":"palina.png","Hisuian Electrode / Melli":"melli.png","Hisuian Avalugg / Gaeric":"gaeric.png","Volo":"volo.png"},"Scarlet":{"Katy":"katy.png","Brassius":"brassius.png","Iono":"iono.png","Kofu":"kofu.png","Larry":"larry.png","Ryme":"ryme.png","Tulip":"tulip.png","Grusha":"grusha.png","Rika":"rika.png","Poppy":"poppy.png","Hassel":"hassel.png","Geeta":"geeta.png","Crispin":"crispin.png","Amarys":"amarys.png","Lacey":"lacey.png","Drayton":"drayton.png","Kieran":"kieran.png","Nemona":"nemona-s.png"},"Violet":{"Katy":"katy.png","Brassius":"brassius.png","Iono":"iono.png","Kofu":"kofu.png","Larry":"larry.png","Ryme":"ryme.png","Tulip":"tulip.png","Grusha":"grusha.png","Rika":"rika.png","Poppy":"poppy.png","Hassel":"hassel.png","Geeta":"geeta.png","Crispin":"crispin.png","Amarys":"amarys.png","Lacey":"lacey.png","Drayton":"drayton.png","Kieran":"kieran.png","Nemona":"nemona-v.png"},"Legends: Z-A":{}};
export function portraitReference(game,t){const f=trainerReferences[game]?.[t.name];if(f)return 'https://play.pokemonshowdown.com/sprites/trainers/'+f;const path=portraitFiles[game]?.[t.name];if(path?.startsWith('thumb/'))return ARCHIVE_ART+path.slice(6,path.lastIndexOf('/'));return '';}
export function portrait(game,t){const path=portraitFiles[game]?.[t.name];return path?ARCHIVE_ART+path:portraitReference(game,t);}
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
