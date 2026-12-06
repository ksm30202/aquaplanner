# r168: native-fish setups (a third group in the recommended setups) + two native style templates (pond, sand riffle)
import re
P = '/home/user/aquaplanner/index.html'
s = open(P, encoding='utf-8').read()

NATIVE = r'''        // ---- native Korean fish: no heater, layouts after the water they come from
        {
          id: 'n_pond', group: 'native', icon: '🪷', color: '#4ade80', stars: 1,
          level: { ko: '입문', en: 'First tank', ja: '入門' },
          title: { ko: '송사리 둠벙 어항 — 생이새우·논우렁이', en: 'Ricefish pond tank — native shrimp & pond snails', ja: 'メダカのため池水槽 — ヌマエビ・タニシ' },
          desc: { ko: '논 옆 둠벙처럼 물살이 거의 없는 어항입니다. 송사리는 수면 가까이 무리 짓고, 생이새우와 논우렁이가 바닥과 이끼를 맡아요. 히터 없이 실내 온도로 기르고, 검정말·물수세미·개구리밥 같은 토종 수초만 썼어요.', en: 'Still water like a pond beside a rice paddy. Ricefish school near the surface while native shrimp and pond snails look after the floor and the algae. No heater, room temperature, and only native plants: hydrilla, water milfoil and duckweed.', ja: '田んぼのそばのため池のように、流れのほとんどない水槽。メダカは水面近くで群れ、ヌマエビとタニシが底とコケを担当します。ヒーターなしの室温で、クロモ・フサモ・ウキクサなど在来の水草だけを使いました。' },
          tips: { ko: ['송사리는 물살이 약해야 편해요 — 스펀지 여과기면 충분해요', '뚜껑을 덮어 주세요. 놀라면 뛰어오릅니다', '여름 한낮 수온이 28°C를 넘지 않게 그늘진 곳에 두세요'], en: ['Ricefish like gentle flow — a sponge filter is enough', 'Use a lid: they jump when startled', 'Keep it out of the sun so summer afternoons stay under 28°C'], ja: ['メダカは弱い流れを好みます。スポンジフィルターで十分', 'フタを。驚くと飛び出します', '夏の日中に28°Cを超えないよう、日陰に置きます'] },
          cfg: { tankPresetId: 'tank45', substrateId: 'river_sand', substrateDepthCm: 3, substrateSlopeCm: 0, substrateShape: 'flat', substrateShapeCm: 0, selectedFilterIds: ['sponge_twin'], heaterId: 'none', lightId: 'basic_led', lightBrightness: 70, co2Mode: 'none', co2Bps: 1.5, airPumpId: 'gex_eair1500sb', liquidFert: false },
          hard: [['dw_log', 'S', 0.3], ['st_river', 'S', 0.62], ['st_river', 'S', 0.14]],
          plants: [['pl_hydrilla', 'M', 0.04, 0.16], ['pl_myriophyllum', 'M', 0.82, 0.96], ['pl_hornwort', 'M', 0.7], ['pl_sagittaria', 'S', 0.44, 0.56], ['pl_duckweed', 'S', 0.2, 0.4], ['pl_trapa', 'S', 0.72]],
          fish: { kr_medaka: 8, sh_kr_shrimp: 8, sh_kr_mud_snail: 2 }
        },
        {
          id: 'n_bitterling', group: 'native', icon: '🐚', color: '#38bdf8', stars: 2,
          level: { ko: '초보', en: 'Beginner', ja: '初心者' },
          title: { ko: '각시붕어와 말조개 — 조개에 알 낳는 어항', en: 'Bitterlings with mussels — spawning inside a shell', ja: 'タナゴと二枚貝 — 貝に卵を産む水槽' },
          desc: { ko: '각시붕어는 살아 있는 조개 속에 알을 낳습니다. 말조개가 파고들 수 있게 고운 강모래를 넉넉히 깔고, 가운데는 비워 무리가 헤엄칠 자리를 두었어요. 바닥은 점줄종개와 다슬기가 맡아요.', en: 'Rosy bitterlings lay their eggs inside a living mussel. Fine river sand is laid deep enough for the mussels to dig in, and the middle is left open for the school. Spined loaches and native snails work the floor.', ja: 'カゼトゲタナゴの仲間は、生きた二枚貝の中に卵を産みます。貝が潜れるよう細かい川砂を厚めに敷き、中央は群れが泳げるように空けました。底はシマドジョウの仲間とカワニナが担当します。' },
          tips: { ko: ['말조개는 물속 먹이를 걸러 먹어요 — 너무 깨끗한 물에서는 굶으니 여과를 과하게 하지 마세요', '봄에 수컷의 혼인색이 붉게 올라오면 산란기예요', '조개가 입을 벌린 채 움직이지 않으면 바로 꺼내 주세요'], en: ['Mussels filter food from the water — they starve in water that is too clean, so do not over-filter', 'In spring the males flush red: spawning season', 'Remove a mussel at once if it gapes and stops moving'], ja: ['二枚貝は水中の餌をこし取って食べます。きれいすぎる水では飢えるので、ろ過は控えめに', '春にオスの婚姻色が赤く出たら産卵期', '貝が口を開けたまま動かなくなったら、すぐに取り出します'] },
          cfg: { tankPresetId: 'tank60', substrateId: 'river_sand', substrateDepthCm: 5, substrateSlopeCm: 0, substrateShape: 'valley', substrateShapeCm: 3, selectedFilterIds: ['hob_filter'], heaterId: 'none', lightId: 'basic_led', lightBrightness: 70, co2Mode: 'none', co2Bps: 1.5, airPumpId: 'gex_eair1500sb', liquidFert: false },
          hard: [['st_river', 'M', 0.2], ['st_river', 'S', 0.32], ['dw_branch', 'S', 0.84], ['st_river', 'S', 0.74]],
          plants: [['pl_vallisneria_spiralis', 'M', 0.03, 0.12], ['pl_hydrilla', 'M', 0.88, 0.97], ['pl_myriophyllum', 'M', 0.16], ['pl_sagittaria', 'S', 0.24, 0.3], ['pl_sagittaria', 'S', 0.68, 0.76]],
          fish: { kr_bitterling: 6, sh_kr_mussel: 2, kr_spotline_loach: 2, sh_kr_snail: 3 }
        },
        {
          id: 'n_stream', group: 'native', icon: '🏔️', color: '#fbbf24', stars: 3,
          level: { ko: '중수', en: 'Intermediate', ja: '中級' },
          title: { ko: '피라미·버들치 3자 계류 어항', en: 'Pale chubs & minnows in a 90cm stream tank', ja: 'オイカワ・アブラハヤの90cm渓流水槽' },
          desc: { ko: '맑은 냇물의 여울을 옮긴 어항입니다. 둥근 강돌과 통나무만 놓고 가운데를 넓게 비워, 피라미와 버들치가 물살을 거슬러 헤엄쳐요. 여름에도 22°C 아래로 지키도록 냉각기를 달고, 외부 여과기로 물을 넉넉히 돌려요.', en: 'A riffle from a clear brook. Only rounded river stones and a log, with the middle wide open, so pale chubs and minnows swim against the current. A chiller holds it under 22°C through summer and a canister filter keeps the water turning over.', ja: '澄んだ小川の瀬を写した水槽。丸い川石と丸太だけを置いて中央を広く空け、オイカワとアブラハヤが流れに逆らって泳ぎます。夏も22°C以下を保つようクーラーを付け、外部式フィルターでしっかり水を回します。' },
          tips: { ko: ['피라미는 잘 뛰어올라요 — 틈 없는 뚜껑이 꼭 필요해요', '수컷 피라미는 초여름에 혼인색과 추성이 올라와요', '참종개는 모래에 파고드니 바닥 일부는 고운 모래로 남겨 두세요'], en: ['Pale chubs jump well — a tight lid is a must', 'Male pale chubs colour up and grow tubercles in early summer', 'Spined loaches dig in, so leave part of the floor as fine sand'], ja: ['オイカワはよく跳ねます。すき間のないフタが必須', 'オスのオイカワは初夏に婚姻色と追星が出ます', 'シマドジョウの仲間は砂に潜るので、底の一部は細かい砂のままに'] },
          cfg: { tankPresetId: 'tank90', substrateId: 'river_sand', substrateDepthCm: 4, substrateSlopeCm: 0, substrateShape: 'right', substrateShapeCm: 4, selectedFilterIds: ['eheim_2217'], heaterId: 'chiller_18', lightId: 'basic_led', lightBrightness: 80, co2Mode: 'none', co2Bps: 1.5, airPumpId: 'gex_eair1500sb', liquidFert: false },
          hard: [['st_river', 'L', 0.7], ['st_river', 'M', 0.84], ['st_river', 'M', 0.56], ['dw_log', 'M', 0.22], ['st_river', 'S', 0.1], ['st_river', 'S', 0.4]],
          plants: [['pl_hydrilla', 'M', 0.92, 0.98], ['pl_myriophyllum', 'M', 0.03, 0.07], ['pl_vallisneria_spiralis', 'M', 0.78], ['pl_sagittaria', 'S', 0.3, 0.36]],
          fish: { kr_pale_chub: 6, kr_dace: 6, kr_spined_loach: 2, sh_kr_snail: 4 }
        },
        {
          id: 'n_mandarin', group: 'native', icon: '🪨', color: '#f472b6', stars: 4,
          level: { ko: '고수', en: 'Advanced', ja: '上級' },
          title: { ko: '꺽지 한 마리 — 돌 틈 은신처 어항', en: 'One Korean perch — a tank of stone hideouts', ja: 'コウライオヤニラミ1匹 — 石の隠れ家水槽' },
          desc: { ko: '꺽지는 돌 틈에 자리를 잡고 지나가는 먹이를 덮치는 육식어입니다. 제 영역을 지키느라 다른 물고기를 공격하므로 한 마리만 기릅니다. 판석과 강돌을 쌓아 굴을 만들고, 살아 있는 먹이에서 냉동 먹이로 천천히 바꿔 가요.', en: 'The Korean perch settles in a gap between stones and ambushes passing prey. It defends its territory and attacks other fish, so it is kept alone. Slate and river stones are stacked into caves, and it is weaned slowly from live to frozen food.', ja: 'コウライオヤニラミは石のすき間に陣取り、通りかかる獲物を襲う肉食魚です。縄張りを守ってほかの魚を攻撃するので、1匹だけで飼います。板石と川石を積んで穴をつくり、生き餌から冷凍餌へゆっくり切り替えます。' },
          tips: { ko: ['입에 들어가는 물고기와 새우는 모두 먹이가 돼요 — 합사하지 않아요', '처음에는 살아 있는 먹이만 먹어요. 냉동 장구벌레를 핀셋으로 흔들어 길들여요', '여름 수온이 26°C를 넘지 않게 해 주세요'], en: ['Any fish or shrimp that fits in its mouth is food — no tankmates', 'At first it takes only live food; train it with frozen bloodworms wiggled on tweezers', 'Keep summer temperatures under 26°C'], ja: ['口に入る魚やエビはすべて餌になります。混泳はしません', '最初は生き餌しか食べません。ピンセットで冷凍アカムシを揺らして慣らします', '夏の水温が26°Cを超えないようにします'] },
          cfg: { tankPresetId: 'tank60w', substrateId: 'river_sand', substrateDepthCm: 3, substrateSlopeCm: 0, substrateShape: 'left', substrateShapeCm: 4, selectedFilterIds: ['eheim_2213'], heaterId: 'none', lightId: 'basic_led', lightBrightness: 60, co2Mode: 'none', co2Bps: 1.5, airPumpId: 'gex_eair1500sb', liquidFert: false },
          hard: [['st_slate', 'L', 0.3], ['st_river', 'L', 0.16], ['st_river', 'M', 0.46], ['dw_log', 'M', 0.74], ['st_river', 'S', 0.9]],
          plants: [['pl_vallisneria_spiralis', 'M', 0.03, 0.08], ['pl_hydrilla', 'M', 0.9, 0.97], ['pl_javafern', 'M', 0.74]],
          fish: { kr_mandarin: 1 }
        },
'''
a = "        {\n          id: 't_starter', group: 'turtle',"
assert s.count(a) == 1; s = s.replace(a, NATIVE + a)

