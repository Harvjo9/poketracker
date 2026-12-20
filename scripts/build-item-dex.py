"""Build offline item reference from the same pinned PokeAPI snapshot as Discovery.
Location sources are independently matched by exact normalized item name and source table.
Game descriptions/indices are not proof of attainability."""
import csv, io, json, pathlib, urllib.request, urllib.parse, re, unicodedata, concurrent.futures
from html.parser import HTMLParser
ROOT=pathlib.Path('app/src/main/assets/www/assets')
DEST=ROOT/'item-dex.json'; ART=ROOT/'item-dex'; ART.mkdir(exist_ok=True)
PIN=json.loads((ROOT/'discovery.json').read_text())['source']
RAW=f'https://raw.githubusercontent.com/PokeAPI/pokeapi/{PIN}/data/v2/csv/'
def fetch(url, timeout=18):
    req=urllib.request.Request(url,headers={'User-Agent':'PokeTrack personal reference catalog/1.0','Accept':'*/*'})
    with urllib.request.urlopen(req,timeout=timeout) as r:return r.read(32*1024*1024)
def table(name):return list(csv.DictReader(io.StringIO(fetch(RAW+name+'.csv').decode('utf-8-sig'))))
def norm(s):return re.sub(r'[^a-z0-9]','',unicodedata.normalize('NFKD',s).casefold())
def clean(s):return re.sub(r'\s+',' ',s.replace('\u00ad','')).strip()
def pretty(s):return s.replace('-', ' ').title()
names=['items','item_names','item_categories','item_category_prose','item_flavor_text','item_prose','item_game_indices','version_groups','machines']
with concurrent.futures.ThreadPoolExecutor(max_workers=9) as pool: raw=dict(zip(names,pool.map(table,names)))
cats={r['id']:r['identifier'] for r in raw['item_categories']}
catNames={r['item_category_id']:r['name'] for r in raw['item_category_prose'] if r['local_language_id']=='9'}
en={r['item_id']:r['name'] for r in raw['item_names'] if r['local_language_id']=='9'}
groups={r['id']:r['identifier'] for r in raw['version_groups']}
games={v:pretty(v) for v in groups.values()}
games.update({'red-blue':'Red / Blue','gold-silver':'Gold / Silver','ruby-sapphire':'Ruby / Sapphire','firered-leafgreen':'FireRed / LeafGreen','diamond-pearl':'Diamond / Pearl','heartgold-soulsilver':'HeartGold / SoulSilver','black-white':'Black / White','black-2-white-2':'Black 2 / White 2','x-y':'X / Y','omega-ruby-alpha-sapphire':'Omega Ruby / Alpha Sapphire','sun-moon':'Sun / Moon','ultra-sun-ultra-moon':'Ultra Sun / Ultra Moon','lets-go-pikachu-lets-go-eevee':"Let's Go, Pikachu / Eevee",'sword-shield':'Sword / Shield','brilliant-diamond-shining-pearl':'Brilliant Diamond / Shining Pearl','legends-arceus':'Legends: Arceus','scarlet-violet':'Scarlet / Violet','legends-za':'Legends: Z-A','mega-dimension':'Mega Dimension'})
items={r['id']:{'id':r['identifier'],'name':en.get(r['id'],pretty(r['identifier'])),'category':cats.get(r['category_id'],'other'),'categoryName':catNames.get(r['category_id'],pretty(cats.get(r['category_id'],'other'))),'texts':{},'locations':{},'generations':[],'machines':{},'effect':'','art':False} for r in raw['items']}
for r in raw['item_flavor_text']:
    if r['language_id']=='9' and r['item_id'] in items and r['version_group_id'] in groups and r['flavor_text'].strip():items[r['item_id']]['texts'][groups[r['version_group_id']]]=clean(r['flavor_text'])
for r in raw['item_prose']:
    if r['local_language_id']=='9' and r['item_id'] in items:items[r['item_id']]['effect']=clean(r['short_effect'] or r['effect'])[:420]
for r in raw['item_game_indices']:
    if r['item_id'] in items and r['generation_id'].isdigit():items[r['item_id']]['generations'].append(int(r['generation_id']))
discovery=json.loads((ROOT/'discovery.json').read_text())
for r in raw['machines']:
    if r['item_id'] in items and r['version_group_id'] in groups:
        move=discovery['moves'].get(r['move_id'],{}).get('name')
        if move:items[r['item_id']]['machines'][groups[r['version_group_id']]]=pretty(move)
by_name={}
for r in items.values():
    for key in {norm(r['name']),norm(r['id'])}:by_name.setdefault(key,[]).append(r)
# Read only rows of four-column item tables; nested tables remain inside their original cells.
class ItemTables(HTMLParser):
    def __init__(self):super().__init__(convert_charrefs=True);self.stack=[];self.rows=[]
    def handle_starttag(self,t,attrs):
        a=dict(attrs)
        if t=='tr':self.stack.append({'cells':[],'cell':None,'images':[]})
        if not self.stack:return
        row=self.stack[-1]
        if t in ('td','th'):
            row['cell']=[];row['cells'].append(row['cell'])
        if t=='img' and a.get('src'):
            row['images'].append(a['src'])
        if t in ('br','p','li','div') and row['cell'] is not None:row['cell'].append(' · ')
    def handle_data(self,s):
        if self.stack and self.stack[-1]['cell'] is not None:self.stack[-1]['cell'].append(s)
    def handle_endtag(self,t):
        if not self.stack:return
        if t in ('td','th'):self.stack[-1]['cell']=None
        if t=='tr':
            row=self.stack.pop()
            vals=[clean(' '.join(c)).strip(' ·') for c in row['cells']]
            if self.stack and self.stack[-1]['cell'] is not None:self.stack[-1]['cell'].extend(vals)
            if len(vals)==4 and row['images']:self.rows.append((vals,row['images']))
