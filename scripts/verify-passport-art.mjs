import {AVAILABLE_PORTRAITS} from '../app/src/main/assets/www/passport-availability.js';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {AVATARS,GO_TEAMS,normalizeAvatar,normalizeGoTeam,avatarFor,goTeamFor} from '../app/src/main/assets/www/passport-art.js';
const memory=new Map();globalThis.localStorage={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,String(v)),removeItem:k=>memory.delete(k)};
const store=await import('../app/src/main/assets/www/store.js');
const a=await import('../app/src/main/assets/www/adventure.js');
const state=a.adventureState(),ctx={stats:()=>({done:0}),shiny:()=>0,render(){},notify:m=>assert.equal(m,'Passport saved.')};
assert.equal(avatarFor(undefined).id,'red');assert.equal(normalizeAvatar('♟'),'red');assert.equal(normalizeAvatar('🔥'),'🔥');
assert.deepEqual(GO_TEAMS.map(t=>t.id),['mystic','valor','instinct']);assert.equal(normalizeGoTeam('unknown'),'');
assert.equal(goTeamFor('mystic').url,'https://archives.bulbagarden.net/media/upload/f/f4/Team_Mystic_emblem.png');
assert.equal(goTeamFor('valor').url,'https://archives.bulbagarden.net/media/upload/e/e9/Team_Valor_emblem.png');
assert.equal(goTeamFor('instinct').url,'https://archives.bulbagarden.net/media/upload/0/06/Team_Instinct_emblem.png');
state.page='passport-edit';const picker=a.renderAdventure(state,ctx);
for(const av of AVATARS.filter(a=>!AVAILABLE_PORTRAITS||AVAILABLE_PORTRAITS.includes(a.id)||a.id==='red')){assert.ok(picker.includes(av.local));assert.ok(picker.includes(av.url));}
for(const t of GO_TEAMS){assert.ok(picker.includes(t.local));assert.ok(picker.includes(t.url));assert.ok(picker.includes('name="goTeam" value="'+t.id+'"'));}
store.set('adventure:passport',{name:'Joe',avatar:'♟',switchCode:'SW-1234-5678-9012',goCode:'1234 5678 9012',custom:'preserve'});
store.toggleCheck('main:25:Male');
globalThis.FormData=class{constructor(form){this.form=form}get(k){return this.form[k]??null;}};
for(const team of GO_TEAMS){
 a.adventureSubmit(state,'passport',{name:'Joe',avatar:'ethan',goTeam:team.id,switchCode:'SW-1234-5678-9012',goCode:'1234 5678 9012'},ctx);
 const saved=store.get('adventure:passport');assert.equal(saved.goTeam,team.id);assert.equal(saved.custom,'preserve');assert.equal(saved.avatar,'ethan');assert.equal(saved.switchCode,'SW-1234-5678-9012');assert.equal(saved.goCode,'1234 5678 9012');
 assert.equal(state.page,'passport');const html=a.renderAdventure(state,ctx);assert.ok(html.includes(team.local)&&html.includes(team.name)&&html.includes('avatar-ethan.png'));assert.ok(!html.includes('SW-1234-5678-9012'));assert.ok(store.checked('main:25:Male'));
}
a.adventureSubmit(state,'passport',{name:'Joe',avatar:'red',goTeam:''},ctx);assert.equal(store.get('adventure:passport').goTeam,'');
console.log('Passport portrait picker, three exact team emblem references, saved choices, existing record and hidden friend-code compatibility verified.');
