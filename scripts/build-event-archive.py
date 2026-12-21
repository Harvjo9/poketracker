"""Build a factual, archive-derived event card index; no binary gift data is redistributed."""
import re,json,hashlib,unicodedata,collections,sys,argparse,subprocess
from pathlib import Path
from urllib.parse import quote
BASE='https://github.com/projectpokemon/EventsGallery/blob/f1f3095183ee54dca63216164adb1f278714ec55/Released/'
parser=argparse.ArgumentParser(description=__doc__); parser.add_argument('--archive-root',type=Path,required=True,help='Local Clone of projectpokemon/EventsGallery'); parser.add_argument('--rows-file',type=Path,help='Optional pre-fetched JSON-lines arrays of [generation,path,sha] for offline reproducibility'); parser.add_argument('--output',type=Path,default=Path('app/src/main/assets/www/historical-events.js')); args=parser.parse_args()
src=re.split(r'[|\n]',Path('app/src/main/assets/www/assets/names.txt').read_text().strip()); assert len(src)==1025
def norm(s):
    s=unicodedata.normalize('NFKD',s).casefold().replace('♀',' f').replace('♂',' m')
    return re.sub(r'[^a-z0-9]+',' ',''.join(ch for ch in s if not unicodedata.combining(ch))).strip()
names={}
for i,name in enumerate(src,1): names[norm(name)]=(i,name)
names.update({'farfetch d':(83,'farfetchd'),'sirfetch d':(865,'sirfetchd'),'type null':(772,'type-null'),'mr mime':(122,'mr-mime'),'mime jr':(439,'mime-jr'),'mr rime':(866,'mr-rime')})
pat=re.compile(r'(?<![a-z0-9])('+'|'.join(re.escape(k) for k in sorted(names,key=len,reverse=True))+r')(?![a-z0-9])')
LANGS='ENG FRE FRA GER DEU ITA JPN KOR SPA ESP CHS CHT USA AUS UK NA EU EUR'.split()
langpat=re.compile(r'\(('+'|'.join(LANGS)+r')\)',re.I)
game_map={'RBY':'Red / Blue / Yellow','RBGY':'Red / Green / Blue / Yellow','GS':'Gold / Silver','GSC':'Gold / Silver / Crystal','RS':'Ruby / Sapphire','RSEFL':'Ruby / Sapphire / Emerald / FireRed / LeafGreen','FL':'FireRed / LeafGreen','FRLG':'FireRed / LeafGreen','E':'Emerald','RSFL':'Ruby / Sapphire / FireRed / LeafGreen','DP':'Diamond / Pearl','DPPTHGSS':'Diamond / Pearl / Platinum / HeartGold / SoulSilver','DPPT':'Diamond / Pearl / Platinum','HGSS':'HeartGold / SoulSilver','PT':'Platinum','D':'Diamond','P':'Pearl','BW':'Black / White','BWB2W2':'Black / White / Black 2 / White 2','B2W2':'Black 2 / White 2','B':'Black','W':'White','B2':'Black 2','W2':'White 2','XY':'X / Y','XYORAS':'X / Y / Omega Ruby / Alpha Sapphire','ORAS':'Omega Ruby / Alpha Sapphire','X':'X','Y':'Y','OR':'Omega Ruby','AS':'Alpha Sapphire','SM':'Sun / Moon','USUM':'Ultra Sun / Ultra Moon','SMUSUM':'Sun / Moon / Ultra Sun / Ultra Moon','S':'Sun','M':'Moon','US':'Ultra Sun','UM':'Ultra Moon','SUS':'Sun / Ultra Sun','MUM':'Moon / Ultra Moon','LGPE':"Let's Go Pikachu / Eevee",'SWSH':'Sword / Shield','SW':'Sword','SH':'Shield','BDSP':'Brilliant Diamond / Shining Pearl','PLA':'Legends: Arceus','SV':'Scarlet / Violet','V':'Violet','ZA':'Legends: Z-A'}
# Legacy entries already included by Poké Track. Archive representations of these
# use the existing collection records, not a second checklist target.
legacy={(8,'0525',854),(8,'1644',494),(9,'0506',423),(9,'0507',778),(9,'0512',700),(9,'0524',948),(9,'1535',906),(9,'1536',912),(9,'0603',658),(9,'1613',716),(9,'1615',665),(9,'9031',152),(9,'9032',498),(9,'9033',158),(9,'1521',151)}
if args.rows_file:
    rows=[r for line in args.rows_file.open() for r in json.loads(line)]
