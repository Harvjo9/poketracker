"""Cache the small, source-linked portrait and team images for local rendering."""
import concurrent.futures, json, pathlib, subprocess, time, urllib.request
root=pathlib.Path('app/src/main/assets/www')
items=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {AVATARS,GO_TEAMS} from './app/src/main/assets/www/passport-art.js'; import {TYPE_ART} from './app/src/main/assets/www/type-art.js'; console.log(JSON.stringify([...AVATARS,...GO_TEAMS,...TYPE_ART]));"],text=True))
def obtain(row):
    target=root/row['local']
    target.parent.mkdir(parents=True,exist_ok=True)
    for _ in range(2):
        try:
            request=urllib.request.Request(row['url'],headers={'User-Agent':'Mozilla/5.0 (compatible; Poke Track personal tracker; artwork reference cache)','Referer':'https://bulbapedia.bulbagarden.net/' if 'bulbagarden.net' in row['url'] else 'https://play.pokemonshowdown.com/'})
            # ASCII-only header is required by urllib.
            request.headers['User-agent']='Mozilla/5.0 (compatible; Poke Track personal tracker; artwork reference cache)'
            with urllib.request.urlopen(request,timeout=15) as response:
                data=response.read(1024*1024)
            if not data.startswith(b'\x89PNG\r\n\x1a\n') or len(data)<100:raise ValueError('Not a PNG')
            target.write_bytes(data)
            return row['id'],True
        except Exception as exc:
            error=type(exc).__name__+': '+str(exc);time.sleep(1)
    print('Remote reference retained for',row['id'],error)
    return row['id'],False
with concurrent.futures.ThreadPoolExecutor(max_workers=18) as pool:
    results=dict(pool.map(obtain,items))
print('Passport artwork cached:',sum(results.values()),'/',len(results),results)
verified=[r['id'] for r in items if 'avatar-' in r['local'] and results.get(r['id'])]
(root/'passport-availability.js').write_text('export const AVAILABLE_PORTRAITS='+json.dumps(verified)+';\n')
