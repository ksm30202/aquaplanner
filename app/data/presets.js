// app/data/presets.js — Sujoda static data module (Browser + Node UMD)
(function (root) {
  'use strict';
  const SJ = root.__SJ = root.__SJ || {};

  // =========================================================================
  // 10-G. RECOMMENDED SETUPS by experience level (one tap → full tank)
  // =========================================================================
  const SETUP_PRESETS = [
    // ---- 1 입문: survives cycling hiccups and beginner mistakes, eats ordinary food
    {
      id: 'starter', icon: '🌱', color: '#4ade80', stars: 1,
      level: { ko: '입문', en: 'First tank', ja: '入門' },
      title: { ko: '히터 없는 튼튼 어항 — 화이트 클라우드·메다카', en: 'No-heater hardy tank — white clouds & medaka', ja: 'ヒーターなしの丈夫な水槽 — アカヒレ・メダカ' },
      desc: { ko: '수온·수질 적응력이 뛰어나 물잡이 직후에도 잘 버티는 두 종으로, 실내 온도(20~24°C)에서 히터 없이 기릅니다. 스펀지 여과기와 CO₂ 없이 자라는 수초만 썼어요.', en: 'Two species that shrug off temperature and water swings, even just after cycling, kept at room temperature (20–24°C) without a heater; sponge filter and plants that need no CO₂.', ja: '水温・水質の変化に強く立ち上げ直後でも丈夫な2種を、ヒーターなしの室温（20〜24°C）で。スポンジフィルターとCO₂不要の水草だけ。' },
      tips: { ko: ['메다카·화이트 클라우드도 놀라면 뛰어오르니 뚜껑을 덮어 주세요', '화이트 클라우드는 5마리 이상 모이면 발색이 살아나요', '주 1회 1/4 환수, 먹이는 2분 안에 먹을 만큼', '유리 이끼는 네라이트 달팽이가 먹어 줘요 (민물에서는 늘어나지 않아요)'], en: ['Medaka and white clouds can jump when startled — use a lid', 'White clouds colour up in groups of 5+', 'Change 1/4 of the water weekly; feed what is eaten in 2 min', 'A nerite snail keeps the glass clean (it does not multiply in fresh water)'], ja: ['メダカやアカヒレも驚くと飛び出すのでフタを', 'アカヒレは5匹以上の群れで発色が良くなる', '週1回1/4換水、餌は2分で食べきる量', 'ガラスのコケはカノコガイが食べます（淡水では増えません）'] },
      cfg: { tankPresetId: 'tank45', substrateId: 'black_sand', substrateDepthCm: 3, substrateSlopeCm: 0, substrateShape: 'right', substrateShapeCm: 3, selectedFilterIds: ['sponge_twin'], heaterId: 'none', lightId: 'basic_led', lightBrightness: 55, co2Mode: 'none', co2Bps: 1.5, airPumpId: 'none', liquidFert: false },
      hard: [['st_river', 'M', 0.62, null, 0.47], ['st_river', 'S', 0.74, null, 0.63], ['dc_moss_ball', 'M', 0.34, null, 0.7], ['dc_moss_ball', 'S', 0.44, null, 0.78]],
      plants: [['pl_hornwort', 'M', 0.06], ['pl_javafern', 'M', 0.6], ['pl_anubias', 'M', 0.75], ['pl_vallisneria', 'M', 0.86, 0.95], ['pl_frogbit', 'S', 0.3], ['pl_egeria', 'M', 0.4, 0.5, 0.14], ['pl_crypto', 'M', 0.22, null, 0.5], ['pl_dwarf_sag', 'S', 0.14, 0.28, 0.84], ['pl_crypto_parva', 'S', 0.5, 0.62, 0.88]],
      fish: { wn_jp_medaka_youkihi: 6, tr_white_cloud: 8, sh_nerite: 1 }
    },
    {
      id: 'starter_live', icon: '🐣', color: '#4ade80', stars: 1,
      level: { ko: '입문', en: 'First tank', ja: '入門' },
      title: { ko: '구피·플래티·몰리 새끼 낳는 어항', en: 'Guppies, platies & mollies — a breeding first tank', ja: 'グッピー・プラティ・モーリーの繁殖水槽' },
      desc: { ko: '번식이 쉽고 온순한 난태생어 어항입니다. 플래티·몰리는 이끼와 찌꺼기도 조금씩 먹고, 촘촘한 수초가 갓 태어난 새끼의 은신처가 돼요. 산성 물을 싫어해, 물을 산성으로 만드는 소일 대신 강모래를 깔았어요.', en: 'Gentle, easy-breeding livebearers. Platies and mollies graze some algae and leftovers, and dense plants hide the newborns. They dislike acidic water, so the floor is river sand rather than a soil that lowers pH.', ja: '繁殖が簡単でおとなしい卵胎生魚の水槽。プラティ・モーリーはコケや残り餌も少し食べ、茂った水草が稚魚の隠れ家に。酸性の水が苦手なので、pHを下げるソイルではなく川砂を使用。' },
      tips: { ko: ['금방 늘어나니 암수를 나누거나 수컷 1 : 암컷 2~3로', '모스·혼와트·부상초를 넉넉히 두면 새끼가 많이 살아남아요', '스펀지 여과기는 새끼가 빨려 들어가지 않아요'], en: ['They multiply fast — separate the sexes or keep 1 male to 2–3 females', 'Plenty of moss, hornwort and floaters means more fry survive', 'A sponge filter won\'t suck in the fry'], ja: ['すぐ増えるので雌雄を分けるか オス1：メス2〜3に', 'モス・マツモ・浮草を多めにすると稚魚が生き残る', 'スポンジフィルターは稚魚を吸い込まない'] },
      cfg: { tankPresetId: 'tank60', substrateId: 'river_sand', substrateDepthCm: 3, substrateSlopeCm: 0, substrateShape: 'left', substrateShapeCm: 3, selectedFilterIds: ['sponge_large'], heaterId: 'heater_25', lightId: 'basic_led', lightBrightness: 70, co2Mode: 'none', co2Bps: 1.5, airPumpId: 'none', liquidFert: false },
      hard: [['dw_branch', 'M', 0.382, null, 0.47], ['st_river', 'S', 0.3, null, 0.63]],
      plants: [['pl_moss', 'S', 0.4], ['pl_anubias', 'M', 0.3], ['pl_hornwort', 'M', 0.04, 0.14], ['pl_water_sprite', 'M', 0.86, 0.95], ['pl_egeria', 'M', 0.5, 0.62, 0.12], ['pl_crypto', 'M', 0.62, null, 0.48], ['pl_dwarf_sag', 'S', 0.5, 0.64, 0.8], ['pl_marsilea', 'S', 0.1, 0.22, 0.84], ['pl_frogbit', 'S', 0.66], ['pl_salvinia', 'S', 0.78]],
      fish: { tr_guppy_fancy: 6, tr_platy: 4, tr_black_molly: 3 }
    },
    // ---- 2 초보: keep 24–26°C and a weekly partial water change
    {
      id: 'beginner', icon: '🌿', color: '#38bdf8', stars: 2,
      level: { ko: '초보', en: 'Beginner', ja: '初心者' },
      title: { ko: '네온·카디널 군영 + 코리도라스 수초항', en: 'Neon & cardinal school with Corydoras', ja: 'ネオン・カージナルの群泳＋コリドラス' },
      desc: { ko: '파랑·빨강이 대비되는 테트라 군영은 수초 어항의 정석이에요. 바닥은 코리도라스 수염이 다치지 않도록 고운 흑사, CO₂ 없이 자라는 수초로 꾸몄어요.', en: 'A blue-and-red tetra school is the classic planted tank. Fine black sand protects the Corydoras\' barbels; plants grow without CO₂.', ja: '青と赤のテトラの群泳は水草水槽の定番。コリドラスのヒゲを守る細かい黒砂、CO₂不要の水草で。' },
      tips: { ko: ['테트라는 10마리 이상일 때 가장 아름다워요', '수온 24~26°C, 주 1회 1/3 환수', '코리도라스는 가라앉은 먹이를 먹으니 바닥 먹이도 조금'], en: ['Tetras look best in groups of 10+', '24–26°C, change 1/3 of the water weekly', 'Corydoras eat what sinks — add a little bottom food'], ja: ['テトラは10匹以上で最も美しい', '水温24〜26°C、週1回1/3換水', 'コリドラスは沈んだ餌を食べるので沈下性も少し'] },
      cfg: { tankPresetId: 'tank60', substrateId: 'black_sand', substrateDepthCm: 4, substrateSlopeCm: 1, substrateShape: 'left', substrateShapeCm: 4, selectedFilterIds: ['hob_filter'], heaterId: 'heater_25', lightId: 'wrgb_plant', lightBrightness: 50, co2Mode: 'none', co2Bps: 1.5, airPumpId: 'none', liquidFert: true },
      hard: [['dw_branch', 'M', 0.38, null, 0.47], ['st_river', 'S', 0.27, null, 0.63], ['st_river', 'S', 0.49, null, 0.56]],
      plants: [['pl_crypto', 'M', 0.21], ['pl_anubias_barteri', 'M', 0.4], ['pl_anubias_petite', 'S', 0.56, 0.8], ['pl_vallisneria', 'M', 0.03, 0.12], ['pl_hygrophila', 'M', 0.86, 0.95], ['pl_bacopa', 'M', 0.52, 0.64, 0.1], ['pl_crypto_green', 'M', 0.68, null, 0.45], ['pl_dwarf_sag', 'S', 0.08, 0.22, 0.82], ['pl_crypto_parva', 'S', 0.5, 0.66, 0.88], ['pl_salvinia', 'S', 0.62]],
      fish: { tr_neon: 10, tr_cardinal: 6, tr_cory_bronze: 3, tr_cory_albino: 3, sh_nerite: 1 }
    },
    {
      id: 'beginner_betta', icon: '🐠', color: '#38bdf8', stars: 2,
      level: { ko: '초보', en: 'Beginner', ja: '初心者' },
      title: { ko: '베타 + 안시 잔잔한 어항', en: 'Betta with bristlenose plecos — a calm tank', ja: 'ベタ＋ブッシープレコの静かな水槽' },
      desc: { ko: '라비린스 기관으로 공기를 들이마시는 베타는 물살이 약한 어항을 좋아해요. 벽면 이끼는 안시가 청소하고, 유목과 산란통을 넣어 안시 번식도 경험할 수 있어요.', en: 'Bettas breathe air with their labyrinth organ and like gentle water. Bristlenose plecos clean the glass, and wood plus a breeding cave let them breed.', ja: 'ラビリンス器官で空気を吸うベタは弱い水流を好みます。壁面のコケはブッシープレコが掃除し、流木と産卵筒で繁殖も体験できます。' },
      tips: { ko: ['베타 수컷은 수컷끼리 함께 기를 수 없어요(1마리만)', '스펀지 여과기로 물살을 약하게', '안시는 유목을 갉아 먹으니 유목을 꼭 넣어 주세요'], en: ['Only one male betta per tank', 'Sponge filter keeps the flow gentle', 'Plecos rasp on wood — include driftwood'], ja: ['ベタのオス同士は一緒に飼えない（1匹だけ）', 'スポンジフィルターで水流を弱く', 'プレコは流木をかじるので流木を必ず'] },
      cfg: { tankPresetId: 'tank60', substrateId: 'black_sand', substrateDepthCm: 3, substrateSlopeCm: 0, substrateShape: 'island', substrateShapeCm: 3, selectedFilterIds: ['sponge_large'], heaterId: 'heater_27', lightId: 'wrgb_plant', lightBrightness: 40, co2Mode: 'none', co2Bps: 1.5, airPumpId: 'none', liquidFert: false },
      hard: [['dw_root', 'M', 0.382, null, 0.47], ['dc_pleco_cave', 'M', 0.15, null, 0.42]],
      plants: [['pl_anubias', 'M', 0.7], ['pl_javafern', 'M', 0.5], ['pl_crypto', 'M', 0.82, 0.9], ['pl_water_sprite', 'M', 0.95], ['pl_frogbit', 'S', 0.4], ['pl_salvinia', 'S', 0.62], ['pl_crypto_balansae', 'M', 0.5, 0.6, 0.12], ['pl_crypto_green', 'M', 0.28, null, 0.5], ['pl_dwarf_sag', 'S', 0.22, 0.36, 0.84], ['pl_crypto_parva', 'S', 0.56, 0.7, 0.88]],
      fish: { tr_betta: 1, tr_ancistrus: 2 }
    },
    {
      id: 'beginner_shrimp', icon: '🦐', color: '#38bdf8', stars: 2,
      level: { ko: '초보', en: 'Beginner', ja: '初心者' },
      title: { ko: '체리새우 수초항 — 콜라 우드·모스', en: 'Cherry shrimp planted tank — cholla wood & moss', ja: 'チェリーシュリンプの水草水槽 — チョーヤ流木・モス' },
      desc: { ko: '번식이 쉬운 체리새우를 기르는 작은 수초항이에요. 구멍이 숭숭 난 콜라 우드와 모스가 새끼 새우의 숨을 곳이자 먹이터가 되고, 스펀지 여과기라 새끼가 빨려 들어가지 않아요. 바닥은 약산성 적옥토, 수초는 CO₂ 없이 자라는 것만 썼어요.', en: 'A small planted tank for easy-breeding cherry shrimp. Holey cholla wood and moss give the young shrimp cover and grazing, and a sponge filter cannot suck them in. Slightly acidic akadama soil, and only plants that grow without CO₂.', ja: '繁殖が簡単なチェリーシュリンプの小さな水草水槽です。穴の多いチョーヤ流木とモスが稚エビの隠れ家と餌場になり、スポンジフィルターなので稚エビが吸い込まれません。底床は弱酸性の赤玉土、CO₂なしで育つ水草だけです。' },
      tips: { ko: ['물잡이가 끝난 뒤(4주 이상) 넣어요 — 새우는 암모니아·아질산에 약해요', '구리가 든 약이나 비료는 새우에게 해로워요', '환수는 조금씩(주 1회 1/5), 새 물은 온도를 맞춰서', '먹이는 조금만 — 남은 먹이는 바로 건져요'], en: ['Add them once the tank has cycled (4+ weeks) — shrimp are sensitive to ammonia and nitrite', 'Medicines or fertilisers with copper are harmful to shrimp', 'Change a little water at a time (1/5 weekly), temperature-matched', 'Feed sparingly and remove leftovers'], ja: ['立ち上げが済んでから(4週間以上)入れる — エビはアンモニア・亜硝酸に弱い', '銅を含む薬や肥料はエビに有害', '換水は少しずつ(週1回1/5)、水温を合わせて', '餌は少なめに、残りはすぐ取り出す'] },
      cfg: { tankPresetId: 'tank45', substrateId: 'akadama', substrateDepthCm: 4, substrateSlopeCm: 1, substrateShape: 'left', substrateShapeCm: 4, selectedFilterIds: ['sponge_twin'], heaterId: 'none', lightId: 'basic_led', lightBrightness: 55, co2Mode: 'none', co2Bps: 1.5, airPumpId: 'none', liquidFert: false },
      hard: [['dw_cholla', 'M', 0.62, null, 0.47], ['dw_cholla', 'S', 0.8, null, 0.63], ['st_river', 'S', 0.3, null, 0.56], ['dc_moss_ball', 'S', 0.38, null, 0.7]],
      plants: [['pl_christmas_moss', 'S', 0.62], ['pl_subwassertang', 'S', 0.8], ['pl_anubias_petite', 'S', 0.44], ['pl_javafern_narrow', 'M', 0.2], ['pl_hornwort', 'M', 0.03, 0.1], ['pl_water_sprite', 'M', 0.88, 0.96, 0.14], ['pl_crypto', 'M', 0.32, null, 0.46], ['pl_marsilea', 'S', 0.08, 0.22, 0.84], ['pl_crypto_parva', 'S', 0.5, 0.7, 0.88], ['pl_frogbit', 'S', 0.5]],
      fish: { sh_cherry: 20 }
    },
    // ---- 3 중수: specific water parameters, picky eaters, territory
    {
      id: 'intermediate', icon: '🪨', color: '#fbbf24', stars: 3,
      level: { ko: '중수', en: 'Intermediate', ja: '中級' },
      title: { ko: '라미레지 약산성 수초항 + 오토싱·야마토', en: 'Rams in soft acidic water, with otos & Amanos', ja: 'ラミレジィの弱酸性水草水槽＋オトシン・ヤマト' },
      desc: { ko: '저먼 블루·일렉트릭 블루 람은 발색이 화려한 소형 시클리드지만 수질 악화와 급변에 민감해요. 영양소일로 약산성을 만들고 외부여과기·27°C 히터로 깨끗하고 따뜻한 물을 유지해요.', en: 'German blue and electric blue rams are stunning dwarf cichlids but sensitive to dirty water and sudden changes. Nutrient soil keeps it acidic; a canister and a 27°C heater keep it clean and warm.', ja: 'ジャーマン・エレクトリックブルーのラムは発色が美しい小型シクリッドですが、水質悪化や急変に敏感。ソイルで弱酸性、外部フィルターと27°Cヒーターで清潔で温かい水に。' },
      tips: { ko: ['람은 은신처(유목·돌)를 넉넉히, 질산염은 20ppm 이하로', '오토싱·야마토는 점적으로 1~2시간 천천히 물맞댐', '먹이는 냉동·소형 알갱이를 나눠서'], en: ['Give rams plenty of cover; keep nitrate under 20 ppm', 'Drip-acclimate otos and Amanos over 1–2 h', 'Feed frozen and small pellets in small portions'], ja: ['ラムには隠れ家（流木・石）を多めに、硝酸塩は20ppm以下', 'オトシン・ヤマトは点滴で1〜2時間かけて水合わせ', '餌は冷凍と小粒を少しずつ'] },
      cfg: { tankPresetId: 'tank60w', substrateId: 'aqua_soil', substrateDepthCm: 5, substrateSlopeCm: 3, substrateShape: 'island', substrateShapeCm: 5, selectedFilterIds: ['eheim_2213'], heaterId: 'heater_27', lightId: 'chihiros_wrgb2_60', lightBrightness: 75, co2Mode: 'diy', co2Bps: 0.8, airPumpId: 'none', liquidFert: true },
      hard: [['dw_bonsai', 'M', 0.38, null, 0.47], ['st_ohko', 'M', 0.27, null, 0.6], ['st_ohko', 'S', 0.49, null, 0.5], ['st_river', 'S', 0.61, null, 0.56]],
      plants: [['pl_monte', 'S', 0.44, 0.74, 0.74], ['pl_monte', 'S', 0.1, 0.34, 0.86], ['pl_hairgrass', 'S', 0.8, 0.93, 0.8], ['pl_pearlweed', 'M', 0.6, 0.7, 0.34], ['pl_limnophila', 'M', 0.5, 0.62, 0.1], ['pl_staurogyne', 'S', 0.22], ['pl_christmas_moss', 'S', 0.38], ['pl_buce', 'S', 0.47], ['pl_crypto_green', 'M', 0.76], ['pl_rotala_rotundifolia', 'M', 0.03, 0.13], ['pl_ludwigia', 'M', 0.87, 0.97]],
      fish: { tr_ramirezi: 2, tr_ram_electric_blue: 2, tr_cardinal: 12, tr_otocinclus: 6, sh_amano: 6 }
    },
    {
      id: 'intermediate_angel', icon: '🐟', color: '#fbbf24', stars: 3,
      level: { ko: '중수', en: 'Intermediate', ja: '中級' },
      title: { ko: '엔젤피쉬 3자 아마존 어항', en: 'Angelfish in a 90cm Amazon tank', ja: 'エンゼルフィッシュの90cmアマゾン水槽' },
      desc: { ko: '우아한 엔젤피쉬는 빨리 자라 커지고, 다 자라면 네온 같은 작은 테트라를 잡아먹어요. 그래서 바닥은 코리도라스, 벽면은 안시처럼 몸집이 있는 종과 함께 넉넉한 3자 수조에 길러요.', en: 'Elegant angelfish grow fast and, once grown, eat small tetras like neons — so they share a roomy 90cm tank with sturdier Corydoras on the bottom and a bristlenose on the glass.', ja: '優雅なエンゼルは成長が早く大きくなり、成魚はネオンなど小型テトラを食べます。底にコリドラス、壁にプレコと、体格のある種と広い90cmで。' },
      tips: { ko: ['키가 큰 수초(아마존 소드·발리스)로 위아래 공간을 살려요', '작은 테트라·새우와는 합사하지 않아요', '어릴 때 4~6마리 함께 키우면 짝을 지어요'], en: ['Tall plants (Amazon sword, Vallisneria) use the height', 'No small tetras or shrimp with them', 'Raise 4–6 young together and they pair off'], ja: ['背の高い水草（アマゾンソード・バリスネリア）で高さを活かす', '小型テトラやエビとは混泳させない', '幼魚を4〜6匹一緒に育てるとペアになる'] },
      cfg: { tankPresetId: 'tank90', substrateId: 'river_sand', substrateDepthCm: 5, substrateSlopeCm: 2, substrateShape: 'right', substrateShapeCm: 4, selectedFilterIds: ['eheim_2217'], heaterId: 'heater_25', lightId: 'ada_solar_rgb', lightBrightness: 45, co2Mode: 'none', co2Bps: 1.5, airPumpId: 'none', liquidFert: false },
      hard: [['dw_root', 'L', 0.618, null, 0.62], ['dw_branch', 'M', 0.13, null, 0.57]],
      plants: [['pl_vallisneria', 'M', 0.02, 0.14], ['pl_sword', 'L', 0.4], ['pl_tiger_lotus', 'S', 0.33], ['pl_crypto', 'M', 0.42, 0.54], ['pl_sword', 'M', 0.7], ['pl_echinodorus_ozelot', 'M', 0.8], ['pl_vallisneria_spiralis', 'M', 0.88, 0.98], ['pl_crypto_balansae', 'M', 0.52, 0.6, 0.12], ['pl_crypto_green', 'M', 0.26, null, 0.55], ['pl_dwarf_sag', 'S', 0.14, 0.28, 0.84], ['pl_crypto_parva', 'S', 0.56, 0.7, 0.88]],
      fish: { tr_angelfish: 4, tr_cory_bronze: 6, tr_ancistrus: 1 }
    },
    {
      id: 'intermediate_guppy', icon: '🧬', color: '#fbbf24', stars: 3,
      level: { ko: '중수', en: 'Intermediate', ja: '中級' },
      title: { ko: '고정구피 품종 어항 (알비노 풀레드)', en: 'A pure-strain guppy tank (Albino Full Red)', ja: '固定グッピーの品種水槽（アルビノフルレッド）' },
      desc: { ko: '고정구피는 근친 교배로 형질을 고정해 막구피보다 면역력이 약해요. 한 품종만 따로 길러 형질을 지키고, 수온을 일정하게, 빛에 약한 알비노를 위해 조명은 약하게 맞췄어요.', en: 'Fixed-strain guppies are inbred to hold their looks and are less hardy than mixed guppies. One strain per tank keeps it pure; steady heat and soft light suit the light-shy albinos.', ja: '固定グッピーは近親交配で形質を固定しているため、雑種より免疫が弱め。1品種だけを分けて飼い、水温を一定に、光に弱いアルビノのため照明は弱めに。' },
      tips: { ko: ['다른 품종과 섞으면 형질이 풀려요(한 품종만)', '새로 들인 개체는 1~2주 격리 후 합류', '수온 변화가 없도록 히터는 고정, 환수 물은 같은 온도로'], en: ['Mixing strains breaks the line — keep one strain', 'Quarantine newcomers for 1–2 weeks', 'Hold the temperature steady; match water-change water'], ja: ['他の品種と混ぜると形質が崩れる（1品種だけ）', '新入りは1〜2週間隔離してから', '水温を一定に、換水の水も同じ温度で'] },
      cfg: { tankPresetId: 'tank45', substrateId: 'black_sand', substrateDepthCm: 3, substrateSlopeCm: 0, substrateShape: 'left', substrateShapeCm: 2, selectedFilterIds: ['sponge_twin'], heaterId: 'heater_25', lightId: 'basic_led', lightBrightness: 35, co2Mode: 'none', co2Bps: 1.5, airPumpId: 'none', liquidFert: false },
      hard: [['st_river', 'S', 0.68, null, 0.47], ['dc_moss_ball', 'M', 0.5, null, 0.7], ['dc_moss_ball', 'S', 0.59, null, 0.78], ['dc_moss_ball', 'S', 0.35, null, 0.64]],
      plants: [['pl_moss', 'S', 0.27, 0.33], ['pl_hornwort', 'M', 0.06], ['pl_hornwort', 'M', 0.92], ['pl_salvinia', 'S', 0.44], ['pl_egeria', 'M', 0.44, 0.54, 0.14], ['pl_crypto_green', 'M', 0.8, null, 0.5], ['pl_dwarf_sag', 'S', 0.1, 0.24, 0.84], ['pl_marsilea', 'S', 0.72, 0.86, 0.86]],
      fish: { tr_guppy_albino_red: 6, tr_otocinclus: 3 }
    },
    // ---- 4 고수: big tanks, demanding water, breeding, special set-ups
    {
      id: 'advanced', icon: '👑', color: '#f472b6', stars: 4,
      level: { ko: '고수', en: 'Advanced', ja: '上級' },
      title: { ko: '디스커스 4자 탱크', en: 'Discus in a 120cm tank', ja: 'ディスカスの120cm水槽' },
      desc: { ko: '"열대어의 황제" 디스커스는 28~30°C 고수온과 아주 깨끗한 물이 필요해요. 청소가 쉬운 맨바닥, 대형 외부여과기와 28°C 히터, 화분에 심은 음성 수초로 꾸몄어요.', en: 'The "king of the aquarium" needs 28–30°C and spotless water: a bare bottom that is easy to clean, a large canister, a 28°C heater and potted shade plants.', ja: '「熱帯魚の王様」ディスカスは28〜30°Cの高水温と非常にきれいな水が必要。掃除しやすいベアタンク、大型外部フィルター、28°Cヒーター、鉢植えの陰性水草で。' },
      tips: { ko: ['주 2~3회 30~50% 대량 환수', '전용 햄버그·냉동 먹이를 하루 3~4번 나눠서', '바닥에 남은 먹이는 바로 빼 주세요'], en: ['Change 30–50% of the water 2–3 times a week', 'Discus beef-heart mix or frozen food, 3–4 small meals a day', 'Siphon leftovers off the bare bottom right away'], ja: ['週2〜3回 30〜50%の大量換水', '専用ハンバーグ・冷凍餌を1日3〜4回に分けて', '底に残った餌はすぐ取り除く'] },
      cfg: { tankPresetId: 'tank120', substrateId: 'bare', substrateDepthCm: 0, substrateSlopeCm: 0, selectedFilterIds: ['eheim_2217'], heaterId: 'heater_28', lightId: 'ada_solar_rgb', lightBrightness: 45, co2Mode: 'none', co2Bps: 1.5, airPumpId: 'gex_eair2000sb', liquidFert: false },
      hard: [['dw_root', 'L', 0.618, null, 0.47], ['dw_branch', 'M', 0.2, null, 0.42]],
      plants: [['pl_javafern', 'M', 0.2], ['pl_anubias', 'M', 0.41], ['pl_anubias_barteri', 'M', 0.5], ['pl_javafern_windelov', 'M', 0.74], ['pl_bolbitis', 'M', 0.9]],
      fish: { tr_discus: 6, tr_cory_sterbai: 6 }
    },
    {
      id: 'advanced_apisto', icon: '🍂', color: '#f472b6', stars: 4,
      level: { ko: '고수', en: 'Advanced', ja: '上級' },
      title: { ko: '아피스토그라마 블랙워터 브리딩', en: 'Apistogramma blackwater breeding tank', ja: 'アピストグラマのブラックウォーター繁殖水槽' },
      desc: { ko: '아피스토는 암컷이 동굴에 낳은 알과 새끼를 지키는 모습을 볼 수 있는 소형 시클리드예요. 흡착소일로 낮은 pH의 연수를 만들고, 은신처와 산란 동굴을 여러 개 둬 수컷 1 : 암컷 2로 길러요.', en: 'An Apistogramma female lays in a cave and guards her eggs and young — great to watch. Adsorbing soil makes soft, low-pH water; several caves and hides suit one male with two females.', ja: 'アピストは、メスが洞窟に産んだ卵と稚魚を守る姿が見られる小型シクリッド。吸着系ソイルで低pHの軟水にし、隠れ家と産卵用の洞窟を複数置いて オス1：メス2で。' },
      tips: { ko: ['RO수를 섞어 경도를 낮추면 산란이 잘 돼요', '알몬드 잎·낙엽을 넣으면 물이 갈색으로 물들어요(pH도 조금 내려가요)', '치어에게는 브라인슈림프 유생을'], en: ['Mixing in RO water lowers hardness and helps spawning', 'Catappa leaves and leaf litter stain the water brown (and lower pH a little)', 'Feed fry newly hatched brine shrimp'], ja: ['RO水を混ぜて硬度を下げると産卵しやすい', 'マジックリーフや落ち葉を入れると水が茶色に染まります（pHも少し下がります）', '稚魚にはブラインシュリンプ幼生を'] },
      cfg: { tankPresetId: 'tank60', substrateId: 'adsorp_soil', substrateDepthCm: 4, substrateSlopeCm: 2, substrateShape: 'right', substrateShapeCm: 4, selectedFilterIds: ['sponge_large'], heaterId: 'heater_25', lightId: 'basic_led', lightBrightness: 50, co2Mode: 'none', co2Bps: 1.5, airPumpId: 'none', liquidFert: false },
      hard: [['dw_root', 'M', 0.382, null, 0.47], ['dc_pleco_cave', 'S', 0.52, null, 0.63], ['dw_mangrove', 'M', 0.72, null, 0.42], ['bio_coconut', 'S', 0.88, null, 0.56], ['bio_catappa', 'S', 0.32, null, 0.72], ['bio_pebbles', 'S', 0.24, null, 0.8]],
      plants: [['pl_javafern', 'M', 0.14], ['pl_crypto_parva', 'S', 0.28, 0.44], ['pl_bolbitis', 'M', 0.88], ['pl_frogbit', 'S', 0.3], ['pl_salvinia', 'S', 0.5], ['pl_crypto_balansae', 'M', 0.5, 0.58, 0.12], ['pl_crypto', 'M', 0.6, null, 0.5], ['pl_crypto_green', 'M', 0.08, null, 0.35], ['pl_dwarf_sag', 'S', 0.62, 0.78, 0.86]],
      fish: { tr_apisto_agassizii: 3, tr_cardinal: 6 }
    },
    {
      id: 'advanced_wildbetta', icon: '🍃', color: '#f472b6', stars: 4,
      level: { ko: '고수', en: 'Advanced', ja: '上級' },
      title: { ko: '와일드 베타(마우스브리더) 블랙워터', en: 'Wild mouthbrooding betta in blackwater', ja: 'ワイルドベタ（マウスブルーダー）のブラックウォーター' },
      desc: { ko: '개량 베타와 달리 수수한 멋의 원종 베타로, 수컷이 알을 입에 품어 부화시키는 모습을 볼 수 있어요. 낮은 pH의 연수와 어두운 조명, 부상초로 그늘을 만든 조용한 수조예요.', en: 'A plainer wild species, unlike show bettas — the male carries the eggs in his mouth until they hatch. Soft, low-pH water, dim light and floating plants for shade.', ja: '改良ベタと違う渋い原種ベタで、オスが卵を口に含んで孵化させる姿が見られます。低pHの軟水、暗めの照明、浮草の日陰の静かな水槽。' },
      tips: { ko: ['알몬드 잎·낙엽·유목이 물을 갈색으로 물들여요(블랙워터)', '물살은 거의 없게, 뚜껑으로 수면 위 공기를 따뜻하게', '입에 알을 품는 동안 수컷은 먹지 않으니 방해하지 않아요'], en: ['Leaves and wood stain the water brown (blackwater)', 'Almost no current; a lid keeps the air above warm', 'A brooding male won\'t eat — leave him in peace'], ja: ['マジックリーフや落ち葉、流木が水を茶色に染めます（ブラックウォーター）', '水流はほぼなし、フタで水面上の空気を暖かく', '口内保育中のオスは餌を食べないので邪魔しない'] },
      cfg: { tankPresetId: 'tank45', substrateId: 'adsorp_soil', substrateDepthCm: 3, substrateSlopeCm: 1, substrateShape: 'left', substrateShapeCm: 3, selectedFilterIds: ['sponge_twin'], heaterId: 'heater_25', lightId: 'basic_led', lightBrightness: 40, co2Mode: 'none', co2Bps: 1.5, airPumpId: 'none', liquidFert: false },
      hard: [['dw_branch', 'M', 0.382, null, 0.47], ['dw_root', 'S', 0.66, null, 0.63], ['bio_catappa', 'M', 0.2, null, 0.72], ['bio_leaf_litter', 'S', 0.52, null, 0.8], ['bio_alder_cones', 'S', 0.84, null, 0.66]],
      plants: [['pl_javafern', 'M', 0.22], ['pl_crypto_parva', 'S', 0.46, 0.58], ['pl_bolbitis', 'M', 0.82], ['pl_frogbit', 'S', 0.3], ['pl_salvinia', 'S', 0.6], ['pl_crypto_balansae', 'M', 0.5, 0.58, 0.12], ['pl_crypto', 'M', 0.12, null, 0.5], ['pl_crypto_green', 'S', 0.72, null, 0.7]],
      fish: { tr_betta_albimarginata: 2 }
    },
    {
      id: 'advanced_monster', icon: '🐉', color: '#f472b6', stars: 4,
      level: { ko: '고수', en: 'Advanced', ja: '上級' },
      title: { ko: '대형어 6자 섬프 수조 — 모토로 가오리', en: '180cm sump tank — motoro stingrays', ja: '180cm サンプ水槽 — モトロ（淡水エイ）' },
      desc: { ko: '바닥을 기는 담수 가오리는 최소 4자, 다 자라면 6자 이상의 수조와 강력한 섬프 여과가 필요해요. 먹이와 배설이 많아 수질 부하 관리가 핵심이에요. 실버 아로와나처럼 90cm까지 크는 대형어는 이보다 훨씬 큰 수조가 필요해, 생물 추가에서 넣으면 수조 크기 경고가 나와요.', en: 'Bottom-gliding stingrays need at least 120cm — 180cm+ once grown — and strong sump filtration; heavy feeding and waste make water-load control the key. Giants like the silver arowana (up to 90cm) need far more room, and the app warns about tank size if you add one.', ja: '底を這う淡水エイには最低120cm、成長後は180cm以上の水槽と強力なサンプろ過が必要。餌と排泄が多く水質負荷の管理が鍵。90cmまで育つシルバーアロワナなどの大型魚はさらに大きな水槽が必要で、追加すると水槽サイズの警告が出ます。' },
      tips: { ko: ['가오리는 고운 모래 바닥, 날카로운 돌·장식은 피해요', '꼬리 가시에 독이 있으니 손 넣을 때 조심', '먹이 후 찌꺼기는 바로 치우고 주 2회 대량 환수'], en: ['Fine sand for the rays; no sharp stones or decor', 'The tail spine is venomous — careful with your hands', 'Clear leftovers after each meal; big water changes twice a week'], ja: ['エイには細かい砂、尖った石や飾りは避ける', '尾の棘に毒があるので手を入れる時は注意', '給餌後の残りはすぐ除去、週2回の大量換水'] },
      cfg: { tankPresetId: 'custom', customW: 180, customD: 75, customH: 60, substrateId: 'river_sand', substrateDepthCm: 3, substrateSlopeCm: 0, selectedFilterIds: ['sump_large'], heaterId: 'heater_27', lightId: 'basic_led', lightBrightness: 60, co2Mode: 'none', co2Bps: 1.5, airPumpId: 'gex_eair2000sb', liquidFert: false },
      hard: [['dw_log', 'L', 0.78, null, 0.47]],
      plants: [],
      fish: { tr_motoro_ray: 2 }
    },
    // ---- native Korean fish: no heater, layouts after the water they come from
    {
      id: 'n_pond', group: 'native', icon: '🪷', color: '#4ade80', stars: 1,
      level: { ko: '입문', en: 'First tank', ja: '入門' },
      title: { ko: '송사리 둠벙 어항 — 생이새우·논우렁이', en: 'Ricefish pond tank — native shrimp & pond snails', ja: 'メダカのため池水槽 — ヌマエビ・タニシ' },
      desc: { ko: '논 옆 둠벙처럼 물살이 거의 없는 어항입니다. 송사리는 수면 가까이 무리 짓고, 생이새우와 논우렁이가 바닥과 이끼를 맡아요. 히터 없이 실내 온도로 기르고, 검정말·물수세미·개구리밥 같은 토종 수초를 주로 심었어요.', en: 'Still water like a pond beside a rice paddy. Ricefish school near the surface while native shrimp and pond snails look after the floor and the algae. No heater, room temperature, and mostly native plants such as hydrilla, water milfoil and duckweed.', ja: '田んぼのそばのため池のように、流れのほとんどない水槽。メダカは水面近くで群れ、ヌマエビとタニシが底とコケを担当します。ヒーターなしの室温で、クロモ・フサモ・ウキクサなど在来の水草を中心に植えました。' },
      tips: { ko: ['송사리는 물살이 약해야 편해요 — 스펀지 여과기면 충분해요', '뚜껑을 덮어 주세요. 놀라면 뛰어오릅니다', '여름 한낮 수온이 26°C를 넘지 않게 그늘진 곳에 두세요'], en: ['Ricefish like gentle flow — a sponge filter is enough', 'Use a lid: they jump when startled', 'Keep it out of the sun so summer afternoons stay under 26°C'], ja: ['メダカは弱い流れを好みます。スポンジフィルターで十分', 'フタを。驚くと飛び出します', '夏の日中に26°Cを超えないよう、日陰に置きます'] },
      cfg: { tankPresetId: 'tank45', substrateId: 'river_sand', substrateDepthCm: 3, substrateSlopeCm: 0, substrateShape: 'flat', substrateShapeCm: 0, selectedFilterIds: ['sponge_twin'], heaterId: 'none', lightId: 'basic_led', lightBrightness: 55, co2Mode: 'none', co2Bps: 1.5, airPumpId: 'none', liquidFert: false },
      hard: [['dw_log', 'S', 0.3, null, 0.62], ['st_river', 'S', 0.62, null, 0.63], ['st_river', 'S', 0.14, null, 0.57], ['bio_reed', 'S', 0.9, null, 0.3], ['bio_leaf_litter', 'S', 0.46, null, 0.72], ['bio_twigs', 'S', 0.74, null, 0.8]],
      plants: [['pl_hydrilla', 'M', 0.04, 0.16], ['pl_myriophyllum', 'M', 0.82, 0.96], ['pl_hornwort', 'M', 0.7], ['pl_moss', 'S', 0.3], ['pl_sagittaria', 'S', 0.44, 0.56], ['pl_potamogeton', 'S', 0.46, null, 0.14], ['pl_hydrilla', 'S', 0.58, null, 0.42], ['pl_sagittaria', 'S', 0.12, 0.26, 0.82], ['pl_sagittaria', 'S', 0.64, 0.78, 0.86], ['pl_duckweed', 'S', 0.24, 0.3], ['pl_trapa', 'S', 0.72]],
      fish: { kr_medaka: 8, sh_kr_shrimp: 8, sh_kr_mud_snail: 2 }
    },
    {
      id: 'n_bitterling', group: 'native', icon: '🐚', color: '#38bdf8', stars: 2,
      level: { ko: '초보', en: 'Beginner', ja: '初心者' },
      title: { ko: '각시붕어와 말조개 — 조개에 알 낳는 어항', en: 'Bitterlings with mussels — spawning inside a shell', ja: 'タナゴと二枚貝 — 貝に卵を産む水槽' },
      desc: { ko: '각시붕어는 살아 있는 조개 속에 알을 낳습니다. 말조개가 파고들 수 있게 고운 강모래를 넉넉히 깔고, 가운데는 비워 무리가 헤엄칠 자리를 두었어요. 바닥은 점줄종개와 다슬기가 맡아요.', en: 'Rosy bitterlings lay their eggs inside a living mussel. Fine river sand is laid deep enough for the mussels to dig in, and the middle is left open for the school. Spined loaches and native snails work the floor.', ja: 'カゼトゲタナゴ系のタナゴは、生きた二枚貝の中に卵を産みます。貝が潜れるよう細かい川砂を厚めに敷き、中央は群れが泳げるように空けました。底はシマドジョウの仲間とカワニナが担当します。' },
      tips: { ko: ['말조개는 물속 먹이를 걸러 먹어요 — 너무 깨끗한 물에서는 굶으니 여과를 과하게 하지 마세요', '봄에 수컷의 혼인색이 붉게 올라오면 산란기예요', '조개가 입을 벌린 채 움직이지 않으면 바로 꺼내 주세요'], en: ['Mussels filter food from the water — they starve in water that is too clean, so do not over-filter', 'In spring the males flush red: spawning season', 'Remove a mussel at once if it gapes and stops moving'], ja: ['二枚貝は水中の餌をこし取って食べます。きれいすぎる水では飢えるので、ろ過は控えめに', '春にオスの婚姻色が赤く出たら産卵期', '貝が口を開けたまま動かなくなったら、すぐに取り出します'] },
      cfg: { tankPresetId: 'tank60', substrateId: 'river_sand', substrateDepthCm: 5, substrateSlopeCm: 0, substrateShape: 'valley', substrateShapeCm: 3, selectedFilterIds: ['hob_filter'], heaterId: 'none', lightId: 'basic_led', lightBrightness: 55, co2Mode: 'none', co2Bps: 1.5, airPumpId: 'gex_eair1500sb', liquidFert: false },
      hard: [['st_river', 'M', 0.18, null, 0.62], ['st_river', 'S', 0.3, null, 0.63], ['dw_branch', 'S', 0.82, null, 0.57], ['st_river', 'S', 0.72, null, 0.68], ['bio_pebbles', 'M', 0.52, null, 0.72], ['bio_leaf_litter', 'S', 0.91, null, 0.8]],
      plants: [['pl_vallisneria_spiralis', 'M', 0.03, 0.12], ['pl_hydrilla', 'M', 0.88, 0.97], ['pl_myriophyllum', 'M', 0.16], ['pl_sagittaria', 'S', 0.24, 0.3], ['pl_sagittaria', 'S', 0.68, 0.76], ['pl_potamogeton', 'M', 0.46, 0.56, 0.12], ['pl_hydrilla', 'S', 0.6, null, 0.45], ['pl_sagittaria', 'S', 0.4, 0.52, 0.86]],
      fish: { kr_bitterling: 6, sh_kr_mussel: 2, kr_spotline_loach: 2, sh_kr_snail: 3 }
    },
    {
      id: 'n_stream', group: 'native', icon: '🏔️', color: '#fbbf24', stars: 3,
      level: { ko: '중수', en: 'Intermediate', ja: '中級' },
      title: { ko: '피라미·버들치 3자 계류 어항', en: 'Pale chubs & minnows in a 90cm stream tank', ja: 'オイカワ・アブラハヤの90cm渓流水槽' },
      desc: { ko: '맑은 냇물의 여울을 옮긴 어항입니다. 둥근 강돌과 통나무를 놓고 수초는 뒤쪽에 세워, 피라미와 버들치가 물살을 거슬러 헤엄쳐요. 여름에도 22°C 아래로 지키도록 냉각기를 달고, 외부 여과기로 물을 넉넉히 돌려요.', en: 'A riffle from a clear brook. Rounded river stones and a log, with the taller plants along the back, so pale chubs and minnows swim against the current. A chiller holds it under 22°C through summer and a canister filter keeps the water turning over.', ja: '澄んだ小川の瀬を写した水槽。丸い川石と丸太を置き、背の高い水草は後ろに植え、オイカワとアブラハヤが流れに逆らって泳ぎます。夏も22°C以下を保つようクーラーを付け、外部式フィルターでしっかり水を回します。' },
      tips: { ko: ['피라미는 잘 뛰어올라요 — 틈 없는 뚜껑이 꼭 필요해요', '수컷 피라미는 초여름에 혼인색과 추성이 올라와요', '참종개는 모래에 파고드니 바닥 일부는 고운 모래로 남겨 두세요'], en: ['Pale chubs jump well — a tight lid is a must', 'Male pale chubs colour up and grow tubercles in early summer', 'Spined loaches dig in, so leave part of the floor as fine sand'], ja: ['オイカワはよく跳ねます。すき間のないフタが必須', 'オスのオイカワは初夏に婚姻色と追星が出ます', 'シマドジョウの仲間は砂に潜るので、底の一部は細かい砂のままに'] },
      cfg: { tankPresetId: 'tank90', substrateId: 'river_sand', substrateDepthCm: 4, substrateSlopeCm: 0, substrateShape: 'right', substrateShapeCm: 4, selectedFilterIds: ['eheim_2217'], heaterId: 'chiller_18', lightId: 'basic_led', lightBrightness: 80, co2Mode: 'none', co2Bps: 1.5, airPumpId: 'gex_eair1500sb', liquidFert: false },
      hard: [['st_river', 'L', 0.7, null, 0.62], ['st_river', 'M', 0.84, null, 0.6], ['st_river', 'M', 0.56, null, 0.36], ['dw_log', 'M', 0.22, null, 0.42], ['st_river', 'S', 0.1, null, 0.63], ['st_river', 'S', 0.4, null, 0.56], ['bio_cobble', 'M', 0.92, null, 0.57], ['bio_gravel_pile', 'M', 0.46, null, 0.72], ['bio_pebbles', 'M', 0.3, null, 0.8]],
      plants: [['pl_hydrilla', 'M', 0.92, 0.98], ['pl_myriophyllum', 'M', 0.03, 0.07], ['pl_vallisneria_spiralis', 'M', 0.78], ['pl_sagittaria', 'S', 0.3, 0.36], ['pl_potamogeton', 'M', 0.36, 0.44, 0.12], ['pl_sagittaria', 'S', 0.12, 0.2, 0.84], ['pl_sagittaria', 'S', 0.62, 0.7, 0.88]],
      fish: { kr_pale_chub: 6, kr_dace: 6, kr_spined_loach: 2, sh_kr_snail: 4 }
    },
    {
      id: 'n_mandarin', group: 'native', icon: '🪨', color: '#f472b6', stars: 4,
      level: { ko: '고수', en: 'Advanced', ja: '上級' },
      title: { ko: '꺽지 한 마리 — 돌 틈 은신처 어항', en: 'One Korean aucha perch — a tank of stone hideouts', ja: 'コウライオヤニラミ1匹 — 石の隠れ家水槽' },
      desc: { ko: '꺽지는 돌 틈에 자리를 잡고 지나가는 먹이를 덮치는 육식어입니다. 제 영역을 지키느라 다른 물고기를 공격하므로 한 마리만 기릅니다. 판석과 강돌을 쌓아 굴을 만들고, 살아 있는 먹이에서 냉동 먹이로 천천히 바꿔 가요.', en: 'The Korean aucha perch settles in a gap between stones and ambushes passing prey. It defends its territory and attacks other fish, so it is kept alone. Slate and river stones are stacked into caves, and it is weaned slowly from live to frozen food.', ja: 'コウライオヤニラミは石のすき間に陣取り、通りかかる獲物を襲う肉食魚です。縄張りを守ってほかの魚を攻撃するので、1匹だけで飼います。板石と川石を積んで穴をつくり、生き餌から冷凍餌へゆっくり切り替えます。' },
      tips: { ko: ['입에 들어가는 물고기와 새우는 모두 먹이가 돼요 — 합사하지 않아요', '처음에는 살아 있는 먹이만 먹어요. 냉동 장구벌레를 핀셋으로 흔들어 길들여요', '찬물을 좋아해요 — 여름에도 22°C 아래로 지키도록 냉각기를 달았어요'], en: ['Any fish or shrimp that fits in its mouth is food — no tankmates', 'At first it takes only live food; train it with frozen bloodworms wiggled on tweezers', 'It likes cool water — a chiller holds it under 22°C through summer'], ja: ['口に入る魚やエビはすべて餌になります。混泳はしません', '最初は生き餌しか食べません。ピンセットで冷凍アカムシを揺らして慣らします', '冷たい水を好みます。夏も22°C以下を保つようクーラーを付けました'] },
      cfg: { tankPresetId: 'tank60w', substrateId: 'river_sand', substrateDepthCm: 3, substrateSlopeCm: 0, substrateShape: 'left', substrateShapeCm: 4, selectedFilterIds: ['eheim_2213'], heaterId: 'chiller_18', lightId: 'basic_led', lightBrightness: 60, co2Mode: 'none', co2Bps: 1.5, airPumpId: 'gex_eair1500sb', liquidFert: false },
      hard: [['st_slate', 'L', 0.3, null, 0.47], ['st_river', 'L', 0.16, null, 0.6], ['st_river', 'M', 0.44, null, 0.36], ['dw_log', 'M', 0.76, null, 0.62], ['st_river', 'S', 0.9, null, 0.63], ['bio_cobble', 'M', 0.62, null, 0.57], ['bio_pebbles', 'M', 0.53, null, 0.72]],
      plants: [['pl_vallisneria_spiralis', 'M', 0.03, 0.08], ['pl_hydrilla', 'M', 0.9, 0.97], ['pl_javafern', 'M', 0.74], ['pl_potamogeton', 'M', 0.5, 0.58, 0.12], ['pl_sagittaria', 'S', 0.3, 0.4, 0.86]],
      fish: { kr_mandarin: 1 }
    },
    // ---- world natives: native fish of other countries, each tank from one region
    {
      id: 'w_japan', group: 'world', icon: '🎎', color: '#4ade80', stars: 1,
      level: { ko: '입문', en: 'First tank', ja: '入門' },
      title: { ko: '일본 메다카·타나고 — 히터 없는 수초 어항', en: 'Japanese medaka & tanago — an unheated planted tank', ja: 'メダカとタナゴの無加温水草水槽' },
      desc: { ko: '일본의 논두렁 수로를 옮긴 어항입니다. 수면 가까이에서 요우키히 메다카가 무리 짓고, 중층에서 야리타나고가 헤엄쳐요. 둘 다 실내 온도에서 잘 지내 히터 없이 스펀지 여과기로만 기릅니다.', en: 'A Japanese paddy-side channel. Youkihi medaka school near the surface while yaritanago swim midwater. Both are fine at room temperature, so it runs on a sponge filter with no heater.', ja: '日本の田んぼの水路を写した水槽。水面近くで楊貴妃メダカが群れ、中層をヤリタナゴが泳ぎます。どちらも室温でよく育つので、ヒーターなしでスポンジフィルターだけで飼います。' },
      tips: { ko: ['타나고는 민물조개에 알을 낳아요 — 번식을 보려면 살아 있는 조개가 필요해요', '메다카는 수면의 먹이를 잘 먹으니 뜨는 먹이를 줘요', '여름에 24°C를 넘지 않도록 직사광선을 피해요'], en: ['Tanago lay their eggs in freshwater mussels — you need live mussels to see them breed', 'Medaka feed at the surface, so give floating food', 'Keep it out of direct sun so it stays under 24°C in summer'], ja: ['タナゴは二枚貝に産卵します。繁殖させるには生きた貝が必要です', 'メダカは水面の餌をよく食べるので浮く餌を', '夏に24°Cを超えないよう直射日光を避けます'] },
      cfg: { tankPresetId: 'tank60', substrateId: 'river_sand', substrateDepthCm: 3, substrateSlopeCm: 1, substrateShape: 'left', substrateShapeCm: 2, selectedFilterIds: ['sponge_large'], heaterId: 'none', lightId: 'basic_led', lightBrightness: 60, co2Mode: 'none', co2Bps: 1.5, airPumpId: 'none', liquidFert: false },
      hard: [['dw_log', 'S', 0.3, null, 0.47], ['st_river', 'S', 0.66, null, 0.63], ['st_river', 'S', 0.74, null, 0.62], ['bio_reed', 'M', 0.92, null, 0.3], ['bio_leaf_litter', 'S', 0.5, null, 0.72]],
      plants: [['pl_hornwort', 'M', 0.04, 0.12], ['pl_vallisneria_spiralis', 'M', 0.8, 0.88], ['pl_sagittaria', 'S', 0.4, 0.5], ['pl_salvinia', 'S', 0.3], ['pl_egeria', 'M', 0.5, 0.6, 0.12], ['pl_sagittaria', 'S', 0.1, 0.22, 0.84], ['pl_sagittaria', 'S', 0.6, 0.72, 0.88]],
      fish: { wn_jp_medaka_youkihi: 10, wn_jp_tanago: 6, sh_nerite: 1 }
    },
    {
      id: 'w_pygmy', group: 'world', icon: '🌿', color: '#38bdf8', stars: 2,
      level: { ko: '초보', en: 'Beginner', ja: '初心者' },
      title: { ko: '피그미 선피시 한 종 — 플로리다 늪 수초 어항', en: 'Pygmy sunfish only — a Florida swamp in a planted tank', ja: 'ピグミーサンフィッシュだけ — フロリダの湿地の水草水槽' },
      desc: { ko: '3cm 남짓한 에버글레이즈 피그미 선피시만 기르는 작은 수초 어항입니다. 물살을 거의 없애고 수초를 빽빽하게 심어, 수컷이 검은 몸의 푸른 반점을 뽐내며 영역을 지켜요.', en: 'A small planted tank for Everglades pygmy sunfish alone, about 3 cm each. Current is kept to almost nothing and the plants are dense, so males show off their blue-flecked black bodies and hold little territories.', ja: '3cmほどのエバーグレーズ・ピグミーサンフィッシュだけを飼う小さな水草水槽。流れをほとんどなくして水草を密に植え、オスが黒い体の青い斑点を見せながら縄張りを守ります。' },
      tips: { ko: ['살아 있는 브라인쉬림프·물벼룩을 주로 먹어요 — 건사료는 잘 안 먹어요', '수컷 1마리에 암컷 2~3마리 비율이 좋아요', '다른 물고기와 섞지 않아요 — 먹이 경쟁에서 밀려요'], en: ['They eat mainly live brine shrimp and daphnia — dry food is rarely taken', 'One male to two or three females works well', 'No other fish — they lose out at feeding time'], ja: ['生きたブラインシュリンプやミジンコが主食で、人工飼料はあまり食べません', 'オス1匹にメス2〜3匹の割合が良いです', 'ほかの魚とは混ぜません。餌の競争で負けます'] },
      cfg: { tankPresetId: 'tank45', substrateId: 'river_sand', substrateDepthCm: 4, substrateSlopeCm: 2, substrateShape: 'left', substrateShapeCm: 2, selectedFilterIds: ['sponge_twin'], heaterId: 'none', lightId: 'basic_led', lightBrightness: 55, co2Mode: 'none', co2Bps: 1.5, airPumpId: 'none', liquidFert: true },
      hard: [['dw_branch', 'S', 0.62, null, 0.62], ['bio_leaf_litter', 'S', 0.4, null, 0.72], ['bio_twigs', 'S', 0.8, null, 0.8]],
      plants: [['pl_ludwigia_repens', 'M', 0.04, 0.12], ['pl_bacopa', 'M', 0.86, 0.95], ['pl_heteranthera', 'M', 0.22], ['pl_sagittaria', 'S', 0.45, 0.56], ['pl_hornwort', 'M', 0.72], ['pl_salvinia', 'S', 0.5], ['pl_bacopa', 'M', 0.34, 0.42, 0.14], ['pl_dwarf_sag', 'S', 0.1, 0.24, 0.84], ['pl_crypto_parva', 'S', 0.66, 0.78, 0.88]],
      fish: { wn_us_pygmy_sunfish: 6, sh_nerite: 1 }
    },
    {
      id: 'w_creek', group: 'world', icon: '🏞️', color: '#fbbf24', stars: 3,
      level: { ko: '중수', en: 'Intermediate', ja: '中級' },
      title: { ko: '북미 개울 — 샤이너·데이스·다터 3자 어항', en: 'A North American creek — shiners, dace & darters in 90cm', ja: '北米の小川 — シャイナー・デイス・ダーターの90cm水槽' },
      desc: { ko: '북미 동부의 자갈 여울을 옮긴 어항입니다. 레인보우 샤이너와 레드벨리 데이스가 물살 속을 무리 지어 헤엄치고, 바닥에서는 레인보우 다터가 돌 위를 옮겨 다녀요. 찬물 종이라 냉각기를 달고, 외부 여과기로 물을 넉넉히 돌려요.', en: 'A gravel riffle from eastern North America. Rainbow shiners and redbelly dace school in the current while rainbow darters hop from stone to stone on the bottom. These are coolwater fish, so it has a chiller, and a canister filter keeps the water turning over.', ja: '北米東部の砂利の瀬を写した水槽。レインボーシャイナーとレッドベリーデイスが流れの中を群れで泳ぎ、底ではレインボーダーターが石の上を移動します。冷水の魚なのでクーラーを付け、外部式フィルターでしっかり水を回します。' },
      tips: { ko: ['샤이너와 데이스는 잘 뛰어올라요 — 틈 없는 뚜껑이 필요해요', '다터는 바닥에서 냉동 장구벌레를 먹어요 — 가라앉는 먹이를 같이 줘요', '여름에도 22°C 아래로 지켜요', '달팽이는 이 지역 생물이 아니라 이끼 청소용이에요'], en: ['Shiners and dace jump — a tight lid is needed', 'Darters feed on the bottom on frozen bloodworms — add sinking food', 'Keep it under 22°C even in summer', 'The snails are not from this region; they are there to clean up algae'], ja: ['シャイナーとデイスはよく跳ねます。すき間のないフタを', 'ダーターは底で冷凍アカムシを食べます。沈む餌も一緒に', '夏も22°C以下を保ちます', '貝はこの地域の生き物ではなく、コケ掃除のために入れています'] },
      cfg: { tankPresetId: 'tank90', substrateId: 'river_sand', substrateDepthCm: 4, substrateSlopeCm: 0, substrateShape: 'right', substrateShapeCm: 3, selectedFilterIds: ['eheim_2217'], heaterId: 'chiller_18', lightId: 'basic_led', lightBrightness: 80, co2Mode: 'none', co2Bps: 1.5, airPumpId: 'gex_eair1500sb', liquidFert: false },
      hard: [['st_river', 'L', 0.66, null, 0.47], ['st_river', 'M', 0.8, null, 0.6], ['st_river', 'M', 0.5, null, 0.36], ['dw_log', 'M', 0.2, null, 0.62], ['st_river', 'S', 0.36, null, 0.63], ['bio_cobble', 'M', 0.9, null, 0.57], ['bio_gravel_pile', 'M', 0.42, null, 0.72], ['bio_pebbles', 'M', 0.28, null, 0.8]],
      plants: [['pl_vallisneria', 'M', 0.03, 0.1], ['pl_heteranthera', 'M', 0.92, 0.98], ['pl_sagittaria', 'S', 0.58, 0.64], ['pl_vallisneria', 'M', 0.4, 0.5, 0.12], ['pl_hornwort', 'M', 0.72, null, 0.2], ['pl_sagittaria', 'S', 0.1, 0.2, 0.82], ['pl_sagittaria', 'S', 0.7, 0.8, 0.86], ['pl_sagittaria', 'S', 0.36, 0.48, 0.9], ['pl_heteranthera', 'M', 0.58, 0.64, 0.1]],
      fish: { wn_us_rainbow_shiner: 6, wn_us_redbelly_dace: 6, wn_us_rainbow_darter: 2, sh_kr_snail: 2 }
    },
    {
      id: 'w_europe', group: 'world', icon: '🏰', color: '#fbbf24', stars: 3,
      level: { ko: '중수', en: 'Intermediate', ja: '中級' },
      title: { ko: '유럽 하천 — 납줄개·미노우·고비오 어항', en: 'A European river — bitterling, minnows & gudgeon', ja: 'ヨーロッパの川 — タナゴ・ミノー・ゴビオの水槽' },
      desc: { ko: '유럽의 맑고 느린 하천을 옮긴 어항입니다. 미노우가 중층을 무리 지어 헤엄치고, 유럽 납줄개가 수초 사이를 오가며, 바닥에서는 고비오가 수염으로 모래를 더듬고 스톤 로치가 돌 밑에 숨어요.', en: 'A clear, slow European river. Minnows school in midwater, European bitterling move among the plants, and on the bottom gudgeon feel through the sand with their barbels while stone loaches hide under stones.', ja: 'ヨーロッパの澄んだ緩やかな川を写した水槽。ミノーが中層を群れで泳ぎ、ヨーロッパタナゴが水草の間を行き来し、底ではゴビオがヒゲで砂を探り、ストーンローチが石の下に隠れます。' },
      tips: { ko: ['모두 찬물을 좋아해요 — 냉각기로 여름에도 20°C 아래로', '고비오가 모래를 뒤지니 바닥은 고운 모래로', '스톤 로치는 밤에 나와요 — 소등 전에 가라앉는 먹이를 조금 줘요', '달팽이는 이 지역 생물이 아니라 이끼 청소용이에요'], en: ['All like cool water — a chiller keeps it under 20°C in summer', 'Gudgeon sift the floor, so use fine sand', 'Stone loaches come out at night — drop a little sinking food before lights out', 'The snails are not from this region; they are there to clean up algae'], ja: ['どれも冷たい水を好みます。クーラーで夏も20°C以下に', 'ゴビオが砂を探るので底は細かい砂に', 'ストーンローチは夜に出てきます。消灯前に沈む餌を少し', '貝はこの地域の生き物ではなく、コケ掃除のために入れています'] },
      cfg: { tankPresetId: 'tank90', substrateId: 'river_sand', substrateDepthCm: 4, substrateSlopeCm: 1, substrateShape: 'left', substrateShapeCm: 3, selectedFilterIds: ['eheim_2217'], heaterId: 'chiller_18', lightId: 'basic_led', lightBrightness: 75, co2Mode: 'none', co2Bps: 1.5, airPumpId: 'gex_eair1500sb', liquidFert: false },
      hard: [['dw_log', 'M', 0.7, null, 0.62], ['st_river', 'M', 0.3, null, 0.42], ['st_river', 'S', 0.4, null, 0.63], ['st_river', 'S', 0.86, null, 0.57], ['bio_pebbles', 'M', 0.55, null, 0.72], ['bio_leaf_litter', 'S', 0.16, null, 0.8]],
      plants: [['pl_vallisneria_spiralis', 'M', 0.03, 0.12], ['pl_myriophyllum', 'M', 0.88, 0.97], ['pl_potamogeton', 'M', 0.6], ['pl_hornwort', 'M', 0.2], ['pl_hornwort', 'M', 0.42, 0.5, 0.12], ['pl_potamogeton', 'S', 0.14, null, 0.8], ['pl_myriophyllum', 'S', 0.66, null, 0.84]],
      fish: { wn_eu_minnow: 6, wn_eu_bitterling: 6, wn_eu_gudgeon: 6, wn_eu_stone_loach: 2, sh_kr_snail: 2 }
    },
    {
      id: 'w_australia', group: 'world', icon: '🦘', color: '#38bdf8', stars: 2,
      level: { ko: '초보', en: 'Beginner', ja: '初心者' },
      title: { ko: '호주 레인보우피시·블루아이 수초 어항', en: 'Australian rainbowfish & blue-eyes in a planted tank', ja: 'オーストラリアのレインボーフィッシュとブルーアイの水草水槽' },
      desc: { ko: '호주 동부의 맑은 개울을 옮긴 어항입니다. 머레이 리버 레인보우피시가 넓은 가운데를 무리 지어 헤엄치고, 작은 퍼시픽 블루아이가 수면 가까이에서 지느러미를 펼쳐요. 경수를 좋아해, 물을 무르게 만드는 소일 대신 강모래를 깔았어요.', en: 'A clear creek from eastern Australia. Murray River rainbowfish school through the open middle and small Pacific blue-eyes flare their fins near the surface. Both like hard water, so the floor is river sand rather than a soil that softens it.', ja: 'オーストラリア東部の澄んだ小川を写した水槽。マレーリバー・レインボーフィッシュが広い中央を群れで泳ぎ、小さなパシフィック・ブルーアイが水面近くでヒレを広げます。硬水を好むので、水を軟らかくするソイルではなく川砂を敷きました。' },
      tips: { ko: ['레인보우피시는 넓게 헤엄치니 가운데를 비워 두세요', '수컷끼리 지느러미를 펼쳐 과시하는 건 정상이에요', '20°C 아래로 내려가지 않게 겨울에는 히터를 켜요'], en: ['Rainbowfish need swimming room — keep the middle open', 'Males flaring at each other is normal display', 'Run the heater in winter so it stays above 20°C'], ja: ['レインボーフィッシュは広く泳ぐので中央を空けます', 'オス同士がヒレを広げて誇示するのは正常です', '冬は20°Cを下回らないようヒーターを'] },
      cfg: { tankPresetId: 'tank90', substrateId: 'river_sand', substrateDepthCm: 4, substrateSlopeCm: 2, substrateShape: 'right', substrateShapeCm: 3, selectedFilterIds: ['eheim_2217'], heaterId: 'heater_25', lightId: 'basic_led', lightBrightness: 85, co2Mode: 'none', co2Bps: 1.5, airPumpId: 'gex_eair1500sb', liquidFert: true },
      hard: [['dw_root', 'M', 0.76, null, 0.62], ['st_river', 'M', 0.2, null, 0.57], ['st_river', 'S', 0.3, null, 0.63], ['st_seiryu', 'S', 0.62, null, 0.66]],
      plants: [['pl_vallisneria', 'M', 0.03, 0.14], ['pl_myriophyllum', 'M', 0.88, 0.97], ['pl_crypto_green', 'M', 0.4, 0.5], ['pl_hornwort', 'M', 0.64], ['pl_vallisneria', 'M', 0.5, 0.58, 0.12], ['pl_dwarf_sag', 'S', 0.08, 0.2, 0.84], ['pl_dwarf_sag', 'S', 0.5, 0.62, 0.88], ['pl_dwarf_sag', 'S', 0.3, 0.42, 0.9], ['pl_crypto_green', 'S', 0.68, null, 0.68], ['pl_vallisneria', 'M', 0.24, 0.3, 0.1]],
      fish: { wn_au_murray_rainbow: 6, wn_au_blue_eye: 8, sh_nerite: 2 }
    },
    // ---- biotope: one natural habitat each
    {
      id: 'b_amazon', group: 'biotope', icon: '🌴', color: '#f59e0b', stars: 3,
      level: { ko: '남미', en: 'South America', ja: '南米' },
      title: { ko: '아마존 블랙워터 지류', en: 'Amazon blackwater creek', ja: 'アマゾンのブラックウォーター支流' },
      desc: { ko: '숲에서 떨어진 낙엽과 가지가 바닥에 쌓이고, 타닌으로 물이 홍차색인 네그루강 지류예요. 카디널 테트라 떼가 뿌리 사이를 지나고, 수면 아래에는 펜슬피쉬가 떠 있고, 바닥에는 코리도라스와 아피스토가 낙엽을 뒤져요.', en: 'A Rio Negro side creek: fallen leaves and branches cover the floor and tannins turn the water tea-brown. Cardinal tetras shoal between the roots, pencilfish hover under the surface, while corydoras and an apisto pair pick through the litter.', ja: '森から落ちた葉や枝が底に積もり、タンニンで水が紅茶色のネグロ川支流です。カージナルテトラの群れが根の間を通り、水面下にはペンシルフィッシュが浮かび、底ではコリドラスとアピストが落ち葉を探ります。' },
      tips: { ko: ['낙엽은 몇 주마다 삭으니 조금씩 새로 넣어요', '조명은 약하게 — 원래 숲 그늘의 물이에요', '환수는 조금씩 자주, pH가 급히 변하지 않게'], en: ['Leaves break down in a few weeks — top them up little by little', 'Keep the light dim: this is water under forest shade', 'Small, frequent water changes so the pH never jumps'], ja: ['落ち葉は数週間で崩れるので少しずつ足す', '照明は弱く — 森の木陰の水です', '換水は少量をこまめに、pHを急変させない'] },
      cfg: { tankPresetId: 'tank60w', substrateId: 'river_sand', substrateDepthCm: 3, substrateSlopeCm: 0, substrateShape: 'left', substrateShapeCm: 3, selectedFilterIds: ['eheim_2213'], heaterId: 'heater_27', lightId: 'basic_led', lightBrightness: 40, co2Mode: 'none', co2Bps: 1.5, airPumpId: 'none', liquidFert: false },
      hard: [['dw_root', 'L', 0.36, null, 0.47], ['dw_mangrove', 'M', 0.76, null, 0.62], ['bio_leaf_litter', 'L', 0.3, null, 0.72], ['bio_leaf_litter', 'M', 0.62, null, 0.8], ['bio_catappa', 'M', 0.48, null, 0.66], ['bio_seed_pods', 'M', 0.88, null, 0.72], ['bio_twigs', 'M', 0.14, null, 0.8]],
      plants: [['pl_frogbit', 'S', 0.28], ['pl_salvinia', 'S', 0.7], ['pl_sword', 'M', 0.94]],
      fish: { tr_cardinal: 12, tr_pencilfish: 6, tr_cory_sterbai: 6, tr_apisto_agassizii: 2, tr_otocinclus: 4 }
    },
    {
      id: 'b_peat', group: 'biotope', icon: '🍂', color: '#f59e0b', stars: 2,
      level: { ko: '동남아', en: 'Southeast Asia', ja: '東南アジア' },
      title: { ko: '보르네오 이탄 습지', en: 'Borneo peat swamp', ja: 'ボルネオの泥炭湿地' },
      desc: { ko: '나무뿌리와 낙엽이 쌓인 얕고 잔잔한 숲속 물웅덩이예요. 손톱만 한 칠리 라스보라와 스파클링 구라미, 낙엽 밑을 파고드는 쿨리 로치가 함께 살아요. 크립토코리네가 그늘에서 자라요.', en: 'A shallow, still forest pool lined with roots and leaf litter. Tiny chili rasboras and sparkling gouramis share it with kuhli loaches that burrow under the leaves; cryptocorynes grow in the shade.', ja: '木の根と落ち葉が積もる浅く静かな森の水たまりです。小さなチリラスボラとピグミーグラミー、落ち葉の下に潜るクーリーローチが一緒に暮らし、クリプトコリネが木陰で育ちます。' },
      tips: { ko: ['물살은 거의 없게 — 스펀지 여과기가 알맞아요', '쿨리 로치는 틈으로 빠져나가니 뚜껑을 꼭', '작은 물고기라 먹이는 잘게 부숴서', '오토싱은 이 지역 생물이 아니라 이끼 청소용이에요'], en: ['Hardly any current — a sponge filter suits it', 'Kuhli loaches escape through gaps: keep a tight lid', 'Crush the food small for these tiny fish', 'The otocinclus are not from this region; they are there to clean up algae'], ja: ['水流はほぼ無しに — スポンジフィルター向き', 'クーリーローチはすき間から逃げるので蓋を', '小さな魚なので餌は細かく砕いて', 'オトシンはこの地域の魚ではなく、コケ掃除のために入れています'] },
      cfg: { tankPresetId: 'tank60', substrateId: 'river_sand', substrateDepthCm: 3, substrateSlopeCm: 0, substrateShape: 'right', substrateShapeCm: 2, selectedFilterIds: ['sponge_large'], heaterId: 'heater_25', lightId: 'basic_led', lightBrightness: 30, co2Mode: 'none', co2Bps: 1.5, airPumpId: 'none', liquidFert: false },
      hard: [['dw_branch', 'M', 0.66, null, 0.47], ['bio_bamboo', 'S', 0.92, null, 0.3], ['bio_leaf_litter', 'M', 0.3, null, 0.72], ['bio_leaf_litter', 'S', 0.56, null, 0.8], ['bio_twigs', 'S', 0.44, null, 0.66], ['bio_alder_cones', 'S', 0.16, null, 0.72], ['bio_catappa', 'S', 0.78, null, 0.8]],
      plants: [['pl_crypto', 'M', 0.12], ['pl_crypto_green', 'S', 0.24], ['pl_javafern', 'M', 0.7], ['pl_salvinia', 'S', 0.4], ['pl_crypto_balansae', 'M', 0.04, 0.12, 0.14], ['pl_crypto', 'S', 0.5, null, 0.75], ['pl_crypto_parva', 'S', 0.82, 0.9, 0.85], ['pl_crypto_parva', 'S', 0.28, 0.42, 0.88], ['pl_crypto_green', 'S', 0.6, null, 0.6], ['pl_crypto_balansae', 'M', 0.84, 0.9, 0.12]],
      fish: { tr_chili_rasbora: 10, tr_sparkling_gourami: 4, tr_kuhli: 6, tr_otocinclus: 2 }
    },
    {
      id: 'b_wafrica', group: 'biotope', icon: '🥥', color: '#f59e0b', stars: 3,
      level: { ko: '서아프리카', en: 'West Africa', ja: '西アフリカ' },
      title: { ko: '서아프리카 숲속 강', en: 'West African forest river', ja: '西アフリカの森の川' },
      desc: { ko: '나이지리아·콩고의 느린 숲속 강이에요. 돌과 뿌리에 아누비아스·볼비티스가 붙어 자라고, 크리벤시스 한 쌍이 동굴을 지키며, 콩고 테트라 떼가 넓은 물을 헤엄쳐요.', en: 'A slow forest river of Nigeria and the Congo basin. Anubias and bolbitis cling to stones and roots, a kribensis pair guards its cave and Congo tetras cruise the open water.', ja: 'ナイジェリアやコンゴのゆるやかな森の川です。石や根にアヌビアスやボルビティスが着生し、クリベンシスのペアが洞窟を守り、コンゴテトラの群れが広い水を泳ぎます。' },
      tips: { ko: ['크리벤시스는 동굴에 알을 낳아요 — 코코넛 껍질을 그대로 두세요', '번식기에는 바닥 근처 물고기를 쫓으니 수조를 넓게', '콩고 테트라는 넓은 유영 공간과 뚜껑이 필요해요', '달팽이는 이 지역 생물이 아니라 이끼 청소용이에요'], en: ['Kribensis spawn in caves — leave the coconut shells in place', 'They chase bottom fish while breeding: give them room', 'Congo tetras need open swimming space and a lid', 'The snails are not from this region; they are there to clean up algae'], ja: ['クリベンシスは洞窟に産卵 — ココナッツシェルターはそのままに', '繁殖期は底の魚を追うので広い水槽で', 'コンゴテトラには広い遊泳スペースと蓋が必要', '貝はこの地域の生き物ではなく、コケ掃除のために入れています'] },
      cfg: { tankPresetId: 'tank90', substrateId: 'river_sand', substrateDepthCm: 4, substrateSlopeCm: 0, substrateShape: 'left', substrateShapeCm: 3, selectedFilterIds: ['eheim_2217'], heaterId: 'heater_25', lightId: 'basic_led', lightBrightness: 55, co2Mode: 'none', co2Bps: 1.5, airPumpId: 'none', liquidFert: false },
      hard: [['dw_root', 'L', 0.32, null, 0.47], ['bio_cobble', 'L', 0.72, null, 0.42], ['bio_cobble', 'M', 0.86, null, 0.62], ['bio_coconut', 'M', 0.56, null, 0.36], ['bio_coconut', 'S', 0.12, null, 0.63], ['bio_pebbles', 'M', 0.46, null, 0.72], ['bio_leaf_litter', 'S', 0.22, null, 0.8]],
      plants: [['pl_anubias_barteri', 'M', 0.3], ['pl_anubias', 'M', 0.74], ['pl_bolbitis', 'M', 0.4], ['pl_tiger_lotus', 'M', 0.62], ['pl_vallisneria', 'M', 0.94, 0.98], ['pl_crinum', 'M', 0.5, null, 0.14], ['pl_vallisneria', 'M', 0.02, 0.08, 0.14], ['pl_anubias_barteri', 'M', 0.84, null, 0.55]],
      fish: { tr_kribensis: 2, tr_congo_tetra: 8, sh_nerite: 2 }
    },
    {
      id: 'b_malawi', group: 'biotope', icon: '🪨', color: '#f59e0b', stars: 3,
      level: { ko: '동아프리카', en: 'East Africa', ja: '東アフリカ' },
      title: { ko: '말라위 호수 암석 지대', en: 'Lake Malawi rocky shore', ja: 'マラウイ湖の岩場' },
      desc: { ko: '수초가 거의 없고 돌무더기와 모래뿐인, 물이 단단하고 알칼리성인 호숫가예요. 일렉트릭 옐로우가 돌 틈마다 자기 영역을 잡고, 옐로우테일 아세이 무리가 그 위 넓은 물을 헤엄쳐요. 산호사로 pH를 높게 유지해요.', en: 'A lake shore of rock piles and sand with almost no plants, and hard, alkaline water. Electric yellows each claim a crevice while a group of yellow-tail acei cruises the open water above. Coral sand keeps the pH high.', ja: '水草がほとんどなく、積み石と砂だけの、硬くアルカリ性の湖岸です。ラビドクロミス・イエローが岩のすき間ごとに縄張りを作り、イエローテールアセイの群れがその上の開けた水を泳ぎます。サンゴ砂でpHを高く保ちます。' },
      tips: { ko: ['돌은 유리에 직접 쌓지 말고 바닥에 단단히 — 시클리드가 모래를 파요', '틈새를 넉넉히 만들면 다툼이 줄어요', '수컷 1마리에 암컷 여러 마리가 안정적이에요', '달팽이는 이 지역 생물이 아니라 이끼 청소용이에요'], en: ['Seat the rocks firmly on the floor, not on loose sand — cichlids dig', 'Plenty of crevices means fewer fights', 'One male with several females keeps the peace', 'The snails are not from this region; they are there to clean up algae'], ja: ['石は砂の上でなく底にしっかり — シクリッドは砂を掘ります', 'すき間を多く作ると争いが減ります', 'オス1匹にメス複数が安定します', '貝はこの地域の生き物ではなく、コケ掃除のために入れています'] },
      cfg: { tankPresetId: 'tank90', substrateId: 'coral_sand', substrateDepthCm: 3, substrateSlopeCm: 0, substrateShape: 'flat', substrateShapeCm: 0, selectedFilterIds: ['eheim_2217'], heaterId: 'heater_25', lightId: 'basic_led', lightBrightness: 70, co2Mode: 'none', co2Bps: 1.5, airPumpId: 'gex_eair2000sb', liquidFert: false },
      hard: [['bio_rock_pile', 'L', 0.3, null, 0.47], ['bio_rock_pile', 'M', 0.74, null, 0.42], ['bio_cobble', 'L', 0.54, null, 0.57], ['bio_cobble', 'M', 0.92, null, 0.36], ['bio_pebbles', 'M', 0.1, null, 0.72]],
      plants: [['pl_anubias_barteri', 'M', 0.94]],
      fish: { tr_electric_yellow: 4, tr_acei: 4, sh_nerite: 2 }
    },
    {
      id: 'b_rapids', group: 'biotope', icon: '🌊', color: '#f59e0b', stars: 2,
      level: { ko: '동아시아', en: 'East Asia', ja: '東アジア' },
      title: { ko: '아시아 산골 급류', en: 'Asian hillstream rapids', ja: 'アジアの渓流' },
      desc: { ko: '차고 맑은 물이 둥근 돌 위를 빠르게 흐르는 산골 개울이에요. 힐스트림 로치가 돌에 붙어 이끼를 긁고, 화이트클라우드와 제브라 다니오가 물살을 거슬러 헤엄쳐요. 히터 없이 실내 온도로 길러요.', en: 'A mountain brook: cool, clear water racing over rounded stones. Hillstream loaches cling to the rocks and graze, while white clouds and zebra danios swim into the current. No heater — room temperature.', ja: '冷たく澄んだ水が丸い石の上を速く流れる山の小川です。ホンコンプレコが石に張り付いて苔を食べ、アカヒレとゼブラダニオが流れに向かって泳ぎます。ヒーターなし、室温で飼います。' },
      tips: { ko: ['수류 모터로 한쪽에서 반대쪽으로 흐름을 만들어요', '여름에 24°C를 넘으면 냉각팬을 달아요', '돌에 이끼가 끼게 두면 힐스트림 로치의 먹이가 돼요'], en: ['A wavemaker sets a current from one end to the other', 'Add a cooling fan if summer water passes 24°C', 'Let algae grow on the stones — it feeds the hillstream loaches'], ja: ['水流ポンプで片側から反対側への流れを作る', '夏に24°Cを超えるなら冷却ファンを', '石の苔はホンコンプレコの餌になります'] },
      cfg: { tankPresetId: 'tank60', substrateId: 'river_sand', substrateDepthCm: 3, substrateSlopeCm: 0, substrateShape: 'right', substrateShapeCm: 3, selectedFilterIds: ['eheim_2213'], heaterId: 'none', lightId: 'basic_led', lightBrightness: 50, co2Mode: 'none', co2Bps: 1.5, airPumpId: 'gex_eair1500sb', liquidFert: false, wavePumpId: 'koralia_nano_240' },
      hard: [['bio_cobble', 'L', 0.7, null, 0.47], ['bio_cobble', 'M', 0.34, null, 0.42], ['st_river', 'M', 0.86, null, 0.6], ['bio_gravel_pile', 'M', 0.5, null, 0.72], ['bio_pebbles', 'M', 0.16, null, 0.8], ['bio_pebbles', 'S', 0.6, null, 0.66]],
      plants: [['pl_vallisneria_spiralis', 'M', 0.93, 0.98], ['pl_javafern', 'S', 0.74], ['pl_moss', 'S', 0.36]],
      fish: { tr_hillstream: 4, tr_white_cloud: 8, tr_zebra_danio: 6 }
    },
    {
      id: 't_starter', group: 'turtle', icon: '🐢', color: '#4ade80', stars: 1,
      level: { ko: '입문', en: 'First turtle', ja: '入門' },
      title: { ko: '커먼 머스크 한 마리 (2자 수조)', en: 'One common musk turtle (60cm)', ja: 'ニオイガメ1匹（60cm）' },
      desc: { ko: '다 커도 10~12cm라 2자 수조로 평생 키울 수 있는 대표 입문종. 수위 80%에 수조 위 상단 육지를 올려 계단으로 오르내려요.', en: 'Stays 10–12cm, a 60cm tank lasts a lifetime. 80% water with an above-tank topper and ramp.', ja: '成体でも10〜12cmで60cm水槽で一生。水位80%、上部陸地とスロープ。' },
      tips: { ko: ['수위는 80% 정도', '스팟 램프 아래 육지는 30~32°C', '먹이는 이틀에 한 번, 5분 안에 먹을 양'], en: ['Water around 80%', '30–32°C under the spot lamp', 'Feed every other day, what is eaten in 5 min'], ja: ['水位は80%程度', 'スポット下は30〜32°C', '餌は2日に1回、5分で食べる量'] },
      cfg: { tankPresetId: 'tank60', substrateId: 'river_sand', substrateDepthCm: 2, substrateSlopeCm: 0, selectedFilterIds: ['eheim_2213'], heaterId: 'heater_25', lightId: 'track_spot3', lightBrightness: 20, co2Mode: 'none', co2Bps: 1.5, airPumpId: 'none', baskLampId: 'bask_spot_uvb', liquidFert: false, waterLevel: 0.8 },
      hard: [['tt_topper', 'M', 0.8], ['tt_hide', 'M', 0.3, null, 0.42]],
      plants: [],
      fish: { tt_common_musk: 1 }
    },
    {
      id: 't_beginner', group: 'turtle', icon: '🐢', color: '#38bdf8', stars: 2,
      level: { ko: '초보', en: 'Beginner', ja: '初心者' },
      title: { ko: '2자 광폭 레이저백 수조', en: '60cm wide razorback tank', ja: '60ワイド カブトニオイガメ水槽' },
      desc: { ko: '등이 지붕처럼 솟은 레이저백 머스크. 15cm 정도로 크고 물속 생활을 좋아해서 깊이 있는 광폭 수조에 유목·은신처와 상단 육지를 넣었어요.', en: 'Razorback musk (~15cm) loves the water: deeper 60cm wide tank with wood, a hide and a topper.', ja: '屋根型の甲羅のカブトニオイガメ（約15cm）。深めの60ワイドに流木・隠れ家・上部陸地。' },
      tips: { ko: ['유목을 타고 숨 쉬러 올라와요', '수위 80%, 육지는 계단으로 연결', '주 1회 30% 환수, 여과재 자주 헹굼'], en: ['Climbs wood to breathe', '80% water, land reached by the ramp', 'Weekly 30% water change'], ja: ['流木を伝って呼吸に上がる', '水位80%、陸地はスロープで', '週1回30%換水'] },
      cfg: { tankPresetId: 'tank60w', substrateId: 'river_sand', substrateDepthCm: 2, substrateSlopeCm: 0, selectedFilterIds: ['eheim_2217'], heaterId: 'heater_25', lightId: 'track_spot3', lightBrightness: 40, co2Mode: 'none', co2Bps: 1.5, airPumpId: 'none', baskLampId: 'bask_spot_uvb', liquidFert: false, waterLevel: 0.8 },
      hard: [['tt_topper', 'M', 0.8], ['dw_root', 'M', 0.42, null, 0.42], ['tt_hide', 'M', 0.16, null, 0.57]],
      plants: [],
      fish: { tt_razorback: 1 }
    },
    {
      id: 't_intermediate', group: 'turtle', icon: '🐢', color: '#fbbf24', stars: 3,
      level: { ko: '중수', en: 'Intermediate', ja: '中級' },
      title: { ko: '3자 테라핀 기수 수조', en: '90cm brackish terrapin tank', ja: '90cm キスイガメ汽水水槽' },
      desc: { ko: '하구에 사는 다이아몬드백 테라핀(수컷·소형 개체 기준). 기수를 맞추고 산호사로 약알칼리를 유지하며, 상단 육지에서 일광욕해요.', en: 'Diamondback terrapin (male / smaller adult): brackish water, coral sand, above-tank topper.', ja: 'キスイガメ（オス・小型個体）。汽水とサンゴ砂、上部陸地で日光浴。' },
      tips: { ko: ['해수염으로 비중 1.005~1.012', '수위 80%, 환수할 때도 같은 염도', '암컷은 20cm 넘게 커서 4자 이상 권장'], en: ['Marine salt to SG 1.005–1.012', '80% water; match salinity at water changes', 'Females exceed 20cm — 120cm+ tank'], ja: ['海水の素で比重1.005〜1.012', '水位80%、換水時も同じ塩分', 'メスは20cm超、120cm以上推奨'] },
      cfg: { tankPresetId: 'tank90', substrateId: 'coral_sand', substrateDepthCm: 2, substrateSlopeCm: 0, selectedFilterIds: ['eheim_2217'], heaterId: 'heater_25', lightId: 'track_spot3', lightBrightness: 40, co2Mode: 'none', co2Bps: 1.5, airPumpId: 'none', baskLampId: 'bask_spot_uvb', liquidFert: false, waterLevel: 0.8 },
      hard: [['tt_topper', 'M', 0.78], ['st_white', 'M', 0.32, null, 0.42]],
      plants: [],
      fish: { tt_terrapin: 1 }
    },
    {
      id: 't_advanced', group: 'turtle', icon: '🐢', color: '#f472b6', stars: 4,
      level: { ko: '고수', en: 'Advanced', ja: '上級' },
      title: { ko: '150 테라핀 섬프 수조 (상단 육지)', en: '150cm terrapin sump tank with topper', ja: '150cm キスイガメ オーバーフロー水槽（上部陸地）' },
      desc: { ko: '다 큰 암컷 테라핀까지 키울 수 있는 150×60×60 섬프 수조. 수위 80%, 수조 위 아크릴 육지에서 UVB 일체형 램프로 일광욕하고 섬프로 물을 깨끗하게 유지해요.', en: '150×60×60 sump tank for adult female terrapins: 80% water, acrylic topper under an all-in-one UVB lamp.', ja: '成体メスまで飼える150×60×60のオーバーフロー水槽。水位80%、上部アクリル陸地とUVB一体型ランプ。' },
      tips: { ko: ['수위 80%, 거북이 육지 난간을 넘지 못하는지 확인해요', '해수염으로 비중 1.005~1.012, 염분계로 확인', '섬프 덕분에 물이 깨끗하고 환수도 쉬워요'], en: ['80% water; check the turtle can\'t climb over the topper\'s edge', 'Marine salt to SG 1.005–1.012', 'Sump keeps water clean, easy changes'], ja: ['水位80%。カメが陸地の縁を越えられないか確認を', '比重1.005〜1.012', 'オーバーフローで水がきれい'] },
      cfg: { tankPresetId: 'tank150', substrateId: 'coral_sand', substrateDepthCm: 2, substrateSlopeCm: 0, selectedFilterIds: ['sump_system'], heaterId: 'heater_25', lightId: 'track_spot5', lightBrightness: 40, co2Mode: 'none', co2Bps: 1.5, airPumpId: 'none', baskLampId: 'bask_mvb', liquidFert: false, waterLevel: 0.8 },
      hard: [['tt_topper', 'L', 0.76], ['st_white', 'M', 0.36, null, 0.42]],
      plants: [],
      fish: { tt_terrapin: 1 }
    },
    // ---- value: common inexpensive gear, a few fast-growing plants, and animals that live well with just that
    {
      id: 'v_shrimp', group: 'value', icon: '🦐', color: '#34d399', stars: 1,
      level: { ko: '입문', en: 'First tank', ja: '入門' },
      title: { ko: '30큐브 체리새우 — 히터 없이', en: '30cm cube of cherry shrimp — no heater', ja: '30キューブのチェリーシュリンプ — ヒーターなし' },
      desc: { ko: '작은 수조, 스펀지 여과기, 기본 LED만으로 시작해요. 체리새우는 실내 온도(18~26°C)에서 지내고 이끼와 남은 먹이를 먹어 먹이 값도 거의 안 들어요.', en: 'A small tank, a sponge filter and a basic LED are all it takes. Cherry shrimp live at room temperature (18–26°C) and graze algae and leftovers, so food costs next to nothing.', ja: '小さな水槽、スポンジフィルター、基本のLEDだけで始められます。チェリーシュリンプは室温（18〜26°C）で暮らし、コケや残り餌を食べるので餌代もほとんどかかりません。' },
      tips: { ko: ['10마리로 시작해도 금방 늘어나요', '물잡이가 끝난 뒤(4주 이상) 넣어요', '겨울에 방이 18°C 아래로 내려가면 히터가 필요해요'], en: ['Start with 10 — they multiply quickly', 'Add them once the tank has cycled (4+ weeks)', 'If the room drops below 18°C in winter, a heater is needed'], ja: ['10匹から始めてもすぐ増える', '立ち上げが済んでから（4週間以上）入れる', '冬に部屋が18°Cを下回るならヒーターが必要'] },
      cfg: { tankPresetId: 'nano30', substrateId: 'black_sand', substrateDepthCm: 3, substrateSlopeCm: 0, substrateShape: 'left', substrateShapeCm: 2, selectedFilterIds: ['sponge_twin'], heaterId: 'none', lightId: 'basic_led', lightBrightness: 45, co2Mode: 'none', co2Bps: 1.5, airPumpId: 'none', liquidFert: false },
      hard: [['dw_cholla', 'S', 0.6, null, 0.55]],
      plants: [['pl_moss', 'S', 0.6], ['pl_hornwort', 'M', 0.14], ['pl_egeria', 'M', 0.3, null, 0.14], ['pl_crypto', 'M', 0.84, null, 0.4], ['pl_frogbit', 'S', 0.4]],
      fish: { sh_cherry: 10 }
    },
    {
      id: 'v_betta', group: 'value', icon: '🐠', color: '#34d399', stars: 1,
      level: { ko: '입문', en: 'First tank', ja: '入門' },
      title: { ko: '30큐브 베타 한 마리', en: '30cm cube for a single betta', ja: '30キューブにベタ1匹' },
      desc: { ko: '베타 한 마리는 작은 수조와 약한 물살이면 충분해요. 돈은 히터에 쓰고, 여과기·조명·수초는 기본으로 줄였어요.', en: 'One betta is happy with a small tank and gentle water. The money goes into the heater; filter, light and plants are kept basic.', ja: 'ベタ1匹なら小さな水槽と弱い水流で十分。お金はヒーターにかけ、フィルター・照明・水草は基本だけにしました。' },
      tips: { ko: ['뛰어오르니 뚜껑을 덮어 주세요', '수컷은 한 수조에 한 마리만', '쉴 수 있게 잎이 넓은 수초를 하나는 넣어 주세요'], en: ['They jump — use a lid', 'Only one male per tank', 'Keep at least one broad-leaved plant as a resting place'], ja: ['飛び出すのでフタを', 'オスは1水槽に1匹だけ', '休めるように葉の広い水草を1つは入れて'] },
      cfg: { tankPresetId: 'nano30', substrateId: 'black_sand', substrateDepthCm: 3, substrateSlopeCm: 0, substrateShape: 'right', substrateShapeCm: 2, selectedFilterIds: ['sponge_twin'], heaterId: 'heater_25', lightId: 'basic_led', lightBrightness: 45, co2Mode: 'none', co2Bps: 1.5, airPumpId: 'none', liquidFert: false },
      hard: [['st_river', 'S', 0.36, null, 0.6]],
      plants: [['pl_anubias', 'M', 0.64, null, 0.5], ['pl_hornwort', 'M', 0.88], ['pl_water_sprite', 'M', 0.14, null, 0.2], ['pl_frogbit', 'S', 0.5]],
      fish: { tr_betta: 1 }
    },
    {
      id: 'v_guppy', group: 'value', icon: '🐟', color: '#34d399', stars: 1,
      level: { ko: '입문', en: 'First tank', ja: '入門' },
      title: { ko: '45cm 구피 어항', en: '45cm guppy tank', ja: '45cm グッピー水槽' },
      desc: { ko: '값이 싸고 튼튼한 구피로 꾸민 어항이에요. 몇 줄기만 사도 금방 무성해지는 붕어마름과 아나카리스를 심어, 수초 값도 아꼈어요.', en: 'Guppies are inexpensive and hardy. Hornwort and egeria fill in from just a few stems, which saves on plants too.', ja: '安くて丈夫なグッピーの水槽。数本買うだけですぐ茂るマツモとアナカリスで、水草代も節約しました。' },
      tips: { ko: ['암수를 함께 두면 금방 늘어나요 — 수컷만 기르면 수가 그대로예요', '웃자란 수초는 잘라서 다시 심으면 돼요', '주 1회 1/4 환수'], en: ['Males and females together multiply fast — males only keeps the number steady', 'Trim overgrown stems and replant the cuttings', 'Change 1/4 of the water weekly'], ja: ['雌雄一緒だとすぐ増える — オスだけなら数は増えない', '伸びすぎた水草は切って挿し戻せばOK', '週1回1/4換水'] },
      cfg: { tankPresetId: 'tank45', substrateId: 'river_sand', substrateDepthCm: 3, substrateSlopeCm: 0, substrateShape: 'left', substrateShapeCm: 2, selectedFilterIds: ['sponge_twin'], heaterId: 'heater_25', lightId: 'basic_led', lightBrightness: 55, co2Mode: 'none', co2Bps: 1.5, airPumpId: 'none', liquidFert: false },
      hard: [['st_river', 'M', 0.36, null, 0.5]],
      plants: [['pl_hornwort', 'M', 0.06, 0.16], ['pl_egeria', 'M', 0.8, 0.92, 0.14], ['pl_vallisneria', 'M', 0.62, null, 0.12], ['pl_crypto', 'M', 0.52, null, 0.45], ['pl_frogbit', 'S', 0.3]],
      fish: { tr_guppy_fancy: 6 }
    },
    {
      id: 'v_neon', group: 'value', icon: '🌿', color: '#34d399', stars: 2,
      level: { ko: '초보', en: 'Beginner', ja: '初心者' },
      title: { ko: '60cm 네온테트라 + 코리도라스', en: '60cm neon tetras & Corydoras', ja: '60cm ネオンテトラ＋コリドラス' },
      desc: { ko: '가장 흔한 규격인 2자 수조에 스펀지 여과기와 기본 LED를 달았어요. 수초 전용 조명과 걸이식 여과기를 쓴 초보 세팅보다 비용을 줄이면서 군영은 그대로 즐겨요.', en: 'The common 60cm tank with a sponge filter and a basic LED. It costs less than the beginner setup with its plant light and hang-on filter, and the school is just as lovely.', ja: '最も一般的な60cm規格水槽にスポンジフィルターと基本のLED。水草用ライトと外掛けフィルターを使う初心者セットより費用を抑えつつ、群泳はそのまま楽しめます。' },
      tips: { ko: ['네온테트라는 10마리 이상 모여야 안정돼요', '흔한 규격이라 중고 수조도 구하기 쉬워요', '주 1회 1/3 환수, 바닥 먹이도 조금'], en: ['Neons settle in groups of 10 or more', 'A common size, so second-hand tanks are easy to find', 'Change 1/3 of the water weekly; add a little bottom food'], ja: ['ネオンは10匹以上で落ち着く', '一般的なサイズなので中古水槽も見つけやすい', '週1回1/3換水、沈下性の餌も少し'] },
      cfg: { tankPresetId: 'tank60', substrateId: 'black_sand', substrateDepthCm: 3, substrateSlopeCm: 0, substrateShape: 'left', substrateShapeCm: 3, selectedFilterIds: ['sponge_large'], heaterId: 'heater_25', lightId: 'basic_led', lightBrightness: 70, co2Mode: 'none', co2Bps: 1.5, airPumpId: 'none', liquidFert: false },
      hard: [['dw_branch', 'M', 0.382, null, 0.47]],
      plants: [['pl_vallisneria', 'M', 0.05, 0.13], ['pl_egeria', 'M', 0.84, 0.95, 0.14], ['pl_javafern', 'M', 0.4], ['pl_crypto', 'M', 0.24, null, 0.5], ['pl_crypto', 'M', 0.68, null, 0.42], ['pl_hornwort', 'M', 0.56, null, 0.1], ['pl_frogbit', 'S', 0.7]],
      fish: { tr_neon: 12, tr_cory_bronze: 5 }
    }
  ];

  // the categories of recommended setups, in the order the picker lists them
  const PRESET_GROUPS = [
    { id: 'fish', icon: '🐠', name: { ko: '열대어항', en: 'Tropical tank', ja: '熱帯魚水槽' } },
    { id: 'value', icon: '💰', name: { ko: '가성비 세팅', en: 'Budget-friendly', ja: 'コスパ重視' }, words: '저렴한 싼 저가 절약 예산 가격 cheap low-cost inexpensive affordable 安い 格安 節約 予算' },
    { id: 'native', icon: '🏞️', name: { ko: '한국 토종어항', en: 'Korean natives', ja: '韓国の在来魚水槽' } },
    { id: 'world', icon: '🌏', name: { ko: '해외 토종어항', en: 'World natives', ja: '海外の在来魚水槽' } },
    { id: 'biotope', icon: '🌍', name: { ko: '비오톱', en: 'Biotope', ja: 'ビオトープ' } },
    { id: 'turtle', icon: '🐢', name: { ko: '거북이항', en: 'Turtle tank', ja: 'カメ水槽' } }
  ];

  const exported = { SETUP_PRESETS, PRESET_GROUPS };
  Object.assign(SJ, exported);
  if (typeof module !== 'undefined' && module.exports) module.exports = exported;
})(typeof window !== 'undefined' ? window : globalThis);