# the group buttons: three in a row, the native group between fish and turtles
a = '''            <button type="button" class="btn btn-sm ${presetGroup === 'turtle' ? 'btn-teal active' : ''}" data-preset-group="turtle">'''
assert s.count(a) == 1
s = s.replace(a, '''            <button type="button" class="btn btn-sm ${presetGroup === 'native' ? 'btn-teal active' : ''}" data-preset-group="native">🏞️ ${L('토종어항', 'Native fish', '在来魚水槽')}</button>
''' + a)
a = ".ps-groups { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-bottom: 10px; }"
assert s.count(a) == 1; s = s.replace(a, ".ps-groups { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; margin-bottom: 10px; }\n    .ps-groups .btn { padding-left: 4px; padding-right: 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }")
# a note for the native group, like the legal note for turtles
a = "          ${presetGroup === 'turtle' ? `<div class=\"ps-legal\">"
assert s.count(a) == 1
s = s.replace(a, "          ${presetGroup === 'native' ? `<div class=\"ps-legal\">⚠️ ${L('멸종위기 야생생물과 포획 금지 기간·구역의 물고기는 잡거나 기를 수 없어요. 기르던 물고기는 하천에 풀어 주지 마세요.', 'Protected species, and fish from closed seasons or protected waters, may not be caught or kept. Never release kept fish into a river.', '絶滅危惧種や、禁漁期・保護区域の魚は捕ったり飼ったりできません。飼っていた魚を川に放さないでください。')} <a href=\"${state.lang === 'ko' ? '' : '../'}article-native.html\" target=\"_blank\" rel=\"noopener\">${L('토종 민물고기 가이드', 'Native fish guide', '在来魚ガイド')} →</a></div>` : ''}\n" + a)

