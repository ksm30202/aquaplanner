# r194b: ten more animals in thin groups (gourami, loach, pleco, angel, discus; natives: southern shiri, Korean shiner gudgeon, southern spined loach)
import re, sys
S = '__TESTDIR__/'
R = '/home/user/aquaplanner/'
s = open(R + 'index.html', encoding='utf-8').read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:80], s.count(a))
    s = s.replace(a, b)
def after_line(key, add):
    global s
    i = s.index(key); j = s.index('\n', i) + 1
    s = s[:j] + add + s[j:]

if "id: 'tr_blue_gourami'" in s: sys.exit('already applied')
TR = """        { id: 'tr_blue_gourami', cat: 'tropical', shape: 'gourami', name: { ko: '블루 구라미 (쓰리스팟)', en: 'Blue (Three-spot) Gourami', ja: 'スリースポットグラミー（ブルー）' }, sizeCm: 12.0, bioLoad: 3.8, temp: [23, 28], ph: [6.0, 8.0], flowPref: 'low', diet: 'omnivore', schooling: false, color: '#7fa8c9', finColor: '#a9c8de' },
        { id: 'tr_chocolate_gourami', cat: 'tropical', shape: 'gourami', name: { ko: '초콜릿 구라미', en: 'Chocolate Gourami', ja: 'チョコレートグラミー' }, sizeCm: 5.0, bioLoad: 1.8, temp: [25, 29], ph: [4.5, 6.5], flowPref: 'low', diet: 'omnivore', schooling: true, color: '#6b3f22', finColor: '#9a6a3c' },
        { id: 'tr_dwarf_chain_loach', cat: 'tropical', shape: 'loach', name: { ko: '난쟁이 체인 로치 (시드티)', en: 'Dwarf Chain Loach', ja: 'チェーンローチ（シドティ）' }, sizeCm: 5.5, bioLoad: 1.8, temp: [24, 28], ph: [6.0, 7.5], flowPref: 'low_med', diet: 'omnivore', schooling: true, color: '#e7dcc0', finColor: '#f1ead6' },
        { id: 'tr_zebra_loach', cat: 'tropical', shape: 'loach', name: { ko: '제브라 로치', en: 'Zebra Loach', ja: 'ゼブラローチ' }, sizeCm: 9.0, bioLoad: 2.8, temp: [23, 27], ph: [6.0, 7.5], flowPref: 'low_med', diet: 'omnivore', schooling: true, color: '#d9c98f', finColor: '#cbb878' },
        { id: 'tr_clown_pleco', cat: 'tropical', shape: 'pleco', name: { ko: '클라운 플레코', en: 'Clown Pleco', ja: 'クラウンプレコ' }, sizeCm: 9.0, bioLoad: 2.6, temp: [23, 28], ph: [6.0, 7.5], flowPref: 'low_med', diet: 'herbivore', schooling: false, color: '#e0a94a', finColor: '#e9bd6a' },
        { id: 'tr_altum_angel', cat: 'tropical', shape: 'angel', name: { ko: '알툼 엔젤', en: 'Altum Angelfish', ja: 'アルタムエンゼル' }, sizeCm: 18.0, bioLoad: 5.5, temp: [27, 31], ph: [4.8, 6.5], flowPref: 'low', diet: 'omnivore', schooling: true, color: '#d9d2c0', finColor: '#b8ae98' },
        { id: 'tr_discus_blue', cat: 'tropical', shape: 'discus', name: { ko: '디스커스 (블루 다이아몬드)', en: 'Discus (Blue Diamond)', ja: 'ディスカス（ブルーダイヤモンド）' }, sizeCm: 15.0, bioLoad: 5.0, temp: [28, 31], ph: [5.5, 7.0], flowPref: 'low', diet: 'omnivore', schooling: true, color: '#3b9fe0', finColor: '#6fbdf2' },
"""
KR = """        { id: 'kr_true_shiri', cat: 'native', shape: 'danio', name: { ko: '참쉬리', en: 'Southern Shiri Minnow', ja: 'チャムシュリ（南部のシリ）' }, sizeCm: 9.0, bioLoad: 2.8, temp: [10, 21], ph: [6.5, 7.5], flowPref: 'high', diet: 'omnivore', schooling: true, color: '#d9d3b8', finColor: '#f5e7a0' },
        { id: 'kr_true_squalidus', cat: 'native', shape: 'danio', name: { ko: '참몰개', en: 'Korean Shiner Gudgeon', ja: 'チャムモルゲ' }, sizeCm: 10.0, bioLoad: 2.5, temp: [8, 26], ph: [6.5, 7.8], flowPref: 'low_med', diet: 'omnivore', schooling: true, color: '#d2d0bc', finColor: '#d6d0b8' },
        { id: 'kr_south_loach', cat: 'native', shape: 'cory', name: { ko: '남방종개', en: 'Southern Spined Loach', ja: 'ナンバンジョンゲ' }, sizeCm: 10.0, bioLoad: 2.4, temp: [8, 25], ph: [6.5, 7.8], flowPref: 'med_high', diet: 'omnivore', schooling: false, color: '#dcb866', finColor: '#b98a3a' },
"""
after_line("{ id: 'tr_yoyo',", TR)
after_line("{ id: 'kr_niwaella',", KR)
# drawing: body plan, pattern, eyes
rep("kr_niwaella: 'weatherloach',", "kr_niwaella: 'weatherloach', kr_south_loach: 'weatherloach',")
rep("tr_yoyo: 'bands',", "tr_yoyo: 'bands', tr_dwarf_chain_loach: 'bands', tr_zebra_loach: 'bands', tr_clown_pleco: 'bands', tr_discus_blue: '', kr_true_shiri: 'shiri', kr_south_loach: 'cobitis', kr_true_squalidus: 'lateral',")
rep("tr_yoyo: 0.6,", "tr_yoyo: 0.6, tr_dwarf_chain_loach: 0.5, tr_zebra_loach: 0.55,")
rep("        kr_shiri:              { iris: '#fde047', tailSpots: '#1c1917' }", "        kr_true_shiri:         { iris: '#fde047', tailSpots: '#1c1917' },\n        kr_shiri:              { iris: '#fde047', tailSpots: '#1c1917' }")
rep("cave: id !== 'tr_angelfish' }", "cave: id !== 'tr_angelfish' && id !== 'tr_altum_angel' }")
# finder
rep("'kr_gudgeon', 'kr_false_dace', 'kr_shiri', 'kr_squalidus',", "'kr_gudgeon', 'kr_false_dace', 'kr_shiri', 'kr_true_shiri', 'kr_squalidus', 'kr_true_squalidus',")
rep("'kr_spined_loach', 'kr_longbody_loach', 'kr_koreocobitis', 'kr_niwaella'],", "'kr_spined_loach', 'kr_south_loach', 'kr_longbody_loach', 'kr_koreocobitis', 'kr_niwaella'],")
after_line("        kr_shiri: ['몸 옆에 주황", """        kr_true_shiri: ['쉬리와 매우 비슷하나 낙동강·섬진강 등 남부 수계에 삶. 등·꼬리지느러미의 검은 줄무늬가 더 굵고 뚜렷함', 'Very like the shiri, but of southern rivers (Nakdong, Seomjin). The black bars on the dorsal and tail fins are broader and clearer', 'シュリによく似るが洛東江・蟾津江など南部の水系にすむ。背・尾びれの黒い縞がより太く明瞭', 1],
        kr_true_squalidus: ['몰개보다 눈이 크고 입수염이 더 김(눈동자 지름 정도). 옆줄 위쪽의 검은 점줄이 뚜렷', 'Larger eye and longer barbels (about the pupil width) than the shiner gudgeon. A clear row of dark dots above the lateral line', 'モルゲより目が大きく口ひげが長い（瞳の直径ほど）。側線の上の黒点列が明瞭', 1],
""")
after_line("        kr_spined_loach: ['몸 옆에 세로로", """        kr_south_loach: ['참종개와 비슷한 세로로 긴 가로무늬. 영산강·탐진강 등 전남 서남부 하천에만 삶', 'Tall bar-like marks like the Korean spined loach. Only in rivers of the south-west (Yeongsan, Tamjin)', 'チャムジョンゲに似た縦長の横斑。栄山江・耽津江など全羅南道南西部の川だけにすむ', 1],
""")
rep("kr_shiri: ['0', 's', 'r', ''],", "kr_shiri: ['0', 's', 'r', 'hge'], kr_true_shiri: ['0', 's', 'r', 'ns'], kr_true_squalidus: ['1', 'ds', 'pw', ''],")
rep("kr_spined_loach: ['2', 'b', 'r', 'hg'],", "kr_spined_loach: ['2', 'b', 'r', 'hg'], kr_south_loach: ['2', 'b', 'rp', 's'],")
for a, b in [("한국 토종 민물고기 61종 가운데", "한국 토종 민물고기 64종 가운데"), ("among 61 Korean native", "among 64 Korean native"), ("韓国の在来淡水魚61種から", "韓国の在来淡水魚64種から"),
             ("3. 61종 가운데 잘 맞는", "3. 64종 가운데 잘 맞는"), ("best fits among all 61", "best fits among all 64"), ("3. 61種のうちよく合う", "3. 64種のうちよく合う")]: rep(a, b)
