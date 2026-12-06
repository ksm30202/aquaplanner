# r171: biotope setups (a fourth group of the recommended setups) + two more materials (stacked rock pile, bamboo culms)
P = '/home/user/aquaplanner/index.html'
s = open(P, encoding='utf-8').read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:70])
    s = s.replace(a, b)

# ---- materials
a = "        { id: 'tt_float_dock', cat: 'turtle',"
rep(a, r'''        { id: 'bio_rock_pile', cat: 'bio', name: { ko: '쌓은 돌무더기 (틈새 동굴)', en: 'Stacked Rock Pile (with crevices)', ja: '積み石（すき間の洞窟）' }, volL: 3.0, phDelta: 0.1, w: 0.24, h: 0.18, desc: { ko: '둥근 돌을 쌓아 만든 틈새 · 말라위·탕가니카 시클리드의 영역과 은신처', en: 'Rounded rocks stacked with gaps · territory and cover for Malawi and Tanganyika cichlids', ja: '丸石を積んだすき間・マラウイやタンガニイカのシクリッドの縄張りと隠れ家' } },
        { id: 'bio_bamboo', cat: 'bio', name: { ko: '대나무 줄기', en: 'Bamboo Culms', ja: '竹の茎' }, volL: 0.5, phDelta: 0.0, w: 0.1, h: 0.4, desc: { ko: '물에 잠긴 대나무 숲 · 동남아 늪·강가 비오톱의 세로선', en: 'A flooded bamboo stand · the upright lines of a Southeast Asian swamp or riverbank', ja: '水に沈んだ竹林・東南アジアの湿地や川岸の縦のライン' } },
''' + a)
rep("bio_coconut: [10, 6.5, 9], bio_reed: [8, 28, 5],", "bio_coconut: [10, 6.5, 9], bio_reed: [8, 28, 5], bio_rock_pile: [22, 15, 14], bio_bamboo: [9, 32, 6],")
rep("const CAVE_IDS = new Set(['bio_coconut',", "const CAVE_IDS = new Set(['bio_coconut', 'bio_rock_pile',")
a = "        } else if (id === 'bio_reed') {"
rep(a, r'''        } else if (id === 'bio_rock_pile') {   // rounded boulders stacked three high, dark gaps between the lower ones
          ctx.fillStyle = '#0b0f14'; ctx.beginPath(); ctx.ellipse(0, base - h * 0.2, w * 0.36, h * 0.22, 0, 0, Math.PI * 2); ctx.fill();
          [[-0.3, 0.2, 0.19, 0.2, 0], [0.31, 0.19, 0.18, 0.19, 1], [0.02, 0.15, 0.13, 0.15, 4], [-0.14, 0.5, 0.2, 0.18, 2], [0.17, 0.52, 0.19, 0.17, 3], [0.0, 0.8, 0.17, 0.15, 5], [-0.42, 0.1, 0.07, 0.09, 6], [0.44, 0.08, 0.05, 0.07, 2]].forEach(([x, up, rx, ry, k]) => pebble(x * w, base - up * h, rx * w, ry * h, GREY[k % GREY.length]));
        } else if (id === 'bio_bamboo') {
          [[-0.3, 0.9, -0.04, '#8a9a4a'], [-0.02, 1, 0.02, '#a3a055'], [0.26, 0.82, 0.06, '#7d8f45'], [0.4, 0.55, -0.03, '#b4a862']].forEach(([x, hh, lean, c]) => {
            const x0 = x * w, L2 = hh * h * 0.95, t = Math.max(1.5, w * 0.12), x1 = x0 + Math.sin(lean) * L2, y1 = base - Math.cos(lean) * L2;
            ctx.lineCap = 'butt'; ctx.strokeStyle = shade(c, -0.55); ctx.lineWidth = t + Math.max(0.8, Math.min(2, w * 0.012)); ctx.beginPath(); ctx.moveTo(x0, base); ctx.lineTo(x1, y1); ctx.stroke();
            const g = ctx.createLinearGradient(x0 - t / 2, 0, x0 + t / 2, 0); g.addColorStop(0, shade(c, -0.2)); g.addColorStop(0.35, shade(c, 0.35)); g.addColorStop(1, shade(c, -0.35)); ctx.strokeStyle = g; ctx.lineWidth = t; ctx.beginPath(); ctx.moveTo(x0, base); ctx.lineTo(x1, y1); ctx.stroke();
            const n = Math.max(2, Math.round(hh * 6));
            for (let k = 1; k < n; k++) { const q = k / n, nx2 = x0 + (x1 - x0) * q, ny2 = base + (y1 - base) * q; ctx.strokeStyle = shade(c, -0.6, 0.85); ctx.lineWidth = Math.max(0.6, t * 0.12); ctx.beginPath(); ctx.moveTo(nx2 - t * 0.56, ny2); ctx.lineTo(nx2 + t * 0.56, ny2); ctx.stroke();
              ctx.strokeStyle = shade(c, 0.45, 0.6); ctx.lineWidth = Math.max(0.4, t * 0.07); ctx.beginPath(); ctx.moveTo(nx2 - t * 0.5, ny2 + t * 0.14); ctx.lineTo(nx2 + t * 0.5, ny2 + t * 0.14); ctx.stroke(); } });
''' + a)

