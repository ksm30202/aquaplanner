# makes en/index.html and ja/index.html from index.html: the same app with its own address, language, title and description,
# so search engines can list the English and Japanese planner as pages of their own. Run after every change to index.html (bump.py does).
import os, re
os.chdir('/home/user/aquaplanner')
src = open('index.html', encoding='utf-8').read()
KO_T = '수조다 | 어항·수조 시뮬레이터 – 레이아웃과 물고기 궁합 미리보기'
KO_D = '무료 어항·수조 시뮬레이터. 수초·유목 레이아웃을 꾸미고 물고기·새우·거북이 합사 궁합, 수온·pH, 여과, 전기세를 사기 전에 미리 확인하세요.'
L = {
 'en': ('Sujoda | Aquarium Simulator &amp; Tank Planner – Layout and Fish Compatibility', 'A free aquarium simulator and tank planner: lay out plants and driftwood, check fish, shrimp and turtle compatibility, and work out temperature, pH, filtration and electricity cost before you buy.', 'Sujoda'),
 'ja': ('スジョダ | 水槽シミュレーター – レイアウトと魚の相性チェック', '無料の水槽シミュレーター。水草・流木のレイアウトを作り、魚・エビ・カメの混泳相性、水温・pH、ろ過、電気代を買う前に確認できます。', 'スジョダ'),
}
for lang, (title, desc, name) in L.items():
    s = src
    def rep(a, b, n=1):
        global s
        assert s.count(a) == n, (lang, a, s.count(a)); s = s.replace(a, b)
    # every relative address (pictures, the statistics script, links to the other pages) keeps pointing at the site root
    rep('<html lang="ko">', f'<html lang="{lang}" data-page-lang="{lang}">')
    rep('  <meta charset="UTF-8" />\n', '  <meta charset="UTF-8" />\n  <base href="/" />\n')
    rep(f'<title>{KO_T}</title>', f'<title>{title}</title>')
    rep(f'<meta property="og:title" content="{KO_T}" />', f'<meta property="og:title" content="{title}" />')
    rep(f'<meta name="description" content="{KO_D}" />', f'<meta name="description" content="{desc}" />')
    rep(f'<meta property="og:description" content="{KO_D}" />', f'<meta property="og:description" content="{desc}" />')
    rep('<link rel="canonical" href="https://sujoda.kr/" />', f'<link rel="canonical" href="https://sujoda.kr/{lang}/" />')
    rep('<meta property="og:url" content="https://sujoda.kr/" />', f'<meta property="og:url" content="https://sujoda.kr/{lang}/" />')
    rep('<meta property="og:image" content="https://sujoda.kr/img/og-ko.jpg" />', f'<meta property="og:image" content="https://sujoda.kr/img/og-{lang}.jpg" />')
    # structured data: this page's address, name and description
    i = s.index('<script type="application/ld+json">'); j = s.index('</script>', i); ld = s[i:j]
    assert ld.count('"url": "https://sujoda.kr/"') == 2 and ld.count(f'"description": "{KO_D}"') == 1 and ld.count('"name": "수조다"') == 2
    ld = ld.replace('"url": "https://sujoda.kr/"', f'"url": "https://sujoda.kr/{lang}/"').replace(f'"description": "{KO_D}"', '"description": "%s"' % desc.replace('&amp;', '&'))
    ld = ld.replace('"name": "수조다"', f'"name": "{name}"').replace('og-ko.jpg', f'og-{lang}.jpg')
    s = s[:i] + ld + s[j:]
    open(f'{lang}/index.html', 'w', encoding='utf-8').write(s)
print('lang pages ok')
