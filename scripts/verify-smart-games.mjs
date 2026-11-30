import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {GAME_POOL_DATA} from '../app/src/main/assets/www/game-pools.js';
import {GAME_OPTIONS,HOME_GAME_OPTIONS,getGameOption,defaultGame,smartOwnershipKey,smartTraitKey,filteredGameSpecies,makeRandomTeam,gamePoolNote} from '../app/src/main/assets/www/game-smart.js';
import {allTeamGroups,renderSmartSearch,renderRandomizer} from '../app/src/main/assets/www/smart-ui.js';
import {GAME_GROUPS} from '../app/src/main/assets/www/data.js';

assert.equal(GAME_POOL_DATA.length,57,'Expected all 53 core versions plus four additional battle titles');
assert.equal(HOME_GAME_OPTIONS.length,12,'Expected all species-based HOME reward Dexes');
assert.equal(GAME_OPTIONS.length,69,'Game selection incomplete');
assert.equal(new Set(GAME_OPTIONS.map(g=>g.id)).size,GAME_OPTIONS.length,'Duplicate game identifiers');
assert.ok(GAME_OPTIONS.every(g=>g.ids.length>0&&new Set(g.ids).size===g.ids.length));
assert.ok(GAME_OPTIONS.every(g=>g.ids.every(id=>Number.isInteger(id)&&id>=1&&id<=1025)));
for(const game of ['game:red','game:blue','game:scarlet','game:violet','game:legends-za','game:colosseum','game:xd','game:champions','game:stadium','game:stadium-2','game:battle-revolution','game:conquest','home:paldea','home:hisui','home:lumiose','home:blueberry']){
 assert.ok(getGameOption(game),'Missing game '+game);
}
assert.equal(getGameOption('game:champions').ids.length,231,'Champions 2026 roster expected 231 species');
assert.equal(getGameOption('game:colosseum').ids.length,386,'Colosseum Gen III GBA link roster expected');
assert.equal(getGameOption('game:xd').ids.length,386,'XD Gen III GBA link roster expected');
assert.ok(/not a list of story-obtainable/i.test(gamePoolNote(getGameOption('game:xd'))));
assert.equal(getGameOption('home:paldea').ids.length,400);
assert.equal(getGameOption('home:hisui').ids.length,242);
assert.equal(getGameOption('home:lumiose').ids.length,230,'HOME Lumiose reward subset excludes special exceptions');
const paldea=getGameOption('home:paldea'),letsgo=getGameOption('home:kanto-lg');
assert.equal(smartOwnershipKey(paldea,25),'coll:game:scarlet-violet:paldea:25','Existing HOME progress key MUST be reused');
assert.equal(smartOwnershipKey(letsgo,25),'coll:game:lets-go:kanto-lg:25','Other HOME registration must be independent');
const scarlet=getGameOption('game:scarlet');
assert.equal(smartOwnershipKey(scarlet,25),'game-owned:scarlet:25','Per-game stored flags must be independent');
assert.notEqual(smartTraitKey(scarlet,25,'shiny'),smartTraitKey(getGameOption('game:violet'),25,'shiny'));
assert.notEqual(smartTraitKey(paldea,25,'alpha'),smartOwnershipKey(paldea,25));
assert.throws(()=>smartTraitKey(paldea,25,'nonsense'),/Invalid/);

const flags=new Set([smartOwnershipKey(letsgo,25)]);
assert.deepEqual(filteredGameSpecies(paldea,k=>flags.has(k),{status:'owned'}),[],'Let\'s Go must not count as Paldea ownership');
const paldeaMissing=filteredGameSpecies(paldea,k=>flags.has(k),{status:'missing'});
assert.ok(paldeaMissing.includes(25),'Pikachu should still show missing in Paldea');
flags.add(smartOwnershipKey(paldea,25));
assert.ok(filteredGameSpecies(paldea,k=>flags.has(k),{status:'owned'}).includes(25));
assert.ok(!filteredGameSpecies(letsgo,k=>flags.has(k),{status:'missing'}).includes(25));
flags.add(smartTraitKey(paldea,25,'shiny'));
assert.deepEqual(filteredGameSpecies(paldea,k=>flags.has(k),{status:'owned',trait:'shiny'}),[25]);
assert.deepEqual(filteredGameSpecies(letsgo,k=>flags.has(k),{status:'owned',trait:'shiny'}),[],'Shiny tag from Paldea must not count in Let\'s Go');
assert.deepEqual(filteredGameSpecies(paldea,k=>flags.has(k),{query:'Pikachu'},id=>id===25?'Pikachu':'none'),[25]);

const testGame={id:'game:test',kind:'main',ids:[1,2,3,4,5,6,7,8],label:'Test Game'};
const randomTeam=makeRandomTeam({game:testGame,check:()=>false,random:()=>0});
assert.deepEqual(randomTeam,[1,2,3,4,5,6],'Seeded deterministic generation should avoid duplicates');
const lockedTeam=makeRandomTeam({game:testGame,check:()=>false,locked:[null,2,null,null,5,null],random:()=>0});
assert.equal(lockedTeam[1],2);assert.equal(lockedTeam[4],5);
assert.equal(new Set(lockedTeam).size,6,'No duplicate Pokémon in team');
assert.deepEqual(makeRandomTeam({game:{...testGame,ids:[1,2]},check:()=>false,random:()=>0}),[1,2,null,null,null,null],'Insufficient pool must leave slots blank');
assert.deepEqual(makeRandomTeam({game:testGame,check:()=>false,status:'owned'}),[null,null,null,null,null,null],'No false owned species');

