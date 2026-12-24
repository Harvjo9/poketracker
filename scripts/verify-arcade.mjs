import assert from 'node:assert/strict';
import {arcadeState,buildQuestions,dailyRng,dayKey,start,action,scoreKey,renderArcade,MODES} from '../app/src/main/assets/www/arcade.js';
import {typeFactor} from '../app/src/main/assets/www/discovery.js';
const species=Array.from({length:151},(_,i)=>({id:i+1,name:'Species '+(i+1),gen:1}));
const rec={};
const ctx={species,ency:{species:Object.fromEntries(species.map(m=>[m.id,{default:m.id,parent:m.id>1?m.id-1:null,genus:'Genus '+m.id}])),forms:Object.fromEntries(species.map(m=>[m.id,{stats:[m.id,m.id+1,m.id+2,m.id+3,m.id+4,m.id+5]}]))},gyms:Array.from({length:15},(_,i)=>({name:'Trainer '+i,town:'Town '+i,game:'Game'})),get:(k,d)=>rec[k]??d,set:(k,v)=>{rec[k]=v;},art:()=>'<img alt="">'};
const s=arcadeState();
for(const [mode] of MODES.filter(x=>x[0]!=='memory'&&x[0]!=='daily')){s.mode=mode;const qs=buildQuestions(s,ctx,dailyRng('2026-12-24'));assert.equal(qs.length,10,mode);for(const q of qs){assert.equal(q.options.filter(x=>x===q.answer).length,1);assert.equal(new Set(q.options).size,q.options.length);}}
s.mode='daily';assert.deepEqual(buildQuestions(s,ctx,dailyRng('2026-12-24')),buildQuestions(s,ctx,dailyRng('2026-12-24')));
assert.equal(dayKey(new Date(2026,11,24)), '2026-12-24');
start(s,'number',ctx);for(const q of s.questions){action(s,'answer',q.options.indexOf(q.answer),ctx);action(s,'answer',0,ctx);action(s,'next','',ctx);}assert.equal(s.score,10);assert.equal(rec[scoreKey(s)].best,10);action(s,'next','',ctx);assert.equal(rec[scoreKey(s)].played,1);
start(s,'memory',ctx);for(const id of new Set(s.cards.map(c=>c.id))){const indices=s.cards.map((c,i)=>c.id===id?i:-1).filter(i=>i>=0);for(const i of indices)action(s,'card',i,ctx);}assert.equal(s.finished,true);assert.equal(rec[scoreKey(s)].best,4);
assert.ok(Object.keys(rec).every(k=>k.startsWith('arcade:')));assert.equal(typeFactor('fire','grass'),2);
s.mode='';assert.match(renderArcade(s,ctx),/Trainer Arcade/);console.log('Arcade questions, daily determinism, score isolation, duplicate-answer guard, memory & render checks passed.');
