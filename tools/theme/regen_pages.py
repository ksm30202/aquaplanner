import sys, re, glob, os
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from lightcss import transform
os.chdir(os.path.join(HERE, '..', '..'))
HEAD = '''<script>(function(){try{var t=localStorage.getItem('aq_theme');if(t!=='light'&&t!=='dark')t=window.matchMedia&&matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';document.documentElement.setAttribute('data-theme',t);}catch(e){document.documentElement.setAttribute('data-theme','dark');}})();</script>
'''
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
'''
BTN = '<button type="button" class="theme-btn" data-theme-toggle aria-label="theme">☀️</button>'
JS = '''<script>
(function(){var b=document.querySelector('[data-theme-toggle]');if(!b)return;var lg=(document.documentElement.lang||'ko').slice(0,2);
function cur(){return document.documentElement.getAttribute('data-theme')==='light'?'light':'dark';}
function upd(){var l=cur()==='light';b.textContent=l?'\\uD83C\\uDF19':'\\u2600\\uFE0F';var t={ko:[l?'어두운 화면으로':'밝은 화면으로'],en:[l?'Switch to dark theme':'Switch to light theme'],ja:[l?'ダークテーマに切り替え':'ライトテーマに切り替え']}[lg]||['theme'];b.setAttribute('aria-label',t[0]);b.title=t[0];var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',l?'#f4f7fb':'#040914');}
b.addEventListener('click',function(){var t=cur()==='light'?'dark':'light';document.documentElement.setAttribute('data-theme',t);try{localStorage.setItem('aq_theme',t);}catch(e){}upd();});
try{matchMedia('(prefers-color-scheme: light)').addEventListener('change',function(e){var s=null;try{s=localStorage.getItem('aq_theme');}catch(_){}if(s!=='light'&&s!=='dark'){document.documentElement.setAttribute('data-theme',e.matches?'light':'dark');upd();}});}catch(e){}
upd();})();
</script>
'''
files = [f for f in glob.glob('*.html') + glob.glob('en/*.html') + glob.glob('ja/*.html') if os.path.basename(f) != 'index.html' and not os.path.basename(f).startswith('google')]
n = 0
for f in files:
    s = open(f, encoding='utf-8').read()
    a = s.find('<style>') + len('<style>'); b = s.find('</style>', a)
    if a < len('<style>'): print('no style', f); continue
    css = s[a:b]
    m = css.find('\n/* ===== LIGHT THEME')
    base = css[:m] if m >= 0 else css
    s = s[:a] + base + ROOT + transform(base) + MANUAL + s[b:]
    if "localStorage.getItem('aq_theme')" not in s[:s.find('</head>')]:
        s = s.replace('<meta name="viewport"', HEAD + '  <meta name="viewport"', 1) if '<meta name="viewport"' in s else s.replace('</title>', '</title>\n' + HEAD, 1)
    if 'data-theme-toggle' not in s:
        if '</nav><nav>' in s and 'class="langsw"' in s:
            i = s.find('class="langsw"'); j = s.find('</nav>', i)
            s = s[:j] + BTN + s[j:]
        else:
            i = s.find('<body'); i = s.find('>', i) + 1
            s = s[:i] + '\n<div style="position:fixed;top:8px;right:8px;z-index:9">' + BTN + '</div>' + s[i:]
        k = s.rfind('</body>'); s = s[:k] + JS + s[k:]
    open(f, 'w', encoding='utf-8').write(s); n += 1
print('pages', n, 'of', len(files))
