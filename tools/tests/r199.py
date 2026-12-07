# r199: plakat betta (male-betta rule now covers every male betta), red-eye puffer, Amazon puffer
import re, sys
S = '__TESTDIR__/'
R = '/home/user/aquaplanner/'
s = open(R + 'index.html', encoding='utf-8').read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:80], s.count(a)); s = s.replace(a, b)
def after_line(key, add):
    global s
    assert s.count(key) == 1, key; i = s.index(key); j = s.index('\n', i) + 1; s = s[:j] + add + s[j:]
if "id: 'tr_betta_plakat'" in s: sys.exit('already applied')
after_line("{ id: 'tr_betta', cat: 'tropical'", """        { id: 'tr_betta_plakat', cat: 'tropical', shape: 'betta', name: { ko: '베타 (플라캇 수컷)', en: 'Plakat Betta Male', ja: 'プラカットベタ（オス）' }, sizeCm: 6.5, bioLoad: 2.0, temp: [24, 29], ph: [6.2, 7.5], flowPref: 'low', diet: 'carnivore', schooling: false, color: '#b91c1c', finColor: '#1d4ed8' },
""")
after_line("{ id: 'tr_pea_puffer', cat: 'tropical'", """        { id: 'tr_redeye_puffer', cat: 'tropical', shape: 'puffer', name: { ko: '레드아이 퍼퍼', en: 'Red-eye Puffer', ja: 'レッドアイパファー' }, sizeCm: 5.0, bioLoad: 1.8, temp: [24, 28], ph: [6.0, 7.5], flowPref: 'low', diet: 'carnivore', schooling: false, color: '#8a6a3a', finColor: '#b45309' },
        { id: 'tr_amazon_puffer', cat: 'tropical', shape: 'puffer', name: { ko: '아마존 퍼퍼 (남미 복어)', en: 'Amazon Puffer', ja: 'アマゾンパファー（南米淡水フグ）' }, sizeCm: 8.0, bioLoad: 2.8, temp: [23, 28], ph: [6.0, 7.5], flowPref: 'med_high', diet: 'carnivore', schooling: false, color: '#b8b24a', finColor: '#d9d38a' },
""")
rep("tr_pea_puffer: 'puffer',", "tr_pea_puffer: 'puffer', tr_redeye_puffer: 'puffer_red', tr_amazon_puffer: 'puffer_saddle',")
rep("""          case 'puffer':
""", """          case 'puffer_red':      // a cream belly and darker blotches over a brown back
            rect(nx, pX, D * 0.12, D * 0.7, 'rgba(250, 240, 220, 0.9)');
            dots(12, 'rgba(50, 25, 8, 0.6)', 0.03, 0.06, -0.5, 0.05);
            break;
          case 'puffer_saddle':   // a white belly and five dark saddles over a yellow-green back
            rect(nx, pX, D * 0.04, D * 0.7, 'rgba(250, 250, 245, 0.95)');
            [0.3, 0.13, -0.04, -0.21, -0.37].forEach(x => rect((x + 0.04) * L, (x - 0.04) * L, -D, D * 0.04, 'rgba(35, 35, 15, 0.82)'));
            break;
          case 'puffer':
""")
rep("""        tr_betta:              { eye: 'stern' },
""", """        tr_betta:              { eye: 'stern' },
        tr_betta_plakat:       { eye: 'stern', prof: { tail: 'round', tailLen: 0.34, dorsal: 0.6, anal: 0.75, dorsalLong: false } },
        tr_redeye_puffer:      { eye: 'stern', iris: '#dc2626', beak: true },
        tr_amazon_puffer:      { eye: 'gentle', iris: '#fde047', beak: true },
""")
# every male betta is a male betta, whatever its fin type
rep("""        if (sp.id === 'tr_betta' && (state.stockCounts.tr_betta || 0) >= 1) {""", """        const isMaleBetta = (s) => s.id === 'tr_betta' || s.id === 'tr_betta_plakat';
        if (isMaleBetta(sp) && ((state.stockCounts[sp.id] || 0) >= 1 || others.some(o => isMaleBetta(o.sp)))) {""")
rep("""        if (sp.id === 'tr_betta') {
          const rv""", """        if (isMaleBetta(sp)) {
          const rv""")
rep("""if (isBettaRival(sp) && others.some(o => o.sp.id === 'tr_betta')) {""", """if (isBettaRival(sp) && others.some(o => isMaleBetta(o.sp))) {""")
open(R + 'index.html', 'w', encoding='utf-8').write(s)