open(R + 'index.html', 'w', encoding='utf-8').write(s)

# ---- guide cards
src = open(S + 'guide_add3.py', encoding='utf-8').read().split('GROUPS=')[0]
ns = {}; exec(src, ns)
ns['s'] = s
ns['CAT']['tropical'] = ('열대어', 'Tropical fish', '熱帯魚')
LAB = ('래버린스 기관으로 수면에서 공기를 마시므로 수면을 완전히 덮지 말고, 뚜껑으로 수면 위 공기를 따뜻하게 유지합니다.', 'It breathes air at the surface with its labyrinth organ, so leave open surface and keep a lid on so the air above stays warm.', 'ラビリンス器官で水面の空気を吸うので、水面を完全に覆わず、ふたをして水面上の空気を暖かく保ちます。')
SNAIL = ('달팽이를 잘 잡아먹어 번식한 달팽이를 줄이는 데 도움이 되지만, 기르는 관상 달팽이와 작은 새우는 함께 넣지 않습니다.', 'It eats snails readily, which helps with pest snails, but keep it away from ornamental snails and small shrimp.', '巻貝をよく食べるので増えた貝の対策になりますが、観賞用の貝や小さなエビとは一緒にしません。')
NOTE = {
 'tr_blue_gourami': [LAB, ('튼튼해서 기르기 쉽지만 다 자란 수컷은 서로 다투고 작은 물고기를 쫓기도 합니다. 수컷은 한 마리만 두고 60cm 이상 수조에서 기릅니다.', 'Hardy and easy, but adult males fight each other and may chase small fish. Keep a single male in a 60 cm or larger tank.', '丈夫で飼いやすい反面、成魚のオス同士は争い、小さな魚を追うこともあります。オスは1匹にして60cm以上の水槽で飼います。')],
 'tr_chocolate_gourami': [LAB, ('매우 낮은 pH의 연수(블랙워터)에서만 건강하게 지내는 까다로운 종입니다. 알몬드잎과 유목으로 물을 물들이고 수질 변화를 아주 천천히 줍니다.', 'A delicate species that only thrives in very soft, acidic blackwater. Stain the water with catappa leaves and wood, and change conditions very slowly.', 'とても低いpHの軟水（ブラックウォーター）でしか調子を保てない難しい種類です。マジックリーフや流木で水を色づけ、水質の変化はごくゆっくりにします。'), ('암컷이 알을 입에 품는 마우스브리더입니다. 먹이 경쟁에 약하니 활발한 물고기와 섞지 않습니다.', 'A mouthbrooder: the female carries the eggs. It loses out at feeding time, so do not mix it with boisterous fish.', 'メスが卵を口にくわえるマウスブルーダーです。餌の競争に弱いので、活発な魚とは混ぜません。')],
 'tr_dwarf_chain_loach': [SNAIL, ('로치 가운데 가장 작고 온순한 편으로, 바닥뿐 아니라 중층까지 무리 지어 활발히 헤엄칩니다. 6마리 이상 함께 기르면 다툼이 줄어듭니다.', 'One of the smallest and most peaceful loaches. Groups swim actively in midwater as well as on the bottom; six or more keeps squabbles down.', 'ローチの中でも特に小さく温和で、底だけでなく中層まで群れで活発に泳ぎます。6匹以上で飼うと小競り合いが減ります。')],
 'tr_zebra_loach': [SNAIL, ('고운 모래 바닥과 숨을 곳을 좋아합니다. 클라운 로치보다 훨씬 작게 자라 60cm 수조에서도 무리로 기를 수 있습니다.', 'It likes fine sand and hiding places. It stays far smaller than the clown loach, so a group fits a 60 cm tank.', '細かい砂底と隠れ家を好みます。クラウンローチよりずっと小さく、60cm水槽でも群れで飼えます。')],
 'tr_clown_pleco': [('유목을 갉아 먹는 종이라 수조에 유목이 꼭 있어야 합니다. 이끼 청소 능력은 안시보다 약하므로 호박·애호박과 플레코용 사료를 따로 줍니다.', 'It rasps wood, so driftwood in the tank is essential. It is a weaker algae eater than the bristlenose, so feed courgette and pleco wafers.', '流木をかじって食べる種類なので、水槽に流木が欠かせません。コケ取り能力はブッシープレコより弱いので、ズッキーニやプレコ用の餌を別に与えます。'), ('낮에는 유목 밑에 숨어 있고 밤에 활동합니다. 배설물이 많은 편이라 바닥 청소를 자주 합니다.', 'It hides under wood by day and is active at night. It produces a lot of waste, so clean the floor often.', '昼は流木の下に隠れ、夜に活動します。フンが多いので底掃除をこまめにします。')],
 'tr_altum_angel': [('엔젤피쉬보다 키가 훨씬 크게(지느러미 포함 30cm 이상) 자라므로 높이 60cm 이상의 깊은 수조가 필요합니다.', 'It grows much taller than the common angelfish (over 30 cm with fins), so it needs a deep tank at least 60 cm high.', 'エンゼルフィッシュよりずっと背が高く（ひれを含め30cm以上）なるので、高さ60cm以上の深い水槽が必要です。'), ('대부분 야생 채집 개체라 수질 변화와 질병에 약합니다. 고수온의 약산성 연수를 안정적으로 유지할 수 있는 숙련자에게 맞는 종입니다.', 'Most are wild-caught and sensitive to water changes and disease: a fish for experienced keepers who can hold warm, soft, acidic water steady.', '多くが野生採集個体で、水質の変化や病気に弱い種類です。高水温の弱酸性軟水を安定して保てる上級者向けです。')],
 'tr_discus_blue': [('몸 전체가 무늬 없는 금속성 푸른색인 개량 품종입니다. 사육 조건은 다른 디스커스와 같아 28°C 이상의 고수온과 잦은 환수가 필요합니다.', 'A bred form that is plain metallic blue all over. Care is the same as for other discus: water of 28°C or more and frequent water changes.', '全身が模様のないメタリックブルーの改良品種です。飼育条件はほかのディスカスと同じで、28°C以上の高水温とこまめな水換えが必要です。'), ('겁이 많아 5마리 이상 무리로 길러야 안정되고, 높이가 있는 넉넉한 수조가 필요합니다.', 'It is shy and settles only in a group of five or more, in a roomy, tall tank.', '臆病なので5匹以上の群れで飼うと落ち着き、高さのあるゆとりある水槽が必要です。')],
 'kr_true_shiri': [ns['COLD'], ('한국 고유종으로, 2015년에 쉬리에서 따로 나뉜 종입니다. 낙동강·섬진강 등 남부 하천의 여울에 살며 쉬리와 사육법이 같습니다.', 'A Korean endemic, separated from the shiri in 2015. It lives in riffles of southern rivers such as the Nakdong and Seomjin and is kept just like the shiri.', '韓国固有種で、2015年にシュリから分けられた種類です。洛東江・蟾津江など南部の川の瀬にすみ、飼い方はシュリと同じです。'), ('강한 물살과 풍부한 산소가 필요하므로 수류 펌프와 넉넉한 여과를 갖춥니다.', 'It needs strong flow and plenty of oxygen, so fit a flow pump and generous filtration.', '強い流れと豊富な酸素が必要なので、水流ポンプと余裕のあるろ過を用意します。')],
 'kr_true_squalidus': [('한국 고유 아종으로, 몰개보다 조금 더 크고 눈이 큽니다. 온순하고 무리 지어 중층을 헤엄쳐 다른 소형 토종어와 잘 어울립니다.', 'An endemic Korean subspecies, slightly larger and bigger-eyed than the shiner gudgeon. Peaceful, it swims in groups in midwater and mixes well with other small natives.', '韓国固有の亜種で、モルゲより少し大きく目が大きい種類です。温和で中層を群れで泳ぎ、ほかの小型在来魚とよく合います。')],
 'kr_south_loach': [ns['SAND'], ('한국 고유종으로, 영산강·탐진강 등 전남 서남부 하천에만 삽니다. 참종개와 사육법이 같고 은신처가 될 돌을 여러 곳에 놓아 줍니다.', 'A Korean endemic found only in rivers of the south-west such as the Yeongsan and Tamjin. Keep it like the Korean spined loach, with several stones to hide under.', '韓国固有種で、栄山江・耽津江など全羅南道南西部の川だけにすみます。飼い方はチャムジョンゲと同じで、隠れ家になる石を何か所かに置きます。')],
}
ns['NOTE'].update(NOTE)
ns['BOTTOM'].update({'tr_dwarf_chain_loach', 'tr_zebra_loach', 'tr_clown_pleco', 'kr_south_loach'})
TRI = [i for i in NOTE if i.startswith('tr_')]; KRI = [i for i in NOTE if i.startswith('kr_')]
for L, f in [('ko', 'guide.html'), ('en', 'en/guide.html'), ('ja', 'ja/guide.html')]:
    g = open(R + f, encoding='utf-8').read()
    if 'id="tr_blue_gourami"' in g: print('skip', f); continue
    for anchor, ids in [('tr_yoyo', TRI), ('kr_niwaella', KRI)]:
        a = g.find(f'<article class="card g" id="{anchor}"'); assert a > 0, anchor
        b = g.find('</article>', a) + len('</article>')
        g = g[:b] + '\n' + '\n'.join(ns['card'](i, L) for i in ids) + g[b:]
    for cat, o, n in [('tropical', 103, 110), ('native', 61, 64), ('all', 303, 313)]:
        g, k = re.subn(r'(data-cat="%s">[^<]*<small>)%d(</small>)' % (cat, o), r'\g<1>%d\2' % n, g); assert k == 1, (f, cat)
    open(R + f, 'w', encoding='utf-8').write(g); print('ok', f, g.count('class="card g"'))
