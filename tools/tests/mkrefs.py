# adds a "References" section to every species page (ko/en/ja), a "Sources" section to the about pages, and a link from the guide intro
import json, re, glob, sys
S = sys.argv[1]
fb = json.load(open(S + '/fbfacts.json'))
def num(x): return x[:-2] if x.endswith('.0') else x
GENUS = {'fish-bristlenose-pleco.html': 'Ancistrus', 'fish-otocinclus.html': 'Otocinclus'}
SHRIMP = {'fish-cherry-shrimp.html', 'fish-amano-shrimp.html'}
T = {
 'ko': dict(h='참고 자료', lead='이 페이지의 수온·pH는 <b>수조에서 기르는 기준</b>이에요. 아래 자료는 자연 서식지에서 기록된 값이라 우리 값보다 넓거나 좁을 수 있고, 두 범위가 겹치는지 2026년 12월에 대조했어요.',
   wild=lambda t, ph: '자연 서식지 기록' + (f' · 수온 {t[0]}~{t[1]}°C' if t else '') + (f' · pH {ph[0]}~{ph[1]}' if ph else ''),
   genus=lambda g: f'FishBase — <i>{g}</i> 속(屬) 종 목록', genus_note='수족관에서 팔리는 개체는 정확한 종이 밝혀지지 않은 경우가 많아 속 전체 목록으로 연결해요.',
   gold='금붕어의 원종(야생 붕어) 기록이라 품종 금붕어와는 차이가 커요.',
   shrimp='새우는 FishBase에서 다루지 않아, 수조에서 흔히 권하는 사육 범위만 적었어요.',
   lead_s='이 페이지의 수온·pH는 <b>수조에서 기르는 기준</b>이에요.', more='출처와 기준 전체 보기', about='about.html#sources'),
 'en': dict(h='References', lead='Temperature and pH on this page are <b>ranges for keeping it in a tank</b>. The source below records values from the wild, which can be wider or narrower than ours; we checked in December 2026 that the two ranges overlap.',
   wild=lambda t, ph: 'recorded in the wild' + (f' · {t[0]}–{t[1]}°C' if t else '') + (f' · pH {ph[0]}–{ph[1]}' if ph else ''),
   genus=lambda g: f'FishBase — species of the genus <i>{g}</i>', genus_note='Fish sold for aquariums are often not identified to species, so this links to the whole genus.',
   gold='These records are for the wild species, so they differ a lot from fancy goldfish.',
   shrimp='FishBase does not cover shrimp, so only the usual ranges for keeping them in a tank are given.',
   lead_s='Temperature and pH on this page are <b>ranges for keeping it in a tank</b>.', more='All sources and how the figures are set', about='about.html#sources'),
 'ja': dict(h='参考資料', lead='このページの水温・pHは<b>水槽で飼う場合の目安</b>です。下の資料は自然の生息地で記録された値なので私たちの値より広い・狭いことがあり、両方の範囲が重なるかを2026年12月に照合しました。',
   wild=lambda t, ph: '自然の生息地の記録' + (f' · 水温 {t[0]}〜{t[1]}°C' if t else '') + (f' · pH {ph[0]}〜{ph[1]}' if ph else ''),
   genus=lambda g: f'FishBase — <i>{g}</i> 属の種一覧', genus_note='観賞魚として売られる個体は種まで特定されていないことが多いため、属全体の一覧につないでいます。',
   gold='野生の原種(フナ)の記録なので、品種改良された金魚とは大きく異なります。',
   shrimp='FishBaseはエビを扱っていないため、水槽で一般的に勧められる飼育範囲のみ記しています。',
   lead_s='このページの水温・pHは<b>水槽で飼う場合の目安</b>です。', more='出典と基準をすべて見る', about='about.html#sources'),
}
NOTE = {'ko': '<p class="muted">수치와 합사 판정은', 'en': '<p class="muted">Figures and compatibility use', 'ja': '<p class="muted">数値と混泳の判定は'}
CSS = '.refs{padding-left:1.2em}.refs li{margin:.35em 0}.refs .muted{display:block;font-size:.88rem}'
def block(lang, f):
    t = T[lang]; items = []
    if f in SHRIMP: items.append(f'<li>{t["shrimp"]}</li>')
    elif f in GENUS:
        g = GENUS[f]; items.append(f'<li><a href="https://www.fishbase.se/identification/SpeciesList.php?genus={g}" target="_blank" rel="noopener noreferrer">{t["genus"](g)}</a><span class="muted">{t["genus_note"]}</span></li>')
    else:
        d = fb[f]; sci = d['sci']; url = 'https://www.fishbase.se/summary/' + sci.replace(' ', '-') + '.html'
        if f == 'fish-oranda-goldfish.html': extra = f'<span class="muted">{t["gold"]}</span>'
        else:
            w = t['wild']([num(x) for x in d['t']] if d['t'] else None, [num(x) for x in d['ph']] if d['ph'] else None)
            extra = f'<span class="muted">{w}</span>' if (d['t'] or d['ph']) else ''
        items.append(f'<li><a href="{url}" target="_blank" rel="noopener noreferrer">FishBase — <i>{sci}</i></a>{extra}</li>')
    lead = t['lead'] if f not in SHRIMP else t['lead_s']
    return f'<h2 id="refs">{t["h"]}</h2>\n<p>{lead}</p>\n<ul class="refs">{"".join(items)}</ul>\n<p><a href="{t["about"]}">{t["more"]} →</a></p>\n'
n = 0
for lang, pre in (('ko', ''), ('en', 'en/'), ('ja', 'ja/')):
    for f in sorted(glob.glob('fish-*.html')):
        p = pre + f; s = open(p).read()
        if 'id="refs"' in s: continue
        assert s.count(NOTE[lang]) == 1, (p, s.count(NOTE[lang]))
        s = s.replace(NOTE[lang], block(lang, f) + NOTE[lang])
        assert s.count('</style>') >= 1; s = s.replace('</style>', CSS + '</style>', 1)
        open(p, 'w').write(s); n += 1
print('species pages', n)
