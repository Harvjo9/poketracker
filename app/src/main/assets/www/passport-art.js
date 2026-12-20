// Original trainer and team artwork references; not derived or redrawn.
const TRAINER_ROOT='https://play.pokemonshowdown.com/sprites/trainers/';
const ARCHIVE_ROOT='https://archives.bulbagarden.net/media/upload/';
export const AVATARS=[
 ['red','Red','red-gen3.png'],['ethan','Ethan','ethan.png'],['lyra','Lyra','lyra.png'],
 ['brendan','Brendan','brendan-gen3.png'],['may','May','may-gen3rs.png'],
 ['lucas','Lucas','lucas.png'],['dawn','Dawn','dawn.png'],
 ['leaf','Leaf','leaf.png'],['kris','Kris','kris.png'],['hilbert','Hilbert','hilbert.png'],['hilda','Hilda','hilda.png'],
 ['nate','Nate','nate.png'],['rosa','Rosa','rosa.png'],['calem','Calem','calem.png'],['serena','Serena','serena.png'],
 ['elio','Elio','elio.png'],['selene','Selene','selene.png'],['victor','Victor','victor.png'],['gloria','Gloria','gloria.png'],
 ['rei','Rei','rei.png'],['akari','Akari','akari.png'],['florian','Florian','florian.png'],['juliana','Juliana','juliana.png']
].map(([id,name,file])=>({id,name,url:TRAINER_ROOT+file,local:'./assets/passport-art/avatar-'+id+'.png'}));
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
