import {REGION_GAMES,profile,portraitReference} from './adventure-data.js';
// Original trainer and team artwork references; not derived or redrawn.
const TRAINER_ROOT='https://play.pokemonshowdown.com/sprites/trainers/';
const ARCHIVE_ROOT='https://archives.bulbagarden.net/media/upload/';
const primary=[
 ['red','Red','red-gen3.png'],['ethan','Ethan','ethan.png'],['lyra','Lyra','lyra.png'],
 ['brendan','Brendan','brendan-gen3.png'],['may','May','may-gen3rs.png'],
 ['lucas','Lucas','lucas.png'],['dawn','Dawn','dawn.png'],
 ['leaf','Leaf','leaf.png'],['kris','Kris','kris.png'],['hilbert','Hilbert','hilbert.png'],['hilda','Hilda','hilda.png'],
 ['nate','Nate','nate.png'],['rosa','Rosa','rosa.png'],['calem','Calem','calem.png'],['serena','Serena','serena.png'],
 ['elio','Elio','elio.png'],['selene','Selene','selene.png'],['victor','Victor','victor.png'],['gloria','Gloria','gloria.png'],
 ['rei','Rei','rei.png'],['akari','Akari','akari.png'],['florian','Florian','florian-s.png'],['juliana','Juliana','juliana-s.png'],['chase','Chase','chase.png'],['elaine','Elaine','elaine.png'],['paxton','Paxton','paxton.png'],['harmony','Harmony','harmony.png'],['green','Green','green.png']
 ].map(([id,name,file])=>({id,name,url:TRAINER_ROOT+file,local:'./assets/passport-art/avatar-'+id+'.png',category:'Player characters'}));
const outfits=[
 ['red-gen1','Red · Yellow'],['red-gen1rb','Red · Red & Blue'],['red-gen2','Red · Gold & Silver'],['red-gen7','Red · Alola'],['red-lgpe','Red · Let’s Go'],
 ['leaf-gen3','Leaf · FireRed & LeafGreen'],['ethan-gen2','Ethan · Gold & Silver'],['ethan-gen2c','Ethan · Crystal'],['kris-gen2','Kris · Crystal'],
 ['brendan-gen3rs','Brendan · Ruby & Sapphire'],['brendan-e','Brendan · Emerald'],['brendan-rs','Brendan · ORAS'],['may-gen3','May · Emerald'],['may-e','May · Emerald outfit'],['may-rs','May · ORAS'],
 ['elio-usum','Elio · Ultra Sun & Ultra Moon'],['selene-usum','Selene · Ultra Sun & Ultra Moon'],
 ['victor-dojo','Victor · Dojo'],['victor-league','Victor · League'],['victor-tundra','Victor · Crown Tundra'],['gloria-dojo','Gloria · Dojo'],['gloria-league','Gloria · League'],['gloria-tundra','Gloria · Crown Tundra'],
 ['florian-bb','Florian · Blueberry Academy'],['florian-festival','Florian · Festival'],['juliana-bb','Juliana · Blueberry Academy'],['juliana-festival','Juliana · Festival'],
 ['rei-isekai','Rei · Modern outfit']
].map(([id,name])=>({id,name,url:TRAINER_ROOT+id+'.png',local:'./assets/passport-art/avatar-'+id+'.png',category:'Game outfits'}));
const rivals=[['blue','Blue'],['silver','Silver'],['barry','Barry'],['bianca','Bianca'],['cheren','Cheren'],['hugh','Hugh'],['shauna','Shauna'],['tierno','Tierno'],['trevor','Trevor'],['hau','Hau'],['gladion','Gladion'],['hop','Hop'],['bede','Bede'],['marnie','Marnie'],['nemona-s','Nemona'],['arven','Arven'],['penny','Penny'],['kieran','Kieran'],['carmine','Carmine'],['trace','Trace'],['taunie','Taunie'],['urbain','Urbain'],['spark','Spark'],['blanche','Blanche'],['candela','Candela']].map(([id,name])=>({id:'trainer-'+id,name,url:TRAINER_ROOT+id+'.png',local:'./assets/passport-art/avatar-trainer-'+id+'.png',category:'Rivals & other characters'}));
const listed=new Set([...primary,...outfits,...rivals].map(x=>x.url)),leaders=[];
for(const [region,games] of Object.entries(REGION_GAMES))for(const game of games){const p=profile(region,game);for(const t of [...p.targets,...p.opponents]){const url=portraitReference(game,t);if(!url.startsWith(TRAINER_ROOT)||listed.has(url))continue;listed.add(url);const id='leader-'+url.split('/').pop().replace(/\.png$/,'');leaders.push({id,name:t.name+' · '+game,url,local:'./assets/passport-art/avatar-'+id+'.png',category:region+' trainers'});}}
export const AVATARS=[...primary,...outfits,...rivals,...leaders];
export const GO_TEAMS=[
 {id:'mystic',name:'Team Mystic',color:'#287ac9',symbol:'❄',url:ARCHIVE_ROOT+'f/f4/Team_Mystic_emblem.png'},
 {id:'valor',name:'Team Valor',color:'#be3c48',symbol:'♨',url:ARCHIVE_ROOT+'e/e9/Team_Valor_emblem.png'},
 {id:'instinct',name:'Team Instinct',color:'#b48715',symbol:'ϟ',url:ARCHIVE_ROOT+'0/06/Team_Instinct_emblem.png'}
].map(t=>({...t,local:'./assets/passport-art/team-'+t.id+'.png'}));
export const LEGACY_AVATARS=['🧢','🎒','⚡','🌿','🔥','💧'];
export function normalizeAvatar(value){return AVATARS.some(x=>x.id===value)||LEGACY_AVATARS.includes(value)?value:'red';}
export function normalizeGoTeam(value){return GO_TEAMS.some(x=>x.id===value)?value:'';}
export const avatarFor=value=>AVATARS.find(x=>x.id===normalizeAvatar(value))||null;
export const goTeamFor=value=>GO_TEAMS.find(x=>x.id===normalizeGoTeam(value))||null;
