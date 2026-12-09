# shrimp pages: GBIF (scientific name) and, for the Amano shrimp, SeaLifeBase (where it lives in the wild)
OLD = {'ko': '새우는 FishBase에서 다루지 않아, 수조에서 흔히 권하는 사육 범위만 적었어요.',
       'en': 'FishBase does not cover shrimp, so only the usual ranges for keeping them in a tank are given.',
       'ja': 'FishBaseはエビを扱っていないため、水槽で一般的に勧められる飼育範囲のみ記しています。'}
GB = {'ko': '학명 확인 · 새우는 FishBase에서 다루지 않고 자연 서식지의 수온·pH 기록도 드물어, 수조에서 흔히 권하는 범위를 적었어요.',
      'en': 'Scientific name check. FishBase does not cover shrimp and wild temperature/pH records are scarce, so the ranges are the usual ones for a tank.',
      'ja': '学名の確認。エビはFishBaseの対象外で、自然生息地の水温・pHの記録も少ないため、水槽で一般的に勧められる範囲を記しています。'}
SLB = {'ko': '자연 분포 기록 · 일본과 대만의 민물, 바닥에서 생활',
       'en': 'Wild range record: fresh water in Japan and Taiwan, living on the bottom',
       'ja': '自然分布の記録：日本と台湾の淡水、底で生活'}
SP = {'fish-cherry-shrimp.html': ('Neocaridina davidi', 11689892, None), 'fish-amano-shrimp.html': ('Caridina multidentata', 5863054, 'Caridina-multidentata')}
A = 'target="_blank" rel="noopener noreferrer"'
for lang, pre in (('ko', ''), ('en', 'en/'), ('ja', 'ja/')):
    for f, (sci, key, slb) in SP.items():
        p = pre + f; s = open(p, encoding='utf-8').read()
        old = f'<li>{OLD[lang]}</li>'; assert s.count(old) == 1, p
        new = f'<li><a href="https://www.gbif.org/species/{key}" {A}>GBIF — <i>{sci}</i></a><span class="muted">{GB[lang]}</span></li>'
        if slb: new += f'<li><a href="https://www.sealifebase.se/summary/{slb}.html" {A}>SeaLifeBase — <i>{sci}</i></a><span class="muted">{SLB[lang]}</span></li>'
        open(p, 'w', encoding='utf-8').write(s.replace(old, new)); print(p)
