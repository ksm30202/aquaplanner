# r166: five search-intent guides. python3 newart.py [langs]  (default: every language that has text)
import re, sys, os, importlib
from PIL import Image
S = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, S)
R = '/home/user/aquaplanner/'
DATE = '2026-12-06'
T = {}
from newart_ko import KO, AUTHOR_KO
T['ko'] = (KO, AUTHOR_KO)
for l in ('en', 'ja'):
    try:
        m = importlib.import_module('newart_' + l); T[l] = (getattr(m, l.upper()), getattr(m, 'AUTHOR_' + l.upper()))
    except ImportError: pass
SLUGS = ['article-start.html', 'article-tank-size.html', 'article-beginner-fish.html', 'article-cloudy-water.html', 'article-lighting.html']
def mkfig(pre):
    def fig(n, cap):
        w, h = Image.open(R + 'img/real/' + n + '.jpg').size; c = cap.replace('"', '&quot;')
        return f'<figure class="ph"><img src="{pre}img/real/{n}.jpg" width="{w}" height="{h}" loading="lazy" decoding="async" alt="{c}"><figcaption>{cap}</figcaption></figure>'
    return fig
for L, (C, author) in T.items():
    pre = '' if L == 'ko' else '../'; d = '' if L == 'ko' else L + '/'
    base = open(R + d + 'article-bottom.html', encoding='utf-8').read()
    old_title = re.search(r'<title>(.*?) \| ', base).group(1); old_desc = re.search(r'<meta name="description" content="([^"]*)"', base).group(1)
    for slug in SLUGS:
        c = C[slug]; src = base.replace('article-bottom.html', slug).replace(old_title, c['title']).replace(old_desc, c['desc'])
        if 'ol{' not in src: src = src.replace('</style>', 'main ol{padding-left:22px}main ol li{margin:6px 0}\n</style>', 1)
        a = src.find('<main>') + len('<main>'); b = src.find('<div class="ad-slot" hidden></div>', a)
        head = f"\n<h1>{c['title']}</h1>\n<p class=\"lead\">{c['desc']}</p>\n<p class=\"muted\">{author}</p>\n"
        body = c['body'](pre, mkfig(pre))
        open(R + d + slug, 'w', encoding='utf-8').write(src[:a] + head + body + '\n' + src[b:])
        print(d + slug, len(re.sub('<[^>]+>', '', body)))
    # list page: new cards go first in the grid
    p = R + d + 'articles.html'; s = open(p, encoding='utf-8').read()
    cards = ''.join(f'<article class="card"><h3><a href="{slug}">{C[slug]["title"]}</a></h3><p class="muted" style="margin:4px 0 0">{C[slug]["card"]}</p></article>' for slug in SLUGS if f'href="{slug}"' not in s)
    if cards: s = s.replace('<div class="grid">', '<div class="grid">' + cards, 1); open(p, 'w', encoding='utf-8').write(s)
# sitemap
p = R + 'sitemap.xml'; s = open(p, encoding='utf-8').read(); add = ''
for slug in SLUGS:
    if '/' + slug + '</loc>' in s: continue
    alt = ''.join(f'<xhtml:link rel="alternate" hreflang="{l}" href="https://sujoda.kr/{"" if l == "ko" else l + "/"}{slug}"/>' for l in ('ko', 'en', 'ja'))
    for l in ('ko', 'en', 'ja'): add += f'  <url><loc>https://sujoda.kr/{"" if l == "ko" else l + "/"}{slug}</loc><lastmod>{DATE}</lastmod>{alt}</url>\n'
if add: s = s.replace('</urlset>', add + '</urlset>'); open(p, 'w', encoding='utf-8').write(s)
print('sitemap urls', s.count('<url>'))
