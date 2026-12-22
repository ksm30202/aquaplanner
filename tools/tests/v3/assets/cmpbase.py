import json, sys, re
a = json.load(open(sys.argv[1])); b = json.load(open(sys.argv[2]))
FL = re.compile('frogbit|salvinia|trapa|duckweed|redroot|azolla|mosaic|hyacinth|lettuce|water_lily|lotus|tt_')
bad = 0
for k in a:
    x, y = a[k], b.get(k)
    if not y: print(k, 'missing'); bad += 1; continue
    for f in ('s', 'st', 'e'):
        if x[f] != y[f]: print(k, f, x[f], y[f]); bad += 1
    if len(x['d']) != len(y['d']): print(k, 'count', len(x['d']), len(y['d'])); bad += 1; continue
    for p, q in zip(x['d'], y['d']):
        if p == q or FL.search(p[0]): continue
        # where a piece stands must match exactly; its outline may differ a little (drawn cards are captured mid-sway)
        near = lambda u, v, t: all(abs(i - j) <= t for i, j in zip(u, v))
        if p[:3] != q[:3] or not near(p[3], q[3], 0.05) or not near(p[4], q[4], 0.4) or not near(p[5], q[5], 0.4): print(k, p, q); bad += 1
print('setups', len(a), 'real differences', bad)
