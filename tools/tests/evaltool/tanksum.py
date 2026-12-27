import json, sys, glob
S, tag = sys.argv[1], sys.argv[2]; rows = sorted([r for f in glob.glob('%s/tankph/res_%s_*.json' % (S, tag)) for r in json.load(open(f))], key=lambda r: r['id'])
for r in rows:
    p = r.get('prop') or {}; c = r.get('crop') or {}; d = r.get('done') or {}
    kinds = {}
    for i in p.get('items', []): k = i.split(':')[0] + ':' + i.split(':')[1].replace('pl_', '').replace('st_', '').replace('dw_', '')[:12]; kinds[k] = kinds.get(k, 0) + 1
    print(r['id'], (r.get('verdict') or {}).get('v', '?')[:6].ljust(7), 'crop %.2f %.2f %.2f %.2f %s' % (c.get('x', 0), c.get('y', 0), c.get('w', 0), c.get('h', 0), c.get('src', '')[:4]), str(r.get('size')).ljust(18), 'sub', str(p.get('sub'))[:10].ljust(10), ' '.join('%s×%d' % kv for kv in sorted(kinds.items())), '| fish', sum(int(x.split('×')[1]) for x in p.get('fish', [])), ','.join(x.replace('tr_', '').replace('kr_', '')[:14] for x in p.get('fish', []))[:70], r.get('err', ''), r.get('errs') or '')
