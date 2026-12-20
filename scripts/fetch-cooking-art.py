"""Cache source-linked food, ingredient and rating art where exact references are available."""
import concurrent.futures, json, pathlib, subprocess, urllib.request, urllib.parse, re, unicodedata
from html.parser import HTMLParser
base=pathlib.Path('app/src/main/assets/www/assets/cooking')
base.mkdir(parents=True,exist_ok=True)
data=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {DONUT_BERRIES} from './app/src/main/assets/www/donut-guide.js'; import {COOKING_RECIPES} from './app/src/main/assets/www/cooking-data.js'; import {ingredientParts,CURRY_RANKS,recipeArt} from './app/src/main/assets/www/cooking-art.js'; console.log(JSON.stringify({rows:COOKING_RECIPES.map(r=>({...r,artUrl:recipeArt(r)})),ingredients:[...new Map([...COOKING_RECIPES,...DONUT_BERRIES.map(b=>({group:'donut',ingredients:b.name}))].flatMap(ingredientParts).map(x=>[x.key,x])).values()],ranks:CURRY_RANKS}));"],text=True))
rows=data['rows']
def fetch(url):
    req=urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0','Referer':urllib.parse.urljoin(url,'/')})
    with urllib.request.urlopen(req,timeout=8) as r:return r.read(8*1024*1024)
def norm(s):
    s=unicodedata.normalize('NFKD',s)
    return re.sub(r'[^a-z0-9]','',s.casefold())
class Table(HTMLParser):
    def __init__(self):super().__init__();self.rows=[];self.row=None;self.images=[]
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=='tr':
            if self.row:self.rows.append(self.row)
            self.row={'text':[],'images':[]}
        if tag=='img' and a.get('src'):
            obj=(a.get('alt',''),a['src']);self.images.append(obj)
            if self.row is not None:self.row['images'].append(obj)
    def handle_data(self,data):
        if self.row is not None and data.strip():self.row['text'].append(data.strip())
    def handle_endtag(self,tag):
        if tag=='tr' and self.row is not None:self.rows.append(self.row);self.row=None
sources={
 'curry':['https://www.serebii.net/swordshield/currydex.shtml'],
 'sandwich':['https://www.serebii.net/scarletviolet/sandwich.shtml'],
 'sleep':['https://www.serebii.net/pokemonsleep/dishes.shtml'],
 'quest':['https://www.serebii.net/quest/cooking.shtml'],
 'poffin':['https://www.serebii.net/brilliantdiamondshiningpearl/poffin.shtml','https://bulbapedia.bulbagarden.net/wiki/Poffin'],
 'donut':['https://bulbapedia.bulbagarden.net/wiki/Donut','https://www.serebii.net/legendsz-a/anshasdonuts.shtml'],
 'block':['https://bulbapedia.bulbagarden.net/wiki/Pok%C3%A9block'],
 'juice':['https://bulbapedia.bulbagarden.net/wiki/Apriblender'],
 'cake':['https://www.serebii.net/legendsarceus/likedfood.shtml']
}
extra=['https://www.serebii.net/swordshield/ingredients.shtml','https://www.serebii.net/scarletviolet/ingredients.shtml','https://www.serebii.net/pokemonsleep/ingredients.shtml','https://www.serebii.net/legendsarceus/items.shtml','https://www.serebii.net/legendsz-a/items.shtml']
urls=list(dict.fromkeys([u for ls in sources.values() for u in ls]+extra))
def read_page(url):
    try:
        p=Table();p.feed(fetch(url).decode('utf-8','replace'));return url,p
    except Exception as exc:print('Page unavailable:',url,type(exc).__name__);return url,None
with concurrent.futures.ThreadPoolExecutor(max_workers=12) as pool:pages=dict(pool.map(read_page,urls))
def image_candidates(name,url, *, strict=False):
    p=pages.get(url)
    if not p:return []
    n=norm(name)
    paths=[src for alt,src in p.images if norm(alt)==n]
    if not paths:
        paths=[src for row in p.rows if any(norm(t)==n for t in row['text']) for alt,src in row['images'] if norm(alt)==n]
    if not paths and not strict:
        # The reference tables have a picture column immediately before the exact named dish or item.
        for row in p.rows:
            if any(norm(t)==n for t in row['text']) and row['images']:
                candidates=[src for alt,src in row['images'] if norm(alt) in (n,'','image', 'picture') and not re.search(r'/(type|types|icons|nav|flags)/',src,re.I)]
                if candidates:paths.append(candidates[0]);break
    return [urllib.parse.urljoin(url,src) for src in paths if urllib.parse.urlparse(urllib.parse.urljoin(url,src)).hostname in ('www.serebii.net','serebii.net','archives.bulbagarden.net','bulbapedia.bulbagarden.net')]
jobs={}
def add(ident,candidates):
    jobs[ident]=list(dict.fromkeys(candidates))
itemroot='https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/'
for row in rows:
    candidates=[row['artUrl']] if row.get('artUrl') else []
    for url in sources.get(row['group'],[]):
        candidates+=image_candidates(row['artName'],url)
        if row['id']=='curry-151':
            candidates+=image_candidates('Gigantamix Curry',url)+image_candidates('Gigantamax Curry',url)
    if row['group'] in ('block','cake','poffin','juice'):
        candidates.append(itemroot+row['id'].split('-',1)[1]+'.png')
    add(row['id'],candidates)
for item in data['ingredients']:
    name,key=item['name'],item['key']
    c=[]
    # Prefer exact game-specific matching item names; PokeAPI has most berries and modern items.
    for url in sources.get(item['group'],[]):c+=image_candidates(name,url)
    groupExtra={'curry':[extra[0]],'sandwich':[extra[1]],'sleep':[extra[2]],'cake':[extra[3]],'donut':[extra[4]]}
    for url in groupExtra.get(item['group'],[]):c+=image_candidates(name,url)
    if item['group'] not in ('sleep','quest'):c.append(itemroot+item['itemKey']+'.png')
    add('ingredient-'+key,c)
for rank in data['ranks']:add(pathlib.Path(rank['local']).stem,[rank['url']])
def cache(job):
    ident,candidates=job
    for url in candidates:
        try:
            d=fetch(url)
            if not(d.startswith(b'\x89PNG\r\n\x1a\n') or d.startswith(b'\xff\xd8') or d.startswith(b'GIF8') or d.startswith(b'RIFF')):continue
            (base/(ident+'.png')).write_bytes(d);return ident,True
        except Exception:continue
    return ident,False
# Reuse each downloaded URL across duplicate curry pictures via a shared cache.
import functools, threading
rawfetch=fetch
@functools.lru_cache(maxsize=1200)
def fetch(url):return rawfetch(url)
with concurrent.futures.ThreadPoolExecutor(max_workers=20) as pool:results=dict(pool.map(cache,jobs.items()))
print('Cooking dish pictures:',sum(results.get(r['id'],False) for r in rows),'/',len(rows))
print('Cooking ingredient pictures:',sum(v for k,v in results.items() if k.startswith('ingredient-')),'/',len(data['ingredients']))
print('Cooking rating pictures:',sum(v for k,v in results.items() if k.startswith('rank-')),'/',len(data['ranks']))
print('Unavailable dish artwork:',[r['id'] for r in rows if not results.get(r['id'])])
