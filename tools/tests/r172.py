# r172: four more tropical fish for the biotope setups — three Lake Malawi mbuna and an Amazon pencilfish — rows, patterns, breeding, guide cards, counts
import re, sys, glob
SP = '__TESTDIR__/'
R = '/home/user/aquaplanner/'
ROWS = [
 ('tr_acei', 'cichlid', '옐로우테일 아세이', 'Yellow-tail Acei', 'イエローテールアセイ', 12.0, 3.4, [24, 28], [7.6, 8.6], 'low_med', 'herbivore', False, '#7c7fe0', '#facc15'),
 ('tr_demasoni', 'cichlid', '데마소니', 'Demasoni Cichlid', 'デマソニ', 8.0, 2.4, [24, 28], [7.6, 8.6], 'low_med', 'herbivore', False, '#60a5fa', '#0f172a'),
 ('tr_red_zebra', 'cichlid', '레드 제브라 시클리드', 'Red Zebra Cichlid', 'レッドゼブラ', 12.0, 3.4, [24, 28], [7.6, 8.6], 'low_med', 'omnivore', False, '#fb923c', '#fdba74'),
 ('tr_pencilfish', 'tetra', '골든 펜슬피쉬', 'Golden Pencilfish', 'ペンシルフィッシュ（ベックフォルディ）', 5.0, 1.0, [24, 28], [5.5, 7.2], 'low', 'omnivore', True, '#d9b45a', '#ef4444'),
]
PAT = {'tr_demasoni': 'bands', 'tr_pencilfish': 'darkstripe', 'tr_acei': '', 'tr_red_zebra': ''}
IDS = [r[0] for r in ROWS]; n = len(IDS)

s = open(R + 'index.html', encoding='utf-8').read()
if "id: 'tr_acei'" not in s:
    def row(r):
        i, sh, ko, en, ja, sz, bl, t, p, fl, d, sc, c, fc = r
        return ("        { id: '%s', cat: 'tropical', shape: '%s', name: { ko: '%s', en: '%s', ja: '%s' }, sizeCm: %.1f, bioLoad: %.1f, temp: [%d, %d], ph: [%.1f, %.1f], flowPref: '%s', diet: '%s', schooling: %s, color: '%s', finColor: '%s' },\n"
                % (i, sh, ko, en, ja, sz, bl, t[0], t[1], p[0], p[1], fl, d, 'true' if sc else 'false', c, fc))
    m = re.search(r"        \{ id: 'tr_electric_yellow'.*?\},\n", s); assert m
    s = s[:m.end()] + ''.join(row(r) for r in ROWS) + s[m.end():]
    a = "        tr_electric_yellow: '', tr_oscar: 'oscar',"; assert s.count(a) == 1
    s = s.replace(a, '        ' + ', '.join("%s: '%s'" % kv for kv in PAT.items()) + ',\n' + a)
    a = "        if (id === 'tr_electric_yellow') return { mode: 'mouth', period: 35, brood: [10, 25], surv: 0.45, cap: 25 };"; assert s.count(a) == 1
    s = s.replace(a, "        if (id === 'tr_electric_yellow' || id === 'tr_acei' || id === 'tr_demasoni' || id === 'tr_red_zebra') return { mode: 'mouth', period: 35, brood: [10, 25], surv: 0.45, cap: 25 };")
    open(R + 'index.html', 'w', encoding='utf-8').write(s); print('index ok')

