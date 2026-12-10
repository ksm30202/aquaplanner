# r243: put the regenerated species pages in the repo, then references, crayfish GBIF line, by-line dates
import shutil, os, re, subprocess, sys
S = sys.argv[1]; R = '/home/user/aquaplanner'; O = S + '/fgout243'
for d in ['', 'en/', 'ja/']:
    for f in os.listdir(O + '/' + d if d else O):
        if f.endswith('.html'): shutil.copy(f'{O}/{d}{f}', f'{R}/{d}{f}')
shutil.copy(O + '/sitemap.xml', R + '/sitemap.xml')
os.chdir(R)
# references (FishBase) — the crayfish goes through the "no FishBase" branch, then gets its own GBIF line
src = open(S + '/mkrefs.py').read().replace("SHRIMP = {'fish-cherry-shrimp.html', 'fish-amano-shrimp.html'}", "SHRIMP = {'fish-cherry-shrimp.html', 'fish-amano-shrimp.html', 'fish-cpo-crayfish.html'}")
open(S + '/mkrefs243.py', 'w').write(src)
print(subprocess.run(['python3', S + '/mkrefs243.py', S], capture_output=True, text=True).stdout.strip())
# shrimp: GBIF / SeaLifeBase lines (same as r235), only for the two shrimp pages
print(subprocess.run(['python3', S + '/mkshrimprefs.py'], capture_output=True, text=True).stdout.strip().replace('\n', ' '))
OLD = {'ko': '새우는 FishBase에서 다루지 않아, 수조에서 흔히 권하는 사육 범위만 적었어요.',
       'en': 'FishBase does not cover shrimp, so only the usual ranges for keeping them in a tank are given.',
       'ja': 'FishBaseはエビを扱っていないため、水槽で一般的に勧められる飼育範囲のみ記しています。'}
CP = {'ko': '학명 확인 · 가재는 FishBase에서 다루지 않고 자연 서식지의 수온·pH 기록도 드물어, 수조에서 흔히 권하는 범위를 적었어요.',
      'en': 'Scientific name check. FishBase does not cover crayfish and wild temperature/pH records are scarce, so the ranges are the usual ones for a tank.',
      'ja': '学名の確認。ザリガニはFishBaseの対象外で、自然生息地の水温・pHの記録も少ないため、水槽で一般的に勧められる範囲を記しています。'}
A = 'target="_blank" rel="noopener noreferrer"'
for lang, pre in (('ko', ''), ('en', 'en/'), ('ja', 'ja/')):
    p = pre + 'fish-cpo-crayfish.html'; s = open(p).read(); old = f'<li>{OLD[lang]}</li>'; assert s.count(old) == 1, p
    s = s.replace(old, f'<li><a href="https://www.gbif.org/species/2227438" {A}>GBIF — <i>Cambarellus patzcuarensis</i></a><span class="muted">{CP[lang]}</span></li>')
    open(p, 'w').write(s)
# by-line: the date each page was first written
NEW = ['black-neon-tetra', 'endlers-livebearer', 'black-molly', 'tiger-barb', 'pea-puffer', 'swordtail', 'serpae-tetra', 'cpo-crayfish', 'discus', 'chili-rasbora', 'lemon-tetra', 'glowlight-tetra']
R204 = ['harlequin-rasbora', 'ember-tetra', 'rummynose-tetra', 'kuhli-loach', 'bristlenose-pleco', 'cherry-barb', 'pygmy-corydoras', 'dwarf-gourami', 'white-cloud-minnow', 'german-blue-ram', 'amano-shrimp', 'oranda-goldfish']
D = {'ko': '2026년 12월 6일', 'en': 'December 6, 2026', 'ja': '2026年12月6日'}
for slugs, day in ((NEW, '10'), (R204, '8')):
    for lang, pre in (('ko', ''), ('en', 'en/'), ('ja', 'ja/')):
        for sl in slugs:
            p = f'{pre}fish-{sl}.html'; s = open(p).read(); assert s.count(D[lang]) == 1, p
            new = {'ko': f'2026년 12월 {day}일', 'en': f'December {day}, 2026', 'ja': f'2026年12月{day}日'}[lang]; open(p, 'w').write(s.replace(D[lang], new))
print('done')
