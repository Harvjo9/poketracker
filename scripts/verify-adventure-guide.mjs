import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {REGION_GAMES,profile,battles,badgeArt,portrait,portraitReference} from '../app/src/main/assets/www/adventure-data.js';
const memory=new Map();globalThis.localStorage={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,String(v)),removeItem:k=>memory.delete(k)};
const store=await import('../app/src/main/assets/www/store.js');
const a=await import('../app/src/main/assets/www/adventure.js');
let count=0;
for(const [region,games] of Object.entries(REGION_GAMES))for(const game of games){const p=profile(region,game);assert.ok(p.targets.length);assert.equal(new Set([...p.targets,...p.opponents].map(t=>t.id)).size,p.targets.length+p.opponents.length);for(const t of [...p.targets,...p.opponents])for(const b of battles(game,t))assert.ok(b.team.every(([n,l])=>n>=1&&n<=1025&&l>=1&&l<=100));count++;}
const p=profile('Kanto','FireRed');assert.equal(p.targets.length,8);assert.equal(p.opponents.length,5);assert.ok(p.targets.every(t=>badgeArt('Kanto',t)));
assert.equal(profile('Kanto','HeartGold').targets[4].name,'Janine');assert.equal(profile('Kanto','HeartGold').targets[7].name,'Blue');assert.equal(profile('Hoenn','Emerald').targets[7].name,'Juan');
assert.equal(profile('Galar','Shield').targets[3].name,'Allister');assert.equal(profile('Galar','Sword').targets[3].name,'Bea');
assert.equal(profile('Unova','Black 2').targets[0].name,'Cheren');assert.equal(profile('Unova','White').targets[7].name,'Iris');
assert.equal(profile('Alola','Ultra Moon').opponents[0].name,'Molayne');
assert.deepEqual(battles('FireRed',p.targets[0])[0].team,[[74,12],[95,14]]);assert.deepEqual(battles('Yellow',p.targets[0])[0].team,[[74,10],[95,12]]);
assert.equal(battles('FireRed',p.opponents.at(-1)).length,6);assert.equal(battles('Red',p.opponents.at(-1)).length,3);assert.equal(battles('Yellow',p.opponents.at(-1)).length,3);
store.set('team:FireRed',{roster:['Charizard'],notes:'old'});store.toggleCheck('main:6:Male');store.toggleCheck('coll:shiny:6');
let r=a.newRun('Kanto','FireRed','First victory','first');const second=a.newRun('Kanto','FireRed','Second run','second');
assert.throws(()=>a.certificate(r,p,'Trainer',['Charizard'],'2026-12-15'));
for(const t of p.targets)r=a.changeBadge(r,p,t.id);
assert.ok(a.progress(r,p).ready);assert.equal(a.progress(second,p).done,0);
assert.throws(()=>a.certificate(r,p,'Trainer',[],'2026-12-15'));
const roster=['Charizard','Lapras'];r=a.certificate(r,p,'Trainer',roster,'2026-12-15');roster[0]='Pikachu';assert.equal(r.certificate.team[0],'Charizard');
assert.throws(()=>a.certificate(r,p,'Trainer',roster,'2026-12-15'));a.saveRun(r);a.saveRun(second);
assert.equal(a.runs().length,2);assert.equal(store.get('team:FireRed').notes,'old');assert.ok(store.checked('main:6:Male')&&store.checked('coll:shiny:6'));
const s=a.adventureState();const ctx={mon:id=>({id,name:'#'+id}),findMon:n=>({id:6,name:n}),stats:()=>({done:1}),shiny:()=>1,legacy:()=>['Charizard','','','','',''],teams:()=>[],openLegacy:()=>{},render:()=>{},notify:()=>{}};
s.runId='first';s.trainer=p.targets[0].id;
for(const page of ['hub','guide','league','badges','profile','passport','passport-edit','new-run','certificate','credits']){s.page=page;assert.ok(a.renderAdventure(s,ctx).includes('adv-page'),page);}
s.page='passport';const passportHtml=a.renderAdventure(s,ctx);assert.ok(passportHtml.includes('passport-tiles')&&passportHtml.includes('My Badge Case')&&!passportHtml.includes('data-adv-action="go-medals"'));s.page='badges';assert.ok(a.renderAdventure(s,ctx).includes('Certificate'));assert.ok(a.renderAdventure(s,ctx).includes('adv-velvet'));a.adventureChange(s,'game','Yellow',ctx);assert.equal(s.game,'Yellow');assert.ok(!a.renderAdventure(s,ctx).includes('Presented to'));
a.adventureChange(s,'region','Galar',ctx);assert.equal(s.game,'Sword');
// All gym, noble, grand-trial and Blueberry markers have regional reference art links.
for(const [region,games] of Object.entries(REGION_GAMES))for(const game of games)if(region!=='Lumiose')assert.ok(profile(region,game).targets.every(t=>badgeArt(region,t)),region+' '+game);
assert.notEqual(badgeArt('Kalos',{badge:'Fairy Badge'}),badgeArt('Galar',{badge:'Fairy Badge'}));
assert.ok(badgeArt('Paldea',{badge:'Bug Badge'}).includes('SVbadge_VictoryRoad_Bug'));
assert.ok(portrait('Scarlet',{name:'Iono'}).includes('Scarlet_Violet_Iono'));
const za=profile('Lumiose','Legends: Z-A');assert.deepEqual(za.targets.map(t=>t.id),['rank-z','rank-y','rank-x','rank-w','rank-v','rank-f','rank-e','rank-d','rank-c','rank-b','rank-a']);
a.adventureChange(s,'region','Lumiose',ctx);s.page='badges';const zaHtml=a.renderAdventure(s,ctx);assert.equal((zaHtml.match(/class="adv-rank-token"/g)||[]).length,11);assert.ok(!zaHtml.includes('Skipped'));assert.ok(!zaHtml.includes('data-value="rank-u"'));assert.ok(zaHtml.includes('Infinite Z-A Royale'));
// Every character has a primary reference and (when appropriate) a distinct image fallback.
for(const [region,games] of Object.entries(REGION_GAMES))for(const game of games){
 const p=profile(region,game);
 for(const t of [...p.targets,...p.opponents]){
  if(t.id.startsWith('rank-')||t.name==='Z-A Royale')continue;
  assert.ok(portrait(game,t),game+' '+t.name);
  assert.ok(portraitReference(game,t),game+' '+t.name+' fallback');
 }
}
assert.ok(portrait('Red',{name:'Misty'}).endsWith('/misty-gen1rb.png'));
assert.ok(portrait('Yellow',{name:'Misty'}).endsWith('/misty-gen1.png'));
assert.ok(portrait('Shield',{name:'Allister'}).endsWith('/allister.png'));
assert.ok(portraitReference('Scarlet',{name:'Nemona'}).endsWith('/nemona-s.png'));
assert.ok(portraitReference('Violet',{name:'Nemona'}).endsWith('/nemona-v.png'));
a.adventureChange(s,'region','Paldea',ctx);s.page='guide';assert.ok(a.renderAdventure(s,ctx).includes('data-adv-art-alt='));
const backup=store.exportBackup();assert.ok(backup.records['adventure:run:first']);store.importBackup(backup);assert.equal(a.runs().length,2);assert.ok(store.checked('main:6:Male'));
const app=await readFile(new URL('../app/src/main/assets/www/app.js',import.meta.url),'utf8');assert.ok(app.includes('renderAdventure(adv,adventureContext())'));assert.ok(app.includes('featured-dex'));assert.ok(app.includes('entry-compact-main'));
const {GO_MEDALS}=await import('../app/src/main/assets/www/go-medals.js');
const {goMedalArt,goMedalArtPage}=await import('../app/src/main/assets/www/go-medal-art.js');
for(const m of GO_MEDALS){for(let tier=0;tier<=m.thresholds.length;tier++){const url=goMedalArt(m.id,tier);assert.ok(url.startsWith('https://archives.bulbagarden.net/media/upload/'));assert.ok(goMedalArtPage(m.id,tier).includes('/wiki/File:'));if(tier>0)assert.ok(url.includes(['','Bronze','Silver','Gold','Platinum'][tier]+'_Medal.png'));}}
assert.ok(goMedalArt('kanto',1).includes('Region_Bronze'));assert.ok(goMedalArt('fisher',1).includes('Fisherman_Bronze'));assert.ok(goMedalArt('rail-staff',1).includes('Depot_Agent_Bronze'));assert.equal(goMedalArt('ace-trainer',4),'');
let rosterCount=0,profileCount=0;
for(const [region,games] of Object.entries(REGION_GAMES))for(const game of games)for(const t of [...profile(region,game).targets,...profile(region,game).opponents]){
 const bs=battles(game,t);if(t.id==='rank-z'||t.name==='Z-A Royale')continue;
 assert.ok(bs.length,game+' '+t.name);profileCount++;rosterCount+=bs.length;
 assert.ok(bs.every(b=>b.team.length>=1&&b.team.length<=6&&b.source.startsWith('https://')));
}
const pal=profile('Paldea','Scarlet');assert.notDeepEqual(battles('Scarlet',pal.targets.find(t=>t.name==='Larry'))[0].team,battles('Scarlet',pal.opponents.find(t=>t.name==='Larry'))[0].team);
const gal=profile('Galar','Sword');assert.notDeepEqual(battles('Sword',gal.targets.find(t=>t.name==='Nessa'))[0].team,battles('Sword',gal.opponents.find(t=>t.name==='Nessa'))[0].team);
assert.equal(battles('Legends: Z-A',za.targets.find(t=>t.id==='rank-a'))[0].label,'Promotion match — Grisham');
assert.ok(GO_MEDALS.length>=70);assert.equal(new Set(GO_MEDALS.map(m=>m.id)).size,GO_MEDALS.length);
a.setGoTier('jogger',4);a.setGoTier('collector',2);assert.throws(()=>a.setGoTier('ace-trainer',4));assert.deepEqual(a.goStats(),{earned:2,maxed:1});s.page='go-medals';assert.ok(a.renderAdventure(s,ctx).includes('Kanto'));assert.ok(!a.renderAdventure(s,ctx).includes('Jogger'));a.adventureAction(s,'go-category','General medals',ctx);assert.ok(a.renderAdventure(s,ctx).includes('Jogger'));assert.ok(store.exportBackup().records['adventure:go-medal:jogger']);
// Every region uses the same frame, with a valid game-specific palette, progress and GO entry.
for(const [region,games] of Object.entries(REGION_GAMES))for(const game of games){
 s.region=region;s.game=game;s.page='badges';const html=a.renderAdventure(s,ctx);
 assert.ok(html.includes('universal-case')&&html.includes('case-progress')&&html.includes('Pokémon GO'),game);assert.ok(html.includes('<div class="adv-case-lid"><details class="case-select case-heading"><summary><span>'+region+'</span>'));assert.ok(html.includes('class="case-game-caption">'+game.replaceAll("'","&#39;")+'</div>')&&!html.includes('class="case-toolbar"'));
 assert.equal((html.match(/data-adv-action="profile"/g)||[]).length,profile(region,game).targets.length);
 assert.ok(html.includes('--case-velvet:')&&!html.includes('undefined'));
 if(region!=='Lumiose'){assert.equal((html.match(/class="adv-local-emblem/g)||[]).length,profile(region,game).targets.length);assert.equal((html.match(/data-adv-badge-reference/g)||[]).length,profile(region,game).targets.length);}

}
s.region='Kanto';s.game='FireRed';s.runId='first';
a.adventureAction(s,'go-medals','',ctx);assert.equal(s.page,'go-medals');
s.goExpanded=['Regional Pokédex','General medals','Type medals'];
let medals=a.renderAdventure(s,ctx);assert.ok(medals.includes('<div class="adv-case-lid"><details class="case-select case-heading"><summary><span>Pokémon GO</span>'));assert.equal((medals.match(/data-adv-action="go-medal-detail"/g)||[]).length,GO_MEDALS.length);
assert.ok(medals.includes('tier-4')&&medals.includes('tier-2')&&medals.includes('tier-0'));assert.equal((medals.match(/data-adv-go-art/g)||[]).length,GO_MEDALS.length);assert.ok(medals.includes('GO_Jogger_Platinum_Medal.png'));
a.adventureAction(s,'go-medal-detail','collector',ctx);assert.equal(s.page,'go-medal-detail');assert.ok(a.renderAdventure(s,ctx).includes('My medal tier')&&a.renderAdventure(s,ctx).includes('GO_Collector_Silver_Medal.png'));
a.adventureAction(s,'go-tier',JSON.stringify(['collector',3]),ctx);assert.equal(a.goTier(GO_MEDALS.find(m=>m.id==='collector')),3);assert.ok(a.renderAdventure(s,ctx).includes('GO_Collector_Gold_Medal.png'));
a.adventureAction(s,'go-medal-detail','ace-trainer',ctx);assert.ok(!a.renderAdventure(s,ctx).includes('Platinum'));
a.adventureAction(s,'go-medals','',ctx);a.adventureAction(s,'case-game',JSON.stringify(['Kanto','FireRed']),ctx);
assert.equal(s.page,'badges');assert.ok(a.renderAdventure(s,ctx).includes('Presented to'));assert.ok(store.checked('main:6:Male'));
assert.equal(a.runs().length,2);assert.equal(a.goTier(GO_MEDALS.find(m=>m.id==='collector')),3);
const css=await readFile(new URL('../app/src/main/assets/www/adventure.css',import.meta.url),'utf8');assert.ok(css.includes('.universal-case')&&css.includes('.go-medal-reference.reference-ready'));assert.ok(css.includes('.adv-local-emblem')&&css.includes('.adv-milestone-art.reference-ready'));assert.ok(app.includes('data-adv-badge-reference')&&app.includes('naturalWidth>0'));
console.log('Universal Badge Case verified: all regions, GO category expansion, tier details, case switching and persistent independent medal and badge data.');
console.log('Expanded coverage: '+profileCount+' trainer/game profiles and '+rosterCount+' game-context roster entries; '+GO_MEDALS.length+' independent GO medals.');
console.log('Adventure guide passed: '+count+' region/game contexts; version-specific trainers and Kanto teams, independent playthroughs, certificate gate and snapshot, source links, all core screen renders and backup/ownership isolation.');


// Deleting a named playthrough is isolated and requires confirmation; backups and sync preserve deletion.
s.region='Kanto';s.game='FireRed';s.page='passport';s.runId='first';
assert.ok(a.renderAdventure(s,ctx).includes('My Playthroughs'));assert.ok(!a.renderAdventure(s,ctx).includes('data-adv-action="delete-run"'));a.adventureAction(s,'playthroughs','',ctx);assert.ok(a.renderAdventure(s,ctx).includes('First victory'));a.adventureAction(s,'run-options','first',ctx);assert.ok(a.renderAdventure(s,ctx).includes('data-adv-action="delete-run" data-value="first"'));
a.adventureAction(s,'open-run','first',ctx);assert.ok(a.renderAdventure(s,ctx).includes('data-adv-action="run-options"'));assert.ok(!a.renderAdventure(s,ctx).includes('Delete playthrough'));
// The first original victory was copied, not moved, into independent lifetime storage.
assert.equal(a.lifetimeRecord('Kanto','FireRed').certificate.completedAt,'2026-12-15');
assert.equal(a.lifetimeRecord('Kanto','FireRed').earned.length,8);
a.adventureAction(s,'open-run','second',ctx);assert.equal(s.badgeMode,'run');
a.adventureAction(s,'toggle',p.targets[0].id,ctx);assert.equal(a.runs().find(r=>r.id==='second').earned.length,1);
assert.equal(a.lifetimeRecord('Kanto','FireRed').earned.length,8);
a.adventureAction(s,'lifetime-case','',ctx);assert.equal(s.badgeMode,'lifetime');
assert.ok(a.renderAdventure(s,ctx).indexOf('Lifetime achievements')<a.renderAdventure(s,ctx).indexOf('View playthroughs'));
const nativeFormData=globalThis.FormData;globalThis.FormData=class {constructor(form){this.form=form;}get(k){return this.form[k]??null;}has(k){return Object.hasOwn(this.form,k);}};
a.adventureAction(s,'certificate','',ctx);assert.match(a.renderAdventure(s,ctx),/data-adv-form="certificate-date"/);
a.adventureSubmit(s,'certificate-date',{date:'2010-06-15'},ctx);assert.equal(a.lifetimeRecord('Kanto','FireRed').certificate.completedAt,'2010-06-15');
assert.equal(a.runs().find(r=>r.id==='first').certificate.completedAt,'2026-12-15');
a.adventureAction(s,'open-win','first',ctx);a.adventureSubmit(s,'certificate-date',{date:'2020-06-10'},ctx);
assert.equal(a.runs().find(r=>r.id==='first').certificate.completedAt,'2020-06-10');
assert.equal(a.lifetimeRecord('Kanto','FireRed').certificate.completedAt,'2010-06-15');globalThis.FormData=nativeFormData;
let confirmation='';globalThis.confirm=message=>{confirmation=message;return false;};
const beforeDelete=store.exportBackup();
a.adventureAction(s,'delete-run','first',ctx);assert.equal(a.runs().length,2);assert.ok(confirmation.includes('First victory')&&confirmation.includes('championship certificate'));
globalThis.confirm=()=>true;
a.adventureAction(s,'delete-run','first',ctx);assert.equal(a.runs().length,1);assert.equal(a.runs()[0].id,'second');assert.equal(s.runId,'second');assert.equal(a.lifetimeRecord('Kanto','FireRed').certificate.completedAt,'2010-06-15');assert.equal(a.lifetimeRecord('Kanto','FireRed').earned.length,8);
assert.equal(store.getRecords()['adventure:run:first'].value,null);assert.ok(store.getRecords()['adventure:run:second'].value);
assert.ok(store.checked('main:6:Male')&&store.checked('coll:shiny:6'));assert.equal(store.get('team:FireRed').notes,'old');assert.equal(a.goTier(GO_MEDALS.find(m=>m.id==='collector')),3);
s.page='hall';assert.ok(!a.renderAdventure(s,ctx).includes('First victory'));
assert.equal(store.mergeRecords(beforeDelete.records),false);assert.equal(a.runs().length,1);
const afterDelete=store.exportBackup();store.importBackup(afterDelete);assert.equal(a.runs().length,1);
s.page='badges';a.adventureAction(s,'delete-run','second',ctx);assert.equal(a.runs().length,0);assert.equal(s.runId,'');assert.ok(a.renderAdventure(s,ctx).includes('No playthroughs match.'));assert.ok(!a.renderAdventure(s,ctx).includes('Delete playthrough'));
assert.equal(a.deleteRun('nonexistent'),false);assert.equal(a.lifetimeRecord('Kanto','FireRed').certificate.team[0],'Charizard');assert.equal(a.lifetimeRecord('Kanto','FireRed').earned.length,8);
console.log('Playthrough cancellation, deletion, selection fallback, Hall of Fame, backup/sync tombstone and unrelated data verified.');
const many=Array.from({length:45},(_,i)=>({...a.newRun('Kanto','FireRed','Run '+i,'test-'+i),...(i===3?{archived:true}:{}),...(i===7?{completedAt:'2026-12-20'}:{})}));
for(const r of many)a.saveRun(r);
s.page='playthroughs';s.runStatus='All';s.runShown=30;
let history=a.renderAdventure(s,ctx);assert.equal((history.match(/class="adv-run-card run-history-card"/g)||[]).length,30);assert.ok(!history.includes('data-adv-action="delete-run"'));
a.adventureAction(s,'run-more','',ctx);assert.equal((a.renderAdventure(s,ctx).match(/class="adv-run-card run-history-card"/g)||[]).length,44);
s.runQuery='Run 7';assert.match(a.renderAdventure(s,ctx),/Run 7/);s.runQuery='';
a.adventureAction(s,'run-status','Archived',ctx);assert.match(a.renderAdventure(s,ctx),/Run 3/);
a.adventureAction(s,'run-options','test-3',ctx);assert.match(a.renderAdventure(s,ctx),/Restore from archive/);
a.adventureAction(s,'run-archive','test-3',ctx);assert.equal(a.runStatus(a.runs().find(r=>r.id==='test-3')),'Active');
a.adventureAction(s,'run-archive','test-3',ctx);assert.equal(a.runStatus(a.runs().find(r=>r.id==='test-3')),'Archived');
const owned=store.exportBackup();store.importBackup(owned);assert.equal(a.runStatus(a.runs().find(r=>r.id==='test-3')),'Archived');
assert.ok(store.checked('main:6:Male')&&store.checked('coll:shiny:6'));
console.log('45-run history pagination, search, filter, options, archive/restore and backup preservation verified.');
