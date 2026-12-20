"""Cache source-linked recipe artwork, when available. Never synthesize game artwork."""
import concurrent.futures, json, pathlib, subprocess, urllib.request, urllib.parse
from html.parser import HTMLParser
base=pathlib.Path('app/src/main/assets/www/assets/cooking')
base.mkdir(parents=True,exist_ok=True)
rows=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {COOKING_RECIPES} from './app/src/main/assets/www/cooking-data.js'; console.log(JSON.stringify(COOKING_RECIPES));"],text=True))
def fetch(url):
    req=urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0','Referer':'https://www.serebii.net/'})
    with urllib.request.urlopen(req,timeout=8) as r:return r.read(8*1024*1024)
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
sources={'curry':'https://www.serebii.net/swordshield/currydex.shtml','sandwich':'https://www.serebii.net/scarletviolet/sandwich.shtml'}
jobs={}
for group,url in sources.items():
    try:
        p=Table();p.feed(fetch(url).decode('utf-8','replace'))
        for row in (r for r in rows if r['group']==group):
            name=row['artName'].casefold()
            candidates=[src for alt,src in p.images if alt.strip().casefold()==name]
            if not candidates:
                candidates=[src for r in p.rows if any(x.casefold()==name for x in r['text']) for alt,src in r['images'] if name in alt.casefold()]
            if candidates:
                src=urllib.parse.urljoin(url,candidates[0])
                if urllib.parse.urlparse(src).hostname in ('www.serebii.net','serebii.net'):jobs.setdefault(src,[]).append(row['id'])
    except Exception as exc:print('Reference artwork unavailable:',group,str(exc))
def cache(item):
    url,ids=item
    try:
        data=fetch(url)
        if not (data.startswith(b'\x89PNG\r\n\x1a\n') or data.startswith(b'\xff\xd8') or data.startswith(b'GIF8') or data.startswith(b'RIFF')):return 0
        for ident in ids:(base/(ident+'.png')).write_bytes(data)
        return len(ids)
    except Exception:return 0
with concurrent.futures.ThreadPoolExecutor(max_workers=12) as pool:
    print('Cooking artwork cached:',sum(pool.map(cache,jobs.items())), '/', len(rows))
