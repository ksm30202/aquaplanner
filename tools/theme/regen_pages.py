import sys, os
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from lightcss import transform
os.chdir(os.path.join(HERE, '..', '..'))

ROOT = '''
/* ===== LIGHT THEME (generated from the rules above + a few hand-written ones; regenerate when colours change) ===== */
:root[data-theme="light"]{color-scheme:light;--bg:#f4f7fb;--panel:#ffffff;--border:rgba(14,116,144,.22);--text:#0f172a;--muted:#475569;--accent:#0369a1;--teal:#0f766e}
'''
MANUAL = '''header.site .langsw a.on,:root[data-theme="light"] header.site .langsw a.on{color:#fff}
:root[data-theme="light"] .cta,:root[data-theme="light"] .gt.on,:root[data-theme="light"] .pager button.on{color:#fff}
:root[data-theme="light"] .gt.on small{color:#cffafe}
.theme-btn{font:inherit;font-size:13px;line-height:1;padding:4px 9px;min-height:30px;border:1px solid var(--border);border-radius:999px;background:transparent;color:var(--text);cursor:pointer;margin-left:6px}
:root[data-theme="light"] div[role="note"]{background:#ffffff!important;border-color:rgba(3,105,161,.35)!important}
:root[data-theme="light"] div[role="note"] a{color:#0369a1!important}
:root[data-theme="light"] div[role="note"] button{color:#475569!important}
figure.ph{margin:18px 0}figure.ph img{display:block;max-width:100%;width:auto;height:auto;max-height:460px;margin:0 auto;border-radius:12px;border:1px solid var(--border)}
figure.ph figcaption{color:var(--muted);font-size:.86rem;line-height:1.55;margin-top:6px;text-align:center}
.ph-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px;margin:14px 0}.ph-grid figure.ph{margin:0}.ph-grid figure.ph img{width:100%;height:220px;object-fit:cover}
.ph-note{color:var(--muted);font-size:.84rem}
:root[data-theme="light"] body.page-devlog td:first-child{color:#03608c}
:root[data-theme="light"] .related-guides{background:#ffffff;border-color:rgba(14,116,144,.22)}
:root[data-theme="light"] .related-guides h2{color:#0369a1}
'''

# 1. Regenerate shared content-page stylesheet app/page.css
p = os.path.join('app', 'page.css')
css = open(p, encoding='utf-8').read()
m = css.find('/* ===== LIGHT THEME')
base = css[:m].rstrip() if m >= 0 else css.rstrip()
gen = transform(base)
open(p, 'w', encoding='utf-8').write(base + ROOT + gen + MANUAL)
print('app/page.css generated rules:', gen.count('{'))

# 2. Regenerate standalone 404.html inline style
if os.path.exists('404.html'):
    s = open('404.html', encoding='utf-8').read()
    a = s.find('<style>') + len('<style>'); b = s.find('</style>', a)
    if a >= len('<style>'):
        c = s[a:b]
        mi = c.find('\n/* ===== LIGHT THEME')
        cb = c[:mi] if mi >= 0 else c
        s = s[:a] + cb + ROOT + transform(cb) + MANUAL + s[b:]
        open('404.html', 'w', encoding='utf-8').write(s)
        print('404.html updated')