src = open(SP + 'guide_add3.py', encoding='utf-8').read().split('GROUPS=')[0]
ns = {}; exec(src, ns); ns['s'] = open(R + 'index.html', encoding='utf-8').read()
ns['CAT']['tropical'] = ('열대어', 'Tropical fish', '熱帯魚')
HARD = ('말라위 호수의 단단하고 알칼리성인 물에 사는 종이라 산호사나 석회질 돌로 pH를 7.6 이상으로 유지합니다. 약산성 수조의 물고기와는 합사하지 않습니다.', 'It comes from the hard, alkaline water of Lake Malawi: keep the pH above 7.6 with coral sand or limestone, and do not mix it with soft-water fish.', 'マラウイ湖の硬くアルカリ性の水にすむ種類なので、サンゴ砂や石灰質の石でpH7.6以上を保ちます。弱酸性水槽の魚とは混泳させません。')
MOUTH = ('암컷이 알과 치어를 입에 물고 3주쯤 품는 마우스브리더입니다. 돌 틈이 많으면 치어가 살아남습니다.', 'A mouthbrooder: the female carries eggs and fry in her mouth for about three weeks. Fry survive where there are many rock crevices.', 'メスが卵と稚魚を約3週間口の中で守るマウスブリーダーです。岩のすき間が多いと稚魚が生き残ります。')
NOTE = {
 'tr_acei': [HARD, ('보랏빛 몸에 노란 꼬리를 가진 종으로, 음부나 가운데 성격이 순한 편이고 돌 틈보다 넓은 물에서 무리 지어 헤엄칩니다. 12cm 넘게 자라므로 90cm 이상 수조가 알맞습니다.', 'A violet fish with a yellow tail. It is one of the calmer mbuna and swims in a group in open water rather than among the rocks. It passes 12 cm, so a 90 cm or larger tank suits it.', '紫がかった体に黄色い尾を持つ種類で、ムブナの中では穏やかで、岩の間より開けた水中を群れで泳ぎます。12cmを超えるので90cm以上の水槽が向いています。'), MOUTH],
 'tr_demasoni': [HARD, ('파란 바탕에 검은 세로줄이 있는 작은 음부나입니다. 같은 종끼리 심하게 다투므로 한두 마리가 아니라 12마리 이상 큰 무리로 길러 공격을 분산시키고, 돌 틈을 넉넉히 만듭니다.', 'A small mbuna with dark bars on blue. It fights its own kind fiercely, so keep a large group of twelve or more to spread the aggression, with plenty of rockwork.', '青地に黒い縦縞がある小型のムブナです。同種同士で激しく争うので、1〜2匹ではなく12匹以上の大きな群れで飼って攻撃を分散させ、岩組みを多く作ります。'), ('이끼를 긁어 먹는 초식성이라 식물성 사료를 주로 줍니다. 고단백 먹이를 많이 주면 배가 붓는 병에 걸리기 쉽습니다.', 'It grazes algae: feed mainly vegetable-based food. Too much rich, high-protein food makes it prone to bloat.', '苔を削って食べる草食性なので植物質の餌を中心に与えます。高タンパクの餌が多いと腹部が膨れる病気になりやすいです。')],
 'tr_red_zebra': [HARD, ('주황색 음부나로 튼튼해서 말라위 시클리드 입문종으로 꼽힙니다. 영역 다툼이 있으므로 돌무더기로 시야를 가리고, 수컷 한 마리에 암컷 여러 마리로 기릅니다.', 'An orange mbuna, hardy enough to be a common first Malawi cichlid. It is territorial: break up sight lines with rock piles and keep one male with several females.', 'オレンジ色のムブナで、丈夫なためマラウイシクリッドの入門種とされます。縄張り争いがあるので積み石で視界を遮り、オス1匹にメス複数で飼います。'), MOUTH],
 'tr_pencilfish': [('연필처럼 가는 몸에 검은 줄과 붉은 지느러미가 있는 아마존 소형어입니다. 수면 가까이에서 머리를 살짝 들고 떠 있으며, 낙엽과 수초가 많은 잔잔한 물을 좋아합니다.', 'A small Amazon fish, pencil-slim with a dark stripe and red fins. It hovers near the surface with its head slightly raised and likes still water with leaf litter and plants.', '鉛筆のように細い体に黒い線と赤いヒレを持つアマゾンの小型魚です。水面近くで頭を少し上げて浮かび、落ち葉や水草の多い静かな水を好みます。'), ('입이 작으니 먹이는 잘게 부숴 주고, 놀라면 뛰어오르므로 뚜껑을 덮습니다.', 'Its mouth is small, so crush the food fine; it jumps when startled, so keep a lid on.', '口が小さいので餌は細かく砕き、驚くと跳ねるので蓋をします。')],
}
assert set(NOTE) == set(IDS)
ns['NOTE'].update(NOTE)
for L, f in [('ko', 'guide.html'), ('en', 'en/guide.html'), ('ja', 'ja/guide.html')]:
    g = open(R + f, encoding='utf-8').read()
    if 'id="tr_acei"' in g: print('skip', f); continue
    a = g.find('<article class="card g" id="tr_electric_yellow"'); assert a > 0
    b = g.find('</article>', a) + len('</article>')
    g = g[:b] + '\n' + '\n'.join(ns['card'](i, L) for i in IDS) + g[b:]
    g, c1 = re.subn(r'(data-cat="tropical">[^<]*<small>)99(</small>)', r'\g<1>%d\2' % (99 + n), g); g, c2 = re.subn(r'(data-cat="all">[^<]*<small>)280(</small>)', r'\g<1>%d\2' % (280 + n), g)
    assert c1 == 1 and c2 == 1, (f, c1, c2)
    open(R + f, 'w', encoding='utf-8').write(g); print('ok', f, g.count('class="card g"'))
# the species count wherever a page states it
tot = 0
for f in glob.glob(R + '*.html') + glob.glob(R + 'en/*.html') + glob.glob(R + 'ja/*.html'):
    g = open(f, encoding='utf-8').read()
    h, k = re.subn(r'(?<![\d.])196(?=종|種| animals| species)', str(196 + n), g)
    if k: open(f, 'w', encoding='utf-8').write(h); tot += k; print(' count', f.replace(R, ''), k)
print('done', tot)
