// Personal postgame checklists: no effects on Living Dex, badges, or certificates.
import {MASTER_TRAINERS,MASTER_SOURCE} from './master-trainers.js';
import {GAME_COMPLETIONS} from './game-completion.js';
import {get,set} from './store.js';
import {sprite} from './data.js';
const h=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const wiki=t=>'https://bulbapedia.bulbagarden.net/wiki/'+encodeURIComponent(t.replaceAll(' ','_'));
const task=(id,label,detail,source)=>({id,label,detail,source:wiki(source)});
const group=(label,rows)=>rows.map(([id,name,detail,source])=>({...task(id,name,detail,source),category:label}));
const tower=group('Battle facilities',[['tower','Battle Tower','Win a battle streak at the Battle Tower.','Battle Tower']]);
const frontier=group('Battle Frontier',['Tower','Dome','Palace','Arena','Factory','Pike','Pyramid'].flatMap(x=>['Silver','Gold'].map(t=>['frontier-'+x.toLowerCase()+'-'+t.toLowerCase(),x+' · '+t+' Symbol','Earn this Frontier Symbol.','Battle Frontier (Generation III)'])));
const sinnohFrontier=group('Battle Frontier',['Tower','Factory','Castle','Arcade','Hall'].flatMap(x=>['Silver','Gold'].map(t=>['frontier-'+x.toLowerCase()+'-'+t.toLowerCase(),x+' · '+t+' Print','Earn this Frontier Print.','Battle Frontier (Generation IV)'])));
const kanto=group('Kanto challenges',[['mewtwo','Mewtwo','Encounter and catch Mewtwo in Cerulean Cave.','Cerulean Cave']]);
const johto=group('Kanto challenges',[...['Brock','Misty','Lt. Surge','Erika','Janine','Sabrina','Blaine','Blue'].map((x,i)=>['kanto-gym-'+i,'Defeat '+x,'Earn the corresponding Kanto badge.','Kanto']),['red','Defeat Red','Challenge Red at Mt. Silver.','Red (game)']]);
const hoenn=group('Legendary encounters',[['latias-latios','Roaming Eon Pokémon','Catch the roaming Eon Pokémon for your version.','Eon duo']]);
const sinnoh=group('Postgame exploration',[['fight-area','Fight Area','Visit the Battle Zone.','Battle Zone'],['heatran','Heatran','Complete the Stark Mountain challenge and catch Heatran.','Stark Mountain'],['cresselia','Cresselia','Complete the Fullmoon Island encounter and catch Cresselia.','Fullmoon Island']]);
const unova=group('Postgame trainers',[['cynthia','Defeat Cynthia','Undella Town.','Cynthia'],['league-rematch','League rematch','Win the postgame League challenge.','Pokémon League (Unova)']]);
const maison=group('Battle facilities',['Single','Double','Triple','Rotation','Multi'].map(x=>['maison-'+x.toLowerCase(),'Battle Maison · '+x,'Defeat the Battle Chatelaine in the corresponding Super challenge.','Battle Maison']));
const tree=group('Battle facilities',[['tree','Enter the Battle Tree','Reach the Battle Tree and win the entrance battle.','Battle Tree'],...['Single','Double','Multi'].map(x=>['tree-'+x.toLowerCase(),'Battle Tree · Super '+x,'Reach the Battle Legend and win.','Battle Tree'])]);
const lg=group('Postgame trainers',[['green','Defeat Green','Meet Green after catching Mewtwo.','Green (game)'],['red','Defeat Red','Six Master Trainer battle victories and a full party are required.','Red (game)'],['grand-master','Grand Master title','Earn all 153 Master Trainer titles and obtain the title from the Game Freak office.','Master Trainer'],['league-rematch','League rematch','Become Champion again.','Indigo Plateau']]);
const catalog=new Map();
function add(games,...groups){for(const game of games)catalog.set(game,groups.flat());}
add(['Red','Blue','Yellow','Red (Japan)','Green (Japan)','Blue (Japan)'],kanto);
add(['FireRed','LeafGreen'],kanto,group('Sevii Islands',[['ruby','Ruby gemstone','Recover the Ruby for Celio.','Ruby (item)'],['sapphire','Sapphire gemstone','Recover the Sapphire and restore the Network Machine.','Sapphire (item)'],['league-rematch','League rematch','Defeat the upgraded Elite Four.','Indigo Plateau']]));
add(["Let's Go Pikachu","Let's Go Eevee"],kanto,lg);
add(['Gold','Silver'],johto);add(['Crystal'],johto,tower);
add(['HeartGold','SoulSilver'],johto,sinnohFrontier,group('Legendary encounters',[['mewtwo','Mewtwo','Catch Mewtwo in Cerulean Cave.','Cerulean Cave']]));
add(['Ruby','Sapphire'],tower,hoenn);
add(['Emerald'],frontier,hoenn,group('Postgame trainers',[['steven','Defeat Steven','Challenge Steven in Meteor Falls.','Steven Stone']]));
add(['Omega Ruby','Alpha Sapphire'],maison,group('Delta Episode',[['delta','Complete the Delta Episode','Finish the post-League story.','Delta Episode'],['deoxys','Catch Deoxys','Complete its encounter.','Deoxys']]));
add(['Diamond','Pearl'],tower,sinnoh);add(['Platinum'],sinnohFrontier,sinnoh);
add(['Brilliant Diamond','Shining Pearl'],tower,sinnoh,group('Legendary encounters',[['ramanas','Ramanas Park','Catch a legendary Pokémon at Ramanas Park.','Ramanas Park'],['league-rematch','League rematch','Win an upgraded League challenge.','Pokémon League (Sinnoh)']]));
add(['Black','White'],unova,group('Battle facilities',[['subway','Battle Subway','Defeat a Subway Boss.','Battle Subway']]),group('Postgame exploration',[['eastern-unova','Explore eastern Unova','Visit the postgame routes and towns.','Unova']]));
const pwt=group('Pokémon World Tournament',[...['Kanto','Johto','Hoenn','Sinnoh','Unova','World Leaders','Champions'].map(x=>['pwt-'+x.toLowerCase().replaceAll(' ','-'),x+' Tournament','Win the corresponding tournament.','Pokémon World Tournament'])]);
add(['Black 2'],unova,pwt,group('Unova challenge',[['unova-10','Black Tower · Area 10','Finish the final area and defeat Benga.','Black Tower']]));
add(['White 2'],unova,pwt,group('Unova challenge',[['unova-10','White Treehollow · Area 10','Finish the final area and defeat Benga.','White Treehollow']]));
add(['X','Y'],maison,group('Postgame story',[['looker','Looker investigations','Finish the Lumiose City investigation series.','Looker Bureau'],['mewtwo','Mewtwo','Catch Mewtwo at the Pokémon Village.','Unknown Dungeon']]));
add(['Sun','Moon'],tree,group('Postgame story',[['ultra-beasts','Ultra Beast investigation','Complete the Looker Episode.','Looker Episode'],['necrozma','Necrozma','Catch Necrozma after the investigation.','Ten Carat Hill']]));
add(['Ultra Sun','Ultra Moon'],tree,group('Postgame story',[['rainbow-rocket','Episode RR','Defeat Team Rainbow Rocket.','Episode RR'],['ultra-beasts','Ultra Beast encounter','Complete the postgame Ultra Beast event.','Ultra Beast']]));
add(['Sword','Shield'],tower,group('Postgame story',[['royal','Postgame sword and shield story','Finish the royal brothers storyline and catch the version legendary.','Sordward and Shielbert'],['tower-master','Master Ball Tier','Reach the top Battle Tower tier.','Battle Tower (Galar)']]));
add(['Legends: Arceus'],group('Postgame story',[['plates','Collect the remaining plates','Complete the remaining plate missions.','Mission'],['volo','Defeat Volo','Complete the Temple of Sinnoh battle.','Volo'],['arceus','Meet Arceus','Complete the final mission including the required species captures.','Arceus'],['reverie','Eternal Battle Reverie','Reach 50 wins and defeat Arceus.','Eternal Battle Reverie']]));
add(['Scarlet','Violet'],group('Postgame trainers',[...['Katy','Brassius','Iono','Kofu','Larry','Ryme','Tulip','Grusha'].map((x,i)=>['rematch-'+i,'Rematch '+x,'Complete the postgame Gym inspection.','Gym Leader']),['ace','Academy Ace Tournament','Win the academy tournament.','Academy Ace Tournament']]));
add(['Legends: Z-A'],group('Postgame goals',[['infinite','Infinite Z-A Royale','Win your first postgame Reward Match.','Z-A Royale'],['reward-20','Reward Match 20','Win the twentieth Reward Match.','Z-A Royale']]));
export const POSTGAME_GAMES=GAME_COMPLETIONS.filter(g=>catalog.has(g.game));
export const masterGame=game=>game==="Let's Go Pikachu"||game==="Let's Go Eevee";
export const postgameMilestones=game=>catalog.get(game)||[];
export const masterKey=id=>'master-'+id;
export const postgameTargets=game=>[...postgameMilestones(game),...(masterGame(game)?MASTER_TRAINERS.map(m=>({id:masterKey(m.id),label:m.name})):[])];
const recordKey=game=>'adventure:postgame-history:'+encodeURIComponent(game);
export const historyProgress=game=>get(recordKey(game),{})||{};
export const postgameDone=(game,run)=>run?.game===game?(run.postgame||{}):historyProgress(game);
export function runPostgameToggle(run,key){
 if(!postgameTargets(run.game).some(t=>t.id===key))throw Error('Unknown postgame challenge');
 return {...run,postgame:{...(run.postgame||{}),[key]:!run.postgame?.[key]}};
}
export function historyToggle(game,key){
 if(!postgameTargets(game).some(t=>t.id===key))throw Error('Unknown postgame challenge');
 const old=historyProgress(game);set(recordKey(game),{...old,[key]:!old[key]});
}
export function postgameCount(game,run){const done=postgameDone(game,run);return postgameTargets(game).filter(t=>done[t.id]).length;}
function btn(a,v,label,extra=''){return '<button type="button" class="outline-btn" data-adv-action="'+a+'" data-value="'+h(v)+'" '+extra+'>'+h(label)+'</button>';}
function selection(name,label,options,value){return '<label>'+h(label)+'<select data-adv-'+name+'>'+options.map(([v,l])=>'<option value="'+h(v)+'" '+(v===value?'selected':'')+'>'+h(l)+'</option>').join('')+'</select></label>';}
export function postgamePanel(game,run){if(!catalog.has(game))return '';const total=postgameTargets(game).length;return '<div class="adv-panel"><h3>Postgame Challenges</h3><p>'+postgameCount(game,run)+' / '+total+' tracked goals'+(masterGame(game)?' · includes Master Trainers':'')+'</p>'+btn('postgame-open',JSON.stringify([game,run?.id||'']),'View postgame challenges')+'</div>';}
export function postgamePage(s,runs,ctx){
 const game=POSTGAME_GAMES.some(g=>g.game===s.postGame)?s.postGame:"Let's Go Pikachu";
 const list=runs.filter(r=>!r.sideGame&&r.game===game),run=list.find(r=>r.id===s.postRun),done=postgameDone(game,run);
 const tasks=postgameMilestones(game),isMaster=masterGame(game);
 const status=s.postFilter||'all',loc=s.postLocation||'',q=String(s.postQuery||'').trim().toLowerCase();
 const matching=t=>status==='all'||(status==='done')===!!done[t];
 const found=MASTER_TRAINERS.filter(m=>matching(masterKey(m.id))&&(!loc||loc===m.location)&&(status!=='battle'||!m.cp)&&(status!=='cp'||!!m.cp)&&(!q||[m.name,m.trainer,m.location,String(m.id)].some(x=>String(x||'').toLowerCase().includes(q))));
 // Battle/CP are category filters, not completion status.
 const visible=(status==='battle'||status==='cp')?MASTER_TRAINERS.filter(m=>(status==='cp')===!!m.cp&&(!loc||loc===m.location)&&(!q||[m.name,m.trainer,m.location,String(m.id)].some(x=>String(x||'').toLowerCase().includes(q)))):found;
 const limit=s.postShown||30;
 const count=MASTER_TRAINERS.filter(m=>done[masterKey(m.id)]).length,goals=tasks.filter(t=>done[t.id]).length;
 const checked=(key)=>btn('postgame-toggle',key,done[key]?'✓ Completed':'Mark complete','aria-pressed="'+!!done[key]+'"');
 const rows=tasks.map(t=>'<div class="postgame-row"><div><b>'+h(t.label)+'</b><small>'+h(t.category)+' · '+h(t.detail)+'</small><a href="'+h(t.source)+'" target="_blank" rel="noopener">Guide reference</a></div>'+checked(t.id)+'</div>').join('');
 const masters=visible.slice(0,limit).map(m=>'<div class="postgame-row master-row"><div class="postgame-mon"><img src="'+h(sprite(m.id))+'" loading="lazy" alt="" data-adv-art><span hidden>#'+String(m.id).padStart(4,'0')+'</span></div><div><b>'+h(m.name)+'</b><small>'+h(m.trainer||'CP-based title')+' · '+h(m.location)+'</small><small>'+ (m.cp?'Show '+m.cp.toLocaleString('en-US')+'+ CP':'Lv. '+m.level+' · Same-species battle')+'</small>'+(m.moves?'<details><summary>Moves</summary><small>'+h(m.moves.join(' · '))+'</small></details>':'')+'</div>'+checked(masterKey(m.id))+'</div>').join('');
 return '<div class="adv-panel"><div class="adv-fields">'+selection('post-game','Game',POSTGAME_GAMES.map(g=>[g.game,g.game]),game)+selection('post-run','Record scope',[['','Lifetime history (manual)'],...list.map(r=>[r.id,r.name+(r.archived?' · Archived':'')])],run?.id||'')+'</div><p class="small-note">'+(run?'Only this playthrough is updated.':'Manual history is separate from individual playthroughs.')+' Existing badges, Dex completion and certificates are unaffected. Some goals may reveal story spoilers.</p></div>'+
 (isMaster?'<div class="adv-panel"><h2>Master Trainers</h2><p><b>'+count+' / 153 titles</b> · '+Math.round(count/153*100)+'%</p><progress class="postgame-progress" max="153" value="'+count+'"></progress><p class="small-note">Available after the League. 145 same-species battles and 8 CP checks. No items from the Bag during Master Trainer battles.</p><label>Search Pokémon, trainer, location or number<input data-adv-post-query value="'+h(q)+'" placeholder="Search Master Trainers"></label><div class="adv-fields">'+selection('post-filter','Filter',[['all','All titles'],['missing','Incomplete'],['done','Completed'],['battle','Battles'],['cp','CP checks']],status)+selection('post-location','Location',[['','All locations'],...[...new Set(MASTER_TRAINERS.map(m=>m.location))].sort().map(x=>[x,x])],loc)+'</div><p class="small-note">'+visible.length+' matching titles</p>'+masters+(!visible.length?'<p>No matching trainers.</p>':'')+(visible.length>limit?btn('postgame-more','', 'Show '+Math.min(30,visible.length-limit)+' more'):'')+'<p><a href="'+MASTER_SOURCE+'" target="_blank" rel="noopener">Master Trainer reference: Serebii</a></p></div>':'')+
 '<div class="adv-panel"><h2>'+ (isMaster?'Other postgame challenges':'Postgame milestones')+'</h2><p><b>'+goals+' / '+tasks.length+' tracked goals</b></p><progress class="postgame-progress" max="'+Math.max(1,tasks.length)+'" value="'+goals+'"></progress><p class="small-note">Curated milestones, not a complete list of everything possible in this game. Optional goals may have different unlock conditions.</p>'+rows+'</div>';
}
