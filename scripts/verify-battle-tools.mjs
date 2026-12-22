import assert from 'node:assert/strict';
import fs from 'node:fs';
const mem=new Map();globalThis.localStorage={getItem:k=>mem.get(k)||null,setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k)};globalThis.confirm=()=>true;
const base='../app/src/main/assets/www/';
const {recommendations,ROLE_CONFIG}=await import(base+'battle-advisor.js');
const {renderBattle,battleAction,battleSubmit,leagues,newLeague}=await import(base+'battle-tools.js');
const {typeFactor,defensive,pretty}=await import(base+'discovery.js');
const {moveChoices,team,TEAM_PREFIX,listTeams}=await import(base+'team-builder.js');
const {set,get,getRecords,exportBackup,importBackup}=await import(base+'store.js');
const read=n=>JSON.parse(fs.readFileSync(new URL(base+'assets/'+n+'.json',import.meta.url)));
const ctx={data:read('discovery'),ency:read('encyclopedia'),mon:id=>({name:String(id)}),render(){},notify(msg){if(!['Suggested set saved.','Trainer saved.','League saved.'].includes(msg))throw Error(msg)}};
assert.equal(typeFactor('electric','ground'),0);assert.equal(typeFactor('fire','grass'),2);assert.equal(defensive(['water','ground']).find(x=>x[0]==='electric')[1],0);
const o={game:'game:scarlet',role:'support',format:'doubles',excludeUsed:true};const a=recommendations(ctx,o);assert(a.length>0);for(const r of a){assert(r.planned.moves.filter(Boolean).length>0);const moves=moveChoices(ctx.data,r.id,o.game).map(m=>pretty(m.name));assert(r.planned.moves.filter(Boolean).every(m=>moves.includes(m)));assert(!ctx.data.species[ctx.data.forms[r.id].species].legendary);assert(r.planned.ev.reduce((n,v)=>n+v,0)<=510);}
for(const role of Object.keys(ROLE_CONFIG)){const rows=recommendations(ctx,{...o,role});assert(rows.length,role);}
const s={page:'battle-chart',advisorOpts:o};const html=renderBattle(s,ctx);assert.equal((html.match(/<td /g)||[]).length,324);
set('main:25:Male',true);set('adventure:passport',{name:'Existing'});
const before=getRecords();battleAction(s,'advisor','',ctx);assert.match(renderBattle(s,ctx),/Smart Team Advisor/);assert.deepEqual(getRecords(),before);
const submit=(kind,obj)=>{const f=new FormData();for(const [k,v] of Object.entries(obj))f.set(k,v);return battleSubmit(s,kind,f,ctx);};
battleAction(s,'preview',String(a[0].id),ctx);assert.match(renderBattle(s,ctx),/Recommended moves/);await submit('apply',{target:'new',slot:'First empty'});assert.equal(listTeams(getRecords()).length,1);
assert.equal(newLeague({name:'Test',kind:'league'}).slots.length,13);assert.equal(newLeague({name:'Test',kind:'gym'}).slots.length,1);
await submit('new-league',{name:'My League',region:'Custom',game:o.game,kind:'league'});assert.equal(leagues()[0].slots.length,13);battleAction(s,'trainer',leagues()[0].slots[0].id,ctx);await submit('trainer',{name:'Joe',town:'Town',type:'electric',badge:'Spark',notes:'Test'});assert.equal(leagues()[0].slots[0].name,'Joe');battleAction(s,'create-linked','team',ctx);assert.equal(listTeams(getRecords()).length,2);assert(leagues()[0].slots[0].team);assert.equal(get('main:25:Male'),true);assert.equal(get('adventure:passport').name,'Existing');const backup=exportBackup();assert(JSON.stringify(backup).includes('My League'));console.log('Battle Tools verified: chart, '+Object.keys(ROLE_CONFIG).length+' roles, game-indexed moves, explicit team save, independent leagues and backup.');