src = open(S + 'guide_add3.py', encoding='utf-8').read().split('GROUPS=')[0]
ns = {}; exec(src, ns); ns['s'] = s; ns['CAT']['tropical'] = ('열대어', 'Tropical fish', '熱帯魚')
LAB = ('래버린스 기관으로 수면에서 공기를 마시므로 수면을 완전히 덮지 말고, 뚜껑으로 수면 위 공기를 따뜻하게 유지합니다.', 'It breathes air at the surface with its labyrinth organ, so leave open surface and keep a lid on so the air above stays warm.', 'ラビリンス器官で水面の空気を吸うので、水面を完全に覆わず、ふたをして水面上の空気を暖かく保ちます。')
TEETH = ('이빨이 평생 자라므로 달팽이처럼 껍데기가 단단한 먹이를 정기적으로 주어 닳게 합니다. 달팽이와 새우는 함께 기를 수 없습니다.', 'Its teeth grow for life, so feed hard-shelled food such as snails regularly to wear them down. Snails and shrimp cannot be kept with it.', '歯が一生伸び続けるので、巻貝のような殻の硬い餌を定期的に与えてすり減らします。貝やエビとは一緒に飼えません。')
NOTE = {
 'tr_betta_plakat': [LAB, ('지느러미가 짧은 품종이라 하프문보다 빠르게 헤엄치고 지느러미가 찢어지는 일이 적습니다. 점프를 잘하므로 뚜껑이 꼭 필요합니다.', 'A short-finned form: it swims faster than a halfmoon and tears its fins less often. It jumps well, so a lid is essential.', 'ひれの短い品種で、ハーフムーンより速く泳ぎ、ひれが裂けることも少なめです。よく跳ねるのでふたが欠かせません。'), ('수컷끼리는 품종이 달라도 심하게 싸우므로 한 수조에 수컷 베타는 한 마리만 둡니다.', 'Males fight fiercely whatever their fin type, so keep only one male betta per tank.', 'オス同士は品種が違っても激しく争うため、1つの水槽にオスのベタは1匹だけにします。')],
 'tr_redeye_puffer': [TEETH, ('작지만 성질이 사나워 다른 물고기의 지느러미를 물어뜯습니다. 한 마리만 단독으로 기르는 것이 안전하고, 수초와 유목으로 시야를 가려 주면 안정됩니다.', 'Small but aggressive: it bites the fins of other fish. Keeping one on its own is safest, and plants and wood that break up the view help it settle.', '小さくても気が荒く、ほかの魚のひれをかじります。1匹だけで飼うのが安全で、水草や流木で視界をさえぎると落ち着きます。')],
 'tr_amazon_puffer': [TEETH, ('복어 가운데 드물게 온순해 여러 마리를 함께 기를 수 있습니다. 온종일 활발히 헤엄치므로 길이 90cm 이상의 넉넉한 수조와 적당한 물살이 필요합니다.', 'Unusually peaceful for a puffer, so several can be kept together. It swims actively all day and needs a roomy tank of 90 cm or more with some current.', 'フグの中では珍しく温和で、複数で飼えます。一日中活発に泳ぐので、長さ90cm以上のゆとりある水槽と適度な水流が必要です。'), ('완전한 담수종이라 소금을 넣을 필요가 없습니다. 이빨이 특히 빨리 자라 딱딱한 먹이를 자주 주어야 하고, 지느러미가 긴 물고기는 물어뜯을 수 있습니다.', 'A true freshwater species: no salt is needed. Its teeth grow especially fast, so hard food must be given often, and it may nip long-finned fish.', '完全な淡水種で、塩を入れる必要はありません。歯の伸びが特に早いので硬い餌をこまめに与え、ひれの長い魚はかじることがあります。')],
}
ns['NOTE'].update(NOTE)
for L, f in [('ko', 'guide.html'), ('en', 'en/guide.html'), ('ja', 'ja/guide.html')]:
    g = open(R + f, encoding='utf-8').read()
    for anchor, ids in [('tr_betta', ['tr_betta_plakat']), ('tr_pea_puffer', ['tr_redeye_puffer', 'tr_amazon_puffer'])]:
        a = g.find(f'<article class="card g" id="{anchor}"'); assert a > 0, anchor
        b = g.find('</article>', a) + len('</article>')
        g = g[:b] + '\n' + '\n'.join(ns['card'](i, L) for i in ids) + g[b:]
    for cat, o, n in [('tropical', 110, 113), ('all', 313, 316)]:
        g, k = re.subn(r'(data-cat="%s">[^<]*<small>)%d(</small>)' % (cat, o), r'\g<1>%d\2' % n, g); assert k == 1, (f, cat)
    k = len(re.findall(r'210(종|種| animals| tropical)', g)); assert k == 3, (f, k)
    g = re.sub(r'210(종|種| animals| tropical)', r'213\1', g)
    open(R + f, 'w', encoding='utf-8').write(g); print('ok', f, g.count('class="card g"'))
for f in ['about.html', 'en/about.html', 'ja/about.html']:
    g = open(R + f, encoding='utf-8').read(); g2, k = re.subn(r'210(종|種| species)', r'213\1', g); assert k == 1, f; open(R + f, 'w', encoding='utf-8').write(g2)
print('done')
