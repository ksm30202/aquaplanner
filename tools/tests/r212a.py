import re
p = '/home/user/aquaplanner/index.html'
s = open(p, encoding='utf8').read()
a0 = s.index('const FIND_TRAIT = {'); a1 = s.index('const FIND_QS = [')
blk = s[a0:a1]
# field index: barb 0, pat 1, hab 2, sys 3 — values checked against the NIBR species descriptions
ch = {
 'kr_korean_bitterling': {3: 'hgns'}, 'kr_rosy_bitterling': {3: 'hgns'}, 'kr_lanceolate_bitterling': {1: 'sn', 2: 'rp', 3: 'hgns'},
 'kr_rhombic_bitterling': {3: 'hgns'}, 'kr_spiny_bitterling': {3: 'hgns'}, 'kr_pale_chub': {1: 'bn'}, 'kr_dace': {1: 'sdn'},
 'kr_kumgang_minnow': {1: 'sn'}, 'kr_true_squalidus': {3: 'hgns'}, 'kr_squalidus': {1: 'sn'}, 'kr_striped_gudgeon': {3: 'hgs'},
 'kr_dwarf_minnow': {1: 'sn'}, 'kr_sarcocheilichthys': {0: '01', 1: 'sd'}, 'kr_rainbow_gudgeon': {0: '01'},
 'kr_abbottina': {2: 'rp'}, 'kr_microphysogobio': {2: 'rp'}, 'kr_longfin_gudgeon': {1: 'ds'}, 'kr_longnose_barbel': {3: 'hgns'},
 'kr_barbel_steed': {3: 'hgns'}, 'kr_muddy_loach': {2: 'pw'}, 'kr_eight_barbel_loach': {1: 'sd'}, 'kr_oil_shiner': {1: 'ds'},
 'kr_longbody_loach': {3: 'nse'}, 'kr_slender_gudgeon': {1: 'sd'}, 'kr_spotline_loach': {1: 'ds'}, 'kr_niwaella': {1: 'bd'},
}
for id, f in ch.items():
    m = re.search(re.escape(id) + r": \[('[^']*'), ('[^']*'), ('[^']*'), ('[^']*')\]", blk)
    assert m, id
    v = [m.group(i) for i in range(1, 5)]
    for k, nv in f.items(): v[k] = "'" + nv + "'"
    blk = blk[:m.start()] + id + ': [' + ', '.join(v) + ']' + blk[m.end():]
s = s[:a0] + blk + s[a1:]