# two more native style templates
a = "          plants: [['pl_hydrilla', 'M', 0.9, 0.98], ['pl_myriophyllum', 'M', 0.02, 0.08], ['pl_vallisneria_spiralis', 'M', 0.74, 0.78], ['pl_sagittaria', 'S', 0.3, 0.4]] }\n      ];"
assert s.count(a) == 1
s = s.replace(a, a[:-9] + ''',
        { id: 'pond', icon: '🪷', name: () => L('둠벙 (토종 연못)', 'Pond (native still water)', 'ため池（在来の止水）'),
          desc: () => L('물살 없는 둠벙처럼 토종 수초가 양옆에 우거지고 수면에 개구리밥이 뜬 구성. 송사리·붕어·미꾸리·버들붕어처럼 고인 물에 사는 토종어에 맞아요.', 'Like a still pond: native plants thick on both sides and duckweed on the surface. For native fish of standing water such as ricefish, crucian carp, loaches and paradise fish.', '流れのないため池のように、在来の水草が両側に茂り、水面にウキクサが浮かぶ構成。メダカ、フナ、ドジョウ、チョウセンブナなど止水にすむ在来魚に合います。'),
          shape: ['flat', 4],
          hard: [['dw_log', 'M', 0.34], ['st_river', 'S', 0.56], ['st_river', 'S', 0.16]],
          plants: [['pl_hydrilla', 'M', 0.03, 0.18], ['pl_myriophyllum', 'M', 0.8, 0.97], ['pl_hornwort', 'M', 0.7, 0.74], ['pl_vallisneria_spiralis', 'M', 0.22, 0.24], ['pl_sagittaria', 'S', 0.44, 0.62], ['pl_duckweed', 'S', 0.14, 0.4], ['pl_trapa', 'S', 0.7, 0.8]] },
        { id: 'riffle', icon: '🌊', name: () => L('모래 여울 (토종 바닥고기)', 'Sand riffle (native bottom fish)', '砂の瀬（在来の底生魚）'),
          desc: () => L('고운 모래 바닥을 넓게 비우고 판석과 강돌 몇 개만 놓은 여울. 모래무지·참종개·돌마자처럼 모래를 뒤지거나 파고드는 토종 바닥고기에 맞아요.', 'A riffle with a wide, open floor of fine sand and only a few slates and river stones. For native bottom fish that sift or dig into sand, such as sand gudgeons and spined loaches.', '細かい砂の底を広く空け、板石と川石を少しだけ置いた瀬。カマツカやシマドジョウの仲間のように、砂をあさったり潜ったりする在来の底生魚に合います。'),
          shape: ['left', 3],
          hard: [['st_slate', 'M', 0.2], ['st_river', 'M', 0.1], ['st_river', 'S', 0.34], ['st_river', 'S', 0.86]],
          plants: [['pl_vallisneria_spiralis', 'M', 0.03, 0.07], ['pl_hydrilla', 'M', 0.93, 0.97]] }
      ];''')
open(P, 'w', encoding='utf-8').write(s); print('ok')
