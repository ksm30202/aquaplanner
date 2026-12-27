# aquarium photos from Wikimedia Commons categories, for checking the photo-to-layout analysis only (never committed)
import json, sys, urllib.request, urllib.parse, os, time
out = sys.argv[1]; UA = {'User-Agent': 'Mozilla/5.0 (compatible; asset-fetch)'}
def api(p):
    u = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(dict(p, format='json'))
    return json.load(urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=30))
meta = []; seen = set()
for cat in ['Planted aquaria', 'Aquascaping', 'Freshwater aquaria', 'Nature aquariums', 'Dutch aquariums', 'Iwagumi']:
    try: r = api({'action': 'query', 'generator': 'categorymembers', 'gcmtitle': 'Category:' + cat, 'gcmtype': 'file', 'gcmlimit': 40, 'prop': 'imageinfo', 'iiprop': 'url|extmetadata|size|mime', 'iiurlwidth': 1024})
    except Exception as e: print(cat, 'ERR', e); continue
    pages = (r.get('query') or {}).get('pages') or {}; print(cat, len(pages))
    for p in pages.values():
        ii = (p.get('imageinfo') or [{}])[0]
        if ii.get('mime') != 'image/jpeg' or p['title'] in seen or ii.get('width', 0) < 800 or ii.get('width', 0) < ii.get('height', 0): continue
        seen.add(p['title']); meta.append({'title': p['title'], 'thumb': ii.get('thumburl'), 'lic': ((ii.get('extmetadata') or {}).get('LicenseShortName') or {}).get('value'), 'cat': cat})
n = 0
for m in meta[:70]:
    fn = 't%02d.jpg' % n
    try:
        d = urllib.request.urlopen(urllib.request.Request(m['thumb'], headers=UA), timeout=30).read(); open(os.path.join(out, 'img', fn), 'wb').write(d); m['f'] = fn; n += 1; time.sleep(0.3)
    except Exception as e: print('skip', m['title'][:40], e)
json.dump([m for m in meta if m.get('f')], open(os.path.join(out, 'meta.json'), 'w'), ensure_ascii=False, indent=0); print('saved', n)
