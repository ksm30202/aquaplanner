import sys, json, re, os
os.chdir('/home/user/aquaplanner')
old, new = int(sys.argv[1]), int(sys.argv[2]); rows = json.load(open(sys.argv[3]))
o, n = f'r{old}', f'r{new}'
s = open('index.html').read()
assert s.count(f'2026.12.02-{o}') == 2
s = s.replace(f'2026.12.02-{o}', f'2026.12.02-{n}'); open('index.html','w').write(s)
for lang, f in [('ko','devlog.html'),('en','en/devlog.html'),('ja','ja/devlog.html')]:
    d = open(f).read()
    for a in [f'r8부터 {o}', f'r8 to {o}', f'r8から{o}', f'-{o}<', f'~{o})', f'–{o})', f'〜{o})']:
        d = d.replace(a, a.replace(o, n))
    key = f'<tr><td>{o}</td>'
    assert d.count(key) == 1, f
    d = d.replace(key, f'<tr><td>{n}</td><td>{rows[lang] if isinstance(rows[lang], str) else '<br>'.join(rows[lang])}</td></tr>' + key)
    assert d.count(f'>{o}<') == 1 and o not in d.replace(f'<td>{o}</td>', ''), (f, [m.start() for m in re.finditer(o, d)])
    open(f, 'w').write(d)
open('version.json','w').write(json.dumps({'v': f'2026.12.02-{n}'}) + '\n')
print('ok')
import subprocess; subprocess.run(['python3', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'mklang.py')], check=True)
