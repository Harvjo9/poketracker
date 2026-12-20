// Game stat references: https://www.serebii.net/legendsz-a/anshasdonuts.shtml
// Cross-check: https://www.dittobase.com/legends-za/berries
export const DONUT_FLAVORS=['Sweet','Spicy','Sour','Bitter','Fresh'];
export const DONUT_POWERS={
 Sweet:['Sparkling','Alpha','Humungo','Teensy'],
 Spicy:['Move','Attack','Special Attack','Speed'],
 Sour:['Item','Big Haul','Mega Charging','Mega Conservation'],
 Bitter:['Defense','Special Defense','Resistance'],
 Fresh:['Encounter','Catching']
};
export const DONUT_EFFECTS={
 Sweet:['shiny','alpha','large','small'],Spicy:['combat','move','attack','speed'],
 Sour:['items','combat','bighaul','mega'],Bitter:['combat','defense','resistance'],Fresh:['encounter','catch']
};
export const FLAVOR_GOALS={Sweet:'Shiny, alpha and size hunting',Spicy:'Attack, move power and speed',Sour:'Item farming and Mega Evolution',Bitter:'Defense and resistance',Fresh:'Encounters and catching'};
export const DONUT_SOURCE='https://www.serebii.net/legendsz-a/anshasdonuts.shtml';
const rows=[
 ['Cheri',0,10,0,0,0,1,60],['Chesto',0,0,0,0,10,1,60],['Pecha',10,0,0,0,0,1,60],['Rawst',0,0,0,10,0,1,60],['Aspear',0,0,10,0,0,1,60],
 ['Oran',0,5,5,5,5,1,60],['Persim',5,5,5,0,5,1,60],['Lum',5,5,0,5,5,2,65],['Sitrus',5,0,5,5,5,2,65],['Pomeg',10,10,0,10,0,2,65],
 ['Kelpsy',0,0,10,10,10,2,65],['Qualot',10,10,10,0,0,2,65],['Hondew',0,10,0,10,10,2,65],['Grepa',10,0,10,0,10,2,65],['Tamato',0,15,0,0,10,2,65],
 ['Occa',10,15,0,0,0,3,70],['Passho',0,0,0,10,15,3,70],['Wacan',15,0,10,0,0,3,70],['Rindo',0,10,0,15,0,3,70],['Yache',0,0,15,0,10,3,70],
 ['Chople',0,15,0,10,0,3,70],['Kebia',0,0,10,0,15,3,70],['Shuca',15,10,0,0,0,3,70],['Coba',0,0,0,15,10,3,70],['Payapa',10,0,15,0,0,3,70],
 ['Tanga',0,20,10,0,0,3,70],['Charti',0,10,0,0,20,3,70],['Kasib',20,0,0,0,10,3,70],['Haban',10,0,0,20,0,3,70],['Colbur',0,0,20,10,0,3,70],
 ['Babiri',0,25,0,0,10,3,70],['Chilan',10,0,0,0,25,3,70],['Roseli',25,0,0,10,0,3,70],
 ['Hyper Cheri',0,40,0,0,0,5,80],['Hyper Chesto',0,0,0,0,40,3,100],['Hyper Pecha',40,0,0,0,0,2,100],['Hyper Rawst',0,0,0,40,0,3,110],['Hyper Aspear',0,0,40,0,0,4,90],
 ['Hyper Oran',10,20,15,15,0,6,90],['Hyper Persim',0,15,15,10,20,4,110],['Hyper Lum',20,15,10,0,15,3,110],['Hyper Sitrus',15,10,0,20,15,4,120],['Hyper Pomeg',30,35,0,0,5,7,140],
 ['Hyper Kelpsy',5,0,0,30,35,5,160],['Hyper Qualot',35,0,30,5,0,4,160],['Hyper Hondew',0,5,35,0,30,6,150],['Hyper Grepa',0,60,25,0,5,8,140],['Hyper Tamato',5,25,0,0,60,6,180],
 ['Hyper Occa',60,0,0,5,25,5,180],['Hyper Passho',25,0,5,60,0,6,200],['Hyper Wacan',0,5,60,25,0,7,160],['Hyper Rindo',15,55,0,5,25,9,210],['Hyper Yache',25,0,5,15,55,7,250],
 ['Hyper Chople',55,5,15,25,0,6,250],['Hyper Kebia',0,15,25,55,5,7,270],['Hyper Shuca',5,25,55,0,15,8,230],['Hyper Coba',10,95,0,10,5,10,240],['Hyper Payapa',5,0,10,10,95,8,300],
 ['Hyper Tanga',95,10,10,5,0,7,300],['Hyper Charti',0,10,5,95,10,8,330],['Hyper Kasib',10,5,95,0,10,9,270],['Hyper Haban',85,0,0,0,65,8,370],['Hyper Colbur',0,0,65,0,85,9,370],
 ['Hyper Babiri',0,0,65,85,0,9,400],['Hyper Chilan',0,85,0,65,0,9,370],['Hyper Roseli',0,65,85,0,0,10,340]
];
export const DONUT_BERRIES=rows.map(([name,...v])=>({name:name+' Berry',hyper:name.startsWith('Hyper '),flavors:v.slice(0,5),level:v[5],calories:v[6]}));
const lookup=new Map(DONUT_BERRIES.map(b=>[b.name,b]));
export const berryStats=name=>lookup.get(name);
export const artFlavor={Sweet:'Meringue',Spicy:'Curry',Sour:'Jam',Bitter:'Chocolate',Fresh:'Cream',Mix:'Rainbow'};
export const starsFor=score=>[120,240,350,700,960].filter(x=>score>=x).length;
export function donutStats(ingredients){
 const parts=String(ingredients).split(',').map(s=>s.trim()).map(s=>{const m=s.match(/^(\d+)\s*[×x]\s*(.+)$/);return {count:m?Number(m[1]):1,name:m?m[2]:s};});
 const totals=[0,0,0,0,0];let baseLevel=0,baseCalories=0,count=0;const berries=[],extras=[];
 for(const part of parts){const berry=lookup.get(part.name);if(!berry){extras.push(part.name);continue;}berries.push({...part,berry});count+=part.count;berry.flavors.forEach((v,i)=>totals[i]+=v*part.count);baseLevel+=berry.level*part.count;baseCalories+=berry.calories*part.count;}
 const score=totals.reduce((a,b)=>a+b,0),stars=starsFor(score),max=Math.max(...totals),dominant=DONUT_FLAVORS.filter((_,i)=>totals[i]===max&&max>0);
 return {totals,score,stars,dominant,count,berries,extras,level:Math.floor(baseLevel*(10+stars)/10),calories:Math.floor(baseCalories*(10+stars)/10),flavor:dominant.length>1?'Mix':dominant[0]};
}
export const flavorBudget=points=>[120,160,200,300,360,420,525,700,760].filter(x=>points>=x).length;
const mix=(...items)=>items.map(([count,name])=>count+' × '+name+' Berry').join(', ');
const catalog=[];
function add(id,name,ingredients,description){const stats=donutStats(ingredients);if(stats.count>8||stats.extras.length||stats.stars<1)throw Error('Invalid donut guide: '+id);catalog.push({id:'donut-guide-'+id,group:'donut',name,ingredients,powers:description,guide:true,flavor:stats.flavor,stars:stats.stars,flavorScore:stats.score,artName:artFlavor[stats.flavor]+' Donut',num:null,source:DONUT_SOURCE});}
const profiles=[
 ['sweet','Sweet','Roseli','Occa','Tanga','Haban'],
 ['spicy','Spicy','Babiri','Grepa','Coba','Chilan'],
 ['sour','Sour','Colbur','Wacan','Kasib','Roseli'],
 ['bitter','Bitter','Haban','Passho','Charti','Babiri'],
 ['fresh','Fresh','Chilan','Tamato','Payapa','Colbur']
];
for(const [id,label,regular,mid,top,alt] of profiles){
 add(id+'-regular',label+' · Regular berry recipe',mix([6,regular]),'Uses regular berries instead of Hyper berries.');
 add(id+'-early',label+' · Early Hyper recipe',mix([3,'Hyper '+mid]),'Three berries; useful before upgrading butter.');
 add(id+'-efficient',label+' · Efficient Hyper blend',mix([4,'Hyper '+mid],[2,'Hyper '+top]),'Six berries; conserves the strongest single-flavor berry.');
 add(id+'-energy',label+' · High-energy blend',mix([6,'Hyper '+alt],[2,'Hyper '+top]),'Eight berries; prioritizes energy and strong flavor.');
 add(id+'-balanced',label+' · Accessible blend',mix([4,'Hyper '+mid],[4,'Hyper '+alt]),'Eight berries; alternative to spending the rarest single-flavor berry.');
}
// Deliberately computed exact dominant ties, not guessed results. Choose one strong two- or three-berry blend per flavor pair.
const hyper=DONUT_BERRIES.filter(b=>b.hyper);
for(let i=0;i<5;i++)for(let j=i+1;j<5;j++){
 const goal=[DONUT_FLAVORS[i],DONUT_FLAVORS[j]];let best=null;
 for(let a=0;a<hyper.length;a++)for(let b=a+1;b<hyper.length;b++)for(let n=1;n<8;n++){
  const str=mix([n,hyper[a].name.replace(/ Berry$/,'')],[8-n,hyper[b].name.replace(/ Berry$/,'')]);const st=donutStats(str);
  if(st.dominant.length!==2||!goal.every(f=>st.dominant.includes(f)))continue;
  const rank=st.totals[i]*10000+st.calories;if(!best||rank>best.rank)best={str,rank};
 }
 if(best)add('rainbow-'+goal.join('-').toLowerCase(),goal.join(' + ')+' · Rainbow donut',best.str,'Targets both tied flavors; powers may roll from either family.');
}
add('sweet-sour-hunt','Shiny hunting + item farming',mix([3,'Hyper Haban'],[2,'Hyper Roseli'],[1,'Hyper Babiri'],[1,'Hyper Chople'],[1,'Hyper Wacan']),'Sweet + sour rainbow blend; targets Sparkling, Alpha and item-related rolls.');
add('sweet-fresh-hunt','Shiny hunting + catching',mix([6,'Hyper Haban'],[1,'Hyper Payapa'],[1,'Hyper Yache']),'Sweet/fresh rainbow blend; targets hunting and encounter-related rolls.');
export const EXTRA_DONUTS=catalog;
