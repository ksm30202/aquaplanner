import sys, re, html, os
dl, ours = sys.argv[1], sys.argv[2]
for line in open(ours):
    f, sci, size, t, ph = line.rstrip('\n').split('\t')
    n = sci.replace(' ', '-'); p = os.path.join(dl, n + '.html')
    if not os.path.exists(p): continue
    s = html.unescape(re.sub(r'<[^>]+>', ' ', open(p, encoding='utf-8', errors='replace').read())); s = re.sub(r'\s+', ' ', s)
    temp = re.search(r'(\d+(?:\.\d+)?)\s*°C\s*-\s*(\d+(?:\.\d+)?)\s*°C', s)
    phm = re.search(r'pH range:\s*([\d.]+)\s*-\s*([\d.]+)', s)
    ml = re.search(r'Max length\s*:\s*([\d.]+)\s*cm\s*(\w+)', s)
    valid = 'Accepted' if re.search(r'Classification / Names', s) else ''
    print(f"{sci:30s} ours size {size:>4} t {t:>6} pH {ph:>8} | FB maxlen {ml.group(1)+' '+ml.group(2) if ml else '?':>9} t {'-'.join(temp.groups()) if temp else '?':>7} pH {'-'.join(phm.groups()) if phm else '?'}")
