p='/home/user/aquaplanner/index.html'
s=open(p).read()
a=s.index("        {\n          id: 'starter', icon:")
b=s.index("        {\n          id: 't_starter',")
P=r"""        // ---- 1 입문: survives cycling hiccups and beginner mistakes, eats ordinary food
        {
          id: 'starter', icon: '🌱', color: '#4ade80', stars: 1,
          level: { ko: '입문', en: 'First tank', ja: '入門' },
          title: { ko: '히터 없는 튼튼 어항 — 제브라 다니오·화이트 클라우드', en: 'No-heater hardy tank — zebra danios & white clouds', ja: 'ヒーターなしの丈夫な水槽 — ゼブラダニオ・アカヒレ' },
          desc: { ko: '수온·수질 적응력이 뛰어나 물잡이 직후에도 잘 버티는 두 종으로, 실내 온도(18~24°C)에서 히터 없이 기릅니다. 스펀지 여과기와 CO₂ 없이 자라는 수초만 썼어요.', en: 'Two species that shrug off temperature and water swings, even just after cycling, kept at room temperature (18–24°C) without a heater; sponge filter and plants that need no CO₂.', ja: '水温・水質の変化に強く立ち上げ直後でも丈夫な2種を、ヒーターなしの室温（18〜24°C）で。スポンジフィルターとCO₂不要の水草だけ。' },
          tips: { ko: ['제브라 다니오는 활동량이 많아 뛰어오르니 뚜껑을 덮어 주세요', '화이트 클라우드는 5마리 이상 모이면 발색이 살아나요', '주 1회 1/4 환수, 먹이는 2분 안에 먹을 만큼'], en: ['Zebra danios are lively jumpers — use a lid', 'White clouds colour up in groups of 5+', 'Change 1/4 of the water weekly; feed what is eaten in 2 min'], ja: ['ゼブラダニオは活発で飛び出すのでフタを', 'アカヒレは5匹以上の群れで発色が良くなる', '週1回1/4換水、餌は2分で食べきる量'] },
          cfg: { tankPresetId: 'tank45', substrateId: 'black_sand', substrateDepthCm: 3, substrateSlopeCm: 0, selectedFilterIds: ['sponge_twin'], heaterId: 'none', lightId: 'basic_led', lightBrightness: 70, co2Mode: 'none', co2Bps: 1.5, airPumpId: 'gex_eair1500sb', liquidFert: false },
          hard: [['st_river', 'M', 0.30], ['st_river', 'S', 0.62], ['dc_moss_ball', 'S', 0.78]],
          plants: [['pl_anubias', 'M', 0.36], ['pl_javafern', 'M', 0.20], ['pl_vallisneria', 'M', 0.90], ['pl_hornwort', 'M', 0.08], ['pl_frogbit', 'S', 0.55]],
          fish: { tr_zebra_danio: 6, tr_white_cloud: 8 }
        },
        {
          id: 'starter_live', icon: '🐣', color: '#4ade80', stars: 1,
          level: { ko: '입문', en: 'First tank', ja: '入門' },
          title: { ko: '구피·플래티·몰리 새끼 낳는 어항', en: 'Guppies, platies & mollies — a breeding first tank', ja: 'グッピー・プラティ・モーリーの繁殖水槽' },
          desc: { ko: '번식이 쉽고 온순한 난태생어 어항입니다. 플래티·몰리는 이끼와 찌꺼기도 조금씩 먹고, 촘촘한 수초가 갓 태어난 새끼의 은신처가 돼요. 약알칼리 물을 좋아해 강모래를 깔았어요.', en: 'Gentle, easy-breeding livebearers. Platies and mollies graze some algae and leftovers, and dense plants hide the newborns. River sand keeps the water slightly alkaline, as they like.', ja: '繁殖が簡単でおとなしい卵胎生魚の水槽。プラティ・モーリーはコケや残り餌も少し食べ、茂った水草が稚魚の隠れ家に。弱アルカリを好むので川砂を使用。' },
          tips: { ko: ['금방 늘어나니 암수를 나누거나 수컷 1 : 암컷 2~3로', '모스·혼와트·부상초를 넉넉히 두면 새끼가 많이 살아남아요', '스펀지 여과기는 새끼가 빨려 들어가지 않아요'], en: ['They multiply fast — separate the sexes or keep 1 male to 2–3 females', 'Plenty of moss, hornwort and floaters means more fry survive', 'A sponge filter won\'t suck in the fry'], ja: ['すぐ増えるので雌雄を分けるか オス1：メス2〜3に', 'モス・マツモ・浮草を多めにすると稚魚が生き残る', 'スポンジフィルターは稚魚を吸い込まない'] },
          cfg: { tankPresetId: 'tank60', substrateId: 'river_sand', substrateDepthCm: 3, substrateSlopeCm: 0, selectedFilterIds: ['sponge_twin'], heaterId: 'heater_25', lightId: 'basic_led', lightBrightness: 70, co2Mode: 'none', co2Bps: 1.5, airPumpId: 'gex_eair1500sb', liquidFert: false },
          hard: [['dw_branch', 'M', 0.34], ['st_river', 'S', 0.62]],
          plants: [['pl_moss', 'S', 0.40], ['pl_hornwort', 'M', 0.08], ['pl_hornwort', 'M', 0.16], ['pl_water_sprite', 'M', 0.86], ['pl_anubias', 'M', 0.56], ['pl_frogbit', 'S', 0.30], ['pl_salvinia', 'S', 0.72]],
          fish: { tr_guppy_fancy: 6, tr_platy: 4, tr_black_molly: 3 }
        },
        // ---- 2 초보: keep 24–26°C and a weekly partial water change
        {
          id: 'beginner', icon: '🌿', color: '#38bdf8', stars: 2,
          level: { ko: '초보', en: 'Beginner', ja: '初心者' },
          title: { ko: '네온·카디널 군영 + 코리도라스 수초항', en: 'Neon & cardinal school with Corydoras', ja: 'ネオン・カージナルの群泳＋コリドラス' },
          desc: { ko: '파랑·빨강이 대비되는 테트라 군영은 수초 어항의 정석이에요. 바닥은 코리도라스 수염이 다치지 않도록 고운 흑사, CO₂ 없이 자라는 수초로 꾸몄어요.', en: 'A blue-and-red tetra school is the classic planted tank. Fine black sand protects the Corydoras\' barbels; plants grow without CO₂.', ja: '青と赤のテトラの群泳は水草水槽の定番。コリドラスのヒゲを守る細かい黒砂、CO₂不要の水草で。' },
          tips: { ko: ['테트라는 10마리 이상일 때 가장 아름다워요', '수온 24~26°C, 주 1회 1/3 환수', '코리도라스는 가라앉은 먹이를 먹으니 바닥 먹이도 조금'], en: ['Tetras look best in groups of 10+', '24–26°C, change 1/3 of the water weekly', 'Corydoras eat what sinks — add a little bottom food'], ja: ['テトラは10匹以上で最も美しい', '水温24〜26°C、週1回1/3換水', 'コリドラスは沈んだ餌を食べるので沈下性も少し'] },
          cfg: { tankPresetId: 'tank60', substrateId: 'black_sand', substrateDepthCm: 4, substrateSlopeCm: 1, selectedFilterIds: ['hob_filter'], heaterId: 'heater_25', lightId: 'wrgb_plant', lightBrightness: 70, co2Mode: 'none', co2Bps: 1.5, airPumpId: 'none', liquidFert: true },
          hard: [['dw_branch', 'M', 0.40], ['st_river', 'S', 0.26], ['st_river', 'S', 0.58]],
          plants: [['pl_dwarf_sag', 'S', 0.48], ['pl_dwarf_sag', 'S', 0.66], ['pl_crypto', 'M', 0.30], ['pl_anubias_barteri', 'M', 0.42], ['pl_vallisneria', 'M', 0.10], ['pl_vallisneria', 'M', 0.88], ['pl_hygrophila', 'M', 0.78], ['pl_salvinia', 'S', 0.60]],
          fish: { tr_neon: 12, tr_cardinal: 10, tr_cory_bronze: 3, tr_cory_albino: 3 }
        },
        {
          id: 'beginner_betta', icon: '🐠', color: '#38bdf8', stars: 2,
          level: { ko: '초보', en: 'Beginner', ja: '初心者' },
          title: { ko: '베타 + 안시 잔잔한 어항', en: 'Betta with bristlenose plecos — a calm tank', ja: 'ベタ＋ブッシープレコの静かな水槽' },
          desc: { ko: '라비린스 기관으로 공기를 들이마시는 베타는 물살이 약한 어항을 좋아해요. 벽면 이끼는 안시가 청소하고, 유목과 산란통을 넣어 안시 번식도 경험할 수 있어요.', en: 'Bettas breathe air with their labyrinth organ and like gentle water. Bristlenose plecos clean the glass, and wood plus a breeding cave let them breed.', ja: 'ラビリンス器官で空気を吸うベタは弱い水流を好みます。壁面のコケはブッシープレコが掃除し、流木と産卵筒で繁殖も体験できます。' },
          tips: { ko: ['베타 수컷은 수컷끼리 함께 기를 수 없어요(1마리만)', '스펀지 여과기로 물살을 약하게', '안시는 유목을 갉아 먹으니 유목을 꼭 넣어 주세요'], en: ['Only one male betta per tank', 'Sponge filter keeps the flow gentle', 'Plecos rasp on wood — include driftwood'], ja: ['ベタのオス同士は一緒に飼えない（1匹だけ）', 'スポンジフィルターで水流を弱く', 'プレコは流木をかじるので流木を必ず'] },
          cfg: { tankPresetId: 'tank60', substrateId: 'black_sand', substrateDepthCm: 3, substrateSlopeCm: 0, selectedFilterIds: ['sponge_twin'], heaterId: 'heater_27', lightId: 'wrgb_plant', lightBrightness: 60, co2Mode: 'none', co2Bps: 1.5, airPumpId: 'gex_eair1500sb', liquidFert: false },
          hard: [['dw_root', 'M', 0.34], ['dc_pleco_cave', 'M', 0.66]],
          plants: [['pl_anubias', 'M', 0.20], ['pl_javafern', 'M', 0.46], ['pl_crypto', 'M', 0.80], ['pl_water_sprite', 'M', 0.90], ['pl_frogbit', 'S', 0.40], ['pl_salvinia', 'S', 0.62]],
          fish: { tr_betta: 1, tr_ancistrus: 2 }
        },
        // ---- 3 중수: specific water parameters, picky eaters, territory
        {
          id: 'intermediate', icon: '🪨', color: '#fbbf24', stars: 3,
          level: { ko: '중수', en: 'Intermediate', ja: '中級' },
          title: { ko: '라미레지 약산성 수초항 + 오토싱·야마토', en: 'Rams in soft acidic water, with otos & Amanos', ja: 'ラミレジィの弱酸性水草水槽＋オトシン・ヤマト' },
          desc: { ko: '저먼 블루·일렉트릭 블루 람은 발색이 화려한 소형 시클리드지만 수질 악화와 급변에 민감해요. 영양소일로 약산성을 만들고 외부여과기·27°C 히터로 깨끗하고 따뜻한 물을 유지해요.', en: 'German blue and electric blue rams are stunning dwarf cichlids but sensitive to dirty water and sudden changes. Nutrient soil keeps it acidic; a canister and a 27°C heater keep it clean and warm.', ja: 'ジャーマン・エレクトリックブルーのラムは発色が美しい小型シクリッドですが、水質悪化や急変に敏感。ソイルで弱酸性、外部フィルターと27°Cヒーターで清潔で温かい水に。' },
          tips: { ko: ['람은 은신처(유목·돌)를 넉넉히, 질산염은 20ppm 이하로', '오토싱·야마토는 점적으로 1~2시간 천천히 물맞댐', '먹이는 냉동·소형 알갱이를 나눠서'], en: ['Give rams plenty of cover; keep nitrate under 20 ppm', 'Drip-acclimate otos and Amanos over 1–2 h', 'Feed frozen and small pellets in small portions'], ja: ['ラムには隠れ家（流木・石）を多めに、硝酸塩は20ppm以下', 'オトシン・ヤマトは点滴で1〜2時間かけて水合わせ', '餌は冷凍と小粒を少しずつ'] },
          cfg: { tankPresetId: 'tank60w', substrateId: 'aqua_soil', substrateDepthCm: 6, substrateSlopeCm: 4, selectedFilterIds: ['eheim_2213'], heaterId: 'heater_27', lightId: 'chihiros_wrgb2_60', lightBrightness: 75, co2Mode: 'diy', co2Bps: 1.0, airPumpId: 'none', liquidFert: true },
          hard: [['dw_bonsai', 'M', 0.38], ['st_seiryu', 'M', 0.24], ['st_seiryu', 'S', 0.56], ['dw_root', 'S', 0.74]],
          plants: [['pl_monte', 'S', 0.44], ['pl_monte', 'S', 0.60], ['pl_staurogyne', 'S', 0.30], ['pl_christmas_moss', 'S', 0.38], ['pl_buce', 'S', 0.56], ['pl_rotala', 'M', 0.86], ['pl_rotala', 'M', 0.08], ['pl_ludwigia', 'M', 0.94], ['pl_crypto_green', 'M', 0.16]],
          fish: { tr_ramirezi: 2, tr_ram_electric_blue: 2, tr_cardinal: 12, tr_otocinclus: 5, sh_amano: 6 }
        },
        {
          id: 'intermediate_angel', icon: '🐟', color: '#fbbf24', stars: 3,
          level: { ko: '중수', en: 'Intermediate', ja: '中級' },
          title: { ko: '엔젤피쉬 3자 아마존 어항', en: 'Angelfish in a 90cm Amazon tank', ja: 'エンゼルフィッシュの90cmアマゾン水槽' },
          desc: { ko: '우아한 엔젤피쉬는 빨리 자라 커지고, 다 자라면 네온 같은 작은 테트라를 잡아먹어요. 그래서 바닥은 코리도라스, 벽면은 안시처럼 몸집이 있는 종과 함께 넉넉한 3자 수조에 길러요.', en: 'Elegant angelfish grow fast and, once grown, eat small tetras like neons — so they share a roomy 90cm tank with sturdier Corydoras on the bottom and a bristlenose on the glass.', ja: '優雅なエンゼルは成長が早く大きくなり、成魚はネオンなど小型テトラを食べます。底にコリドラス、壁にプレコと、体格のある種と広い90cmで。' },
          tips: { ko: ['키가 큰 수초(아마존 소드·발리스)로 위아래 공간을 살려요', '작은 테트라·새우와는 합사하지 않아요', '어릴 때 4~6마리 함께 키우면 짝을 지어요'], en: ['Tall plants (Amazon sword, Vallisneria) use the height', 'No small tetras or shrimp with them', 'Raise 4–6 young together and they pair off'], ja: ['背の高い水草（アマゾンソード・バリスネリア）で高さを活かす', '小型テトラやエビとは混泳させない', '幼魚を4〜6匹一緒に育てるとペアになる'] },
          cfg: { tankPresetId: 'tank90', substrateId: 'river_sand', substrateDepthCm: 5, substrateSlopeCm: 2, selectedFilterIds: ['eheim_2217'], heaterId: 'heater_27', lightId: 'ada_solar_rgb', lightBrightness: 70, co2Mode: 'none', co2Bps: 1.5, airPumpId: 'none', liquidFert: true },
          hard: [['dw_root', 'L', 0.30], ['dw_branch', 'M', 0.70]],
          plants: [['pl_sword', 'L', 0.48], ['pl_sword', 'M', 0.62], ['pl_vallisneria', 'M', 0.06], ['pl_vallisneria', 'M', 0.14], ['pl_vallisneria_spiralis', 'M', 0.90], ['pl_echinodorus_ozelot', 'M', 0.80], ['pl_crypto', 'M', 0.36], ['pl_tiger_lotus', 'M', 0.22]],
          fish: { tr_angelfish: 4, tr_cory_bronze: 6, tr_ancistrus: 1 }
        },
        {
          id: 'intermediate_guppy', icon: '🧬', color: '#fbbf24', stars: 3,
          level: { ko: '중수', en: 'Intermediate', ja: '中級' },
          title: { ko: '고정구피 품종 어항 (알비노 풀레드)', en: 'A pure-strain guppy tank (Albino Full Red)', ja: '固定グッピーの品種水槽（アルビノフルレッド）' },
          desc: { ko: '고정구피는 근친 교배로 형질을 고정해 막구피보다 면역력이 약해요. 한 품종만 따로 길러 형질을 지키고, 수온을 일정하게, 빛에 약한 알비노를 위해 조명은 약하게 맞췄어요.', en: 'Fixed-strain guppies are inbred to hold their looks and are less hardy than mixed guppies. One strain per tank keeps it pure; steady heat and soft light suit the light-shy albinos.', ja: '固定グッピーは近親交配で形質を固定しているため、雑種より免疫が弱め。1品種だけを分けて飼い、水温を一定に、光に弱いアルビノのため照明は弱めに。' },
          tips: { ko: ['다른 품종과 섞으면 형질이 풀려요(한 품종만)', '새로 들인 개체는 1~2주 격리 후 합류', '수온 변화가 없도록 히터는 고정, 환수 물은 같은 온도로'], en: ['Mixing strains breaks the line — keep one strain', 'Quarantine newcomers for 1–2 weeks', 'Hold the temperature steady; match water-change water'], ja: ['他の品種と混ぜると形質が崩れる（1品種だけ）', '新入りは1〜2週間隔離してから', '水温を一定に、換水の水も同じ温度で'] },
          cfg: { tankPresetId: 'tank45', substrateId: 'black_sand', substrateDepthCm: 3, substrateSlopeCm: 0, selectedFilterIds: ['sponge_twin'], heaterId: 'heater_25', lightId: 'basic_led', lightBrightness: 45, co2Mode: 'none', co2Bps: 1.5, airPumpId: 'gex_eair1500sb', liquidFert: false },
          hard: [['dc_moss_ball', 'S', 0.70]],
          plants: [['pl_moss', 'S', 0.30], ['pl_moss', 'S', 0.52], ['pl_hornwort', 'M', 0.08], ['pl_hornwort', 'M', 0.90], ['pl_salvinia', 'S', 0.44]],
          fish: { tr_guppy_albino_red: 6, tr_otocinclus: 3 }
        },
        // ---- 4 고수: big tanks, demanding water, breeding, special set-ups
        {
          id: 'advanced', icon: '👑', color: '#f472b6', stars: 4,
          level: { ko: '고수', en: 'Advanced', ja: '上級' },
          title: { ko: '디스커스 4자 탱크', en: 'Discus in a 120cm tank', ja: 'ディスカスの120cm水槽' },
          desc: { ko: '"열대어의 황제" 디스커스는 28~30°C 고수온과 아주 깨끗한 물이 필요해요. 청소가 쉬운 맨바닥, 대형 외부여과기와 29°C 히터, 화분에 심은 음성 수초로 꾸몄어요.', en: 'The "king of the aquarium" needs 28–30°C and spotless water: a bare bottom that is easy to clean, a large canister, a 29°C heater and potted shade plants.', ja: '「熱帯魚の王様」ディスカスは28〜30°Cの高水温と非常にきれいな水が必要。掃除しやすいベアタンク、大型外部フィルター、29°Cヒーター、鉢植えの陰性水草で。' },
          tips: { ko: ['주 2~3회 30~50% 대량 환수', '전용 햄버그·냉동 먹이를 하루 3~4번 나눠서', '바닥에 남은 먹이는 바로 빼 주세요'], en: ['Change 30–50% of the water 2–3 times a week', 'Discus beef-heart mix or frozen food, 3–4 small meals a day', 'Siphon leftovers off the bare bottom right away'], ja: ['週2〜3回 30〜50%の大量換水', '専用ハンバーグ・冷凍餌を1日3〜4回に分けて', '底に残った餌はすぐ取り除く'] },
          cfg: { tankPresetId: 'tank120', substrateId: 'bare', substrateDepthCm: 0, substrateSlopeCm: 0, selectedFilterIds: ['eheim_2217'], heaterId: 'heater_29', lightId: 'ada_solar_rgb', lightBrightness: 60, co2Mode: 'none', co2Bps: 1.5, airPumpId: 'gex_eair2000sb', liquidFert: false },
          hard: [['dw_root', 'L', 0.72]],
          plants: [['pl_anubias', 'M', 0.30], ['pl_anubias_barteri', 'M', 0.46], ['pl_echinodorus_ozelot', 'M', 0.60], ['pl_javafern_windelov', 'M', 0.84]],
          fish: { tr_discus: 6, tr_cory_sterbai: 6 }
        },
        {
          id: 'advanced_apisto', icon: '🍂', color: '#f472b6', stars: 4,
          level: { ko: '고수', en: 'Advanced', ja: '上級' },
          title: { ko: '아피스토그라마 블랙워터 브리딩', en: 'Apistogramma blackwater breeding tank', ja: 'アピストグラマのブラックウォーター繁殖水槽' },
          desc: { ko: '아피스토는 알과 새끼를 부부가 지키는 모습을 볼 수 있는 소형 시클리드예요. 흡착소일로 낮은 pH의 연수를 만들고, 은신처와 산란 동굴을 여러 개 둬 수컷 1 : 암컷 2로 길러요.', en: 'Apistogramma pairs guard their eggs and young — great to watch. Adsorbing soil makes soft, low-pH water; several caves and hides suit one male with two females.', ja: 'アピストは卵と稚魚をペアで守る姿が見られる小型シクリッド。吸着系ソイルで低pHの軟水にし、隠れ家と産卵用の洞窟を複数置いて オス1：メス2で。' },
          tips: { ko: ['RO수를 섞어 경도를 낮추면 산란이 잘 돼요', '알몬드 잎 등을 넣어 블랙워터로(실제 수조)', '치어에게는 브라인슈림프 유생을'], en: ['Mixing in RO water lowers hardness and helps spawning', 'Add catappa leaves for blackwater (in a real tank)', 'Feed fry newly hatched brine shrimp'], ja: ['RO水を混ぜて硬度を下げると産卵しやすい', 'マジックリーフなどでブラックウォーターに（実際の水槽で）', '稚魚にはブラインシュリンプ幼生を'] },
          cfg: { tankPresetId: 'tank60', substrateId: 'adsorp_soil', substrateDepthCm: 4, substrateSlopeCm: 2, selectedFilterIds: ['sponge_twin'], heaterId: 'heater_27', lightId: 'basic_led', lightBrightness: 50, co2Mode: 'none', co2Bps: 1.5, airPumpId: 'gex_eair1500sb', liquidFert: false },
          hard: [['dw_root', 'M', 0.28], ['dw_mangrove', 'M', 0.70], ['dc_pleco_cave', 'S', 0.50]],
          plants: [['pl_crypto_parva', 'S', 0.40], ['pl_javafern', 'M', 0.16], ['pl_bolbitis', 'M', 0.86], ['pl_salvinia', 'S', 0.50], ['pl_frogbit', 'S', 0.30]],
          fish: { tr_apisto_agassizii: 3, tr_pygmy_cory: 6 }
        },
        {
          id: 'advanced_wildbetta', icon: '🍃', color: '#f472b6', stars: 4,
          level: { ko: '고수', en: 'Advanced', ja: '上級' },
          title: { ko: '와일드 베타(마우스브리더) 블랙워터', en: 'Wild mouthbrooding betta in blackwater', ja: 'ワイルドベタ（マウスブルーダー）のブラックウォーター' },
          desc: { ko: '개량 베타와 달리 수수한 멋의 원종 베타로, 수컷이 알을 입에 품어 부화시키는 모습을 볼 수 있어요. 낮은 pH의 연수와 어두운 조명, 부상초로 그늘을 만든 조용한 수조예요.', en: 'A plainer wild species, unlike show bettas — the male carries the eggs in his mouth until they hatch. Soft, low-pH water, dim light and floating plants for shade.', ja: '改良ベタと違う渋い原種ベタで、オスが卵を口に含んで孵化させる姿が見られます。低pHの軟水、暗めの照明、浮草の日陰の静かな水槽。' },
          tips: { ko: ['알몬드 잎·유목으로 블랙워터를 만들어요(실제 수조)', '물살은 거의 없게, 뚜껑으로 수면 위 공기를 따뜻하게', '입에 알을 품는 동안 수컷은 먹지 않으니 방해하지 않아요'], en: ['Leaves and wood make blackwater (in a real tank)', 'Almost no current; a lid keeps the air above warm', 'A brooding male won\'t eat — leave him in peace'], ja: ['マジックリーフや流木でブラックウォーターに（実際の水槽で）', '水流はほぼなし、フタで水面上の空気を暖かく', '口内保育中のオスは餌を食べないので邪魔しない'] },
          cfg: { tankPresetId: 'tank45', substrateId: 'adsorp_soil', substrateDepthCm: 3, substrateSlopeCm: 1, selectedFilterIds: ['sponge_twin'], heaterId: 'heater_25', lightId: 'basic_led', lightBrightness: 40, co2Mode: 'none', co2Bps: 1.5, airPumpId: 'gex_eair1500sb', liquidFert: false },
          hard: [['dw_branch', 'M', 0.36], ['dw_root', 'S', 0.70]],
          plants: [['pl_crypto_parva', 'S', 0.50], ['pl_javafern', 'M', 0.20], ['pl_bolbitis', 'M', 0.86], ['pl_frogbit', 'S', 0.30], ['pl_salvinia', 'S', 0.60]],
          fish: { tr_betta_albimarginata: 2 }
        },
        {
          id: 'advanced_monster', icon: '🐉', color: '#f472b6', stars: 4,
          level: { ko: '고수', en: 'Advanced', ja: '上級' },
          title: { ko: '대형어 6자 섬프 수조 — 모토로 가오리·실버 아로와나', en: '180cm sump tank — motoro stingray & silver arowana', ja: '180cm サンプ水槽 — モトロ・シルバーアロワナ' },
          desc: { ko: '바닥을 기는 담수 가오리와 수면을 지키는 아로와나는 최소 4자, 다 자라면 6자 이상의 수조와 강력한 섬프 여과가 필요해요. 먹이와 배설이 많아 수질 부하 관리가 핵심이에요.', en: 'A bottom-gliding stingray and a surface-cruising arowana need at least 120cm — 180cm+ once grown — and strong sump filtration. Heavy feeding and waste make water-load control the key.', ja: '底を這う淡水エイと水面を泳ぐアロワナには最低120cm、成長後は180cm以上の水槽と強力なサンプろ過が必要。餌と排泄が多く水質負荷の管理が鍵。' },
          tips: { ko: ['가오리는 고운 모래 바닥, 날카로운 돌·장식은 피해요', '아로와나는 뛰어오르니 무거운 뚜껑 필수', '먹이 후 찌꺼기는 바로 치우고 주 2회 대량 환수'], en: ['Fine sand for the ray; no sharp stones or decor', 'Arowanas jump — a heavy lid is a must', 'Clear leftovers after each meal; big water changes twice a week'], ja: ['エイには細かい砂、尖った石や飾りは避ける', 'アロワナは飛び出すので重いフタが必須', '給餌後の残りはすぐ除去、週2回の大量換水'] },
          cfg: { tankPresetId: 'custom', customW: 180, customD: 75, customH: 60, substrateId: 'river_sand', substrateDepthCm: 3, substrateSlopeCm: 0, selectedFilterIds: ['sump_system'], heaterId: 'heater_27', lightId: 'basic_led', lightBrightness: 60, co2Mode: 'none', co2Bps: 1.5, airPumpId: 'gex_eair2000sb', liquidFert: false },
          hard: [['dw_log', 'L', 0.78]],
          plants: [],
          fish: { tr_motoro_ray: 1, tr_silver_arowana: 1 }
        },
"""
s=s[:a]+P+s[b:]
# level filter in the preset window
s=s.replace("      let presetGroup = 'fish';","      let presetGroup = 'fish', presetLevel = 0;   // 0 = all levels",1)
old="        const list = SETUP_PRESETS.filter(p => (p.group || 'fish') === presetGroup);"
assert s.count(old)==1
s=s.replace(old,"        const all = SETUP_PRESETS.filter(p => (p.group || 'fish') === presetGroup);\n        const list = presetLevel ? all.filter(p => p.stars === presetLevel) : all;")
old2="""          ${presetGroup === 'turtle' ? `<div class="ps-legal">"""
assert s.count(old2)==1
s=s.replace(old2,"""          ${presetGroup === 'fish' ? `<div class="ps-levels">${[[0, L('전체', 'All', 'すべて')], [1, L('🌱 입문', '🌱 First', '🌱 入門')], [2, L('🌿 초보', '🌿 Beginner', '🌿 初心者')], [3, L('🪨 중수', '🪨 Intermediate', '🪨 中級')], [4, L('👑 고수', '👑 Advanced', '👑 上級')]].map(([v, t]) => `<button type="button" class="btn btn-sm ${presetLevel === v ? 'btn-teal active' : ''}" data-preset-level="${v}">${t} <small>${v ? all.filter(p => p.stars === v).length : all.length}</small></button>`).join('')}</div>
          <p class="ps-level-note">${[L('입문 → 고수로 갈수록 수질 적응력·먹이 반응·합사·번식·장비 요구가 까다로워져요.', 'From First to Advanced, water tolerance, feeding, tankmates, breeding and gear get more demanding.', '入門→上級になるほど水質適応・餌・混泳・繁殖・機材の要求が厳しくなります。'), L('물잡이 직후에도 잘 버티고 기본 사료에 빨리 적응하는 강한 어종', 'Tough fish that cope with a just-cycled tank and take ordinary food', '立ち上げ直後でも丈夫で、普通の餌にすぐ慣れる魚'), L('24~26°C 유지와 주기적인 부분 환수만 지키면 건강한 대중 어종', 'Popular fish that thrive with 24–26°C and regular partial water changes', '24〜26°Cと定期的な部分換水で元気に育つ定番魚'), L('약산성 연수 등 수질 조건, 까다로운 식성·영역 다툼을 다뤄야 하는 어종', 'Fish that need specific water, picky feeding or territory management', '弱酸性の軟水など水質条件、難しい食性や縄張りを扱う魚'), L('대형 수조·정교한 여과·RO수·생먹이·자연 번식 유도 등 깊은 노하우가 필요한 어종', 'Big tanks, precise filtration, RO water, live food and breeding know-how', '大型水槽・精密なろ過・RO水・生餌・繁殖誘導など深いノウハウが必要')][presetLevel]}</p>` : ''}
          ${presetGroup === 'turtle' ? `<div class="ps-legal">""")
old3="          if (gb) { presetGroup = gb.dataset.presetGroup; document.getElementById('presetBody').innerHTML = renderPresetModalHTML(); drawAllThumbnails(); return; }"
assert s.count(old3)==1
s=s.replace(old3,old3+"\n          const lvb = e.target.closest('[data-preset-level]');\n          if (lvb) { presetLevel = Number(lvb.dataset.presetLevel); document.getElementById('presetBody').innerHTML = renderPresetModalHTML(); drawAllThumbnails(); return; }")
old4="    .ps-groups { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-bottom: 10px; }"
s=s.replace(old4,old4+"\n    .ps-levels { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 4px; margin-bottom: 6px; }\n    .ps-levels .btn { padding-left: 2px; padding-right: 2px; font-size: 11.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n    .ps-level-note { font-size: 12px; color: var(--muted); margin: 0 0 8px; line-height: 1.5; }")
open(p,'w').write(s)
print('ok')
