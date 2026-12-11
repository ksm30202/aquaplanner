# fish pages: drop the care tips that repeat across pages, add hand-written "lifespan & breeding" and "common mistakes" sections (idempotent)
import re, glob, json, html, collections, sys, os
R = '/home/user/aquaplanner'; X = os.path.dirname(os.path.abspath(__file__)); TODAY = '2026-12-11'
L = {'ko': ('', '사육 포인트', '수명과 번식', '자주 하는 실수'), 'en': ('en/', 'Care notes', 'Lifespan and breeding', 'Common mistakes'), 'ja': ('ja/', '飼育のポイント', '寿命と繁殖', 'よくある失敗')}
esc = lambda s: html.escape(s, quote=False)
norm = lambda t: re.sub(r'\d+(\.\d+)?', '#', html.unescape(re.sub(r'<[^>]+>', '', t))).strip()
langs = sys.argv[1:] or list(L)
for lang in langs:
    d, care, h_life, h_mis = L[lang]; E = json.load(open(f'{X}/{lang}.json', encoding='utf-8'))
    files = sorted(glob.glob(f'{R}/{d}fish-*.html')); pages = {f: open(f, encoding='utf-8').read() for f in files}
    def care_span(s):
        i = s.index(f'<h2>{care}</h2>'); a = s.index('<ul>', i); b = s.index('</ul>', a) + 5; return a, b
    C = collections.Counter()
    for s in pages.values():
        a, b = care_span(s); C.update(set(norm(x) for x in re.findall(r'<li>(.*?)</li>', s[a:b])))
    removed = 0
    for f, s in pages.items():
        id_ = re.search(r'img/([a-z_]+)\.jpg', s).group(1); e = E[id_]
        s = re.sub(r'\n?<!--extra-->[\s\S]*?<!--/extra-->', '', s)
        a, b = care_span(s); items = re.findall(r'<li>(.*?)</li>', s[a:b])
        keep = [x for x in items if C[norm(x)] < 3]; removed += len(items) - len(keep)
        assert len(keep) >= 2, (f, len(keep))
        block = f'\n<!--extra--><h2 id="life">{h_life}</h2>\n<p>{esc(e["life"])}</p>\n<h2 id="mistakes">{h_mis}</h2>\n<ul>' + ''.join(f'<li>{esc(x)}</li>' for x in e['mistakes']) + '</ul><!--/extra-->'
        s = s[:a] + '<ul>' + ''.join(f'<li>{x}</li>' for x in keep) + '</ul>' + block + s[b:]
        s = re.sub(r'"dateModified":"[\d-]+"', f'"dateModified":"{TODAY}"', s)
        open(f, 'w', encoding='utf-8').write(s)
    print(lang, 'pages', len(files), 'generic tips removed', removed)
sm = open(f'{R}/sitemap.xml', encoding='utf-8').read()
sm = re.sub(r'(<loc>https://sujoda\.kr/(?:en/|ja/)?fish-[^<]*</loc><lastmod>)[\d-]+', r'\g<1>' + TODAY, sm)
open(f'{R}/sitemap.xml', 'w', encoding='utf-8').write(sm)
