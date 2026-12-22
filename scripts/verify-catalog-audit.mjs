import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {COLLECTIONS} from '../app/src/main/assets/www/data.js';
import {AUDIT_TRADES,AUDIT_GIFTS,AUDIT_ENCOUNTERS} from '../app/src/main/assets/www/catalog-audit.js';
import {exactFormArtAvailable} from '../app/src/main/assets/www/entry-art.js';
import {groupTrainerTrades,enrichEvent} from '../app/src/main/assets/www/event-records.js';
const dir='app/src/main/assets/www/assets/';
const e=JSON.parse(await fs.readFile(dir+'encyclopedia.json')),d=JSON.parse(await fs.readFile(dir+'discovery.json'));
for(let id=1;id<=1025;id++){
 const s=e.species[id],f=e.forms[s.default],r=d.forms[s.default];
 assert.ok(f.height>0&&f.weight>0&&f.stats.length===6,'Invalid dimensions/stats: '+id);
 assert.ok(r.types.length>=1&&r.abilities.length>=1,'Missing types/abilities: '+id);
}
for(const [id,rows,total] of [['trainer',AUDIT_TRADES,330],['gifts',AUDIT_GIFTS,313],['special-encounters',AUDIT_ENCOUNTERS,25]]){
 const c=COLLECTIONS.find(x=>x.id===id);
 assert.equal(c.items.length,total);
 assert.equal(new Set(c.items.map(x=>x.id)).size,total);
 for(const r of rows){assert.ok(e.species[r.speciesId]);assert.ok(r.sourceUrl.startsWith('https://'));assert.ok(r.location&&r.game&&r.generation);}
 if(id==='trainer')assert.deepEqual([...new Set(c.items.map(x=>x.generation))].sort(),[1,2,3,4,5,6,7,8,9]);
}
const trades=COLLECTIONS.find(x=>x.id==='trainer').items,groups=groupTrainerTrades(trades);
assert.equal(groups.length,201);
assert.deepEqual(groups.flatMap(x=>x.tradeVersions.map(r=>r.id)).sort(),trades.map(x=>x.id).sort());
assert.ok(trades.some(x=>x.id==='red-122')&&trades.some(x=>x.id==='blue-122'));
const v=COLLECTIONS.find(x=>x.id==='variants').items;
assert.equal(v.length,333);
assert.deepEqual(v.filter(x=>x.required!==false&&!exactFormArtAvailable('variants',x)).map(x=>x.id).sort(),['1012:artisan','1013:masterpiece','854:antique','855:antique']);
assert.equal(enrichEvent({id:'archive-b776f89da94b83b17937'}).trainerId,'230512');
console.log('Catalog audit: 1,025 species data, 330 trade keys in 201 groups, 313 gifts, 25 encounters, 333 variant keys; 4 shared-art forms.');
