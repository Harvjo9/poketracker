import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdtempSync,rmSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
const www=join(process.cwd(),'app/src/main/assets/www');
const mem=new Map();globalThis.localStorage={getItem:k=>mem.get(k)||null,setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k)};
const {adventureState,renderAdventure}=await import(pathToFileURL(join(www,'adventure.js')));
const {profile}=await import(pathToFileURL(join(www,'adventure-data.js')));
const ctx={mon:()=>null};
const za=profile('Lumiose','Legends: Z-A');
const entries=[...za.targets,...za.opponents].map(t=>['Lumiose','Legends: Z-A',t.id]);
for(const [region,game] of [['Kanto','FireRed'],['Sinnoh','Platinum'],['Hisui','Legends: Arceus']]){
  const p=profile(region,game);
  for(const t of [p.targets[0],p.opponents[0]].filter(Boolean))entries.push([region,game,t.id]);
}
const fragments=entries.map(([region,game,trainer])=>{
 const html=renderAdventure({...adventureState(),page:'profile',region,game,trainer},ctx);
 assert.match(html,/class="adv-panel adv-profile"/);
 if(/^rank-[a-z]$/.test(trainer)){
  assert.match(html,/class="adv-image adv-rank-art adv-portrait"/);
  assert.match(html,/adv-badge-detail/);
 }
 // Disable network loading in the test; actual layout uses existing image element styles.
 return html.replace(/ src="https?:[^"]+"/g,' src=""');
});
const index=readFileSync(join(www,'index.html'),'utf8');
const styles=[...index.matchAll(/href="\.\/([^"]+\.css)"/g)].map(m=>readFileSync(join(www,m[1]),'utf8')).join('\n');
assert.match(styles,/\.adv-profile \.adv-profile-head\{display:grid;grid-template-columns:clamp\(62px,24%,95px\) minmax\(0,1fr\)/);
const widths=[320,360,393,430,768],themes=['blue','classic','rotom'];
const esc=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const frames=widths.flatMap(w=>themes.map(theme=>'<iframe data-width="'+w+'" data-theme="'+theme+'" style="width:'+w+'px;height:800px;display:block;border:0" srcdoc="'+esc('<!doctype html><html data-theme="'+theme+'"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>'+styles+'\nbody{margin:0;padding:12px;box-sizing:border-box}</style></head><body>'+fragments.join('')+'</body></html>')+'"></iframe>')).join('');
const code=`window.addEventListener('load',()=>{try{let n=0;for(const frame of document.querySelectorAll('iframe')){const doc=frame.contentDocument;const items=[...doc.querySelectorAll('.adv-profile .adv-profile-head')];if(items.length!==${entries.length})throw Error('missing profile fixtures');for(const el of items){let p=el.getBoundingClientRect(),a=el.firstElementChild.getBoundingClientRect(),t=el.lastElementChild.getBoundingClientRect(),h=el.querySelector('h2').getBoundingClientRect();if(a.width>96||t.width<100||p.height>170||t.left<a.right-1||t.right>p.right+1||h.right>p.right+1||p.right>Number(frame.dataset.width))throw Error(JSON.stringify({width:frame.dataset.width,theme:frame.dataset.theme,title:el.querySelector('h2').textContent,art:a.width,text:t.width,height:p.height,right:p.right}));n++;}}document.querySelector('#result').textContent='PASS '+n+' responsive trainer headers';}catch(e){document.querySelector('#result').textContent='FAIL '+e.message;}});`;
const html='<!doctype html><html><body><div id="result">PENDING</div>'+frames+'<script>'+code+'</script></body></html>';
const dir=mkdtempSync(join(tmpdir(),'pokepanion-layout-'));const fixture=join(dir,'layout.html');writeFileSync(fixture,html);
const options=[process.env.CHROME_BIN,'/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/opt/google/chrome/chrome','/usr/lib/chromium/chromium'].filter(Boolean);
const chrome=options.find(existsSync);
if(process.argv.includes('--markup-only')){console.log('Profile markup passed for '+entries.length+' fixtures; actual browser check not run.');rmSync(dir,{recursive:true,force:true});process.exit(0);}
assert(chrome,'Chromium/Chrome is required for responsive geometry verification.');
const result=spawnSync(chrome,['--headless','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--disable-background-networking','--no-first-run','--dump-dom','--virtual-time-budget=8000','--user-data-dir='+join(dir,'chrome'),pathToFileURL(fixture).href],{encoding:'utf8',maxBuffer:32*1024*1024,timeout:90000});
const outcome=result.stdout?.match(/<div id="result">([^<]+)<\/div>/)?.[1];
rmSync(dir,{recursive:true,force:true});
assert.equal(result.status,0,result.stderr?.slice(-1800));
assert.equal(outcome,'PASS '+(widths.length*themes.length*entries.length)+' responsive trainer headers',outcome||'Browser did not report geometry results');
console.log(outcome+' at 320–768px in blue, classic and rotom themes.');
