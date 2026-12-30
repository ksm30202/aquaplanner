// app/data/equipment.js — Sujoda static data module (Browser + Node UMD)
(function (root) {
  'use strict';
  const SJ = root.__SJ = root.__SJ || {};

  // =========================================================================
  // 2. CATALOG DATA (TANKS, SUBSTRATES, FILTERS, HEATERS, LIGHTS)
  // =========================================================================
  const TANK_PRESETS = [
    { id: 'cube20', group: 'cube', name: { ko: '20 큐브 (20×20×20)', en: '20 Cube (20×20×20)', ja: '20キューブ (20×20×20)' }, w: 20, d: 20, h: 20 },
    { id: 'cube20h', group: 'cube', name: { ko: '20 하이큐브 (20×20×30)', en: '20 High Cube (20×20×30)', ja: '20ハイキューブ (20×20×30)' }, w: 20, d: 20, h: 30 },
    { id: 'nano30', group: 'cube', name: { ko: '30 큐브 (30×30×30)', en: '30 Cube (30×30×30)', ja: '30キューブ (30×30×30)' }, w: 30, d: 30, h: 30 },
    { id: 'cube30h', group: 'cube', name: { ko: '30 하이큐브 (30×30×40)', en: '30 High Cube (30×30×40)', ja: '30ハイキューブ (30×30×40)' }, w: 30, d: 30, h: 40 },
    { id: 'cube30sh', group: 'cube', name: { ko: '30 초하이큐브 (30×30×50)', en: '30 Super-high Cube (30×30×50)', ja: '30スーパーハイキューブ (30×30×50)' }, w: 30, d: 30, h: 50 },
    { id: 'cube45', group: 'cube', name: { ko: '45 큐브 (45×45×45)', en: '45 Cube (45×45×45)', ja: '45キューブ (45×45×45)' }, w: 45, d: 45, h: 45 },
    { id: 'cube45h', group: 'cube', name: { ko: '45 하이큐브 (45×45×60)', en: '45 High Cube (45×45×60)', ja: '45ハイキューブ (45×45×60)' }, w: 45, d: 45, h: 60 },
    { id: 'cube45sh', group: 'cube', name: { ko: '45 초하이큐브 (45×45×75)', en: '45 Super-high Cube (45×45×75)', ja: '45スーパーハイキューブ (45×45×75)' }, w: 45, d: 45, h: 75 },
    { id: 'cube60', group: 'cube', name: { ko: '60 큐브 (60×60×60)', en: '60 Cube (60×60×60)', ja: '60キューブ (60×60×60)' }, w: 60, d: 60, h: 60 },
    { id: 'tank30', group: 'std', name: { ko: '1자 소형 (30×20×25)', en: '30 Standard (30×20×25)', ja: '30cm水槽 (30×20×25)' }, w: 30, d: 20, h: 25 },
    { id: 'tank45', group: 'std', name: { ko: '1.5자 (45×30×30)', en: '45 Standard (45×30×30)', ja: '45cm水槽 (45×30×30)' }, w: 45, d: 30, h: 30 },
    { id: 'tank60', group: 'std', name: { ko: '2자 표준 (60×30×36)', en: '60 Standard (60×30×36)', ja: '60cm規格水槽 (60×30×36)' }, w: 60, d: 30, h: 36 },
    { id: 'tank60w', group: 'wide', name: { ko: '2자 광폭 (60×45×45)', en: '60 Wide (60×45×45)', ja: '60cmワイド (60×45×45)' }, w: 60, d: 45, h: 45 },
    { id: 'tank60xw', group: 'wide', name: { ko: '2자 초광폭 (60×60×45)', en: '60 Extra-wide (60×60×45)', ja: '60cmスーパーワイド (60×60×45)' }, w: 60, d: 60, h: 45 },
    { id: 'tank90', group: 'std', name: { ko: '3자 표준 (90×45×45)', en: '90 Standard (90×45×45)', ja: '90cm水槽 (90×45×45)' }, w: 90, d: 45, h: 45 },
    { id: 'tank90w', group: 'wide', name: { ko: '3자 광폭 (90×60×45)', en: '90 Wide (90×60×45)', ja: '90cmワイド (90×60×45)' }, w: 90, d: 60, h: 45 },
    { id: 'tank120', group: 'std', name: { ko: '4자 표준 (120×45×45)', en: '120 Standard (120×45×45)', ja: '120cm水槽 (120×45×45)' }, w: 120, d: 45, h: 45 },
    { id: 'tank120w', group: 'wide', name: { ko: '4자 광폭 (120×60×50)', en: '120 Wide (120×60×50)', ja: '120cmワイド (120×60×50)' }, w: 120, d: 60, h: 50 },
    { id: 'tank150', group: 'std', name: { ko: '5자 대형 (150×60×60)', en: '150 Large (150×60×60)', ja: '150cm大型水槽 (150×60×60)' }, w: 150, d: 60, h: 60 },
    { id: 'tank45s', group: 'slim', name: { ko: '1.5자 슬림 (45×20×25)', en: '45 Slim (45×20×25)', ja: '45cmスリム (45×20×25)' }, w: 45, d: 20, h: 25 },
    { id: 'tank60s', group: 'slim', name: { ko: '2자 슬림 (60×20×30)', en: '60 Slim (60×20×30)', ja: '60cmスリム (60×20×30)' }, w: 60, d: 20, h: 30 },
    { id: 'tank90s', group: 'slim', name: { ko: '3자 슬림 (90×30×36)', en: '90 Slim (90×30×36)', ja: '90cmスリム (90×30×36)' }, w: 90, d: 30, h: 36 },
    { id: 'tank120s', group: 'slim', name: { ko: '4자 슬림 (120×30×40)', en: '120 Slim (120×30×40)', ja: '120cmスリム (120×30×40)' }, w: 120, d: 30, h: 40 },
    { id: 'custom', group: 'custom', name: { ko: '사용자 정의 규격', en: 'Custom Dimensions', ja: 'カスタム寸法' }, w: 60, d: 30, h: 36 }
  ];

  const SUBSTRATES = [
    { id: 'bare', name: { ko: '없음 (탱크항·맨바닥)', en: 'Bare Bottom', ja: 'ベアタンク（底床なし）' }, color: '#1e293b', grain: '#334155', phDelta: 0.0, ghDelta: 0.0, plantBoost: 0.4, softSoil: false, desc: { ko: '청소 용이 · 수초 식재 불가', en: 'Easy cleaning · No rooted plants', ja: '掃除しやすい · 植栽不可' } },
    { id: 'black_sand', name: { ko: '흑사 (중성·수초/열대어)', en: 'Black Sand', ja: 'ブラックサンド' }, color: '#262b34', grain: '#475569', phDelta: 0.0, ghDelta: 0.3, plantBoost: 0.9, softSoil: false, desc: { ko: '가장 무난한 국민 바닥재', en: 'Neutral all-purpose sand', ja: '中性の定番底床サンド' } },
    { id: 'river_sand', name: { ko: '강모래 / 슈가샌드', en: 'River / Sugar Sand', ja: '川砂・シュガーサンド' }, color: '#c2a67d', grain: '#e6d3b3', phDelta: 0.1, ghDelta: 0.4, plantBoost: 0.85, softSoil: false, desc: { ko: '코리도라스·모래무지·우파루파 추천', en: 'Great for Corydoras & Axolotl', ja: 'コリドラス・ウーパールーパーに最適' } },
    { id: 'akadama', name: { ko: '적옥토 (약산성·새우)', en: 'Akadama Soil', ja: '赤玉土（弱酸性・エビ）' }, color: '#8c6239', grain: '#b08254', phDelta: -0.4, ghDelta: -0.8, plantBoost: 1.15, softSoil: true, desc: { ko: '생이새우·구피·음성수초 최적화', en: 'Soft slightly acidic for shrimp', ja: 'シュリンプ・陰性水草に好適' } },
    { id: 'aqua_soil', name: { ko: '영양소일 (아마조니아)', en: 'Nutrient Aqua Soil', ja: '栄養系ソイル' }, color: '#3b2b20', grain: '#5c4433', phDelta: -0.6, ghDelta: -1.2, plantBoost: 1.5, softSoil: true, desc: { ko: '전경·유경 수초 폭풍 성장', en: 'Rich nutrients for lush stem/carpet plants', ja: '前景・有茎草の成長を促進' } },
    { id: 'adsorp_soil', name: { ko: '흡착소일 (CRS 비쉬림프)', en: 'Adsorptive Shrimp Soil', ja: '吸着系ソイル（ビーシュリンプ）' }, color: '#2e241d', grain: '#4a3a2f', phDelta: -0.7, ghDelta: -1.5, plantBoost: 1.2, softSoil: true, desc: { ko: '초기 암모니아 흡착 · 약산성 연수', en: 'Soft acidic water for Caridina shrimp', ja: '弱酸性軟水・ビーシュリンプ向け' } },
    { id: 'gravel', name: { ko: '오색사 / 굵은 자갈', en: 'Coarse Gravel', ja: '五色砂・大粒砂利' }, color: '#78716c', grain: '#d6d3d1', phDelta: 0.2, ghDelta: 0.8, plantBoost: 0.7, softSoil: false, desc: { ko: '금붕어·한국 계류어·저면여과', en: 'For goldfish & stream fish', ja: '金魚・渓流魚・底面ろ過向け' } },
    { id: 'coral_sand', name: { ko: '산호사 (약알칼리·경수)', en: 'Coral Sand', ja: 'サンゴ砂（弱アルカリ・硬水）' }, color: '#e2e8f0', grain: '#f8fafc', phDelta: 0.8, ghDelta: 3.5, plantBoost: 0.5, softSoil: false, desc: { ko: '시클리드·고정구피·달팽이 껍질 강화', en: 'Raises pH & GH for snails/livebearers', ja: 'pH・硬度上昇・貝殻強化' } }
  ];

  const FILTERS = [
    { id: 'eheim_ac60', type: 'canister', name: { ko: '에하임 아쿠아컴팩트 60', en: 'Eheim Aquacompact 60', ja: 'エーハイム アクアコンパクト 60' }, lph: 350, bio: 18, watts: 5, desc: { ko: '소형 걸이겸용 외부여과기', en: 'Compact nano external filter', ja: '小型外部フィルター' } },
    { id: 'grovita_mini', type: 'canister', name: { ko: '그로비타 미니 외부여과기', en: 'Grovita Mini Canister', ja: 'グロビタ ミニ外部フィルター' }, lph: 420, bio: 20, watts: 6, desc: { ko: '30~45큐브 정숙형 외부여과기', en: 'Quiet canister for 30–45cm tanks', ja: '30〜45cm水槽向け静音外部' } },
    { id: 'eheim_2213', type: 'canister', name: { ko: '에하임 클래식 2213', en: 'Eheim Classic 2213', ja: 'エーハイム クラシック 2213' }, lph: 440, bio: 34, watts: 8, desc: { ko: '2자 표준 명품 외부여과기', en: 'Iconic 60cm tank canister', ja: '60cm水槽の定番外部フィルター' } },
    { id: 'grovita_1200', type: 'canister', name: { ko: '그로비타 GV-1200', en: 'Grovita GV-1200', ja: 'グロビタ GV-1200' }, lph: 1000, bio: 52, watts: 18, desc: { ko: '2~3자 고효율 외부여과기', en: 'High-flow canister for 60–90cm', ja: '60〜90cm向け高流量外部' } },
    { id: 'eheim_2217', type: 'canister', name: { ko: '에하임 클래식 2217', en: 'Eheim Classic 2217', ja: 'エーハイム クラシック 2217' }, lph: 1000, bio: 68, watts: 20, desc: { ko: '3~4자 대용량 여과재 수납', en: 'Large media volume for 90–120cm', ja: '90〜120cm向け大容量外部' } },
    { id: 'neatly_ex60', type: 'canister', name: { ko: '니틀리 EX-60 외부여과기', en: 'Neatly EX-60 Canister', ja: 'ニートリー EX-60 外部フィルター' }, lph: 450, bio: 28, watts: 7, desc: { ko: '소형·2자 저소음 인기 외부여과기', en: 'Popular quiet canister for nano/60cm', ja: '小型〜60cm向け人気の静音外部' } },
    { id: 'neatly_ex90', type: 'canister', name: { ko: '니틀리 EX-90 외부여과기', en: 'Neatly EX-90 Canister', ja: 'ニートリー EX-90 外部フィルター' }, lph: 850, bio: 46, watts: 14, desc: { ko: '2~3자 고여과력 인기 외부여과기', en: 'High-capacity popular canister', ja: '60〜90cm向け高ろ過人気外部' } },
    { id: 'ef_150', type: 'canister', name: { ko: 'EF-150 외부여과기', en: 'EF-150 External Filter', ja: 'EF-150 外部フィルター' }, lph: 520, bio: 32, watts: 9, desc: { ko: '2자 표준 인기 EF 시리즈 외부여과기', en: 'Popular EF-150 for 60cm tanks', ja: '60cm水槽に人気のEF-150シリーズ' } },
    { id: 'ef_350', type: 'canister', name: { ko: 'EF-350 외부여과기', en: 'EF-350 External Filter', ja: 'EF-350 外部フィルター' }, lph: 950, bio: 54, watts: 16, desc: { ko: '2~3자 대용량 인기 EF 시리즈 외부여과기', en: 'High-flow EF-350 for 60–90cm', ja: '60〜90cm向け大容量EF-350シリーズ' } },
    { id: 'qq_bc600', type: 'canister', name: { ko: 'QQ BC-600 외부여과기', en: 'QQ BC-600 Canister', ja: 'QQ BC-600 外部フィルター' }, lph: 600, bio: 36, watts: 10, desc: { ko: '입문·중급 인기 QQ BC-600 모델', en: 'Popular QQ BC-600 canister', ja: '定番人気のQQ BC-600外部' } },
    { id: 'qq_bc1000', type: 'canister', name: { ko: 'QQ BC-1000 외부여과기', en: 'QQ BC-1000 Canister', ja: 'QQ BC-1000 外部フィルター' }, lph: 1000, bio: 58, watts: 18, desc: { ko: '3자 이상 대용량 인기 QQ BC-1000', en: 'High-capacity QQ BC-1000 canister', ja: '大型水槽向け大容量QQ BC-1000' } },
    { id: 'eheim_eco300', type: 'canister', name: { ko: '에하임 에코프로 300 (2036)', en: 'Eheim Ecco Pro 300', ja: 'エーハイム エココンフォート 2236' }, lph: 750, bio: 45, watts: 8, desc: { ko: '멀티핸들 저전력 에하임 인기 모델', en: 'Low-wattage Eheim Ecco Pro 300', ja: '省電力で扱いやすいエーハイム人気機' } },
    { id: 'sponge_twin', type: 'sponge', name: { ko: '쌍기 스펀지 여과기 (+기포기)', en: 'Twin Sponge Filter (+Air)', ja: 'ツインスポンジフィルター（エア付）' }, lph: 180, bio: 16, watts: 3, desc: { ko: '치어·새우 안전 + 풍부한 용존산소', en: 'Fry/shrimp safe + high aeration', ja: '稚魚・エビ安全・高酸素供給' } },
    { id: 'sponge_large', type: 'sponge', name: { ko: '대형 쌍기 스펀지 여과기 (+기포기)', en: 'Large Twin Sponge Filter (+Air)', ja: '大型ツインスポンジフィルター（エア付）' }, lph: 320, bio: 26, watts: 5, desc: { ko: '45~60cm 수조용 · 치어·새우 안전, 물살은 순하게', en: 'For 45–60 cm tanks · fry/shrimp safe, gentle current', ja: '45〜60cm水槽向け・稚魚やエビに安全、水流は穏やか' } },
    // small ones for tanks of 20-30 cm: an air-driven sponge gives what its pump gives (a guess), the hang-ons follow common nano models (60 and 120 L/h)
    { id: 'sponge_mini', type: 'sponge', single: true, name: { ko: '소형 스펀지 여과기 (1구 +기포기)', en: 'Small Sponge Filter (single +Air)', ja: '小型スポンジフィルター（1個・エア付）' }, lph: 50, bio: 8, watts: 2, desc: { ko: '20큐브 새우·베타용 · 물살이 아주 약해요', en: 'For 20 cm cubes with shrimp or a betta · very gentle', ja: '20cmキューブのエビ・ベタ向け・水流はごく弱め' } },
    { id: 'hob_nano', type: 'hob', small: true, name: { ko: '초소형 걸이식 여과기 (20큐브용)', en: 'Nano HOB Filter (20 cm cube)', ja: '超小型外掛けフィルター（20cmキューブ用）' }, lph: 60, bio: 5, watts: 3, desc: { ko: '작은 수조에 걸기 쉬움 · 치새우는 입수구 스펀지 권장', en: 'Hangs on tiny tanks · add an intake sponge for shrimplets', ja: '小さな水槽に掛けやすい・稚エビには吸水口スポンジ推奨' } },
    { id: 'hob_small', type: 'hob', small: true, name: { ko: '소형 걸이식 여과기 (30큐브용)', en: 'Small HOB Filter (30 cm cube)', ja: '小型外掛けフィルター（30cmキューブ用）' }, lph: 120, bio: 9, watts: 4, desc: { ko: '25~30cm 수조용 · 수면을 흔들어 산소 공급', en: 'For 25–30 cm tanks · ripples the surface for oxygen', ja: '25〜30cm水槽向け・水面を揺らして酸素供給' } },
    { id: 'hob_filter', type: 'hob', name: { ko: '대용량 걸이식 여과기 (HOB)', en: 'High-Flow HOB Filter', ja: '大容量外掛けフィルター' }, lph: 480, bio: 19, watts: 6, desc: { ko: '설치 간편 · 수면 낙차 산소 공급', en: 'Easy hang-on with surface oxygen', ja: '設置簡単・水面落下で酸素供給' } },
    { id: 'internal_side', type: 'internal', name: { ko: '내부 측면 여과기', en: 'Internal Power Filter', ja: '水中側面フィルター' }, lph: 550, bio: 14, watts: 8, desc: { ko: '강력한 직진 수류 · 물리 여과', en: 'Strong directional flow & filtration', ja: '直線水流・物理ろ過に優れる' } },
    { id: 'overhead_box', type: 'overhead', name: { ko: '상면 여과기 (3단 여과박스)', en: '3-Tier Overhead Filter', ja: '3段上部フィルター' }, lph: 750, bio: 48, watts: 12, desc: { ko: '수조 상단 거치 · 산소 포화도 최상', en: 'Top-mounted 3-tray high DO', ja: '上部設置3段・溶存酸素抜群' } },
    { id: 'sump_system', type: 'sump', name: { ko: '하부 섬프 여과 시스템', en: 'Bottom Sump System', ja: '下部オーバーフロー水槽（サンプ）' }, lph: 1600, bio: 95, watts: 28, desc: { ko: '대형항·과밀항 최상급 생물학적 여과', en: 'Maximum bio-capacity for large tanks', ja: '大型・高過密水槽向け最高峰ろ過' } },
    { id: 'sump_large', type: 'sump', name: { ko: '대형 섬프 여과 시스템 (150cm 이상)', en: 'Large Sump System (150 cm+ tanks)', ja: '大型サンプシステム（150cm以上）' }, lph: 3600, bio: 190, watts: 65, desc: { ko: '초대형 수조용 · 큰 리턴 펌프로 수조 전체를 돌려요', en: 'For very large tanks · a big return pump turns the whole tank over', ja: '超大型水槽向け・大きなリターンポンプで水槽全体を回します' } }
  ];

  const CANISTER_INTAKE_OPTS = [
    { id: 'left_back', label: { ko: '좌측 벽면 뒤쪽', en: 'Left Wall Rear', ja: '左壁面 奥' } },
    { id: 'right_back', label: { ko: '우측 벽면 뒤쪽', en: 'Right Wall Rear', ja: '右壁面 奥' } },
    { id: 'rear_left', label: { ko: '뒷면 좌측 코너', en: 'Back Left Corner', ja: '背面 左コーナー' } },
    { id: 'rear_right', label: { ko: '뒷면 우측 코너', en: 'Back Right Corner', ja: '背面 右コーナー' } }
  ];

  const CANISTER_OUTFLOW_OPTS = [
    { id: 'left_to_right', label: { ko: '좌측 벽면 → 우측 분사', en: 'Left Wall → Right Spray', ja: '左壁面 → 右へ噴射' } },
    { id: 'right_to_left', label: { ko: '우측 벽면 ← 좌측 분사', en: 'Right Wall ← Left Spray', ja: '右壁面 ← 左へ噴射' } },
    { id: 'rear_left_front', label: { ko: '뒷면 좌측 ↓ 전경 분사', en: 'Back Left ↓ Front Flow', ja: '背面左 ↓ 前景へ噴射' } },
    { id: 'rear_right_front', label: { ko: '뒷면 우측 ↓ 전경 분사', en: 'Back Right ↓ Front Flow', ja: '背面右 ↓ 前景へ噴射' } }
  ];

  const HEATERS = [
    { id: 'none', name: { ko: '히터 없음 (실내 온도 그대로)', en: 'No Heater (room temperature)', ja: 'ヒーターなし（室温のまま）' }, target: 21, watts: 0, cooling: false },
    { id: 'heater_25', name: { ko: '자동 히터 25°C 설정', en: 'Auto Heater 25°C', ja: 'オートヒーター 25°C' }, target: 25, watts: 75, cooling: false },
    { id: 'heater_27', name: { ko: '자동 히터 27°C (열대어/치료)', en: 'Auto Heater 27°C (Tropical)', ja: 'オートヒーター 27°C（熱帯魚）' }, target: 27, watts: 100, cooling: false },
    { id: 'heater_28', name: { ko: '자동 히터 28°C (디스커스·고수온)', en: 'Auto Heater 28°C (Discus / warm)', ja: 'オートヒーター 28°C（ディスカス・高水温）' }, target: 28, watts: 150, cooling: false },
    { id: 'chiller_18', name: { ko: '냉각팬/칠러 18°C (우파루파·계류)', en: 'Chiller / Fan 18°C (Axolotl)', ja: '冷却ファン/クーラー 18°C' }, target: 18, watts: 65, cooling: true }
  ];

  // ---- summer cooling fans & chillers (can run alongside a winter heater) ----
  const COOLERS = [
    { id: 'none', name: { ko: '냉각팬·쿨러 없음', en: 'No Cooling Fan / Chiller', ja: '冷却ファン・クーラーなし' }, dropC: 0, watts: 0, maxL: 0, evapMult: 1.0, desc: { ko: '실내 온도 그대로 유지', en: 'Follows room temperature', ja: '室温のまま' } },
    { id: 'fan_1', name: { ko: '수조 냉각팬 1~2구 (소형)', en: 'Clip-on Cooling Fan (1–2 fan)', ja: '水槽用冷却ファン（小型1〜2連）' }, dropC: 2.2, watts: 3, maxL: 55, evapMult: 1.75, desc: { ko: '30~45cm용 · 약 −2°C 기화 냉각 · 증발 보충 필요', en: '30–45cm tanks · ≈ −2°C evaporative cooling', ja: '30〜45cm向け・約−2°C気化冷却・足し水必須' } },
    { id: 'fan_cross', name: { ko: '크로스플로우/4구 냉각팬 (중대형)', en: 'Crossflow / 4-Fan Cooler', ja: 'クロスフロー／4連冷却ファン' }, dropC: 3.3, watts: 6, maxL: 160, evapMult: 2.35, desc: { ko: '60~90cm용 · 약 −3°C 강하 · 여름 새우·수초 필수', en: '60–90cm tanks · ≈ −3°C drop · great for shrimp & plants', ja: '60〜90cm向け・約−3°C低下・夏のエビ・水草に最適' } },
    { id: 'chiller_mini', name: { ko: '미니 펠티어 냉각기 (~60L)', en: 'Mini Peltier Chiller (~60L)', ja: 'ミニペルチェ式クーラー（〜60L）' }, dropC: 4.5, watts: 55, maxL: 65, evapMult: 1.05, desc: { ko: '증발 거의 없음 · 소형 새우항·CRS용', en: 'Minimal evaporation · compact shrimp/CRS tanks', ja: '蒸発少なめ・小型エビ・CRS水槽向け' } },
    { id: 'chiller_comp', name: { ko: '컴프레서 냉각기 / 칠러 (고성능)', en: 'Compressor Aquarium Chiller', ja: 'コンプレッサー式クーラー（高性能）' }, dropC: 7.5, watts: 150, maxL: 320, evapMult: 1.0, desc: { ko: '폭염에도 목표 수온 정밀 유지 · 증발 없음', en: 'Precise cooling in heatwaves · no extra evaporation', ja: '猛暑でも目標水温を精密維持・蒸発なし' } }
  ];

  const LIGHTS = [
    { id: 'off', name: { ko: '조명 OFF', en: 'Light OFF', ja: '照明 OFF' }, watts: 0, color: '#64748b', style: 'off' },
    { id: 'basic_led', name: { ko: '일반 화이트 LED', en: 'Standard White LED', ja: 'スタンダード白色LED' }, watts: 12, color: '#e2e8f0', style: 'bar' },
    { id: 'wrgb_plant', name: { ko: '수초 전용 WRGB LED', en: 'Plant WRGB LED', ja: '水草専用 WRGB LED' }, watts: 28, color: '#7dd3fc', style: 'wrgb' },
    { id: 'chihiros_wrgb2_60', name: { ko: '치히로스 WRGB II 60 (60cm 인기)', en: 'Chihiros WRGB II 60', ja: 'チヒロス WRGB II 60' }, watts: 45, color: '#a5f3fc', style: 'wrgb' },
    { id: 'twinstar_s600', name: { ko: '트윈스타 S-Line 600S (60cm 인기)', en: 'Twinstar S-Line 600S', ja: 'ツインスター Sライン 600S' }, watts: 38, color: '#bae6fd', style: 'slim' },
    { id: 'onf_flat_nano', name: { ko: 'ONF 플랫 나노 (30~45cm 인기)', en: 'ONF Flat Nano (30–45cm)', ja: 'ONF フラットナノ（30〜45cm）' }, watts: 15, color: '#fef08a', style: 'pendant' },
    { id: 'ada_solar_rgb', name: { ko: 'ADA 솔라 RGB (60~90cm 인기)', en: 'ADA Solar RGB (60–90cm)', ja: 'ADA ソーラーRGB（60〜90cm）' }, watts: 62, color: '#e9d5ff', style: 'pendant' },
    { id: 'high_wrgb', name: { ko: '고광량 RGB 수초등 (90~120cm)', en: 'High-Output RGB (90–120cm)', ja: '高光量 RGB ライト（90〜120cm）' }, watts: 68, color: '#c4b5fd', style: 'dual' },
    { id: 'track_spot3', name: { ko: '천장 레일 스포트 조명 (LED 15W × 3)', en: 'Ceiling track spotlights (LED 15W × 3)', ja: '天井ライティングレール スポット（LED 15W×3）' }, watts: 45, color: '#fff1d6', style: 'track', spots: 3 },
    { id: 'track_spot5', name: { ko: '천장 레일 스포트 조명 대형 (LED 20W × 5)', en: 'Ceiling track spotlights, large (LED 20W × 5)', ja: '天井ライティングレール スポット大型（LED 20W×5）' }, watts: 100, color: '#fff1d6', style: 'track', spots: 5 },
    { id: 'ceiling_pendant2', name: { ko: '천장 와이어 펜던트 조명 (LED 2구)', en: 'Ceiling wire-hung pendant (2 LED)', ja: '天井ワイヤー吊りペンダント（LED 2灯）' }, watts: 60, color: '#e0f2fe', style: 'hanging', spots: 2 }
  ];

  // =========================================================================
  // 2-B. AIR PUMPS (기포기) — specs from maker / retailer listings; values marked est are estimates
  // =========================================================================
  // circulation / wave pumps for freshwater tanks (est = maker figure not found, estimated from the class of product)
  const WAVE_PUMPS = [
    { id: 'none', name: { ko: '수류 모터 없음', en: 'No circulation pump', ja: '水流ポンプなし' }, lph: 0, watts: 0 },
    { id: 'koralia_nano_240', name: { ko: '하이도 코랄리아 나노 240 (소형 인기)', en: 'Hydor Koralia Nano 240', ja: 'ハイドロ コラリア ナノ 240' }, lph: 900, watts: 3.5 },
    { id: 'koralia_nano_425', name: { ko: '하이도 코랄리아 나노 425', en: 'Hydor Koralia Nano 425', ja: 'ハイドロ コラリア ナノ 425' }, lph: 1600, watts: 4.5 },
    { id: 'tunze_6015', name: { ko: '툰제 나노스트림 6015', en: 'Tunze Turbelle nanostream 6015', ja: 'トゥンゼ ナノストリーム 6015' }, lph: 1800, watts: 5.5, est: ['watts'] },
    { id: 'sicce_voyager_nano', name: { ko: '시체 보이저 나노', en: 'Sicce Voyager Nano', ja: 'シッチェ ボイジャー ナノ' }, lph: 2000, watts: 5, est: ['watts'] },
    { id: 'jebao_sow4', name: { ko: '제바오 SOW-4 (컨트롤러형 인기)', en: 'Jebao SOW-4 (with controller)', ja: 'ジェバオ SOW-4（コントローラー付き）' }, lph: 4000, watts: 12, est: ['lph', 'watts'] },
    { id: 'tunze_6040', name: { ko: '툰제 나노스트림 6040 (대형)', en: 'Tunze Turbelle nanostream 6040', ja: 'トゥンゼ ナノストリーム 6040' }, lph: 4500, watts: 7, est: ['watts'] }
  ];
  const AIR_PUMPS = [
    { id: 'none', name: { ko: '기포기 없음', en: 'No Air Pump', ja: 'エアポンプなし' }, lpm: 0, ratedL: 0, watts: 0, outlets: 0 },
    { id: 'suisaku_sspp7s', name: { ko: '수작 스이신 SSPP-7S', en: 'Suisaku Suishin SSPP-7S', ja: '水作 水心 SSPP-7S' }, lpm: 1.0, ratedL: 25, watts: 1.2, outlets: 1, est: ['watts'], desc: { ko: '초소형·초저소음 · 30cm 이하', en: 'Tiny & ultra-quiet · tanks ≤30cm', ja: '超小型・超静音 · 30cm以下' } },
    { id: 'gex_eair1500sb', name: { ko: 'GEX e-AIR 1500SB', en: 'GEX e-AIR 1500SB', ja: 'GEX e〜AIR 1500SB' }, lpm: 1.5, ratedL: 60, watts: 2.0, outlets: 1, est: ['lpm'], desc: { ko: '60cm·수심 40cm 이하 · 정숙형', en: '≤60cm, ≤40cm deep · quiet', ja: '60cm・水深40cm以下 · 静音' } },
    { id: 'gex_silent2000s', name: { ko: 'GEX 사일런트 포스 2000S', en: 'GEX Silent Force 2000S', ja: 'GEX サイレントフォース 2000S' }, lpm: 2.0, ratedL: 60, watts: 2.5, outlets: 1, est: ['watts'], desc: { ko: '60cm 이하 · 저진동·저소음', en: '≤60cm · low vibration', ja: '60cm以下 · 低振動' } },
    { id: 'gex_eair2000sb', name: { ko: 'GEX e-AIR 2000SB', en: 'GEX e-AIR 2000SB', ja: 'GEX e〜AIR 2000SB' }, lpm: 2.0, ratedL: 120, watts: 2.5, outlets: 1, est: ['lpm', 'watts'], desc: { ko: '60~90cm·수심 50cm 이하 · 유량 조절', en: '≤90cm, ≤50cm deep · adjustable', ja: '60〜90cm・水深50cm以下 · 流量調整' } },
    { id: 'gex_eair4000wb', name: { ko: 'GEX e-AIR 4000WB (2구)', en: 'GEX e-AIR 4000WB (2 outlets)', ja: 'GEX e〜AIR 4000WB（2口）' }, lpm: 4.0, ratedL: 240, watts: 3.5, outlets: 2, est: ['lpm', 'watts'], desc: { ko: '2구 · 구당 60cm 이하 수조 (합계 ~240L)', en: '2 outlets · ≤60cm tank each (~240L total)', ja: '2口 · 1口あたり60cm以下（合計約240L）' } },
    { id: 'gex_eair6000wb', name: { ko: 'GEX e-AIR 6000WB (2구)', en: 'GEX e-AIR 6000WB (2 outlets)', ja: 'GEX e〜AIR 6000WB（2口）' }, lpm: 6.0, ratedL: 320, watts: 5.0, outlets: 2, est: ['watts'], desc: { ko: '120cm 이하 · 2구 대용량', en: '≤120cm · high output', ja: '120cm以下 · 大吐出' } },
    { id: 'nichido_w600', name: { ko: '니치도 논노이즈 W-600 (2구)', en: 'Nichido Non-Noise W-600', ja: 'ニチドウ ノンノイズ W-600' }, lpm: 2.5, ratedL: 120, watts: 3.0, outlets: 2, est: ['watts', 'ratedL'], desc: { ko: '2구 · 0.5~2.5L/분 조절', en: '2 outlets · 0.5–2.5 L/min', ja: '2口 · 0.5〜2.5L/分調整' } },
    { id: 'eheim_air100', name: { ko: '에하임 에어펌프 100', en: 'EHEIM air100', ja: 'エーハイム エアポンプ100' }, lpm: 1.7, ratedL: 100, watts: 3.5, outlets: 1, desc: { ko: '100L/h · 정숙형 · 유량 조절', en: '100 L/h · quiet · adjustable', ja: '100L/h · 静音 · 流量調整' } },
    { id: 'eheim_air200', name: { ko: '에하임 에어펌프 200 (2구)', en: 'EHEIM air200 (2 outlets)', ja: 'エーハイム エアポンプ200（2口）' }, lpm: 3.3, ratedL: 200, watts: 3.5, outlets: 2, desc: { ko: '2×100L/h · 개별 조절', en: '2×100 L/h · separate valves', ja: '2×100L/h · 個別調整' } },
    { id: 'eheim_air400', name: { ko: '에하임 에어펌프 400 (2구)', en: 'EHEIM air400 (2 outlets)', ja: 'エーハイム エアポンプ400（2口）' }, lpm: 6.7, ratedL: 450, watts: 4.0, outlets: 2, desc: { ko: '2×200L/h · 대형 수조', en: '2×200 L/h · large tanks', ja: '2×200L/h · 大型水槽' } },
    { id: 'tetra_whisper20', name: { ko: '테트라 위스퍼 20', en: 'Tetra Whisper 20', ja: 'テトラ ウィスパー 20' }, lpm: 0, ratedL: 76, watts: 2.5, outlets: 1, desc: { ko: '~20갤런(76L) · 돔형 저소음', en: 'Up to 20 gal · dome design', ja: '〜20ガロン(76L) · ドーム型' } },
    { id: 'tetra_whisper40', name: { ko: '테트라 위스퍼 40', en: 'Tetra Whisper 40', ja: 'テトラ ウィスパー 40' }, lpm: 0, ratedL: 151, watts: 2.9, outlets: 1, desc: { ko: '~40갤런(151L)', en: 'Up to 40 gal', ja: '〜40ガロン(151L)' } },
    { id: 'tetra_whisper60', name: { ko: '테트라 위스퍼 60 (2구)', en: 'Tetra Whisper 60 (2 outlets)', ja: 'テトラ ウィスパー 60（2口）' }, lpm: 0, ratedL: 227, watts: 4.0, outlets: 2, desc: { ko: '~60갤런(227L) · 2구', en: 'Up to 60 gal · 2 outlets', ja: '〜60ガロン(227L) · 2口' } },
    // ---- linear diaphragm blowers (브로와) · airflow at rated pressure ----
    // Youngjin (영진) YLP series: specs as supplied by the user (airflow, power, rated pressure, sponge-filter count at ~1.3 L/min each)
    { id: 'ylp10', kind: 'blower', name: { ko: '영진 YLP-10 (LP-10A)', en: 'Youngjin YLP-10 (LP-10A)', ja: 'ヨンジン YLP-10 (LP-10A)' }, lpm: 10, ratedL: 250, watts: 9.5, wattsRange: [9, 10], pressure: 100, sponge: [6, 8], outlets: 2, est: ['ratedL'], maint: true, desc: { ko: '다이어프램(챔버) 교체형 · 저소음 · 단상 220V/60Hz', en: 'Replaceable diaphragm chamber · quiet · 220V/60Hz', ja: 'ダイアフラム交換式・静音・単相220V/60Hz' } },
    { id: 'ylp20', kind: 'blower', name: { ko: '영진 YLP-20 (YP-20A)', en: 'Youngjin YLP-20 (YP-20A)', ja: 'ヨンジン YLP-20 (YP-20A)' }, lpm: 20, ratedL: 500, watts: 19.0, wattsRange: [18, 20], pressure: 100, sponge: [13, 15], outlets: 2, est: ['ratedL'], maint: true, desc: { ko: '다이어프램(챔버) 교체형 · 저소음 · 단상 220V/60Hz', en: 'Replaceable diaphragm chamber · quiet · 220V/60Hz', ja: 'ダイアフラム交換式・静音・単相220V/60Hz' } },
    { id: 'ylp40', kind: 'blower', name: { ko: '영진 YLP-40 (LP-40)', en: 'Youngjin YLP-40 (LP-40)', ja: 'ヨンジン YLP-40 (LP-40)' }, lpm: 40, ratedL: 1000, watts: 37.5, wattsRange: [35, 40], pressure: 120, sponge: [25, 30], outlets: 2, est: ['ratedL'], maint: true, desc: { ko: '다이어프램(챔버) 교체형 · 저소음 · 단상 220V/60Hz', en: 'Replaceable diaphragm chamber · quiet · 220V/60Hz', ja: 'ダイアフラム交換式・静音・単相220V/60Hz' } },
    { id: 'ylp60', kind: 'blower', name: { ko: '영진 YLP-60 (LP-60)', en: 'Youngjin YLP-60 (LP-60)', ja: 'ヨンジン YLP-60 (LP-60)' }, lpm: 60, ratedL: 1500, watts: 57.5, wattsRange: [55, 60], pressure: 150, sponge: [40, 45], outlets: 2, est: ['ratedL'], maint: true, desc: { ko: '다이어프램(챔버) 교체형 · 저소음 · 단상 220V/60Hz', en: 'Replaceable diaphragm chamber · quiet · 220V/60Hz', ja: 'ダイアフラム交換式・静音・単相220V/60Hz' } },
    { id: 'ylp80', kind: 'blower', name: { ko: '영진 YLP-80 (LP-80)', en: 'Youngjin YLP-80 (LP-80)', ja: 'ヨンジン YLP-80 (LP-80)' }, lpm: 80, ratedL: 2000, watts: 80.0, wattsRange: [80, 80], pressure: 150, sponge: [55, 60], outlets: 2, est: ['ratedL'], maint: true, desc: { ko: '다이어프램(챔버) 교체형 · 저소음 · 단상 220V/60Hz', en: 'Replaceable diaphragm chamber · quiet · 220V/60Hz', ja: 'ダイアフラム交換式・静音・単相220V/60Hz' } },
    { id: 'ylp100', kind: 'blower', name: { ko: '영진 YLP-100 (LP-100)', en: 'Youngjin YLP-100 (LP-100)', ja: 'ヨンジン YLP-100 (LP-100)' }, lpm: 100, ratedL: 2500, watts: 100.0, wattsRange: [100, 100], pressure: 180, sponge: [70, 75], outlets: 2, est: ['ratedL'], maint: true, desc: { ko: '다이어프램(챔버) 교체형 · 저소음 · 단상 220V/60Hz', en: 'Replaceable diaphragm chamber · quiet · 220V/60Hz', ja: 'ダイアフラム交換式・静音・単相220V/60Hz' } },
    { id: 'hiblow_hp20', kind: 'blower', name: { ko: '하이블로우 HP-20', en: 'HIBLOW HP-20', ja: 'ハイブロー HP-20' }, lpm: 20, ratedL: 500, watts: 17, outlets: 2, est: ['ratedL'], desc: { ko: '31dB · 소형 브로와 · 베란다·거실용', en: '31 dBA · compact blower', ja: '31dB · 小型ブロワー' } },
    { id: 'hiblow_hp30', kind: 'blower', name: { ko: '하이블로우 HP-30', en: 'HIBLOW HP-30', ja: 'ハイブロー HP-30' }, lpm: 30, ratedL: 750, watts: 22, outlets: 2, est: ['ratedL'], desc: { ko: '31dB · 수조 여러 개 분기', en: '31 dBA · multi-tank', ja: '31dB · 複数水槽分岐' } },
    { id: 'hiblow_hp40', kind: 'blower', name: { ko: '하이블로우 HP-40', en: 'HIBLOW HP-40', ja: 'ハイブロー HP-40' }, lpm: 40, ratedL: 1000, watts: 38, outlets: 2, est: ['ratedL'], desc: { ko: '32dB · 번식장·물생활 방 표준', en: '32 dBA · fish-room standard', ja: '32dB · 繁殖・魚部屋の定番' } },
    { id: 'hiblow_hp60', kind: 'blower', name: { ko: '하이블로우 HP-60', en: 'HIBLOW HP-60', ja: 'ハイブロー HP-60' }, lpm: 60, ratedL: 1500, watts: 51, outlets: 2, est: ['ratedL'], desc: { ko: '35dB · 대형항·연못', en: '35 dBA · big tanks & ponds', ja: '35dB · 大型水槽・池' } },
    { id: 'hiblow_hp80', kind: 'blower', name: { ko: '하이블로우 HP-80', en: 'HIBLOW HP-80', ja: 'ハイブロー HP-80' }, lpm: 80, ratedL: 2000, watts: 71, outlets: 2, est: ['ratedL'], desc: { ko: '36dB · 대규모 분기·연못', en: '36 dBA · large systems', ja: '36dB · 大規模分岐・池' } },
    { id: 'secoh_jdk20', kind: 'blower', name: { ko: '세코 JDK-20', en: 'SECOH JDK-20', ja: 'セコー JDK-20' }, lpm: 32, ratedL: 800, watts: 23, outlets: 2, est: ['ratedL'], desc: { ko: '리니어 다이어프램 · 저전력', en: 'Linear diaphragm · low power', ja: 'リニアダイアフラム · 省電力' } },
    { id: 'secoh_jdk40', kind: 'blower', name: { ko: '세코 JDK-40', en: 'SECOH JDK-40', ja: 'セコー JDK-40' }, lpm: 48, ratedL: 1200, watts: 40, outlets: 2, est: ['lpm', 'watts', 'ratedL'], desc: { ko: '리니어 다이어프램 · 중형', en: 'Linear diaphragm · mid size', ja: 'リニアダイアフラム · 中型' } }
  ];

  // ---- turtle basking lamps ----
  const BASK_LAMPS = [
    { id: 'none', name: { ko: '거북 램프 없음', en: 'No turtle lamp', ja: 'カメ用ランプなし' }, watts: 0, uvb: false, heat: false },
    { id: 'bask_spot', name: { ko: '일광욕 스팟 램프 50W (UVB 없음)', en: 'Basking spot lamp 50W (no UVB)', ja: 'バスキングスポット 50W（UVBなし）' }, watts: 50, uvb: false, heat: true },
    { id: 'bask_spot_uvb', name: { ko: '스팟 50W + UVB T5 형광등 8W', en: 'Spot 50W + UVB T5 tube 8W', ja: 'スポット50W＋UVB T5 8W' }, watts: 58, uvb: true, heat: true },
    { id: 'bask_mvb', name: { ko: 'UVB 일체형 메탈할라이드 35W', en: 'All-in-one UVB metal halide 35W', ja: 'UVB一体型メタハラ 35W' }, watts: 35, uvb: true, heat: true }
  ];

  const exported = { TANK_PRESETS, SUBSTRATES, FILTERS, CANISTER_INTAKE_OPTS, CANISTER_OUTFLOW_OPTS, HEATERS, COOLERS, LIGHTS, WAVE_PUMPS, AIR_PUMPS, BASK_LAMPS };
  Object.assign(SJ, exported);
  if (typeof module !== 'undefined' && module.exports) module.exports = exported;
})(typeof window !== 'undefined' ? window : globalThis);