# ---- group button
a = '''            <button type="button" class="btn btn-sm ${presetGroup === 'turtle' ? 'btn-teal active' : ''}" data-preset-group="turtle">'''
rep(a, '''            <button type="button" class="btn btn-sm ${presetGroup === 'biotope' ? 'btn-teal active' : ''}" data-preset-group="biotope">🌍 ${L('비오톱', 'Biotope', 'ビオトープ')}</button>
''' + a)
rep(".ps-groups { display: grid; grid-template-columns: repeat(3, 1fr);", ".ps-groups { display: grid; grid-template-columns: repeat(4, 1fr);")
a = "          ${presetGroup === 'turtle' ? `<div class=\"ps-legal\">"
rep(a, "          ${presetGroup === 'biotope' ? `<div class=\"ps-legal\">🌍 ${L('한 지역의 자연 서식지를 본뜬 세팅이에요. 그 지역의 물고기·수초·바닥 재료만 골라 물색과 물살까지 맞췄어요.', 'Each setup copies one natural habitat: only fish, plants and floor materials from that region, with matching water colour and current.', '一つの地域の自然の生息地を再現したセットです。その地域の魚・水草・底の素材だけを選び、水の色や流れも合わせました。')}</div>` : ''}\n" + a)

# ---- the setups
presets = r'''        // ---- biotope: one natural habitat each
        {
          id: 'b_amazon', group: 'biotope', icon: '🌴', color: '#f59e0b', stars: 3,
          level: { ko: '남미', en: 'South America', ja: '南米' },
          title: { ko: '아마존 블랙워터 지류', en: 'Amazon blackwater creek', ja: 'アマゾンのブラックウォーター支流' },
          desc: { ko: '숲에서 떨어진 낙엽과 가지가 바닥에 쌓이고, 타닌으로 물이 홍차색인 네그루강 지류예요. 카디널 테트라 떼가 뿌리 사이를 지나고, 바닥에는 코리도라스와 아피스토가 낙엽을 뒤져요.', en: 'A Rio Negro side creek: fallen leaves and branches cover the floor and tannins turn the water tea-brown. Cardinal tetras shoal between the roots while corydoras and an apisto pair pick through the litter.', ja: '森から落ちた葉や枝が底に積もり、タンニンで水が紅茶色のネグロ川支流です。カージナルテトラの群れが根の間を通り、底ではコリドラスとアピストが落ち葉を探ります。' },
          tips: { ko: ['낙엽은 몇 주마다 삭으니 조금씩 새로 넣어요', '조명은 약하게 — 원래 숲 그늘의 물이에요', '환수는 조금씩 자주, pH가 급히 변하지 않게'], en: ['Leaves break down in a few weeks — top them up little by little', 'Keep the light dim: this is water under forest shade', 'Small, frequent water changes so the pH never jumps'], ja: ['落ち葉は数週間で崩れるので少しずつ足す', '照明は弱く — 森の木陰の水です', '換水は少量をこまめに、pHを急変させない'] },
          cfg: { tankPresetId: 'tank60w', substrateId: 'river_sand', substrateDepthCm: 3, substrateSlopeCm: 0, substrateShape: 'left', substrateShapeCm: 3, selectedFilterIds: ['eheim_2213'], heaterId: 'heater_27', lightId: 'basic_led', lightBrightness: 40, co2Mode: 'none', co2Bps: 1.5, airPumpId: 'none', liquidFert: false },
          hard: [['dw_root', 'L', 0.36], ['dw_mangrove', 'M', 0.76], ['bio_leaf_litter', 'L', 0.3], ['bio_leaf_litter', 'M', 0.62], ['bio_catappa', 'M', 0.48], ['bio_seed_pods', 'M', 0.88], ['bio_twigs', 'M', 0.14]],
          plants: [['pl_frogbit', 'S', 0.28], ['pl_salvinia', 'S', 0.7], ['pl_sword', 'M', 0.94]],
          fish: { tr_cardinal: 12, tr_cory_sterbai: 6, tr_apisto_agassizii: 2 }
        },
        {
          id: 'b_peat', group: 'biotope', icon: '🍂', color: '#f59e0b', stars: 2,
          level: { ko: '동남아', en: 'Southeast Asia', ja: '東南アジア' },
          title: { ko: '보르네오 이탄 습지', en: 'Borneo peat swamp', ja: 'ボルネオの泥炭湿地' },
          desc: { ko: '나무뿌리와 낙엽이 쌓인 얕고 잔잔한 숲속 물웅덩이예요. 손톱만 한 칠리 라스보라와 스파클링 구라미, 낙엽 밑을 파고드는 쿨리 로치가 함께 살아요. 크립토코리네가 그늘에서 자라요.', en: 'A shallow, still forest pool lined with roots and leaf litter. Tiny chili rasboras and sparkling gouramis share it with kuhli loaches that burrow under the leaves; cryptocorynes grow in the shade.', ja: '木の根と落ち葉が積もる浅く静かな森の水たまりです。小さなチリラスボラとピグミーグラミー、落ち葉の下に潜るクーリーローチが一緒に暮らし、クリプトコリネが木陰で育ちます。' },
          tips: { ko: ['물살은 거의 없게 — 스펀지 여과기가 알맞아요', '쿨리 로치는 틈으로 빠져나가니 뚜껑을 꼭', '작은 물고기라 먹이는 잘게 부숴서'], en: ['Hardly any current — a sponge filter suits it', 'Kuhli loaches escape through gaps: keep a tight lid', 'Crush the food small for these tiny fish'], ja: ['水流はほぼ無しに — スポンジフィルター向き', 'クーリーローチはすき間から逃げるので蓋を', '小さな魚なので餌は細かく砕いて'] },
          cfg: { tankPresetId: 'tank45', substrateId: 'river_sand', substrateDepthCm: 3, substrateSlopeCm: 0, substrateShape: 'right', substrateShapeCm: 2, selectedFilterIds: ['sponge_twin'], heaterId: 'heater_25', lightId: 'basic_led', lightBrightness: 40, co2Mode: 'none', co2Bps: 1.5, airPumpId: 'gex_eair1500sb', liquidFert: false },
          hard: [['dw_branch', 'M', 0.66], ['bio_bamboo', 'M', 0.92], ['bio_leaf_litter', 'M', 0.3], ['bio_leaf_litter', 'S', 0.56], ['bio_twigs', 'S', 0.44], ['bio_alder_cones', 'S', 0.16], ['bio_catappa', 'S', 0.78]],
          plants: [['pl_crypto', 'M', 0.12], ['pl_crypto_green', 'S', 0.24], ['pl_javafern', 'M', 0.7], ['pl_salvinia', 'S', 0.4]],
          fish: { tr_chili_rasbora: 10, tr_sparkling_gourami: 4, tr_kuhli: 4 }
        },
        {
          id: 'b_wafrica', group: 'biotope', icon: '🥥', color: '#f59e0b', stars: 3,
          level: { ko: '서아프리카', en: 'West Africa', ja: '西アフリカ' },
          title: { ko: '서아프리카 숲속 강', en: 'West African forest river', ja: '西アフリカの森の川' },
          desc: { ko: '나이지리아·콩고의 느린 숲속 강이에요. 돌과 뿌리에 아누비아스·볼비티스가 붙어 자라고, 크리벤시스 한 쌍이 동굴을 지키며, 콩고 테트라 떼가 넓은 물을 헤엄쳐요.', en: 'A slow forest river of Nigeria and the Congo basin. Anubias and bolbitis cling to stones and roots, a kribensis pair guards its cave and Congo tetras cruise the open water.', ja: 'ナイジェリアやコンゴのゆるやかな森の川です。石や根にアヌビアスやボルビティスが着生し、クリベンシスのペアが洞窟を守り、コンゴテトラの群れが広い水を泳ぎます。' },
          tips: { ko: ['크리벤시스는 동굴에 알을 낳아요 — 코코넛 껍질을 그대로 두세요', '번식기에는 바닥 근처 물고기를 쫓으니 수조를 넓게', '콩고 테트라는 넓은 유영 공간과 뚜껑이 필요해요'], en: ['Kribensis spawn in caves — leave the coconut shells in place', 'They chase bottom fish while breeding: give them room', 'Congo tetras need open swimming space and a lid'], ja: ['クリベンシスは洞窟に産卵 — ココナッツシェルターはそのままに', '繁殖期は底の魚を追うので広い水槽で', 'コンゴテトラには広い遊泳スペースと蓋が必要'] },
          cfg: { tankPresetId: 'tank90', substrateId: 'river_sand', substrateDepthCm: 4, substrateSlopeCm: 0, substrateShape: 'left', substrateShapeCm: 3, selectedFilterIds: ['eheim_2217'], heaterId: 'heater_25', lightId: 'basic_led', lightBrightness: 55, co2Mode: 'none', co2Bps: 1.5, airPumpId: 'none', liquidFert: false },
          hard: [['dw_root', 'L', 0.32], ['bio_cobble', 'L', 0.72], ['bio_cobble', 'M', 0.86], ['bio_coconut', 'M', 0.56], ['bio_coconut', 'S', 0.12], ['bio_pebbles', 'M', 0.46], ['bio_leaf_litter', 'S', 0.22]],
          plants: [['pl_anubias_barteri', 'M', 0.3], ['pl_anubias', 'M', 0.74], ['pl_bolbitis', 'M', 0.4], ['pl_tiger_lotus', 'M', 0.62], ['pl_vallisneria', 'M', 0.94, 0.98]],
          fish: { tr_kribensis: 2, tr_congo_tetra: 8 }
        },
        {
          id: 'b_malawi', group: 'biotope', icon: '🪨', color: '#f59e0b', stars: 3,
          level: { ko: '동아프리카', en: 'East Africa', ja: '東アフリカ' },
          title: { ko: '말라위 호수 암석 지대', en: 'Lake Malawi rocky shore', ja: 'マラウイ湖の岩場' },
          desc: { ko: '수초가 거의 없고 돌무더기와 모래뿐인, 물이 단단하고 알칼리성인 호숫가예요. 일렉트릭 옐로우가 돌 틈마다 자기 영역을 잡아요. 산호사로 pH를 높게 유지해요.', en: 'A lake shore of rock piles and sand with almost no plants, and hard, alkaline water. Electric yellows each claim a crevice. Coral sand keeps the pH high.', ja: '水草がほとんどなく、積み石と砂だけの、硬くアルカリ性の湖岸です。ラビドクロミス・イエローが岩のすき間ごとに縄張りを作ります。サンゴ砂でpHを高く保ちます。' },
          tips: { ko: ['돌은 유리에 직접 쌓지 말고 바닥에 단단히 — 시클리드가 모래를 파요', '틈새를 넉넉히 만들면 다툼이 줄어요', '수컷 1마리에 암컷 여러 마리가 안정적이에요'], en: ['Seat the rocks firmly on the floor, not on loose sand — cichlids dig', 'Plenty of crevices means fewer fights', 'One male with several females keeps the peace'], ja: ['石は砂の上でなく底にしっかり — シクリッドは砂を掘ります', 'すき間を多く作ると争いが減ります', 'オス1匹にメス複数が安定します'] },
          cfg: { tankPresetId: 'tank90', substrateId: 'coral_sand', substrateDepthCm: 3, substrateSlopeCm: 0, substrateShape: 'flat', substrateShapeCm: 0, selectedFilterIds: ['eheim_2217'], heaterId: 'heater_25', lightId: 'basic_led', lightBrightness: 70, co2Mode: 'none', co2Bps: 1.5, airPumpId: 'gex_eair2000sb', liquidFert: false },
          hard: [['bio_rock_pile', 'L', 0.3], ['bio_rock_pile', 'M', 0.74], ['bio_cobble', 'L', 0.54], ['bio_cobble', 'M', 0.92], ['bio_pebbles', 'M', 0.1]],
          plants: [['pl_vallisneria', 'M', 0.95, 0.98]],
          fish: { tr_electric_yellow: 6 }
        },
        {
          id: 'b_rapids', group: 'biotope', icon: '🌊', color: '#f59e0b', stars: 2,
          level: { ko: '동아시아', en: 'East Asia', ja: '東アジア' },
          title: { ko: '아시아 산골 급류', en: 'Asian hillstream rapids', ja: 'アジアの渓流' },
          desc: { ko: '차고 맑은 물이 둥근 돌 위를 빠르게 흐르는 산골 개울이에요. 힐스트림 로치가 돌에 붙어 이끼를 긁고, 화이트클라우드와 제브라 다니오가 물살을 거슬러 헤엄쳐요. 히터 없이 실내 온도로 길러요.', en: 'A mountain brook: cool, clear water racing over rounded stones. Hillstream loaches cling to the rocks and graze, while white clouds and zebra danios swim into the current. No heater — room temperature.', ja: '冷たく澄んだ水が丸い石の上を速く流れる山の小川です。ホンコンプレコが石に張り付いて苔を食べ、アカヒレとゼブラダニオが流れに向かって泳ぎます。ヒーターなし、室温で飼います。' },
          tips: { ko: ['수류 모터로 한쪽에서 반대쪽으로 흐름을 만들어요', '여름에 26°C를 넘으면 냉각팬을 달아요', '돌에 이끼가 끼게 두면 힐스트림 로치의 먹이가 돼요'], en: ['A wavemaker sets a current from one end to the other', 'Add a cooling fan if summer water passes 26°C', 'Let algae grow on the stones — it feeds the hillstream loaches'], ja: ['水流ポンプで片側から反対側への流れを作る', '夏に26°Cを超えるなら冷却ファンを', '石の苔はホンコンプレコの餌になります'] },
          cfg: { tankPresetId: 'tank60', substrateId: 'river_sand', substrateDepthCm: 3, substrateSlopeCm: 0, substrateShape: 'right', substrateShapeCm: 3, selectedFilterIds: ['eheim_2213'], heaterId: 'none', lightId: 'basic_led', lightBrightness: 80, co2Mode: 'none', co2Bps: 1.5, airPumpId: 'gex_eair1500sb', liquidFert: false, wavePumpId: 'koralia_nano_240' },
          hard: [['bio_cobble', 'L', 0.7], ['bio_cobble', 'M', 0.34], ['st_river', 'M', 0.86], ['bio_gravel_pile', 'M', 0.5], ['bio_pebbles', 'M', 0.16], ['bio_pebbles', 'S', 0.6]],
          plants: [['pl_vallisneria_spiralis', 'M', 0.93, 0.98], ['pl_javafern', 'S', 0.74], ['pl_moss', 'S', 0.36]],
          fish: { tr_hillstream: 4, tr_white_cloud: 8, tr_zebra_danio: 6 }
        },
'''
i = s.index("          id: 't_starter', group: 'turtle'")
i = s.rindex("        {\n", 0, i)
s = s[:i] + presets + s[i:]
open(P, 'w', encoding='utf-8').write(s); print('ok')