else:
    raw=subprocess.check_output(['git','-C',str(args.archive_root),'ls-tree','-r','-z','f1f3095183ee54dca63216164adb1f278714ec55','Released'])
    rows=[]
    for record in raw.decode().split('\0'):
        if not record:continue
        meta,path=record.split('\t',1)
        match=re.match(r'^Released/Gen ([1-9])/(.+)$',path)
        if match and re.search(r'\.(?:pk[1-5]|pk3m|wc[346789](?:full)?|pg[ft]|pl6|wb[78](?:full)?|wa[89])$',path,re.I):
            rows.append((int(match[1]),match[2],meta.split()[-1]))
    rows.sort(key=lambda x:(x[0],x[1]))
groups={}; skipped=collections.Counter(); unmatched=[]; duplicates=0; aliases=[]
for g,p,sha in rows:
    parts=p.split('/'); base=parts[-1].rsplit('.',1)[0]; ext=parts[-1].rsplit('.',1)[-1].lower()
    if any(t in p.lower() for t in ['palparked from gen 3','hex extracted cards','/ranked battles/','/online competition/']):
        skipped['duplicate specimens / non-distribution rewards']+=1;continue
    if p.startswith('Dream World/') and ('Pokémon' not in p and 'Pokemon' not in p):
        # Repeatedly obtainable Dream World encounters are not individual distributions.
        # Promotional Dream World Pokémon are retained if explicitly in a promotional folder.
        if not any(t in p.lower() for t in ('promotion','event','password','special','/pgl/')):skipped['repeatable Dream World encounters']+=1;continue
    base=base.replace('BW B2W2 -','BWB2W2 -'); m=re.match(r'^(?:(\d{3,4}|-+)\s+)?([\w\[\]]+(?: \[LW\])?)\s*-\s+(.+)$',base)
    if not m:unmatched.append((g,p,'unparsed game/title'));continue
    card,game,label=m.groups(); game=game.replace(' [LW]','')
    if re.search(r'(^|\s)(?:Item|Clothing|Color Statues|Battle Points|BP x|Casual Tee|Uniforms|Fashion|Lobby Icon|Pokémon Bank Mewnium)(?:\s|$)',label,re.I) or 'Simulated Clothing' in label or re.search(r'\b(?:League Points|Event Mission|Gold Studded Backpack|Masterball|Max Revives|Cothing Terastal|Rare Candy x)\b',label,re.I):skipped['item / clothing / non-Pokémon gifts']+=1;continue
    # Remove language and revision suffixes, random specimen checksums (Gen 3),
    # and variable PCNY specimen serial numbers, while retaining real forms and OTs.
    langs=langpat.findall(label)+[x for x in parts[:-1] if x in LANGS]
    label=langpat.sub('',label)
    label=re.sub(r'\s*\(Rev\.?\s*\d+\)','',label,flags=re.I)
    label=re.sub(r'\s*\((?:P|Hex Extracted)\)','',label,flags=re.I)
    if g<=3:
        label=re.sub(r'\b(PCNY[a-z]?)\s+\d{3,5}\b',r'\1',label,flags=re.I)
        if g==1:label=re.sub(r'\(\d{3,5}\)','',label)
        if g==3:label=re.sub(r'\s*\([0-9A-F]{4,8}\)','',label); label=re.sub(r'\s*\(\d+ of \d+\)','',label,flags=re.I)
    label=' '.join(unicodedata.normalize('NFKC',label).split()); label=label.replace('Vaporean','Vaporeon').replace('Typlosion','Typhlosion').replace('PGLDelibird','PGL Delibird')
    # Names are matched in the gift title rather than directory path. Prefer
    # the last species before held-item annotations, with egg/form suffixes.
    match_label=re.split(r'\s(?:with|holding|&|\+)\s',label,1,flags=re.I)[0]
    # First test the primary segment, excluding parentheses after a title.
    primary=re.sub(r'\([^)]*\)',' ',match_label)
    found=list(pat.finditer(norm(primary)))
    if not found:
        found=list(pat.finditer(norm(match_label)))
    if not found:
        if ext=='pl6' and ('regi trio' in label.lower() or 'johto starters' in label.lower()):
            # Each group was distributed via Pokémon Link, each recipient species separate.
            members=[377,378,379] if 'regi trio' in label.lower() else [154,157,160]
            for sid in members:
                mon=src[sid-1].replace('-',' ').title()
                name=label+' · '+mon
                identity='|'.join([str(g),game,unicodedata.normalize('NFKC',name).casefold()])
                if identity in groups:
                    groups[identity]['languages'].update(langs);groups[identity]['archiveCount']+=1;duplicates+=1;continue
                groups[identity]=dict(id='archive-'+hashlib.sha256(identity.encode()).hexdigest()[:20],name=name,speciesId=sid,generation=g,game=game_map.get(game.upper(),game),method='Pokémon Link',sourceUrl=BASE+quote('Gen '+str(g)+'/'+p,safe='/'),archiveCount=1,languages=set(langs),archiveCard=None,archiveDerived=True)
            continue
        unmatched.append((g,p,'species not uniquely identified'));continue
    sid,slug=names[found[-1].group()]
    if sid>[151,251,386,493,649,721,809,905,1025][g-1]:
        unmatched.append((g,p,'species outside recipient generation'));continue
    if (g,card,sid) in legacy:aliases.append((g,p));continue
    if 'simulated' in label.lower() and not ('home simulated' in p.lower() or 'magearna' in label.lower() or 'partner cap' in label.lower()):
        skipped['other simulated cards']+=1;continue
    # Bulbapedia distinguishes HOME mobile gifts from Wonder Cards for other games;
    # archive labels are kept as archive category, not evidence of exact dates.
    home='home simulated' in p.lower()
    method='HOME gift (archived reconstruction)' if home else 'Wonder Card' if ext.startswith(('wc','wa','wb','pg')) else 'Pokémon Link' if ext=='pl6' else 'Archived event specimen'
    actualgame='Pokémon HOME' if home else game_map.get(game.upper(),game)
    if g==9 and game=='S':actualgame='Scarlet'
    # Preserve event campaign directories for early generations, exclude species,
    # language-only and individual specimen/hatched state folders.
    campaign=[]
    if g<=3:
        for d in parts[:-1]:
            if d in LANGS or d in ('Classic','International','VC','Hatched','Not Hatched','Post event redemptions') or norm(d)==norm(slug):continue
            campaign.append(d)
    elif ext.startswith('pk') and not home:campaign=[d for d in parts[:-1] if d not in LANGS and d not in ('English','Japanese')]
    context=' / '.join(campaign)
    # Card number is not unique globally; preserve label and game. For early
    # specimen sets, use campaign + cleaned label. Keep documented sex and form
    # suffixes, and retain original language versions together only if same label.
    identity='|'.join([str(g),actualgame,card or '',context,unicodedata.normalize('NFKC',label).casefold()])
    if identity in groups:
        groups[identity]['languages'].update(langs);groups[identity]['archiveCount']+=1;duplicates+=1;continue
    year=None
    for y in re.findall(r'(?<!\d)(?:19[89]\d|20[012]\d)(?!\d)',context+' '+label):
        if 1996<=int(y)<=2026:year=int(y);break
    if not year:
        y=re.search(r'\b(?:Worlds|WCS)(\d\d)\b',label,re.I)
        if y and 5<=int(y.group(1))<=26:year=2000+int(y.group(1))
    ident='archive-'+hashlib.sha256(identity.encode()).hexdigest()[:20]
    name=(context+' · ' if context else '')+label
    row=dict(id=ident,name=name,speciesId=sid,generation=g,game=actualgame,method=method,sourceUrl=BASE+quote('Gen '+str(g)+'/'+p,safe='/'),archiveCount=1,languages=set(langs),archiveCard=card if card and card.isdigit() else None,archiveDerived=True)
    if year:row['year']=year
    if re.search(r'\bShiny\b',label,re.I):row['shiny']=True
    if g<=3 and context:row['archiveCampaign']=context
    groups[identity]=row
