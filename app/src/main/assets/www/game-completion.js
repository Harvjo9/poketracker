// Personal completion milestones, separate from HOME origin and ownership records.
import {REGION_GAMES} from './adventure-data.js';
import {SIDE_GAMES} from './side-catalog.js';
import {get,set,getRecords} from './store.js';
const PREFIX='game-completion:';
const h=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const byGame=new Map();
for(const [region,games] of Object.entries(REGION_GAMES)){
 if(region==='Blueberry Academy')continue;
 for(const game of games){if(!byGame.has(game)||region==='Johto')byGame.set(game,{game,region});}
}
for(const name of ['Red (Japan)','Green (Japan)','Blue (Japan)'])byGame.set(name,{game:name,region:'Kanto'});
const national=new Set(['Ruby','Sapphire','Emerald','FireRed','LeafGreen','Diamond','Pearl','Platinum','HeartGold','SoulSilver','Black','White','Black 2','White 2','X','Y','Omega Ruby','Alpha Sapphire','Brilliant Diamond','Shining Pearl']);
export const GAME_COMPLETIONS=[...byGame.values()].map(({game,region})=>{
 const label=region==='Lumiose'?'Lumiose Pokédex':region==='Hisui'?'Hisui Pokédex':region==='Galar'?'Galar Pokédex':region==='Paldea'?'Paldea Pokédex':region+' Pokédex';
 const sections=[{id:'regional',label,primary:true}];
 if(national.has(game))sections.push({id:'national',label:'National Pokédex',primary:false});
 if(['Sword','Shield'].includes(game))sections.push({id:'armor',label:'Isle of Armor Pokédex'},{id:'crown',label:'Crown Tundra Pokédex'});
 if(['Scarlet','Violet'].includes(game))sections.push({id:'kitakami',label:'Kitakami Pokédex'},{id:'blueberry',label:'Blueberry Pokédex'});
 if(game==='Legends: Z-A')sections.push({id:'hyperspace',label:'Hyperspace Pokédex'});
 return {id:'main:'+game,game,region,sections};
});
export const OTHER_COMPLETIONS=SIDE_GAMES.map(g=>({id:'side:'+g.id,game:g.title,region:'Other Adventures',sections:[{id:'game',label:'Game completed',primary:true}]}));
export const completionDefinition=id=>[...GAME_COMPLETIONS,...OTHER_COMPLETIONS].find(g=>g.id===id);
export const completionForRun=r=>r?.sideGame?'side:'+r.sideGame:'main:'+r?.game;
export const completionKey=id=>PREFIX+encodeURIComponent(id);
export const manualCompletion=(id,records=getRecords())=>records[completionKey(id)]?.value||{};
export function completionStatus(def,section,allRuns,records=getRecords()){
 const manual=!!manualCompletion(def.id,records)[section.id];
 const linked=allRuns.filter(r=>completionForRun(r)===def.id&&(def.id.startsWith('side:')?!!r.completedAt:!!r.dexDone?.[section.id]));
 const tracked=def.id.startsWith('side:')&&!!records['adventure:side:'+def.id.slice(5)+':profile']?.value?.finished;
 return {done:manual||linked.length>0||tracked,manual,linked,tracked};
}
export function toggleManual(id,section){
 const def=completionDefinition(id);if(!def?.sections.some(s=>s.id===section))throw Error('Invalid game completion');
 const old=get(completionKey(id),{})||{};set(completionKey(id),{...old,[section]:!old[section]});
}
export function toggleRunDex(run,section){
 const def=completionDefinition(completionForRun(run));if(run.sideGame||!def?.sections.some(s=>s.id===section))throw Error('Invalid playthrough Pokédex');
 return {...run,dexDone:{...(run.dexDone||{}),[section]:!run.dexDone?.[section]}};
}
export function completionCount(list,records=getRecords()){
 return GAME_COMPLETIONS.filter(g=>completionStatus(g,g.sections[0],list,records).done).length;
}
export function completedRunDexCount(run){
 const def=completionDefinition(completionForRun(run));return def&&!run.sideGame?def.sections.filter(s=>run.dexDone?.[s.id]).length:0;
}
const btn=(a,v,l)=>'<button type="button" class="outline-btn" data-adv-action="'+a+'" data-value="'+h(JSON.stringify(v))+'">'+h(l)+'</button>';
const row=(def,sec,list,run,records)=>{
 const status=completionStatus(def,sec,list,records),done=run?!!run.dexDone?.[sec.id]:status.done;
 const label=run?(done?'✓ Complete':'Mark complete'):(status.manual?'✓ Historical':'Mark historical');
 return '<div class="game-completion-row"><div><b>'+h(sec.label)+'</b><small>'+(done?'Completed':'Not confirmed')+(!run&&status.linked.length?' · '+status.linked.length+' linked playthrough'+(status.linked.length===1?'':'s'):'')+(!run&&status.tracked?' · Other Adventures tracker':'')+'</small></div>'+btn(run?'dex-run-toggle':'dex-history-toggle',run?[run.id,sec.id]:[def.id,sec.id],label)+'</div>';
};
export function completionPanel(game,list,run=null,records=getRecords()){
 const def=completionDefinition('main:'+game);if(!def)return '';
 return '<div class="adv-panel game-completion-panel"><h3>Pokédex Completion</h3><p class="small-note">'+(run?'For this playthrough only. Completed Dexes also count toward your lifetime Passport.':'Lifetime game Dex milestones combine confirmed history and linked playthroughs.')+' These are manual in-game confirmations, not HOME-origin ownership.</p>'+def.sections.map(sec=>row(def,sec,list,run,records)).join('')+'</div>';
}
export function completionPage(s,list,records=getRecords()){
 const other=s.completionCategory==='other',pool=other?OTHER_COMPLETIONS:GAME_COMPLETIONS;
 const status=s.completionFilter||'all',region=s.completionRegion||'',groups=[...new Set(pool.map(g=>g.region))];
 const filtered=pool.filter(g=>(other||!region||g.region===region)&&(status==='all'||(status==='complete')===completionStatus(g,g.sections[0],list,records).done));
 return '<div class="adv-panel"><h2>Game Completion</h2><p>'+completionCount(list,records)+' / '+GAME_COMPLETIONS.length+' main game Pokédexes confirmed</p><div class="adv-actions"><button class="outline-btn" data-adv-action="completion-category" data-value="main" aria-pressed="'+!other+'">Main games</button><button class="outline-btn" data-adv-action="completion-category" data-value="other" aria-pressed="'+other+'">Other Adventures</button></div><div class="adv-fields">'+(!other?'<label>Region<select data-adv-completion-region><option value="">All regions</option>'+groups.map(g=>'<option '+(g===region?'selected':'')+'>'+h(g)+'</option>').join('')+'</select></label>':'')+'<label>Status<select data-adv-completion-filter>'+['all','complete','incomplete'].map(v=>'<option value="'+v+'" '+(status===v?'selected':'')+'>'+h(v)+'</option>').join('')+'</select></label></div><p class="small-note">Confirm completion of the actual in-game Pokédex, or record a finished spin-off. You can mark historical achievements without making a playthrough. No Pokémon collection checkmarks are changed. National and DLC Dexes are tracked separately where applicable.</p></div>'+filtered.map(g=>'<details class="adv-panel game-completion-group" '+(s.completionOpen===g.id?'open':'')+'><summary><b>'+h(g.game)+'</b><small> · '+(completionStatus(g,g.sections[0],list,records).done?'✓ Complete':'Not confirmed')+'</small></summary>'+g.sections.map(sec=>row(g,sec,list,null,records)).join('')+'</details>').join('')+(!filtered.length?'<div class="adv-panel">No games match these filters.</div>':'');
}
