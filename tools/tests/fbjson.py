import sys, re, html, os, json
dl, ours, out = sys.argv[1], sys.argv[2], sys.argv[3]
res = {}
for line in open(ours):
    f, sci, size, t, ph = line.rstrip('\n').split('\t')
    p = os.path.join(dl, sci.replace(' ', '-') + '.html')
    if not os.path.exists(p): continue
    s = html.unescape(re.sub(r'<[^>]+>', ' ', open(p, encoding='utf-8', errors='replace').read())); s = re.sub(r'\s+', ' ', s)
    temp = re.search(r'(\d+(?:\.\d+)?)\s*°C\s*-\s*(\d+(?:\.\d+)?)\s*°C', s); phm = re.search(r'pH range:\s*([\d.]+)\s*-\s*([\d.]+)', s)
    res[f] = {'sci': sci, 't': list(temp.groups()) if temp else None, 'ph': list(phm.groups()) if phm else None}
json.dump(res, open(out, 'w'), indent=1); print(len(res))