out=[]
for row in groups.values():
    row['languages']=sorted(set(row['languages']))
    if not row['languages']:del row['languages']
    if row['archiveCard'] is None:del row['archiveCard']
    out.append(row)
out.sort(key=lambda x:(-x['generation'],-x.get('year',0),x['speciesId'],x['name'].casefold(),x['id']))
print('total',len(out),'per gen',collections.Counter(x['generation'] for x in out),'skips',skipped,'unmatched',len(unmatched),'duplicates',duplicates,'legacy aliases',len(aliases))
print('unmatched examples:',*unmatched[:40],sep='\n')
for x in out:
    x['worlds']=bool(re.search(r'\b(?:worlds|wcs)(?:\d{2}|\s+20\d{2})\b',x['name'],re.I))
keys=['id','name','speciesId','generation','game','method','year','shiny','sourceUrl','archiveCount','languages','archiveCard','archiveCampaign','worlds']
rows=[]
for x in out:
    x['sourceUrl']=x['sourceUrl'].replace(BASE,'')
    rows.append([x.get(k) for k in keys])
args.output.write_text('// Source: Project Pokémon Events Gallery, pinned 2026-11-13 archive. Derived factual metadata only.\nconst keys='+json.dumps(keys)+';\nconst rows='+json.dumps(rows,ensure_ascii=False,separators=(',',':'))+';\nconst base="'+BASE+'";\nexport const HISTORICAL_DISTRIBUTIONS=rows.map(row=>{const item=Object.fromEntries(keys.flatMap((key,i)=>row[i]==null?[]:[[key,row[i]]]));return {...item,sourceUrl:base+item.sourceUrl,archiveDerived:true};});\nexport const HISTORICAL_EVENT_COUNT=HISTORICAL_DISTRIBUTIONS.length;\n')