pages={'lets-go-pikachu-lets-go-eevee':'letsgopikachueevee/items.shtml','sword-shield':'swordshield/items.shtml','brilliant-diamond-shining-pearl':'brilliantdiamondshiningpearl/items.shtml','legends-arceus':'legendsarceus/items.shtml','scarlet-violet':'scarletviolet/items.shtml','legends-za':'legendsz-a/items.shtml'}
def page(pair):
    game,path=pair;url='https://www.serebii.net/'+path
    try:
        p=ItemTables();p.feed(fetch(url).decode('utf-8','replace'));return game,url,p.rows
    except Exception as e:print('Location source unavailable:',game,type(e).__name__);return game,url,[]
with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool: results=list(pool.map(page,pages.items()))
art_candidates={}
for game,url,rows in results:
    matched=0
    for vals,imgs in rows:
        _,name,description,location=vals;match=by_name.get(norm(name),[])
        if len(match)!=1 or not description or name.lower()=='name':continue
        item=match[0]
        if location and location not in ('-','--','???','None','N/A','—'):
            item['locations'][game]={'text':location[:950],'source':url};matched+=1
        # Only matching item rows supply picture alternatives, not generic Pokémon illustrations.
        src=urllib.parse.urljoin(url,imgs[0])
        if urllib.parse.urlparse(src).hostname in ('www.serebii.net','serebii.net') and re.search(r'item|berry|megastone',src,re.I):art_candidates.setdefault(item['id'],[]).append(src)
    print(game,'location rows',matched)
# Individually checked references for important items if the source table parser has no match.
manual={
 'linking-cord':{'legends-arceus':('Jubilife Village trading post (1,000 MP), space-time distortions and selected request rewards.','https://www.serebii.net/itemdex/linkingcord.shtml')},
 'dawn-stone':{'brilliant-diamond-shining-pearl':('Route 225, Mt. Coronet, Grand Underground; Pickup.','https://www.serebii.net/brilliantdiamondshiningpearl/items.shtml')},
 'ice-stone':{'legends-arceus':('Avalanche Slopes, snow piles in Alabaster Icelands, Jubilife Village shops and selected rewards.','https://www.serebii.net/legendsarceus/items.shtml')},
 'charizardite-x':{'legends-za':('Shop on Vernal Avenue.','https://www.serebii.net/legendsz-a/megastones.shtml')},
 'charizardite-y':{'legends-za':('Shop on Vernal Avenue.','https://www.serebii.net/legendsz-a/megastones.shtml')},
 'absolite-z':{'legends-za':('Hyperspace Disaster Arena.','https://www.serebii.net/legendsz-a/megastones.shtml')},
 'golurkite':{'legends-za':('See Mega Stone locations guide.','https://www.serebii.net/legendsz-a/megastones.shtml')},
}
slugs={r['id']:r for r in items.values()}
for slug,ls in manual.items():
    if slug in slugs:
        for game,(txt,src) in ls.items():slugs[slug]['locations'].setdefault(game,{'text':txt,'source':src})
# Discover the sprite directory tree to avoid downloading known-missing file names.
sprite_root='https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/'
available=None
try:
    def tree(ref):return json.loads(fetch('https://api.github.com/repos/PokeAPI/sprites/git/trees/'+ref))['tree']
    s=next(x['sha'] for x in tree('master') if x['path']=='sprites')
    a=next(x['sha'] for x in tree(s) if x['path']=='items')
    available={x['path'] for x in tree(a) if x['type']=='blob'}
except Exception as e:print('Sprite directory listing unavailable:',type(e).__name__)
def cache(item):
    slug=item['id'];p=ART/(slug+'.png')
    urls=([sprite_root+slug+'.png'] if available is None or slug+'.png' in available else [])+art_candidates.get(slug,[])
    for url in dict.fromkeys(urls):
        try:
            data=fetch(url,timeout=5)
            if data.startswith(b'\x89PNG\r\n\x1a\n'):p.write_bytes(data);item['art']=True;return True
        except Exception:pass
    return False
with concurrent.futures.ThreadPoolExecutor(max_workers=48) as pool: artcount=sum(pool.map(cache,items.values()))
for item in items.values():item['generations']=sorted(set(item['generations']))
out={'source':PIN,'games':games,'items':sorted(items.values(),key=lambda r:r['name'].casefold())}
assert len(items)>1800 and any(r['id']=='fire-stone' and r['texts'] for r in items.values())
assert all(re.fullmatch(r'[a-z0-9-]+',r['id']) for r in items.values())
DEST.write_text(json.dumps(out,ensure_ascii=False,separators=(',',':')))
print('Item reference:',len(items),'items;',artcount,'local sprites;',sum(bool(x['locations']) for x in items.values()),'with locations')