keys = {
 'kr_squalidus': ['은빛 몸 가운데에 어두운 세로줄(검은 점 없음). 몸이 짧고 높으며 입수염 1쌍이 눈동자보다 짧음', 'Silvery, with a dark stripe along the middle (no black dots). Short, fairly deep body; one pair of barbels shorter than the pupil', '銀色の体の中央に暗い縦線（黒点なし）。体は短く高め、口ひげ1対は瞳より短い'],
 'kr_oil_shiner': ['몸 옆에 타원형~네모꼴 갈색 반점 9~12개(산란기 수컷은 넓은 세로줄). 눈 아래에 작은 가시', 'Nine to twelve oval or squarish brown blotches along the side (a broad stripe in breeding males). A small spine under the eye', '体側に楕円〜四角の褐色斑が9〜12個（繁殖期のオスは太い縦帯）。目の下に小さなとげ'],
 'kr_sand_loach': ['주둥이가 길고 뾰족함. 몸 옆에 큰 검은 반점 8~9개가 줄지어 있고 모래 속으로 파고듦', 'Long pointed snout. Eight or nine large dark blotches in a row on the side; dives into sand', '吻が長くとがる。体側に大きな黒斑が8〜9個並び、砂に潜る'],
 'kr_goby_rhinogobius': ['밀어와 비슷하나 머리 전체에 갈색 구름무늬, 아가미뚜껑 위 뒤쪽에 검은 점. 몸 옆에 어두운 반점 5~6개', 'Like the common freshwater goby, but with brown cloud-like marks all over the head and a black spot at the upper rear of the gill cover; five or six dark blotches on the side', 'ミロに似るが、頭全体に褐色の雲状斑、えらぶた上後方に黒点。体側に暗斑5〜6個'],
 'kr_goby': ['빨판 모양 배지느러미. 눈 앞에서 주둥이 쪽으로 붉은 갈색 V자 줄, 5~8cm', 'Pelvic fins form a sucker. A red-brown V of lines from the eyes over the snout; 5–8 cm', '吸盤状の腹びれ。目の前から吻にかけて赤褐色のV字の線、5〜8cm'],
 'kr_dark_goby': ['전체가 검은 편, 가슴지느러미 기부에 황백색 띠. 성숙한 수컷은 첫째 등지느러미가 길게 뻗음', 'Dark overall, with a yellowish-white band at the base of the pectoral fin. Mature males have a long first dorsal fin', '全体に黒っぽく、胸びれの付け根に黄白色の帯。成熟したオスは第一背びれが長く伸びる'],
 'kr_longbody_loach': ['참종개보다 크고(10~15cm) 가로무늬가 더 굵음. 첫 무늬가 특히 진함', 'Larger than the Korean spined loach (10–15 cm) with thicker bars; the first one is darkest', 'チャムジョンゲより大きく（10〜15cm）、横斑が太い。最初の斑が特に濃い'],
 'kr_kumgang_minnow': ['몸 옆에 주황색 세로띠 두 줄(산란기 수컷에서 뚜렷). 등지느러미 앞에 검은 점, 차가운 계곡 상류에 삶', 'Two orange stripes along the side (clearest in breeding males). Dark spot at the front of the dorsal fin; lives in cold headwaters', '体側に橙色の縦帯が2本（繁殖期のオスで明瞭）。背びれ前部に黒点、冷たい源流域にすむ'],
 'kr_sarcocheilichthys': ['등지느러미에만 굵은 검은 띠. 몸 옆에 불규칙한 검은 얼룩(어린 것은 넓은 암갈색 세로줄), 아가미 뒤가 주황색', 'A broad black band on the dorsal fin only. Irregular black blotches on the side (a broad dark-brown stripe when young), orange behind the gill', '背びれだけに太い黒い帯。体側に不規則な黒いまだら（幼魚は太い暗褐色の縦帯）、えらの後ろが橙色'],
 'kr_lanceolate_bitterling': None,
}
for id, t in keys.items():
    m = re.search(re.escape(id) + r": \['([^']*)', '([^']*)', '([^']*)', (\d)\]", s)
    assert m, id
    if t is None:   # only add the habitat, which separates it from the other bitterlings
        t = [m.group(1) + '. 물살이 있는 얕은 자갈 바닥에 삶', m.group(2) + '. Lives over shallow gravel with some current', m.group(3) + '。流れのある浅い砂利底にすむ']
    s = s[:m.start()] + id + ": ['" + "', '".join(x.replace("'", "\\'") for x in t) + "', " + m.group(4) + ']' + s[m.end():]

def rep(a, b):
    global s
    assert s.count(a) == 1, a[:60]
    s = s.replace(a, b)

# wild adult size where it differs clearly from the tank size used for planning
rep("      // how well a species fits the answers:",
    "      // size reached in the wild (NIBR descriptions) where it differs clearly from the aquarium size used for planning\n"
    "      const FIND_SIZE = { kr_bitterling: 5.5, kr_big_bitterling: 15, kr_opsariichthys: 25, kr_sand_loach: 15, kr_mud_minnow: 15, kr_korean_bullhead: 20 };\n"
    "      // how well a species fits the answers:")
rep("const z = sp.sizeCm || 10,", "const z = FIND_SIZE[id] || sp.sizeCm || 10,")
# how far the measured proportion is from the species' own: breaks ties between species that fit equally well
rep("let n = 0, m = 0, out = false; const why = [];", "let n = 0, m = 0, out = false, rd = 0; const why = [];")
rep("if (q.ratio) { const r0 = findRatioOf(id); add('ratio', !!r0 && Math.abs(Math.log(q.ratio / (r0 * 1.4))) < Math.log(1.3)); }",
    "if (q.ratio) { const r0 = findRatioOf(id); rd = r0 ? Math.abs(Math.log(q.ratio / (r0 * 1.4))) : 9; add('ratio', rd < Math.log(1.3)); }")
rep("return { n, m, out, why };", "return { n, m, out, why, rd };")
rep("ranked.sort((a, b) => (a.out - b.out) || (b.n - a.n) || (a.i - b.i));", "ranked.sort((a, b) => (a.out - b.out) || (b.n - a.n) || (Math.round(a.rd * 20) - Math.round(b.rd * 20)) || (a.i - b.i));   // equal fits: the closer body proportion first")
open(p, 'w', encoding='utf8').write(s)
print('ok')