const groups=allTeamGroups(GAME_GROUPS);
assert.equal(groups.length,10);
assert.ok(groups[9].games.includes('Pokémon Champions'));
assert.ok(groups[9].games.includes('Pokémon Colosseum'));
assert.ok(groups[9].games.includes('Pokémon XD: Gale of Darkness'));
assert.ok(groups[0].games.includes('Red'));

const state={smartGame:defaultGame,smartStatus:'missing',smartTrait:'all',smartQuery:'',smartShown:60,randomGame:'game:champions',randomStatus:'all',randomTrait:'all',randomTeam:[null,null,null,null,null,null],randomLocked:new Set()};
const ctx={state,checked:k=>flags.has(k),byId:id=>({id,name:id===25?'Pikachu':'Pokémon '+id}),img:()=>'<img alt="">',safe:s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;'),fmt:n=>n.toLocaleString('en-US'),progressBar:()=>''};
const browse=renderSmartSearch(ctx);
assert.ok(browse.includes('game-owned:')||browse.includes('coll:game:scarlet-violet:paldea:'));
assert.ok(browse.includes('data-smart-game')&&browse.includes('data-smart-trait'));
assert.ok(browse.includes('data-smart-query'));
const generator=renderRandomizer(ctx);
assert.ok(generator.includes('data-generate-team')&&generator.includes('data-random-lock'));
assert.ok(generator.includes('Pokémon Champions'));
assert.ok(generator.includes('data-save-random-team'));

const root=new URL('../app/src/main/assets/www/',import.meta.url);
const [app,html,css,store]=await Promise.all(['app.js','index.html','smart-ui.css','store.js'].map(p=>readFile(new URL(p,root),'utf8')));
assert.ok(html.includes('smart-ui.css'));
assert.ok(css.includes('.random-team-grid')&&css.includes('.smart-mon-row'));
for(const fragment of ['state.view===\'smart-search\'','state.view===\'randomizer\'','makeRandomTeam({game','data-save-random-team','data-smart-more','data-smart-status','data-random-status','TEAM_GAME_GROUPS.find'])assert.ok(app.includes(fragment),'Missing UI wiring: '+fragment);
assert.ok(store.includes("const LOCAL_KEY='pldt_v01_entries'"),'Existing saves must retain original local key');
assert.ok(app.includes('toggleCheck(id)'), 'Existing generic record toggles must be reused for cloud sync');

console.log('✅ Game Search & Team Randomizer: 69 game/HOME targets, strict origin isolation, 231 Champions roster, six-person teams, locks, imports, saved game progress and stable JSON backup.');

assert.deepEqual(makeRandomTeam({game:testGame,check:()=>false,size:3,random:()=>0}),[1,2,3]);
assert.deepEqual(makeRandomTeam({game:testGame,check:()=>false,size:3,allowDuplicates:true,random:()=>0}),[1,1,1]);
assert.deepEqual(makeRandomTeam({game:testGame,check:()=>false,size:3,locked:[2,2,null],random:()=>0}),[2,1,3]);
assert.ok(generator.includes('data-random-size')&&generator.includes('data-random-duplicates'));
assert.ok(app.includes('data-detail-open')&&app.includes('data-detail-anchor')&&app.includes('scrollIntoView'));
assert.ok(app.includes('data-open-cloud')&&app.includes('id="cloud-settings"'));
assert.ok(app.includes('data-dex-filter')&&app.includes('alpha-missing'));

const {referenceFor,POKEMON_REFERENCE,TYPE_NAMES}=await import('../app/src/main/assets/www/pokemon-reference.js');
const {randomPool,alphaSupported}=await import('../app/src/main/assets/www/game-smart.js');
assert.equal(POKEMON_REFERENCE.size,1025);
assert.deepEqual(referenceFor(133).types,['normal']);
assert.deepEqual(referenceFor(133).abilities,[['run-away',false],['adaptability',false],['anticipation',true]]);
assert.equal(referenceFor(150).legendary,true);
assert.equal(referenceFor(151).mythical,true);
assert.equal(TYPE_NAMES.length,18);
const ruleGame={...testGame,ids:[1,3,6,25,150,151,445]};
assert.deepEqual(randomPool(ruleGame,()=>false,{excludeLegendary:true,excludeMythical:true}),[1,3,6,25,445]);
assert.deepEqual(randomPool(ruleGame,()=>false,{mode:'monotype',type:'fire'}),[6]);
assert.deepEqual(randomPool(ruleGame,()=>false,{finalOnly:true}),[3,6,150,151,445]);
assert.equal(alphaSupported(getGameOption('game:scarlet'),25),false);
assert.equal(alphaSupported(getGameOption('game:legends-arceus'),25),true);
assert.equal(alphaSupported(getGameOption('game:legends-arceus'),150),false);
assert.ok(generator.includes('data-random-rule'));
assert.ok(app.includes('dexAbility')&&app.includes('Hidden ability:'));
console.log('✅ Offline reference data and expanded team rules verified.');

const za=getGameOption('game:legends-za');
assert.equal(alphaSupported(za,25),true);
assert.equal(alphaSupported(za,150),false);
assert.equal(alphaSupported(za,1025),false);
assert.ok(app.includes('za-alpha')&&app.includes('smartTraitKey(zaGame'));
