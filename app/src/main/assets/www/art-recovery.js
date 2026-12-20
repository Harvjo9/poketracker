// Alternate delivery source for the exact same PokeAPI sprite path/revision.
// Never substitute another form, gender, or shiny identity.
const RAW_PREFIX='https://raw.githubusercontent.com/PokeAPI/sprites/';
const CDN_PREFIX='https://cdn.jsdelivr.net/gh/PokeAPI/sprites@';
export function artworkMirror(url){
 if(typeof url!=='string'||!url.startsWith(RAW_PREFIX))return null;
 const tail=url.slice(RAW_PREFIX.length);
 const match=tail.match(/^([A-Za-z0-9._-]+)\/(sprites\/[A-Za-z0-9._\/-]+\.(?:png|gif|webp|jpg|jpeg))$/i);
 if(!match||match[2].split('/').some(p=>p==='..'||p==='.'||!p))return null;
 return CDN_PREFIX+match[1]+'/'+match[2];
}
export function nextArtworkSource(current,remaining=''){
 const mirror=artworkMirror(current);
 if(mirror)return {next:mirror,remaining};
 const queue=String(remaining||'').split('|').filter(Boolean);
 return {next:queue.shift()||null,remaining:queue.join('|')};
}
