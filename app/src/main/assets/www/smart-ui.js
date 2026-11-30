import {GAME_OPTIONS,SMART_TRAITS,getGameOption,defaultGame,smartOwnershipKey,smartTraitKey,filteredGameSpecies,gamePoolNote} from './game-smart.js';

export const allTeamGroups=(original)=>{
 const groups=original.map(g=>({
  ...g,
  games:[...new Set([...g.games,...GAME_OPTIONS.filter(x=>x.kind==='main'&&x.generation===g.gen).map(x=>x.label)])]
 }));
 groups.push({gen:0,games:[...new Set(GAME_OPTIONS.filter(x=>x.kind!=='main').map(x=>x.label))]});
 return groups;
};
function gameSelector(mode,current,safe){
 const groups=[
  {name:'Pokémon HOME origin Dexes',pool:GAME_OPTIONS.filter(g=>g.kind==='home')},
  ...[1,2,3,4,5,6,7,8,9].map(gen=>({name:'Generation '+gen,pool:GAME_OPTIONS.filter(g=>g.kind==='main'&&g.generation===gen)})),
  {name:'Side games and battles',pool:GAME_OPTIONS.filter(g=>g.kind==='side')}
 ];
 return `<select data-${mode}-game aria-label="Game selector">${groups.filter(g=>g.pool.length).map(g=>`<optgroup label="${safe(g.name)}">${g.pool.map(item=>`<option value="${safe(item.id)}" ${item.id===current?'selected':''}>${safe(item.label)}</option>`).join('')}</optgroup>`).join('')}</select>`;
}
function statusSelector(mode,current){
 return `<select data-${mode}-status><option value="all" ${current==='all'?'selected':''}>All eligible candidates</option><option value="owned" ${current==='owned'?'selected':''}>Registered for this game</option><option value="missing" ${current==='missing'?'selected':''}>Missing from this game</option></select>`;
}
function traitSelector(mode,current,safe){
 return `<select data-${mode}-trait><option value="all">Any attribute</option>${SMART_TRAITS.map(t=>`<option value="${t.id}" ${current===t.id?'selected':''}>${t.icon} ${safe(t.label)} · tagged in this game</option>`).join('')}</select>`;
}
function filterControls(mode,game,currentStatus,currentTrait,safe){
 return `<div class="smart-filter-card"><label>Game or Pokémon HOME origin Dex${gameSelector(mode,game.id,safe)}</label><div class="smart-filter-grid"><label>Registration status${statusSelector(mode,currentStatus)}</label><label>Special trait${traitSelector(mode,currentTrait,safe)}</label></div></div>`;
}
export function renderSmartSearch({state,checked,byId,img,safe,fmt,progressBar}){
 const game=getGameOption(state.smartGame)||getGameOption(defaultGame);
 const matching=filteredGameSpecies(game,checked,{status:state.smartStatus,trait:state.smartTrait,query:state.smartQuery},id=>byId(id)?.name);
 const registered=game.ids.filter(id=>checked(smartOwnershipKey(game,id))).length,total=game.ids.length;
 const list=matching.slice(0,state.smartShown).map(id=>{
  const mon=byId(id);if(!mon)return '';
  const yes=checked(smartOwnershipKey(game,id));
  return `<div class="smart-mon-row"><span class="smart-mon-picture">${img(id,true)}</span><div class="smart-mon-identity"><strong>${safe(mon.name)}</strong><small>#${String(id).padStart(4,'0')} · ${yes?'Registered for this game':'Not registered for this game'}</small><div class="smart-traits">${SMART_TRAITS.map(t=>{const tagged=checked(smartTraitKey(game,id,t.id));return `<button type="button" class="${tagged?'marked':''}" data-check="${safe(smartTraitKey(game,id,t.id))}" aria-pressed="${tagged}" title="${safe(t.label)} recorded in ${safe(game.label)}">${t.icon} ${safe(t.label)}${tagged?' ✓':''}</button>`;}).join('')}</div></div><button type="button" class="smart-owned-toggle ${yes?'marked':''}" data-check="${safe(smartOwnershipKey(game,id))}" aria-pressed="${yes}" aria-label="${yes?'Unmark':'Mark'} ${safe(mon.name)} registered in ${safe(game.label)}">${yes?'✓ Have':'+ Have'}</button></div>`;
 }).join('');
 return `<section class="page"><div class="page-title"><p class="eyebrow">ALL GAMES · INDIVIDUAL REGISTRATION</p><h1>🔎 Game Collection Search</h1><p class="page-sub">The game you choose controls which Pokémon count as owned or missing. No registrations are automatically borrowed from other games.</p></div>${filterControls('smart',game,state.smartStatus,state.smartTrait,safe)}<label class="smart-query-label" for="smart-query">Find Pokémon<input id="smart-query" data-smart-query type="search" placeholder="Search name or National number" autocomplete="off" value="${safe(state.smartQuery)}"></label><div class="smart-source"><b>${safe(game.label)}</b><p>${safe(gamePoolNote(game))}</p><small>Shiny, Alpha, Mega and Gigantamax tags are recorded **for this game only**. To populate a tag, choose All candidates and tap its small button.</small></div><div class="smart-summary"><strong>${fmt(registered)} / ${fmt(total)} registered</strong><span>${total?Math.round(1000*registered/total)/10:0}% · ${fmt(matching.length)} matching</span></div>${progressBar(total?Math.round(100*registered/total):0)}<div class="smart-list">${list||'<div class="empty">Nothing matches. Try All candidates or mark a Pokémon for this game.</div>'}</div>${matching.length>state.smartShown?`<button type="button" data-smart-more class="load-more">Show more (${matching.length-state.smartShown} remaining)</button>`:''}<p class="small-note">Game/version pools are sourced from historical Pokédex indices and are not capture or tournament legality guarantees. Pokémon HOME subsets use their existing origin-specific checkmarks.</p></section>`;
}
export function renderRandomizer({state,checked,byId,img,safe,fmt}){
 const game=getGameOption(state.randomGame)||getGameOption('game:champions');
 const eligible=filteredGameSpecies(game,checked,{status:state.randomStatus,trait:state.randomTrait});
 return `<section class="page"><div class="page-title"><p class="eyebrow">TEAM BUILDER FOR ALL GAMES</p><h1>🎲 Team Randomizer</h1><p class="page-sub">Pick a game and generate a team of one to six Pokémon. Lock members you like, then reroll the rest.</p></div>${filterControls('random',game,state.randomStatus,state.randomTrait,safe)}<div class="dex-extra-filters"><label>Team size<select data-random-size>${[1,2,3,4,5,6].map(n=>`<option value="${n}" ${(state.randomSize||6)===n?'selected':''}>${n}</option>`).join('')}</select></label><label class="random-rule"><input type="checkbox" data-random-duplicates ${state.randomDuplicates?'checked':''}> Allow duplicate species</label></div><div class="smart-summary"><strong>${fmt(eligible.length)} candidates</strong><span>for ${safe(game.label)}</span></div><button type="button" data-generate-team class="primary-btn smart-generate">🎲 ${state.randomTeam.some(Boolean)?'Reroll unlocked':'Generate random team'}</button><div class="smart-source"><b>${safe(game.label)}</b><p>${safe(gamePoolNote(game))}</p><small>Use the current in-game rules to check legal species, forms, and battle mechanics. Pokémon Champions regulations change over time.</small></div><div class="random-team-grid">${Array.from({length:state.randomSize||6},(_,i)=>{const sid=state.randomTeam[i],mon=sid?byId(sid):null,locked=state.randomLocked.has(i);return `<div class="random-team-slot ${locked?'locked':''}"><div class="random-slot-head"><small>TEAM SLOT ${i+1}</small><button type="button" data-random-lock="${i}" class="${locked?'on':''}" ${mon?'':'disabled'}>${locked?'🔒 Locked':'🔓 Lock'}</button></div><div class="random-slot-mon">${mon?`<span class="random-mon-art">${img(sid,true)}</span><strong>${safe(mon.name)}</strong><small>#${String(sid).padStart(4,'0')}</small>`:'<span class="random-empty">—</span><strong>Empty</strong>'}</div></div>`;}).join('')}</div><div class="smart-button-row"><button type="button" class="outline-btn" data-random-unlock>Unlock all</button><button type="button" class="primary-btn" data-save-random-team ${state.randomTeam.some(Boolean)?'':'disabled'}>💾 Save to Champion Teams</button></div><p class="small-note">These are candidate teams, not automatically verified legal battle teams. "Registered" uses only the selected game's independent checklist.</p></section>`;
}
