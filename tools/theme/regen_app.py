import sys, re, os
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from lightcss import transform
p = os.path.join(HERE, '..', '..', 'index.html')
s = open(p, encoding='utf-8').read()
a = s.find('<style>') + len('<style>'); b = s.find('</style>', a)
css = s[a:b]
m = css.find('    /* ===== LIGHT THEME')
base = css[:m] if m >= 0 else css
ROOT = '''    /* ===== LIGHT THEME =====
       Generated from the dark rules above (light text → dark until readable, dark surfaces → light; accent fills kept),
       followed by a few hand-written rules. The tank canvas keeps drawing its own dark water.
       Regenerate this block whenever colours above change. */
    :root { --c-ok: #6ee7b7; --c-warn: #fde68a; --c-info: #93c5fd; --c-sky: #7dd3fc; --c-bad: #fca5a5; --c-amber: #fcd34d; --c-skyl: #bae6fd; }
    :root[data-theme="light"] {
      color-scheme: light;
      --bg: #eef3f8; --bg-elevated: #ffffff; --panel: rgba(255, 255, 255, 0.94); --panel-2: rgba(241, 245, 250, 0.97);
      --border: rgba(14, 116, 144, 0.24); --border-strong: rgba(3, 105, 161, 0.5);
      --text: #0f172a; --muted: #475569; --accent: #0369a1; --teal: #0f766e; --green: #047857; --amber: #b45309; --red: #b91c1c; --purple: #6d28d9;
      --shadow-card: 0 10px 24px -12px rgba(15, 23, 42, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.7);
      --c-ok: #047857; --c-warn: #92400e; --c-info: #1d4ed8; --c-sky: #0369a1; --c-bad: #b91c1c; --c-amber: #b45309; --c-skyl: #075985;
    }
'''
MANUAL = open(os.path.join(HERE, 'manual_app.css'), encoding='utf-8').read()
gen = transform(base)
s = s[:a] + base + ROOT + gen + MANUAL + '  ' + s[b:]
open(p, 'w', encoding='utf-8').write(s)
print('generated rules:', gen.count('{'))
