
    // show any runtime error on screen so problems on phones can be reported
    window.APP_VERSION = '2026.12.02-r88';
    window.addEventListener('error', (e) => {
      try {
        const el = document.getElementById('toast');
        if (!el) return;
        el.textContent = `⚠️ ${e.message || 'Script error'}${e.lineno ? ' (line ' + e.lineno + ')' : ''} · v${window.APP_VERSION}`;
        el.className = 'toast bad show';
        clearTimeout(el._timer);
        el._timer = setTimeout(() => el.classList.remove('show'), 9000);
      } catch (_) {}
    });
    (() => {
      'use strict';

      // =========================================================================
      // 1. MULTILINGUAL DICTIONARY (KO / EN / JA)
      // =========================================================================
      const I18N = {
        ko: {
          brandTitle: '어항 레이아웃 & 물고기 생태 시뮬레이터',
          brandSub: '2D 정면뷰 레이아웃 · 여과기별 입출수구 수류 도식화 · {N}종 생물 · 질소 사이클 & 이끼 관리',
          save: '💾 저장',
          load: '📂 불러오기',
          summary: '📋 세팅 요약·전기세',
          reset: '🔄 초기화',
          stageTitle: '🖼️ 2D 정면 수조 레이아웃 & 실시간 생태 시뮬레이션',
          collapseOn: '📌 수조 접기',
          collapseOff: '📌 수조 펼치기',
          zoomLabel: (z) => `확대 ${Math.round(z * 100)}%`,
          canvasHint: '💡 탭해서 선택 · 끌어서 이동',
          lightOn: (b) => `☀️ 점등 중 (${b}%)`,
          lightOff: '🌙 소등 / 야간 상태',
          feed: '🍖 먹이 급여',
          scrape: '🧽 이끼 청소',
          nightOff: '🌙 야간 모드: OFF',
          nightOn: '🌙 야간 모드: ON',
          gridOn: '📐 눈금 안내: ON',
          gridOff: '📐 눈금 안내: OFF',
          zoomOut: '➖ 축소',
          zoomIn: '➕ 확대',
          kpiVol: '수조 총수량 / 실수량',
          kpiTempPh: '수온 / pH · 경도',
          kpiFlow: '여과 순환 · 유속',
          kpiDo: '용존산소(DO) · 유리벽 이끼',
          kpiStock: '생물 수용률 ({N}종 도감)',
          kpiPower: '소비전력 · 예상 월 전기세',
          step1h: '+1시간',
          step6h: '+6시간',
          step24h: '+24시간',
          autoOn: '⏸ 일시정지',
          autoOff: '▶ 자동진행',
          waterChange: '💧 50% 환수',
          bacteria: '🧪 박테리아제',
          tabTank: '① 수조·바닥재',
          tabGear: '② 여과·히터·조명',
          tabLayout: '③ 레이아웃·수초',
          tabFish: '④ 생물 입수 (90)',
          flowTitle: '🧭 여과기 수류 방향 (입·출수 위치별)',
          flowLegend: '노란색: 입수 · 하늘색: 출수',
          diagTitle: '🩺 수질·수류·합사·이끼 생태 진단 리포트',
          footer: '어항 레이아웃 & 물고기 생태 시뮬레이터',
          summaryModalTitle: '📋 현재 어항 세팅 요약 & 월간 유지비 리포트',
          close: '✕ 닫기',
          copy: '📋 텍스트 복사',
          initLog: '🚀 어항 시뮬레이터가 준비되었습니다. 아이템을 클릭해 상세 정보를 보거나 드래그해 배치하세요.',
          toastSaved: '💾 현재 어항 세팅이 저장되었습니다.',
          toastLoaded: '📂 저장된 세팅을 불러왔습니다.',
          toastNoSave: '저장된 세팅 데이터가 없습니다.',
          toastCopied: '📋 세팅 요약표가 복사되었습니다!',
          toastReset: '🔄 수조와 장비(여과기·히터·조명·기포기·CO₂·바닥재)가 모두 초기화되었습니다.',
          toastFed: '🍖 먹이를 급여했습니다.',
          toastScraped: '🧽 유리벽 이끼를 청소했습니다.',
          toastBacteria: '🧪 박테리아제를 투입했습니다.',
          toastWaterChange: '💧 50% 환수 + 바닥 사이펀 청소를 진행했습니다.',
          customDim: '사용자 정의 규격'
        },
        en: {
          brandTitle: 'Aquarium Layout & Fish Ecosystem Simulator',
          brandSub: '2D Front Layout · Filter Intake/Outflow Flow Blueprint · {N} Species · Nitrogen Cycle & Algae',
          save: '💾 Save',
          load: '📂 Load',
          summary: '📋 Summary & Power',
          reset: '🔄 Reset',
          stageTitle: '🖼️ 2D Front Tank Layout & Live Ecosystem Simulation',
          collapseOn: '📌 Collapse',
          collapseOff: '📌 Expand',
          zoomLabel: (z) => `Zoom ${Math.round(z * 100)}%`,
          canvasHint: '💡 Tap to select · drag to move',
          lightOn: (b) => `☀️ Lights ON (${b}%)`,
          lightOff: '🌙 Lights OFF / Night',
          feed: '🍖 Feed Fish',
          scrape: '🧽 Clean Algae',
          nightOff: '🌙 Night Mode: OFF',
          nightOn: '🌙 Night Mode: ON',
          gridOn: '📐 Grid: ON',
          gridOff: '📐 Grid: OFF',
          zoomOut: '➖ Out',
          zoomIn: '➕ In',
          kpiVol: 'Gross / Net Volume',
          kpiTempPh: 'Temp / pH · Hardness',
          kpiFlow: 'Turnover · Flow Rate',
          kpiDo: 'DO · Glass Algae',
          kpiStock: 'Stocking Level ({N} Species)',
          kpiPower: 'Power · Est. Monthly Cost',
          step1h: '+1h',
          step6h: '+6h',
          step24h: '+24h',
          autoOn: '⏸ Pause',
          autoOff: '▶ Auto Run',
          waterChange: '💧 50% Water Change',
          bacteria: '🧪 Bio Bacteria',
          tabTank: '① Tank & Substrate',
          tabGear: '② Filter·Heater·Light',
          tabLayout: '③ Hardscape & Plants',
          tabFish: '④ Livestock (90)',
          flowTitle: '🧭 Filter flow direction',
          flowLegend: 'Yellow: Intake · Sky Blue: Outflow',
          diagTitle: '🩺 Water, Flow, Compatibility & Algae Diagnostics',
          footer: 'Aquarium Layout & Fish Ecosystem Simulator',
          summaryModalTitle: '📋 Tank Setup Summary & Monthly Power Estimate',
          close: '✕ Close',
          copy: '📋 Copy Text',
          initLog: '🚀 Simulator ready. Click any item for details or drag items directly inside the tank.',
          toastSaved: '💾 Aquarium setup saved.',
          toastLoaded: '📂 Saved setup loaded.',
          toastNoSave: 'No saved setup found.',
          toastCopied: '📋 Summary copied to clipboard!',
          toastReset: '🔄 Tank and all equipment (filter, heater, light, air, CO₂, substrate) reset.',
          toastFed: '🍖 Fish fed!',
          toastScraped: '🧽 Glass algae scraped clean!',
          toastBacteria: '🧪 Nitrifying bacteria dosed!',
          toastWaterChange: '💧 50% water change + gravel siphon done!',
          customDim: 'Custom Dimensions'
        },
        ja: {
          brandTitle: '水槽レイアウト＆魚類生態シミュレーター',
          brandSub: '2D正面レイアウト・ろ過器入排水水流図・{N}種生体・窒素サイクル＆コケ管理',
          save: '💾 保存',
          load: '📂 読込',
          summary: '📋 概要・電気代',
          reset: '🔄 リセット',
          stageTitle: '🖼️ 2D正面水槽レイアウト＆リアルタイム生態シミュレーション',
          collapseOn: '📌 水槽を畳む',
          collapseOff: '📌 水槽を開く',
          zoomLabel: (z) => `拡大 ${Math.round(z * 100)}%`,
          canvasHint: '💡 タップで選択 · ドラッグで移動',
          lightOn: (b) => `☀️ 点灯中 (${b}%)`,
          lightOff: '🌙 消灯 / 夜間モード',
          feed: '🍖 給餌する',
          scrape: '🧽 コケ掃除',
          nightOff: '🌙 夜間モード: OFF',
          nightOn: '🌙 夜間モード: ON',
          gridOn: '📐 グリッド: ON',
          gridOff: '📐 グリッド: OFF',
          zoomOut: '➖ 縮小',
          zoomIn: '➕ 拡大',
          kpiVol: '総水量 / 実水量',
          kpiTempPh: '水温 / pH · 硬度',
          kpiFlow: '循環回数 · 流量',
          kpiDo: '溶存酸素 · コケ率',
          kpiStock: '収容率 ({N}種図鑑)',
          kpiPower: '消費電力 · 月額電気代',
          step1h: '+1時間',
          step6h: '+6時間',
          step24h: '+24時間',
          autoOn: '⏸ 一時停止',
          autoOff: '▶ 自動進行',
          waterChange: '💧 50%換水',
          bacteria: '🧪 バクテリア剤',
          tabTank: '① 水槽・底床',
          tabGear: '② ろ過・水温・照明',
          tabLayout: '③ 流木・石・水草',
          tabFish: '④ 生体導入 (90)',
          flowTitle: '🧭 ろ過器の水流方向',
          flowLegend: '黄: 入水 · 水色: 排水',
          diagTitle: '🩺 水質・水流・混泳・コケ生態診断レポート',
          footer: '水槽レイアウト＆魚類生態シミュレーター',
          summaryModalTitle: '📋 現在の水槽設定サマリー＆月額電気代',
          close: '✕ 閉じる',
          copy: '📋 テキストコピー',
          initLog: '🚀 シミュレーター起動完了。カードをタップして詳細確認、または水槽内でドラッグ配置できます。',
          toastSaved: '💾 水槽設定を保存しました。',
          toastLoaded: '📂 保存した設定を読み込みました。',
          toastNoSave: '保存された設定がありません。',
          toastCopied: '📋 サマリーをコピーしました！',
          toastReset: '🔄 水槽と機材（ろ過・ヒーター・照明・エア・CO₂・底床）をすべてリセットしました。',
          toastFed: '🍖 餌を与えました！',
          toastScraped: '🧽 ガラス面のコケを掃除しました！',
          toastBacteria: '🧪 バクテリア剤を投入しました！',
          toastWaterChange: '💧 50%換水＋底砂掃除を実行しました！',
          customDim: 'カスタム寸法'
        }
      };

      const t = (key) => {
        const lang = state.lang || 'ko';
        const v = (I18N[lang] && I18N[lang][key] !== undefined) ? I18N[lang][key] : I18N.ko[key];
        return typeof v === 'string' && v.includes('{N}') ? v.replace('{N}', SPECIES.length) : v;
      };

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
        { id: 'hob_filter', type: 'hob', name: { ko: '대용량 걸이식 여과기 (HOB)', en: 'High-Flow HOB Filter', ja: '大容量外掛けフィルター' }, lph: 480, bio: 19, watts: 6, desc: { ko: '설치 간편 · 수면 낙차 산소 공급', en: 'Easy hang-on with surface oxygen', ja: '設置簡単・水面落下で酸素供給' } },
        { id: 'internal_side', type: 'internal', name: { ko: '내부 측면 여과기', en: 'Internal Power Filter', ja: '水中側面フィルター' }, lph: 550, bio: 14, watts: 8, desc: { ko: '강력한 직진 수류 · 물리 여과', en: 'Strong directional flow & filtration', ja: '直線水流・物理ろ過に優れる' } },
        { id: 'overhead_box', type: 'overhead', name: { ko: '상면 여과기 (3단 여과박스)', en: '3-Tier Overhead Filter', ja: '3段上部フィルター' }, lph: 750, bio: 48, watts: 12, desc: { ko: '수조 상단 거치 · 산소 포화도 최상', en: 'Top-mounted 3-tray high DO', ja: '上部設置3段・溶存酸素抜群' } },
        { id: 'sump_system', type: 'sump', name: { ko: '하부 섬프 여과 시스템', en: 'Bottom Sump System', ja: '下部オーバーフロー水槽（サンプ）' }, lph: 1600, bio: 95, watts: 28, desc: { ko: '대형항·과밀항 최상급 생물학적 여과', en: 'Maximum bio-capacity for large tanks', ja: '大型・高過密水槽向け最高峰ろ過' } }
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
        { id: 'none', name: { ko: '히터 없음 (실온 21°C)', en: 'No Heater (Room 21°C)', ja: 'ヒーターなし（室温21°C）' }, target: 21, watts: 0, cooling: false },
        { id: 'heater_25', name: { ko: '자동 히터 25°C 설정', en: 'Auto Heater 25°C', ja: 'オートヒーター 25°C' }, target: 25, watts: 75, cooling: false },
        { id: 'heater_27', name: { ko: '자동 히터 27°C (열대어/치료)', en: 'Auto Heater 27°C (Tropical)', ja: 'オートヒーター 27°C（熱帯魚）' }, target: 27, watts: 100, cooling: false },
        { id: 'chiller_18', name: { ko: '냉각팬/칠러 18°C (우파루파·계류)', en: 'Chiller / Fan 18°C (Axolotl)', ja: '冷却ファン/クーラー 18°C' }, target: 18, watts: 65, cooling: true }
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
        { id: 'tunze_6015', name: { ko: '툰제 나노스트림 6015 (유량 조절형)', en: 'Tunze Turbelle nanostream 6015', ja: 'トゥンゼ ナノストリーム 6015' }, lph: 1800, watts: 5.5, est: ['watts'] },
        { id: 'sicce_voyager_nano', name: { ko: '시체 보이저 나노', en: 'Sicce Voyager Nano', ja: 'シッチェ ボイジャー ナノ' }, lph: 2000, watts: 5, est: ['watts'] },
        { id: 'jebao_sow4', name: { ko: '제바오 SOW-4 (컨트롤러형 인기)', en: 'Jebao SOW-4 (with controller)', ja: 'ジェバオ SOW-4（コントローラー付き）' }, lph: 4000, watts: 12, est: ['lph', 'watts'] },
        { id: 'tunze_6040', name: { ko: '툰제 나노스트림 6040 (대형)', en: 'Tunze Turbelle nanostream 6040', ja: 'トゥンゼ ナノストリーム 6040' }, lph: 4500, watts: 7, est: ['watts'] }
      ];
      const getWavePump = () => WAVE_PUMPS.find(w => w.id === state.wavePumpId) || WAVE_PUMPS[0];
      const AIR_PUMPS = [
        { id: 'none', name: { ko: '기포기 없음', en: 'No Air Pump', ja: 'エアポンプなし' }, lpm: 0, ratedL: 0, watts: 0, outlets: 0 },
        { id: 'suisaku_sspp7s', name: { ko: '수작 스이신 SSPP-7S', en: 'Suisaku Suishin SSPP-7S', ja: '水作 水心 SSPP-7S' }, lpm: 1.0, ratedL: 25, watts: 1.2, outlets: 1, est: ['watts'], desc: { ko: '초소형·초저소음 · 30cm 이하', en: 'Tiny & ultra-quiet · tanks ≤30cm', ja: '超小型・超静音 · 30cm以下' } },
        { id: 'gex_eair1500sb', name: { ko: 'GEX e-AIR 1500SB', en: 'GEX e-AIR 1500SB', ja: 'GEX e〜AIR 1500SB' }, lpm: 1.5, ratedL: 60, watts: 2.0, outlets: 1, est: ['lpm'], desc: { ko: '60cm·수심 40cm 이하 · 정숙형', en: '≤60cm, ≤40cm deep · quiet', ja: '60cm・水深40cm以下 · 静音' } },
        { id: 'gex_silent2000s', name: { ko: 'GEX 사일런트 포스 2000S', en: 'GEX Silent Force 2000S', ja: 'GEX サイレントフォース 2000S' }, lpm: 2.0, ratedL: 60, watts: 2.5, outlets: 1, est: ['watts'], desc: { ko: '60cm 이하 · 저진동·저소음', en: '≤60cm · low vibration', ja: '60cm以下 · 低振動' } },
        { id: 'gex_eair2000sb', name: { ko: 'GEX e-AIR 2000SB', en: 'GEX e-AIR 2000SB', ja: 'GEX e〜AIR 2000SB' }, lpm: 2.0, ratedL: 200, watts: 2.5, outlets: 1, est: ['lpm', 'watts'], desc: { ko: '120cm·수심 50cm 이하 · 유량 조절', en: '≤120cm, ≤50cm deep · adjustable', ja: '120cm・水深50cm以下 · 流量調整' } },
        { id: 'gex_eair4000wb', name: { ko: 'GEX e-AIR 4000WB (2구)', en: 'GEX e-AIR 4000WB (2 outlets)', ja: 'GEX e〜AIR 4000WB（2口）' }, lpm: 4.0, ratedL: 120, watts: 3.5, outlets: 2, est: ['lpm', 'watts'], desc: { ko: '2구 · 구당 60cm 이하 수조', en: '2 outlets · ≤60cm tank each', ja: '2口 · 1口あたり60cm以下' } },
        { id: 'gex_eair6000wb', name: { ko: 'GEX e-AIR 6000WB (2구)', en: 'GEX e-AIR 6000WB (2 outlets)', ja: 'GEX e〜AIR 6000WB（2口）' }, lpm: 6.0, ratedL: 250, watts: 5.0, outlets: 2, est: ['watts'], desc: { ko: '120cm 이하 · 2구 대용량', en: '≤120cm · high output', ja: '120cm以下 · 大吐出' } },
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
      const getAirPump = () => AIR_PUMPS.find(p => p.id === state.airPumpId) || AIR_PUMPS[0];
      const aerationO2Of = (p, netL) => (p.ratedL ? Number(Math.min(1.5, 0.35 + 0.55 * Math.min(2, p.ratedL / Math.max(5, netL))).toFixed(1)) : 0);

      // =========================================================================
      // 3. HARDSCAPE (18) & AQUATIC PLANTS (20)
      // =========================================================================
      const HARDSCAPES = [
        { id: 'dw_branch', cat: 'wood', name: { ko: '가지유목 (슬림 브런치)', en: 'Slim Branch Driftwood', ja: 'ブランチ流木（スリム）' }, volL: 1.4, phDelta: -0.15, w: 0.24, h: 0.34, desc: { ko: '5갈래 사슴뿔형 잔가지 실루엣', en: 'Multi-branch antler silhouette', ja: '枝分かれした鹿角シルエット' } },
        { id: 'dw_mangrove', cat: 'wood', name: { ko: '맹그로브 유목', en: 'Mangrove Driftwood', ja: 'マングローブ流木' }, volL: 2.2, phDelta: -0.2, w: 0.26, h: 0.30, desc: { ko: '붉은갈색 묵직한 밑동과 굵은 기둥', en: 'Heavy reddish base and trunk', ja: '赤褐色の重厚な根元と幹' } },
        { id: 'dw_log', cat: 'wood', name: { ko: '통나무 은신처 유목', en: 'Hollow Log Cave Wood', ja: 'シェルター丸太流木' }, volL: 2.0, phDelta: -0.1, w: 0.24, h: 0.16, desc: { ko: '안시·새우·코리도라스 은신 구멍', en: 'Hideout hole for plecos & shrimp', ja: 'プレコ・エビの隠れ家穴' } },
        { id: 'dw_bonsai', cat: 'wood', name: { ko: '본사이 트리 유목', en: 'Bonsai Tree Wood', ja: '盆栽ツリー流木' }, volL: 1.8, phDelta: -0.15, w: 0.24, h: 0.32, desc: { ko: '3단 초록 모스 수관의 분재형 나무', en: '3-tier moss canopy bonsai tree', ja: '3段モス樹冠の盆栽スタイル' } },
        { id: 'dw_root', cat: 'wood', name: { ko: '뿌리 유목 (스파이더 루트)', en: 'Spider Root Driftwood', ja: 'スパイダーウッド' }, volL: 2.1, phDelta: -0.2, w: 0.28, h: 0.28, desc: { ko: '사방으로 뻗어 바닥을 짚는 뿌리형', en: 'Spreading roots anchoring to substrate', ja: '底床へ広がる根系流木' } },
        { id: 'dw_arch', cat: 'wood', name: { ko: '아치형 브릿지 유목', en: 'Arch Bridge Driftwood', ja: 'アーチ流木' }, volL: 2.3, phDelta: -0.15, w: 0.32, h: 0.24, desc: { ko: '어류가 아래로 통과하는 반원 아치', en: 'Semi-arch bridge for fish passage', ja: '魚がくぐる半円アーチ構造' } },

        { id: 'st_seiryu', cat: 'stone', name: { ko: '청룡석 (주름 암석)', en: 'Seiryu Stone', ja: '青龍石' }, volL: 2.0, phDelta: 0.25, w: 0.17, h: 0.22, desc: { ko: '날카로운 능선과 흰 석영 맥무늬', en: 'Sharp ridges with white quartz veins', ja: '鋭い稜線と白い石英の筋模様' } },
        { id: 'st_ohko', cat: 'stone', name: { ko: '황호석 (드래곤 스톤)', en: 'Ohko / Dragon Stone', ja: '黄虎石（ドラゴンストーン）' }, volL: 1.7, phDelta: 0.0, w: 0.16, h: 0.23, desc: { ko: '황토색 벌집 다공질 · pH 변화 없음', en: 'Ochre textured stone · Neutral pH', ja: '黄土色の凹凸石・pH影響なし' } },
        { id: 'st_lava', cat: 'stone', name: { ko: '적화산석 (다공질 화산암)', en: 'Red Lava Rock', ja: '赤溶岩石' }, volL: 1.5, phDelta: 0.0, w: 0.16, h: 0.18, desc: { ko: '검붉은 화산 기공 · 여과 박테리아 활착', en: 'Porous volcanic rock for bacteria', ja: '多孔質でバクテリア定着に最適' } },
        { id: 'st_unam', cat: 'stone', name: { ko: '운암석 (블랙 락)', en: 'Unam Black Stone', ja: '雲岩石（ブラックロック）' }, volL: 2.1, phDelta: 0.05, w: 0.19, h: 0.20, desc: { ko: '먹빛 단층 결 · 수초 녹색과 강한 대비', en: 'Dark strata contrast with green plants', ja: '黒色層理・緑の水草と高コントラスト' } },
        { id: 'st_mountain', cat: 'stone', name: { ko: '마운틴 스톤 (첩첩산중석)', en: 'Mountain Peak Stone', ja: 'マウンテンストーン' }, volL: 2.4, phDelta: 0.15, w: 0.20, h: 0.27, desc: { ko: '우뚝 솟은 봉우리형 이와구미 주석', en: 'Towering peak stone for Iwagumi', ja: 'そびえる峰型の石組主石' } },
        { id: 'st_river', cat: 'stone', name: { ko: '계류 몽돌 (강돌 세트)', en: 'Stream River Pebbles', ja: '渓流の川石セット' }, volL: 1.6, phDelta: 0.05, w: 0.18, h: 0.13, desc: { ko: '둥글고 매끈한 한국 계곡 강돌', en: 'Smooth rounded stream stones', ja: '丸みを帯びた滑らかな川石' } },
        { id: 'st_white', cat: 'stone', name: { ko: '백자갈 / 설산석', en: 'White Snow Stone', ja: '白砂利・雪山石' }, volL: 1.5, phDelta: 0.3, w: 0.16, h: 0.17, desc: { ko: '눈 덮인 설산 느낌의 밝은 흰색 암석', en: 'Bright white peak stone', ja: '雪山のような明るい白色石' } },
        { id: 'st_slate', cat: 'stone', name: { ko: '현무암 판석 (계단석)', en: 'Basalt Terrace Slate', ja: '玄武岩プレート石' }, volL: 1.8, phDelta: 0.0, w: 0.22, h: 0.14, desc: { ko: '납작한 층상 구조 · 소일 단차 고정', en: 'Flat slab for soil terracing', ja: '平らな層状石・ソイル段差保持' } },

        { id: 'dc_shrimp_tube', cat: 'decor', name: { ko: '새우 3단 토관 은신처', en: '3-Tier Shrimp Tube', ja: 'エビ用3連土管シェルター' }, volL: 0.5, phDelta: 0.0, w: 0.12, h: 0.10, desc: { ko: '치비·체리새우·비쉬림프 탈피 보호', en: 'Molting & fry shelter for shrimp', ja: '脱皮や稚エビを保護する土管' } },
        { id: 'dc_pleco_cave', cat: 'decor', name: { ko: '안시 산란 토관', en: 'Pleco Breeding Cave', ja: 'プレコ産卵シェルター' }, volL: 0.6, phDelta: 0.0, w: 0.14, h: 0.09, desc: { ko: '반원형 테라코타 번식·휴식 동굴', en: 'Terracotta cave for plecos', ja: 'テラコッタ製の産卵・休息洞窟' } },
        { id: 'dc_ruin_arch', cat: 'decor', name: { ko: '이끼 낀 고대 석조 아치', en: 'Mossy Stone Ruin Arch', ja: '苔むした古代石造アーチ' }, volL: 1.2, phDelta: 0.05, w: 0.18, h: 0.18, desc: { ko: '중경 포인트 석조 구조물', en: 'Midground stone ruin accent', ja: '中景のアクセントになる石造遺跡' } },
        { id: 'dc_moss_ball', cat: 'decor', name: { ko: '마리모 (녹색 이끼볼)', en: 'Marimo Moss Ball', ja: 'マリモ（緑の藻玉）' }, volL: 0.2, phDelta: 0.0, w: 0.08, h: 0.08, desc: { ko: '귀여운 둥근 벨벳 녹조류 포인트', en: 'Velvety round green moss ball', ja: '丸いベルベット状の緑色マリモ' } },
        { id: 'tt_float_dock', cat: 'turtle', name: { ko: '측면 부착형 거북 섬 (터틀 독)', en: 'Side-mounted Turtle Dock', ja: '側面取付け型の浮島（タートルドック）' }, volL: 0.3, phDelta: 0, w: 0.22, h: 0.08, desc: { ko: '흡착판으로 좌·우 유리에 붙여 수면에 띄우는 육지 · 놓으면 가까운 벽에 붙어요', en: 'Suction-cup dock on the left or right glass at the waterline; snaps to the nearer wall', ja: '吸盤で左右のガラスに付ける水面の陸地・近い壁に自動で付く' } },
        { id: 'tt_cork', cat: 'turtle', name: { ko: '코르크 바크 육지', en: 'Cork Bark Island', ja: 'コルクバーク浮島' }, volL: 0.4, phDelta: -0.05, w: 0.2, h: 0.1, desc: { ko: '물에 뜨는 천연 코르크 · 가볍고 미끄럽지 않음', en: 'Natural floating cork, light and grippy', ja: '水に浮く天然コルク' } },
        { id: 'tt_topper', cat: 'turtle', name: { ko: '수조 위 상단 육지 (탑퍼)', en: 'Above-tank Basking Topper', ja: '水槽上部の陸地（トッパー）' }, volL: 0, phDelta: 0, w: 0.3, h: 0.35, desc: { ko: '수조 위에 얹어 바깥으로 나오는 아크릴 육지 · 경사로가 물까지 내려가요 · 좌·우 끝에 놓여요', en: 'Acrylic basking box sitting on top of the tank with a ramp down to the water; placed at the left or right end', ja: '水槽の上に載せるアクリル陸地・スロープで水面へ・左右の端に配置' } },
        { id: 'tt_hide', cat: 'turtle', name: { ko: '거북 반원 은신처', en: 'Turtle Half-log Hide', ja: 'カメ用ハーフログシェルター' }, volL: 1.2, phDelta: -0.05, w: 0.2, h: 0.12, desc: { ko: '바닥에서 쉬는 사향거북류가 좋아하는 은신처', en: 'Hide for bottom-walking musk turtles', ja: '底を歩くニオイガメ類の隠れ家' } }
      ];

      const PLANTS = [
        { id: 'pl_hairgrass', zone: 'fg', name: { ko: '미니 헤어글라스', en: 'Dwarf Hairgrass', ja: 'ショートヘアグラス' }, co2Need: { ko: '권장', en: 'Recommended', ja: '推奨' }, lightNeed: { ko: '중광', en: 'Medium', ja: '中光' }, w: 0.14, h: 0.10, desc: { ko: '가늘고 뾰족한 잔디형 전경초', en: 'Fine grass-like foreground carpet', ja: '繊細な芝生状の前景草' } },
        { id: 'pl_cuba', zone: 'fg', name: { ko: '쿠바펄 (HC Cuba)', en: 'HC Cuba', ja: 'キューバパールグラス' }, co2Need: { ko: '필수', en: 'Required', ja: '必須' }, lightNeed: { ko: '고광', en: 'High', ja: '強光' }, w: 0.15, h: 0.07, desc: { ko: '미세한 밝은 연두빛 융단 카펫', en: 'Tiny bright green carpet leaves', ja: '明るい黄緑色の絨毯状前景草' } },
        { id: 'pl_monte', zone: 'fg', name: { ko: '뉴라지 펄그라스', en: 'Monte Carlo', ja: 'ニューラージパールグラス' }, co2Need: { ko: '권장', en: 'Recommended', ja: '推奨' }, lightNeed: { ko: '중광', en: 'Medium', ja: '中光' }, w: 0.15, h: 0.08, desc: { ko: '둥글고 통통한 밝은 녹색 잎', en: 'Rounded lush bright green leaves', ja: '丸みのある明るい緑の葉' } },
        { id: 'pl_glosso', zone: 'fg', name: { ko: '글로소스티그마', en: 'Glossostigma', ja: 'グロッソスティグマ' }, co2Need: { ko: '권장', en: 'Recommended', ja: '推奨' }, lightNeed: { ko: '고광', en: 'High', ja: '強光' }, w: 0.15, h: 0.08, desc: { ko: '주걱 모양 잎이 촘촘히 기어가는 전경', en: 'Creeping spoon-shaped foreground', ja: 'スプーン状の葉が這うように広がる' } },
        { id: 'pl_moss', zone: 'fg', name: { ko: '자바 / 위핑 모스', en: 'Java / Weeping Moss', ja: 'ウィローモス・ウィーピングモス' }, co2Need: { ko: '불필요', en: 'Optional', ja: '不要' }, lightNeed: { ko: '저광', en: 'Low', ja: '弱光' }, w: 0.14, h: 0.09, desc: { ko: '짙은 녹색의 푹신한 이끼 쿠션', en: 'Soft dark-green moss cushion', ja: '濃緑色の柔らかなコケマット' } },

        { id: 'pl_anubias', zone: 'mg', name: { ko: '아누비아스 나나', en: 'Anubias Nana', ja: 'アヌビアス・ナナ' }, co2Need: { ko: '불필요', en: 'Optional', ja: '不要' }, lightNeed: { ko: '저광', en: 'Low', ja: '弱光' }, w: 0.15, h: 0.17, desc: { ko: '도톰하고 둥근 진녹색 음성수초', en: 'Hardy dark-green rhizome plant', ja: '丈夫な濃緑色の陰性水草' } },
        { id: 'pl_buce', zone: 'mg', name: { ko: '부세파란드라 (청록 펄)', en: 'Bucephalandra', ja: 'ブセファランドラ' }, co2Need: { ko: '불필요', en: 'Optional', ja: '不要' }, lightNeed: { ko: '저광', en: 'Low', ja: '弱光' }, w: 0.14, h: 0.16, desc: { ko: '푸른빛 물결 잎과 은은한 메탈릭 광택', en: 'Wavy blue-green leaves with sheen', ja: '青緑色の波打つ葉とラメ光沢' } },
        { id: 'pl_javafern', zone: 'mg', name: { ko: '자바펀 (미크로소리움)', en: 'Java Fern', ja: 'ミクロソリウム（ジャワファン）' }, co2Need: { ko: '불필요', en: 'Optional', ja: '不要' }, lightNeed: { ko: '저광', en: 'Low', ja: '弱光' }, w: 0.17, h: 0.24, desc: { ko: '길고 뾰족한 칼날 잎이 부채꼴로 뻗음', en: 'Pointed ribbon fronds from rhizome', ja: '細長い葉が放射状に広がる陰性草' } },
        { id: 'pl_crypto', zone: 'mg', name: { ko: '크립토코리네 웬드티 브라운', en: 'Cryptocoryne Wendtii', ja: 'クリプトコリネ・ウェンティ' }, co2Need: { ko: '불필요', en: 'Optional', ja: '不要' }, lightNeed: { ko: '저광', en: 'Low', ja: '弱光' }, w: 0.16, h: 0.18, desc: { ko: '적갈색·올리브빛 주름진 잎의 중경초', en: 'Bronze-brown rippled midground leaves', ja: '赤褐色〜オリーブ色の波打つ中景草' } },
        { id: 'pl_bolbitis', zone: 'mg', name: { ko: '볼비티스 (아프리카 물고사리)', en: 'Bolbitis Heudelotii', ja: 'ボルビティス・ヒュディロティ' }, co2Need: { ko: '권장', en: 'Recommended', ja: '推奨' }, lightNeed: { ko: '중광', en: 'Medium', ja: '中光' }, w: 0.18, h: 0.23, desc: { ko: '에메랄드빛 투명한 깃털형 고사리 잎', en: 'Translucent emerald fern fronds', ja: '透明感のあるエメラルドの羽状葉' } },

        { id: 'pl_rotala', zone: 'bg', name: { ko: "로탈라 H'ra (레드)", en: "Rotala H'ra", ja: 'ロタラ・hra（レッド）' }, co2Need: { ko: '권장', en: 'Recommended', ja: '推奨' }, lightNeed: { ko: '고광', en: 'High', ja: '強光' }, w: 0.15, h: 0.42, desc: { ko: '하단 녹색에서 상단 주황·붉은빛 그라데이션', en: 'Green base to orange-red crown', ja: '下部は緑・上部は橙〜赤のグラデ' } },
        { id: 'pl_ludwigia', zone: 'bg', name: { ko: '루드위지아 슈퍼레드', en: 'Ludwigia Super Red', ja: 'ルドウィジア・スーパーレッド' }, co2Need: { ko: '권장', en: 'Recommended', ja: '推奨' }, lightNeed: { ko: '중광', en: 'Medium', ja: '中光' }, w: 0.15, h: 0.40, desc: { ko: '줄기부터 마주난 잎 전체가 진홍색', en: 'Deep crimson opposite stem leaves', ja: '茎から葉まで鮮やかな深紅色' } },
        { id: 'pl_vallisneria', zone: 'bg', name: { ko: '나사 발리스네리아', en: 'Corkscrew Vallisneria', ja: 'スクリュー・バリスネリア' }, co2Need: { ko: '불필요', en: 'Optional', ja: '不要' }, lightNeed: { ko: '저광', en: 'Low', ja: '弱光' }, w: 0.15, h: 0.46, desc: { ko: '수면까지 길게 뻗는 나선형 리본 잎', en: 'Tall twisted ribbon background blades', ja: '水面まで伸びるねじれリボン葉' } },
        { id: 'pl_sword', zone: 'bg', name: { ko: '아마존 소드', en: 'Amazon Sword', ja: 'アマゾンソード' }, co2Need: { ko: '불필요', en: 'Optional', ja: '不要' }, lightNeed: { ko: '중광', en: 'Medium', ja: '中光' }, w: 0.20, h: 0.36, desc: { ko: '넓은 창 모양의 웅장한 대형 로제트', en: 'Broad lance leaves in a large rosette', ja: '幅広の剣状葉が茂る大型水草' } },
        { id: 'pl_hygrophila', zone: 'bg', name: { ko: '하이그로필라 폴리슈페르마', en: 'Hygrophila Polysperma', ja: 'ハイグロフィラ・ポリスペルマ' }, co2Need: { ko: '불필요', en: 'Optional', ja: '不要' }, lightNeed: { ko: '저광', en: 'Low', ja: '弱光' }, w: 0.15, h: 0.41, desc: { ko: '질산염 흡수력이 뛰어난 연녹색 수초', en: 'Fast-growing light-green nitrate absorber', ja: '硝酸塩吸収力に優れた黄緑有茎草' } },
        { id: 'pl_hornwort', zone: 'bg', name: { ko: '붕어마름 (침엽수형)', en: 'Hornwort', ja: 'マツモ（金魚藻）' }, co2Need: { ko: '불필요', en: 'Optional', ja: '不要' }, lightNeed: { ko: '저광', en: 'Low', ja: '弱光' }, w: 0.14, h: 0.43, desc: { ko: '여우꼬리처럼 풍성한 바늘잎 · 이끼 억제', en: 'Feathery needle whorls suppressing algae', ja: '針状の葉が密生・コケ抑制に有効' } },

        { id: 'pl_frogbit', zone: 'fl', name: { ko: '아마존 프로그비트', en: 'Amazon Frogbit', ja: 'アマゾンフロッグピット' }, co2Need: { ko: '불필요', en: 'Optional', ja: '不要' }, lightNeed: { ko: '중광', en: 'Medium', ja: '中光' }, w: 0.16, h: 0.14, desc: { ko: '둥근 연잎과 수중으로 길게 내린 하얀 뿌리', en: 'Round pads with trailing white roots', ja: '丸い葉と水中に伸びる白い根' } },
        { id: 'pl_salvinia', zone: 'fl', name: { ko: '살비니아 (생이가래)', en: 'Salvinia Minima', ja: 'サルビニア・ククラータ' }, co2Need: { ko: '불필요', en: 'Optional', ja: '不要' }, lightNeed: { ko: '중광', en: 'Medium', ja: '中光' }, w: 0.15, h: 0.10, desc: { ko: '작은 타원형 연두 잎이 촘촘히 떠 있는 부상수초', en: 'Dense chain of small floating pads', ja: '小さな楕円形の葉が連なる浮草' } },
        { id: 'pl_redroot', zone: 'fl', name: { ko: '필란투스 플루이탄스 (레드루트)', en: 'Red Root Floater', ja: 'レッドルートフローター' }, co2Need: { ko: '불필요', en: 'Optional', ja: '不要' }, lightNeed: { ko: '고광', en: 'High', ja: '強光' }, w: 0.15, h: 0.12, desc: { ko: '루비빛 붉은 잎과 붉은 뿌리가 매력적인 부상수초', en: 'Ruby-red pads & roots under strong light', ja: '強光下で赤く染まる美しい浮草' } },
        { id: 'pl_waterlettuce', zone: 'fl', name: { ko: '물배추 (드워프)', en: 'Dwarf Water Lettuce', ja: 'ドワーフフロッグピット（水草）' }, co2Need: { ko: '불필요', en: 'Optional', ja: '不要' }, lightNeed: { ko: '중광', en: 'Medium', ja: '中光' }, w: 0.16, h: 0.14, desc: { ko: '장미꽃 모양의 연녹색 벨벳 로제트 부상수초', en: 'Velvety lime-green floating rosette', ja: 'バラのように重なる黄緑の浮草' } },
        { id: 'pl_dwarf_sag', zone: 'fg', name: { ko: '드워프 사지타리아', en: 'Dwarf Sagittaria', ja: 'ドワーフサジタリア' }, co2Need: { ko: '불필요', en: 'Optional', ja: '不要' }, lightNeed: { ko: '중광', en: 'Medium', ja: '中光' }, w: 0.17, h: 0.11, desc: { ko: '러너로 번지는 넓은 잎 잔디형 전경초', en: 'Broad-bladed grass that spreads by runners', ja: 'ランナーで広がる幅広の芝状前景草' } },
        { id: 'pl_marsilea', zone: 'fg', name: { ko: '마르실리아 크레나타 (네잎클로버)', en: 'Marsilea crenata', ja: 'マルシリア・クレナータ' }, co2Need: { ko: '불필요', en: 'Optional', ja: '不要' }, lightNeed: { ko: '중광', en: 'Medium', ja: '中光' }, w: 0.17, h: 0.05, desc: { ko: '네잎클로버 모양 잎이 낮게 깔리는 전경초', en: 'Low clover-leaf carpet', ja: 'クローバー状の葉が低く広がる' } },
        { id: 'pl_staurogyne', zone: 'fg', name: { ko: '스타우로기네 레펜스', en: 'Staurogyne repens', ja: 'スタウロギネ・レペンス' }, co2Need: { ko: '권장', en: 'Recommended', ja: '推奨' }, lightNeed: { ko: '중광', en: 'Medium', ja: '中光' }, w: 0.17, h: 0.08, desc: { ko: '짧은 줄기에 잎이 촘촘한 덤불형 전경초', en: 'Compact bushy foreground stem', ja: '短い茎に葉が密につく前景草' } },
        { id: 'pl_riccia', zone: 'fg', name: { ko: '리시아 (리치아)', en: 'Riccia fluitans', ja: 'リシア' }, co2Need: { ko: '권장', en: 'Recommended', ja: '推奨' }, lightNeed: { ko: '고광', en: 'High', ja: '強光' }, w: 0.17, h: 0.04, desc: { ko: '밝은 연두색 이끼 같은 매트, 돌에 묶어 사용', en: 'Bright lime moss-like mat, tied to stones', ja: '明るい黄緑のマット状、石に巻いて使う' } },
        { id: 'pl_crypto_parva', zone: 'fg', name: { ko: '크립토코리네 파르바', en: 'Cryptocoryne parva', ja: 'クリプトコリネ・パルバ' }, co2Need: { ko: '불필요', en: 'Optional', ja: '不要' }, lightNeed: { ko: '중광', en: 'Medium', ja: '中光' }, w: 0.1, h: 0.08, desc: { ko: '가장 작은 크립토, 느리게 자라는 전경 로제트', en: 'Tiny slow-growing crypt rosette', ja: '最小のクリプト、成長の遅い前景' } },
        { id: 'pl_pogostemon', zone: 'fg', name: { ko: '포고스테몬 헬페리 (다운오이)', en: 'Pogostemon helferi', ja: 'ポゴステモン・ヘルフェリー' }, co2Need: { ko: '권장', en: 'Recommended', ja: '推奨' }, lightNeed: { ko: '중광', en: 'Medium', ja: '中光' }, w: 0.13, h: 0.11, desc: { ko: '주름진 잎이 별 모양으로 퍼지는 전경초', en: 'Crinkled star-shaped rosette', ja: '縮れた葉が星形に広がる' } },
        { id: 'pl_christmas_moss', zone: 'fg', name: { ko: '크리스마스 모스', en: 'Christmas Moss', ja: 'クリスマスモス' }, co2Need: { ko: '불필요', en: 'Optional', ja: '不要' }, lightNeed: { ko: '저광', en: 'Low', ja: '弱光' }, w: 0.13, h: 0.07, desc: { ko: '트리 모양으로 층층이 자라는 모스', en: 'Moss growing in layered tree-like fronds', ja: 'ツリー状に段々と育つモス' } },
        { id: 'pl_anubias_barteri', zone: 'mg', name: { ko: '아누비아스 바테리', en: 'Anubias barteri', ja: 'アヌビアス・バルテリー' }, co2Need: { ko: '불필요', en: 'Optional', ja: '不要' }, lightNeed: { ko: '저광', en: 'Low', ja: '弱光' }, w: 0.27, h: 0.21, desc: { ko: '넓고 진한 잎, 유목·돌에 활착하는 음성수초', en: 'Broad dark leaves; attach to wood or stone', ja: '幅広く濃い葉、流木や石に活着' } },
        { id: 'pl_javafern_windelov', zone: 'mg', name: { ko: '자바펀 윈델로브', en: 'Java Fern Windelov', ja: 'ミクロソリウム・ウィンデロフ' }, co2Need: { ko: '불필요', en: 'Optional', ja: '不要' }, lightNeed: { ko: '저광', en: 'Low', ja: '弱光' }, w: 0.2, h: 0.24, desc: { ko: '잎 끝이 갈라진 레이스형 자바펀', en: 'Java fern with forked lacy tips', ja: '葉先が細かく分かれるミクロソリウム' } },
        { id: 'pl_crypto_green', zone: 'mg', name: { ko: '크립토코리네 웬드티 그린', en: 'Cryptocoryne wendtii Green', ja: 'クリプトコリネ・ウェンティ・グリーン' }, co2Need: { ko: '불필요', en: 'Optional', ja: '不要' }, lightNeed: { ko: '저광', en: 'Low', ja: '弱光' }, w: 0.17, h: 0.16, desc: { ko: '초록 잎의 튼튼한 로제트형 크립토', en: 'Hardy green crypt rosette', ja: '丈夫な緑のロゼット型クリプト' } },
        { id: 'pl_sagittaria', zone: 'mg', name: { ko: '사지타리아 수불라타', en: 'Sagittaria subulata', ja: 'サジタリア・スブラータ' }, co2Need: { ko: '불필요', en: 'Optional', ja: '不要' }, lightNeed: { ko: '중광', en: 'Medium', ja: '中光' }, w: 0.13, h: 0.24, desc: { ko: '중간 높이의 리본 잎 수초, 러너로 번식', en: 'Mid-height ribbon leaves, spreads by runners', ja: '中景向けのリボン状の葉' } },
        { id: 'pl_blyxa', zone: 'mg', name: { ko: '블릭사 자포니카', en: 'Blyxa japonica', ja: 'ブリクサ・ジャポニカ' }, co2Need: { ko: '필수', en: 'Required', ja: '必須' }, lightNeed: { ko: '고광', en: 'High', ja: '強光' }, w: 0.13, h: 0.16, desc: { ko: '가는 잎이 풍성한 덤불, 강광에 붉은 기', en: 'Fine grassy tuft, reddish under strong light', ja: '細い葉の茂み、強光で赤み' } },
        { id: 'pl_alternanthera', zone: 'mg', name: { ko: '알테르난테라 레이넥키 미니', en: 'Alternanthera reineckii Mini', ja: 'アルテルナンテラ・レインキー・ミニ' }, co2Need: { ko: '필수', en: 'Required', ja: '必須' }, lightNeed: { ko: '고광', en: 'High', ja: '強光' }, w: 0.13, h: 0.19, desc: { ko: '짙은 자주·빨강 잎의 중경 포인트', en: 'Deep purple-red midground accent', ja: '濃い赤紫の中景アクセント' } },
        { id: 'pl_tiger_lotus', zone: 'mg', name: { ko: '레드 타이거 로터스', en: 'Red Tiger Lotus', ja: 'タイガーロータス・レッド' }, co2Need: { ko: '불필요', en: 'Optional', ja: '不要' }, lightNeed: { ko: '중광', en: 'Medium', ja: '中光' }, w: 0.27, h: 0.29, desc: { ko: '붉은 얼룩무늬 둥근 잎, 수련의 일종', en: 'Round red mottled leaves (water lily)', ja: '赤い斑点の丸い葉（スイレンの仲間）' } },
        { id: 'pl_echinodorus_ozelot', zone: 'mg', name: { ko: '에키노도루스 오셀롯', en: 'Echinodorus Ozelot', ja: 'エキノドルス・オセロット' }, co2Need: { ko: '불필요', en: 'Optional', ja: '不要' }, lightNeed: { ko: '중광', en: 'Medium', ja: '中光' }, w: 0.27, h: 0.32, desc: { ko: '점박이 무늬 넓은 잎의 소드 플랜트', en: 'Sword plant with spotted broad leaves', ja: '斑点模様の幅広葉のソード' } },
        { id: 'pl_pearlweed', zone: 'mg', name: { ko: '펄위드 (헤미안투스 미크란테모이데스)', en: 'Pearlweed', ja: 'パールグラス' }, co2Need: { ko: '권장', en: 'Recommended', ja: '推奨' }, lightNeed: { ko: '중광', en: 'Medium', ja: '中光' }, w: 0.13, h: 0.21, desc: { ko: '작은 잎이 촘촘한 연두색 덤불', en: 'Bushy bright-green tiny-leaf stem', ja: '小さな葉が密な明るい緑の茂み' } },
        { id: 'pl_ludwigia_repens', zone: 'bg', name: { ko: '루드위지아 레펜스', en: 'Ludwigia repens', ja: 'ルドウィジア・レペンス' }, co2Need: { ko: '불필요', en: 'Optional', ja: '不要' }, lightNeed: { ko: '중광', en: 'Medium', ja: '中光' }, w: 0.13, h: 0.4, desc: { ko: '둥근 잎, 위쪽은 구릿빛 붉은색', en: 'Round leaves, coppery-red tops', ja: '丸い葉、上部は銅赤色' } },
        { id: 'pl_rotala_rotundifolia', zone: 'bg', name: { ko: '로탈라 로툰디폴리아', en: 'Rotala rotundifolia', ja: 'ロタラ・ロトンディフォリア' }, co2Need: { ko: '불필요', en: 'Optional', ja: '不要' }, lightNeed: { ko: '중광', en: 'Medium', ja: '中光' }, w: 0.13, h: 0.4, desc: { ko: '작은 잎, 끝이 분홍빛으로 물드는 입문 유경초', en: 'Easy stem plant with pink tips', ja: '先端がピンクに色づく入門有茎草' } },
        { id: 'pl_rotala_wallichii', zone: 'bg', name: { ko: '로탈라 왈리키', en: 'Rotala wallichii', ja: 'ロタラ・ワリッキー' }, co2Need: { ko: '필수', en: 'Required', ja: '必須' }, lightNeed: { ko: '고광', en: 'High', ja: '強光' }, w: 0.13, h: 0.37, desc: { ko: '바늘 같은 잎이 붉게 물드는 고급 유경초', en: 'Needle-like leaves turning red', ja: '針状の葉が赤く染まる' } },
        { id: 'pl_limnophila', zone: 'bg', name: { ko: '림노필라 세실리플로라 (암브리아·암불리아)', en: 'Limnophila sessiliflora', ja: 'アンブリア' }, co2Need: { ko: '불필요', en: 'Optional', ja: '不要' }, lightNeed: { ko: '중광', en: 'Medium', ja: '中光' }, w: 0.13, h: 0.45, desc: { ko: '부드러운 바늘잎이 돌려나는 연두 유경초', en: 'Soft whorled needle-leaf stem, lime green', ja: '柔らかな輪生葉の明るい緑' } },
        { id: 'pl_cabomba', zone: 'bg', name: { ko: '카봄바 카롤리니아나', en: 'Cabomba caroliniana', ja: 'カボンバ' }, co2Need: { ko: '권장', en: 'Recommended', ja: '推奨' }, lightNeed: { ko: '고광', en: 'High', ja: '強光' }, w: 0.13, h: 0.48, desc: { ko: '부채꼴 깃털잎의 섬세한 유경초', en: 'Delicate fan-shaped feathery leaves', ja: '扇状の羽のような繊細な葉' } },
        { id: 'pl_bacopa', zone: 'bg', name: { ko: '바코파 카롤리니아나', en: 'Bacopa caroliniana', ja: 'バコパ・カロリニアナ' }, co2Need: { ko: '불필요', en: 'Optional', ja: '不要' }, lightNeed: { ko: '중광', en: 'Medium', ja: '中光' }, w: 0.13, h: 0.4, desc: { ko: '두툼한 둥근 잎이 마주나는 튼튼한 유경초', en: 'Sturdy stem with thick round leaf pairs', ja: '厚い丸葉が対生する丈夫な有茎草' } },
        { id: 'pl_water_wisteria', zone: 'bg', name: { ko: '워터 위스테리아 (하이그로필라 디포르미스)', en: 'Water Wisteria', ja: 'ウォーターウィステリア' }, co2Need: { ko: '불필요', en: 'Optional', ja: '不要' }, lightNeed: { ko: '중광', en: 'Medium', ja: '中光' }, w: 0.2, h: 0.4, desc: { ko: '깊게 갈라진 레이스 잎의 대형 유경초', en: 'Large stem plant with deeply lobed leaves', ja: '深く切れ込んだ葉の大型有茎草' } },
        { id: 'pl_vallisneria_spiralis', zone: 'bg', name: { ko: '발리스네리아 스피랄리스 (꼬인 잎)', en: 'Vallisneria spiralis', ja: 'バリスネリア・スピラリス' }, co2Need: { ko: '불필요', en: 'Optional', ja: '不要' }, lightNeed: { ko: '저광', en: 'Low', ja: '弱光' }, w: 0.13, h: 0.67, desc: { ko: '리본 잎이 나선형으로 꼬여 자라는 후경초', en: 'Ribbon leaves twisting in spirals', ja: 'リボン状の葉がねじれて伸びる' } },
        { id: 'pl_crinum', zone: 'bg', name: { ko: '크리넘 칼라미스트라툼', en: 'Crinum calamistratum', ja: 'クリナム・カラミストラツム' }, co2Need: { ko: '불필요', en: 'Optional', ja: '不要' }, lightNeed: { ko: '저광', en: 'Low', ja: '弱光' }, w: 0.17, h: 0.8, desc: { ko: '물결치는 아주 긴 잎의 구근 수초', en: 'Bulb plant with very long wavy leaves', ja: '波打つ非常に長い葉の球根水草' } },
        { id: 'pl_aponogeton', zone: 'bg', name: { ko: '아포노게톤 크리스푸스', en: 'Aponogeton crispus', ja: 'アポノゲトン・クリスパス' }, co2Need: { ko: '불필요', en: 'Optional', ja: '不要' }, lightNeed: { ko: '중광', en: 'Medium', ja: '中光' }, w: 0.3, h: 0.53, desc: { ko: '가장자리가 물결치는 긴 잎의 구근 수초', en: 'Bulb plant with long ruffled leaves', ja: '縁が波打つ長い葉の球根水草' } },
        { id: 'pl_hydrilla', zone: 'bg', name: { ko: '검정말 (토종)', en: 'Hydrilla (Korean native)', ja: 'クロモ（在来種）' }, co2Need: { ko: '불필요', en: 'Optional', ja: '不要' }, lightNeed: { ko: '저광', en: 'Low', ja: '弱光' }, w: 0.13, h: 0.53, desc: { ko: '국내 하천·저수지 자생, 바늘잎 돌려나기', en: 'Korean native; whorled narrow leaves', ja: '韓国在来、細い葉が輪生' } },
        { id: 'pl_myriophyllum', zone: 'bg', name: { ko: '물수세미 (토종)', en: 'Myriophyllum (Korean native)', ja: 'フサモ（在来種）' }, co2Need: { ko: '불필요', en: 'Optional', ja: '不要' }, lightNeed: { ko: '중광', en: 'Medium', ja: '中光' }, w: 0.13, h: 0.48, desc: { ko: '국내 자생, 깃털 모양 잎이 돌려나는 수초', en: 'Korean native; feathery whorled leaves', ja: '韓国在来、羽状の葉が輪生' } },
        { id: 'pl_duckweed', zone: 'fl', name: { ko: '개구리밥 (토종 부초)', en: 'Duckweed (Korean native)', ja: 'ウキクサ（在来種）' }, co2Need: { ko: '불필요', en: 'Optional', ja: '不要' }, lightNeed: { ko: '중광', en: 'Medium', ja: '中光' }, w: 0.17, h: 0.04, desc: { ko: '아주 작은 잎이 수면을 덮는 토종 부초', en: 'Tiny native leaves covering the surface', ja: '小さな葉が水面を覆う在来浮草' } },
        { id: 'pl_trapa', zone: 'fl', name: { ko: '마름 (토종 부초)', en: 'Water Chestnut Trapa (native)', ja: 'ヒシ（在来種）' }, co2Need: { ko: '불필요', en: 'Optional', ja: '不要' }, lightNeed: { ko: '중광', en: 'Medium', ja: '中光' }, w: 0.23, h: 0.11, desc: { ko: '마름모꼴 잎이 둥글게 펼쳐지는 토종 부초', en: 'Native floater with a rosette of diamond leaves', ja: 'ひし形の葉が放射状に広がる在来種' } },
        { id: 'pl_egeria', zone: 'bg', name: { ko: '아나카리스 (에게리아 덴사)', en: 'Anacharis (Egeria densa)', ja: 'オオカナダモ（アナカリス）' }, co2Need: { ko: '불필요', en: 'Optional', ja: '不要' }, lightNeed: { ko: '중광', en: 'Medium', ja: '中光' }, w: 0.13, h: 0.45, desc: { ko: '금붕어·송사리 어항 단골, 튼튼하고 빨리 자라는 유경초', en: 'Hardy, fast-growing stem plant popular with goldfish', ja: '金魚・メダカ水槽の定番、丈夫でよく育つ有茎草' } },
        { id: 'pl_water_sprite', zone: 'bg', name: { ko: '워터 스프라이트 (물고사리)', en: 'Water Sprite', ja: 'ウォータースプライト' }, co2Need: { ko: '불필요', en: 'Optional', ja: '不要' }, lightNeed: { ko: '중광', en: 'Medium', ja: '中光' }, w: 0.16, h: 0.38, desc: { ko: '사슴뿔처럼 갈라진 부드러운 잎, 심거나 띄워서 키움', en: 'Soft antler-like fronds; plant it or let it float', ja: '鹿の角のように裂けた柔らかい葉、植えても浮かべても育つ' } },
        { id: 'pl_hydrocotyle_trip', zone: 'fg', name: { ko: '하이드로코타일 트리파르티타 (재팬)', en: 'Hydrocotyle tripartita', ja: 'ハイドロコタイル・トリパルティータ' }, co2Need: { ko: '권장', en: 'Recommended', ja: '推奨' }, lightNeed: { ko: '중광', en: 'Medium', ja: '中光' }, w: 0.15, h: 0.09, desc: { ko: '세 갈래 작은 잎이 기면서 퍼지는 전경초', en: 'Tiny three-lobed leaves that creep across the front', ja: '三つに裂けた小さな葉が這うように広がる前景草' } },
        { id: 'pl_pennywort', zone: 'bg', name: { ko: '브라질리언 페니워트', en: 'Brazilian Pennywort', ja: 'ブラジリアン・ペニーワート' }, co2Need: { ko: '불필요', en: 'Optional', ja: '不要' }, lightNeed: { ko: '중광', en: 'Medium', ja: '中光' }, w: 0.14, h: 0.4, desc: { ko: '동전 모양 둥근 잎, 띄워 키워도 잘 자람', en: 'Round coin-shaped leaves; also grows floating', ja: 'コインのような丸い葉、浮かべても育つ' } },
        { id: 'pl_heteranthera', zone: 'bg', name: { ko: '헤테란테라 조스테리폴리아', en: 'Heteranthera zosterifolia', ja: 'ヘテランテラ・ゾステリフォリア' }, co2Need: { ko: '권장', en: 'Recommended', ja: '推奨' }, lightNeed: { ko: '중광', en: 'Medium', ja: '中光' }, w: 0.13, h: 0.36, desc: { ko: '가늘고 긴 잎이 촘촘한 밝은 녹색 유경초', en: 'Bright green stem plant with fine, narrow leaves', ja: '細長い葉が密に付く明るい緑の有茎草' } },
        { id: 'pl_ammannia', zone: 'bg', name: { ko: '암마니아 그라실리스', en: 'Ammannia gracilis', ja: 'アマニア・グラキリス' }, co2Need: { ko: '권장', en: 'Recommended', ja: '推奨' }, lightNeed: { ko: '고광', en: 'High', ja: '強光' }, w: 0.13, h: 0.4, desc: { ko: '주황빛 긴 잎이 돋보이는 붉은 유경초', en: 'Red stem plant with long orange leaves', ja: 'オレンジ色の長い葉が映える赤系有茎草' } },
        { id: 'pl_ludwigia_palustris', zone: 'bg', name: { ko: '루드위지아 팔루스트리스', en: 'Ludwigia palustris', ja: 'ルドウィジア・パルストリス' }, co2Need: { ko: '권장', en: 'Recommended', ja: '推奨' }, lightNeed: { ko: '고광', en: 'High', ja: '強光' }, w: 0.13, h: 0.36, desc: { ko: '강한 빛에서 잎이 짙은 와인색으로 물드는 유경초', en: 'Leaves turn deep wine-red under strong light', ja: '強い光で葉が濃いワインレッドに染まる' } },
        { id: 'pl_hygro_pinnatifida', zone: 'mg', name: { ko: '하이그로필라 피나티피다', en: 'Hygrophila pinnatifida', ja: 'ハイグロフィラ・ピンナティフィダ' }, co2Need: { ko: '권장', en: 'Recommended', ja: '推奨' }, lightNeed: { ko: '중광', en: 'Medium', ja: '中光' }, w: 0.16, h: 0.16, desc: { ko: '깃처럼 갈라진 갈색 잎, 유목·돌에 활착도 가능', en: 'Feathery brown leaves; can attach to wood or stone', ja: '羽状に裂けた茶色の葉、流木や石にも活着' } },
        { id: 'pl_anubias_petite', zone: 'fg', name: { ko: '아누비아스 나나 쁘띠', en: 'Anubias nana Petite', ja: 'アヌビアス・ナナ・プチ' }, co2Need: { ko: '불필요', en: 'Optional', ja: '不要' }, lightNeed: { ko: '저광', en: 'Low', ja: '弱光' }, w: 0.1, h: 0.06, desc: { ko: '손톱만 한 잎의 미니 활착 수초', en: 'Miniature epiphyte with fingernail-sized leaves', ja: '爪ほどの小さな葉のミニ活着水草' } },
        { id: 'pl_pellia', zone: 'fg', name: { ko: '미니 펠리아', en: 'Pellia (Monosolenium)', ja: 'ペリア（ミニペリア）' }, co2Need: { ko: '불필요', en: 'Optional', ja: '不要' }, lightNeed: { ko: '저광', en: 'Low', ja: '弱光' }, w: 0.12, h: 0.06, desc: { ko: '반투명한 잎이 겹겹이 쌓이는 태류, 새우 은신처', en: 'Translucent liverwort that builds up in layers; shrimp cover', ja: '半透明の葉が重なるコケ類、エビの隠れ家に' } },
        { id: 'pl_fissidens', zone: 'fg', name: { ko: '피시덴스 폰타누스', en: 'Fissidens fontanus', ja: 'フィッシデンス・フォンタナス' }, co2Need: { ko: '불필요', en: 'Optional', ja: '不要' }, lightNeed: { ko: '저광', en: 'Low', ja: '弱光' }, w: 0.1, h: 0.05, desc: { ko: '작고 촘촘한 깃털 모양 모스', en: 'Small, dense feather-shaped moss', ja: '小さく密な羽状のモス' } },
        { id: 'pl_flame_moss', zone: 'fg', name: { ko: '플레임 모스', en: 'Flame Moss', ja: 'フレイムモス' }, co2Need: { ko: '불필요', en: 'Optional', ja: '不要' }, lightNeed: { ko: '저광', en: 'Low', ja: '弱光' }, w: 0.1, h: 0.08, desc: { ko: '불꽃처럼 위로 꼬이며 자라는 모스', en: 'Moss that twists upward like flames', ja: '炎のようにねじれながら上へ伸びるモス' } },
      ];

      // =========================================================================
      // 4. 54 SPECIES CATALOG
      // =========================================================================
      const SPECIES = [
        // Korean Native (49)
        { id: 'kr_bitterling', cat: 'native', shape: 'bitterling', name: { ko: '각시붕어', en: 'Korean Rose Bitterling', ja: 'カゼトゲタナゴ系' }, sizeCm: 6.5, bioLoad: 2.2, temp: [14, 24], ph: [6.5, 7.8], flowPref: 'low_med', diet: 'omnivore', schooling: true, color: '#f472b6', finColor: '#fbbf24' },
        { id: 'kr_pale_chub', cat: 'native', shape: 'danio', name: { ko: '피라미', en: 'Pale Chub', ja: 'オイカワ' }, sizeCm: 11.0, bioLoad: 3.4, temp: [12, 24], ph: [6.5, 7.8], flowPref: 'high', diet: 'omnivore', schooling: true, color: '#cbd5e1', finColor: '#f87171' },
        { id: 'kr_dark_chub', cat: 'native', shape: 'danio', name: { ko: '갈겨니', en: 'Dark Chub', ja: 'カワムツ' }, sizeCm: 12.0, bioLoad: 3.6, temp: [10, 22], ph: [6.5, 7.6], flowPref: 'high', diet: 'omnivore', schooling: true, color: '#94a3b8', finColor: '#fb923c' },
        { id: 'kr_mandarin', cat: 'native', shape: 'pleco', name: { ko: '꺽지', en: 'Korean Mandarin Fish', ja: 'コウライケツギョ' }, sizeCm: 14.0, bioLoad: 4.5, temp: [12, 22], ph: [6.5, 7.6], flowPref: 'med_high', diet: 'carnivore', schooling: false, color: '#d97706', finColor: '#fef08a' },
        { id: 'kr_shiri', cat: 'native', shape: 'danio', name: { ko: '쉬리', en: 'Shiri Minnow', ja: 'シリ（韓国渓流魚）' }, sizeCm: 9.0, bioLoad: 2.8, temp: [10, 21], ph: [6.5, 7.5], flowPref: 'high', diet: 'omnivore', schooling: true, color: '#38bdf8', finColor: '#f43f5e' },
        { id: 'kr_loach', cat: 'native', shape: 'cory', name: { ko: '미꾸리', en: 'Oriental Weatherloach', ja: 'ドジョウ' }, sizeCm: 12.0, bioLoad: 3.0, temp: [10, 25], ph: [6.2, 7.8], flowPref: 'low_med', diet: 'omnivore', schooling: false, color: '#a16207', finColor: '#fde047' },
        { id: 'kr_crucian', cat: 'native', shape: 'goldfish', name: { ko: '토종 붕어', en: 'Korean Crucian Carp', ja: '在来フナ' }, sizeCm: 15.0, bioLoad: 5.0, temp: [10, 26], ph: [6.5, 8.0], flowPref: 'low_med', diet: 'omnivore', schooling: false, color: '#9ca3af', finColor: '#d1d5db' },
        { id: 'kr_striped_shiner', cat: 'native', shape: 'bitterling', name: { ko: '줄납자루', en: 'Striped Bitterling', ja: 'ヤリタナゴ系' }, sizeCm: 7.5, bioLoad: 2.4, temp: [12, 24], ph: [6.5, 7.8], flowPref: 'low_med', diet: 'omnivore', schooling: true, color: '#60a5fa', finColor: '#f97316' },
        { id: 'kr_dace', cat: 'native', shape: 'danio', name: { ko: '버들치', en: 'Korean Dace', ja: 'アブラハヤ系' }, sizeCm: 10.0, bioLoad: 2.9, temp: [10, 22], ph: [6.5, 7.6], flowPref: 'med_high', diet: 'omnivore', schooling: true, color: '#a3e635', finColor: '#facc15' },
        { id: 'kr_goby', cat: 'native', shape: 'cory', name: { ko: '밀어', en: 'River Goby', ja: 'ウキゴリ系' }, sizeCm: 8.0, bioLoad: 2.3, temp: [12, 23], ph: [6.5, 7.8], flowPref: 'med_high', diet: 'carnivore', schooling: false, color: '#78716c', finColor: '#eab308' },
        { id: 'kr_medaka', cat: 'native', shape: 'guppy', name: { ko: '한국산 메다카 (송사리)', en: 'Korean Medaka', ja: '韓国メダカ' }, sizeCm: 3.5, bioLoad: 1.2, temp: [14, 26], ph: [6.5, 7.8], flowPref: 'low', diet: 'omnivore', schooling: true, color: '#fcd34d', finColor: '#fef9c3' },
        { id: 'kr_mud_minnow', cat: 'native', shape: 'cory', name: { ko: '종개', en: 'Korean Stone Loach', ja: 'フクドジョウ系' }, sizeCm: 7.0, bioLoad: 2.0, temp: [12, 23], ph: [6.5, 7.6], flowPref: 'med_high', diet: 'omnivore', schooling: false, color: '#b45309', finColor: '#fed7aa' },
        { id: 'kr_gudgeon', cat: 'native', shape: 'danio', name: { ko: '돌고기', en: 'Pungtungia Gudgeon', ja: 'ムギツク系' }, sizeCm: 10.5, bioLoad: 2.9, temp: [12, 24], ph: [6.5, 7.7], flowPref: 'med_high', diet: 'omnivore', schooling: true, color: '#78716c', finColor: '#f59e0b' },
        { id: 'kr_oil_shiner', cat: 'native', shape: 'cory', name: { ko: '기름종개', en: 'Oil Loach', ja: 'スジシマドジョウ系' }, sizeCm: 9.0, bioLoad: 2.2, temp: [12, 24], ph: [6.4, 7.6], flowPref: 'med_high', diet: 'omnivore', schooling: false, color: '#d6d3d1', finColor: '#fbbf24' },
        { id: 'kr_korean_bitterling', cat: 'native', shape: 'bitterling', name: { ko: '떡납줄갱이', en: 'Korean Bitterling', ja: 'チョウセンタナゴ系' }, sizeCm: 5.5, bioLoad: 1.8, temp: [14, 24], ph: [6.5, 7.8], flowPref: 'low_med', diet: 'omnivore', schooling: true, color: '#38bdf8', finColor: '#f472b6' },
        { id: 'kr_false_dace', cat: 'native', shape: 'danio', name: { ko: '참붕어', en: 'False Topmouth Minnow', ja: 'モツゴ' }, sizeCm: 8.5, bioLoad: 2.5, temp: [12, 25], ph: [6.5, 7.9], flowPref: 'low_med', diet: 'omnivore', schooling: true, color: '#94a3b8', finColor: '#64748b' },
        { id: 'kr_goby_rhinogobius', cat: 'native', shape: 'cory', name: { ko: '갈문망둑', en: 'Rhinogobius Goby', ja: 'ヨシノボリ系' }, sizeCm: 7.5, bioLoad: 2.2, temp: [12, 24], ph: [6.5, 7.8], flowPref: 'med_high', diet: 'carnivore', schooling: false, color: '#854d0e', finColor: '#facc15' },
        { id: 'kr_sand_loach', cat: 'native', shape: 'cory', name: { ko: '모래무지', en: 'Sand Gudgeon', ja: 'カマツカ系' }, sizeCm: 13.0, bioLoad: 3.4, temp: [12, 24], ph: [6.5, 7.7], flowPref: 'med_high', diet: 'omnivore', schooling: false, color: '#e7e5e4', finColor: '#a8a29e' },
        { id: 'kr_nakdong_bitterling', cat: 'native', shape: 'bitterling', name: { ko: '낙동납자루', en: 'Nakdong Bitterling', ja: 'ナクトンタナゴ' }, sizeCm: 8.5, bioLoad: 2.5, temp: [12, 24], ph: [6.5, 7.8], flowPref: 'low_med', diet: 'omnivore', schooling: true, color: '#60a5fa', finColor: '#ef4444' },
        { id: 'kr_sword_bitterling', cat: 'native', shape: 'bitterling', name: { ko: '칼납자루', en: 'Sword Bitterling', ja: 'シロヒレタビラ系' }, sizeCm: 10.0, bioLoad: 2.8, temp: [12, 24], ph: [6.5, 7.8], flowPref: 'low_med', diet: 'omnivore', schooling: true, color: '#34d399', finColor: '#f59e0b' },
        { id: 'kr_catfish', cat: 'native', shape: 'catfish', name: { ko: '토종 메기', en: 'Amur Catfish', ja: 'マナマズ' }, sizeCm: 25.0, bioLoad: 8.5, temp: [10, 26], ph: [6.4, 7.8], flowPref: 'low_med', diet: 'carnivore', schooling: false, color: '#44403c', finColor: '#78716c' },
        { id: 'kr_ssogari', cat: 'native', shape: 'pleco', name: { ko: '쏘가리', en: 'Korean Perch', ja: 'コウライオヤニラミ' }, sizeCm: 22.0, bioLoad: 7.5, temp: [10, 22], ph: [6.5, 7.6], flowPref: 'med_high', diet: 'carnivore', schooling: false, color: '#ca8a04', finColor: '#451a03' },
        { id: 'kr_paradise_fish', cat: 'native', shape: 'betta', name: { ko: '버들붕어', en: 'Round-tailed Paradise Fish', ja: 'チョウセンカラッパ系' }, sizeCm: 6.5, bioLoad: 2.0, temp: [14, 26], ph: [6.2, 7.6], flowPref: 'low', diet: 'omnivore', schooling: false, color: '#0284c7', finColor: '#f97316' },
        { id: 'kr_snakehead', cat: 'native', shape: 'catfish', name: { ko: '가물치 (유어)', en: 'Northern Snakehead (Juv.)', ja: 'カムルチー（幼魚）' }, sizeCm: 24.0, bioLoad: 8.0, temp: [12, 26], ph: [6.4, 7.8], flowPref: 'low', diet: 'carnivore', schooling: false, color: '#57534e', finColor: '#1c1917' },
        { id: 'kr_opsariichthys', cat: 'native', shape: 'danio', name: { ko: '끄리', en: 'Three-lips', ja: 'ハス系' }, sizeCm: 18.0, bioLoad: 5.5, temp: [12, 24], ph: [6.5, 7.8], flowPref: 'high', diet: 'carnivore', schooling: true, color: '#e2e8f0', finColor: '#fb7185' },
        { id: 'kr_lanceolate_bitterling', cat: 'native', shape: 'bitterling', name: { ko: '납자루', en: 'Lanceolate Bitterling', ja: 'ヤリタナゴ' }, sizeCm: 8.0, bioLoad: 2.4, temp: [10, 25], ph: [6.5, 7.8], flowPref: 'low_med', diet: 'omnivore', schooling: true, color: '#94a3b8', finColor: '#fb923c' },
        { id: 'kr_rosy_bitterling', cat: 'native', shape: 'bitterling', name: { ko: '흰줄납줄개', en: 'Rosy Bitterling', ja: 'タイリクバラタナゴ' }, sizeCm: 6.0, bioLoad: 2.0, temp: [8, 26], ph: [6.5, 7.8], flowPref: 'low_med', diet: 'omnivore', schooling: true, color: '#d8b4fe', finColor: '#f472b6' },
        { id: 'kr_rhombic_bitterling', cat: 'native', shape: 'bitterling', name: { ko: '납지리', en: 'Rhombic Bitterling', ja: 'カネヒラ' }, sizeCm: 9.0, bioLoad: 2.7, temp: [10, 25], ph: [6.5, 7.8], flowPref: 'low_med', diet: 'herbivore', schooling: true, color: '#a1a1aa', finColor: '#fb7185' },
        { id: 'kr_slender_gudgeon', cat: 'native', shape: 'danio', name: { ko: '긴몰개', en: 'Slender Gudgeon', ja: 'イトモロコ' }, sizeCm: 8.0, bioLoad: 2.2, temp: [10, 25], ph: [6.5, 7.8], flowPref: 'med_high', diet: 'omnivore', schooling: true, color: '#cbd5e1', finColor: '#e2e8f0' },
        { id: 'kr_striped_gudgeon', cat: 'native', shape: 'danio', name: { ko: '줄몰개', en: 'Striped Gudgeon', ja: 'スジモロコ' }, sizeCm: 8.0, bioLoad: 2.2, temp: [10, 25], ph: [6.5, 7.8], flowPref: 'med_high', diet: 'omnivore', schooling: true, color: '#d6d3d1', finColor: '#a8a29e' },
        { id: 'kr_dwarf_minnow', cat: 'native', shape: 'danio', name: { ko: '왜몰개', en: 'Chinese Minnow (Aphyocypris)', ja: 'ヒナモロコ' }, sizeCm: 5.0, bioLoad: 1.4, temp: [8, 26], ph: [6.5, 7.8], flowPref: 'low_med', diet: 'omnivore', schooling: true, color: '#e7e5e4', finColor: '#fde68a' },
        { id: 'kr_false_gudgeon', cat: 'native', shape: 'cory', name: { ko: '버들매치', en: 'Chinese False Gudgeon', ja: 'ツチフキ' }, sizeCm: 10.0, bioLoad: 2.6, temp: [8, 26], ph: [6.5, 7.8], flowPref: 'low_med', diet: 'omnivore', schooling: false, color: '#a8a29e', finColor: '#d6d3d1' },
        { id: 'kr_spined_loach', cat: 'native', shape: 'cory', name: { ko: '참종개', en: 'Korean Spined Loach', ja: 'コウライシマドジョウ' }, sizeCm: 10.0, bioLoad: 2.4, temp: [8, 24], ph: [6.5, 7.8], flowPref: 'med_high', diet: 'omnivore', schooling: false, color: '#fde68a', finColor: '#a16207' },
        { id: 'kr_eight_barbel_loach', cat: 'native', shape: 'cory', name: { ko: '쌀미꾸리', en: 'Eight-barbel Loach', ja: 'ホトケドジョウ類' }, sizeCm: 6.0, bioLoad: 1.5, temp: [8, 24], ph: [6.5, 7.8], flowPref: 'low_med', diet: 'omnivore', schooling: false, color: '#a16207', finColor: '#d6d3d1' },
        { id: 'kr_muddy_loach', cat: 'native', shape: 'cory', name: { ko: '미꾸라지', en: 'Chinese Muddy Loach', ja: 'カラドジョウ' }, sizeCm: 15.0, bioLoad: 3.2, temp: [8, 28], ph: [6.0, 8.0], flowPref: 'low', diet: 'omnivore', schooling: false, color: '#78716c', finColor: '#a8a29e' },
        { id: 'kr_dark_sleeper', cat: 'native', shape: 'cory', name: { ko: '동사리', en: 'Korean Dark Sleeper', ja: 'コウライドンコ' }, sizeCm: 15.0, bioLoad: 4.0, temp: [8, 25], ph: [6.5, 7.8], flowPref: 'low_med', diet: 'carnivore', schooling: false, color: '#78716c', finColor: '#57534e' },
        { id: 'kr_torrent_catfish', cat: 'native', shape: 'catfish', name: { ko: '퉁가리', en: 'Korean Torrent Catfish', ja: 'アカザ類（トンガリ）' }, sizeCm: 10.0, bioLoad: 2.6, temp: [8, 22], ph: [6.5, 7.8], flowPref: 'high', diet: 'carnivore', schooling: false, color: '#a16207', finColor: '#78350f' },
        { id: 'kr_big_bitterling', cat: 'native', shape: 'bitterling', name: { ko: '큰납지리', en: 'Large-finned Bitterling', ja: 'オオタナゴ系' }, sizeCm: 12.0, bioLoad: 3.2, temp: [8, 26], ph: [6.5, 7.8], flowPref: 'low_med', diet: 'omnivore', schooling: true, color: '#cbd5e1', finColor: '#f472b6' },
        { id: 'kr_squalidus', cat: 'native', shape: 'danio', name: { ko: '몰개', en: 'Korean Gudgeon (Molgae)', ja: 'モロコ類（モルゲ）' }, sizeCm: 9.0, bioLoad: 2.3, temp: [8, 26], ph: [6.5, 7.8], flowPref: 'low_med', diet: 'omnivore', schooling: true, color: '#e2e8f0', finColor: '#cbd5e1' },
        { id: 'kr_korean_chub', cat: 'native', shape: 'danio', name: { ko: '참갈겨니', en: 'Korean Chub', ja: 'コウライカワムツ' }, sizeCm: 16.0, bioLoad: 4.2, temp: [8, 24], ph: [6.5, 7.8], flowPref: 'high', diet: 'omnivore', schooling: true, color: '#94a3b8', finColor: '#facc15' },
        { id: 'kr_amur_minnow', cat: 'native', shape: 'danio', name: { ko: '버들개', en: 'Amur Minnow', ja: 'ヤチウグイ系' }, sizeCm: 13.0, bioLoad: 3.2, temp: [4, 20], ph: [6.5, 7.6], flowPref: 'med_high', diet: 'omnivore', schooling: true, color: '#a8a29e', finColor: '#d6d3d1' },
        { id: 'kr_sarcocheilichthys', cat: 'native', shape: 'danio', name: { ko: '참중고기', en: 'Korean Sarcocheilichthys', ja: 'カワヒガイ系' }, sizeCm: 11.0, bioLoad: 2.9, temp: [8, 25], ph: [6.5, 7.8], flowPref: 'med_high', diet: 'omnivore', schooling: true, color: '#d6c7a1', finColor: '#fb923c' },
        { id: 'kr_microphysogobio', cat: 'native', shape: 'cory', name: { ko: '돌마자', en: 'Korean Stone Gudgeon', ja: 'カマツカ類（トルマジャ）' }, sizeCm: 9.0, bioLoad: 2.2, temp: [8, 24], ph: [6.5, 7.8], flowPref: 'med_high', diet: 'omnivore', schooling: false, color: '#d6d3d1', finColor: '#a8a29e' },
        { id: 'kr_koreocobitis', cat: 'native', shape: 'cory', name: { ko: '새코미꾸리', en: 'Korean Long-nosed Loach', ja: 'コウライハナドジョウ' }, sizeCm: 14.0, bioLoad: 3.0, temp: [6, 22], ph: [6.5, 7.8], flowPref: 'high', diet: 'omnivore', schooling: false, color: '#fbbf24', finColor: '#92400e' },
        { id: 'kr_longbody_loach', cat: 'native', shape: 'cory', name: { ko: '왕종개', en: 'Korean Long-body Loach', ja: 'コウライオオシマドジョウ' }, sizeCm: 14.0, bioLoad: 2.9, temp: [8, 24], ph: [6.5, 7.8], flowPref: 'med_high', diet: 'omnivore', schooling: false, color: '#fef3c7', finColor: '#78350f' },
        { id: 'kr_niwaella', cat: 'native', shape: 'cory', name: { ko: '수수미꾸리', en: 'Korean Banded Loach', ja: 'コウライアジメドジョウ' }, sizeCm: 12.0, bioLoad: 2.6, temp: [6, 22], ph: [6.5, 7.8], flowPref: 'high', diet: 'omnivore', schooling: false, color: '#fde68a', finColor: '#451a03' },
        { id: 'kr_spotted_sleeper', cat: 'native', shape: 'cory', name: { ko: '얼룩동사리', en: 'Spotted Dark Sleeper', ja: 'マダラドンコ' }, sizeCm: 14.0, bioLoad: 3.8, temp: [8, 25], ph: [6.5, 7.8], flowPref: 'low_med', diet: 'carnivore', schooling: false, color: '#a8a29e', finColor: '#44403c' },
        { id: 'kr_yellowhead_catfish', cat: 'native', shape: 'catfish', name: { ko: '동자개 (빠가사리)', en: 'Yellowhead Catfish', ja: 'コウライギギ' }, sizeCm: 22.0, bioLoad: 6.5, temp: [10, 28], ph: [6.5, 7.8], flowPref: 'low_med', diet: 'carnivore', schooling: false, color: '#ca8a04', finColor: '#422006' },
        { id: 'kr_dark_goby', cat: 'native', shape: 'cory', name: { ko: '민물검정망둑', en: 'Freshwater Dark Goby', ja: 'ヌマチチブ' }, sizeCm: 8.0, bioLoad: 2.2, temp: [8, 27], ph: [6.5, 8.0], flowPref: 'low_med', diet: 'carnivore', schooling: false, color: '#44403c', finColor: '#a3a3a3' },

        // World Native Fish (6)
        { id: 'wn_jp_tanago', cat: 'world_native', shape: 'bitterling', name: { ko: '일본 타나고 (야리타나고)', en: 'Japanese Bitterling (Tanago)', ja: 'ヤリタナゴ（日本在来）' }, sizeCm: 8.5, bioLoad: 2.5, temp: [12, 24], ph: [6.5, 7.8], flowPref: 'low_med', diet: 'omnivore', schooling: true, color: '#f9a8d4', finColor: '#fb923c' },
        { id: 'wn_jp_medaka_youkihi', cat: 'world_native', shape: 'guppy', name: { ko: '일본 개량 메다카 (요우키히)', en: 'Japanese Medaka (Youkihi)', ja: '楊貴妃メダカ（改良メダカ）' }, sizeCm: 3.5, bioLoad: 1.2, temp: [14, 26], ph: [6.5, 7.8], flowPref: 'low', diet: 'omnivore', schooling: true, color: '#fb7185', finColor: '#fed7aa' },
        { id: 'wn_us_rainbow_shiner', cat: 'world_native', shape: 'danio', name: { ko: '북미 레인보우 샤이너', en: 'North American Rainbow Shiner', ja: 'レインボーシャイナー（北米在来）' }, sizeCm: 8.0, bioLoad: 2.6, temp: [15, 24], ph: [6.5, 7.8], flowPref: 'high', diet: 'omnivore', schooling: true, color: '#38bdf8', finColor: '#f43f5e' },
        { id: 'wn_us_flagfish', cat: 'world_native', shape: 'bitterling', name: { ko: '아메리칸 플래그피쉬', en: 'American Flagfish', ja: 'アメリカンフラッグフィッシュ' }, sizeCm: 6.0, bioLoad: 2.0, temp: [18, 25], ph: [6.6, 8.0], flowPref: 'low_med', diet: 'herbivore', schooling: false, color: '#6ee7b7', finColor: '#f87171' },
        { id: 'wn_mm_cpd', cat: 'world_native', shape: 'danio', name: { ko: '셀레스티얼 펄 다니오 (갤럭시)', en: 'Celestial Pearl Danio', ja: 'ミクロラスボラ・ハナビ' }, sizeCm: 2.5, bioLoad: 0.8, temp: [20, 25], ph: [6.2, 7.5], flowPref: 'low', diet: 'omnivore', schooling: true, color: '#1e3a8a', finColor: '#f97316' },
        { id: 'wn_eu_minnow', cat: 'world_native', shape: 'danio', name: { ko: '유럽 미노우 (피레네 미노우)', en: 'European Minnow', ja: 'ヨーロピアンミノー（欧州在来）' }, sizeCm: 8.0, bioLoad: 2.3, temp: [12, 22], ph: [6.5, 7.8], flowPref: 'med_high', diet: 'omnivore', schooling: true, color: '#a7f3d0', finColor: '#f59e0b' },

        // Tropical Fish
        { id: 'tr_neon', cat: 'tropical', shape: 'tetra', name: { ko: '네온 테트라', en: 'Neon Tetra', ja: 'ネオンテトラ' }, sizeCm: 3.5, bioLoad: 0.9, temp: [22, 27], ph: [5.8, 7.2], flowPref: 'low_med', diet: 'omnivore', schooling: true, color: '#38bdf8', finColor: '#ef4444' },
        { id: 'tr_cardinal', cat: 'tropical', shape: 'tetra', name: { ko: '카디널 테트라', en: 'Cardinal Tetra', ja: 'カージナルテトラ' }, sizeCm: 4.5, bioLoad: 1.1, temp: [23, 28], ph: [5.5, 7.0], flowPref: 'low_med', diet: 'omnivore', schooling: true, color: '#0ea5e9', finColor: '#dc2626' },
        { id: 'tr_rummynose', cat: 'tropical', shape: 'tetra', name: { ko: '러미노즈 테트라', en: 'Rummy-nose Tetra', ja: 'ラミーノーズテトラ' }, sizeCm: 4.5, bioLoad: 1.2, temp: [24, 28], ph: [5.8, 7.0], flowPref: 'low_med', diet: 'omnivore', schooling: true, color: '#e2e8f0', finColor: '#ef4444' },
        { id: 'tr_ember', cat: 'tropical', shape: 'tetra', name: { ko: '엠버 테트라', en: 'Ember Tetra', ja: 'エンバーテトラ' }, sizeCm: 2.5, bioLoad: 0.7, temp: [22, 28], ph: [5.8, 7.2], flowPref: 'low', diet: 'omnivore', schooling: true, color: '#fb923c', finColor: '#fde047' },
        { id: 'tr_guppy', cat: 'tropical', shape: 'guppy', name: { ko: '고정 구피 (풀레드)', en: 'Full Red Guppy', ja: 'フルレッドグッピー' }, sizeCm: 4.5, bioLoad: 1.4, temp: [22, 28], ph: [6.8, 7.8], flowPref: 'low', diet: 'omnivore', schooling: false, color: '#f87171', finColor: '#ef4444' },
        { id: 'tr_guppy_full_black', cat: 'tropical', shape: 'guppy', name: { ko: '풀블랙 구피', en: 'Full Black Guppy', ja: 'フルブラックグッピー' }, sizeCm: 4.5, bioLoad: 1.4, temp: [22, 28], ph: [6.8, 7.8], flowPref: 'low', diet: 'omnivore', schooling: false, color: '#2b3445', finColor: '#111827', tail: 'solid' },
        { id: 'tr_guppy_albino_red', cat: 'tropical', shape: 'guppy', name: { ko: '알비노 풀레드 구피', en: 'Albino Full Red Guppy', ja: 'アルビノフルレッドグッピー' }, sizeCm: 4.5, bioLoad: 1.4, temp: [22, 28], ph: [6.8, 7.8], flowPref: 'low', diet: 'omnivore', schooling: false, color: '#fda4af', finColor: '#f43f5e', tail: 'solid', redEye: true, femaleColor: '#fecdd3' },
        { id: 'tr_guppy_blue_grass', cat: 'tropical', shape: 'guppy', name: { ko: '블루 그라스 구피', en: 'Blue Grass Guppy', ja: 'ブルーグラスグッピー' }, sizeCm: 4.5, bioLoad: 1.4, temp: [22, 28], ph: [6.8, 7.8], flowPref: 'low', diet: 'omnivore', schooling: false, color: '#b6c2d4', finColor: '#3b82f6', tail: 'grass' },
        { id: 'tr_guppy_red_grass', cat: 'tropical', shape: 'guppy', name: { ko: '레드 그라스 구피', en: 'Red Grass Guppy', ja: 'レッドグラスグッピー' }, sizeCm: 4.5, bioLoad: 1.4, temp: [22, 28], ph: [6.8, 7.8], flowPref: 'low', diet: 'omnivore', schooling: false, color: '#d1d5db', finColor: '#ef4444', tail: 'grass' },
        { id: 'tr_guppy_yellow_grass', cat: 'tropical', shape: 'guppy', name: { ko: '옐로 그라스 구피', en: 'Yellow Grass Guppy', ja: 'イエローグラスグッピー' }, sizeCm: 4.5, bioLoad: 1.4, temp: [22, 28], ph: [6.8, 7.8], flowPref: 'low', diet: 'omnivore', schooling: false, color: '#e7e5e4', finColor: '#eab308', tail: 'grass' },
        { id: 'tr_guppy_blue_mosaic', cat: 'tropical', shape: 'guppy', name: { ko: '블루 모자이크 구피', en: 'Blue Mosaic Guppy', ja: 'ブルーモザイクグッピー' }, sizeCm: 4.5, bioLoad: 1.4, temp: [22, 28], ph: [6.8, 7.8], flowPref: 'low', diet: 'omnivore', schooling: false, color: '#a5b4fc', finColor: '#2563eb', tail: 'mosaic' },
        { id: 'tr_guppy_red_mosaic', cat: 'tropical', shape: 'guppy', name: { ko: '레드 모자이크 구피', en: 'Red Mosaic Guppy', ja: 'レッドモザイクグッピー' }, sizeCm: 4.5, bioLoad: 1.4, temp: [22, 28], ph: [6.8, 7.8], flowPref: 'low', diet: 'omnivore', schooling: false, color: '#fecaca', finColor: '#dc2626', tail: 'mosaic' },
        { id: 'tr_guppy_tuxedo', cat: 'tropical', shape: 'guppy', name: { ko: '하프블랙 레드 (턱시도) 구피', en: 'Half Black Red (Tuxedo) Guppy', ja: 'ハーフブラックレッド（タキシード）グッピー' }, sizeCm: 4.5, bioLoad: 1.4, temp: [22, 28], ph: [6.8, 7.8], flowPref: 'low', diet: 'omnivore', schooling: false, color: '#e5e7eb', finColor: '#ef4444', tail: 'solid' },
        { id: 'tr_guppy_tuxedo_blue', cat: 'tropical', shape: 'guppy', name: { ko: '하프블랙 블루 구피', en: 'Half Black Blue Guppy', ja: 'ハーフブラックブルーグッピー' }, sizeCm: 4.5, bioLoad: 1.4, temp: [22, 28], ph: [6.8, 7.8], flowPref: 'low', diet: 'omnivore', schooling: false, color: '#dbeafe', finColor: '#3b82f6', tail: 'grass' },
        { id: 'tr_guppy_cobra', cat: 'tropical', shape: 'guppy', name: { ko: '그린 코브라 구피', en: 'Green Cobra Guppy', ja: 'グリーンコブラグッピー' }, sizeCm: 4.5, bioLoad: 1.4, temp: [22, 28], ph: [6.8, 7.8], flowPref: 'low', diet: 'omnivore', schooling: false, color: '#bef264', finColor: '#65a30d', tail: 'cobra' },
        { id: 'tr_guppy_koi', cat: 'tropical', shape: 'guppy', name: { ko: '코이 구피', en: 'Koi Guppy', ja: 'コイグッピー' }, sizeCm: 4.5, bioLoad: 1.4, temp: [22, 28], ph: [6.8, 7.8], flowPref: 'low', diet: 'omnivore', schooling: false, color: '#f8fafc', finColor: '#ef4444', tail: 'solid', femaleColor: '#f1f5f9' },
        { id: 'tr_guppy_japan_blue', cat: 'tropical', shape: 'guppy', name: { ko: '재팬 블루 구피', en: 'Japan Blue Guppy', ja: 'ジャパンブルーグッピー' }, sizeCm: 4.5, bioLoad: 1.4, temp: [22, 28], ph: [6.8, 7.8], flowPref: 'low', diet: 'omnivore', schooling: false, color: '#93c5fd', finColor: '#60a5fa', tail: 'grass' },
        { id: 'tr_guppy_moscow', cat: 'tropical', shape: 'guppy', name: { ko: '모스코 블루 구피', en: 'Moscow Blue Guppy', ja: 'モスコーブルーグッピー' }, sizeCm: 4.5, bioLoad: 1.4, temp: [22, 28], ph: [6.8, 7.8], flowPref: 'low', diet: 'omnivore', schooling: false, color: '#1e3a8a', finColor: '#1d4ed8', tail: 'solid' },
        { id: 'tr_guppy_platinum', cat: 'tropical', shape: 'guppy', name: { ko: '플래티넘 화이트 구피', en: 'Platinum White Guppy', ja: 'プラチナホワイトグッピー' }, sizeCm: 4.5, bioLoad: 1.4, temp: [22, 28], ph: [6.8, 7.8], flowPref: 'low', diet: 'omnivore', schooling: false, color: '#f1f5f9', finColor: '#e2e8f0', tail: 'solid', femaleColor: '#e2e8f0' },
        { id: 'tr_guppy_dumbo_red', cat: 'tropical', shape: 'guppy', name: { ko: '덤보 이어 레드 구피', en: 'Dumbo Ear Red Guppy', ja: 'ダンボイヤーレッドグッピー' }, sizeCm: 4.5, bioLoad: 1.4, temp: [22, 28], ph: [6.8, 7.8], flowPref: 'low', diet: 'omnivore', schooling: false, color: '#fecaca', finColor: '#ef4444', tail: 'solid', dumbo: true },
        { id: 'tr_guppy_leopard', cat: 'tropical', shape: 'guppy', name: { ko: '레오파드 구피', en: 'Leopard Guppy', ja: 'レオパードグッピー' }, sizeCm: 4.5, bioLoad: 1.4, temp: [22, 28], ph: [6.8, 7.8], flowPref: 'low', diet: 'omnivore', schooling: false, color: '#fde68a', finColor: '#f59e0b', tail: 'leopard' },
        { id: 'tr_guppy_monkey_banana', cat: 'tropical', shape: 'guppy', name: { ko: '몽키바나나 구피 (골든 글라스벨리 숏바디)', en: 'Monkey Banana Guppy (golden glass-belly short body)', ja: 'モンキーバナナグッピー（ゴールデン・グラスベリー・ショートボディ）' }, sizeCm: 3.8, bioLoad: 1.4, temp: [22, 28], ph: [6.8, 7.8], flowPref: 'low', diet: 'omnivore', schooling: false, color: '#fde047', finColor: '#facc15', tail: 'solid', femaleColor: '#fde68a', prof: { depth: 0.33, belly: 1.15, tailLen: 0.4 } },
        { id: 'tr_guppy_pairi', cat: 'tropical', shape: 'guppy', name: { ko: '파이리 구피 (국내 유통명)', en: 'Pairi Guppy (Korean trade name)', ja: 'パイリグッピー（韓国の流通名）' }, sizeCm: 4.5, bioLoad: 1.4, temp: [22, 28], ph: [6.8, 7.8], flowPref: 'low', diet: 'omnivore', schooling: false, color: '#fb923c', finColor: '#ef4444', tail: 'solid' },
        { id: 'tr_betta', cat: 'tropical', shape: 'betta', name: { ko: '베타 (하프문 수컷)', en: 'Halfmoon Betta Male', ja: 'ハーフムーンベタ（オス）' }, sizeCm: 6.5, bioLoad: 2.0, temp: [24, 29], ph: [6.2, 7.5], flowPref: 'low', diet: 'carnivore', schooling: false, color: '#6366f1', finColor: '#ec4899' },
        { id: 'tr_cory_panda', cat: 'tropical', shape: 'cory', name: { ko: '팬더 코리도라스', en: 'Panda Corydoras', ja: 'パンダコリドラス' }, sizeCm: 5.0, bioLoad: 1.6, temp: [22, 26], ph: [6.0, 7.4], flowPref: 'low_med', diet: 'omnivore', schooling: true, color: '#f8fafc', finColor: '#1e293b' },
        { id: 'tr_cory_sterbai', cat: 'tropical', shape: 'cory', name: { ko: '스터바이 코리도라스', en: 'Sterbai Corydoras', ja: 'ステルバイコリドラス' }, sizeCm: 6.0, bioLoad: 1.8, temp: [23, 28], ph: [6.0, 7.4], flowPref: 'low_med', diet: 'omnivore', schooling: true, color: '#94a3b8', finColor: '#f97316' },
        { id: 'tr_otocinclus', cat: 'tropical', shape: 'pleco', name: { ko: '오토싱 (이끼 청소부)', en: 'Otocinclus Catfish', ja: 'オトシンクルス' }, sizeCm: 4.0, bioLoad: 1.1, temp: [22, 27], ph: [6.0, 7.4], flowPref: 'low_med', diet: 'herbivore', schooling: true, color: '#cbd5e1', finColor: '#475569' },
        { id: 'tr_ancistrus', cat: 'tropical', shape: 'pleco', name: { ko: '안시 롱핀 (이끼 청소부)', en: 'Longfin Bristlenose Pleco', ja: 'ロングフィンブッシープレコ' }, sizeCm: 10.0, bioLoad: 3.2, temp: [22, 28], ph: [6.2, 7.6], flowPref: 'low_med', diet: 'herbivore', schooling: false, color: '#facc15', finColor: '#fef08a' },
        { id: 'tr_angelfish', cat: 'tropical', shape: 'angel', name: { ko: '엔젤피쉬', en: 'Angelfish', ja: 'エンゼルフィッシュ' }, sizeCm: 12.0, bioLoad: 3.8, temp: [24, 29], ph: [6.0, 7.4], flowPref: 'low', diet: 'carnivore', schooling: false, color: '#e2e8f0', finColor: '#38bdf8' },
        { id: 'tr_ramirezi', cat: 'tropical', shape: 'angel', name: { ko: '저먼 블루 라미레지', en: 'German Blue Ram', ja: 'ジャーマンラミレジィ' }, sizeCm: 6.0, bioLoad: 1.9, temp: [25, 30], ph: [5.5, 7.0], flowPref: 'low', diet: 'omnivore', schooling: false, color: '#38bdf8', finColor: '#fbbf24' },
        { id: 'tr_harlequin', cat: 'tropical', shape: 'tetra', name: { ko: '할리퀸 라스보라', en: 'Harlequin Rasbora', ja: 'ラスボラ・ヘテロモルファ' }, sizeCm: 4.5, bioLoad: 1.1, temp: [22, 28], ph: [6.0, 7.2], flowPref: 'low_med', diet: 'omnivore', schooling: true, color: '#fb923c', finColor: '#1e293b' },
        { id: 'tr_zebra_danio', cat: 'tropical', shape: 'danio', name: { ko: '제브라 다니오', en: 'Zebra Danio', ja: 'ゼブラダニオ' }, sizeCm: 4.5, bioLoad: 1.2, temp: [18, 26], ph: [6.5, 7.8], flowPref: 'med_high', diet: 'omnivore', schooling: true, color: '#93c5fd', finColor: '#fef08a' },
        { id: 'tr_platy', cat: 'tropical', shape: 'platy', name: { ko: '미키마우스 플래티', en: 'Mickey Mouse Platy', ja: 'ミッキーマウスプラティ' }, sizeCm: 5.0, bioLoad: 1.5, temp: [21, 27], ph: [6.8, 8.0], flowPref: 'low_med', diet: 'omnivore', schooling: false, color: '#f97316', finColor: '#fde047' },
        { id: 'tr_goldfish', cat: 'tropical', shape: 'goldfish', name: { ko: '오란다 금붕어', en: 'Oranda Goldfish', ja: 'オランダシシガシラ' }, sizeCm: 14.0, bioLoad: 5.5, temp: [14, 24], ph: [6.8, 8.0], flowPref: 'low', diet: 'omnivore', schooling: false, color: '#f97316', finColor: '#ffffff' },
        { id: 'tr_green_neon', cat: 'tropical', shape: 'tetra', name: { ko: '그린 네온 테트라', en: 'Green Neon Tetra', ja: 'グリーンネオンテトラ' }, sizeCm: 3.0, bioLoad: 0.8, temp: [22, 26], ph: [5.5, 6.8], flowPref: 'low_med', diet: 'omnivore', schooling: true, color: '#2dd4bf', finColor: '#38bdf8' },
        { id: 'tr_apisto_cacatuoides', cat: 'tropical', shape: 'angel', name: { ko: '아피스토그라마 카카투오이데스', en: 'Apistogramma Cacatuoides', ja: 'アピストグラマ・カカトイデス' }, sizeCm: 7.5, bioLoad: 2.3, temp: [23, 28], ph: [5.8, 7.2], flowPref: 'low', diet: 'carnivore', schooling: false, color: '#fde047', finColor: '#ef4444' },
        { id: 'tr_cherry_barb', cat: 'tropical', shape: 'bitterling', name: { ko: '체리 바브', en: 'Cherry Barb', ja: 'チェリーバルブ' }, sizeCm: 4.5, bioLoad: 1.2, temp: [22, 27], ph: [6.0, 7.5], flowPref: 'low_med', diet: 'omnivore', schooling: true, color: '#f43f5e', finColor: '#fb7185' },
        { id: 'tr_endlers_guppy', cat: 'tropical', shape: 'guppy', name: { ko: '엔드러스 라이브베어러', en: "Endler's Livebearer", ja: 'エンドラーズ・ライブベアラー' }, sizeCm: 3.5, bioLoad: 1.1, temp: [22, 28], ph: [6.8, 8.0], flowPref: 'low', diet: 'omnivore', schooling: true, color: '#fb923c', finColor: '#38bdf8' },

        { id: 'tr_discus', cat: 'tropical', shape: 'discus', name: { ko: '디스커스 (피전 블러드)', en: 'Discus (Pigeon Blood)', ja: 'ディスカス（ピジョンブラッド）' }, sizeCm: 15.0, bioLoad: 5.0, temp: [28, 31], ph: [5.5, 7.0], flowPref: 'low', diet: 'omnivore', schooling: true, color: '#fde7c8', finColor: '#f97316' },
        { id: 'tr_dwarf_gourami', cat: 'tropical', shape: 'gourami', name: { ko: '드워프 구라미 (파우더 블루)', en: 'Dwarf Gourami (Powder Blue)', ja: 'ドワーフグラミー（パウダーブルー）' }, sizeCm: 8.5, bioLoad: 2.4, temp: [24, 28], ph: [6.0, 7.5], flowPref: 'low', diet: 'omnivore', schooling: false, color: '#3b82f6', finColor: '#ef4444' },
        { id: 'tr_honey_gourami', cat: 'tropical', shape: 'gourami', name: { ko: '허니 구라미', en: 'Honey Gourami', ja: 'ハニーグラミー' }, sizeCm: 5.0, bioLoad: 1.5, temp: [22, 28], ph: [6.0, 7.5], flowPref: 'low', diet: 'omnivore', schooling: false, color: '#f59e0b', finColor: '#fbbf24' },
        { id: 'tr_pearl_gourami', cat: 'tropical', shape: 'gourami', name: { ko: '펄 구라미', en: 'Pearl Gourami', ja: 'パールグラミー' }, sizeCm: 11.0, bioLoad: 3.4, temp: [24, 28], ph: [6.0, 7.5], flowPref: 'low', diet: 'omnivore', schooling: false, color: '#b8a48a', finColor: '#d6bc8f' },
        { id: 'tr_black_molly', cat: 'tropical', shape: 'platy', name: { ko: '블랙 몰리', en: 'Black Molly', ja: 'ブラックモーリー' }, sizeCm: 8.0, bioLoad: 2.4, temp: [22, 28], ph: [7.0, 8.2], flowPref: 'low_med', diet: 'omnivore', schooling: false, color: '#1f2937', finColor: '#374151' },
        { id: 'tr_swordtail', cat: 'tropical', shape: 'swordtail', name: { ko: '레드 소드테일', en: 'Red Swordtail', ja: 'レッドソードテール' }, sizeCm: 10.0, bioLoad: 2.6, temp: [22, 27], ph: [7.0, 8.0], flowPref: 'low_med', diet: 'omnivore', schooling: false, color: '#ef4444', finColor: '#f87171' },
        { id: 'tr_tiger_barb', cat: 'tropical', shape: 'barb', name: { ko: '수마트라 (타이거 바브)', en: 'Tiger Barb', ja: 'スマトラ（タイガーバルブ）' }, sizeCm: 7.0, bioLoad: 2.0, temp: [22, 27], ph: [6.0, 7.5], flowPref: 'med_high', diet: 'omnivore', schooling: true, color: '#fbbf24', finColor: '#ef4444' },
        { id: 'tr_kribensis', cat: 'tropical', shape: 'cichlid', name: { ko: '크리벤시스', en: 'Kribensis', ja: 'クリベンシス' }, sizeCm: 9.0, bioLoad: 2.6, temp: [24, 27], ph: [6.0, 7.5], flowPref: 'low', diet: 'omnivore', schooling: false, color: '#d6c7a1', finColor: '#f43f5e' },
        { id: 'tr_bolivian_ram', cat: 'tropical', shape: 'cichlid', name: { ko: '볼리비안 램', en: 'Bolivian Ram', ja: 'ボリビアンラム' }, sizeCm: 8.0, bioLoad: 2.3, temp: [23, 27], ph: [6.0, 7.5], flowPref: 'low', diet: 'omnivore', schooling: false, color: '#cbd5e1', finColor: '#f87171' },
        { id: 'tr_pygmy_cory', cat: 'tropical', shape: 'cory', name: { ko: '피그미 코리도라스', en: 'Pygmy Corydoras', ja: 'ピグミーコリドラス' }, sizeCm: 2.5, bioLoad: 0.6, temp: [22, 26], ph: [6.0, 7.5], flowPref: 'low_med', diet: 'omnivore', schooling: true, color: '#d1d5db', finColor: '#94a3b8' },
        { id: 'tr_kuhli', cat: 'tropical', shape: 'eel', name: { ko: '쿨리 로치', en: 'Kuhli Loach', ja: 'クーリーローチ' }, sizeCm: 9.0, bioLoad: 1.8, temp: [24, 28], ph: [5.5, 7.0], flowPref: 'low', diet: 'omnivore', schooling: true, color: '#f59e0b', finColor: '#78350f' },
        { id: 'tr_clown_loach', cat: 'tropical', shape: 'loach', name: { ko: '클라운 로치', en: 'Clown Loach', ja: 'クラウンローチ' }, sizeCm: 20.0, bioLoad: 6.0, temp: [25, 30], ph: [6.0, 7.5], flowPref: 'low_med', diet: 'omnivore', schooling: true, color: '#f59e0b', finColor: '#ef4444' },
        { id: 'tr_sae', cat: 'tropical', shape: 'danio', name: { ko: '샴 알지이터 (SAE)', en: 'Siamese Algae Eater', ja: 'サイアミーズ・フライングフォックス' }, sizeCm: 14.0, bioLoad: 3.6, temp: [24, 26], ph: [6.5, 8.0], flowPref: 'med_high', diet: 'herbivore', schooling: true, color: '#d6d3d1', finColor: '#a8a29e' },
        { id: 'tr_chili_rasbora', cat: 'tropical', shape: 'tetra', name: { ko: '칠리 라스보라', en: 'Chili Rasbora', ja: 'ボララス・ブリギッタエ' }, sizeCm: 2.0, bioLoad: 0.5, temp: [20, 28], ph: [5.0, 7.0], flowPref: 'low', diet: 'omnivore', schooling: true, color: '#ef4444', finColor: '#dc2626' },
        { id: 'tr_white_cloud', cat: 'tropical', shape: 'danio', name: { ko: '화이트 클라우드 (아카히레)', en: 'White Cloud Mountain Minnow', ja: 'アカヒレ' }, sizeCm: 4.0, bioLoad: 1.0, temp: [16, 24], ph: [6.5, 7.8], flowPref: 'low_med', diet: 'omnivore', schooling: true, color: '#a8a29e', finColor: '#ef4444' },
        { id: 'tr_black_neon', cat: 'tropical', shape: 'tetra', name: { ko: '블랙 네온 테트라', en: 'Black Neon Tetra', ja: 'ブラックネオンテトラ' }, sizeCm: 4.0, bioLoad: 1.0, temp: [22, 27], ph: [5.5, 7.5], flowPref: 'low_med', diet: 'omnivore', schooling: true, color: '#9ca3af', finColor: '#94a3b8' },
        { id: 'tr_lemon_tetra', cat: 'tropical', shape: 'tetra', name: { ko: '레몬 테트라', en: 'Lemon Tetra', ja: 'レモンテトラ' }, sizeCm: 5.0, bioLoad: 1.2, temp: [23, 28], ph: [5.5, 7.5], flowPref: 'low_med', diet: 'omnivore', schooling: true, color: '#fef08a', finColor: '#facc15' },
        { id: 'tr_congo_tetra', cat: 'tropical', shape: 'tetra', name: { ko: '콩고 테트라', en: 'Congo Tetra', ja: 'コンゴテトラ' }, sizeCm: 8.5, bioLoad: 2.3, temp: [23, 27], ph: [6.0, 7.5], flowPref: 'low_med', diet: 'omnivore', schooling: true, color: '#94a3b8', finColor: '#c4b5fd' },
        { id: 'tr_pea_puffer', cat: 'tropical', shape: 'puffer', name: { ko: '피 퍼퍼 (난쟁이 복어)', en: 'Pea Puffer', ja: 'アベニーパファー' }, sizeCm: 2.5, bioLoad: 0.9, temp: [24, 28], ph: [7.0, 8.0], flowPref: 'low', diet: 'carnivore', schooling: false, color: '#facc15', finColor: '#a3a3a3' },

        // Axolotl (4)
        { id: 'ax_leucistic', cat: 'axolotl', shape: 'axolotl', name: { ko: '우파루파 (루시스틱 핑크)', en: 'Axolotl (Pink Leucistic)', ja: 'ウーパールーパー（リューシスティック）' }, sizeCm: 22.0, bioLoad: 6.5, temp: [14, 20], ph: [6.8, 7.8], flowPref: 'low', diet: 'carnivore', schooling: false, color: '#fbcfe8', finColor: '#f43f5e' },
        { id: 'ax_golden', cat: 'axolotl', shape: 'axolotl', name: { ko: '우파루파 (골든 알비노)', en: 'Axolotl (Golden Albino)', ja: 'ウーパールーパー（ゴールデン）' }, sizeCm: 22.0, bioLoad: 6.5, temp: [14, 20], ph: [6.8, 7.8], flowPref: 'low', diet: 'carnivore', schooling: false, color: '#fde047', finColor: '#fb923c' },
        { id: 'ax_wild', cat: 'axolotl', shape: 'axolotl', name: { ko: '우파루파 (와일드 타입)', en: 'Axolotl (Wild Type)', ja: 'ウーパールーパー（マーブル/野生色）' }, sizeCm: 23.0, bioLoad: 6.8, temp: [14, 20], ph: [6.8, 7.8], flowPref: 'low', diet: 'carnivore', schooling: false, color: '#57534e', finColor: '#a8a29e' },
        { id: 'ax_melanoid', cat: 'axolotl', shape: 'axolotl', name: { ko: '우파루파 (블랙 멜라노이드)', en: 'Axolotl (Black Melanoid)', ja: 'ウーパールーパー（ブラック）' }, sizeCm: 22.0, bioLoad: 6.5, temp: [14, 20], ph: [6.8, 7.8], flowPref: 'low', diet: 'carnivore', schooling: false, color: '#1e293b', finColor: '#475569' },

        // Shrimp, Crayfish & Snails (16)
        { id: 'sh_cherry', cat: 'shrimp', shape: 'shrimp', name: { ko: '체리새우 (레드파이어)', en: 'Cherry Shrimp', ja: 'チェリーシュリンプ（レッド）' }, sizeCm: 2.5, bioLoad: 0.35, temp: [18, 27], ph: [6.4, 7.6], flowPref: 'low_med', diet: 'herbivore', schooling: true, color: '#ef4444', finColor: '#fca5a5' },
        { id: 'sh_yellow', cat: 'shrimp', shape: 'shrimp', name: { ko: '노랑새우 (골든백)', en: 'Yellow Goldenback Shrimp', ja: 'イエローチェリーシュリンプ' }, sizeCm: 2.5, bioLoad: 0.35, temp: [18, 27], ph: [6.4, 7.6], flowPref: 'low_med', diet: 'herbivore', schooling: true, color: '#facc15', finColor: '#fef08a' },
        { id: 'sh_blue_velvet', cat: 'shrimp', shape: 'shrimp', name: { ko: '블루벨벳 새우', en: 'Blue Velvet Shrimp', ja: 'ブルーベルベットシュリンプ' }, sizeCm: 2.5, bioLoad: 0.35, temp: [18, 27], ph: [6.4, 7.6], flowPref: 'low_med', diet: 'herbivore', schooling: true, color: '#2563eb', finColor: '#60a5fa' },
        { id: 'sh_amano', cat: 'shrimp', shape: 'shrimp', name: { ko: '야마토 새우 (이끼 킬러)', en: 'Amano Shrimp', ja: 'ヤマトヌマエビ' }, sizeCm: 4.5, bioLoad: 0.65, temp: [18, 27], ph: [6.2, 7.6], flowPref: 'low_med', diet: 'herbivore', schooling: true, color: '#cbd5e1', finColor: '#94a3b8' },
        { id: 'sh_crs', cat: 'shrimp', shape: 'shrimp', name: { ko: 'CRS 비쉬림프 (레드비)', en: 'Crystal Red Shrimp (CRS)', ja: 'レッドビーシュリンプ' }, sizeCm: 2.5, bioLoad: 0.35, temp: [19, 24], ph: [5.6, 6.6], flowPref: 'low', diet: 'herbivore', schooling: true, color: '#ffffff', finColor: '#dc2626' },
        { id: 'sh_blue_bolt', cat: 'shrimp', shape: 'shrimp', name: { ko: '블루볼트 비쉬림프', en: 'Blue Bolt Shrimp', ja: 'ブルーボルトシュリンプ' }, sizeCm: 2.5, bioLoad: 0.35, temp: [19, 24], ph: [5.5, 6.5], flowPref: 'low', diet: 'herbivore', schooling: true, color: '#38bdf8', finColor: '#e0f2fe' },
        { id: 'sh_kr_shrimp', cat: 'shrimp', shape: 'shrimp', name: { ko: '토종 생이새우', en: 'Korean Freshwater Shrimp', ja: 'ミナミヌマエビ系' }, sizeCm: 2.8, bioLoad: 0.4, temp: [12, 26], ph: [6.4, 7.8], flowPref: 'low_med', diet: 'herbivore', schooling: true, color: '#84cc16', finColor: '#bef264' },
        { id: 'sh_cpo', cat: 'shrimp', shape: 'crayfish', name: { ko: '미니 가재 (CPO 오렌지)', en: 'Dwarf CPO Crayfish', ja: 'オレンジドワーフザリガニ（CPO）' }, sizeCm: 4.0, bioLoad: 1.0, temp: [18, 26], ph: [6.5, 7.8], flowPref: 'low_med', diet: 'omnivore', schooling: false, color: '#f97316', finColor: '#fdba74' },
        { id: 'sh_blue_cray', cat: 'shrimp', shape: 'crayfish', name: { ko: '블루 얍비 가재', en: 'Blue Yabby Crayfish', ja: 'ブルークローザリガニ' }, sizeCm: 10.0, bioLoad: 3.5, temp: [16, 26], ph: [6.8, 8.0], flowPref: 'low_med', diet: 'carnivore', schooling: false, color: '#0284c7', finColor: '#7dd3fc' },
        { id: 'sh_nerite', cat: 'shrimp', shape: 'snail', name: { ko: '제브라 네라이트 달팽이', en: 'Zebra Nerite Snail', ja: 'シマカノコガイ（ネライト）' }, sizeCm: 2.5, bioLoad: 0.5, temp: [20, 28], ph: [6.8, 8.0], flowPref: 'low_med', diet: 'herbivore', schooling: false, color: '#eab308', finColor: '#1e293b' },
        { id: 'sh_horn_snail', cat: 'shrimp', shape: 'snail', name: { ko: '뿔달팽이 (벽면 이끼 청소)', en: 'Horned Nerite Snail', ja: 'イガカノコガイ（角貝）' }, sizeCm: 1.8, bioLoad: 0.35, temp: [20, 28], ph: [6.8, 8.0], flowPref: 'low_med', diet: 'herbivore', schooling: false, color: '#f59e0b', finColor: '#451a03' },
        { id: 'sh_apple_snail', cat: 'shrimp', shape: 'snail', name: { ko: '골든 애플 스네일', en: 'Golden Mystery Snail', ja: 'ゴールデンアップルスネール' }, sizeCm: 4.5, bioLoad: 1.1, temp: [20, 28], ph: [6.8, 8.0], flowPref: 'low', diet: 'herbivore', schooling: false, color: '#fde047', finColor: '#ca8a04' },
        { id: 'sh_bloody_mary', cat: 'shrimp', shape: 'shrimp', name: { ko: '블러디메리 새우', en: 'Bloody Mary Shrimp', ja: 'ブラッディメアリーシュリンプ' }, sizeCm: 2.5, bioLoad: 0.35, temp: [18, 27], ph: [6.4, 7.6], flowPref: 'low_med', diet: 'herbivore', schooling: true, color: '#b91c1c', finColor: '#f87171' },
        { id: 'sh_orange_sunkist', cat: 'shrimp', shape: 'shrimp', name: { ko: '오렌지 썬키스트 새우', en: 'Orange Sunkist Shrimp', ja: 'オレンジサンクイストシュリンプ' }, sizeCm: 2.5, bioLoad: 0.35, temp: [18, 27], ph: [6.4, 7.6], flowPref: 'low_med', diet: 'herbivore', schooling: true, color: '#fb923c', finColor: '#fed7aa' },
        { id: 'sh_pinocchio', cat: 'shrimp', shape: 'shrimp', name: { ko: '피노키오 새우 (레드노즈)', en: 'Pinocchio / Red Nose Shrimp', ja: 'レッドノーズシュリンプ' }, sizeCm: 3.5, bioLoad: 0.45, temp: [21, 27], ph: [6.5, 7.6], flowPref: 'low_med', diet: 'herbivore', schooling: true, color: '#e2e8f0', finColor: '#ef4444' },
        { id: 'sh_kr_snail', cat: 'shrimp', shape: 'snail', name: { ko: '토종 다슬기', en: 'Korean River Snail', ja: 'カワニナ' }, sizeCm: 2.5, bioLoad: 0.45, temp: [10, 24], ph: [6.6, 7.8], flowPref: 'med_high', diet: 'herbivore', schooling: false, color: '#3f3f46', finColor: '#71717a' },
        { id: 'sh_kr_palaemon', cat: 'shrimp', shape: 'shrimp', name: { ko: '토종 줄새우', en: 'Korean Lake Prawn', ja: 'スジエビ' }, sizeCm: 5.0, bioLoad: 0.7, temp: [6, 26], ph: [6.5, 8.0], flowPref: 'low_med', diet: 'omnivore', schooling: false, color: '#e2e8f0', finColor: '#a8a29e' },
        { id: 'sh_kr_mud_snail', cat: 'shrimp', shape: 'snail', name: { ko: '논우렁이', en: 'Chinese Mystery Snail', ja: 'マルタニシ系' }, sizeCm: 4.5, bioLoad: 0.8, temp: [8, 28], ph: [6.8, 8.0], flowPref: 'low_med', diet: 'herbivore', schooling: false, color: '#292524', finColor: '#57534e' },
        // ---- more popular aquarium fish ----
        { id: 'tr_glowlight', cat: 'tropical', shape: 'tetra', name: { ko: '글로라이트 테트라', en: 'Glowlight Tetra', ja: 'グローライトテトラ' }, sizeCm: 3.5, bioLoad: 0.9, temp: [24, 28], ph: [5.8, 7.5], flowPref: 'low_med', diet: 'omnivore', schooling: true, color: '#e7e5e4', finColor: '#fb923c' },
        { id: 'tr_black_phantom', cat: 'tropical', shape: 'tetra', name: { ko: '블랙 팬텀 테트라', en: 'Black Phantom Tetra', ja: 'ブラックファントムテトラ' }, sizeCm: 4.5, bioLoad: 1.1, temp: [22, 28], ph: [6.0, 7.5], flowPref: 'low_med', diet: 'omnivore', schooling: true, color: '#a8a29e', finColor: '#1f2937' },
        { id: 'tr_bleeding_heart', cat: 'tropical', shape: 'tetra', name: { ko: '블리딩하트 테트라', en: 'Bleeding Heart Tetra', ja: 'ブリーディングハートテトラ' }, sizeCm: 6.0, bioLoad: 1.6, temp: [22, 28], ph: [6.0, 7.5], flowPref: 'low_med', diet: 'omnivore', schooling: true, color: '#fbcfe8', finColor: '#475569' },
        { id: 'tr_serpae', cat: 'tropical', shape: 'tetra', name: { ko: '세르페 테트라', en: 'Serpae Tetra', ja: 'セルペテトラ' }, sizeCm: 4.0, bioLoad: 1.0, temp: [22, 27], ph: [6.0, 7.5], flowPref: 'low_med', diet: 'omnivore', schooling: true, color: '#dc2626', finColor: '#111827' },
        { id: 'tr_xray', cat: 'tropical', shape: 'tetra', name: { ko: 'X레이 테트라 (프리스텔라)', en: 'X-ray Tetra', ja: 'プリステラ' }, sizeCm: 4.5, bioLoad: 1.0, temp: [22, 28], ph: [6.0, 7.5], flowPref: 'low_med', diet: 'omnivore', schooling: true, color: '#e2e8f0', finColor: '#fde047' },
        { id: 'tr_espei', cat: 'tropical', shape: 'tetra', name: { ko: '에스페이 라스보라', en: 'Lambchop Rasbora', ja: 'ラスボラ・エスペイ' }, sizeCm: 3.0, bioLoad: 0.8, temp: [23, 28], ph: [6.0, 7.5], flowPref: 'low_med', diet: 'omnivore', schooling: true, color: '#fb923c', finColor: '#ef4444' },
        { id: 'tr_odessa_barb', cat: 'tropical', shape: 'barb', name: { ko: '오데사 바브', en: 'Odessa Barb', ja: 'オデッサバルブ' }, sizeCm: 6.0, bioLoad: 1.6, temp: [20, 26], ph: [6.5, 7.5], flowPref: 'med_high', diet: 'omnivore', schooling: true, color: '#94a3b8', finColor: '#111827' },
        { id: 'tr_gold_barb', cat: 'tropical', shape: 'barb', name: { ko: '골드 바브', en: 'Gold Barb', ja: 'ゴールデンバルブ' }, sizeCm: 7.0, bioLoad: 1.8, temp: [18, 25], ph: [6.5, 7.5], flowPref: 'med_high', diet: 'omnivore', schooling: true, color: '#fbbf24', finColor: '#f97316' },
        { id: 'tr_rosy_barb', cat: 'tropical', shape: 'barb', name: { ko: '로지 바브', en: 'Rosy Barb', ja: 'ロージーバルブ' }, sizeCm: 10.0, bioLoad: 2.6, temp: [18, 25], ph: [6.5, 7.5], flowPref: 'med_high', diet: 'omnivore', schooling: true, color: '#fb7185', finColor: '#f43f5e' },
        { id: 'tr_leopard_danio', cat: 'tropical', shape: 'danio', name: { ko: '레오파드 다니오', en: 'Leopard Danio', ja: 'レオパードダニオ' }, sizeCm: 5.0, bioLoad: 1.2, temp: [18, 26], ph: [6.5, 7.8], flowPref: 'med_high', diet: 'omnivore', schooling: true, color: '#fde68a', finColor: '#cbd5e1' },
        { id: 'tr_neon_rainbow', cat: 'tropical', shape: 'danio', name: { ko: '네온 드워프 레인보우', en: 'Neon Dwarf Rainbowfish', ja: 'ネオンドワーフレインボー' }, sizeCm: 6.0, bioLoad: 1.4, temp: [24, 28], ph: [6.5, 7.5], flowPref: 'med_high', diet: 'omnivore', schooling: true, color: '#93c5fd', finColor: '#f87171' },
        { id: 'tr_boesemani', cat: 'tropical', shape: 'barb', name: { ko: '보세마니 레인보우', en: 'Boesemani Rainbowfish', ja: 'ボエセマニレインボー' }, sizeCm: 10.0, bioLoad: 2.8, temp: [24, 28], ph: [7.0, 8.0], flowPref: 'med_high', diet: 'omnivore', schooling: true, color: '#60a5fa', finColor: '#f97316' },
        { id: 'tr_sparkling_gourami', cat: 'tropical', shape: 'gourami', name: { ko: '스파클링 구라미', en: 'Sparkling Gourami', ja: 'ピグミーグラミー' }, sizeCm: 4.0, bioLoad: 1.0, temp: [24, 28], ph: [6.0, 7.5], flowPref: 'low', diet: 'omnivore', schooling: false, color: '#a5b4fc', finColor: '#f87171' },
        { id: 'tr_killi_gardneri', cat: 'tropical', shape: 'danio', name: { ko: '가드네리 킬리피쉬', en: 'Gardneri Killifish', ja: 'アフィオセミオン・ガードネリー' }, sizeCm: 6.0, bioLoad: 1.3, temp: [22, 26], ph: [6.5, 7.5], flowPref: 'low', diet: 'omnivore', schooling: false, color: '#60a5fa', finColor: '#f97316' },
        { id: 'tr_dalmatian_molly', cat: 'tropical', shape: 'platy', name: { ko: '달마시안 몰리', en: 'Dalmatian Molly', ja: 'ダルメシアンモーリー' }, sizeCm: 8.0, bioLoad: 2.3, temp: [24, 28], ph: [7.0, 8.5], flowPref: 'low_med', diet: 'omnivore', schooling: false, color: '#f8fafc', finColor: '#e5e7eb' },
        { id: 'tr_cory_julii', cat: 'tropical', shape: 'cory', name: { ko: '줄리 코리도라스', en: 'Julii Cory', ja: 'コリドラス・ジュリー' }, sizeCm: 5.5, bioLoad: 1.1, temp: [22, 27], ph: [6.0, 7.5], flowPref: 'low_med', diet: 'omnivore', schooling: true, color: '#d6d3d1', finColor: '#cbd5e1' },
        { id: 'tr_cory_bronze', cat: 'tropical', shape: 'cory', name: { ko: '브론즈 코리도라스', en: 'Bronze Cory', ja: 'コリドラス・アエネウス' }, sizeCm: 7.0, bioLoad: 1.4, temp: [20, 26], ph: [6.0, 8.0], flowPref: 'low_med', diet: 'omnivore', schooling: true, color: '#a16207', finColor: '#ca8a04' },
        { id: 'tr_hillstream', cat: 'tropical', shape: 'pleco', name: { ko: '힐스트림 로치', en: 'Hillstream Loach', ja: 'ヒルストリームローチ' }, sizeCm: 6.0, bioLoad: 1.2, temp: [20, 24], ph: [6.5, 7.8], flowPref: 'high', diet: 'herbivore', schooling: false, color: '#78716c', finColor: '#d6d3d1' },
        { id: 'tr_glass_catfish', cat: 'tropical', shape: 'catfish', name: { ko: '글래스 캣피쉬', en: 'Glass Catfish', ja: 'グラスキャットフィッシュ' }, sizeCm: 8.0, bioLoad: 1.6, temp: [23, 28], ph: [6.5, 7.5], flowPref: 'low_med', diet: 'omnivore', schooling: true, color: '#dbe4ee', finColor: '#cbd5e1' },
        { id: 'tr_electric_yellow', cat: 'tropical', shape: 'cichlid', name: { ko: '일렉트릭 옐로우 시클리드', en: 'Electric Yellow Cichlid', ja: 'ラビドクロミス・イエロー' }, sizeCm: 10.0, bioLoad: 3.0, temp: [24, 28], ph: [7.5, 8.5], flowPref: 'low_med', diet: 'omnivore', schooling: false, color: '#facc15', finColor: '#111827' },
        { id: 'tr_oscar', cat: 'tropical', shape: 'cichlid', name: { ko: '오스카 (타이거 오스카)', en: 'Oscar', ja: 'オスカー' }, sizeCm: 30.0, bioLoad: 12.0, temp: [24, 28], ph: [6.0, 7.8], flowPref: 'low_med', diet: 'carnivore', schooling: false, color: '#57534e', finColor: '#f97316' },
        { id: 'tr_flowerhorn', cat: 'tropical', shape: 'cichlid', name: { ko: '플라워혼', en: 'Flowerhorn', ja: 'フラワーホーン' }, sizeCm: 30.0, bioLoad: 12.0, temp: [26, 30], ph: [7.0, 8.0], flowPref: 'low_med', diet: 'carnivore', schooling: false, color: '#f87171', finColor: '#a855f7' },
        { id: 'tr_ryukin', cat: 'tropical', shape: 'goldfish', name: { ko: '류킨 금붕어', en: 'Ryukin Goldfish', ja: '琉金' }, sizeCm: 15.0, bioLoad: 5.5, temp: [16, 24], ph: [7.0, 8.0], flowPref: 'low', diet: 'omnivore', schooling: false, color: '#f97316', finColor: '#fdba74' },
        { id: 'tr_ranchu', cat: 'tropical', shape: 'goldfish', name: { ko: '난주 금붕어', en: 'Ranchu Goldfish', ja: 'らんちゅう' }, sizeCm: 14.0, bioLoad: 5.0, temp: [16, 24], ph: [7.0, 8.0], flowPref: 'low', diet: 'omnivore', schooling: false, color: '#ea580c', finColor: '#fed7aa' },
        { id: 'tr_cory_hastatus', cat: 'tropical', shape: 'cory', name: { ko: '하스타투스 코리도라스', en: 'Hastatus Cory (Dwarf Cory)', ja: 'コリドラス・ハステータス' }, sizeCm: 2.5, bioLoad: 0.6, temp: [22, 27], ph: [6.0, 7.5], flowPref: 'low_med', diet: 'omnivore', schooling: true, color: '#cbd5e1', finColor: '#e2e8f0' },
        { id: 'tr_cory_habrosus', cat: 'tropical', shape: 'cory', name: { ko: '하브로수스 코리도라스', en: 'Habrosus Cory', ja: 'コリドラス・ハブロスス' }, sizeCm: 2.5, bioLoad: 0.6, temp: [22, 26], ph: [6.0, 7.5], flowPref: 'low_med', diet: 'omnivore', schooling: true, color: '#d6d3d1', finColor: '#e7e5e4' },
        { id: 'tr_cory_albino', cat: 'tropical', shape: 'cory', name: { ko: '알비노 코리도라스', en: 'Albino Cory', ja: 'アルビノコリドラス' }, sizeCm: 6.5, bioLoad: 1.4, temp: [21, 27], ph: [6.0, 8.0], flowPref: 'low_med', diet: 'omnivore', schooling: true, color: '#fde2e4', finColor: '#fecdd3' },
        { id: 'tr_cory_peppered', cat: 'tropical', shape: 'cory', name: { ko: '페퍼드 코리도라스', en: 'Peppered Cory', ja: 'コリドラス・パレアタス' }, sizeCm: 6.5, bioLoad: 1.4, temp: [20, 26], ph: [6.0, 8.0], flowPref: 'low_med', diet: 'omnivore', schooling: true, color: '#9ca3af', finColor: '#d1d5db' },
        { id: 'tr_penguin', cat: 'tropical', shape: 'tetra', name: { ko: '펭귄 테트라', en: 'Penguin Tetra', ja: 'ペンギンテトラ' }, sizeCm: 6.0, bioLoad: 1.5, temp: [22, 28], ph: [6.0, 7.5], flowPref: 'low_med', diet: 'omnivore', schooling: true, color: '#e7e5e4', finColor: '#fef3c7' },
        { id: 'tr_diamond_tetra', cat: 'tropical', shape: 'tetra', name: { ko: '다이아몬드 테트라', en: 'Diamond Tetra', ja: 'ダイヤモンドテトラ' }, sizeCm: 6.0, bioLoad: 1.6, temp: [24, 28], ph: [6.0, 7.5], flowPref: 'low_med', diet: 'omnivore', schooling: true, color: '#cbd5e1', finColor: '#ddd6fe' },
        { id: 'tr_headtail', cat: 'tropical', shape: 'tetra', name: { ko: '헤드앤테일라이트 테트라', en: 'Head and Tail Light Tetra', ja: 'テトラ・オセラファー' }, sizeCm: 5.0, bioLoad: 1.2, temp: [22, 28], ph: [6.0, 7.8], flowPref: 'low_med', diet: 'omnivore', schooling: true, color: '#e2e8f0', finColor: '#f1f5f9' },
        { id: 'tr_black_skirt', cat: 'tropical', shape: 'tetra', name: { ko: '블랙 테트라 (블랙스커트)', en: 'Black Skirt Tetra', ja: 'ブラックテトラ' }, sizeCm: 5.5, bioLoad: 1.4, temp: [20, 26], ph: [6.0, 7.5], flowPref: 'low_med', diet: 'omnivore', schooling: true, color: '#94a3b8', finColor: '#1f2937' },
        { id: 'tr_threadfin', cat: 'tropical', shape: 'danio', name: { ko: '쓰레드핀 레인보우', en: 'Threadfin Rainbowfish', ja: 'ニューギニアレインボー（イリアテリナ）' }, sizeCm: 4.0, bioLoad: 0.8, temp: [24, 29], ph: [6.0, 7.5], flowPref: 'low_med', diet: 'omnivore', schooling: true, color: '#fef3c7', finColor: '#ef4444' },
        { id: 'tr_blueeye', cat: 'tropical', shape: 'danio', name: { ko: '포크테일 블루아이', en: 'Forktail Blue-eye', ja: 'フォークテールブルーアイ' }, sizeCm: 4.0, bioLoad: 0.8, temp: [24, 28], ph: [7.0, 8.0], flowPref: 'low_med', diet: 'omnivore', schooling: true, color: '#fde68a', finColor: '#facc15' },
        { id: 'tr_apisto_agassizii', cat: 'tropical', shape: 'cichlid', name: { ko: '아피스토그라마 아가시지', en: 'Agassizii Dwarf Cichlid', ja: 'アピストグラマ・アガシジィ' }, sizeCm: 7.0, bioLoad: 2.0, temp: [24, 29], ph: [5.5, 7.0], flowPref: 'low', diet: 'carnivore', schooling: false, color: '#fcd34d', finColor: '#f97316' },
        { id: 'tr_redtail_shark', cat: 'tropical', shape: 'barb', name: { ko: '레드테일 블랙샤크', en: 'Red-tailed Black Shark', ja: 'レッドテールブラックシャーク' }, sizeCm: 12.0, bioLoad: 4.0, temp: [22, 27], ph: [6.5, 7.5], flowPref: 'med_high', diet: 'omnivore', schooling: false, color: '#111827', finColor: '#dc2626' },
        { id: 'tr_yoyo', cat: 'tropical', shape: 'loach', name: { ko: '요요 로치', en: 'Yoyo Loach', ja: 'ヨーヨーローチ' }, sizeCm: 10.0, bioLoad: 3.0, temp: [24, 28], ph: [6.5, 7.5], flowPref: 'med_high', diet: 'omnivore', schooling: true, color: '#e5e7eb', finColor: '#d1d5db' },
        // ---- pet turtles (aquatic) ----
        { id: 'tt_common_musk', cat: 'turtle', shape: 'turtle', name: { ko: '커먼 머스크 터틀 (사향거북)', en: 'Common Musk Turtle', ja: 'ニオイガメ' }, sizeCm: 12.0, bioLoad: 5.0, temp: [22, 28], ph: [6.5, 8.0], flowPref: 'low_med', diet: 'omnivore', schooling: false, color: '#3f3a32', finColor: '#57534e', stripe: '#e7e5e4', bask: 0.15, uvb: true, dome: 0.32 },
        { id: 'tt_razorback', cat: 'turtle', shape: 'turtle', name: { ko: '레이저백 머스크 터틀', en: 'Razorback Musk Turtle', ja: 'カブトニオイガメ' }, sizeCm: 15.0, bioLoad: 6.0, temp: [24, 28], ph: [6.5, 8.0], flowPref: 'low_med', diet: 'omnivore', schooling: false, color: '#8a6a43', finColor: '#a8a29e', stripe: '#3f3a32', bask: 0.2, uvb: true, dome: 0.4, keel: true },
        { id: 'tt_terrapin', cat: 'turtle', shape: 'turtle', name: { ko: '다이아몬드백 테라핀', en: 'Diamondback Terrapin', ja: 'キスイガメ' }, sizeCm: 20.0, bioLoad: 8.0, temp: [22, 28], ph: [7.5, 8.5], flowPref: 'low_med', diet: 'carnivore', schooling: false, color: '#6b7280', finColor: '#cbd5e1', stripe: '#111827', bask: 0.55, uvb: true, dome: 0.24, rings: true, brackish: true },
        { id: 'tt_map_turtle', cat: 'turtle', shape: 'turtle', name: { ko: '미시시피 지도거북', en: 'Mississippi Map Turtle', ja: 'ミシシッピチズガメ' }, sizeCm: 20.0, bioLoad: 7.5, temp: [23, 28], ph: [6.5, 8.0], flowPref: 'med_high', diet: 'omnivore', schooling: false, color: '#57534e', finColor: '#a3a3a3', stripe: '#facc15', bask: 0.5, uvb: true, dome: 0.3, keel: true },
        { id: 'tt_pink_belly', cat: 'turtle', shape: 'turtle', name: { ko: '핑크벨리 사이드넥', en: 'Pink-bellied Side-necked Turtle', ja: 'ニシキマゲクビガメ' }, sizeCm: 20.0, bioLoad: 7.5, temp: [24, 29], ph: [6.5, 7.8], flowPref: 'low_med', diet: 'carnivore', schooling: false, color: '#4b5563', finColor: '#9ca3af', stripe: '#fde68a', bask: 0.45, uvb: true, dome: 0.22 },
        { id: 'tt_softshell', cat: 'turtle', shape: 'turtle', name: { ko: '자라', en: 'Chinese Softshell Turtle', ja: 'スッポン' }, sizeCm: 25.0, bioLoad: 9.0, temp: [22, 30], ph: [6.5, 8.0], flowPref: 'low_med', diet: 'carnivore', schooling: false, color: '#6b6f4e', finColor: '#a3a37a', stripe: '#3f3f2e', bask: 0.2, uvb: true, dome: 0.12 },
      ];

      // =========================================================================
      // 5. APPLICATION STATE
      // =========================================================================
      const state = {
        lang: (() => { try {
          // 언어 기본값: ?lang= > 직접 고른 언어(aq_lang) > 브라우저 언어(ko/ja/en, 그 외 en). 검색·광고 로봇은 한국어
          const ok = (v) => ['ko', 'en', 'ja'].includes(v);
          const q = new URLSearchParams(location.search).get('lang'); if (ok(q)) return q;
          let p = null; try { p = localStorage.getItem('aq_lang'); } catch (_) {} if (ok(p)) return p;
          if (/bot|crawl|spider|slurp|mediapartners|adsbot|google-|lighthouse|headless/i.test(navigator.userAgent || '')) return 'ko';
          for (const l of (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''])) { const c = String(l).toLowerCase().slice(0, 2); if (ok(c)) return c; }
          return 'en';
        } catch (_) { return 'ko'; } })(),
        tankCollapsed: false,
        mainTab: 'layout',
        view: 'home',
        shopMode: 'layout',
        fishCompatOnly: false,
        detailOpen: null,
        selectedUid: null,
        dragOffset: null,
        pickSize: {},
        prevSubstrateId: null,
        wiringMode: 'off',
        wiringAuto: false,
        wiringUserOff: false,
        layoutCat: 'all',
        layoutSearch: '',
        fishCat: 'all',
        fishSearch: '',

        tankPresetId: 'tank60',
        customW: 60,
        customD: 30,
        customH: 36,
        substrateId: 'aqua_soil',
        substrateDepthCm: 5,
        substrateSlopeCm: 0,

        selectedFilterIds: ['eheim_2213'],
        filterPositions: {
          eheim_2213: { intake: 'left_back', outflow: 'left_to_right' },
          sponge_pos: 'left_rear',
          hob_pos: 'rear_center',
          internal_pos: 'right_to_left',
          overhead_intake: 'left',
          overhead_outflow: 'right',
          sump_intake: 'left',
          sump_outflow: 'right'
        },
        heaterId: 'heater_25',
        lightId: 'wrgb_plant',
        lightBrightness: 80,
        co2Mode: 'diy',
        airPumpId: 'none',
        wavePumpId: 'none',
        wavePump: { side: 'left', depth: 0.35, aim: 10, power: 70 },   // mount wall, height in the water (0 = surface, 1 = floor), aim (° down), power %
        baskLampId: 'none',
        waterLevel: 1,
        co2Bps: 1.5,
        liquidFert: true,

        simDay: 1,
        simHour: 0,
        autoSim: false,
        realTime: true,
        photoStart: 10,          // light timer start hour
        filterClog: 0,           // 0 = clean media, 1 = badly clogged (flow drops until the filter is rinsed)
        setupClockH: 0,          // wall-clock hour when the tank was set up (Day 1 00:00 of tank time)          // tank time follows the real clock (and catches up after a visit)
        lastRealTs: 0,
        cycleMaturity: 100,
        nightMode: false,       // lights switched off by hand (ignores the timer)
        lightForceOn: false,    // lights switched on by hand (ignores the timer)
        showGrid: true,
        zoom: 1.0,

        ammonia: 0.0,
        nitrite: 0.0,
        nitrate: 6.0,
        dissolvedO2: 8.2,
        algaeLevel: 8,
        detritus: 0,        // fish waste & mulm on the substrate, 0–100
        fishSex: {},        // per individual (same keys as fishAge): 'm' | 'f'
        fishBorn: {},       // individuals born in this tank (key → tank day), so Day 1 can take them back out
        breeding: true,     // pairs breed when conditions are right
        fishSick: {},       // key → { t: 'ich' | 'fin' | 'fungus', sev: 0–1, d: day it started }
        fishPreg: {},       // female key → days pregnant / carrying eggs
        realMode: false,    // off: sickness never kills (it stops at "serious"); on: neglected sick fish can die
        treatUntil: 0,      // tank day the current treatment course runs to

        hardscapeItems: [
          { uid: 'hs_1', id: 'dw_branch', nx: 0.30, ny: 0.84 },
          { uid: 'hs_2', id: 'st_seiryu', nx: 0.24, ny: 0.88 },
          { uid: 'hs_3', id: 'st_ohko', nx: 0.72, ny: 0.88 }
        ],
        plantCounts: {
          pl_hairgrass: 2,
          pl_anubias: 1,
          pl_rotala: 2,
          pl_frogbit: 1
        },
        plantItems: [
          { uid: 'pl_1', id: 'pl_hairgrass', nx: 0.45, ny: 0.90 },
          { uid: 'pl_2', id: 'pl_hairgrass', nx: 0.58, ny: 0.90 },
          { uid: 'pl_3', id: 'pl_anubias', nx: 0.33, ny: 0.85 },
          { uid: 'pl_4', id: 'pl_rotala', nx: 0.16, ny: 0.88 },
          { uid: 'pl_5', id: 'pl_rotala', nx: 0.83, ny: 0.88 },
          { uid: 'pl_6', id: 'pl_frogbit', nx: 0.62, ny: 0.12 }
        ],

        stockCounts: {
          tr_neon: 6,
          tr_cory_panda: 2,
          sh_cherry: 2
        },

        entities: [],
        fishAge: {},            // entity key → days in the tank (missing = fully grown)
        pellets: [],
        particles: [],
        draggingUid: null,
        logs: [],

        computed: {
          grossL: 64.8,
          netL: 55.0,
          temp: 25.0,
          ph: 7.0,
          gh: 5.0,
          kh: 4.0,
          totalFlowLph: 440,
          turnover: 8.0,
          bioCapacity: 34,
          dissolvedO2: 8.2,
          totalWatts: 91,
          monthlyCostWon: 4800,
          totalAnimals: 10,
          totalBioLoad: 9.8,
          stockingPct: 22,
          isLightActuallyOn: true,
          diagnostics: []
        }
      };

      state.logs.push({ s: 'D1 12h', k: 'initLog' });

      let uidCounter = 100;
      const nextUid = (prefix) => `${prefix}_${++uidCounter}`;
      const loc = (obj) => (typeof obj === 'string' ? obj : (obj?.[state.lang] || obj?.ko || ''));
      const L = (ko, en, ja) => (state.lang === 'en' ? en : (state.lang === 'ja' ? ja : ko));

      // =========================================================================
      // 6. HELPERS & ECOSYSTEM ENGINE
      // =========================================================================
      function getTankDims() {
        const preset = TANK_PRESETS.find(x => x.id === state.tankPresetId) || TANK_PRESETS.find(x => x.id === 'tank60');
        if (preset.id === 'custom') {
          return {
            w: Math.max(20, Math.min(200, Number(state.customW) || 60)),
            d: Math.max(15, Math.min(100, Number(state.customD) || 30)),
            h: Math.max(20, Math.min(100, Number(state.customH) || 36)),
            name: t('customDim')
          };
        }
        return { ...preset, name: loc(preset.name) };
      }

      function getSubstrate() {
        return SUBSTRATES.find(s => s.id === state.substrateId) || SUBSTRATES[1];
      }

      function getHeater() {
        return HEATERS.find(h => h.id === state.heaterId) || HEATERS[1];
      }

      function getLight() {
        return LIGHTS.find(l => l.id === state.lightId) || LIGHTS[2];
      }

      function ensureCanisterPosKey(filterId) {
        if (!state.filterPositions[filterId]) {
          state.filterPositions[filterId] = { intake: 'left_back', outflow: 'left_to_right' };
        }
        return state.filterPositions[filterId];
      }

      // key: i18n key, so the log line follows later language changes
      function addLog(msg, key) {
        const tc = tankClock();
        const dayStr = `D${tc.day} ${String(tc.hh).padStart(2, '0')}h`;
        state.logs.unshift(key ? { s: dayStr, k: key } : `[${dayStr}] ${msg}`);
        if (state.logs.length > 25) state.logs.pop();
        renderLogs();
      }

      function showToast(msg, tone = '', action = null) {
        const el = document.getElementById('toast');
        el.textContent = msg;
        el.classList.remove('ok', 'warn', 'bad', 'has-action');
        if (tone) el.classList.add(tone);
        if (action) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'toast-action';
          btn.textContent = action.label;
          btn.addEventListener('click', () => {
            el.classList.remove('show');
            clearTimeout(el._timer);
            action.fn();
          }, { once: true });
          el.appendChild(btn);
          el.classList.add('has-action');
        }
        el.classList.add('show');
        clearTimeout(el._timer);
        el._timer = setTimeout(() => el.classList.remove('show'), action ? 5000 : (tone === 'warn' || tone === 'bad' ? 3400 : 2200));
      }

      // Feedback after adding/removing layout pieces or livestock
      function notifyLayoutChange(kind, id, delta) {
        const def = kind === 'hardscape' ? HARDSCAPES.find(h => h.id === id) : PLANTS.find(p => p.id === id);
        const name = loc(def?.name) || id;
        const total = kind === 'hardscape' ? state.hardscapeItems.filter(x => x.id === id).length : state.plantItems.filter(x => x.id === id).length;
        const icon = kind === 'hardscape' ? '🪨' : '🌿';
        if (delta > 0) {
          const size = state.pickSize[id] || 'M';
          const fit = checkItemFit(kind, id, size);
          const bad = fit.reasons.find(r => r.level === 'bad');
          const warn = fit.reasons.find(r => r.level === 'warn');
          const head = L(`${icon} ${name} (${size}) 추가됨 · 총 ${total}개`, `${icon} Added ${name} (${size}) · ${total} total`, `${icon} ${name}（${size}）を追加 · 計${total}個`);
          if (bad) showToast(`${head}\n⛔ ${bad.text}`, 'bad');
          else if (warn) showToast(`${head}\n⚠️ ${warn.text}`, 'warn');
          else showToast(`${head}\n${L('수조에서 드래그해 위치를 옮기세요', 'Drag it in the tank to place it', '水槽内でドラッグして配置')}`, 'ok');
        } else {
          showToast(L(`➖ ${name} 제거 · 남은 ${total}개`, `➖ Removed ${name} · ${total} left`, `➖ ${name} を削除 · 残り${total}個`));
        }
      }

      function notifyFishChange(id, delta) {
        const sp = SPECIES.find(x => x.id === id);
        if (!sp) return;
        const name = loc(sp.name);
        const n = state.stockCounts[id] || 0;
        if (delta < 0) {
          showToast(n ? L(`➖ ${name} 1마리 제외 · 남은 ${n}마리`, `➖ ${name} −1 · ${n} left`, `➖ ${name} −1 · 残り${n}匹`)
                      : L(`➖ ${name} 모두 제외됨`, `➖ All ${name} removed`, `➖ ${name} をすべて外しました`));
          return;
        }
        const head = L(`🐟 ${name} 입수 · 총 ${n}마리`, `🐟 Added ${name} · ${n} total`, `🐟 ${name} を追加 · 計${n}匹`);
        const cc = checkSpeciesCompat(sp);
        const bad = cc.reasons.find(r => r.level === 'bad');
        const warn = cc.reasons.find(r => r.level === 'warn');
        const info = cc.reasons.find(r => r.level === 'info');
        if (bad) showToast(`${head}\n⛔ ${bad.text}`, 'bad');
        else if (warn) showToast(`${head}\n⚠️ ${warn.text}`, 'warn');
        else if (info) showToast(`${head}\n💡 ${info.text}`, 'ok');
        else showToast(head, 'ok');
      }

      function calculateEcosystem() {
        const dims = getTankDims();
        const sub = getSubstrate();
        const heater = getHeater();
        const light = getLight();

        const grossL = (dims.w * dims.d * dims.h * Math.max(0.4, Math.min(1, state.waterLevel ?? 1))) / 1000;
        const subVolL = sub.id === 'bare' ? 0 : (dims.w * dims.d * state.substrateDepthCm) / 1000;
        let hardscapeVolL = 0;
        state.hardscapeItems.forEach(item => {
          const def = HARDSCAPES.find(h => h.id === item.id);
          if (def) hardscapeVolL += def.volL * Math.pow(sizeFactor(item.size), 3);
        });

        const netL = Math.max(5.0, grossL * 0.92 - subVolL - hardscapeVolL);

        let totalFlowLph = 0;
        let bioCapacity = 0;
        let filterWatts = 0;
        state.selectedFilterIds.forEach(fid => {
          const f = FILTERS.find(x => x.id === fid);
          if (f) {
            totalFlowLph += f.lph;
            bioCapacity += f.bio;
            filterWatts += f.watts;
          }
        });
        const clogF = state.selectedFilterIds.length ? 1 - 0.65 * Math.max(0, Math.min(1, state.filterClog || 0)) : 1;   // a dirty filter pushes less water
        const ratedFlowLph = totalFlowLph;
        totalFlowLph = Math.round(totalFlowLph * clogF);
        const turnover = totalFlowLph / netL;
        const wave = getWavePump();
        const waveLph = Math.round(wave.lph * (state.wavePump?.power ?? 70) / 100);
        const circTurnover = (totalFlowLph + waveLph) / netL;      // filter + circulation pump: what the fish feel
        const waveWatts = wave.watts * Math.max(0.3, (state.wavePump?.power ?? 70) / 100);
        const temp = heater.target;

        let ph = 7.0 + sub.phDelta;
        state.hardscapeItems.forEach(item => {
          const def = HARDSCAPES.find(h => h.id === item.id);
          if (def) ph += def.phDelta * 0.65;
        });
        const pump = getAirPump();
        const co2Eff = pump.ratedL ? 0.6 : 1;   // bubbles off-gas part of the injected CO₂
        if (state.co2Mode === 'diy') ph -= 0.25 * (state.co2Bps / 1.5) * co2Eff;
        if (state.co2Mode === 'pressurized') ph -= 0.45 * (state.co2Bps / 1.5) * co2Eff;
        ph = Number(Math.max(5.2, Math.min(8.6, ph)).toFixed(2));

        const gh = Number(Math.max(1.0, Math.min(18.0, 5.0 + sub.ghDelta)).toFixed(1));
        const kh = Number(Math.max(1.0, Math.min(14.0, 4.0 + sub.ghDelta * 0.6)).toFixed(1));

        let totalAnimals = 0;
        let totalBioLoad = 0;
        let totalBioLoadAdult = 0;
        let hasPredator = false;
        let hasSmallPrey = false;
        let hasAxolotl = false;
        let hasCrs = false;
        let hasBottomDweller = false;

        Object.entries(state.stockCounts).forEach(([sid, count]) => {
          if (count <= 0) return;
          const sp = SPECIES.find(s => s.id === sid);
          if (!sp) return;
          totalAnimals += count;
          for (let i = 0; i < count; i++) { const f = fishSizeFrac(sp, state.fishAge?.[`${sid}_${i}`]); totalBioLoad += sp.bioLoad * Math.max(0.03, f * f); }
          totalBioLoadAdult += sp.bioLoad * count;
          if (sp.diet === 'carnivore' && sp.sizeCm >= 10) hasPredator = true;
          if (sp.sizeCm <= 4.5 && (sp.cat === 'tropical' || sp.cat === 'shrimp' || sp.id === 'kr_medaka')) hasSmallPrey = true;
          if (sp.cat === 'axolotl') hasAxolotl = true;
          if (sp.id === 'sh_crs' || sp.id === 'sh_blue_bolt') hasCrs = true;
          if (isBottomDwellerSp(sp)) hasBottomDweller = true;
        });

        const effectiveCapacity = Math.max(8, netL * 0.48 + bioCapacity * 0.55);
        const stockingPct = Math.round((totalBioLoad / effectiveCapacity) * 100);
        const stockingPctAdult = Math.round((totalBioLoadAdult / effectiveCapacity) * 100);

        // in real time the light follows its timer (on 09:00–17:00), so a night visit shows the tank after lights-out
        const lh = lightHourAt(tankHours());
        const timerOff = state.realTime && !isTankEmpty() && (lh < PHOTO_ON || lh >= PHOTO_OFF);
        const isLightActuallyOn = !state.nightMode && light.id !== 'off' && (state.lightForceOn || !timerOff);
        const plantCount = Object.values(state.plantCounts).reduce((a, b) => a + b, 0);
        // a pump aimed near the surface ripples it and adds oxygen; a deep one mostly moves water around
        const surfaceAgitation = Math.min(2.9, turnover * 0.24 + (waveLph / netL) * 0.1 * (1.3 - Math.min(1, state.wavePump?.depth ?? 0.35)));
        const plantO2 = isLightActuallyOn
          ? (plantCount * 0.14 * (state.lightBrightness / 80))
          : -(plantCount * 0.09);
        const co2O2Penalty = state.co2Mode === 'none'
          ? 0
          : (state.co2Bps * (isLightActuallyOn ? 0.25 : 0.75) * (55 / netL));
        const tempO2Offset = (25 - temp) * 0.12;
        const fishO2Consume = totalBioLoad * 0.045;

        const dissolvedO2 = Number(
          Math.max(2.0, Math.min(10.8, 6.4 + surfaceAgitation + aerationO2Of(pump, netL) + plantO2 + tempO2Offset - co2O2Penalty * co2Eff - fishO2Consume)).toFixed(1)
        );
        state.dissolvedO2 = dissolvedO2;

        const lightEffectiveWatts = isLightActuallyOn ? (light.watts * (state.lightBrightness / 100)) : 0;
        const co2Watts = state.co2Mode === 'pressurized' ? 3 : 0;
        const totalWatts = Math.round(filterWatts + pump.watts + waveWatts + heater.watts * 0.45 + lightEffectiveWatts + co2Watts + (isLightActuallyOn ? getBaskLamp().watts : 0));
        const baskW = getBaskLamp().watts;
        const monthlyKwh = (((filterWatts + pump.watts + waveWatts) * 24 + heater.watts * 10 + light.watts * (state.lightBrightness / 100) * 8 + co2Watts * 8 + baskW * 10) * 30) / 1000;
        const monthlyCostWon = Math.round(monthlyKwh * 155);

        const diagnostics = [];
        state._coverNow = floatingCover();
        if (state.plantItems.length && Object.entries(state.stockCounts).some(([sid, n]) => n > 0 && SPECIES.find(x => x.id === sid)?.cat === 'turtle')) {
          diagnostics.push({ level: 'info', text: `🐢 ${TURTLE_PLANT_TXT.general()}. ${L('넣는다면 아누비아스·자바펀처럼 질긴 활착 수초를 단단히 고정하세요.', 'If you add any, use tough epiphytes such as anubias or java fern, tied down firmly.', '入れるならアヌビアスやミクロソリウムなど丈夫な活着水草をしっかり固定しましょう。')}` });
        }
        if (state.selectedFilterIds.length && (state.filterClog || 0) >= 0.45) {
          diagnostics.push({ level: state.filterClog >= 0.75 ? 'bad' : 'warn', text: L(`🧰 여과기가 막혀 출수량이 ${Math.round((1 - clogF) * 100)}% 줄었어요 (${totalFlowLph}/${ratedFlowLph} L/h). 여과재를 어항 물로 헹궈 주세요.`, `🧰 The filter is clogging: flow is down ${Math.round((1 - clogF) * 100)}% (${totalFlowLph}/${ratedFlowLph} L/h). Rinse the media in tank water.`, `🧰 ろ過器が詰まり、流量が${Math.round((1 - clogF) * 100)}%減っています（${totalFlowLph}/${ratedFlowLph} L/h）。ろ材を飼育水ですすぎましょう。`) });
        }
        if (stockingPctAdult > 100 && stockingPct <= 100) {
          diagnostics.push({ level: 'warn', text: L(`🐟 지금은 어린 개체라 수용률 ${stockingPct}%지만, 다 자라면 ${stockingPctAdult}%가 돼요. 마릿수를 줄이거나 더 큰 수조·여과를 준비해 주세요.`, `🐟 Stocking is ${stockingPct}% while the animals are young, but ${stockingPctAdult}% once they are full-grown. Keep fewer, or plan a bigger tank or filter.`, `🐟 今は幼魚なので収容率${stockingPct}%ですが、成長すると${stockingPctAdult}%になります。数を減らすか、大きな水槽・ろ過を用意しましょう。`) });
        } else if (stockingPctAdult - stockingPct >= 15) {
          diagnostics.push({ level: 'info', text: L(`🐟 어린 개체가 자라면서 수용률이 ${stockingPct}% → ${stockingPctAdult}%로 올라가요.`, `🐟 As the young animals grow, stocking rises from ${stockingPct}% to ${stockingPctAdult}%.`, `🐟 幼魚が育つにつれ収容率が${stockingPct}%→${stockingPctAdult}%に上がります。`) });
        }
        {
          const trimNow = plantsNeedingTrim();
          if (trimNow.length) diagnostics.push({ level: 'warn', text: L(`✂️ 수초 ${trimNow.length}포기가 많이 자랐어요. 수면에 닿거나 빽빽해지면 아래쪽 잎이 녹을 수 있으니 트리밍해 주세요.`, `✂️ ${trimNow.length} plants have grown a lot. Trim them before they hit the surface or get too dense and the lower leaves melt.`, `✂️ 水草${trimNow.length}株が大きく育ちました。水面に届いたり密になりすぎると下葉が溶けるので、トリミングしましょう。`) });
          if (state._coverNow > 0.6) diagnostics.push({ level: 'warn', text: L(`🪷 부상 수초가 수면의 ${Math.round(state._coverNow * 100)}%를 덮어 아래 수초가 빛을 덜 받아요. 일부를 건져 솎아 주세요.`, `🪷 Floating plants cover ${Math.round(state._coverNow * 100)}% of the surface and shade the plants below. Thin them out.`, `🪷 浮き草が水面の${Math.round(state._coverNow * 100)}%を覆い、下の水草に光が届きにくくなっています。間引きましょう。`) });
        }

        const hasStock = Object.values(state.stockCounts || {}).some(n => n > 0);
        if (state.selectedFilterIds.length === 0 && !hasStock) {
          diagnostics.push({
            level: 'info',
            text: L('아직 여과기가 없어요. 생물을 넣기 전에 레이아웃 변경 → 장비에서 여과기를 골라 주세요.', 'No filter yet. Choose one under Change Layout → Equipment before adding livestock.', 'まだろ過器がありません。生体を入れる前に、レイアウト変更 → 機材でろ過器を選んでください。')
          });
        } else if (state.selectedFilterIds.length === 0) {
          diagnostics.push({
            level: 'bad',
            text: state.lang === 'en'
              ? 'No filter active! Ammonia/nitrite spikes and low oxygen occur.'
              : (state.lang === 'ja'
                ? 'ろ過器が未選択です！アンモニア・亜硝酸上昇と酸素不足に注意。'
                : '여과기가 선택되지 않았습니다! 암모니아·아질산 급등 및 산소 부족이 발생합니다.')
          });
        }

        if (state.ammonia >= 0.25 || state.nitrite >= 0.25) {
          diagnostics.push({
            level: 'bad',
            text: state.lang === 'en'
              ? `Toxic nitrogen alert (NH₃ ${state.ammonia.toFixed(2)} / NO₂ ${state.nitrite.toFixed(2)} ppm). Do a 50% water change & dose bacteria.`
              : (state.lang === 'ja'
                ? `有害窒素警告（NH₃ ${state.ammonia.toFixed(2)} / NO₂ ${state.nitrite.toFixed(2)} ppm）。50%換水とバクテリア投入を推奨。`
                : `독성 질소화합물 경고 (NH₃ ${state.ammonia.toFixed(2)} / NO₂ ${state.nitrite.toFixed(2)} ppm). 즉시 50% 환수 및 박테리아제를 투입하세요.`)
          });
        } else if (state.nitrate >= 35) {
          diagnostics.push({
            level: 'warn',
            text: state.lang === 'en'
              ? `Nitrate is elevated (NO₃ ${state.nitrate.toFixed(1)} ppm). Perform partial water change or add stem plants.`
              : (state.lang === 'ja'
                ? `硝酸塩が高めです（NO₃ ${state.nitrate.toFixed(1)} ppm）。換水や水草追加を検討してください。`
                : `질산염(NO₃ ${state.nitrate.toFixed(1)} ppm)이 높습니다. 부분 환수 또는 후경 수초를 늘려주세요.`)
          });
        }

        if (dissolvedO2 < 5.0) {
          diagnostics.push({
            level: 'bad',
            text: state.lang === 'en'
              ? `Low Dissolved Oxygen (${dissolvedO2} mg/L)! Reduce CO₂ or add sponge/surface agitation.`
              : (state.lang === 'ja'
                ? `溶存酸素不足（${dissolvedO2} mg/L）！CO₂を減らすか水面攪拌・スポンジろ過を増やしてください。`
                : `용존산소 부족 (${dissolvedO2} mg/L)! 이탄을 줄이거나 스펀지 여과기·수면 낙차를 늘려주세요.`)
          });
        }

        Object.entries(state.stockCounts).forEach(([sid, count]) => {
          if (count <= 0) return;
          const sp = SPECIES.find(s => s.id === sid);
          if (!sp) return;
          const spName = loc(sp.name);
          if (temp < sp.temp[0] || temp > sp.temp[1]) {
            diagnostics.push({
              level: 'warn',
              text: state.lang === 'en'
                ? `${spName}: Outside ideal temp (${sp.temp[0]}~${sp.temp[1]}°C, now ${temp}°C).`
                : (state.lang === 'ja'
                  ? `${spName}：適正水温（${sp.temp[0]}〜${sp.temp[1]}°C）外です（現在 ${temp}°C）。`
                  : `${spName}: 적정 수온(${sp.temp[0]}~${sp.temp[1]}°C) 범위를 벗어났습니다 (현재 ${temp}°C).`)
            });
          }
          if (ph < sp.ph[0] || ph > sp.ph[1]) {
            diagnostics.push({
              level: 'warn',
              text: state.lang === 'en'
                ? `${spName}: Outside ideal pH (${sp.ph[0]}~${sp.ph[1]}, now pH ${ph}).`
                : (state.lang === 'ja'
                  ? `${spName}：適正pH（${sp.ph[0]}〜${sp.ph[1]}）と差があります（現在 pH ${ph}）。`
                  : `${spName}: 적정 pH(${sp.ph[0]}~${sp.ph[1]}) 범위와 차이가 있습니다 (현재 pH ${ph}).`)
            });
          }
          if (sp.flowPref === 'low' && turnover > 9.5) {
            diagnostics.push({
              level: 'warn',
              text: state.lang === 'en'
                ? `${spName}: Flow may be too strong (${turnover.toFixed(1)}x/h). Aim outflow toward glass.`
                : (state.lang === 'ja'
                  ? `${spName}：水流が強すぎます（回転率 ${turnover.toFixed(1)}x/h）。排水向きを調整してください。`
                  : `${spName}: 수류가 너무 강합니다(회전율 ${turnover.toFixed(1)}x/h). 출수구 방향을 조절하세요.`)
            });
          }
        });

        if (hasPredator && hasSmallPrey) {
          diagnostics.push({
            level: 'bad',
            text: state.lang === 'en'
              ? 'Predation risk: Large carnivores (mandarin fish, axolotl, angelfish) may eat small fish or shrimp.'
              : (state.lang === 'ja'
                ? '混泳注意：肉食大型生体が小型魚やエビを捕食する可能性があります。'
                : '합사 주의: 육식성 대형 개체가 소형 어류·새우를 포식할 수 있습니다.')
          });
        }

        if (hasAxolotl && sub.id === 'gravel') {
          diagnostics.push({
            level: 'bad',
            text: state.lang === 'en'
              ? 'Axolotl hazard: Coarse gravel can cause impaction. Use bare bottom or fine sand.'
              : (state.lang === 'ja'
                ? 'ウーパールーパー注意：大粒砂利の誤飲による腸閉塞に注意。ベアタンクや細砂を推奨。'
                : '우파루파 위험: 굵은 자갈을 삼켜 장폐색을 유발할 수 있습니다. 맨바닥이나 고운 모래를 권장합니다.')
          });
        }

        if (hasBottomDweller && sub.id === 'gravel') {
          diagnostics.push({
            level: 'warn',
            text: state.lang === 'en'
              ? 'Bottom dweller tip: Fine sand or soil protects barbels of Corydoras & loaches.'
              : (state.lang === 'ja'
                ? '底層魚注意：コリドラスやドジョウのヒゲ保護には細砂やソイルが適しています。'
                : '저층어 주의: 코리도라스·미꾸리 수염 보호를 위해 고운 모래나 소일을 권장합니다.')
          });
        }

        if (hasCrs && !sub.softSoil) {
          diagnostics.push({
            level: 'warn',
            text: state.lang === 'en'
              ? 'Crystal/Blue Bolt shrimp thrive best in soft acidic soil (Akadama, Aqua Soil, Adsorptive Soil).'
              : (state.lang === 'ja'
                ? 'ビーシュリンプ系は弱酸性軟水のソイル（赤玉・栄養系・吸着系）に適しています。'
                : 'CRS·블루볼트 비쉬림프는 약산성 연수 소일(적옥토·영양소일·흡착소일)에 적합합니다.')
          });
        }

        if (pump.ratedL && state.co2Mode !== 'none') {
          diagnostics.push({
            level: 'warn',
            text: L('기포기가 CO₂를 날려 이탄 효율이 떨어집니다. 소등 시간에만 기포기를 켜세요.', 'The air pump strips CO₂ — run it only while the lights are off.', 'エアポンプがCO₂を飛ばしています。消灯中のみ稼働させてください。')
          });
        }

        if (state.algaeLevel >= 50) {
          diagnostics.push({
            level: 'warn',
            text: state.lang === 'en'
              ? `Glass algae reached ${Math.round(state.algaeLevel)}%. Use Clean Algae or add Nerite/Otocinclus/Amano.`
              : (state.lang === 'ja'
                ? `ガラス面のコケが ${Math.round(state.algaeLevel)}% に達しました。コケ掃除や掃除生体をご活用ください。`
                : `유리벽 이끼가 ${Math.round(state.algaeLevel)}% 번식했습니다. 이끼 청소 또는 오토싱·야마토새우·달팽이를 활용하세요.`)
          });
        }

        if ((state.detritus || 0) >= 45) {
          diagnostics.push({
            level: state.detritus >= 75 ? 'bad' : 'warn',
            text: L(`바닥에 배설물·찌꺼기가 쌓였습니다(${Math.round(state.detritus)}%). 썩으면서 암모니아가 나옵니다 — 환수 때 사이펀으로 바닥을 청소하세요.`,
              `Fish waste is piling up on the substrate (${Math.round(state.detritus)}%). It rots into ammonia — siphon the gravel during a water change.`,
              `底床にフンや汚れが溜まっています（${Math.round(state.detritus)}%）。腐敗してアンモニアになるので、換水時に底砂を掃除してください。`)
          });
        }

        if (stockingPct > 110) {
          diagnostics.push({
            level: 'bad',
            text: state.lang === 'en'
              ? `Overstocked (${stockingPct}%). Reduce livestock count or upgrade filtration.`
              : (state.lang === 'ja'
                ? `過密注意（${stockingPct}%）。生体数を減らすか、ろ過力を強化してください。`
                : `과밀 사육 경고(${stockingPct}%). 생물 수를 줄이거나 여과 용량을 늘려주세요.`)
          });
        }

        if (diagnostics.length === 0) {
          diagnostics.push({
            level: 'ok',
            text: state.lang === 'en'
              ? 'Balanced ecosystem! Temperature, pH, dissolved oxygen, flow, and tankmates are in good shape.'
              : (state.lang === 'ja'
                ? '生態バランス良好！水温・pH・溶存酸素・水流・混泳条件が安定しています。'
                : '완벽한 생태 밸런스! 수온, pH, 용존산소, 여과 순환 및 생물 합사 조건이 안정적입니다.')
          });
        }
        // sickness
        {
          const S = state.fishSick || {}, keys = Object.keys(S);
          if (keys.length) {
            const byT = {}; keys.forEach(k => { const x = S[k]; (byT[x.t] = byT[x.t] || []).push(x.sev); });
            const treated = (state.treatUntil || 0) >= state.simDay;
            Object.entries(byT).forEach(([tp, arr]) => {
              const worst = Math.max(...arr);
              const how = { ich: L('수온을 하루 1°C씩 28–30°C까지 올리고 백점병 약을 규정량 넣으세요(새우·달팽이는 약에 약하니 따로 옮기기)', 'raise the heat 1°C a day to 28–30°C and dose a white-spot remedy (move shrimp and snails out first)', '水温を1日1°Cずつ28–30°Cに上げ、白点病の薬を規定量（エビ・貝は別の容器へ）'),
                fin: L('환수로 수질을 먼저 잡고, 낫지 않으면 항균제로 약욕하세요', 'fix the water with water changes first; if it doesn\'t heal, use an antibacterial bath', '換水で水質を整え、治らなければ抗菌剤で薬浴'),
                fungus: L('아픈 개체를 격리해 수생균 약으로 약욕하고 바닥을 청소하세요', 'move the sick fish to a hospital tank, treat for fungus, and clean the substrate', '病魚を隔離して水カビ用の薬で薬浴し、底床を掃除') }[tp];
              diagnostics.push({ level: worst >= 0.6 && !treated ? 'bad' : 'warn', text: L(`🤒 ${sickName(tp)} ${arr.length}마리${treated ? ' · 치료 중' : ''}. ${how}. 💊 치료 버튼으로 진행할 수 있어요.`, `🤒 ${sickName(tp)}: ${arr.length}${treated ? ' · being treated' : ''}. ${how}. Use 💊 Treat to do it.`, `🤒 ${sickName(tp)} ${arr.length}匹${treated ? ' · 治療中' : ''}。${how}。💊 治療ボタンで行えます。`) });
            });
            if (state.realMode && Math.max(...keys.map(k => S[k].sev)) >= 0.7) diagnostics.push({ level: 'bad', text: L('☠️ 현실 모드: 병이 깊은 개체가 있어요. 치료하지 않으면 며칠 안에 죽을 수 있어요.', '☠️ Real mode: some fish are seriously ill and may die within days without treatment.', '☠️ リアルモード：重い病気の個体がいます。治療しないと数日で死ぬことがあります。') });
          } else if (!isTankEmpty()) {
            const ts = tankStress();
            if (ts.s >= 0.35) diagnostics.push({ level: 'warn', text: L(`😰 물고기 스트레스가 높아 병에 걸리기 쉬워요(${ts.why.join('·')}). 원인을 먼저 해결하세요.`, `😰 Fish are stressed and likely to fall sick (${ts.why.join(', ')}). Fix the cause first.`, `😰 魚のストレスが高く病気になりやすい状態です（${ts.why.join('・')}）。原因を先に解決してください。`) });
          }
        }
        // breeding: which pairs can breed now, and what is stopping the others
        if (state.breeding !== false) Object.entries(state.stockCounts).forEach(([sid, cnt]) => {
          if (!(cnt > 0)) return;
          const sp = SPECIES.find(x => x.id === sid); if (!sp) return;
          const rule = breedRule(sp); const nm = loc(sp.name).split(' (')[0].split('（')[0];
          if (rule.mode === 'none') { if (cnt >= 2 && !rule.quiet) diagnostics.push({ level: 'info', text: `🐣 ${nm}: ${rule.why}` }); return; }
          const bl = breedBlockers(sp, rule, { temp, turnover, stockingPct });
          const mode = loc({ ko: BREED_MODE_NAME[rule.mode][0], en: BREED_MODE_NAME[rule.mode][1], ja: BREED_MODE_NAME[rule.mode][2] });
          diagnostics.push({ level: 'info', text: bl.length
            ? `🐣 ${nm} (${mode}): ${bl.join(' · ')}`
            : L(`🐣 ${nm} (${mode}): 번식할 수 있어요 · 약 ${rule.period}일마다, 새끼는 숨을 곳(부상초·모스·잎이 촘촘한 수초)이 많고 다른 물고기가 적을수록 많이 살아남아요`,
                `🐣 ${nm} (${mode}): can breed · about every ${rule.period} days; more young survive with cover (floating plants, moss, fine-leaved plants) and fewer tankmates`,
                `🐣 ${nm}（${mode}）：繁殖できます · 約${rule.period}日ごと。隠れ家（浮草・モス・細かい葉の水草）が多く、他の魚が少ないほど稚魚が生き残ります`) });
        });

        state.computed = {
          grossL: Number(grossL.toFixed(1)),
          netL: Number(netL.toFixed(1)),
          temp: Number(temp.toFixed(1)),
          ph,
          gh,
          kh,
          totalFlowLph,
          turnover: Number(turnover.toFixed(1)),
          bioCapacity,
          dissolvedO2,
          totalWatts,
          monthlyCostWon,
          monthlyKwh: Number(monthlyKwh.toFixed(1)),
          totalAnimals,
          totalBioLoad: Number(totalBioLoad.toFixed(2)),
          stockingPct,
          stockingPctAdult,
          waveLph,
          circTurnover: Number(circTurnover.toFixed(1)),
          ratedFlowLph,
          clogF,
          effectiveCapacity: Number(effectiveCapacity.toFixed(2)),
          isLightActuallyOn,
          diagnostics
        };
      }

      // =========================================================================
      // 6-B. COMPATIBILITY & EQUIPMENT ADVISOR · HOME/SHOP VIEW HELPERS
      // =========================================================================
      const COMPAT_LABEL = {
        ok: () => L('✅ 적합', '✅ Good', '✅ 適合'),
        warn: () => L('⚠️ 주의', '⚠️ Caution', '⚠️ 注意'),
        bad: () => L('⛔ 위험', '⛔ Risky', '⛔ 危険')
      };

      const isPredatorSp = (s) => (s.diet === 'carnivore' && s.sizeCm >= 10) || s.cat === 'axolotl' || s.cat === 'turtle';
      const isPreySp = (s) => s.sizeCm <= 4.5 && s.shape !== 'snail';
      const isFishSp = (s) => s.cat !== 'axolotl' && s.cat !== 'turtle' && !['shrimp', 'crayfish', 'snail'].includes(s.shape);
      const isBottomDwellerSp = (s) => ['cory', 'loach', 'eel', 'goby', 'sleeper', 'weatherloach', 'gudgeon'].includes(s.shape);
      const isSoftWaterShrimp = (s) => s.id === 'sh_crs' || s.id === 'sh_blue_bolt';

      function getOtherStock(excludeId) {
        return Object.entries(state.stockCounts)
          .filter(([id, n]) => n > 0 && id !== excludeId)
          .map(([id, n]) => ({ sp: SPECIES.find(s => s.id === id), n }))
          .filter(o => o.sp);
      }

      function joinNames(list) {
        const head = list.slice(0, 2).map(o => loc(o.sp.name)).join(', ');
        const rest = list.length - 2;
        return rest > 0 ? head + L(` 외 ${rest}종`, ` +${rest}`, ` ほか${rest}種`) : head;
      }

      function checkSpeciesCompat(sp) {
        const c = state.computed;
        const sub = getSubstrate();
        const dims = getTankDims();
        const others = getOtherStock(sp.id);
        const reasons = [];
        const add = (level, text) => reasons.push({ level, text });

        if (!state.selectedFilterIds.length) {
          add('warn', L('여과기를 먼저 골라 주세요', 'Choose a filter first', '先にろ過器を選んでください'));
        }

        if (c.temp < sp.temp[0] || c.temp > sp.temp[1]) {
          const diff = c.temp < sp.temp[0] ? sp.temp[0] - c.temp : c.temp - sp.temp[1];
          add(diff > 3 ? 'bad' : 'warn', L(
            `현재 수온 ${c.temp}°C · 적정 ${sp.temp[0]}~${sp.temp[1]}°C`,
            `Water ${c.temp}°C · ideal ${sp.temp[0]}–${sp.temp[1]}°C`,
            `現在水温 ${c.temp}°C · 適正 ${sp.temp[0]}〜${sp.temp[1]}°C`));
        }

        if (c.ph < sp.ph[0] || c.ph > sp.ph[1]) {
          const diff = c.ph < sp.ph[0] ? sp.ph[0] - c.ph : c.ph - sp.ph[1];
          add(diff > 0.8 ? 'bad' : 'warn', L(
            `현재 pH ${c.ph} · 적정 ${sp.ph[0]}~${sp.ph[1]}`,
            `pH ${c.ph} · ideal ${sp.ph[0]}–${sp.ph[1]}`,
            `現在 pH ${c.ph} · 適正 ${sp.ph[0]}〜${sp.ph[1]}`));
        }

        const tempClash = others.filter(o => Math.max(o.sp.temp[0], sp.temp[0]) > Math.min(o.sp.temp[1], sp.temp[1]));
        if (tempClash.length) {
          add('bad', L(
            `${joinNames(tempClash)}와(과) 적정 수온대가 겹치지 않음`,
            `No shared temperature range with ${joinNames(tempClash)}`,
            `${joinNames(tempClash)}と適正水温が重なりません`));
        }

        if (isPredatorSp(sp)) {
          const preys = others.filter(o => isPreySp(o.sp) && sp.sizeCm >= o.sp.sizeCm * 2.5);
          if (preys.length) add('bad', L(`기존 ${joinNames(preys)}을(를) 잡아먹을 수 있음`, `May eat your ${joinNames(preys)}`, `既存の${joinNames(preys)}を捕食する恐れ`));
        }
        if (isPreySp(sp)) {
          const preds = others.filter(o => isPredatorSp(o.sp) && o.sp.sizeCm >= sp.sizeCm * 2.5);
          if (preds.length) add('bad', L(`기존 ${joinNames(preds)}에게 잡아먹힐 수 있음`, `May be eaten by ${joinNames(preds)}`, `既存の${joinNames(preds)}に捕食される恐れ`));
        }
        if (sp.cat === 'axolotl' && others.some(o => isFishSp(o.sp))) {
          add('warn', L('물고기가 아가미를 쪼을 수 있어 단독 사육 권장', 'Fish may nip gills — keep axolotls alone', '魚がエラをかじる恐れ・単独飼育推奨'));
        }
        if (isFishSp(sp) && others.some(o => o.sp.cat === 'axolotl')) {
          add('warn', L('우파루파와는 합사를 권장하지 않음', 'Not recommended with axolotls', 'ウーパールーパーとの混泳は非推奨'));
        }
        if (isTurtleSp(sp)) {
          if (sp.banned) add('bad', L('생태계교란 생물: 새로 사거나 팔 수 없고, 허가(사육유예)받은 개체만 키울 수 있어요', 'Designated invasive species in Korea: no new purchase or sale, permitted individuals only', '韓国では生態系撹乱生物：新規購入・販売不可、許可個体のみ飼育可'));
          const lamp = getBaskLamp();
          if (sp.bask > 0 && !hasBaskSpot()) add(sp.bask >= 0.3 ? 'bad' : 'warn', L('일광욕 육지(바스킹 자리)가 필요해요 → 레이아웃 🐢 거북 탭', 'Needs a basking spot → Layout 🐢 Turtle tab', 'バスキング用の陸地が必要 → レイアウト🐢タブ'));
          if (sp.bask > 0 && !lamp.heat) add(sp.bask >= 0.3 ? 'bad' : 'warn', L('일광욕 스팟 램프가 필요해요', 'Needs a basking heat lamp', 'バスキングライトが必要'));
          else if (sp.uvb && !lamp.uvb) add('warn', L('UVB 램프가 필요해요 (등껍질·뼈 건강)', 'Needs UVB (shell and bone health)', 'UVBライトが必要（甲羅・骨の健康）'));
          const prey = others.filter(o => !isTurtleSp(o.sp) && o.sp.sizeCm < sp.sizeCm * 0.7);
          if (prey.length) add('warn', L(`${joinNames(prey)}을(를) 사냥하거나 물 수 있음`, `May hunt or bite ${joinNames(prey)}`, `${joinNames(prey)}を狩る・噛む恐れ`));
          if (others.some(o => isTurtleSp(o.sp))) add('warn', L('다른 거북과 합사하면 다투거나 발·꼬리를 물 수 있어요 (단독 사육 권장)', 'Turtles kept together may fight or bite (keep singly)', 'カメ同士は争い噛み合う恐れ（単独飼育推奨）'));
          if (state.plantItems.length) add('info', L('수초를 뜯어 먹거나 뽑을 수 있어요 — 아누비아스·자바펀처럼 질긴 수초 추천', 'May eat or uproot plants — tough Anubias / Java fern recommended', '水草を食べたり抜いたりします — アヌビアス等の丈夫な種推奨'));
          const safeLvl = safeTurtleLevel([sp]);
          if ((state.waterLevel ?? 1) > safeLvl + 1e-6) add('bad', L(`육지에서 수조 위 끝까지 ${Math.max(0, dockGapCm())}cm뿐이라 탈출 위험 → 수위 ${Math.round(safeLvl * 100)}% 이하`, `Only ${Math.max(0, dockGapCm())}cm from the dock to the rim — escape risk → water ${Math.round(safeLvl * 100)}% or lower`, `陸地から縁まで${Math.max(0, dockGapCm())}cmで脱走の危険 → 水位${Math.round(safeLvl * 100)}%以下`));
          if (sp.brackish) add('info', L('기수(약간 짠물)를 좋아해요 — 해수염으로 비중 1.005~1.012, 염분계로 확인', 'Prefers brackish water — marine salt to SG 1.005–1.012, check with a hydrometer', '汽水を好みます — 海水の素で比重1.005〜1.012'));
          if (sub.id === 'gravel') add('bad', L('굵은 자갈 삼킴 위험 → 고운 모래나 맨바닥', 'Gravel swallowing risk → fine sand or bare', '大粒砂利の誤飲リスク → 細砂か底床なし'));
        } else {
          const tt = others.filter(o => isTurtleSp(o.sp) && o.sp.sizeCm > sp.sizeCm * 1.4);
          if (tt.length) add('warn', L(`함께 있는 ${joinNames(tt)}에게 사냥당하거나 물릴 수 있음`, `May be hunted or bitten by ${joinNames(tt)}`, `${joinNames(tt)}に狩られる・噛まれる恐れ`));
        }
        if (sp.shape === 'crayfish' && others.some(o => o.sp.shape === 'shrimp' || isBottomDwellerSp(o.sp))) {
          add('warn', L('가재가 새우·저층어를 집게로 잡을 수 있음', 'Crayfish may catch shrimp & bottom fish', 'ザリガニがエビや底層魚を捕まえる恐れ'));
        }
        if (sp.shape === 'shrimp' && others.some(o => o.sp.shape === 'crayfish')) {
          add('warn', L('기존 가재에게 잡힐 수 있음', 'May be caught by crayfish', 'ザリガニに捕まる恐れ'));
        }
        const isFinNipper = (s) => ['tr_tiger_barb', 'tr_serpae', 'tr_black_skirt'].includes(s.id) || s.shape === 'puffer';
        const isLongFin = (s) => ['betta', 'angel', 'gourami', 'discus'].includes(s.shape) || (s.id === 'tr_goldfish' || (s.shape === 'guppy' && s.id !== 'kr_medaka' && s.id !== 'tr_endlers_guppy'));
        if (isFinNipper(sp)) {
          const v = others.filter(o => isLongFin(o.sp));
          if (v.length) add('warn', L(`지느러미를 뜯는 습성 → ${joinNames(v)} 피해 우려`, `Fin-nipper → may harm ${joinNames(v)}`, `ヒレをかじる習性 → ${joinNames(v)}に被害の恐れ`));
        }
        if (isLongFin(sp)) {
          const n = others.filter(o => isFinNipper(o.sp));
          if (n.length) add('warn', L(`${joinNames(n)}가 지느러미를 뜯을 수 있음`, `${joinNames(n)} may nip its fins`, `${joinNames(n)}にヒレをかじられる恐れ`));
        }
        if (sp.shape === 'puffer' && others.some(o => ['shrimp', 'snail'].includes(o.sp.shape))) {
          add('bad', L('새우·달팽이를 잡아먹음', 'Eats shrimp & snails', 'エビ・貝を食べる'));
        }
        if (['shrimp', 'snail'].includes(sp.shape) && others.some(o => o.sp.shape === 'puffer')) {
          add('bad', L('복어에게 잡아먹힘', 'Will be eaten by the puffer', 'フグに食べられる'));
        }
        if (sp.id === 'tr_redtail_shark') {
          if ((state.stockCounts.tr_redtail_shark || 0) >= 1) add('bad', L('레드테일 블랙샤크끼리는 영역 다툼이 심해 한 마리만 권장', 'Red-tailed black sharks fight each other — keep only one', 'レッドテールブラックシャーク同士は縄張り争いが激しく1匹飼い推奨'));
          const bd = others.filter(o => isBottomDwellerSp(o.sp) || o.sp.shape === 'pleco');
          if (bd.length) add('warn', L(`바닥 영역을 지키며 ${joinNames(bd)}를 쫓을 수 있음`, `Guards the bottom and may chase ${joinNames(bd)}`, `底の縄張りを守り${joinNames(bd)}を追い回す恐れ`));
        }
        if (sp.id === 'tr_betta' && (state.stockCounts.tr_betta || 0) >= 1) {
          add('bad', L('수컷 베타끼리는 심하게 싸움', 'Male bettas fight each other', 'オスのベタ同士は激しく争います'));
        }

        if (sp.flowPref === 'low' && (c.circTurnover ?? c.turnover) > 9.5) {
          add('warn', L(`약한 수류 선호 · 현재 수류 ${c.circTurnover ?? c.turnover}회/h로 강함${c.waveLph ? ' (수류 모터 포함 · 세기를 낮추거나 방향을 바꿔 보세요)' : ''}`, `Prefers gentle flow · circulation ${c.circTurnover ?? c.turnover}x/h${c.waveLph ? ' (incl. the pump — turn it down or re-aim it)' : ''}`, `弱い水流を好む · 現在の水流 ${c.circTurnover ?? c.turnover}回/h`));
        }
        if (sp.flowPref === 'high' && (c.circTurnover ?? c.turnover) < 6) {
          add('warn', L(`계류성 어종 · 수류 부족 (${c.circTurnover ?? c.turnover}회/h, 권장 6회 이상 · 수류 모터로 보충 가능)`, `Stream fish · flow too weak (${c.circTurnover ?? c.turnover}x/h, 6x+ ideal · a circulation pump can help)`, `渓流魚 · 水流不足（${c.turnover}回/h、6回以上推奨）`));
        }

        if (sp.cat === 'axolotl' && sub.id === 'gravel') add('bad', L('굵은 자갈 삼킴 위험 (장폐색)', 'Coarse gravel impaction risk', '大粒砂利の誤飲リスク'));
        if (isBottomDwellerSp(sp) && sub.id === 'gravel') add('warn', L('굵은 자갈은 수염을 다치게 할 수 있음', 'Coarse gravel can damage barbels', '大粒砂利でヒゲを傷める恐れ'));
        if (isSoftWaterShrimp(sp) && !sub.softSoil) add('warn', L('약산성 연수 소일 필요', 'Needs soft acidic soil', '弱酸性軟水ソイルが必要'));

        const minW = Math.round(sp.sizeCm * (isTurtleSp(sp) ? 4 : 3.5));
        if (dims.w < minW) {
          add(dims.w < minW * 0.7 ? 'bad' : 'warn', L(`수조가 작음 (가로 ${minW}cm 이상 권장)`, `Tank too small (${minW}cm+ wide)`, `水槽が小さい（幅${minW}cm以上推奨）`));
        }

        const cap = c.effectiveCapacity || 1;
        const after = Math.round(((c.totalBioLoad + sp.bioLoad) / cap) * 100);
        if (after > 110) add('bad', L(`1마리 추가 시 수용률 ${after}% (과밀)`, `Stocking ${after}% after adding one`, `1匹追加で収容率 ${after}%（過密）`));
        else if (after > 100) add('warn', L(`1마리 추가 시 수용률 ${after}%`, `Stocking ${after}% after adding one`, `1匹追加で収容率 ${after}%`));

        const cur = state.stockCounts[sp.id] || 0;
        if (sp.schooling && cur < 6) {
          add('info', L(`무리 생활: 6마리 이상 권장 (현재 ${cur})`, `Social: keep 6+ (now ${cur})`, `群れで飼育：6匹以上推奨（現在 ${cur}）`));
        }

        const level = reasons.some(r => r.level === 'bad') ? 'bad' : (reasons.some(r => r.level === 'warn') ? 'warn' : 'ok');
        return { level, reasons };
      }

      function suggestHeaterFor(ranges) {
        const fits = (h, r) => h.target >= r[0] && h.target <= r[1];
        return HEATERS.find(h => ranges.every(r => fits(h, r))) || HEATERS.find(h => fits(h, ranges[0])) || null;
      }

      function suggestFilter(minLph, minBio) {
        return FILTERS
          .filter(f => !state.selectedFilterIds.includes(f.id) && f.lph >= minLph && f.bio >= minBio)
          .sort((a, b) => (a.lph + a.bio * 10) - (b.lph + b.bio * 10))[0] || null;
      }

      function heaterNeed(ranges, heating) {
        const h = suggestHeaterFor(ranges);
        if (!h || h.id === state.heaterId) {
          return { level: 'bad', text: L('맞는 수온 장비가 없음 → 합사 조합 재검토', 'No heater fits everyone → rethink the mix', '全員に合う水温機器なし → 組み合わせを再検討'), action: null };
        }
        return {
          level: 'bad',
          text: L(`${heating ? '히터' : '냉각 장비'} 필요 → ${loc(h.name)}`, `${heating ? 'Heater' : 'Cooling'} needed → ${loc(h.name)}`, `${heating ? 'ヒーター' : '冷却機器'}が必要 → ${loc(h.name)}`),
          action: { kind: 'heater', id: h.id }
        };
      }

      function flowNeed(targetTurnover) {
        const c = state.computed;
        const needLph = Math.max(0, Math.ceil(c.netL * targetTurnover - c.totalFlowLph));
        if (needLph <= 0) return null;
        const f = suggestFilter(needLph, 0);
        return {
          level: 'warn',
          text: L(`여과 유량 +${needLph} L/h 필요 (순환 ${targetTurnover}회/h 기준)`, `+${needLph} L/h flow needed (${targetTurnover}x/h)`, `流量 +${needLph} L/h 必要（${targetTurnover}回/h基準）`) + (f ? ` → ${loc(f.name)}` : ''),
          action: f ? { kind: 'filter', id: f.id } : null
        };
      }

      function bioNeed(totalLoad, level) {
        const c = state.computed;
        const needBio = Math.max(1, Math.ceil((totalLoad - c.netL * 0.48) / 0.55 - c.bioCapacity));
        const f = suggestFilter(0, needBio);
        return {
          level,
          text: L(`여과력 +${needBio} 보강 필요 (과밀 방지)`, `+${needBio} bio capacity needed`, `ろ過力 +${needBio} 強化が必要`) + (f ? ` → ${loc(f.name)}` : ''),
          action: f ? { kind: 'filter', id: f.id } : null
        };
      }

      // Equipment needed to add one more of `sp`
      function getGearNeeds(sp) {
        const c = state.computed;
        const sub = getSubstrate();
        const needs = [];
        if (c.temp < sp.temp[0] || c.temp > sp.temp[1]) {
          needs.push(heaterNeed([sp.temp, ...getOtherStock(sp.id).map(o => o.sp.temp)], c.temp < sp.temp[0]));
        }
        if (!state.selectedFilterIds.length || (sp.flowPref === 'high' && (c.circTurnover ?? c.turnover) < 6)) {
          const n = flowNeed(sp.flowPref === 'high' ? 6 : 5);
          if (n) needs.push(n);
        }
        if ((c.totalBioLoad + sp.bioLoad) / (c.effectiveCapacity || 1) > 1.0) needs.push(bioNeed(c.totalBioLoad + sp.bioLoad, 'warn'));
        if ((sp.cat === 'axolotl' || isBottomDwellerSp(sp)) && sub.id === 'gravel') {
          needs.push({ level: sp.cat === 'axolotl' ? 'bad' : 'warn', text: L('바닥재 교체 → 강모래/슈가샌드', 'Switch substrate → River/Sugar Sand', '底床変更 → 川砂・シュガーサンド'), action: { kind: 'substrate', id: 'river_sand' } });
        }
        if (isSoftWaterShrimp(sp) && !sub.softSoil) {
          needs.push({ level: 'warn', text: L('바닥재 교체 → 흡착소일 (약산성 연수)', 'Switch substrate → Adsorptive Soil', '底床変更 → 吸着系ソイル'), action: { kind: 'substrate', id: 'adsorp_soil' } });
        }
        if (isTurtleSp(sp)) needs.push(...turtleNeeds([sp]));
        const hasPoweredFilter = state.selectedFilterIds.some(id => FILTERS.find(f => f.id === id)?.type !== 'sponge');
        if (sp.shape === 'shrimp' && hasPoweredFilter && !state.selectedFilterIds.includes('sponge_twin')) {
          needs.push({ level: 'info', text: L('치비 흡입 방지: 입수구 스펀지 또는 스펀지 여과기 권장', 'Protect shrimplets: intake sponge or sponge filter', '稚エビ吸い込み防止：ストレーナースポンジ推奨'), action: { kind: 'filter', id: 'sponge_twin' } });
        }
        return needs;
      }

      // Equipment check for the whole tank as it is now
      function getTankGearGaps() {
        const c = state.computed;
        const sub = getSubstrate();
        const stock = getOtherStock(null);
        const gaps = [];

        if (!state.selectedFilterIds.length) {
          const n = flowNeed(5);
          gaps.push({ ...(n || {}), level: 'bad', text: L('여과기 없음', 'No filter', 'ろ過器なし') + (n?.action ? ` → ${loc(FILTERS.find(f => f.id === n.action.id).name)}` : ''), action: n?.action || null });
        } else if (c.turnover < 4) {
          const n = flowNeed(5);
          if (n) gaps.push({ ...n, text: L(`순환 ${c.turnover}회/h로 부족 (권장 4~10회) · `, `Turnover ${c.turnover}x/h is low (4–10x) · `, `循環 ${c.turnover}回/hで不足（4〜10回推奨）· `) + n.text });
        }
        if (c.stockingPct > 100) gaps.push(bioNeed(c.totalBioLoad, 'bad'));

        const outTemp = stock.filter(o => c.temp < o.sp.temp[0] || c.temp > o.sp.temp[1]);
        if (outTemp.length) {
          const n = heaterNeed(stock.map(o => o.sp.temp), c.temp < outTemp[0].sp.temp[0]);
          gaps.push({ ...n, text: L(`${joinNames(outTemp)}에 맞지 않는 수온 (${c.temp}°C) · `, `Temp ${c.temp}°C doesn't suit ${joinNames(outTemp)} · `, `${joinNames(outTemp)}に合わない水温（${c.temp}°C）· `) + n.text });
        }
        if (c.dissolvedO2 < 5.5) {
          gaps.push({
            level: 'warn',
            text: L(`용존산소 ${c.dissolvedO2}mg/L 낮음 → 기포기 추천`, `Low DO ${c.dissolvedO2}mg/L → add an air pump`, `溶存酸素 ${c.dissolvedO2}mg/L 低下 → エアポンプ推奨`) + (state.airPumpId === 'none' && bestAirPumpFor(c.netL) ? ` → ${loc(bestAirPumpFor(c.netL).name)}` : ''),
            action: state.airPumpId === 'none' && bestAirPumpFor(c.netL) ? { kind: 'air', id: bestAirPumpFor(c.netL).id } : null
          });
        }
        if (state.plantItems.length > 0 && getLight().id === 'off') {
          gaps.push({ level: 'warn', text: L('수초가 있지만 조명이 없음', 'Plants but no light', '水草があるのに照明なし'), action: { kind: 'light', id: 'wrgb_plant' } });
        }
        if (stock.some(o => o.sp.cat === 'axolotl') && sub.id === 'gravel') {
          gaps.push({ level: 'bad', text: L('우파루파 + 굵은 자갈 → 고운 모래로 교체', 'Axolotl + gravel → switch to fine sand', 'ウーパー＋大粒砂利 → 細砂に変更'), action: { kind: 'substrate', id: 'river_sand' } });
        }
        if (stock.some(o => isSoftWaterShrimp(o.sp)) && !sub.softSoil) {
          gaps.push({ level: 'warn', text: L('비쉬림프 → 흡착소일 권장', 'Bee shrimp → adsorptive soil', 'ビーシュリンプ → 吸着系ソイル推奨'), action: { kind: 'substrate', id: 'adsorp_soil' } });
        }
        gaps.push(...turtleNeeds(turtleStock()));
        if (getHeater().watts > 0 && !getHeater().cooling) {
          const hs = heaterSpec();
          if (!hs.fits) gaps.push({ level: 'bad', text: L('🔥 수위가 너무 낮아 히터가 물에 다 잠기지 않아요 (물 밖 가열 시 파손 위험) → 수위를 올리세요', '🔥 Water too low to submerge the heater (it can crack heating in air) → raise the water', '🔥 水位が低くヒーターが水没しません（空焚きで破損の危険）→ 水位を上げて'), action: { kind: 'water', id: '0.6' } });
          else if (hs.flat) gaps.push({ level: 'info', text: L('🔥 수위가 낮아 히터를 눕혀서 설치했어요 — 완전 수중형 히터를 쓰고 물 밖으로 나오지 않게 해 주세요', '🔥 Shallow water: heater laid flat — use a fully submersible heater and keep it under water', '🔥 水位が低いのでヒーターを横置き — 完全水中型を使い水面から出ないように'), action: null });
        }
        if (!gaps.length) gaps.push({ level: 'ok', text: L('필요한 장비가 모두 갖춰져 있습니다 👍', 'All required equipment is in place 👍', '必要な機器はすべて揃っています 👍'), action: null });
        return gaps;
      }

      function turtleNeeds(list) {
        const out = [];
        if (!list.length) return out;
        if (list.some(t => t.bask > 0) && !hasBaskSpot()) out.push({ level: 'bad', text: L('🐢 일광욕 자리 필요 → 부상형 거북 섬', '🐢 Basking spot needed → Floating dock', '🐢 バスキング場所が必要 → 浮島'), action: { kind: 'dock', id: 'tt_float_dock' } });
        const lamp = getBaskLamp();
        if ((list.some(t => t.bask > 0) && !lamp.heat) || (list.some(t => t.uvb) && !lamp.uvb)) out.push({ level: 'warn', text: L('🐢 거북 램프 → 스팟 50W + UVB T5', '🐢 Turtle lamp → Spot 50W + UVB T5', '🐢 カメ用ランプ → スポット50W＋UVB'), action: { kind: 'bask', id: 'bask_spot_uvb' } });
        const safeLvl = safeTurtleLevel(list);
        if (safeLvl >= 0.8 && (state.waterLevel ?? 1) > 0.85) out.push({ level: 'info', text: L('🐢 거북이항은 보통 수위 80% → 적용', '🐢 Turtle tanks are usually filled to 80% → apply', '🐢 カメ水槽は水位80%が一般的 → 適用'), action: { kind: 'water', id: '0.8' } });
        if ((state.waterLevel ?? 1) > safeLvl + 1e-6) out.push({ level: 'bad', text: L(`🐢 탈출 위험 → 수위 ${Math.round(safeLvl * 100)}%로 낮추기`, `🐢 Escape risk → lower water to ${Math.round(safeLvl * 100)}%`, `🐢 脱走の危険 → 水位を${Math.round(safeLvl * 100)}%に`), action: { kind: 'water', id: String(safeLvl) } });
        if (getSubstrate().id === 'gravel') out.push({ level: 'bad', text: L('🐢 거북 + 굵은 자갈 → 강모래로 교체', '🐢 Turtle + gravel → river sand', '🐢 カメ＋大粒砂利 → 川砂へ'), action: { kind: 'substrate', id: 'river_sand' } });
        return out;
      }

      function actionLabel(kind) {
        if (kind === 'dock') return L('＋ 추가', '＋ Add', '＋ 追加');
        if (kind === 'filter') return L('＋ 추가', '＋ Add', '＋ 追加');
        if (kind === 'substrate') return L('변경', 'Switch', '変更');
        return L('적용', 'Apply', '適用');
      }

      function renderNeedList(items) {
        return items.map(it => `
          <div class="need-item ${it.level}">
            <span>${it.text}</span>
            ${it.action ? `<button type="button" class="btn btn-sm btn-teal" data-apply-kind="${it.action.kind}" data-apply-id="${it.action.id}">${actionLabel(it.action.kind)}</button>` : ''}
          </div>`).join('');
      }

      function renderCompatDetailHTML(sp) {
        const { level, reasons } = checkSpeciesCompat(sp);
        const needs = getGearNeeds(sp);
        const headText = level === 'ok'
          ? L('현재 수조와 잘 맞습니다', 'Good match for this tank', '現在の水槽に適合')
          : (level === 'warn' ? L('조건 확인이 필요합니다', 'Check the conditions', '条件の確認が必要') : L('지금 넣으면 위험할 수 있습니다', 'Risky to add right now', '今導入すると危険です'));
        return `
          <div class="compat-wrap">
            <div class="compat-box ${level}">
              <div class="compat-head">${COMPAT_LABEL[level]()} · ${headText}</div>
              ${reasons.map(r => `<div class="compat-reason ${r.level}">• ${r.text}</div>`).join('')}
            </div>
            ${renderFixHTML(sp, level)}
            ${needs.length ? `<div class="modal-section-title">${L('🧰 필요한 장비', '🧰 Needed Equipment', '🧰 必要な機器')}</div><div class="need-list">${renderNeedList(needs)}</div>` : ''}
          </div>`;
      }

      // ---- "apply recommended conditions": search gear/tank/substrate options that clear a species' warnings ----
      const FIX_KEYS = ['tankPresetId', 'customW', 'customD', 'customH', 'heaterId', 'substrateId', 'co2Mode', 'airPumpId', 'baskLampId', 'waterLevel', 'selectedFilterIds'];
      const UNFIXABLE_RX = /잡아먹|싸움|지느러미|합사|겹치지 않음|단독|집게|잡힐|복어|무리 생활|사냥|생태계교란|eat|fight|nip|alone|crayfish|shared temperature|Social|hunt|invasive|捕食|争|ヒレ|混泳|重なり|単独|ザリガニ|フグ|群れ|狩|撹乱/i;

      function fixScore(sp, selfOnly) {
        calculateEcosystem();
        const w = { bad: 10, warn: 3 };
        let sc = 0;
        checkSpeciesCompat(sp).reasons.forEach(r => { sc += w[r.level] || 0; });
        if (selfOnly) return sc;
        // don't break what already lives there (pretend the new one is in, so the others see it)
        const had = state.stockCounts[sp.id] || 0;
        if (!had) state.stockCounts[sp.id] = 1;
        calculateEcosystem();
        Object.keys(state.stockCounts).forEach(id => {
          if (id === sp.id || !(state.stockCounts[id] > 0)) return;
          const o = SPECIES.find(s => s.id === id);
          if (o) checkSpeciesCompat(o).reasons.forEach(r => { if (!/1마리 추가|after adding|1匹追加/.test(r.text)) sc += (w[r.level] || 0) * 0.8; });
        });
        if (!had) delete state.stockCounts[sp.id];
        return sc;
      }

      function planSpeciesFix(sp, selfOnly = false) {
        const orig = JSON.parse(JSON.stringify(Object.fromEntries(FIX_KEYS.map(k => [k, state[k]]))));
        const origDims = getTankDims();
        // a basking turtle without a dry spot: plan with a floating dock added
        const addDock = isTurtleSp(sp) && sp.bask > 0 && !hasBaskSpot();
        if (addDock) state.hardscapeItems.push({ uid: '__plan_dock', id: 'tt_float_dock', size: 'M', nx: 0.75, ny: 0.15 });
        const restore = (o) => Object.assign(state, JSON.parse(JSON.stringify(o)));
        const cost = (k, v) => {
          if (JSON.stringify(v) === JSON.stringify(orig[k])) return 0;
          if (k === 'tankPresetId') { const t = TANK_PRESETS.find(x => x.id === v); return 1.5 + (t ? t.w * t.d * t.h / 400000 : 0); }
          if (k === 'substrateId' && v === 'bare') return 2.5;   // bare bottom only when nothing else works
          if (k === 'selectedFilterIds') return 0.8 + v.length * 0.3 + v.reduce((a, id) => a + (FILTERS.find(f => f.id === id)?.lph || 0), 0) / 20000;
          return 0.6;
        };
        const opts = {
          heaterId: HEATERS.map(h => h.id),
          substrateId: SUBSTRATES.map(s => s.id),
          co2Mode: ['none', 'diy', 'pressurized'],
          airPumpId: ['none', ...AIR_PUMPS.filter(p => p.id !== 'none' && !p.kind).map(p => p.id)],
          baskLampId: BASK_LAMPS.map(b => b.id),
          waterLevel: [0.8, 1, 0.9, 0.75, 0.7, 0.65, 0.6, 0.55, 0.5],
          selectedFilterIds: [orig.selectedFilterIds, ...FILTERS.map(f => [f.id]), ...FILTERS.filter(f => !orig.selectedFilterIds.includes(f.id)).map(f => [...orig.selectedFilterIds, f.id])],
          tankPresetId: TANK_PRESETS.filter(t => t.id !== 'custom' && t.w * t.d >= origDims.w * origDims.d * 0.99).map(t => t.id)
        };
        const cur = JSON.parse(JSON.stringify(orig));
        const total = () => fixScore(sp, selfOnly) + FIX_KEYS.reduce((a, k) => a + cost(k, cur[k]), 0);
        const startScore = fixScore(sp, selfOnly);
        let best = total();
        for (let pass = 0; pass < 3; pass++) {
          let improved = false;
          ['tankPresetId', 'heaterId', 'substrateId', 'co2Mode', 'selectedFilterIds', 'airPumpId', 'baskLampId', 'waterLevel'].forEach(k => {
            opts[k].forEach(v => {
              const keep = cur[k];
              cur[k] = v; restore(cur);
              const s = total();
              if (s < best - 1e-6) { best = s; improved = true; } else { cur[k] = keep; }
            });
            restore(cur);
          });
          if (!improved) break;
        }
        restore(cur);
        const endScore = fixScore(sp, selfOnly);
        const after = checkSpeciesCompat(sp);
        restore(orig);
        if (addDock) state.hardscapeItems = state.hardscapeItems.filter(x => x.uid !== '__plan_dock');
        calculateEcosystem();
        const changes = [];
        const nm = (arr, id) => loc(arr.find(x => x.id === id)?.name).split(' (')[0].split('（')[0];
        if (cur.tankPresetId !== orig.tankPresetId) changes.push({ icon: '📏', label: L('수조', 'Tank', '水槽'), to: nm(TANK_PRESETS, cur.tankPresetId) + ' ' + (() => { const t = TANK_PRESETS.find(x => x.id === cur.tankPresetId); return t ? `${t.w}×${t.d}×${t.h}` : ''; })() });
        if (cur.heaterId !== orig.heaterId) changes.push({ icon: '🌡️', label: L('히터·냉각', 'Heater/Chiller', 'ヒーター・冷却'), to: loc(HEATERS.find(x => x.id === cur.heaterId)?.name) });
        if (cur.substrateId !== orig.substrateId) changes.push({ icon: '🟫', label: L('바닥재', 'Substrate', '底床'), to: nm(SUBSTRATES, cur.substrateId) });
        if (cur.co2Mode !== orig.co2Mode) changes.push({ icon: '🫧', label: 'CO₂', to: { none: L('없음', 'None', 'なし'), diy: L('자작', 'DIY', '発酵式'), pressurized: L('고압', 'Pressurised', '添加式') }[cur.co2Mode] });
        if (JSON.stringify(cur.selectedFilterIds) !== JSON.stringify(orig.selectedFilterIds)) changes.push({ icon: '🧽', label: L('여과기', 'Filter', 'ろ過器'), to: cur.selectedFilterIds.map(id => nm(FILTERS, id)).join(' + ') || L('없음', 'None', 'なし') });
        if (cur.airPumpId !== orig.airPumpId) changes.push({ icon: '💨', label: L('기포기', 'Air pump', 'エアポンプ'), to: nm(AIR_PUMPS, cur.airPumpId) });
        if (cur.baskLampId !== orig.baskLampId) changes.push({ icon: '☀️', label: L('거북 램프', 'Turtle lamp', 'カメ用ランプ'), to: loc(BASK_LAMPS.find(b => b.id === cur.baskLampId)?.name) });
        if ((cur.waterLevel ?? 1) !== (orig.waterLevel ?? 1)) changes.push({ icon: '💧', label: L('수위', 'Water level', '水位'), to: `${Math.round((cur.waterLevel ?? 1) * 100)}%` });
        if (addDock) changes.push({ icon: '🐢', label: L('일광욕 자리', 'Basking spot', 'バスキング場所'), to: L('부상형 거북 섬 추가', 'Add floating dock', '浮島を追加') });
        const leftover = after.reasons.filter(r => r.level !== 'info');
        return { cur, changes, addDock, improved: endScore < startScore || addDock, leftover, unfixable: leftover.filter(r => UNFIXABLE_RX.test(r.text)) };
      }

      function fixPlanBlock(sp, plan, mode, title) {
        const left = plan.leftover;
        return `<div class="fix-plan">
          ${title ? `<div class="fix-sub">${title}</div>` : ''}
          ${plan.changes.map(c => `<div class="fix-row"><span>${c.icon} ${c.label}</span><b>→ ${c.to}</b></div>`).join('')}
          <div class="fix-note">${left.length
            ? L('적용해도 남는 문제: ', 'Still left after applying: ', '適用後も残る問題：') + left.map(r => r.text).join(' · ')
            : L('적용하면 이 생물의 경고가 모두 사라져요. 수초·구조물 배치는 그대로 유지됩니다.', 'All warnings for this species clear. Plants and hardscape stay where they are.', 'この生体の警告はすべて解消します。水草・レイアウトはそのままです。')}</div>
          <button type="button" class="btn ${mode === 'self' ? '' : 'btn-teal'} btn-sm fix-apply" data-fix-species="${sp.id}" data-fix-mode="${mode}">${mode === 'self' ? L('이 생물 기준으로 적용', 'Apply for this species', 'この生体基準で適用') : L('권장 값으로 적용', 'Apply recommended', 'おすすめ値を適用')}</button>
        </div>`;
      }

      function renderFixHTML(sp, level) {
        if (level === 'ok') return '';
        const head = `<div class="fix-head">✨ ${L('권장 조건으로 맞추기', 'Match recommended conditions', 'おすすめ条件に合わせる')}</div>`;
        const plan = planSpeciesFix(sp);
        const hasMates = Object.entries(state.stockCounts).some(([id, n]) => n > 0 && id !== sp.id);
        const own = (pl) => pl.leftover.filter(r => !UNFIXABLE_RX.test(r.text)).length;
        let selfPlan = null;
        if (hasMates) {
          const sp2 = planSpeciesFix(sp, true);
          if (sp2.changes.length && own(sp2) < own(plan) && JSON.stringify(sp2.cur) !== JSON.stringify(plan.cur)) selfPlan = sp2;
        }
        const conflict = plan.unfixable.length > 0 && !!selfPlan;   // can't share a tank anyway → show the species-only setup
        const okMain = plan.changes.length && plan.improved && !conflict;
        if (!okMain && !selfPlan) {
          return `<div class="fix-box">${head}<div class="fix-note">${L('장비·수조·바닥재를 바꿔도 더 나아지지 않아요. 함께 사는 생물이나 마릿수를 조정해 주세요.', 'Changing gear, tank or substrate will not help — adjust the tank mates or numbers instead.', '機材・水槽・底床の変更では改善しません。同居生体や数を調整してください。')}</div></div>`;
        }
        return `<div class="fix-box">${head}
          ${okMain ? fixPlanBlock(sp, plan, 'all', selfPlan ? L('🤝 지금 사는 생물도 함께 고려', '🤝 Keeping current residents happy', '🤝 今いる生体も考慮') : '') : ''}
          ${selfPlan ? fixPlanBlock(sp, selfPlan, 'self', conflict
            ? L('⚠️ 지금 사는 생물과는 함께 키우기 어려워요. 따로 키운다면 이 조건을 추천해요', '⚠️ Hard to keep with your current residents. For a separate tank, use these conditions', '⚠️ 今いる生体との同居は難しいです。別水槽ならこの条件がおすすめ')
            : L('🎯 이 생물만 기준 (지금 사는 생물에게 경고가 생길 수 있어요)', '🎯 This species only (current residents may get warnings)', '🎯 この生体のみ基準（今いる生体に警告が出る場合あり）')) : ''}
        </div>`;
      }

      function applySpeciesFix(id, mode) {
        const sp = SPECIES.find(s => s.id === id);
        if (!sp) return;
        const plan = planSpeciesFix(sp, mode === 'self');
        if (!plan.changes.length) return;
        historyCheckpoint();
        Object.assign(state, JSON.parse(JSON.stringify(plan.cur)));
        if (plan.addDock && !hasBaskSpot()) state.hardscapeItems.push({ uid: nextUid('hs'), id: 'tt_float_dock', size: 'M', nx: findFreeNx('hardscape', 'tt_float_dock', 'M'), ny: 0.15 });
        if (typeof syncWiringAuto === 'function') syncWiringAuto();
        recalcAndRenderAll(true);
        historyCheckpoint();
        if (state.detailOpen && document.getElementById('detailModal').classList.contains('open')) openDetailModal(state.detailOpen.kind, state.detailOpen.id);
        const msg = L(`✨ ${loc(sp.name).split(' (')[0]} 권장 조건 적용: `, `✨ Recommended for ${loc(sp.name).split(' (')[0]}: `, `✨ ${loc(sp.name).split('（')[0]} おすすめ条件: `) + plan.changes.map(c => `${c.label} → ${c.to}`).join(', ');
        addLog(msg);
        showToast(msg + L(' · ↶ 로 되돌리기', ' · ↶ to undo', ' · ↶ で戻す'), 'ok');
      }

      function applyGearAction(kind, id) {
        let name = '';
        if (kind === 'heater') {
          const h = HEATERS.find(x => x.id === id); if (!h) return;
          state.heaterId = id; name = loc(h.name);
        } else if (kind === 'filter') {
          const f = FILTERS.find(x => x.id === id); if (!f) return;
          if (!state.selectedFilterIds.includes(id)) state.selectedFilterIds.push(id);
          name = loc(f.name);
        } else if (kind === 'substrate') {
          const sb = SUBSTRATES.find(x => x.id === id); if (!sb) return;
          state.substrateId = id; name = loc(sb.name);
        } else if (kind === 'light') {
          const l = LIGHTS.find(x => x.id === id); if (!l) return;
          state.lightId = id; name = loc(l.name);
        } else if (kind === 'air') {
          const ap = AIR_PUMPS.find(x => x.id === id); if (!ap) return;
          state.airPumpId = id; name = loc(ap.name);
        } else if (kind === 'water') {
          state.waterLevel = Math.max(0.4, Math.min(1, Number(id) || 1));
          name = L(`수위 ${Math.round(state.waterLevel * 100)}%`, `Water level ${Math.round(state.waterLevel * 100)}%`, `水位 ${Math.round(state.waterLevel * 100)}%`);
        } else if (kind === 'bask') {
          const bl = BASK_LAMPS.find(x => x.id === id); if (!bl) return;
          state.baskLampId = id; name = loc(bl.name);
        } else if (kind === 'dock') {
          const def = HARDSCAPES.find(x => x.id === id); if (!def) return;
          state.hardscapeItems.push({ uid: nextUid('hs'), id, size: 'M', nx: findFreeNx('hardscape', id, 'M'), ny: FLOAT_IDS.has(id) ? 0.15 : 0.85 });
          name = loc(def.name);
        } else return;

        recalcAndRenderAll(true);
        if (state.detailOpen && document.getElementById('detailModal').classList.contains('open')) {
          openDetailModal(state.detailOpen.kind, state.detailOpen.id);
        }
        const msg = L(`🧰 ${name} 적용됨`, `🧰 ${name} applied`, `🧰 ${name} を適用`);
        addLog(msg);
        showToast(msg);
      }

      function airPumpFit(p) {
        const netL = state.computed.netL;
        if (!p.ratedL) return null;
        if (p.ratedL < netL * 0.8) return { level: 'warn', text: L('수조 대비 약함', 'Weak for this tank', '水槽に対して弱い') };
        if (p.ratedL > netL * 6) return { level: 'warn', text: L('강한 편 · 유량 조절 필요', 'Strong · dial it down', '強め・流量調整') };
        return { level: 'ok', text: L('이 수조에 적합', 'Good fit', 'この水槽に適合') };
      }

      function renderWavePumpHTML() {
        const cur = getWavePump(), wp = state.wavePump, net = Math.max(1, state.computed.netL || 1);
        const est = (p, k) => ((p.est || []).includes(k) ? L('(추정)', '(est.)', '(推定)') : '');
        const stock = Object.entries(state.stockCounts).filter(([, n]) => n > 0).map(([id]) => SPECIES.find(x => x.id === id)).filter(Boolean);
        const gentle = stock.filter(x => x.flowPref === 'low').map(sp => ({ sp })), stream = stock.filter(x => x.flowPref === 'high').map(sp => ({ sp }));
        const fit = (p) => { if (p.id === 'none') return null; const t = p.lph / net; return t < 5 ? ['warn', L('이 수조엔 약함', 'Weak for this tank', 'この水槽には弱い')] : (t > 30 ? ['warn', L('강함 · 세기를 낮춰 사용', 'Strong · run it turned down', '強い・出力を下げて使用')] : ['ok', L('이 수조에 적합', 'Good fit', 'この水槽に適合')]); };
        const card = (p) => { const f = fit(p); return `
          <button type="button" class="choice-card ${cur.id === p.id ? 'active' : ''}" data-wave-pump="${p.id}">
            <span class="choice-title">${cur.id === p.id && p.id !== 'none' ? '✅ ' : ''}${loc(p.name)}</span>
            <span class="choice-meta">${p.id === 'none' ? L('여과기 수류만 사용', 'Filter flow only', 'ろ過器の水流のみ') : `${p.lph}L/h${est(p, 'lph')} · ${p.watts}W${est(p, 'watts')} · ${L('수조의', '', '水槽の')} ${(p.lph / net).toFixed(0)}${L('배/h', 'x/h', '倍/h')}`}</span>
            ${f ? `<span class="choice-meta"><span class="compat-badge ${f[0]}">${f[1]}</span></span>` : ''}
          </button>`; };
        const sel = (id, opts, val) => `<select id="${id}">${opts.map(([v, lb]) => `<option value="${v}" ${String(val) === String(v) ? 'selected' : ''}>${lb}</option>`).join('')}</select>`;
        const advice = [];
        if (gentle.length) advice.push(['warn', L(`${joinNames(gentle)}는 약한 물살을 좋아해요 → 세기를 낮추고 수면 쪽·벽 방향으로`, `${joinNames(gentle)} like gentle water → keep it low and aimed along the glass or surface`, `${joinNames(gentle)}は弱い水流を好みます → 出力を下げ水面・壁方向へ`)]);
        if (stream.length) advice.push(['ok', L(`${joinNames(stream)}는 물살을 좋아해요 → 물살 속에서 머리를 물살 쪽으로 두고 헤엄쳐요`, `${joinNames(stream)} love current → they hold station facing into the stream`, `${joinNames(stream)}は水流を好みます → 流れに頭を向けて泳ぎます`)]);
        advice.push(['info', L('수면 가까이 겨누면 수면이 흔들려 산소가 늘고, 바닥 쪽은 찌꺼기를 여과기 쪽으로 밀어 줘요', 'Aim near the surface for ripples and oxygen; aim low to push debris toward the filter', '水面近くに向けると波立ち酸素が増え、底に向けるとゴミをろ過器へ運びます')]);
        return `
          <div class="section-block">
            <div class="section-label"><span>${L('🌀 수류 모터 (웨이브 펌프)', '🌀 Circulation pump', '🌀 水流ポンプ')}</span><span>${cur.id === 'none' ? L('없음', 'None', 'なし') : `${state.computed.waveLph}L/h · ${L('전체 수류', 'total', '総水流')} ${state.computed.circTurnover}${L('회/h', 'x/h', '回/h')}`}</span></div>
            <div class="grid-2">${gearVisible('wave', WAVE_PUMPS, (p) => p.id === 'none' ? 1 : (fit(p)?.[0] === 'ok' ? 0 : 2)).map(card).join('')}</div>
            ${gearMoreBtn('wave', WAVE_PUMPS.length)}
            ${cur.id === 'none' ? '' : `
              <div class="gear-pos-box">
                <div class="grid-2">
                  <div class="field"><label>${L('설치 벽', 'Wall', '設置面')}</label>${sel('selWaveSide', [['left', L('왼쪽 → 오른쪽으로', 'Left, blowing right', '左 → 右へ')], ['right', L('오른쪽 → 왼쪽으로', 'Right, blowing left', '右 → 左へ')]], wp.side)}</div>
                  <div class="field"><label>${L('높이', 'Height', '高さ')}</label>${sel('selWaveDepth', [[0.12, L('수면 가까이', 'Near the surface', '水面近く')], [0.35, L('위쪽', 'Upper', '上部')], [0.6, L('중간', 'Middle', '中間')], [0.85, L('바닥 가까이', 'Near the bottom', '底近く')]], wp.depth)}</div>
                  <div class="field"><label>${L('방향', 'Aim', '向き')}</label>${sel('selWaveAim', [[-20, L('위로 (수면 흔들기)', 'Up (ripple the surface)', '上へ（水面を揺らす）')], [0, L('수평', 'Level', '水平')], [10, L('살짝 아래', 'Slightly down', '少し下')], [30, L('아래로 (바닥 청소)', 'Down (sweep the floor)', '下へ（底の掃除）')]], wp.aim)}</div>
                  <div class="field"><label>${L('세기', 'Power', '出力')} <b id="txtWavePower">${wp.power}%</b></label><input id="rngWavePower" type="range" min="20" max="100" step="10" value="${wp.power}"></div>
                </div>
              </div>`}
            ${advice.map(([lv, tx]) => `<div class="compat-reason ${lv}">• ${tx}</div>`).join('')}
          </div>`;
      }

      function renderAirPumpHTML() {
        const cur = getAirPump();
        const est = (p, k) => ((p.est || []).includes(k) ? L('(추정)', '(est.)', '(推定)') : '');
        // sponge filters a blower can feed at ~1.3 L/min each (maker figure when given, otherwise estimated)
        const spongeTxt = (p) => (p.sponge ? `${p.sponge[0]}~${p.sponge[1]}` : `${Math.floor((p.lpm / 1.3) * 0.8)}~${Math.floor(p.lpm / 1.3)}${L('(추정)', '(est.)', '(推定)')}`);
        const card = (p) => {
          const fit = airPumpFit(p);
          const outletTxt = p.kind === 'blower' ? L('1구·분배기 분기', '1 outlet + manifold', '1口・分岐管') : `${p.outlets}${L('구', '-out', '口')}`;
          const meta = p.id === 'none'
            ? L('스펀지 여과기만 쓰거나 기포 없이 운영', 'Sponge filter only / no bubbles', 'スポンジろ過のみ・エアなし')
            : (p.kind === 'blower'
              ? `${p.lpm}L/${L('분', 'min', '分')}${est(p, 'lpm')}${p.pressure ? ` · ${p.pressure}mbar` : ''} · ${p.wattsRange ? (p.wattsRange[0] === p.wattsRange[1] ? `${p.wattsRange[0]}W` : `${p.wattsRange[0]}~${p.wattsRange[1]}W`) : `${p.watts}W${est(p, 'watts')}`} · ${L('스펀지 여과기', 'sponge filters', 'スポンジ')} ${spongeTxt(p)}${L('개', '', '個')}`
              : `${p.lpm ? `${p.lpm}L/${L('분', 'min', '分')}${est(p, 'lpm')} · ` : ''}${L('권장', 'for', '目安')} ~${p.ratedL}L${est(p, 'ratedL')} · ${p.watts}W${est(p, 'watts')} · ${outletTxt}`);
          return `
            <button type="button" class="choice-card ${cur.id === p.id ? 'active' : ''}" data-air-pump="${p.id}">
              <span class="choice-title">${cur.id === p.id && p.id !== 'none' ? '✅ ' : ''}${loc(p.name)}</span>
              <span class="choice-meta">${meta}</span>
              ${p.desc ? `<span class="choice-meta">${loc(p.desc)}</span>` : ''}
              ${fit ? `<span class="choice-meta"><span class="compat-badge ${fit.level}">${fit.text}</span></span>` : ''}
            </button>`;
        };
        return `
          <div class="section-block">
            <div class="section-label">
              <span>${L('🫧 기포기 (에어펌프)', '🫧 Air Pump', '🫧 エアポンプ')}</span>
              <span>${cur.id === 'none' ? L('없음', 'None', 'なし') : `O₂ +${aerationO2Of(cur, state.computed.netL)} mg/L`}</span>
            </div>
            <div class="grid-2">${gearVisible('air', AIR_PUMPS.filter(p => p.kind !== 'blower'), (p) => p.id === 'none' ? 1 : (airPumpFit(p)?.level === 'ok' ? 0 : 2)).map(card).join('')}</div>
            ${gearMoreBtn('air', AIR_PUMPS.filter(p => p.kind !== 'blower').length)}
            ${state.gearShowAll?.air || cur.kind === 'blower' ? `<div class="section-label" style="margin-top:6px;">
              <span>${L('🌀 브로와 (리니어 블로어)', '🌀 Linear Air Blowers', '🌀 ブロワー（リニア）')}</span>
              <span class="gauge-hint">${L('대형항·여러 수조 분기용', 'Big tanks / fish rooms', '大型・多水槽向け')}</span>
            </div>
            <div class="grid-2">${AIR_PUMPS.filter(p => p.kind === 'blower').map(card).join('')}</div>` : ''}
            ${cur.maint ? `<div class="need-item"><span>🛠 ${L('관리 주기: 3개월마다 흡입구(필터) 청소 · 1~2년마다 내부 챔버(다이어프램) 교체 · 전원 단상 220V/60Hz', 'Care: clean the intake filter every 3 months · replace the diaphragm chamber every 1–2 years · 220V/60Hz', '手入れ：3か月ごとに吸気口清掃・1〜2年ごとにチャンバー交換・単相220V/60Hz')}</span></div>` : ''}
            ${cur.kind === 'blower' ? `<div class="need-item"><span>${L('브로와는 분배기(에어 매니폴드)로 여러 수조·스펀지 여과기에 나눠 쓰는 장비입니다. 한 수조에만 쓰면 콕으로 유량을 줄이고, 본체는 수면보다 높게 두거나 역류방지 밸브를 다세요.', 'Blowers feed several tanks or sponge filters through a manifold. On a single tank, throttle with valves and keep the unit above the waterline or fit a check valve.', 'ブロワーは分岐管で複数水槽やスポンジろ過へ分配する機器です。単独水槽ではコックで絞り、本体は水面より高く置くか逆流防止弁を付けてください。')}</span></div>` : ''}
            ${cur.id !== 'none' && state.co2Mode !== 'none' ? `<div class="need-item warn"><span>${L('CO₂ 공급 중에는 기포가 CO₂를 날려 이탄 효율이 떨어집니다 → 소등 시간에만 기포기를 켜는 것을 권장', 'Bubbles strip CO₂ — run the air pump only while the lights are off', 'エアがCO₂を飛ばします → 消灯中のみ稼働推奨')}</span></div>` : ''}
            <div class="gauge-hint">${L('※ (추정) 표시는 제조사 수치를 찾지 못해 모델명·동급 제품으로 어림한 값입니다. 브로와 토출량은 정격 압력 기준이며, 권장 수조 용량은 토출량으로 환산한 참고치입니다. 스펀지 여과기 개수는 개당 약 1.3L/분 기준입니다.', '※ (est.) = estimated where no maker figure was found. Blower airflow is at rated pressure; the tank volume is a rough conversion from airflow.', '※（推定）はメーカー公表値が見つからず推定した値。ブロワーの吐出量は定格圧力時、水槽容量は吐出量からの目安です。')}</div>
          </div>`;
      }

      function bestAirPumpFor(netL) {
        return AIR_PUMPS.filter(p => p.id !== 'none' && p.kind !== 'blower' && p.ratedL >= netL).sort((a, b) => a.watts - b.watts || a.ratedL - b.ratedL)[0] || null;
      }

      function renderGearGaps() {
        const el = document.getElementById('gearGapList');
        if (el) el.innerHTML = renderNeedList(getTankGearGaps());
      }

      // small drawing of a tank: front face to scale (w × h) with the depth shown as a receding top
      function tankThumbSVG(tp) {
        const k = 64 / Math.max(tp.w, tp.h * 1.4, 40);
        const fw = tp.w * k, fh = tp.h * k, dd = Math.min(16, tp.d * k * 0.35);
        const W = 92, H = 66, x = (W - fw - dd) / 2, y = H - fh - 4;
        return `<svg class="tank-thumb" viewBox="0 0 ${W} ${H}" aria-hidden="true">
          <path d="M${x} ${y} l${dd} ${-dd} h${fw} v${fh} l${-dd} ${dd}" fill="none" stroke="rgba(148,163,184,.5)" stroke-width="1"/>
          <line x1="${x + fw}" y1="${y}" x2="${x + fw + dd}" y2="${y - dd}" stroke="rgba(148,163,184,.5)" stroke-width="1"/>
          <rect x="${x}" y="${y}" width="${fw}" height="${fh}" rx="2" fill="rgba(56,189,248,.16)" stroke="#7dd3fc" stroke-width="1.4"/>
          <rect x="${x + 1}" y="${y + fh * 0.12}" width="${fw - 2}" height="${fh * 0.88 - 1}" fill="rgba(14,165,233,.28)"/>
          <rect x="${x + 1}" y="${y + fh - Math.max(3, fh * 0.12)}" width="${fw - 2}" height="${Math.max(3, fh * 0.12) - 1}" fill="rgba(180,140,90,.75)"/>
        </svg>`;
      }
      function renderTankSizeHTML() {
        const dims = getTankDims();
        const isEn = state.lang === 'en';
        const isJa = state.lang === 'ja';
        return `
          <div class="section-block">
            <div class="section-label">
              <span>${isEn ? 'Tank Dimensions' : (isJa ? '水槽サイズ選択' : '어항 규격 선택')}</span>
              <span>${isEn ? 'Net' : (isJa ? '実水量' : '실수량')} ${state.computed.netL}L</span>
            </div>
            ${(() => {
              const cur = TANK_PRESETS.find(x => x.id === state.tankPresetId);
              const grp = state.tankGroup || cur?.group || 'std';
              const groups = [['cube', L('🧊 큐브', '🧊 Cube', '🧊 キューブ')], ['std', L('▭ 표준(자)', '▭ Standard', '▭ 規格')], ['wide', L('⬛ 광폭', '⬛ Wide', '⬛ ワイド')], ['slim', L('▯ 슬림', '▯ Slim', '▯ スリム')], ['custom', L('✏️ 직접 입력', '✏️ Custom', '✏️ 自由入力')]];
              const note = { cube: L('가로·깊이가 같은 정사각 바닥 · 하이·초하이는 높이를 키워 유경초·물고기 상하 공간에 여유', 'Square footprint · high and super-high cubes add height for stem plants and vertical swimming room', '幅と奥行が同じ正方形 · ハイ・スーパーハイは高さを増やし有茎草や上下の遊泳スペースに余裕'),
                std: L('1자=30cm, 2자=60cm… 가장 흔한 직사각형 규격', '1 ja = 30 cm, 2 ja = 60 cm… the most common rectangular sizes', '1尺=30cm、2尺=60cm…最も一般的な長方形'),
                wide: L('깊이(앞뒤)가 넓어 레이아웃 원근감·거북이항에 유리', 'Extra front-to-back depth for perspective in layouts and for turtles', '奥行きが広くレイアウトの奥行き感やカメ水槽に有利'),
                slim: L('깊이가 얕아 좁은 선반·책상 위에 두기 좋음', 'Shallow depth for narrow shelves and desks', '奥行きが浅く狭い棚や机の上に置きやすい'),
                custom: L('가로·깊이·높이를 직접 입력', 'Enter width, depth and height yourself', '幅・奥行・高さを直接入力') }[grp];
              const sizes = TANK_PRESETS.filter(tp => tp.group === grp);
              return `<div class="filter-bar tank-pick">
                  <label class="sr-only" for="selTankGroup">${L('수조 형태', 'Tank type', '水槽の形')}</label>
                  <select id="selTankGroup" class="filter-select">${groups.map(([g, lb]) => `<option value="${g}" ${grp === g ? 'selected' : ''}>${lb}</option>`).join('')}</select>
                </div>
                <p class="choice-meta" style="margin:2px 0 8px">${note}${cur && cur.group !== grp ? ` · ${L('현재', 'Now', '現在')}: ${loc(cur.name)}` : ''}</p>
                ${grp === 'custom' ? '' : `<div class="grid-2 tank-cards">${sizes.map(tp => `
                  <button type="button" class="choice-card tank-card ${state.tankPresetId === tp.id ? 'active' : ''}" data-tank-preset="${tp.id}">
                    ${tankThumbSVG(tp)}
                    <span class="choice-title">${state.tankPresetId === tp.id ? '✅ ' : ''}${loc(tp.name)}</span>
                    <span class="choice-meta">${tp.w}×${tp.d}×${tp.h}cm · ${((tp.w * tp.d * tp.h) / 1000).toFixed(1)}L</span>
                  </button>`).join('')}</div>`}`;
            })()}
            ${state.tankPresetId === 'custom' ? `
              <div class="input-row" style="margin-top:6px;">
                <div class="field"><label>${isEn ? 'Width (cm)' : (isJa ? '幅 (cm)' : '가로 (cm)')}</label><input id="inpCustomW" type="number" min="20" max="200" value="${dims.w}"></div>
                <div class="field"><label>${isEn ? 'Depth (cm)' : (isJa ? '奥行 (cm)' : '세로/폭 (cm)')}</label><input id="inpCustomD" type="number" min="15" max="100" value="${dims.d}"></div>
                <div class="field"><label>${isEn ? 'Height (cm)' : (isJa ? '高さ (cm)' : '높이 (cm)')}</label><input id="inpCustomH" type="number" min="20" max="100" value="${dims.h}"></div>
              </div>
            ` : ''}
          </div>`;
      }

      // what the current livestock needs from the tank (shown under the size picker)
      function renderTankAdviceHTML() {
        const dims = getTankDims();
        const stock = Object.entries(state.stockCounts).filter(([, n]) => n > 0).map(([id]) => SPECIES.find(s => s.id === id)).filter(Boolean);
        const lines = [];
        if (stock.length) {
          const big = stock.reduce((a, b) => (b.sizeCm > a.sizeCm ? b : a));
          const minW = Math.round(big.sizeCm * 3.5);
          lines.push([dims.w >= minW ? 'ok' : 'warn', L(`지금 생물 중 가장 큰 ${loc(big.name).split(' (')[0]}(${big.sizeCm}cm) 기준 가로 ${minW}cm 이상 권장 · 현재 ${dims.w}cm`, `Largest resident ${loc(big.name).split(' (')[0]} (${big.sizeCm}cm) → ${minW}cm+ wide recommended · now ${dims.w}cm`, `最大の生体 ${loc(big.name).split('（')[0]}（${big.sizeCm}cm）基準で幅${minW}cm以上推奨・現在${dims.w}cm`)]);
        }
        const pct = state.computed.stockingPct;
        lines.push([pct > 100 ? 'bad' : (pct > 80 ? 'warn' : 'ok'), L(`생물 수용률 ${pct}% (${state.computed.totalAnimals}마리)`, `Stocking ${pct}% (${state.computed.totalAnimals} animals)`, `収容率 ${pct}%（${state.computed.totalAnimals}匹）`)]);
        lines.push(['info', L('수조를 바꿔도 수초·구조물 위치는 비율대로 유지되고, 바닥재 필요량은 바닥재 탭에서 다시 계산돼요.', 'Changing the tank keeps plant/hardscape positions proportionally; substrate amounts update in the Substrate tab.', '水槽を変えても配置は比率で維持され、底床量は底床タブで再計算されます。')]);
        return `<div class="section-block tank-advice">${lines.map(([lv, tx]) => `<div class="compat-reason ${lv}">• ${tx}</div>`).join('')}</div>`;
      }

      // 📐 detail: at-a-glance summary of the whole setup
      function renderTankOverviewHTML() {
        const dims = getTankDims();
        const c = state.computed;
        const sub = getSubstrate();
        const short = (o) => loc(o?.name).split(' (')[0].split('（')[0];
        const filters = state.selectedFilterIds.map(id => short(FILTERS.find(f => f.id === id))).join(' + ') || L('없음', 'None', 'なし');
        const heater = loc(HEATERS.find(h => h.id === state.heaterId)?.name);
        const light = state.lightId === 'off' ? L('없음', 'None', 'なし') : `${short(LIGHTS.find(l => l.id === state.lightId))} · ${state.lightBrightness}%`;
        const co2 = { none: L('없음', 'None', 'なし'), diy: L('자작', 'DIY', '発酵式'), pressurized: L('고압', 'Pressurised', '添加式') }[state.co2Mode] + (state.co2Mode !== 'none' ? ` · ${state.co2Bps} bps` : '');
        const air = state.airPumpId === 'none' ? L('없음', 'None', 'なし') : short(AIR_PUMPS.find(a => a.id === state.airPumpId));
        const group = (arr) => { const m = {}; arr.forEach(it => { m[it.id] = (m[it.id] || 0) + 1; }); return Object.entries(m); };
        const chip = (kind, id, name, n) => `<span class="ov-chip"><canvas class="pa-thumb" width="102" height="81" data-thumb-kind="${kind}" data-thumb-id="${id}"></canvas>${name}${n > 1 || kind === 'fish' ? ` <small>×${n}</small>` : ''}${kind === 'fish' ? (() => { const c = sexCounts(id); return ` <small class="ov-sex"><span class="sx-m">♂${c.m}</span> <span class="sx-f">♀${c.f}</span>${c.fry ? ` · 🐣${c.fry}` : ''}</small>`; })() : ''}</span>`;
        const hard = group(state.hardscapeItems).map(([id, n]) => chip('hardscape', id, short(HARDSCAPES.find(h => h.id === id)), n)).join('');
        const plants = group(state.plantItems).map(([id, n]) => chip('plant', id, short(PLANTS.find(p => p.id === id)), n)).join('');
        const fish = Object.entries(state.stockCounts).filter(([, n]) => n > 0).map(([id, n]) => chip('fish', id, short(SPECIES.find(s => s.id === id)), n)).join('');
        const none = (t) => `<span class="ov-none">${t}</span>`;
        const nPlants = state.plantItems.length, nHard = state.hardscapeItems.length;
        return `<div class="ov-box">
          <div class="ov-title">${L('🗂️ 현재 수조 세팅 요약', '🗂️ Current setup at a glance', '🗂️ 現在の水槽セット概要')}</div>
          <div class="ov-grid">
            <div><span>📏 ${L('수조', 'Tank', '水槽')}</span><b>${dims.w}×${dims.d}×${dims.h}cm · ${c.netL}L</b></div>
            <div><span>🟫 ${L('바닥재', 'Substrate', '底床')}</span><b>${sub.id === 'bare' ? L('없음', 'None', 'なし') : `${short(sub)} ${state.substrateDepthCm}cm`}</b></div>
            <div><span>🧽 ${L('여과기', 'Filter', 'ろ過器')}</span><b>${filters}</b></div>
            <div><span>🌡️ ${L('히터', 'Heater', 'ヒーター')}</span><b>${heater}</b></div>
            <div><span>💡 ${L('조명', 'Light', '照明')}</span><b>${light}</b></div>
            <div><span>🫧 CO₂</span><b>${co2}</b></div>
            <div><span>💨 ${L('기포기', 'Air pump', 'エアポンプ')}</span><b>${air}</b></div>
            <div><span>🧪 ${L('액비', 'Fertiliser', '液肥')}</span><b>${state.liquidFert ? 'ON' : 'OFF'}</b></div>
          </div>
          <div class="ov-sec">🪨 ${L(`구조물 ${nHard}개`, `Hardscape ${nHard}`, `レイアウト素材 ${nHard}`)}</div>
          <div class="ov-chips">${hard || none(L('없음', 'None', 'なし'))}</div>
          <div class="ov-sec">🌿 ${L(`수초 ${nPlants}포기`, `Plants ${nPlants}`, `水草 ${nPlants}株`)}</div>
          <div class="ov-chips">${plants || none(L('없음', 'None', 'なし'))}</div>
          <div class="ov-sec">🐟 ${L(`생물 ${c.totalAnimals}마리`, `Livestock ${c.totalAnimals}`, `生体 ${c.totalAnimals}匹`)} · ${L('수용률', 'stocking', '収容率')} ${c.stockingPct}%</div>
          <div class="ov-chips">${fish || none(L('아직 없음', 'None yet', 'まだいません'))}</div>
          <div class="ov-actions">
            <button type="button" class="btn btn-sm" data-ov-go="layout">🪴 ${L('레이아웃 변경', 'Change layout', 'レイアウト変更')}</button>
            <button type="button" class="btn btn-sm" data-ov-go="fish">🐟 ${L('생물 추가', 'Add livestock', '生体追加')}</button>
            <button type="button" class="btn btn-sm" data-share-open="1">🔗 ${L('세팅 공유', 'Share setup', '設定を共有')}</button>
          </div>
        </div>`;
      }

      function renderTankSizeSection() {
        const el = document.getElementById('tankOverview');
        if (!el || !document.getElementById('tankInfoModal')?.classList.contains('open') && el.innerHTML) return;
        el.innerHTML = renderTankOverviewHTML();
        const pw = document.getElementById('powerBreakdown');
        if (pw) pw.innerHTML = renderPowerHTML();
        const pt = document.getElementById('txtPowerTitle');
        if (pt) pt.textContent = L('⚡ 전기세', '⚡ Electricity', '⚡ 電気代');
        drawAllThumbnails();
      }

      const SHOP_TABS = {
        layout: [
          { id: 'tank', label: () => L('📏 수조', '📏 Tank', '📏 水槽') },
          { id: 'substrate', label: () => L('🟫 바닥재', '🟫 Substrate', '🟫 底床') },
          { id: 'gear', label: () => L('⚙️ 장비', '⚙️ Gear', '⚙️ 機器') },
          { id: 'layout', label: () => L('🌿 수초·구조물', '🌿 Plants·Rocks', '🌿 水草·素材') }
        ],
        fish: []
      };

      function renderShopChrome() {
        const tabsEl = document.getElementById('shopTabs');
        const titleEl = document.getElementById('shopTitle');
        const noticeEl = document.getElementById('shopNotice');
        if (!tabsEl || !titleEl || !noticeEl) return;
        const tabs = SHOP_TABS[state.shopMode] || [];
        tabsEl.className = tabs.length ? `main-tabs cols-${tabs.length}` : '';
        tabsEl.innerHTML = tabs.map(tb => `<button type="button" class="tab-btn ${state.mainTab === tb.id ? 'active' : ''}" data-shop-tab="${tb.id}">${tb.label()}</button>`).join('');
        titleEl.textContent = state.shopMode === 'fish'
          ? L('🐟 생물 추가 · 궁합 체크', '🐟 Add Livestock · Compatibility', '🐟 生体追加 · 相性チェック')
          : L('🪴 레이아웃 변경 · 용품 고르기', '🪴 Change Layout · Pick Supplies', '🪴 レイアウト変更 · 用品選び');
        if (state.shopMode === 'fish') {
          const c = state.computed;
          const gaps = getTankGearGaps().filter(g => g.level !== 'ok');
          noticeEl.innerHTML = `
            <div class="shop-summary">${L('현재 수조', 'Current tank', '現在の水槽')}: ${c.temp}°C · pH ${c.ph} · ${c.turnover}x/h · ${L('수용률', 'Stocking', '収容率')} ${c.stockingPct}% (${c.totalAnimals})</div>
            ${renderNeedList(gaps)}`;
        } else {
          noticeEl.innerHTML = '';
        }
        renderGuide();
      }

      // ---- "build my own" step guide: tank → substrate → equipment → plants & hardscape → livestock ----
      const GUIDE_STEPS = [
        { mode: 'layout', tab: 'tank', label: () => L('수조', 'Tank', '水槽'), next: () => L('수조 크기·수위를 정했으면 바닥재를 골라요', 'Tank and water level set? Pick a substrate next', '水槽と水位が決まったら底床を選びましょう') },
        { mode: 'layout', tab: 'substrate', label: () => L('바닥재', 'Substrate', '底床'), next: () => L('여과기·히터·조명 같은 장비를 골라요', 'Choose a filter, heater and light', 'ろ過器・ヒーター・照明を選びましょう') },
        { mode: 'layout', tab: 'gear', label: () => L('장비', 'Gear', '機器'), next: () => L('유목·돌·수초로 레이아웃을 꾸며요', 'Decorate with wood, stones and plants', '流木・石・水草でレイアウトを作りましょう') },
        { mode: 'layout', tab: 'layout', label: () => L('수초·구조물', 'Plants·Rocks', '水草·素材'), next: () => L('궁합을 확인하며 생물을 들여요', 'Add livestock with compatibility checks', '相性を確かめながら生体を入れましょう') },
        { mode: 'fish', tab: 'fish', label: () => L('생물', 'Livestock', '生体'), next: () => '' }
      ];
      function guideIndex() {
        return GUIDE_STEPS.findIndex(st => st.mode === state.shopMode && st.tab === state.mainTab);
      }
      function renderGuide() {
        const stepsEl = document.getElementById('guideSteps');
        const nextEl = document.getElementById('guideNext');
        if (!stepsEl || !nextEl) return;
        // the "next" button always leads through tank → substrate → gear → plants → livestock; the numbered bar only shows in guided mode
        const idx = guideIndex();
        if (idx < 0) { stepsEl.hidden = true; nextEl.hidden = true; return; }
        const gearMid = state.mainTab === 'gear' && (() => { const vis = gearStepList(gearShowBask()); return vis.findIndex(g => g.id === state.gearStep) < vis.length - 1; })();
        const nums = ['①', '②', '③', '④', '⑤'];
        stepsEl.innerHTML = GUIDE_STEPS.map((st, i) => `${i ? '<span class="gs-arrow">→</span>' : ''}<button type="button" class="gs ${i < idx ? 'done' : (i === idx ? 'cur' : '')}" data-guide-go="${i}">${i < idx ? '✓' : nums[i]} ${st.label()}</button>`).join('')
          + `<button type="button" class="gs-off" data-guide-off="1">${L('안내 끄기', 'Hide steps', '案内を閉じる')}</button>`;
        const last = idx === GUIDE_STEPS.length - 1;
        nextEl.innerHTML = last
          ? `<button type="button" data-guide-done="1">✓ ${L('완성! 홈에서 시뮬레이션 보기', 'Done! See the simulation', '完成！ホームでシミュレーションを見る')}<small>${L('시간을 넘기며 수질·이끼 변화를 확인해요', 'Advance time to watch water quality and algae', '時間を進めて水質やコケの変化を確かめましょう')}</small></button>`
          : `<button type="button" data-guide-go="${idx + 1}">${L('다음', 'Next', '次へ')}: ${nums[idx + 1]} ${GUIDE_STEPS[idx + 1].label()} →<small>${GUIDE_STEPS[idx].next()}</small></button>`;
        stepsEl.hidden = !state.guided; nextEl.hidden = gearMid;
      }
      function handleGuideClick(e) {
        const go = e.target.closest('[data-guide-go]');
        if (go) {
          const st = GUIDE_STEPS[+go.dataset.guideGo];
          if (!st) return;
          if (st.tab === 'tank' && !state.tankGroup) state.tankGroup = 'cube';
          openShop(st.mode, st.tab);
          return;
        }
        if (e.target.closest('[data-guide-off]')) { state.guided = false; renderGuide(); return; }
        if (e.target.closest('[data-guide-done]')) {
          state.guided = false;
          goHome();
          showToast(L('🎉 완성! +24시간으로 시간을 넘기며 수질 변화를 확인해 보세요', '🎉 Done! Use +24h to watch the water change', '🎉 完成！+24時間で水質の変化を確かめましょう'), 'ok');
        }
      }

      // ⏱️ time, 📅 preview and 💡 light panels under the tank: one open at a time (null closes them all)
      const CARE_PANELS = ['timeBar', 'previewBar', 'lightBar'];
      function openCarePanel(id) {
        CARE_PANELS.forEach(k => { const el = document.getElementById(k); if (el) el.hidden = k !== id; });
        if (id !== 'previewBar') state.previewDays = 0;
        if (id === 'previewBar') renderPreviewBar();
        updateAllDisplays();
      }
      const isSplitLayout = () => window.matchMedia('(min-width: 1100px)').matches;
      // scroll so `el` sits just under the pinned tank (phones) or at the top (PC split layout)
      function scrollUnderPinned(el, smooth = true) {
        if (!el) return;
        const pinned = document.querySelector('.top-pinned-shell');
        const y = el.getBoundingClientRect().top + window.scrollY - (pinned && !isSplitLayout() ? pinned.offsetHeight : 0) - 8;
        window.scrollTo({ top: Math.max(0, y), behavior: smooth ? 'smooth' : 'auto' });
      }
      function scrollToShopTop() {
        const pinned = document.querySelector('.top-pinned-shell');
        const target = document.getElementById('shopView');
        const y = target.getBoundingClientRect().top + window.scrollY - (pinned && !isSplitLayout() ? pinned.offsetHeight : 0) - 8;
        window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
      }

      function openShop(mode, tab) {
        state.view = 'shop';
        state.shopMode = mode;
        if (tab) state.mainTab = tab;
        else if (mode === 'fish') state.mainTab = 'fish';
        else { state.mainTab = 'tank'; state.tankGroup = 'cube'; }   // layout always opens on the tank tab, cube type first
        document.getElementById('homeView').hidden = true;
        document.getElementById('shopView').hidden = false;
        document.body.classList.add('in-shop');   // care buttons (feed, algae…) come back once set-up is done
        CARE_PANELS.forEach(id => { const el = document.getElementById(id); if (el) el.hidden = true; });
        document.body.classList.remove('care-panel');
        state.previewDays = 0;
        renderControlTab();
        scrollToShopTop();
      }

      function goHome() {
        state.view = 'home';
        state.guided = false;
        document.body.classList.remove('in-shop');
        syncWiringAuto();
        document.getElementById('shopView').hidden = true;
        document.getElementById('homeView').hidden = false;
        drawFlowBlueprintDiagram();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }

      // =========================================================================
      // 6-C. REAL-SIZE (cm) DATA · INSTALL-FIT CHECK · SUBSTRATE ADVISOR
      // =========================================================================
      // Hardscape: [width, height, depth] cm for size M · Plants: [clump width, grown height] cm
      const ITEM_CM = {
        dw_branch: [24, 18, 14], dw_mangrove: [22, 18, 14], dw_log: [20, 9, 10], dw_bonsai: [18, 20, 14], dw_root: [24, 18, 16], dw_arch: [26, 13, 12],
        st_seiryu: [12, 12, 10], st_ohko: [10, 12, 9], st_lava: [10, 8, 8], st_unam: [12, 10, 9], st_mountain: [11, 15, 10], st_river: [12, 6, 9], st_white: [9, 9, 8], st_slate: [14, 6, 10],
        dc_shrimp_tube: [8, 5, 5], dc_pleco_cave: [10, 6, 8], dc_ruin_arch: [12, 12, 6], dc_moss_ball: [5, 5, 5],
        tt_float_dock: [24, 10, 14], tt_cork: [20, 8, 12], tt_topper: [36, 22, 25], tt_hide: [18, 9, 12],
        pl_hairgrass: [8, 6], pl_cuba: [10, 3], pl_monte: [10, 4], pl_glosso: [10, 4], pl_moss: [8, 5],
        pl_anubias: [10, 10], pl_buce: [8, 8], pl_javafern: [12, 20], pl_crypto: [10, 12], pl_bolbitis: [14, 22],
        pl_rotala: [8, 32], pl_ludwigia: [8, 30], pl_vallisneria: [8, 50], pl_sword: [20, 38], pl_hygrophila: [8, 32], pl_hornwort: [8, 40],
        pl_frogbit: [10, 8], pl_salvinia: [10, 3], pl_redroot: [10, 6], pl_waterlettuce: [10, 8],
        pl_dwarf_sag: [10, 8], pl_marsilea: [10, 4], pl_staurogyne: [10, 6], pl_riccia: [10, 3], pl_crypto_parva: [6, 6], pl_pogostemon: [8, 8], pl_christmas_moss: [8, 5], pl_anubias_barteri: [16, 16], pl_javafern_windelov: [12, 18], pl_crypto_green: [10, 12], pl_sagittaria: [8, 18], pl_blyxa: [8, 12], pl_alternanthera: [8, 14], pl_tiger_lotus: [16, 22], pl_echinodorus_ozelot: [16, 24], pl_pearlweed: [8, 16], pl_ludwigia_repens: [8, 30], pl_rotala_rotundifolia: [8, 30], pl_rotala_wallichii: [8, 28], pl_limnophila: [8, 34], pl_cabomba: [8, 36], pl_bacopa: [8, 30], pl_water_wisteria: [12, 30], pl_vallisneria_spiralis: [8, 50], pl_crinum: [10, 60], pl_aponogeton: [18, 40], pl_hydrilla: [8, 40], pl_myriophyllum: [8, 36], pl_duckweed: [10, 3], pl_trapa: [14, 8],
        pl_egeria: [8, 40], pl_water_sprite: [14, 30], pl_hydrocotyle_trip: [10, 5], pl_pennywort: [10, 32], pl_heteranthera: [8, 28], pl_ammannia: [10, 34], pl_ludwigia_palustris: [8, 28], pl_hygro_pinnatifida: [12, 14], pl_anubias_petite: [6, 5], pl_pellia: [8, 4], pl_fissidens: [6, 3], pl_flame_moss: [6, 8]
      };
      const SIZE_VARIANTS = [{ id: 'S', f: 0.65 }, { id: 'M', f: 1 }, { id: 'L', f: 1.45 }];
      const sizeFactor = (size) => (SIZE_VARIANTS.find(v => v.id === size) || SIZE_VARIANTS[1]).f;
      const ROOTED_PLANTS = ['pl_hairgrass', 'pl_cuba', 'pl_monte', 'pl_glosso', 'pl_crypto', 'pl_rotala', 'pl_ludwigia', 'pl_vallisneria', 'pl_sword', 'pl_hygrophila'];
      const CARPET_PLANTS = ['pl_hairgrass', 'pl_cuba', 'pl_monte', 'pl_glosso'];

      function getItemCm(id, size) {
        const base = ITEM_CM[id] || [10, 10, 8];
        const f = sizeFactor(size);
        const r = (v) => Math.round(v * f * 10) / 10;
        return { w: r(base[0]), h: r(base[1]), d: r(base[2] ?? base[0] * 0.6) };
      }

      // =========================================================================
      // 🌱 PLANT GROWTH — each placed plant has a growth scale (it.gr, 1 = as planted)
      // =========================================================================
      const FAST_GROW = new Set(['pl_ludwigia', 'pl_hygrophila', 'pl_hornwort', 'pl_ludwigia_repens', 'pl_rotala_rotundifolia', 'pl_rotala_wallichii', 'pl_limnophila', 'pl_cabomba',
        'pl_water_wisteria', 'pl_hydrilla', 'pl_myriophyllum', 'pl_egeria', 'pl_water_sprite', 'pl_pennywort', 'pl_heteranthera', 'pl_ammannia', 'pl_ludwigia_palustris', 'pl_pearlweed',
        'pl_frogbit', 'pl_salvinia', 'pl_redroot', 'pl_waterlettuce', 'pl_duckweed', 'pl_trapa', 'pl_riccia', 'pl_bacopa']);
      const SLOW_GROW = new Set(['pl_moss', 'pl_anubias', 'pl_buce', 'pl_javafern', 'pl_crypto', 'pl_bolbitis', 'pl_christmas_moss', 'pl_anubias_barteri', 'pl_javafern_windelov',
        'pl_crypto_green', 'pl_crinum', 'pl_anubias_petite', 'pl_pellia', 'pl_fissidens', 'pl_flame_moss', 'pl_crypto_parva', 'pl_marsilea']);
      const GROW_BASE = { fast: 0.045, med: 0.018, slow: 0.006 };   // growth-scale gain per day in ideal conditions
      const GROW_MAX = { fast: 2.4, med: 1.8, slow: 1.4 };
      const growClass = (id) => FAST_GROW.has(id) ? 'fast' : (SLOW_GROW.has(id) ? 'slow' : 'med');
      const plantDef = (id) => PLANTS.find(p => p.id === id);
      // plants that spread sideways with runners / daughter plants
      const RUNNER_PLANTS = new Set(['pl_hairgrass', 'pl_cuba', 'pl_monte', 'pl_glosso', 'pl_dwarf_sag', 'pl_marsilea', 'pl_staurogyne', 'pl_pogostemon', 'pl_hydrocotyle_trip',
        'pl_riccia', 'pl_sagittaria', 'pl_vallisneria', 'pl_vallisneria_spiralis', 'pl_crypto', 'pl_crypto_green', 'pl_crypto_parva', 'pl_tiger_lotus',
        'pl_frogbit', 'pl_salvinia', 'pl_duckweed', 'pl_redroot', 'pl_waterlettuce']);
      const RUN_AT = 1.35;
      // plants that grow attached to wood or stone (they may sit above the substrate when placed on a piece of hardscape)
      const ATTACHED_PLANTS = new Set(['pl_anubias', 'pl_anubias_barteri', 'pl_buce', 'pl_javafern', 'pl_javafern_windelov', 'pl_moss', 'pl_christmas_moss', 'pl_riccia', 'pl_anubias_petite', 'pl_pellia', 'pl_fissidens', 'pl_flame_moss', 'pl_hygro_pinnatifida', 'pl_bolbitis']);
      // y of the base of an item: never above the substrate surface, unless it rests on a piece of hardscape already drawn
      // top (smallest y) of a normalised outline polygon at x, or null when x is outside it
      function polyTopAt(poly, x) {
        let best = null;
        poly.forEach((p0, i) => {
          const p1 = poly[(i + 1) % poly.length];
          if ((p0[0] - x) * (p1[0] - x) > 0 || p0[0] === p1[0]) return;
          const y = p0[1] + (p1[1] - p0[1]) * (x - p0[0]) / (p1[0] - p0[0]);
          if (best === null || y < best) best = y;
        });
        return best;
      }
      function groundY(tank, ny, nx, restOn, sink = 0) {
        groundY.rest = null;
        const floorY = tank.y + (state._floorNy ?? 0.9) * tank.h;
        const want = Math.min(tank.y + tank.h * 0.95, tank.y + ny * tank.h);
        if (want >= floorY - 1) return Math.min(tank.y + tank.h * 0.97, want + sink);
        // above the floor: only allowed when resting on a piece of hardscape → sit right on its top (slightly tucked in so it looks tied on)
        // the real top of the art at this x (its outline), falling back to the perch point
        const topAt = (h) => {
          if (!h.poly) return Math.abs(nx - h.cx) <= h.half * 1.15 ? h.top : null;
          let best = null;
          h.poly.forEach((p0, i) => {
            const p1 = h.poly[(i + 1) % h.poly.length];
            if ((p0[0] - nx) * (p1[0] - nx) > 0 || p0[0] === p1[0]) return;
            const y = p0[1] + (p1[1] - p0[1]) * (nx - p0[0]) / (p1[0] - p0[0]);
            if (best === null || y < best) best = y;
          });
          return best;
        };
        const hits = (restOn || []).map(h => ({ h, y: topAt(h) })).filter(o => o.y !== null && o.y < (state._floorNy ?? 0.9));
        if (hits.length) {
          const best = hits.reduce((a, b) => (b.y < a.y ? b : a));
          // how wide the stone / wood is near its top here → an attached rhizome must not stick out past it
          let lo = (best.h.cx - best.h.half - nx) * tank.w, hi = (best.h.cx + best.h.half - nx) * tank.w;
          if (best.h.poly) {
            const xs = []; const lim = best.y + 0.035;
            best.h.poly.forEach((p0, i) => { const p1 = best.h.poly[(i + 1) % best.h.poly.length];
              [[p0, p1]].forEach(([a, b]) => { if ((a[1] - lim) * (b[1] - lim) <= 0 && a[1] !== b[1]) xs.push(a[0] + (b[0] - a[0]) * (lim - a[1]) / (b[1] - a[1])); }); });
            if (xs.length >= 2) { lo = (Math.min(...xs) - nx) * tank.w; hi = (Math.max(...xs) - nx) * tank.w; }
          }
          groundY.rest = { lo, hi };   // px from the plant's base to the left / right edge of the stone top
          return tank.y + (best.y + 0.015) * tank.h;
        }
        return floorY + sink;
      }   // growth scale at which a runner sends out a new plantlet
      function floatingCover(list = state.plantItems) {
        const { dims } = getTankSpace();
        const w = list.reduce((a, it) => {
          const def = plantDef(it.id);
          if (!def || def.zone !== 'fl') return a;
          return a + getItemCm(it.id, it.size).w * plantGrowScale(def, it.gr || 1).w;
        }, 0);
        return Math.min(1, w / Math.max(1, dims.w));
      }
      function plantGrowthPerDay(def, cover) {
        if (!def) return 0;
        const light = getLight();
        if (state.lightId === 'off' || !light || !light.watts) return 0;
        const need = { '저광': 1, '중광': 2, '고광': 3 }[def.lightNeed?.ko] || 2;
        let lv = lightLevelFor(light) * Math.max(0.2, (state.lightBrightness ?? 80) / 80);
        if (def.zone !== 'fl') lv *= 1 - Math.min(0.6, (cover ?? 0) * 0.55);        // a floating carpet shades the plants below
        const lightF = Math.max(0.15, Math.min(1.3, lv / need));
        const co2 = def.co2Need?.ko, hasCo2 = state.co2Mode !== 'none';
        const co2F = co2 === '필수' ? (hasCo2 ? 1.15 : 0.3) : (co2 === '권장' ? (hasCo2 ? 1.2 : 0.75) : (hasCo2 ? 1.08 : 1));
        const fertF = (state.liquidFert ? 1.15 : 1) * Math.sqrt(getSubstrate().plantBoost || 1);
        return GROW_BASE[growClass(def.id)] * lightF * co2F * fertF;
      }
      // how a growth scale changes the drawn size: carpets and floaters spread, stems get taller
      function plantGrowScale(def, g) {
        g = g || 1;
        if (def.zone === 'fg') return { w: Math.min(g, 2.2), h: Math.min(g, 1.25) };
        if (def.zone === 'fl') return { w: g, h: 1 + (g - 1) * 0.2 };
        if (def.zone === 'mg') return { w: 1 + (g - 1) * 0.6, h: 1 + (g - 1) * 0.6 };
        return { w: 1 + (g - 1) * 0.3, h: g };
      }
      // plants that need trimming: stems at the surface, overgrown carpets/rosettes, a floating layer that covers too much
      function plantsNeedingTrim(list = state.plantItems) {
        const { waterH } = getTankSpace();
        const cover = floatingCover(list);
        return list.filter(it => {
          const def = plantDef(it.id);
          if (!def) return false;
          const g = it.gr || 1;
          if (g < 1.12) return false;
          if (def.zone === 'fl') return cover > 0.6;
          const h = getItemCm(it.id, it.size).h * plantGrowScale(def, g).h;
          return h >= waterH * 0.92 || g >= GROW_MAX[growClass(it.id)] * 0.92;
        });
      }
      // a runner plant that has grown enough puts out a small new plant next to it (alternating sides, never on top of a sibling)
      function trySpawnRunner(list, it, def, mkUid) {
        const same = list.filter(x => x.id === it.id);
        if (same.length >= (def.zone === 'fl' ? 10 : 8) || list.length >= 70) return null;
        const dims = getTankDims();
        const stepX = Math.max(0.05, Math.min(0.2, getItemCm(it.id, it.size).w * 0.75 / dims.w));
        const free = (nx) => nx >= 0.06 && nx <= 0.94 && !same.some(x => Math.abs(x.nx - nx) < stepX * 0.55);
        it.rd = (it.rd || 0) + 1;
        const dir = it.rd % 2 ? 1 : -1;
        const nx = [it.nx + dir * stepX, it.nx - dir * stepX].find(free);
        if (nx === undefined) return null;
        const kid = { uid: mkUid(), id: it.id, size: 'S', nx: Math.round(nx * 1000) / 1000, ny: it.ny, gr: 1, kid: true };
        list.push(kid);
        it.gr = Math.max(1, (it.gr || 1) - 0.22);
        return kid;
      }
      function growList(list, hours, mkUid, onSpawn) {
        const photo = PHOTO_OFF - PHOTO_ON;
        const cover = floatingCover(list);
        list.slice().forEach(it => {
          const def = plantDef(it.id);
          const r = plantGrowthPerDay(def, def?.zone === 'fl' ? 0 : cover);
          if (!r) return;
          it.gr = Math.round(Math.min(GROW_MAX[growClass(it.id)], (it.gr || 1) + r * hours / photo) * 1000) / 1000;
          if (RUNNER_PLANTS.has(it.id) && it.gr >= RUN_AT) { const k = trySpawnRunner(list, it, def, mkUid); if (k && onSpawn) onSpawn(k, def); }
        });
      }
      function growPlants(hours) {
        growList(state.plantItems, hours, () => nextUid('pl'), (k, def) => {
          state.plantCounts[k.id] = (state.plantCounts[k.id] || 0) + 1;
          addEvent('runner', { id: k.id });
          addLog(L(`🌱 ${loc(def.name)}가 런너로 새 포기를 냈어요`, `🌱 ${loc(def.name)} sent out a runner with a new plantlet`, `🌱 ${loc(def.name)}がランナーで新しい株を出しました`));
        });
      }
      // the plant list as it would look `days` ahead (a copy; the real tank is not touched)
      function previewPlants(days) {
        const key = days + '|' + (state._pvVer || 0);
        if (state._pvCache && state._pvCache.key === key) return state._pvCache.list;
        const list = JSON.parse(JSON.stringify(state.plantItems));
        let n = 0;
        for (let d = 0; d < days; d++) growList(list, PHOTO_OFF - PHOTO_ON, () => `pv_${++n}`);
        state._pvCache = { key, list };
        return list;
      }
      function trimPlants(list) {
        state._pvVer = (state._pvVer || 0) + 1;
        const snap = list.map(it => [it, it.gr || 1]);
        list.forEach(it => { it.gr = 1; });
        return snap;
      }

      // =========================================================================
      // 🐟 LIVESTOCK GROWTH — new animals arrive young and grow to adult size
      // =========================================================================
      const isInvert = (sp) => ['shrimp', 'snail', 'crayfish'].includes(sp.shape);
      const fishMatureDays = (sp) => sp.cat === 'turtle' ? 730 : (isInvert(sp) ? 60 : (sp.sizeCm <= 4 ? 60 : (sp.sizeCm <= 8 ? 120 : (sp.sizeCm <= 15 ? 240 : 365))));
      const fishStartFrac = (sp) => sp.cat === 'turtle' ? 0.45 : (isInvert(sp) ? 0.5 : (sp.sizeCm > 10 ? 0.4 : 0.6));
      const FRY_DAYS = 24;   // newborns reach shop-juvenile size in about three and a half weeks
      function fishSizeFrac(sp, age) {
        if (age == null) return 1;
        if (age < 0) return fishStartFrac(sp) * (0.22 + 0.78 * Math.max(0, 1 + age / FRY_DAYS));
        const tt = Math.min(1, Math.max(0, age) / fishMatureDays(sp));
        const st = fishStartFrac(sp);
        return st + (1 - st) * Math.pow(tt, 0.7);
      }
      const fishAgeOf = (key, days = 0) => { const a = state.fishAge?.[key]; return a == null ? null : a + days; };
      // bio-load scales roughly with body area, so a half-grown fish counts about a quarter
      function stockingAt(days = 0, adult = false) {
        let load = 0;
        Object.entries(state.stockCounts).forEach(([sid, count]) => {
          const sp = SPECIES.find(x => x.id === sid);
          if (!sp || count <= 0) return;
          for (let i = 0; i < count; i++) {
            const f = adult ? 1 : fishSizeFrac(sp, fishAgeOf(`${sid}_${i}`, days));
            load += sp.bioLoad * Math.max(0.25, f * f);
          }
        });
        return Math.round((load / Math.max(8, state.computed.effectiveCapacity || 8)) * 100);
      }

      function getTankSpace() {
        const dims = getTankDims();
        const sub = getSubstrate();
        const subD = sub.id === 'bare' ? 0 : state.substrateDepthCm;
        return { dims, sub, subD, innerH: dims.h - subD, waterH: Math.round((dims.h * 0.92 * Math.max(0.4, Math.min(1, state.waterLevel ?? 1)) - subD) * 10) / 10 };
      }

      function getFootprintPct(extraArea = 0) {
        const { dims } = getTankSpace();
        let area = extraArea;
        state.hardscapeItems.forEach(it => { const cm = getItemCm(it.id, it.size); area += cm.w * cm.d; });
        return Math.round((area / (dims.w * dims.d)) * 100);
      }

      const FIT_LABEL = {
        ok: (kind) => (kind === 'plant' ? L('✅ 식재 가능', '✅ Plantable', '✅ 植栽可') : L('✅ 설치 가능', '✅ Fits', '✅ 設置可')),
        warn: () => L('⚠️ 확인', '⚠️ Check', '⚠️ 要確認'),
        bad: () => L('⛔ 불가', '⛔ No', '⛔ 不可')
      };

      const TURTLE_PLANT_TXT = {
        general: () => L('거북이항에는 수초를 잘 넣지 않아요: 뜯어 먹거나 뽑아 버리고, 다리·발톱에 걸릴 수 있어요', 'Turtle tanks usually go without plants: turtles eat or uproot them and can snag their legs and claws', 'カメ水槽には水草をあまり入れません：食べたり抜いたりし、脚や爪に絡むことがあります'),
        tough: () => L('거북이항이라면 이렇게 질긴 활착 수초를 돌·유목에 단단히 묶는 정도만 권해요 (뜯기거나 발톱에 걸릴 수 있음)', 'In a turtle tank only tough epiphytes like this, tied firmly to stone or wood, are worth trying (they may still be torn or snag claws)', 'カメ水槽ならこのような丈夫な活着水草を石や流木にしっかり固定する程度に（ちぎられたり爪に絡むことも）')
      };
      function checkItemFit(kind, id, size) {
        const { dims, sub, innerH, waterH } = getTankSpace();
        const cm = getItemCm(id, size);
        const reasons = [];
        const add = (level, text) => reasons.push({ level, text });
        const r1 = (v) => Math.round(v * 10) / 10;

        if (kind === 'hardscape') {
          if (cm.w > dims.w - 2) add('bad', L(`가로 ${cm.w}cm > 수조 가로 ${dims.w}cm`, `Width ${cm.w}cm > tank ${dims.w}cm`, `幅 ${cm.w}cm > 水槽 ${dims.w}cm`));
          else if (cm.w > dims.w * 0.6) add('warn', L(`수조 가로의 ${Math.round(cm.w / dims.w * 100)}% 차지`, `Takes ${Math.round(cm.w / dims.w * 100)}% of tank width`, `水槽幅の${Math.round(cm.w / dims.w * 100)}%を占有`));
          if (cm.d > dims.d - 3) add('bad', L(`폭 ${cm.d}cm > 수조 폭 ${dims.d}cm`, `Depth ${cm.d}cm > tank ${dims.d}cm`, `奥行 ${cm.d}cm > 水槽 ${dims.d}cm`));
          if (BASK_IDS.has(id)) {
            // basking pieces are meant to break the surface
            if (TOP_IDS.has(id)) add('info', L('수조 위 테두리에 걸어 물 위에 띄워요 · 물을 조금 낮게 채우세요', 'Hangs on the rim above the water · keep the water a bit lower', '水槽の縁に掛けて水上に設置・水位は少し低めに'));
            else if (FLOAT_IDS.has(id)) add('info', L('수면에 떠서 거북이 올라가 쉬는 자리가 돼요', 'Floats at the surface as a basking spot', '水面に浮かびカメの休憩場所になる'));
            else if (cm.h > innerH) add('warn', L(`높이 ${cm.h}cm로 수조 높이에 거의 닿아요 → 물을 조금 낮게 채우거나 작은 크기`, `${cm.h}cm tall — nearly the tank height; lower the water or pick a smaller size`, `高さ${cm.h}cm — 水位を下げるか小さいサイズに`));
            else if (cm.h >= waterH) add('info', L(`수면 위로 ${r1(cm.h - waterH)}cm 올라와 일광욕 자리가 돼요`, `${r1(cm.h - waterH)}cm above water — a basking ledge`, `水面上に${r1(cm.h - waterH)}cm出てバスキング場所に`));
            else add('warn', L(`수면까지 ${r1(waterH - cm.h)}cm 모자라요 → 더 큰 크기 또는 물 높이 낮추기`, `${r1(waterH - cm.h)}cm short of the surface → bigger size or lower water`, `水面まで${r1(waterH - cm.h)}cm足りない → 大きいサイズか水位を下げる`));
          } else if (cm.h > innerH) {
            add('bad', L(`높이 ${cm.h}cm → 수조 밖으로 ${r1(cm.h - innerH)}cm 튀어나옴 (덮개·조명 간섭)`, `Height ${cm.h}cm sticks ${r1(cm.h - innerH)}cm out of the tank`, `高さ ${cm.h}cm → 水槽から${r1(cm.h - innerH)}cmはみ出す`));
          } else if (cm.h > waterH) {
            add('warn', L(`수면 위로 ${r1(cm.h - waterH)}cm 노출 (수상 연출용)`, `${r1(cm.h - waterH)}cm above the waterline (emersed look)`, `水面上に${r1(cm.h - waterH)}cm出る（水上演出）`));
          } else if (cm.h > waterH * 0.85) {
            add('info', L('수면 가까이까지 올라옴', 'Reaches near the surface', '水面近くまで届く'));
          }
          const fp = getFootprintPct(cm.w * cm.d);
          if (fp > 75) add('warn', L(`추가 시 바닥 점유 ${fp}% → 헤엄칠 공간 부족`, `Floor ${fp}% covered after adding → little swim space`, `追加で床占有 ${fp}% → 遊泳スペース不足`));
        } else {
          const def = PLANTS.find(p => p.id === id);
          if (def?.zone === 'fl') {
            if (cm.h > waterH * 0.5) add('info', L(`뿌리가 ${cm.h}cm까지 내려옴`, `Roots hang down ${cm.h}cm`, `根が${cm.h}cmまで垂れる`));
          } else {
            if (ROOTED_PLANTS.includes(id) && sub.id === 'bare') add('bad', L('맨바닥에는 심을 수 없음 (바닥재 필요)', 'Needs substrate to root', '底床がないと植えられない'));
            if (cm.h > waterH) add('info', L(`최대 ${cm.h}cm까지 자람 (수심 ${waterH}cm) → 주기적 트리밍`, `Grows to ${cm.h}cm (water ${waterH}cm) → trim regularly`, `最大${cm.h}cm（水深${waterH}cm）→ 定期トリミング`));
            if (CARPET_PLANTS.includes(id) && sub.plantBoost < 1) add('warn', L('영양 바닥재(소일) 권장 · 지금은 뿌리 비료 필요', 'Nutrient soil recommended · use root tabs', '栄養系ソイル推奨・今は根肥料が必要'));
          }
          if (Object.entries(state.stockCounts).some(([sid, n]) => n > 0 && SPECIES.find(x => x.id === sid)?.cat === 'turtle')) {
            add('warn', ATTACHED_PLANTS.has(id) ? TURTLE_PLANT_TXT.tough() : TURTLE_PLANT_TXT.general());
          }
          if (def?.co2Need?.ko === '필수' && state.co2Mode === 'none') add('warn', L('CO₂ 공급 필수', 'CO₂ required', 'CO₂必須'));
          const light = getLight();
          if (def?.lightNeed?.ko === '고광' && (light.id === 'off' || light.watts < 20)) add('warn', L('고광량 조명 필요', 'Needs strong light', '強い照明が必要'));
        }
        const level = reasons.some(r => r.level === 'bad') ? 'bad' : (reasons.some(r => r.level === 'warn') ? 'warn' : 'ok');
        return { level, reasons, cm };
      }

      function renderFitDetailHTML(kind, id) {
        const cur = state.pickSize[id] || 'M';
        const fit = checkItemFit(kind, id, cur);
        const { dims, waterH } = getTankSpace();
        const chips = true ? `
          <div class="modal-section-title">${L('📏 크기 선택 (＋ 버튼에 적용)', '📏 Pick a size (used by ＋)', '📏 サイズ選択（＋に適用）')}</div>
          <div class="size-chips">
            ${SIZE_VARIANTS.map(v => {
              const f = checkItemFit(kind, id, v.id);
              return `<button type="button" class="size-chip ${cur === v.id ? 'active' : ''}" data-pick-size="${v.id}" data-pick-id="${id}" data-pick-kind="${kind}">
                <strong>${v.id}</strong><span>${f.cm.w}×${f.cm.h}cm</span><span class="compat-badge ${f.level}">${FIT_LABEL[f.level](kind)}</span>
              </button>`;
            }).join('')}
          </div>` : '';
        const head = kind === 'hardscape'
          ? `${fit.cm.w} × ${fit.cm.h} × ${fit.cm.d} cm`
          : L(`폭 ${fit.cm.w}cm · 최대 높이 ${fit.cm.h}cm`, `${fit.cm.w}cm wide · up to ${fit.cm.h}cm`, `幅 ${fit.cm.w}cm · 最大 ${fit.cm.h}cm`);
        return `
          <div class="compat-wrap">
            ${chips}
            <div class="compat-box ${fit.level}">
              <div class="compat-head">${FIT_LABEL[fit.level](kind)} · ${head}</div>
              <div class="compat-reason info">• ${L(`수조 ${dims.w}×${dims.d}×${dims.h}cm · 수심 약 ${waterH}cm`, `Tank ${dims.w}×${dims.d}×${dims.h}cm · water ≈${waterH}cm`, `水槽 ${dims.w}×${dims.d}×${dims.h}cm · 水深 約${waterH}cm`)}</div>
              ${fit.reasons.map(r => `<div class="compat-reason ${r.level}">• ${r.text}</div>`).join('')}
            </div>
          </div>`;
      }

      function renderLayoutSpaceHTML() {
        const { dims, waterH } = getTankSpace();
        const fp = getFootprintPct();
        const misfit = state.hardscapeItems.filter(it => {
          const cm = getItemCm(it.id, it.size);
          return cm.w > dims.w - 2 || cm.d > dims.d - 3 || cm.h > getTankSpace().innerH;
        }).length;
        return `<div class="shop-summary">📏 ${L('수조', 'Tank', '水槽')} ${dims.w}×${dims.d}×${dims.h}cm · ${L('수심', 'Water', '水深')} ~${waterH}cm · ${L('바닥 점유', 'Floor used', '床占有')} <span style="${fp > 75 ? 'color:var(--c-amber);font-weight:700;' : ''}">${fp}%</span>${misfit ? ` · <span style="color:var(--c-bad);font-weight:700;">⛔ ${L(`안 들어가는 구조물 ${misfit}개`, `${misfit} item(s) don't fit`, `入らない素材 ${misfit}個`)}</span>` : ''}</div>`;
      }

      // ---- Substrate pros/cons · compatibility · color preview ----
      const SUBSTRATE_INFO = {
        bare: {
          pros: [['청소·환수가 가장 쉬움', 'Easiest to clean', '掃除が最も簡単'], ['우파루파·치어 관리에 안전', 'Safe for axolotls & fry', 'ウーパー・稚魚に安全']],
          cons: [['수초를 심을 수 없음', 'No rooted plants', '水草を植えられない'], ['바닥 반사로 물고기가 불안해할 수 있음', 'Reflections can stress fish', '底の反射で魚が落ち着かないことも']]
        },
        black_sand: {
          pros: [['수질 영향 없음 (중성)', 'pH neutral', '水質に影響なし（中性）'], ['체색이 선명하게 보임', 'Makes fish colors pop', '魚の体色が映える']],
          cons: [['영양분이 없어 수초엔 비료 필요', 'No nutrients for plants', '栄養がなく肥料が必要'], ['배설물·먹이 찌꺼기가 잘 보임', 'Shows debris easily', '汚れが目立つ']]
        },
        river_sand: {
          pros: [['고운 입자로 저층어·우파루파에 안전', 'Soft for bottom dwellers & axolotls', '細粒で底物・ウーパーに優しい'], ['자연스러운 하천 분위기', 'Natural river look', '自然な川の雰囲気']],
          cons: [['오래되면 굳어 혐기층이 생김', 'Compacts → anaerobic pockets', '固まると嫌気層ができる'], ['사이펀 청소 때 같이 빨려 올라옴', 'Gets sucked up when siphoning', '掃除で一緒に吸い込みやすい']]
        },
        akadama: {
          pros: [['약산성 연수를 유지', 'Keeps water soft & acidic', '弱酸性軟水を維持'], ['새우·음성수초에 적합', 'Good for shrimp & low-tech plants', 'エビ・陰性水草向き']],
          cons: [['6~12개월 지나면 입자가 부서짐', 'Breaks down in 6–12 months', '半年〜1年で粒が崩れる'], ['처음엔 물이 탁해짐', 'Clouds water at first', '立ち上げ時に濁る']]
        },
        aqua_soil: {
          pros: [['영양이 풍부해 수초 성장 최고', 'Rich nutrients for lush plants', '栄養豊富で水草がよく育つ'], ['약산성 연수로 만들어 줌', 'Softens and acidifies water', '弱酸性軟水にする']],
          cons: [['초기 암모니아 방출 → 물잡이 필수', 'Leaches ammonia early → cycle first', '初期にアンモニア放出→立ち上げ必須'], ['수명 1~2년, 가격이 비쌈', '1–2 year lifespan, pricey', '寿命1〜2年・高価']]
        },
        adsorp_soil: {
          pros: [['노폐물 흡착으로 물이 맑음', 'Absorbs waste → very clear water', '汚れを吸着し透明度が高い'], ['비쉬림프 번식에 최적', 'Best for bee shrimp breeding', 'ビーシュリンプ繁殖に最適']],
          cons: [['영양이 적어 수초용으론 부족', 'Few nutrients for plants', '水草用には栄養不足'], ['흡착력이 다하면 교체 필요', 'Replace once exhausted', '吸着力が切れたら交換']]
        },
        gravel: {
          pros: [['물이 잘 통해 저면여과에 적합', 'Great flow for under-gravel filters', '通水性が良く底面ろ過向き'], ['반영구적·세척해서 재사용', 'Long-lasting & washable', '半永久的・洗って再利用']],
          cons: [['틈새에 먹이 찌꺼기가 쌓임', 'Food gets trapped in gaps', '隙間に餌が溜まる'], ['우파루파 삼킴·저층어 수염 손상 위험', 'Axolotl ingestion & barbel damage', '誤飲・ヒゲ損傷の恐れ']]
        },
        coral_sand: {
          pros: [['pH·경도를 올려 알칼리성 유지', 'Raises pH & hardness', 'pH・硬度を上げる'], ['달팽이 껍질·라이브베어러에 좋음', 'Good for snails & livebearers', '貝殻・卵胎生魚に良い']],
          cons: [['약산성 어종·비쉬림프에 부적합', 'Bad for soft-water species', '弱酸性種・ビーに不向き'], ['수초가 잘 자라지 않음', 'Poor for plant growth', '水草が育ちにくい']]
        }
      };
      const tri = (a) => L(a[0], a[1], a[2]);

      function predictWaterFor(sub) {
        const cur = getSubstrate();
        const c = state.computed;
        return {
          ph: Number(Math.max(5.2, Math.min(8.6, c.ph - cur.phDelta + sub.phDelta)).toFixed(2)),
          gh: Number(Math.max(1.0, Math.min(18.0, 5.0 + sub.ghDelta)).toFixed(1))
        };
      }

      function checkSubstrateCompat(sub) {
        const stock = getOtherStock(null);
        const water = predictWaterFor(sub);
        const reasons = [];
        const add = (level, text) => reasons.push({ level, text });
        const has = (fn) => stock.filter(o => fn(o.sp));

        const phOut = stock.filter(o => water.ph < o.sp.ph[0] || water.ph > o.sp.ph[1]);
        if (phOut.length) {
          const far = phOut.some(o => water.ph < o.sp.ph[0] - 0.6 || water.ph > o.sp.ph[1] + 0.6);
          add(far ? 'bad' : 'warn', L(`예상 pH ${water.ph} → ${joinNames(phOut)} 적정 범위 밖`, `Expected pH ${water.ph} is outside ${joinNames(phOut)}'s range`, `予想pH ${water.ph} → ${joinNames(phOut)}の適正範囲外`));
        }
        if (has(s => s.cat === 'axolotl').length) {
          if (sub.id === 'gravel') add('bad', L('우파루파가 자갈을 삼켜 장폐색 위험', 'Axolotls can swallow gravel (impaction)', 'ウーパーが砂利を誤飲する危険'));
          else if (sub.softSoil || sub.id === 'coral_sand') add('warn', L('우파루파 입자 삼킴 우려 → 맨바닥·고운 모래 권장', 'Axolotls may swallow grains → bare or fine sand', 'ウーパーの誤飲注意→ベア・細砂推奨'));
        }
        const bottom = has(isBottomDwellerSp);
        if (bottom.length && (sub.id === 'gravel' || sub.id === 'coral_sand')) {
          add('warn', L(`${joinNames(bottom)} 수염 손상 우려 (거친 입자)`, `Rough grains may hurt ${joinNames(bottom)}'s barbels`, `${joinNames(bottom)}のヒゲを傷める恐れ`));
        }
        const bee = has(isSoftWaterShrimp);
        if (bee.length && !sub.softSoil) {
          add(sub.id === 'coral_sand' ? 'bad' : 'warn', L(`${joinNames(bee)}는 약산성 소일 필요`, `${joinNames(bee)} need soft acidic soil`, `${joinNames(bee)}は弱酸性ソイルが必要`));
        }
        const diggers = has(s => s.shape === 'goldfish' || s.shape === 'carp');
        if (diggers.length && sub.softSoil) {
          add('warn', L(`${joinNames(diggers)}가 바닥을 파헤쳐 소일이 무너지고 물이 탁해짐`, `${joinNames(diggers)} dig and crumble soil, clouding water`, `${joinNames(diggers)}が底を掘りソイルが崩れて濁る`));
        }
        if (has(s => s.shape === 'snail').length && sub.phDelta <= -0.4) {
          add('info', L('약산성에서는 달팽이 껍질이 약해질 수 있음', 'Acidic water can weaken snail shells', '弱酸性では貝殻が弱くなることも'));
        }
        const rooted = [...new Set(state.plantItems.map(p => p.id).filter(id => ROOTED_PLANTS.includes(id)))];
        if (rooted.length && sub.id === 'bare') add('bad', L(`배치된 수초 ${rooted.length}종을 심을 수 없음`, `${rooted.length} placed plant type(s) can't root`, `配置済み水草${rooted.length}種が植えられない`));
        else if (rooted.length && sub.plantBoost < 1) add('info', L('영양이 적어 뿌리 비료(루트탭)가 필요', 'Low nutrients → add root tabs', '栄養が少なく根肥料が必要'));

        if (!reasons.length) add('ok', L('현재 생물·수초와 문제없음', 'No issues with current livestock & plants', '現在の生体・水草と問題なし'));
        const level = reasons.some(r => r.level === 'bad') ? 'bad' : (reasons.some(r => r.level === 'warn') ? 'warn' : 'ok');
        return { level, reasons, water };
      }

      function drawSubstrateSwatches() {
        document.querySelectorAll('canvas[data-swatch-id]').forEach(cvs => {
          const s = SUBSTRATES.find(x => x.id === cvs.dataset.swatchId);
          if (!s) return;
          const ctx = cvs.getContext('2d');
          const W = cvs.width, H = cvs.height;
          const g = ctx.createLinearGradient(0, 0, 0, H);
          g.addColorStop(0, '#0e4a6e');
          g.addColorStop(1, '#06223a');
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, W, H);
          const top = H * 0.48;
          if (s.id !== 'bare') {
            ctx.strokeStyle = 'rgba(74, 222, 128, 0.9)';
            ctx.lineWidth = 2.2;
            for (let k = 0; k < 7; k++) {
              const x = W * 0.58 + k * 10;
              ctx.beginPath();
              ctx.moveTo(x, top + 1);
              ctx.quadraticCurveTo(x + 3, top - 8, x + 1, top - 12 - (k % 2) * 5);
              ctx.stroke();
            }
          }
          ctx.fillStyle = s.color;
          ctx.fillRect(0, top, W, H - top);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
          ctx.fillRect(0, top, W, 1.5);
          if (s.id !== 'bare') {
            const r = s.id === 'gravel' ? 3.2 : (s.softSoil ? 2.2 : 1.2);
            ctx.fillStyle = s.grain;
            for (let i = 0; i < 90; i++) {
              const x = (i * 37) % W;
              const y = top + 3 + ((i * 13) % Math.max(4, H - top - 5));
              ctx.beginPath();
              ctx.arc(x, y, r + (i % 3) * 0.35, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        });
      }

      // typical bulk density (kg/L), retail pack sizes and usual depth range per substrate
      const SUB_CALC = {
        black_sand: { kgPerL: 1.5, unit: 'kg', packs: [10, 5, 2], depth: [2, 4], plantDepth: 5 },
        river_sand: { kgPerL: 1.5, unit: 'kg', packs: [10, 5, 2], depth: [2, 4], plantDepth: 5 },
        akadama: { kgPerL: 0.75, unit: 'L', packs: [14, 2], depth: [3, 6], plantDepth: 5 },
        aqua_soil: { kgPerL: 1.0, unit: 'L', packs: [9, 3], depth: [5, 8], plantDepth: 6 },
        adsorp_soil: { kgPerL: 1.0, unit: 'L', packs: [8, 3], depth: [3, 5], plantDepth: 5 },
        gravel: { kgPerL: 1.6, unit: 'kg', packs: [10, 5, 2], depth: [3, 5], plantDepth: 5 },
        coral_sand: { kgPerL: 1.3, unit: 'kg', packs: [10, 5, 2], depth: [2, 4], plantDepth: 4 }
      };
      // fewest bags with the least leftover: try counts of the biggest bag, fill the rest greedily
      function packPlan(need, packs) {
        let best = null;
        const walk = (k, rest, plan) => {
          if (k === packs.length - 1) {
            const n = Math.max(0, Math.ceil(rest / packs[k] - 1e-9));
            const full = plan.concat([[packs[k], n]]);
            const total = full.reduce((a, [sz, c]) => a + sz * c, 0), bags = full.reduce((a, [, c]) => a + c, 0);
            const score = (total - need) * 3 + bags;      // little leftover first, then fewer bags
            if (!best || score < best.score) best = { plan: full.filter(([, c]) => c > 0), total, score };
            return;
          }
          const max = Math.ceil(Math.max(0, rest) / packs[k]);
          for (let n = 0; n <= max; n++) walk(k + 1, rest - n * packs[k], plan.concat([[packs[k], n]]));
        };
        walk(0, need, []);
        return best;
      }
      function substrateCalc() {
        const sub = getSubstrate();
        const cfg = SUB_CALC[sub.id];
        if (!cfg) return null;
        const dims = getTankDims();
        const avg = state.substrateDepthCm, slope = Math.min(state.substrateSlopeCm || 0, avg * 2 - 1);
        const front = Math.max(0.5, avg - slope / 2), back = avg + slope / 2;
        const areaCm2 = dims.w * dims.d;
        const volL = areaCm2 * avg / 1000;
        const needL = volL * 1.1;                     // +10% for settling and rinsing loss
        const kg = needL * cfg.kgPerL;
        const need = cfg.unit === 'L' ? needL : kg;
        return { sub, cfg, dims, avg, front, back, slope, volL, needL, kg, need, plan: packPlan(need, cfg.packs) };
      }

      const SUB_USE = {
        bare: () => L('용도: 청소 쉬움 · 치어·우파루파', 'For: easy cleaning · fry, axolotls', '用途：掃除が楽・稚魚・ウーパー'),
        black_sand: () => L('용도: 무난 · 열대어 전반', 'For: all-round · most tropicals', '用途：万能・熱帯魚全般'),
        river_sand: () => L('용도: 코리도라스·미꾸리·우파루파', 'For: corydoras, loaches, axolotls', '用途：コリドラス・ドジョウ・ウーパー'),
        akadama: () => L('용도: 새우·음성수초', 'For: shrimp, low-light plants', '用途：エビ・陰性水草'),
        aqua_soil: () => L('용도: 수초 위주 레이아웃', 'For: planted layouts', '用途：水草中心のレイアウト'),
        adsorp_soil: () => L('용도: CRS·비쉬림프', 'For: crystal / bee shrimp', '用途：ビーシュリンプ'),
        gravel: () => L('용도: 금붕어·계류어', 'For: goldfish, stream fish', '用途：金魚・渓流魚'),
        coral_sand: () => L('용도: 아프리카 시클리드(경수)', 'For: African cichlids (hard water)', '用途：アフリカンシクリッド（硬水）')
      };
      function renderSubstrateHTML() {
        const cur = getSubstrate();
        const { dims } = getTankSpace();
        const prev = state.prevSubstrateId && state.prevSubstrateId !== cur.id ? SUBSTRATES.find(s => s.id === state.prevSubstrateId) : null;
        const info = SUBSTRATE_INFO[cur.id] || { pros: [], cons: [] };
        const compat = checkSubstrateCompat(cur);
        const nothingYet = !Object.values(state.stockCounts || {}).some(n => n > 0) && !(state.plantItems || []).length;
        const volL = Math.round(dims.w * dims.d * state.substrateDepthCm / 100) / 10;
        return `
          <div class="section-block">
            <div class="section-label"><span>${L('바닥재 8종 · 누르면 위 수조에 바로 미리보기', '8 substrates · tap to preview in the tank', '底床8種・タップで水槽にプレビュー')}</span></div>
            <div class="grid-2">
              ${SUBSTRATES.map(s => {
                const cc = checkSubstrateCompat(s);
                if (nothingYet) return `
                  <button type="button" class="choice-card ${cur.id === s.id ? 'active' : ''}" data-substrate="${s.id}">
                    <canvas class="sub-swatch" width="240" height="44" data-swatch-id="${s.id}"></canvas>
                    <span class="choice-title">${loc(s.name)}</span>
                    <span class="choice-meta" style="color:var(--c-info)">${SUB_USE[s.id] ? SUB_USE[s.id]() : ''}</span>
                    <span class="choice-meta">pH ${s.phDelta >= 0 ? '+' : ''}${s.phDelta}</span>
                  </button>`;
                return `
                  <button type="button" class="choice-card ${cur.id === s.id ? 'active' : ''}" data-substrate="${s.id}">
                    <canvas class="sub-swatch" width="240" height="44" data-swatch-id="${s.id}"></canvas>
                    <span class="choice-title">${loc(s.name)}</span>
                    <span class="choice-meta"><span class="compat-badge ${cc.level}">${COMPAT_LABEL[cc.level]()}</span>pH ${s.phDelta >= 0 ? '+' : ''}${s.phDelta}</span>
                  </button>`;
              }).join('')}
            </div>
            ${prev ? `<button type="button" class="btn btn-sm" data-substrate="${prev.id}">↩ ${L('직전 바닥재와 비교', 'Compare with previous', '直前の底床と比較')}: ${loc(prev.name)}</button>` : ''}
          </div>
          <div class="section-block">
            <div class="compat-head">${loc(cur.name)} <span class="choice-meta">· ${loc(cur.desc)}</span></div>
            <div class="pc-grid">
              <div class="pc-col pros"><div class="pc-title">👍 ${L('장점', 'Pros', '長所')}</div>${info.pros.map(p => `<div>• ${tri(p)}</div>`).join('')}</div>
              <div class="pc-col cons"><div class="pc-title">👎 ${L('단점', 'Cons', '短所')}</div>${info.cons.map(p => `<div>• ${tri(p)}</div>`).join('')}</div>
            </div>
            ${nothingYet ? `<div class="compat-box info"><div class="compat-reason info">• ${L('아직 생물·수초가 없어 궁합 대신 용도를 보여 드려요. 수초를 심을 계획이면 영양소일, 바닥을 뒤지는 물고기(코리도라스·미꾸리)는 고운 모래가 좋아요. 생물·수초를 넣으면 여기서 궁합을 확인할 수 있어요.', 'No livestock or plants yet, so each substrate shows what it is for. Planning rooted plants? Nutrient soil. Bottom-sifting fish (corydoras, loaches)? Fine sand. Once you add livestock or plants, the match shows here.', 'まだ生体・水草がないので、相性の代わりに用途を表示しています。水草を植えるなら栄養系ソイル、底をあさる魚（コリドラス・ドジョウ）なら細かい砂がおすすめ。生体・水草を入れるとここで相性を確認できます。')}</div></div>` : `<div class="compat-box ${compat.level}">
              <div class="compat-head">${COMPAT_LABEL[compat.level]()} · ${L('현재 생물·수초와의 궁합', 'Match with current livestock & plants', '現在の生体・水草との相性')}</div>
              ${compat.reasons.map(r => `<div class="compat-reason ${r.level}">• ${r.text}</div>`).join('')}
            </div>`}
            <div class="shop-summary">💧 ${L('예상 수질', 'Expected water', '予想水質')}: pH ${compat.water.ph} · GH ${compat.water.gh}</div>
            ${cur.id !== 'bare' ? `
              <div>
                <div class="section-label" style="font-size:11.5px;">
                  <span>${L('바닥재 포설 두께', 'Substrate Depth', '底床の厚さ')}</span>
                  <span>${state.substrateDepthCm} cm</span>
                </div>
                <input id="rngSubDepth" type="range" min="1" max="10" step="1" value="${state.substrateDepthCm}">
                <div class="section-label" style="font-size:11.5px; margin-top:6px;">
                  <span>${L('앞뒤 경사 (뒤쪽을 더 높게)', 'Front-to-back slope (back higher)', '前後の傾斜（奥を高く）')}</span>
                  <span>${state.substrateSlopeCm || 0} cm</span>
                </div>
                <input id="rngSubSlope" type="range" min="0" max="8" step="1" value="${state.substrateSlopeCm || 0}">
              </div>
              ${renderSubstrateCalcHTML()}
            ` : ''}
          </div>`;
      }

      function renderSubstrateCalcHTML() {
        const c = substrateCalc();
        if (!c) return '';
        const u = c.cfg.unit;
        const fmt = (v) => (Math.round(v * 10) / 10).toLocaleString();
        const planTxt = c.plan ? c.plan.plan.map(([sz, n]) => `${sz}${u} × ${n}`).join(' + ') + ` = ${fmt(c.plan.total)}${u}` : '-';
        const [dmin, dmax] = c.cfg.depth;
        const plantsRooted = state.plantItems.some(it => ['fg', 'mg', 'bg'].includes(PLANTS.find(p => p.id === it.id)?.zone) && !ATTACHED_PLANTS.has(it.id));
        const notes = [];
        if (c.front < 2 && plantsRooted) notes.push(['warn', L(`앞쪽 ${fmt(c.front)}cm는 뿌리 수초를 심기엔 얕아요 (전경초는 3cm 이상 권장)`, `Front depth ${fmt(c.front)} cm is shallow for rooted plants (3 cm+ for carpets)`, `前側${fmt(c.front)}cmは根を張る水草には浅め（前景草は3cm以上推奨）`)]);
        if (c.avg < dmin) notes.push(['warn', L(`${loc(c.sub.name).split(' (')[0]}는 보통 ${dmin}~${dmax}cm로 깔아요 — 조금 얕아요`, `${loc(c.sub.name)} is usually ${dmin}–${dmax} cm deep — a bit shallow`, `${loc(c.sub.name)}は通常${dmin}〜${dmax}cm — やや浅め`)]);
        else if (c.avg > dmax) notes.push(['warn', L(`${dmax}cm보다 두꺼우면 바닥 깊은 곳에 물이 잘 돌지 않아 가스(혐기층)가 생길 수 있어요`, `Deeper than ${dmax} cm can create stagnant, anaerobic pockets`, `${dmax}cmより厚いと底の深部に嫌気層ができやすくなります`)]);
        else notes.push(['ok', L(`${loc(c.sub.name).split(' (')[0]} 권장 두께 ${dmin}~${dmax}cm 안에 있어요`, `Within the usual ${dmin}–${dmax} cm`, `推奨の厚さ${dmin}〜${dmax}cmの範囲内です`)]);
        if (plantsRooted && c.back < c.cfg.plantDepth) notes.push(['info', L(`후경 수초를 심는 뒤쪽은 ${c.cfg.plantDepth}cm 이상이면 뿌리 내리기 좋아요 (경사를 주면 앞은 얕게 유지할 수 있어요)`, `For background plants aim for ${c.cfg.plantDepth} cm+ at the back (a slope keeps the front shallow)`, `後景草を植える奥側は${c.cfg.plantDepth}cm以上が理想（傾斜で前側は浅く保てます）`)]);
        return `<div class="sub-calc">
          <div class="sub-calc-head">🧮 ${L('바닥재 필요량 계산', 'Substrate calculator', '底床の必要量計算')}</div>
          <div class="sub-calc-grid">
            <div><span>${L('바닥 면적', 'Floor area', '底面積')}</span><b>${c.dims.w} × ${c.dims.d} cm</b></div>
            <div><span>${L('두께 (앞 / 평균 / 뒤)', 'Depth (front / avg / back)', '厚さ（前/平均/奥）')}</span><b>${fmt(c.front)} / ${fmt(c.avg)} / ${fmt(c.back)} cm</b></div>
            <div><span>${L('부피', 'Volume', '体積')}</span><b>${fmt(c.volL)} L</b></div>
            <div><span>${L('여유 10% 포함', 'With 10% extra', '余裕10%込み')}</span><b>${fmt(c.needL)} L · ${L('약', '≈', '約')} ${fmt(c.kg)} kg</b></div>
          </div>
          <div class="sub-calc-buy">🛒 ${L('구매 추천', 'Suggested bags', '購入の目安')}: <b>${planTxt}</b></div>
          ${notes.map(([lv, tx]) => `<div class="compat-reason ${lv}">• ${tx}</div>`).join('')}
          <div class="sub-calc-note">${L('※ 외부 치수 기준이라 유리 두께만큼 조금 넉넉하게 계산돼요. 무게는 제품마다 다를 수 있는 일반적인 비중으로 추정했습니다.', '※ Based on outer dimensions, so it errs slightly high. Weight uses a typical density and varies by product.', '※ 外寸基準のためガラス厚分やや多めに計算されます。重さは一般的な比重による目安で、製品により異なります。')}</div>
        </div>`;
      }


      // =========================================================================
      // 7. SIMULATION TIME STEP, ALGAE & FEEDING
      // =========================================================================
      // lights follow a normal 8h photoperiod for growth maths (09:00–17:00) unless night mode / light off
      // light timer: 8 hours a day from state.photoStart (chosen in the ⏱️ Time panel)
      const PHOTO_LEN = 8;
      let PHOTO_ON = 10, PHOTO_OFF = 18;
      // tank time counts from set-up (Day 1 00:00); the light timer runs on the wall clock of that moment
      const tankHours = () => (state.simDay - 1) * 24 + state.simHour;
      const lightHourAt = (e) => (((state.setupClockH || 0) + e) % 24 + 24) % 24;
      // the tank's clock in the visitor's own local time (their device's time zone): Day 1 is the set-up date,
      // a new day starts at local midnight, and the time of day is the real local time while real time runs
      const tankClock = (extraH = 0) => { const abs = (state.setupClockH || 0) + tankHours() + extraH; const h = ((abs % 24) + 24) % 24; return { day: Math.floor(abs / 24) + 1, h, hh: Math.floor(h), mm: Math.floor((h - Math.floor(h)) * 60) }; };
      const localTZ = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (_) { return ''; } };
      const syncPhoto = () => { PHOTO_ON = [8, 10, 12, 14].includes(state.photoStart) ? state.photoStart : 10; PHOTO_OFF = PHOTO_ON + PHOTO_LEN; };
      // ⏱️ real time: the tank clock follows the wall clock while the page is open and catches up after a visit
      const clockHour = () => { const d = new Date(); return d.getHours() + d.getMinutes() / 60; };
      function runHours(hours) {
        let left = hours;
        while (left > 1e-6) { const st = Math.min(1, left); simStepHours(st); left -= st; }
        calculateEcosystem();
      }
      function realTimeTick() {
        const now = Date.now();
        if (!state.realTime || state.autoSim || isTankEmpty() || !state.lastRealTs) { state.lastRealTs = now; return; }
        const dh = (now - state.lastRealTs) / 3.6e6;
        if (dh < 1 / 60) return;
        state.lastRealTs = now;
        runHours(Math.min(dh, 24 * 14));
        updateAllDisplays();
        flushBirths(); flushHealth();
      }
      // ---- growth record: what happened in this tank, day by day (stored language-free, rendered in the report)
      function addEvent(type, o = {}) {
        if (!Array.isArray(state.events)) state.events = [];
        const n = o.n ?? 1;
        const tc = tankClock();
        const same = state.events.slice(0, 8).find(e => e.d === tc.day && e.type === type && e.id === o.id && e.t === o.t);
        if (same && type !== 'setup') { same.n = (same.n || 1) + n; return; }
        if (same) return;
        state.events.unshift({ d: tc.day, h: tc.hh, type, id: o.id, t: o.t, n });
        if (state.events.length > 300) state.events.length = 300;
      }
      // livestock added or taken out by hand: compare with the last count (births and deaths update the snapshot themselves)
      function trackStockEvents() {
        const prev = state._evCounts;
        const cur = Object.fromEntries(Object.entries(state.stockCounts).filter(([, n]) => n > 0));
        if (prev) {
          new Set([...Object.keys(prev), ...Object.keys(cur)]).forEach(id => {
            const d = (cur[id] || 0) - (prev[id] || 0);
            if (d > 0) addEvent('add', { id, n: d }); else if (d < 0) addEvent('remove', { id, n: -d });
          });
        }
        state._evCounts = cur;
      }
      const evSnap = () => { state._evCounts = Object.fromEntries(Object.entries(state.stockCounts).filter(([, n]) => n > 0)); };
      function eventText(e) {
        const sn = (id) => { const x = SPECIES.find(s => s.id === id); return x ? loc(x.name).split(' (')[0].split('（')[0] : id; };
        const pn = (id) => { const x = PLANTS.find(s => s.id === id); return x ? loc(x.name).split(' (')[0].split('（')[0] : id; };
        const n = e.n || 1;
        switch (e.type) {
          case 'setup': return L('🏁 어항 세팅', '🏁 Tank set up', '🏁 水槽をセット');
          case 'add': return L(`➕ ${sn(e.id)} ${n}마리 들임`, `➕ Added ${n} ${sn(e.id)}`, `➕ ${sn(e.id)} ${n}匹を導入`);
          case 'remove': return L(`➖ ${sn(e.id)} ${n}마리 뺌`, `➖ Took out ${n} ${sn(e.id)}`, `➖ ${sn(e.id)} ${n}匹を外す`);
          case 'birth': return L(`🐣 ${sn(e.id)} 새끼 ${n}마리 태어남`, `🐣 ${n} baby ${sn(e.id)} born`, `🐣 ${sn(e.id)}の稚魚 ${n}匹誕生`);
          case 'death': return L(`🪦 ${sn(e.id)} ${n}마리 죽음${e.t ? ` (${sickName(e.t)})` : ''}`, `🪦 ${n} ${sn(e.id)} died${e.t ? ` (${sickName(e.t)})` : ''}`, `🪦 ${sn(e.id)} ${n}匹死亡${e.t ? `（${sickName(e.t)}）` : ''}`);
          case 'sick': return L(`🤒 ${sn(e.id)} ${n}마리 ${sickName(e.t)}`, `🤒 ${n} ${sn(e.id)}: ${sickName(e.t)}`, `🤒 ${sn(e.id)} ${n}匹 ${sickName(e.t)}`);
          case 'cured': return L(`💚 ${sn(e.id)} ${n}마리 회복`, `💚 ${n} ${sn(e.id)} recovered`, `💚 ${sn(e.id)} ${n}匹回復`);
          case 'mature': return L(`🐟 ${sn(e.id)} ${n}마리 다 자람`, `🐟 ${n} ${sn(e.id)} fully grown`, `🐟 ${sn(e.id)} ${n}匹が成長しきった`);
          case 'runner': return L(`🌱 ${pn(e.id)} 런너로 새 포기 ${n}개`, `🌱 ${pn(e.id)}: ${n} new runner plantlet${n > 1 ? 's' : ''}`, `🌱 ${pn(e.id)} ランナーで新株 ${n}`);
          case 'treat': return L('💊 치료 시작(7일)', '💊 Treatment started (7 days)', '💊 治療開始（7日間）');
          default: return e.type;
        }
      }
      function renderEvents() {
        const box = document.getElementById('eventBox'); if (!box) return;
        const E = state.events || [];
        const show = E.slice(0, state._evShow || 30);
        const sig = JSON.stringify([state.lang, E.length, E[0], show.length]);
        if (box._sig === sig) return; box._sig = sig;
        let lastD = null;
        const tot = (t) => E.filter(e => e.type === t).reduce((a, e) => a + (e.n || 1), 0);
        const totals = [['birth', '🐣', L('탄생', 'born', '誕生')], ['death', '🪦', L('죽음', 'died', '死亡')], ['sick', '🤒', L('발병', 'fell sick', '発病')], ['cured', '💚', L('회복', 'recovered', '回復')]].map(([t, ic, nm]) => `<span class="ev-tot">${ic} ${nm} <b>${tot(t)}</b></span>`).join('');
        box.innerHTML = `<div class="ev-head">📖 ${L('성장 기록', 'Growth record', '成長記録')} <small>${L('들임·탄생·성장·질병·회복·죽음', 'added · born · grown · sick · recovered · died', '導入・誕生・成長・病気・回復・死亡')}</small></div>`
          + (E.length ? `<div class="ev-tots">${totals}</div>` : '')
          + (E.length ? show.map(e => { const head = e.d !== lastD ? `<div class="ev-day">Day ${e.d}</div>` : ''; lastD = e.d; return `${head}<div class="ev-item ev-${e.type}">${eventText(e)}</div>`; }).join('')
            + (E.length > show.length ? `<button type="button" class="sel-btn ev-more" data-ev-more="1">${L(`이전 기록 더 보기 (${E.length - show.length})`, `Show older (${E.length - show.length})`, `以前の記録 (${E.length - show.length})`)}</button>` : '')
          : `<div class="ev-empty">${L('아직 기록이 없어요. 생물을 들이고 시간이 흐르면 여기에 쌓여요.', 'Nothing yet — it fills up as you add livestock and time passes.', 'まだ記録がありません。生体を入れて時間が経つとここに記録されます。')}</div>`);
      }

      // the moment a tank gets its first plant / decor / animal is its set-up time: Day 1 00:00
      function markSetup() {
        state.simDay = 1; state.simHour = 0;
        addEvent('setup');
        state.setupClockH = clockHour();
        state.lastRealTs = Date.now();
      }
      // after fast-forwarding, keep the light timer on the wall clock while real time is on
      function reanchorClock() { if (state.realTime) state.setupClockH = ((clockHour() - tankHours()) % 24 + 24) % 24; state.lastRealTs = Date.now(); }
      function catchUpRealTime() {
        if (!state.realTime || isTankEmpty() || !state.lastRealTs) return;
        const dh = (Date.now() - state.lastRealTs) / 3.6e6;
        if (dh < 0.5) return;
        const cap = 24 * 14, used = Math.min(dh, cap);
        const before = { no3: state.nitrate, algae: state.algaeLevel };
        runHours(used);
        state.lastRealTs = Date.now();
        state._pvVer = (state._pvVer || 0) + 1;
        const d = Math.floor(used / 24), h = Math.round(used % 24);
        const span = d ? L(`${d}일 ${h}시간`, `${d} d ${h} h`, `${d}日${h}時間`) : L(`${h}시간`, `${h} h`, `${h}時間`);
        const parts = [L(`🕒 자리를 비운 ${span} 동안 어항 시간이 흘렀어요`, `🕒 ${span} passed in your tank while you were away`, `🕒 留守の間に水槽で${span}が経ちました`)];
        if (dh > cap) parts.push(L('(최대 14일까지만 반영)', '(capped at 14 days)', '（最大14日まで反映）'));
        parts.push(`NO₃ ${Math.round(before.no3)}→${Math.round(state.nitrate)}ppm · ${L('이끼', 'algae', 'コケ')} ${Math.round(before.algae)}→${Math.round(state.algaeLevel)}%`);
        if (state.nitrate >= 40) parts.push(L('💧 환수가 필요해 보여요', '💧 Time for a water change', '💧 換水が必要そうです'));
        { const bt = flushBirths(true); if (bt) parts.push(bt); const ht = flushHealth(true); if (ht) parts.push(ht); }
        setTimeout(() => showToast(parts.join('\n'), state.nitrate >= 40 ? 'warn' : 'ok'), 600);
      }

      function advanceSimulationHours(hours) {
        let left = Math.max(0.25, hours);
        while (left > 1e-6) {               // integrate hour by hour so +24h sees day and night
          const s = Math.min(1, left);
          simStepHours(s);
          left -= s;
        }
        if (state.realTime) reanchorClock();
        state._pvVer = (state._pvVer || 0) + 1;
        calculateEcosystem();
        updateAllDisplays();
        flushBirths(); flushHealth();
      }

      function simStepHours(step) {
        const midHour = lightHourAt(tankHours() + step / 2);
        const lit = !state.nightMode && getLight().id !== 'off' && (state.lightForceOn || (midHour >= PHOTO_ON && midHour < PHOTO_OFF));   // the light timer, not what is on screen right now
        const totalHours = state.simHour + step;
        const extraDays = Math.floor(totalHours / 24);
        state.simDay += extraDays;
        state.simHour = totalHours % 24;
        for (let d = 0; d < extraDays; d++) { breedDay(); diseaseDay(); }

        const cycleGain = step * (0.35 + Math.min(1.2, state.computed.bioCapacity * 0.015));
        state.cycleMaturity = Math.min(100, Number((state.cycleMaturity + cycleGain).toFixed(1)));

        const leftoverCount = state.pellets.length;
        const bioLoadVal = Number(state.computed.totalBioLoad) || 0;
        // waste on the substrate (mulm): each species by how messy it is, rotting back into ammonia;
        // shrimp & snails pick through it, bottom sifters stir it up into the filter
        const wk = wasteKinetics(step, leftoverCount);
        const wasteProduced = (bioLoadVal * 0.014 + leftoverCount * 0.03 + wk.rot * 0.6) * step;

        const matFactor = 0.25 + 0.75 * (state.cycleMaturity / 100);
        const flowFactor = Math.min(1.25, Math.max(0.05, state.computed.turnover / 6.0));
        const bioRate = Math.min(0.92, (state.computed.bioCapacity / Math.max(12, state.computed.netL)) * matFactor * flowFactor * 0.42);

        const ammoniaIn = wasteProduced / Math.max(10, state.computed.netL * 0.22);
        const totalAmmoniaPool = state.ammonia + ammoniaIn;
        const ammoniaConverted = totalAmmoniaPool * Math.min(0.95, bioRate * Math.min(4, step));
        state.ammonia = Number(Math.max(0, Math.min(8.0, totalAmmoniaPool - ammoniaConverted)).toFixed(3));

        const totalNitritePool = state.nitrite + ammoniaConverted * 0.9;
        const nitriteConverted = totalNitritePool * Math.min(0.95, bioRate * 0.92 * Math.min(4, step));
        state.nitrite = Number(Math.max(0, Math.min(8.0, totalNitritePool - nitriteConverted)).toFixed(3));

        const plantCount = Object.values(state.plantCounts).reduce((a, b) => a + b, 0) ? state.plantItems.reduce((a, it) => a + (it.gr || 1), 0) : 0;   // grown plants take up more nutrients
        if (lit) growPlants(step);
        // filter media clogs with waste and leftover food: ~6 weeks to badly clogged in a normally stocked tank
        if (state.selectedFilterIds.length) state.filterClog = Math.min(1, (state.filterClog || 0) + step / 24 * (1 / 42) * (0.5 + Math.min(1.5, (state.computed.stockingPct || 0) / 100) + leftoverCount * 0.05) + wk.toFilter * 0.0004);
        if (state.fishAge) Object.keys(state.fishAge).forEach(k => {
          const a0 = state.fishAge[k]; if (!(a0 < 99999)) return;
          const a1 = state.fishAge[k] = Math.round((a0 + step / 24) * 100) / 100;
          if (a0 > 1) {   // reaching full size goes into the growth record
            const sid = k.slice(0, k.lastIndexOf('_')); const sp = SPECIES.find(x => x.id === sid);
            if (sp) { const m = fishMatureDays(sp); if (a0 < m && a1 >= m) addEvent('mature', { id: sid }); }
          }
        });
        const sub = getSubstrate();
        const fertMult = state.liquidFert ? 1.35 : 1.0;
        const co2Mult = state.co2Mode === 'pressurized' ? 1.4 : (state.co2Mode === 'diy' ? 1.2 : 1.0);
        const lightMult = lit ? (state.lightBrightness / 80) : 0.15;
        const plantUptake = plantCount * 0.15 * sub.plantBoost * fertMult * co2Mult * lightMult * step;

        state.nitrate = Number(Math.max(0, Math.min(120, state.nitrate + nitriteConverted * 1.15 - plantUptake)).toFixed(1));

        // algae: light × nutrients (nitrate, fertiliser, fish waste, leftover food), held back by healthy plants,
        // grazed by the clean-up crew in proportion to how much algae there is and how crowded the tank is
        const netL = Math.max(10, state.computed.netL);
        const lightAlgae = lit ? state.lightBrightness / 70 : 0.04;
        const nutrient = 0.35 + state.nitrate / 15 + (state.liquidFert ? 0.5 : 0) + (bioLoadVal / netL) * 3 + leftoverCount * 0.15;
        const unbalanced = state.co2Mode === 'none' && state.lightBrightness > 75 ? 1.25 : 1;   // strong light without CO₂
        const plantComp = lit ? Math.min(0.55, plantCount * 0.025 * co2Mult * sub.plantBoost) : 0;
        const algaeGrowth = lightAlgae * nutrient * 0.9 * (1 - plantComp) * unbalanced * step;

        let grazers = 0;
        Object.entries(state.stockCounts).forEach(([id, cnt]) => {
          if (cnt <= 0) return;
          if (id === 'tr_otocinclus' || id === 'tr_ancistrus' || id === 'sh_amano' || id === 'tr_sae') grazers += cnt * 1.0;
          else if (id === 'sh_nerite' || id === 'sh_horn_snail' || id === 'sh_apple_snail' || id === 'sh_kr_snail') grazers += cnt * 0.8;
          else if (id.startsWith('sh_')) grazers += cnt * 0.3;
        });
        const A = state.algaeLevel;
        const grazing = (grazers / Math.max(1, netL / 30)) * 0.9 * (A / (A + 12)) * step;
        state.algaeLevel = Number(Math.max(0, Math.min(100, A + algaeGrowth - grazing)).toFixed(1));

        if (leftoverCount > 0 && step >= 1) {
          state.pellets = state.pellets.filter((_, idx) => idx >= Math.min(leftoverCount, Math.floor(step * 2)));
        }
      }

      // how messy each kind of animal is, per unit of bioload (goldfish & turtles are famously dirty)
      const WASTE_MULT = { turtle: 2.0, goldfish: 1.6, pleco: 1.4, axolotl: 1.3, catfish: 1.2, cichlid: 1.15, snakehead: 1.2, snail: 1.2, crayfish: 1.0, shrimp: 0.6 };
      const wasteMult = sp => WASTE_MULT[sp.shape] ?? (sp.cat === 'turtle' ? 2.0 : 1.0);
      function wasteKinetics(step, leftoverCount) {
        const netL = Math.max(10, state.computed.netL || 10);
        let load = 0, pickers = 0, stirrers = 0;
        Object.entries(state.stockCounts).forEach(([sid, cnt]) => {
          if (!(cnt > 0)) return;
          const sp = SPECIES.find(s => s.id === sid); if (!sp) return;
          for (let i = 0; i < cnt; i++) { const f = fishSizeFrac(sp, state.fishAge?.[`${sid}_${i}`]); load += sp.bioLoad * Math.max(0.03, f * f) * wasteMult(sp); }
          if (sp.shape === 'shrimp' || sp.shape === 'snail') pickers += cnt;
          const h = HABIT_BY_SHAPE[sp.shape];
          if (h === 'cory' || h === 'loach' || h === 'sifter' || h === 'burrower') stirrers += cnt;
        });
        const D = state.detritus || 0;
        const produced = (load / Math.max(1, state.computed.effectiveCapacity || netL / 3)) * 0.24 * step + leftoverCount * 0.02 * step;   // a tank stocked to ~70% settles near 30% mulm if never siphoned
        const rot = D * 0.004;                                                   // per hour, back into the ammonia pool
        const picked = (pickers / Math.max(1, netL / 30)) * 0.05 * (D / (D + 10)) * step;
        const flowF = Math.min(1.5, (state.computed.turnover || 0) / 6) * (1 + Math.min(1, stirrers * 0.15)) * (1 + (state._wave ? 0.8 * Math.min(1, state._wave.S || 0.5) : 0));
        const toFilter = D * 0.0015 * flowF * step;   // a stirred-up, well-circulated bottom loses mulm to the filter
        state.detritus = Number(Math.max(0, Math.min(100, D + produced - rot * step - picked - toFilter)).toFixed(2));
        return { rot, toFilter };
      }

      function doWaterChange50() {
        state.detritus = Number(((state.detritus || 0) * 0.4).toFixed(2));   // siphon the substrate while draining
        state.ammonia = Number((state.ammonia * 0.5).toFixed(3));
        state.nitrite = Number((state.nitrite * 0.5).toFixed(3));
        state.nitrate = Number((state.nitrate * 0.5).toFixed(1));
        state.algaeLevel = Number(Math.max(0, state.algaeLevel - 10).toFixed(1));
        state.pellets = []; state._poops = [];
        calculateEcosystem();
        updateAllDisplays();
        addLog(t('toastWaterChange'), 'toastWaterChange');
        showToast(t('toastWaterChange'));
      }

      function scrapeAlgae() {
        state.algaeLevel = 0;
        calculateEcosystem();
        updateAllDisplays();
        addLog(t('toastScraped'), 'toastScraped');
        showToast(t('toastScraped'));
      }

      function feedFish() {
        for (let i = 0; i < 10; i++) {
          state.pellets.push({
            nx: 0.25 + Math.random() * 0.5,
            ny: surfNy() + 0.06 + Math.random() * 0.05,
            vy: 0.0018 + Math.random() * 0.0012
          });
        }
        addLog(t('toastFed'), 'toastFed');
        showToast(t('toastFed'));
      }

      // =========================================================================
      // 8. SWIMMING ENTITIES SYNC & MOTION
      // =========================================================================
      function syncEntitiesWithStock() {
        const needed = [];
        Object.entries(state.stockCounts).forEach(([sid, count]) => {
          const sp = SPECIES.find(s => s.id === sid);
          if (!sp) return;
          for (let i = 0; i < count; i++) {
            needed.push({ key: `${sid}_${i}`, sp });
          }
        });

        if (!state.fishAge || typeof state.fishAge !== 'object') state.fishAge = {};
        const keep = new Set(needed.map(n => n.key));
        needed.forEach(({ key }) => { if (state.fishAge[key] == null) state.fishAge[key] = state._legacyAdult ? 99999 : 0; });
        Object.keys(state.fishAge).forEach(k => { if (!keep.has(k)) delete state.fishAge[k]; });
        state._legacyAdult = false;
        if (!state.fishSex || typeof state.fishSex !== 'object') state.fishSex = {};
        if (!state.fishBorn || typeof state.fishBorn !== 'object') state.fishBorn = {};
        ['fishSex', 'fishBorn', 'fishSick', 'fishPreg'].forEach(m => { if (state[m]) Object.keys(state[m]).forEach(k => { if (!keep.has(k)) delete state[m][k]; }); });
        Object.entries(state.stockCounts).forEach(([sid, count]) => {
          let m = 0, f = 0;
          for (let i = 0; i < count; i++) { const x = state.fishSex[`${sid}_${i}`]; if (x === 'm') m++; else if (x === 'f') f++; }
          for (let i = 0; i < count; i++) {
            const k = `${sid}_${i}`;
            if (state.fishSex[k]) continue;
            const x = m < f ? 'm' : (f < m ? 'f' : (i % 2 ? 'm' : 'f'));   // keep each species close to 1:1
            state.fishSex[k] = x; if (x === 'm') m++; else f++;
          }
        });
        const existingMap = new Map(state.entities.map(e => [e.key, e]));
        state.entities = needed.map(({ key, sp }) => {
          if (existingMap.has(key)) return existingMap.get(key);
          const isBottom = !!HABIT_BY_SHAPE[sp.shape] && sp.shape !== 'perch';
          return {
            key,
            sp,
            nx: 0.15 + Math.random() * 0.7,
            ny: isBottom ? (state._floorNy ?? 0.88) : (surfNy() + 0.12 + Math.random() * Math.max(0.05, 0.62 - surfNy())),
            angle: Math.random() * Math.PI * 2,
            turnRate: (Math.random() - 0.5) * 0.04,
            speed: isBottom ? (0.0007 + Math.random() * 0.0008) : (0.0016 + Math.random() * 0.0015),
            phase: Math.random() * Math.PI * 2,
            facing: Math.random() > 0.5 ? 1 : -1
          };
        });
      }

      // ---- individuals: age / sex / born / sickness live in maps keyed `${sid}_${i}`; removing one shifts the rest down
      const INDIV_MAPS = ['fishAge', 'fishSex', 'fishBorn', 'fishSick', 'fishPreg'];
      function compactSpecies(sid, keep) {
        const n = state.stockCounts[sid] || 0;
        const kept = [];
        for (let i = 0; i < n; i++) if (keep(i, `${sid}_${i}`)) kept.push(i);
        if (kept.length === n) return 0;
        const snap = {};
        INDIV_MAPS.forEach(m => { const o = state[m]; if (!o) return; snap[m] = {}; for (let i = 0; i < n; i++) { const k = `${sid}_${i}`; if (k in o) snap[m][i] = o[k]; delete o[k]; } });
        const ents = new Map(state.entities.map(e => [e.key, e]));
        kept.forEach((oi, ni) => {
          INDIV_MAPS.forEach(m => { if (snap[m] && oi in snap[m]) state[m][`${sid}_${ni}`] = snap[m][oi]; });
          const e = ents.get(`${sid}_${oi}`); if (e) e._newKey = `${sid}_${ni}`;
        });
        state.entities = state.entities.filter(e => !e.key.startsWith(sid + '_') || e._newKey).map(e => { if (e._newKey) { e.key = e._newKey; delete e._newKey; } return e; });
        state.stockCounts[sid] = kept.length;
        if (state.selectedFishKey?.startsWith(sid + '_')) state.selectedFishKey = null;
        return n - kept.length;
      }
      function removeIndividual(key) {
        const sid = key.slice(0, key.lastIndexOf('_'));
        return compactSpecies(sid, (i, k) => k !== key);
      }
      function addIndividual(sid, sex, age = 0, born = null) {
        const i = state.stockCounts[sid] || 0;
        state.stockCounts[sid] = i + 1;
        const k = `${sid}_${i}`;
        state.fishAge[k] = age;
        if (sex) state.fishSex[k] = sex;
        if (born != null) state.fishBorn[k] = born;
        return k;
      }
      function sexCounts(sid) {
        const n = state.stockCounts[sid] || 0; let m = 0, f = 0, fry = 0;
        for (let i = 0; i < n; i++) { const k = `${sid}_${i}`; if (state.fishSex?.[k] === 'm') m++; else f++; if ((state.fishAge?.[k] ?? 0) < 0) fry++; }
        return { m, f, fry };
      }
      const sexOf = (key) => state.fishSex?.[key] || null;

      // how each kind breeds in a home tank. period = days between broods per female, brood = eggs/young, surv = share that grows up
      // with average cover and tankmates; cap = most the tank will hold of that species from breeding
      function breedRule(sp) {
        const id = sp.id, sh = sp.shape;
        if (['sh_amano', 'sh_pinocchio', 'sh_nerite', 'sh_horn_snail'].includes(id)) return { mode: 'none', why: L('유생이 바닷물(기수)에서만 자라 어항에서는 번식하지 않아요', 'larvae need brackish water, so they don\'t breed in a freshwater tank', '幼生は汽水でしか育たないため、淡水水槽では繁殖しません') };
        if (sh === 'bitterling') return { mode: 'none', why: L('살아 있는 민물조개 속에 알을 낳아야 해서 조개 없이는 번식하지 않아요', 'they lay eggs inside a live freshwater mussel, so no mussel means no breeding', '生きた淡水二枚貝の中に産卵するため、貝がいないと繁殖しません') };
        if (sh === 'guppy' && id !== 'kr_medaka' || sh === 'platy' || sh === 'swordtail') return { mode: 'live', period: 28, brood: [5, 16], surv: 0.3, cap: 40, eatsOwn: true };
        if (id === 'kr_medaka') return { mode: 'scatter', period: 10, brood: [8, 20], surv: 0.08, cap: 40, eatsOwn: true, plantEggs: true };
        if (sh === 'shrimp') {
          if (id === 'sh_kr_palaemon') return { mode: 'larvae', period: 40, brood: [15, 40], surv: 0.03, cap: 30 };
          return { mode: 'shrimp', period: 32, brood: [10, 25], surv: 0.55, cap: 80, soft: ['sh_crs', 'sh_blue_bolt', 'sh_orange_sunkist'].includes(id) };
        }
        if (sh === 'snail') return id === 'sh_apple_snail' ? { mode: 'eggs_above', period: 30, brood: [30, 80], surv: 0.06, cap: 15 } : { mode: 'live', period: 30, brood: [2, 8], surv: 0.7, cap: 40 };
        if (sh === 'crayfish') return { mode: 'berried', period: 45, brood: [15, 40], surv: 0.15, cap: 12, eatsOwn: true };
        if (sh === 'betta' || sh === 'gourami') return { mode: 'bubble', period: 21, brood: [20, 60], surv: 0.05, cap: 20, eatsOwn: true, calm: true };
        if (sh === 'cory') return { mode: 'scatter', period: 21, brood: [8, 20], surv: 0.06, cap: 30, eatsOwn: true };
        if (id === 'tr_ancistrus') return { mode: 'cave', period: 30, brood: [10, 30], surv: 0.35, cap: 20, cave: true };
        if (id === 'tr_electric_yellow') return { mode: 'mouth', period: 35, brood: [10, 25], surv: 0.45, cap: 25 };
        if (id === 'tr_oscar' || id === 'tr_flowerhorn' || sh === 'discus') return { mode: 'none', why: L('큰 수조와 따로 꾸린 번식 세팅이 필요해 일반 어항에서는 다루지 않아요', 'needs a big, dedicated breeding setup, so it isn\'t simulated in a community tank', '大型の専用繁殖水槽が必要なため、一般水槽では扱いません') };
        if (sh === 'cichlid' || sh === 'angel') return { mode: 'guard', period: 30, brood: [20, 60], surv: 0.12, cap: 20, cave: id !== 'tr_angelfish' };
        if ((sh === 'tetra' || sh === 'danio' || sh === 'barb' || sh === 'goldfish') && sp.cat !== 'native' || id === 'kr_crucian') return { mode: 'scatter', period: 14, brood: [20, 60], surv: 0.012, cap: 40, eatsOwn: true, plantEggs: true };
        return { mode: 'none', why: sp.cat === 'turtle' ? L('알을 낳을 육지 둥지와 부화 온도 관리가 따로 필요해요', 'needs a land nesting box and egg incubation', '産卵用の陸地と卵の温度管理が別に必要です')
          : sp.cat === 'native' ? L('계절 변화·여울 등 자연 조건이 있어야 해서 어항 번식은 드물어요', 'needs seasonal changes and riffles, so it rarely breeds in a tank', '季節変化や瀬などの自然条件が必要で、水槽での繁殖はまれです')
          : L('어항에서 번식시키기 어려운 종이에요', 'rarely breeds in a home tank', '水槽での繁殖は難しい種です'), quiet: sp.cat !== 'turtle' };
      }
      const BREED_MODE_NAME = {
        live: ['새끼를 낳음(난태생)', 'livebearer', '卵胎生'], scatter: ['알을 흩뿌림', 'egg scatterer', 'ばらまき産卵'], shrimp: ['포란 후 치새우', 'carries eggs, hatches as shrimplets', '抱卵→稚エビ'],
        larvae: ['포란 후 유생', 'carries eggs, larvae drift', '抱卵→浮遊幼生'], eggs_above: ['수면 위 벽에 알덩이', 'egg clutch above the waterline', '水面上に卵塊'], berried: ['배에 알을 품음', 'carries eggs under the tail', '腹に抱卵'],
        bubble: ['거품집 산란', 'bubble-nest builder', '泡巣産卵'], cave: ['동굴 산란·수컷이 지킴', 'cave spawner, male guards', '洞窟産卵・オスが守る'], mouth: ['입에 품어 기름', 'mouthbrooder', 'マウスブルーダー'], guard: ['알·치어를 부부가 지킴', 'pair guards eggs and fry', 'ペアで卵と稚魚を守る']
      };
      // what stops a species from breeding right now (empty = it can)
      function breedBlockers(sp, rule, env) {
        const out = [];
        const n = state.stockCounts[sp.id] || 0;
        let mm = 0, mf = 0;
        const need = fishMatureDays(sp) * 0.6;
        for (let i = 0; i < n; i++) { const k = `${sp.id}_${i}`; const a = state.fishAge?.[k]; const adult = a == null || a >= need; if (!adult) continue; if (state.fishSex?.[k] === 'm') mm++; else mf++; }
        if (!mm || !mf) out.push(L(`다 자란 암수가 필요해요(현재 ♂${mm} ♀${mf})`, `needs an adult male and female (now ♂${mm} ♀${mf})`, `成熟したオスとメスが必要です（現在 ♂${mm} ♀${mf}）`));
        if (env.temp < sp.temp[0] || env.temp > sp.temp[1]) out.push(L(`수온 ${env.temp}°C가 맞지 않아요(${sp.temp[0]}–${sp.temp[1]}°C)`, `water at ${env.temp}°C is outside ${sp.temp[0]}–${sp.temp[1]}°C`, `水温${env.temp}°Cが合いません（${sp.temp[0]}–${sp.temp[1]}°C）`));
        if (state.ammonia >= 0.25 || state.nitrite >= 0.25 || state.nitrate >= 50) out.push(L('수질이 나빠요', 'water quality is poor', '水質が悪いです'));
        if (rule.soft && !getSubstrate().softSoil) out.push(L('약산성 소일이 필요해요', 'needs soft acidic soil', '弱酸性ソイルが必要です'));
        if (rule.calm && (env.turnover > 7 || state._wave)) out.push(L('물살이 세서 거품집이 흩어져요', 'the current breaks up the bubble nest', '水流が強く泡巣が壊れます'));
        if (rule.cave && !(state._hardNorm || []).some(x => x.cave)) out.push(L('알을 낳을 동굴(유목·돌 동굴)이 필요해요', 'needs a cave (wood or stone) to spawn in', '産卵用の洞窟（流木・石）が必要です'));
        if (n >= rule.cap) out.push(L('이미 충분히 늘었어요', 'already at the most this tank holds', '十分に増えています'));
        if ((env.stockingPct || 0) >= 130) out.push(L('수조가 과밀해요', 'the tank is overstocked', '過密です'));
        if (Object.keys(state.fishSick || {}).some(k => k.startsWith(sp.id + '_'))) out.push(L('병든 개체가 있어요', 'some are sick', '病気の個体がいます'));
        return out;
      }
      // hiding places for eggs & young: fine-leaved and floating plants, moss, carpets
      function fryCover() {
        let c = 0;
        state.plantItems.forEach(it => {
          const d = PLANTS.find(p => p.id === it.id); if (!d) return;
          const g = Math.min(2, it.gr || 1);
          if (d.zone === 'fl') c += 0.5 * g;
          else if (/moss|모스|riccia|리시아/i.test(d.id + loc(d.name))) c += 0.7 * g;
          else if (d.zone === 'fg') c += 0.25 * g;
          else c += 0.12 * g;
        });
        return c / Math.max(1, (state.computed.netL || 60) / 40);
      }
      const CARRY_MODES = new Set(['live', 'shrimp', 'berried', 'larvae']);
      const gestDays = (rule) => Math.round(rule.period * 0.8);
      function breedDay() {
        if (state.breeding === false || state.previewDays) return;
        if (!state.fishPreg || typeof state.fishPreg !== 'object') state.fishPreg = {};
        // carried broods move on even on a bad day; if the water turns bad, shrimp drop their eggs
        Object.keys(state.fishPreg).forEach(k => {
          const sid = k.slice(0, k.lastIndexOf('_')); const sp = SPECIES.find(x => x.id === sid);
          if (!sp || Number(k.slice(sid.length + 1)) >= (state.stockCounts[sid] || 0)) { delete state.fishPreg[k]; return; }
          const rule = breedRule(sp);
          state.fishPreg[k] += 1;
          if ((rule.mode === 'shrimp' || rule.mode === 'larvae') && (state.ammonia >= 0.5 || state.nitrite >= 0.5) && Math.random() < 0.3) { delete state.fishPreg[k]; return; }   // an ammonia / nitrite spike makes berried shrimp drop their eggs
          if (state.fishPreg[k] < gestDays(rule)) return;
          delete state.fishPreg[k];
          state._dueBirths = state._dueBirths || {}; state._dueBirths[sid] = (state._dueBirths[sid] || 0) + 1;
        });
        const env = { temp: state.computed.temp, turnover: state.computed.turnover, stockingPct: state.computed.stockingPct };
        const cover = fryCover();
        const tw = getTankDims().w;
        Object.entries(state.stockCounts).forEach(([sid, cnt]) => {
          if (!(cnt >= 1)) return;   // a lone pregnant livebearer still gives birth
          const sp = SPECIES.find(s => s.id === sid); if (!sp) return;
          const rule = breedRule(sp);
          const need = fishMatureDays(sp) * 0.6;
          if (rule.mode === 'none') return;
          if (breedBlockers(sp, rule, env).length && !state._dueBirths?.[sid]) return;
          const blocked = breedBlockers(sp, rule, env).length > 0;
          let females = 0;
          for (let i = 0; i < cnt; i++) { const k = `${sid}_${i}`; const a = state.fishAge?.[k]; if (state.fishSex?.[k] === 'f' && (a == null || a >= need)) females++; }
          // anything in the tank big enough to eat the young (adults of the same species too, for most)
          let preds = 0;
          Object.entries(state.stockCounts).forEach(([oid, oc]) => {
            if (!(oc > 0)) return; const o = SPECIES.find(s => s.id === oid); if (!o || isInvert(o) && o.shape !== 'crayfish') return;
            if (oid === sid && !rule.eatsOwn) return;
            if (o.sizeCm >= sp.sizeCm * 0.6 || o.sizeCm >= 3) preds += oc * Math.min(3, o.sizeCm / 5);
          });
          const predF = 1 / (1 + preds * 0.09 / Math.max(1, (state.computed.netL || 60) / 60));
          const coverF = 1 + Math.min(2.5, cover * (rule.plantEggs || rule.mode === 'live' || rule.mode === 'shrimp' ? 1.2 : 0.5));
          let born = 0;
          const brood = () => {
            const eggs = rule.brood[0] + Math.floor(Math.random() * (rule.brood[1] - rule.brood[0] + 1));
            const surv = Math.min(0.9, rule.surv * coverF * predF);
            let k = 0; for (let e = 0; e < eggs; e++) if (Math.random() < surv) k++;
            return k;
          };
          if (blocked) { /* only the broods already carried are born today */ }
          else if (CARRY_MODES.has(rule.mode)) {
            // livebearers and egg-carriers: a female conceives, carries for a while (belly / eggs show), then gives birth
            const gest = gestDays(rule);
            for (let i = 0; i < cnt; i++) {
              const k = `${sid}_${i}`; const a = state.fishAge?.[k];
              if (state.fishSex?.[k] !== 'f' || !(a == null || a >= need) || k in state.fishPreg) continue;
              if (Math.random() < 1 / Math.max(2, rule.period - gest)) state.fishPreg[k] = 0;
            }
          } else for (let f = 0; f < females; f++) if (Math.random() < 1 / rule.period) born += brood();
          const due = state._dueBirths?.[sid] || 0;
          if (due) { delete state._dueBirths[sid]; for (let d = 0; d < due; d++) born += brood(); }
          born = Math.min(born, Math.max(0, rule.cap - cnt));
          if (!born) return;
          for (let b = 0; b < born; b++) addIndividual(sid, Math.random() < 0.5 ? 'm' : 'f', -FRY_DAYS, state.simDay);
          (state._births = state._births || []).push({ sid, n: born });
        });
        state._dueBirths = {};
      }
      function flushBirths(asText) {
        const B = state._births || [];
        state._births = [];
        if (!B.length) return '';
        const m = {}; B.forEach(b => { m[b.sid] = (m[b.sid] || 0) + b.n; });
        Object.entries(m).forEach(([id, n]) => addEvent('birth', { id, n })); evSnap();
        const txt = '🐣 ' + Object.entries(m).map(([sid, n]) => { const sp = SPECIES.find(s => s.id === sid); return L(`${loc(sp?.name).split(' (')[0]} 새끼 ${n}마리`, `${n} baby ${loc(sp?.name).split(' (')[0]}`, `${loc(sp?.name).split('（')[0]}の稚魚 ${n}匹`); }).join(', ') + L('가 태어났어요', ' born', 'が生まれました');
        state.logs.unshift(`[Day ${tankClock().day}] ${txt}`); if (state.logs.length > 40) state.logs.length = 40;
        syncEntitiesWithStock(); calculateEcosystem(); renderSelectionBar(); renderHomeStock(true);
        if (!asText) showToast(txt, 'ok');
        return txt;
      }

      // ---- sickness: stress from water, crowding, temperature and new arrivals → white spot, fin rot, fungus.
      // a simple game model for learning care habits, not a veterinary diagnosis
      const canSicken = (sp) => !isInvert(sp) && sp.cat !== 'turtle' && sp.shape !== 'axolotl';
      const SICK_NAME = { ich: ['백점병', 'white spot (ich)', '白点病'], fin: ['지느러미 썩음병', 'fin rot', '尾ぐされ病'], fungus: ['솜털병(수생균)', 'fungus', '水カビ病'] };
      const sickName = (t) => loc({ ko: SICK_NAME[t][0], en: SICK_NAME[t][1], ja: SICK_NAME[t][2] });
      const SICK_GROW = { ich: 0.07, fin: 0.05, fungus: 0.06 }, SICK_HEAL = { ich: 0.02, fin: 0.09, fungus: 0.05 };
      function tankStress() {
        const c = state.computed || {};
        const out = []; let s = 0;
        const add = (v, why) => { if (v > 0.01) { s += v; out.push(why); } };
        add(Math.min(0.6, (state.ammonia - 0.2) * 1.0), L('암모니아', 'ammonia', 'アンモニア'));
        add(Math.min(0.6, (state.nitrite - 0.2) * 1.0), L('아질산', 'nitrite', '亜硝酸'));
        add(Math.max(0, (state.nitrate - 40) / 100), L('질산염', 'nitrate', '硝酸塩'));
        add(c.dissolvedO2 != null && c.dissolvedO2 < 4 ? (4 - c.dissolvedO2) * 0.2 : 0, L('산소 부족', 'low oxygen', '酸素不足'));
        add(Math.max(0, ((c.stockingPct || 0) - 110) / 150), L('과밀', 'overcrowding', '過密'));
        add(Math.max(0, ((state.detritus || 0) - 60) / 120), L('바닥 찌꺼기', 'dirty substrate', '底床の汚れ'));
        add(Math.max(0, ((state.filterClog || 0) - 0.6) * 0.5), L('여과기 막힘', 'clogged filter', 'ろ過器の詰まり'));
        return { s: Math.min(1.5, s), why: out };
      }
      function fishStress(sp, key, base) {
        let s = base.s; const why = base.why.slice();
        const T = state.computed?.temp;
        if (T != null && (T < sp.temp[0] || T > sp.temp[1])) { s += Math.min(0.5, 0.12 * Math.max(sp.temp[0] - T, T - sp.temp[1])); why.push(L('수온', 'temperature', '水温')); }
        const a = state.fishAge?.[key];
        if (a != null && a >= 0 && a < 7 && !(key in (state.fishBorn || {})) && state.simDay - a > 3) { s += 0.25; why.push(L('새로 들임(격리 안 함)', 'new arrival (not quarantined)', '新入り（隔離なし）')); }
        return { s, why };
      }
      function sickCount() { return Object.keys(state.fishSick || {}).length; }
      function diseaseDay() {
        if (state.previewDays) return;
        if (!state.fishSick || typeof state.fishSick !== 'object') state.fishSick = {};
        const base = tankStress();
        Object.keys(state.fishSick).forEach(k => { const sp = SPECIES.find(x => k.startsWith(x.id + '_') && /^\d+$/.test(k.slice(x.id.length + 1))); if (!sp || !canSicken(sp) || Number(k.slice(sp.id.length + 1)) >= (state.stockCounts[sp.id] || 0)) delete state.fishSick[k]; });
        const treated = (state.treatUntil || 0) >= state.simDay;
        let fishN = 0; const ichN = Object.values(state.fishSick).filter(x => x.t === 'ich').length;
        Object.entries(state.stockCounts).forEach(([sid, cnt]) => { const sp = SPECIES.find(x => x.id === sid); if (sp && canSicken(sp)) fishN += cnt; });
        const dead = [];
        Object.entries(state.stockCounts).forEach(([sid, cnt]) => {
          const sp = SPECIES.find(x => x.id === sid); if (!sp || !canSicken(sp)) return;
          for (let i = 0; i < cnt; i++) {
            const key = `${sid}_${i}`;
            const st = fishStress(sp, key, base);
            const cur = state.fishSick[key];
            if (cur) {
              const good = st.s < 0.2 ? 0.04 : 0;
              cur.sev = cur.sev + SICK_GROW[cur.t] + st.s * 0.12 - SICK_HEAL[cur.t] - good - (treated ? 0.25 : 0);
              if (cur.sev <= 0) { delete state.fishSick[key]; (state._cured = state._cured || []).push(sid); addEvent('cured', { id: sid }); continue; }
              if (cur.sev >= 1 && state.realMode) { dead.push([key, cur.t]); continue; }
              cur.sev = Math.min(state.realMode ? 1 : 0.85, cur.sev);
              if (cur.t === 'fin' && cur.sev > 0.5 && st.s > 0.3 && Math.random() < 0.05) cur.t = 'fungus';   // torn fins catch fungus in dirty water
              continue;
            }
            if (treated) continue;
            const newbie = st.why.some(w => /새로|new arrival|新入り/.test(w));
            const pIch = (newbie ? 0.02 : 0) * (1 + st.s) + (ichN && fishN ? 0.06 * ichN / fishN : 0) * (0.5 + st.s);
            const pFin = st.s > 0.25 ? 0.012 * st.s : 0;
            const pFun = st.s > 0.4 ? 0.006 * st.s : 0;
            const r = Math.random();
            const t = r < pIch ? 'ich' : (r < pIch + pFin ? 'fin' : (r < pIch + pFin + pFun ? 'fungus' : null));
            if (t) { state.fishSick[key] = { t, sev: 0.15, d: state.simDay }; (state._sickNew = state._sickNew || []).push(sid); addEvent('sick', { id: sid, t }); }
          }
        });
        // deaths (real mode only): take them out, and the body fouls the water until it is found
        dead.forEach(([key, t]) => {
          const sid = key.slice(0, key.lastIndexOf('_')); const sp = SPECIES.find(x => x.id === sid);
          removeIndividual(key);
          state.detritus = Math.min(100, (state.detritus || 0) + 2 + (sp?.bioLoad || 1));
          state.ammonia = Math.min(8, state.ammonia + 0.05 * (sp?.bioLoad || 1) / Math.max(1, (state.computed.netL || 60) / 60));
          (state._deaths = state._deaths || []).push({ sid, t });
          addEvent('death', { id: sid, t });
        });
        if (dead.length) evSnap();
      }
      function flushHealth(asText) {
        const parts = [];
        const D = state._deaths || [], N = state._sickNew || [], C = state._cured || [];
        state._deaths = []; state._sickNew = []; state._cured = [];
        const nm = (sid) => loc(SPECIES.find(x => x.id === sid)?.name).split(' (')[0].split('（')[0];
        const group = (arr, f) => { const m = {}; arr.forEach(x => { const k = f(x); m[k] = (m[k] || 0) + 1; }); return Object.entries(m); };
        if (D.length) parts.push('🪦 ' + group(D, d => d.sid).map(([sid, n]) => L(`${nm(sid)} ${n}마리가 죽었어요`, `${n} ${nm(sid)} died`, `${nm(sid)} ${n}匹が死にました`)).join(', ') + L(' — 병을 오래 방치했어요', ' — the sickness went untreated too long', ' — 病気を長く放置しました'));
        if (N.length) parts.push('🤒 ' + group(N, x => x).map(([sid, n]) => L(`${nm(sid)} ${n}마리가 병에 걸렸어요`, `${n} ${nm(sid)} fell sick`, `${nm(sid)} ${n}匹が病気になりました`)).join(', '));
        if (C.length) parts.push('💚 ' + L(`${C.length}마리가 나았어요`, `${C.length} recovered`, `${C.length}匹が回復しました`));
        if (!parts.length) return '';
        const txt = parts.join('\n');
        parts.forEach(t => { state.logs.unshift(`[Day ${tankClock().day}] ${t}`); }); if (state.logs.length > 40) state.logs.length = 40;
        if (D.length) { syncEntitiesWithStock(); renderSelectionBar(); renderHomeStock(true); }
        calculateEcosystem(); updateAllDisplays();
        if (!asText) showToast(txt, D.length ? 'warn' : (N.length ? 'warn' : 'ok'));
        return txt;
      }
      // a small mark per sickness, drawn over the fish in its own (facing-right) frame
      function drawSickMarks(ctx, key, len, sick) {
        let x = 0; for (let i = 0; i < key.length; i++) x = (x * 31 + key.charCodeAt(i)) >>> 0;
        const r = () => ((x = (x * 1103515245 + 12345) >>> 0) / 4294967296);
        const k = Math.max(0.25, sick.sev);
        ctx.save();
        if (sick.t === 'ich') {             // white grains of salt over body and fins
          ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
          const n = Math.round(4 + k * 14);
          for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()); ctx.beginPath(); ctx.arc(Math.cos(a) * d * len * 0.42 - len * 0.05, Math.sin(a) * d * len * 0.15, Math.max(0.9, len * 0.028), 0, Math.PI * 2); ctx.fill(); }
        } else if (sick.t === 'fin') {      // frayed, reddened tail edge
          ctx.strokeStyle = `rgba(220, 38, 38, ${0.45 + k * 0.4})`; ctx.lineWidth = Math.max(0.8, len * 0.03);
          ctx.beginPath();
          for (let i = 0; i <= 6; i++) { const yy = (-0.22 + i * 0.073) * len; const xx = -len * (0.5 + (i % 2 ? 0.02 : 0.08 * k)); if (i) ctx.lineTo(xx, yy); else ctx.moveTo(xx, yy); }
          ctx.stroke();
        } else {                            // cotton tufts
          ctx.fillStyle = 'rgba(241, 245, 249, 0.85)';
          const n = Math.round(2 + k * 3);
          for (let i = 0; i < n; i++) { const cx = (r() - 0.6) * len * 0.6, cy = -len * (0.08 + r() * 0.08); for (let j = 0; j < 4; j++) { ctx.beginPath(); ctx.arc(cx + (r() - 0.5) * len * 0.08, cy + (r() - 0.5) * len * 0.06, Math.max(0.8, len * (0.03 + k * 0.03)), 0, Math.PI * 2); ctx.fill(); } }
        }
        ctx.restore();
      }

      // ---- what tells male from female, species by species (adult features fade in as the fish matures)
      function mixHex(a, b, k) {
        const pa = /^#?([0-9a-f]{6})$/i.exec(a || ''), pb = /^#?([0-9a-f]{6})$/i.exec(b || ''); if (!pa || !pb) return a;
        const x = parseInt(pa[1], 16), y = parseInt(pb[1], 16);
        const c = (sh) => Math.round(((x >> sh) & 255) * (1 - k) + ((y >> sh) & 255) * k).toString(16).padStart(2, '0');
        return '#' + c(16) + c(8) + c(0);
      }
      function sexTraits(sp, sex, adult, preg) {
        const f = sex === 'f', id = sp.id, sh = sp.shape;
        const T = { prof: null, color: null, fin: null, marks: null, scale: 1, male: !f && adult };
        const base = sp.prof ? Object.assign({}, FISH_PROFILES[sh], sp.prof) : FISH_PROFILES[sh];
        const P = (o) => { T.prof = Object.assign({}, base, o); };
        const gravid = f && preg != null ? preg : null;
        if (!adult) {                                   // young of the showy species are all plain like females
          if (sh === 'guppy' && id !== 'kr_medaka') { P({ depth: 0.3, tail: 'round', tailLen: 0.26, dorsal: 0.35 }); T.color = mixGrey(sp.color, 0.65); T.fin = mixGrey(sp.finColor, 0.55); T.plain = true; }
          else if (sh === 'betta') { P({ tail: 'round', tailLen: 0.3, dorsal: 0.45, anal: 0.5, dorsalLong: false }); T.color = mixGrey(sp.color, 0.35); }
          return T;
        }
        if (sh === 'guppy' && id !== 'kr_medaka') {
          if (f) { P({ depth: Math.max(0.32, base.depth), belly: 1.12 + (gravid || 0) * 0.15, tail: 'round', tailLen: 0.26, dorsal: 0.35, anal: 0.25 }); T.color = sp.femaleColor || mixGrey(sp.color, 0.7); T.fin = mixGrey(sp.finColor, 0.6); T.scale = 1.0; T.plain = !['tr_guppy_koi', 'tr_guppy_monkey_banana', 'tr_guppy_tuxedo', 'tr_guppy_tuxedo_blue'].includes(sp.id);   // these markings show on females too T.marks = { gravid }; }
          else { T.scale = 0.85; T.marks = { gono: true }; }
        } else if (id === 'kr_medaka') {
          if (f) { P({ anal: 0.22, belly: 1.1 }); } else P({ anal: 0.45, dorsal: 0.6, analLong: true });
        } else if (sh === 'platy' || sh === 'swordtail') {
          if (f) { P({ depth: base.depth + 0.05, belly: 1.15 + (gravid || 0) * 0.15, tail: 'round' }); T.scale = 1.1; T.marks = { gravid }; }
          else T.marks = { gono: true };
        } else if (sh === 'betta') {
          if (f) { P({ tail: 'round', tailLen: 0.3, dorsal: 0.45, anal: 0.55, dorsalLong: false, analLong: true }); T.color = mixGrey(sp.color, 0.3); T.fin = mixGrey(sp.finColor, 0.3); T.marks = { eggSpot: true }; }
        } else if (sh === 'gourami') {
          if (f) { T.color = mixGrey(sp.color, id === 'tr_dwarf_gourami' ? 0.7 : 0.45); T.fin = mixGrey(sp.finColor, 0.45); P({ dorsal: base.dorsal * 0.8 }); }
          else { T.marks = { throat: id === 'tr_pearl_gourami' ? '#ea580c' : (id === 'tr_honey_gourami' ? '#1c1917' : null) }; P({ dorsal: base.dorsal * 1.25 }); }
        } else if (id === 'tr_apisto_cacatuoides' || id === 'tr_apisto_agassizii') {
          if (f) { T.color = mixHex(sp.color, '#facc15', 0.55); T.fin = mixHex(sp.finColor, '#fde047', 0.5); T.scale = 0.8; if (base) P({ dorsal: base.dorsal * 0.8 }); }
          else { T.scale = 1.2; if (base) P({ dorsal: base.dorsal * 1.35, tailLen: base.tailLen * 1.25 }); }
        } else if (id === 'tr_ramirezi' || id === 'tr_bolivian_ram') {
          if (f) { T.scale = 0.9; T.marks = { belly: '#f472b6' }; } else if (base) P({ dorsal: base.dorsal * 1.25 });
        } else if (id === 'tr_kribensis') {
          if (f) { T.scale = 0.85; T.marks = { belly: '#c026d3' }; } else { T.scale = 1.1; P({ dorsal: base.dorsal * 1.2, tailLen: base.tailLen * 1.15 }); }
        } else if (sh === 'cory') {
          if (f) { T.scale = 1.12; P({ depth: base.depth + 0.04, belly: 0.85 }); } else T.scale = 0.92;
        } else if (sh === 'bitterling') {
          if (f) { T.color = mixGrey(sp.color, 0.55); T.fin = mixGrey(sp.finColor, 0.55); T.marks = { ovi: 0.6 }; }
        } else if (sh === 'goldfish') {
          if (f) P({ belly: 1.2 }); else T.marks = { tubercles: true };
        } else if (sh === 'tetra' || sh === 'barb' || sh === 'danio') {
          if (f) { P({ depth: base.depth + 0.05, belly: 1.12 }); T.color = mixGrey(sp.color, 0.15); T.fin = mixGrey(sp.finColor, 0.3); }
          else { T.scale = 0.95; if (sp.cat === 'native') P({ anal: base.anal + 0.2 }); }   // stream minnows: males grow a long anal fin
        } else if (id === 'tr_ancistrus') {
          T.marks = { bristles: f ? 'few' : 'full' }; if (f) T.scale = 0.9;
        } else if (sh === 'shrimp') {
          if (f) { T.scale = 1.12; T.marks = { saddle: gravid == null && id !== 'sh_amano' && id !== 'sh_kr_palaemon', eggs: gravid }; }
          else { T.scale = 0.85; T.color = mixHex(sp.color, '#e2e8f0', id === 'sh_amano' || id === 'sh_kr_palaemon' ? 0 : 0.45); }
        } else if (sh === 'crayfish') {
          if (f) T.marks = { eggs: gravid }; else T.scale = 1.05;
        } else if (sp.cat === 'turtle') {
          if (f) T.scale = id === 'tt_map_turtle' || id === 'tt_terrapin' ? 1.25 : 1.05;
          else T.marks = { longTail: true, claws: id === 'tt_map_turtle' || id === 'tt_pink_belly' };
        }
        return T;
      }
      // do adult males and females look different in this sim? (for the side-by-side pictures in Details)
      function sexDiffers(sp) {
        const a = sexTraits(sp, 'm', true, null), b = sexTraits(sp, 'f', true, null);
        return JSON.stringify([a.prof, a.color, a.fin, a.marks, a.scale, a.plain]) !== JSON.stringify([b.prof, b.color, b.fin, b.marks, b.scale, b.plain]);
      }
      function sexHintText(sp) {
        const id = sp.id, sh = sp.shape;
        if (sh === 'guppy' && id !== 'kr_medaka') return L('수컷은 작고 꼬리가 크고 화려하며, 뒷지느러미가 가늘고 뾰족한 생식지느러미예요. 암컷은 더 크고 수수한 회색빛에 꼬리가 짧고, 임신하면 배 뒤쪽에 검은 임신 반점이 커져요.', 'Males are small with big, showy tails and a slim pointed gonopodium. Females are bigger and plain grey with short tails; a dark gravid spot grows behind the belly when pregnant.', 'オスは小さく尾が大きく派手で、尻ビレが細く尖ったゴノポディウム。メスは大きく地味な灰色で尾が短く、妊娠すると腹の後ろの黒い妊娠斑が大きくなります。');
        if (id === 'kr_medaka') return L('수컷은 등지느러미와 뒷지느러미가 크고 길어요. 암컷은 뒷지느러미가 작고 배가 둥글어요.', 'Males have larger dorsal and anal fins; females have a small anal fin and a rounder belly.', 'オスは背ビレと尻ビレが大きく長く、メスは尻ビレが小さくお腹が丸いです。');
        if (sh === 'platy' || sh === 'swordtail') return L(`수컷은 뒷지느러미가 가늘고 뾰족한 생식지느러미${sh === 'swordtail' ? '이고 꼬리 아래에 칼(소드)이 있어요' : '예요'}. 암컷은 더 크고 배가 둥글며 부채 모양 뒷지느러미, 임신하면 검은 반점이 보여요.`, `Males have a slim pointed gonopodium${sh === 'swordtail' ? ' and a sword on the tail' : ''}. Females are bigger and rounder with a fan-shaped anal fin and a gravid spot when pregnant.`, `オスは細く尖ったゴノポディウム${sh === 'swordtail' ? 'で尾の下に剣があります' : 'です'}。メスは大きく丸く扇形の尻ビレで、妊娠すると黒い斑点が見えます。`);
        if (sh === 'betta') return L('수컷은 지느러미가 길게 늘어지고 색이 진해요. 암컷은 지느러미가 짧고, 배 아래에 흰 산란관 점이 보여요.', 'Males have long flowing fins and deeper colour; females have short fins and a white egg spot under the belly.', 'オスはヒレが長く色が濃く、メスはヒレが短くお腹に白い産卵管の点があります。');
        if (sh === 'gourami') return L(`수컷은 색이 진하고 등지느러미가 길어요${id === 'tr_pearl_gourami' ? '(번식기엔 목이 붉어짐)' : id === 'tr_honey_gourami' ? '(목·배가 검게 짙어짐)' : ''}. 암컷은 은회색으로 수수해요.`, `Males are more colourful with a longer dorsal fin${id === 'tr_pearl_gourami' ? ' (red throat when breeding)' : id === 'tr_honey_gourami' ? ' (dark throat and belly)' : ''}; females are a plain silvery grey.`, `オスは色が濃く背ビレが長い${id === 'tr_pearl_gourami' ? '（繁殖期は喉が赤い）' : id === 'tr_honey_gourami' ? '（喉と腹が黒い）' : ''}。メスは地味な銀灰色です。`);
        if (id === 'tr_apisto_cacatuoides' || id === 'tr_apisto_agassizii') return L('수컷은 훨씬 크고 지느러미가 길고 화려해요. 암컷은 작고 노란빛이에요.', 'Males are much bigger with long, colourful fins; females are small and yellowish.', 'オスはずっと大きくヒレが長く派手、メスは小さく黄色っぽいです。');
        if (id === 'tr_ramirezi' || id === 'tr_bolivian_ram' || id === 'tr_kribensis') return L(`수컷이 더 크고 지느러미가 뾰족해요. 암컷은 배가 ${id === 'tr_kribensis' ? '보라색' : '분홍색'}으로 물들어요.`, `Males are bigger with pointed fins; females have a ${id === 'tr_kribensis' ? 'purple' : 'pink'} belly.`, `オスが大きくヒレが尖り、メスはお腹が${id === 'tr_kribensis' ? '紫' : 'ピンク'}色です。`);
        if (sh === 'cory') return L('암컷이 더 크고 통통해요(위에서 보면 몸이 넓어요). 수컷은 작고 날씬해요.', 'Females are bigger and plumper (wider seen from above); males are small and slim.', 'メスが大きくふっくら（上から見ると幅広）、オスは小さく細身です。');
        if (sh === 'bitterling') return L('번식기 수컷은 분홍·붉은 혼인색을 띠고, 암컷은 배 아래로 긴 산란관이 나와요.', 'Breeding males show pink-red nuptial colours; females grow a long egg-laying tube under the belly.', '繁殖期のオスはピンク・赤の婚姻色、メスはお腹の下に長い産卵管が出ます。');
        if (sh === 'goldfish') return L('번식기 수컷은 아가미 뚜껑에 흰 추성(오톨도톨한 점)이 생기고, 암컷은 배가 둥글게 불러요.', 'Breeding males get white tubercles on the gill covers; females turn round in the belly.', '繁殖期のオスはエラぶたに白い追星、メスはお腹が丸く膨らみます。');
        if (sh === 'tetra' || sh === 'barb' || sh === 'danio') return sp.cat === 'native' ? L('번식기 수컷은 뒷지느러미가 길어지고 혼인색을 띠어요. 암컷은 배가 둥글어요.', 'Breeding males grow a long anal fin and nuptial colours; females are rounder.', '繁殖期のオスは尻ビレが長くなり婚姻色、メスはお腹が丸いです。') : L('암컷은 배가 더 둥글고, 수컷은 날씬하고 색이 선명해요.', 'Females are rounder in the belly; males are slimmer and brighter.', 'メスはお腹が丸く、オスは細身で色が鮮やかです。');
        if (id === 'tr_ancistrus') return L('수컷은 코에 수염(촉수)이 풍성하고, 암컷은 코 가장자리에 짧게만 나요.', 'Males have a full beard of bristles on the snout; females only a short fringe at the edge.', 'オスは鼻に豊かなヒゲ、メスは縁に短く生えるだけです。');
        if (sh === 'shrimp') return L('암컷은 더 크고 색이 진하며 등에 노란 알집(새들)이 비치고, 포란하면 배 아래에 알을 품어요. 수컷은 작고 색이 옅어요.', 'Females are bigger and more coloured with a yellow saddle on the back, and carry eggs under the tail when berried; males are small and pale.', 'メスは大きく色が濃く背に黄色い卵巣が透け、抱卵するとお腹に卵を抱えます。オスは小さく色が淡いです。');
        if (sh === 'crayfish') return L('수컷은 집게가 더 크고, 암컷은 포란하면 꼬리 아래에 알을 품어요.', 'Males have bigger claws; berried females carry eggs under the tail.', 'オスはハサミが大きく、メスは抱卵すると尾の下に卵を抱えます。');
        if (sp.cat === 'turtle') return L(`수컷은 꼬리가 길고 굵어요${id === 'tt_map_turtle' || id === 'tt_pink_belly' ? '(앞발톱도 길어요)' : ''}. 암컷이 더 크게 자라요.`, `Males have a long, thick tail${id === 'tt_map_turtle' || id === 'tt_pink_belly' ? ' and long front claws' : ''}; females grow bigger.`, `オスは尾が長く太い${id === 'tt_map_turtle' || id === 'tt_pink_belly' ? '（前爪も長い）' : ''}。メスの方が大きくなります。`);
        return L('겉모습으로는 암수를 구별하기 어려워요. 수조다는 개체마다 암수를 정해 번식을 계산해요.', 'Hard to sex by looks; Sujoda still gives each animal a sex for breeding.', '見た目では見分けにくい種です。スジョダでは個体ごとに性別を決めて繁殖を計算します。');
      }
      const _sexLook = new Map();
      function sexLook(ent, ageNow) {
        const sp = ent.sp, sex = sexOf(ent.key);
        if (!sex) return { sp, scale: 1 };
        const mat = fishMatureDays(sp);
        const adult = ageNow == null || ageNow >= mat * 0.4;
        const pr = state.fishPreg?.[ent.key];
        const rule = pr != null ? breedRule(sp) : null;
        const pf = pr != null ? Math.min(1, Math.round((pr + 1) / gestDays(rule) * 4) / 4) : null;   // in quarters, so the look is cached
        const ck = `${sp.id}|${sex}|${adult ? 1 : 0}|${pf}`;
        if (!_sexLook.has(ck)) {
          const T = sexTraits(sp, sex, adult, pf);
          const o = (T.prof || T.color || T.fin || T.marks || T.plain) ? Object.assign({}, sp, { _prof: T.prof || undefined, _marks: T.marks || undefined, _plain: !!T.plain, color: T.color || sp.color, finColor: T.fin || sp.finColor }) : sp;
          _sexLook.set(ck, { sp: o, scale: T.scale });
        }
        return _sexLook.get(ck);
      }
      // marks drawn on a bony fish in its own frame (nose +x at 0.5L, tail base −0.5L, belly +y)
      function drawSexMarks(ctx, m, g) {
        const { L, D, b, lw, bodyPath, fin, body } = g;
        if (m.throat || m.belly) {
          ctx.save(); bodyPath(); ctx.clip();
          const x = m.throat ? 0.24 * L : 0.02 * L, y = D * 0.3;
          const rg = ctx.createRadialGradient(x, y, 0, x, y, 0.22 * L);
          const c = m.throat || m.belly;
          rg.addColorStop(0, mixColor(c, c, 0, 0.85)); rg.addColorStop(1, mixColor(c, c, 0, 0));
          ctx.fillStyle = rg; ctx.fillRect(x - 0.25 * L, y - 0.25 * L, 0.5 * L, 0.5 * L);
          ctx.restore();
        }
        if (m.gravid != null) {           // the dark "gravid spot" behind the belly grows as birth nears
          const k = m.gravid;
          ctx.save(); bodyPath(); ctx.clip();
          const gx = -0.1 * L, gy = D * 0.32, gr = L * (0.035 + k * 0.045);
          const gg = ctx.createRadialGradient(gx, gy, 0, gx, gy, gr);
          gg.addColorStop(0, `rgba(28, 20, 16, ${0.3 + k * 0.45})`); gg.addColorStop(0.6, `rgba(28, 20, 16, ${0.15 + k * 0.25})`); gg.addColorStop(1, 'rgba(28, 20, 16, 0)');
          ctx.fillStyle = gg; ctx.beginPath(); ctx.ellipse(gx, gy, gr * 1.2, gr * 0.85, 0, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
        if (m.gono) {                     // male livebearer: the anal fin is a slim pointed rod
          ctx.strokeStyle = mixColor(fin, body, 0.3, 0.9); ctx.lineWidth = Math.max(0.8, lw * 1.8); ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(-0.02 * L, D * 0.46 * b); ctx.lineTo(-0.2 * L, D * 0.66 * b); ctx.stroke();
        }
        if (m.eggSpot) { ctx.fillStyle = 'rgba(248, 250, 252, 0.9)'; ctx.beginPath(); ctx.arc(0.02 * L, D * 0.48 * b, Math.max(0.6, L * 0.022), 0, Math.PI * 2); ctx.fill(); }
        if (m.ovi) {                      // female bitterling: the egg-laying tube trailing from the vent
          ctx.strokeStyle = 'rgba(253, 164, 175, 0.85)'; ctx.lineWidth = Math.max(0.7, lw * 1.3); ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(-0.04 * L, D * 0.48 * b); ctx.quadraticCurveTo(-0.15 * L, D * 0.62, -0.04 * L - 0.32 * L * m.ovi, D * (0.6 + 0.12 * m.ovi)); ctx.stroke();
        }
        if (m.tubercles) {                // breeding stars on a male goldfish's gill cover
          ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
          for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(0.26 * L + (i % 3) * 0.025 * L, -D * 0.05 + Math.floor(i / 3) * D * 0.1, Math.max(0.5, L * 0.012), 0, Math.PI * 2); ctx.fill(); }
        }
      }
      function drawCrustMarks(ctx, m, P, TH, L) {
        if (m.saddle) {                   // ovaries showing through the back as a yellow saddle
          const p = P(0.22);
          ctx.fillStyle = 'rgba(250, 204, 21, 0.75)';
          ctx.beginPath(); ctx.ellipse(p.x, p.y - TH(0.22) * 0.35, 0.08 * L, TH(0.22) * 0.3, 0, 0, Math.PI * 2); ctx.fill();
        }
        if (m.eggs != null) {             // berried: a clutch under the tail, darker as the eggs develop eyes
          const k = m.eggs;
          ctx.fillStyle = k > 0.7 ? 'rgba(120, 113, 108, 0.95)' : 'rgba(234, 179, 8, 0.95)';
          for (let i = 0; i < 14; i++) {
            const p = P(0.4 + (i % 7) * 0.035);
            ctx.beginPath(); ctx.arc(p.x, p.y + TH(0.4) * (0.85 + Math.floor(i / 7) * 0.4), Math.max(0.7, L * 0.026), 0, Math.PI * 2); ctx.fill();
          }
        }
      }

      // fade a colour toward grey (plainer females and young)
      function mixGrey(hex, k) {
        const m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return hex;
        const v = parseInt(m[1], 16), r = v >> 16, g = (v >> 8) & 255, b = v & 255, y = Math.round(r * 0.3 + g * 0.59 + b * 0.11 * 1) * 0.9 + 18;
        const f = (c) => Math.round(c * (1 - k) + y * k).toString(16).padStart(2, '0');
        return '#' + f(r) + f(g) + f(b);
      }

      // ---- Bottom-dweller behaviour: each benthic species lives the way it does in a real tank ----
      const HABIT_BY_SHAPE = {
        pleco: 'sucker', cory: 'cory', loach: 'loach', weatherloach: 'burrower', eel: 'burrower', goby: 'hopper', sleeper: 'lurker',
        gudgeon: 'sifter', catfish: 'lurker', snakehead: 'lurker', perch: 'ambush', shrimp: 'shrimp',
        crayfish: 'crawler', snail: 'snail', axolotl: 'walker', turtle: 'turtle'
      };
      const NOCTURNAL_HABITS = new Set(['sucker', 'burrower', 'lurker', 'crawler', 'loach']);
      const WOOD_ANCHOR = { tt_topper: [-0.14, -0.23], tt_float_dock: [-0.14, -0.42], dw_branch: [0.04, -0.02], dw_root: [0.0, -0.3], dw_bonsai: [0.0, -0.36], dw_arch: [0.0, -0.4], dw_mangrove: [-0.08, -0.12] };
      const CAVE_IDS = new Set(['tt_hide', 'dw_log', 'dc_pleco_cave', 'dc_shrimp_tube', 'dw_arch', 'dc_ruin_arch', 'dw_root', 'dw_mangrove']);
      const BELLY_LIFT = {
        cory: 0.15, pleco: 0.09, loach: 0.12, weatherloach: 0.06, eel: 0.06, goby: 0.1, sleeper: 0.1, gudgeon: 0.07, catfish: 0.1,
        snakehead: 0.1, shrimp: 0.15, crayfish: 0.13, snail: 0.33, axolotl: 0.16, turtle: 0.2
      };
      const clampN = (v, a, b) => Math.max(a, Math.min(b, v));

      // plants and bottom animals share one ground line a little inside the substrate band, so neither looks perched on top of it
      function groundSinkN() {
        if (getSubstrate().id === 'bare' || state._floorNy == null) return 0;
        return Math.min(0.02, Math.max(0, 0.985 - state._floorNy) * 0.3);
      }
      function benthicEnv() {
        const hard = state._hardNorm || [];
        return {
          floor: (state._floorNy ?? (getSubstrate().id === 'bare' ? 0.985 : Math.max(0.76, 0.94 - state.substrateDepthCm / 42))) + groundSinkN(),
          hard,
          caves: hard.filter(x => x.cave),
          bask: hard.filter(x => x.bask),
          lit: !!state.computed.isLightActuallyOn
        };
      }

      function setTarget(ent, tg) {
        ent.tx = clampN(tg.x, 0.012, 0.988);
        ent.ty = tg.y;
        ent.tSurface = tg.surface || 'floor';
        ent.tHide = !!tg.hide;
      }

      function stepToward(ent, speed, dt) {
        const dx = ent.tx - ent.nx, dy = ent.ty - ent.ny;
        const d = Math.hypot(dx, dy);
        // turn to cling onto the glass a little before touching it, so the body never pokes through
        if ((ent.tSurface === 'wallL' || ent.tSurface === 'wallR') && d < 0.07 && ent.mode !== 'crawl') ent.surface = ent.tSurface;
        const st = speed * dt;
        if (d <= st || d < 0.0015) { ent.nx = ent.tx; ent.ny = ent.ty; return true; }
        ent.nx += (dx / d) * st;
        ent.ny += (dy / d) * st;
        if (Math.abs(dx) > 0.0015) ent.facing = dx > 0 ? 1 : -1;
        return false;
      }

      function pickSurface(env, weights) {
        const opts = [];
        if (weights.floor) opts.push(['floor', weights.floor]);
        if (weights.wall) opts.push(['wall', weights.wall]);
        if (weights.rock && env.hard.length) opts.push(['rock', weights.rock]);
        if (weights.cave && env.caves.length) opts.push(['cave', weights.cave]);
        let r = Math.random() * opts.reduce((a, o) => a + o[1], 0);
        for (const [k, wgt] of opts) { r -= wgt; if (r <= 0) return k; }
        return 'floor';
      }

      function targetFor(kind, env, ent, range = 0.3) {
        if (kind === 'wall') {
          const left = Math.random() < 0.5;
          return { x: left ? 0.012 : 0.988, y: 0.2 + Math.random() * Math.max(0.05, env.floor - 0.3), surface: left ? 'wallL' : 'wallR' };
        }
        if (kind === 'rock' && env.hard.length) {
          const hd = env.hard[Math.floor(Math.random() * env.hard.length)];
          return { x: hd.cx + (Math.random() - 0.5) * hd.half, y: hd.top, surface: 'rock' };
        }
        if (kind === 'cave' && env.caves.length) {
          const c = env.caves[Math.floor(Math.random() * env.caves.length)];
          return { x: c.cx + (Math.random() - 0.5) * c.half * 0.5, y: env.floor, surface: 'floor', hide: true };
        }
        return { x: clampN(ent.nx + (Math.random() - 0.5) * 2 * range, 0.05, 0.95), y: env.floor, surface: 'floor' };
      }

      function schoolCenterX(ent) {
        let sx = 0, n = 0;
        state.entities.forEach(o => { if (o.sp.id === ent.sp.id) { sx += o.nx; n++; } });
        return n ? sx / n : ent.nx;
      }

      function nearestSunkPellet(ent, env, range) {
        let best = null, bd = range;
        state.pellets.forEach(p => {
          if (p.ny < env.floor - 0.03) return;
          const d = Math.hypot(p.nx - ent.nx, p.ny - ent.ny);
          if (d < bd) { bd = d; best = p; }
        });
        return best;
      }

      function spawnPuff(ent, env) {
        if (getSubstrate().id === 'bare' || Math.random() > 0.25) return;
        const dims = getTankDims();
        const nose = ent.nx + ent.facing * (ent.sp.sizeCm / dims.w) * 0.45;
        state.particles.push({ nx: nose + (Math.random() - 0.5) * 0.01, ny: env.floor - 0.004, vx: (Math.random() - 0.5) * 0.0012, vy: -0.0016 - Math.random() * 0.0018, life: 1 });
        if (state.particles.length > 120) state.particles.shift();
      }

      function updateBenthic(ent, env, dt) {
        const h = ent.habit;
        const sp = ent.sp;
        const noct = NOCTURNAL_HABITS.has(h);
        const act = env.lit ? (noct ? 0.45 : 1) : (noct ? 1.5 : 0.45);
        const floor = env.floor;
        ent.timer = (ent.timer ?? 0) - (dt / 60) * act;
        ent.alpha = ent.alpha ?? 1;
        const fadeIn = () => { ent.alpha = Math.min(1, ent.alpha + 0.03 * dt); };
        const fadeOut = (min) => { ent.alpha = Math.max(min, ent.alpha - 0.02 * dt); };

        // Sunk food: bottom feeders come for it (lurkers only at night, ambushers ignore it)
        const canFeed = !['ambush'].includes(h) && !(h === 'lurker' && env.lit);
        const pellet = canFeed && ent.mode !== 'gulp' && ent.mode !== 'breathe' ? nearestSunkPellet(ent, env, h === 'snail' ? 0.25 : 0.55) : null;
        if (pellet) {
          ent.mode = 'feed';
          ent.surface = 'floor';
          ent.tx = pellet.nx;
          ent.ty = floor;
          fadeIn();
          stepToward(ent, (h === 'snail' ? 0.0005 : (h === 'hopper' ? 0.006 : 0.0022)) * Math.max(0.6, act), dt);
          if (Math.hypot(pellet.nx - ent.nx, pellet.ny - ent.ny) < 0.03) {
            const idx = state.pellets.indexOf(pellet);
            if (idx >= 0) { state.pellets.splice(idx, 1); eatFood(ent); }
            ent.mode = 'pause';
            ent.timer = 0.5;
          }
        } else if ((h === 'shrimp' || h === 'snail') && ent.mode !== 'gulp' && (ent.poop || (ent.poopLook = (ent.poopLook ?? 0) - dt) < 0 && (ent.poop = nearestPoop(ent, h === 'snail' ? 0.12 : 0.25)))) {
          // picking over a fresh dropping
          const q = ent.poop;
          if (!state._poops.includes(q) || q.life <= 0) { ent.poop = null; ent.poopLook = 120; }
          else {
            q.by = ent.key;
            ent.mode = 'feed'; ent.surface = 'floor'; ent.tx = q.nx; ent.ty = floor;
            fadeIn();
            stepToward(ent, (h === 'snail' ? 0.0005 : 0.0018) * Math.max(0.6, act), dt);
            if (Math.hypot(q.nx - ent.nx, q.ny - ent.ny) < 0.03) {
              q.life -= (h === 'snail' ? 0.004 : 0.008) * dt;                 // nibbled away bit by bit
              if (q.life <= 0) { ent.poop = null; ent.poopLook = 300 + Math.random() * 600; state.detritus = Math.max(0, (state.detritus || 0) - 0.03); ent.mode = 'pause'; ent.timer = 0.5; }
            }
          }
          if (!ent.poop && ent.poopLook < 0) ent.poopLook = 240 + Math.random() * 480;
        } else switch (h) {
          case 'sucker': {
            if (ent.mode === 'move') {
              if (stepToward(ent, 0.0012 * act, dt)) {
                ent.surface = ent.tSurface;
                ent.mode = ent.tHide ? 'hide' : 'rest';
                ent.timer = 6 + Math.random() * 14;
              }
            } else if (ent.mode === 'hide') {
              fadeOut(0.45);
              if (ent.timer <= 0) ent.mode = 'rest';
            } else {
              if (ent.mode === 'rest') fadeIn();
              if (ent.timer <= 0) {
                const wts = env.lit
                  ? { wall: 3, rock: 3, floor: 2, cave: sp.id === 'tr_ancistrus' ? 5 : 1 }
                  : { wall: 4, rock: 3, floor: 3, cave: 0.4 };
                setTarget(ent, targetFor(pickSurface(env, wts), env, ent, 0.4));
                ent.mode = 'move';
                ent.surface = 'swim';
                fadeIn();
              }
            }
            break;
          }
          case 'cory': {
            ent.surface = 'floor';
            if (ent.mode === 'gulp') {
              ent.surface = 'swim';
              if (stepToward(ent, 0.006, dt)) {
                if (ent.ty < surfNy() + 0.12) { ent.tx = clampN(ent.nx + (Math.random() - 0.5) * 0.1, 0.05, 0.95); ent.ty = floor; }
                else { ent.mode = 'pause'; ent.timer = 1; ent.surface = 'floor'; }
              }
              break;
            }
            if (Math.random() < 0.00022 * dt) {
              ent.mode = 'gulp';
              ent.tx = clampN(ent.nx + (Math.random() - 0.5) * 0.1, 0.05, 0.95);
              ent.ty = surfNy() + 0.02;
              break;
            }
            if (ent.mode === 'move') {
              if (stepToward(ent, 0.0016 * act, dt)) { ent.mode = 'root'; ent.timer = 1.5 + Math.random() * 3; }
            } else if (ent.mode === 'root') {
              spawnPuff(ent, env);
              if (ent.timer <= 0) { ent.mode = 'pause'; ent.timer = 0.4 + Math.random(); }
            } else if (ent.timer <= 0) {
              ent.tx = clampN(schoolCenterX(ent) + (Math.random() - 0.5) * 0.25, 0.05, 0.95);
              ent.ty = floor;
              ent.mode = 'move';
            }
            break;
          }
          case 'burrower': {
            ent.surface = 'floor';
            ent.wiggle = ent.mode === 'move' ? 2.4 : 0.4;
            if (ent.mode === 'move') {
              fadeIn();
              if (stepToward(ent, 0.0012 * act, dt)) {
                if (ent.tHide) { ent.mode = 'hide'; ent.timer = 10 + Math.random() * 15; }
                else if (env.lit && Math.random() < 0.5 && getSubstrate().id !== 'bare') { ent.mode = 'burrow'; ent.timer = 8 + Math.random() * 15; }
                else { ent.mode = 'rest'; ent.timer = 1 + Math.random() * 3; }
              }
            } else if (ent.mode === 'burrow' || ent.mode === 'hide') {
              fadeOut(ent.mode === 'burrow' ? 0.28 : 0.4);
              if (ent.timer <= 0) { ent.mode = 'rest'; ent.timer = 0.5; }
            } else {
              fadeIn();
              if (ent.timer <= 0) {
                setTarget(ent, targetFor(pickSurface(env, env.lit ? { floor: 3, cave: 3 } : { floor: 5, cave: 0.5 }), env, ent, 0.3));
                ent.mode = 'move';
              }
            }
            break;
          }
          case 'loach': {
            if (ent.mode === 'side') { ent.surface = 'floor'; if (ent.timer <= 0) { ent.mode = 'pause'; ent.timer = 0.5; } break; }
            if (ent.mode === 'move') {
              ent.surface = ent.ty >= floor - 0.01 ? 'floor' : 'swim';
              if (stepToward(ent, 0.0022 * act, dt)) {
                if (ent.tHide) { ent.mode = 'hide'; ent.timer = 6 + Math.random() * 10; }
                else if (ent.ty >= floor - 0.01 && Math.random() < 0.2) { ent.mode = 'side'; ent.timer = 3 + Math.random() * 4; }
                else { ent.mode = 'pause'; ent.timer = 0.6 + Math.random() * 2; }
              }
            } else if (ent.mode === 'hide') {
              fadeOut(0.45);
              if (ent.timer <= 0) ent.mode = 'pause';
            } else if (ent.timer <= 0) {
              fadeIn();
              if (env.caves.length && env.lit && Math.random() < 0.25) setTarget(ent, targetFor('cave', env, ent));
              else {
                const low = Math.random() < 0.5;
                setTarget(ent, { x: schoolCenterX(ent) + (Math.random() - 0.5) * 0.3, y: low ? floor : floor - 0.05 - Math.random() * 0.22, surface: low ? 'floor' : 'swim' });
              }
              ent.mode = 'move';
            } else fadeIn();
            break;
          }
          case 'hopper': {
            if (ent.mode === 'hop') {
              ent.surface = 'swim';
              if (stepToward(ent, 0.011, dt)) { ent.mode = 'perch'; ent.surface = ent.tSurface; ent.timer = 1.5 + Math.random() * 5; }
            } else if (ent.timer <= 0) {
              const k = pickSurface(env, { floor: 3, rock: 2 });
              const tg = targetFor(k, env, ent, 0.12);
              if (k === 'floor') tg.x = clampN(ent.nx + (Math.random() < 0.5 ? -1 : 1) * (0.04 + Math.random() * 0.1), 0.05, 0.95);
              setTarget(ent, tg);
              ent.mode = 'hop';
            } else ent.surface = ent.surface === 'swim' ? 'floor' : ent.surface;
            break;
          }
          case 'sifter': {
            ent.surface = 'floor';
            if (ent.mode === 'move') {
              fadeIn();
              if (stepToward(ent, 0.0013 * act, dt)) {
                if (env.lit && Math.random() < 0.15 && getSubstrate().id !== 'bare') { ent.mode = 'burrow'; ent.timer = 6 + Math.random() * 10; }
                else { ent.mode = 'sift'; ent.timer = 2 + Math.random() * 3; }
              }
            } else if (ent.mode === 'sift') {
              spawnPuff(ent, env);
              if (ent.timer <= 0) { ent.mode = 'pause'; ent.timer = 0.4; }
            } else if (ent.mode === 'burrow') {
              fadeOut(0.3);
              if (ent.timer <= 0) { ent.mode = 'pause'; ent.timer = 0.3; }
            } else {
              fadeIn();
              if (ent.timer <= 0) { setTarget(ent, targetFor('floor', env, ent, 0.25)); ent.mode = 'move'; }
            }
            break;
          }
          case 'lurker': {
            const snake = sp.shape === 'snakehead';
            if (ent.mode === 'breathe') {
              ent.surface = 'swim';
              if (stepToward(ent, 0.004, dt)) {
                if (ent.ty < surfNy() + 0.07) ent.ty = floor - 0.1;
                else { ent.mode = 'rest'; ent.timer = 3; }
              }
              break;
            }
            if (snake && Math.random() < 0.00015 * dt) { ent.mode = 'breathe'; ent.tx = ent.nx; ent.ty = surfNy() + 0.02; break; }
            if (ent.mode === 'move') {
              fadeIn();
              ent.surface = ent.ty >= floor - 0.01 ? 'floor' : 'swim';
              if (stepToward(ent, 0.001 * act, dt)) {
                ent.mode = ent.tHide ? 'hide' : 'rest';
                ent.timer = env.lit ? 10 + Math.random() * 20 : 2 + Math.random() * 4;
              }
            } else if (ent.mode === 'hide') {
              fadeOut(0.5);
              if (ent.timer <= 0) ent.mode = 'rest';
            } else if (ent.timer <= 0) {
              const k = pickSurface(env, env.lit ? { cave: 4, floor: 1 } : { floor: 4, cave: 0.3 });
              const tg = targetFor(k, env, ent, env.lit ? 0.15 : 0.45);
              if (snake && !tg.hide) { tg.y = floor - Math.random() * 0.3; tg.surface = tg.y >= floor - 0.01 ? 'floor' : 'swim'; }
              setTarget(ent, tg);
              ent.mode = 'move';
            }
            break;
          }
          case 'ambush': {
            ent.surface = 'swim';
            if (!ent.home) {
              const hd = env.hard.length ? env.hard[Math.floor(Math.random() * env.hard.length)] : null;
              ent.home = hd
                ? { x: clampN(hd.cx + (Math.random() < 0.5 ? -1 : 1) * hd.half * 1.2, 0.08, 0.92), y: clampN(hd.top + (floor - hd.top) * 0.4, 0.25, floor - 0.06) }
                : { x: 0.15 + Math.random() * 0.7, y: floor - 0.12 };
              ent.tx = ent.home.x; ent.ty = ent.home.y; ent.mode = 'return';
            }
            if (ent.mode === 'dart') {
              if (stepToward(ent, 0.009, dt)) { ent.mode = 'return'; ent.tx = ent.home.x; ent.ty = ent.home.y; }
            } else if (ent.mode === 'return') {
              if (stepToward(ent, 0.0015, dt)) { ent.mode = 'still'; ent.timer = 5 + Math.random() * 12; }
            } else if (ent.timer <= 0) {
              if (Math.random() < 0.6) {
                ent.mode = 'dart';
                ent.tx = clampN(ent.nx + (Math.random() - 0.5) * 0.4, 0.06, 0.94);
                ent.ty = clampN(ent.ny + (Math.random() - 0.5) * 0.2, 0.2, floor - 0.05);
              } else ent.home = null;
            } else {
              ent.ny += Math.sin(ent.phase * 0.5) * 0.00012 * dt;
            }
            break;
          }
          case 'shrimp':
          case 'crawler': {
            const cray = h === 'crawler';
            if (ent.mode === 'swimup') {
              ent.surface = 'swim';
              if (stepToward(ent, 0.003, dt)) { ent.mode = 'sink'; setTarget(ent, targetFor(pickSurface(env, { floor: 3, rock: 2 }), env, ent, 0.1)); }
              break;
            }
            if (ent.mode === 'sink') {
              ent.surface = 'swim';
              if (stepToward(ent, 0.0012, dt)) { ent.mode = 'pick'; ent.surface = ent.tSurface; ent.timer = 2 + Math.random() * 4; }
              break;
            }
            if (ent.mode === 'walk') {
              fadeIn();
              if (stepToward(ent, (cray ? 0.0009 : 0.0008) * act, dt)) {
                ent.surface = ent.tSurface;
                ent.mode = ent.tHide ? 'hide' : 'pick';
                ent.timer = ent.tHide ? 8 + Math.random() * 12 : 2 + Math.random() * 5;
              }
            } else if (ent.mode === 'hide') {
              fadeOut(0.55);
              if (ent.timer <= 0) ent.mode = 'pick';
            } else {
              fadeIn();
              if (ent.timer <= 0) {
                if (!cray && Math.random() < 0.15) {
                  ent.mode = 'swimup';
                  ent.tx = clampN(ent.nx + (Math.random() - 0.5) * 0.15, 0.05, 0.95);
                  ent.ty = Math.max(0.25, ent.ny - 0.12 - Math.random() * 0.2);
                } else {
                  const wts = cray ? (env.lit ? { floor: 2, cave: 4 } : { floor: 5, rock: 1, cave: 0.5 }) : { floor: 4, rock: 2, wall: 1 };
                  setTarget(ent, targetFor(pickSurface(env, wts), env, ent, 0.15));
                  ent.mode = 'walk';
                  ent.surface = (ent.surface === 'wallL' || ent.surface === 'wallR') ? 'swim' : 'floor';
                }
              }
            }
            break;
          }
          case 'snail': {
            const onWall = (s) => s === 'wallL' || s === 'wallR';
            if (ent.mode === 'crawl') {
              if (stepToward(ent, 0.00028 * Math.max(0.6, act), dt)) {
                if (ent.path && ent.path.length) {
                  const seg = ent.path.shift();
                  ent.tx = seg.x; ent.ty = seg.y; ent.surface = seg.travel;
                } else { ent.mode = 'graze'; ent.surface = ent.tSurface; ent.timer = 8 + Math.random() * 20; }
              }
            } else if (ent.timer <= 0) {
              const tg = targetFor(pickSurface(env, { floor: 2, wall: 3, rock: 2 }), env, ent, 0.25);
              const cur = ent.surface && ent.surface !== 'swim' ? ent.surface : 'floor';
              const path = [];
              if ((onWall(cur) && tg.surface !== cur) || (cur === 'rock' && tg.surface !== 'rock')) path.push({ x: ent.nx, y: floor, travel: cur });
              if (onWall(tg.surface) && tg.surface !== cur) path.push({ x: tg.x, y: floor, travel: 'floor' });
              if (tg.surface === 'rock') path.push({ x: tg.x, y: floor, travel: 'floor' });
              path.push({ x: tg.x, y: tg.y, travel: onWall(tg.surface) ? tg.surface : 'floor' });
              const first = path.shift();
              ent.tx = first.x; ent.ty = first.y; ent.surface = first.travel; ent.path = path;
              ent.tSurface = tg.surface;
              ent.mode = 'crawl';
            }
            break;
          }
          case 'turtle': {
            const bask = env.bask || [];
            // the tank, water level or basking land changed while it was climbing / basking → the old route no longer exists:
            // drop back into the water instead of walking a ramp that is not there
            const bSig = bask.map(b => (b.path || [[b.cx, b.top]]).map(q => q.map(v => v.toFixed(3)).join(',')).join(';')).join('|') + '|' + surfNy().toFixed(3);
            if (['climb', 'descend', 'basking'].includes(ent.mode) && ent._bSig && ent._bSig !== bSig) {
              ent.mode = 'swim'; ent.onRamp = false; ent.path = []; ent.baskPath = null; ent._bSig = null;
              ent.ny = Math.max(ent.ny, surfNy() + 0.05); ent.nx = clampN(ent.nx, 0.06, 0.94);
              ent.tx = ent.nx; ent.ty = surfNy() + 0.12; ent.alpha = 0.2;
            }
            if (ent.alpha < 1 && !['climb', 'descend'].includes(ent.mode)) fadeIn();
            if (ent.mode === 'climb' || ent.mode === 'descend') {
              fadeIn();
              ent.surface = ent.onRamp ? 'rock' : 'swim';
              const sp0 = ent.onRamp ? 0.0007 : 0.0016;            // slow, step-by-step on the ramp
              if (stepToward(ent, sp0 * Math.max(0.6, act), dt)) {
                if (ent.path && ent.path.length) {
                  const nxt = ent.path.shift();
                  ent.onRamp = true;
                  ent.tx = nxt[0]; ent.ty = nxt[1];
                } else if (ent.mode === 'climb') { ent.mode = 'basking'; ent.surface = 'rock'; ent.timer = 18 + Math.random() * 30; }
                else { ent.onRamp = false; ent.mode = 'swim'; ent.tx = clampN(ent.nx + (Math.random() - 0.5) * 0.3, 0.06, 0.94); ent.ty = surfNy() + 0.1 + Math.random() * Math.max(0.05, floor - surfNy() - 0.2); }
              }
              break;
            }
            if (ent.mode === 'basking') {
              ent.surface = 'rock';
              if (ent.timer <= 0 || !env.lit) {
                const back = (ent.baskPath || []).slice(0, -1).reverse();
                if (back.length) { ent.mode = 'descend'; ent.onRamp = true; ent.path = back.slice(1); ent.tx = back[0][0]; ent.ty = back[0][1]; }
                else { ent.mode = 'swim'; ent.tx = clampN(ent.nx + (Math.random() - 0.5) * 0.3, 0.06, 0.94); ent.ty = surfNy() + 0.1 + Math.random() * Math.max(0.05, floor - surfNy() - 0.2); }
              }
              break;
            }
            if (ent.mode === 'breathe') {
              ent.surface = 'swim';
              if (stepToward(ent, 0.003, dt)) { ent.mode = 'float'; ent.timer = 1.5 + Math.random() * 2.5; }
              break;
            }
            if (ent.mode === 'float') {
              ent.surface = 'swim';
              ent.ny = Math.max(surfNy() + 0.012, ent.ny + Math.sin(ent.phase * 0.6) * 0.0002 * dt);   // nose at the surface, shell in the water
              if (ent.timer <= 0) { ent.mode = 'swim'; ent.tx = clampN(ent.nx + (Math.random() - 0.5) * 0.4, 0.06, 0.94); ent.ty = floor - 0.02 - Math.random() * Math.max(0.05, floor - surfNy() - 0.1); }
              break;
            }
            if (ent.mode === 'swim') {
              ent.surface = 'swim';
              if (stepToward(ent, (sp.flippers ? 0.0022 : 0.0015) * Math.max(0.5, act), dt)) {
                if (ent.ty >= floor - 0.03) { ent.mode = 'rest'; ent.surface = 'floor'; ent.timer = 3 + Math.random() * 8; }
                else { ent.mode = 'swim'; ent.tx = clampN(ent.nx + (Math.random() - 0.5) * 0.2, 0.06, 0.94); ent.ty = floor; }
              }
              break;
            }
            if (ent.mode === 'walk') {
              ent.surface = 'floor';
              if (stepToward(ent, 0.0008 * act, dt)) { ent.mode = 'rest'; ent.timer = 2 + Math.random() * 6; }
              break;
            }
            ent.surface = 'floor';
            if (ent.ny < floor - 0.03) { ent.mode = 'swim'; ent.tx = ent.nx; ent.ty = floor; break; }
            if (ent.timer <= 0) {
              const r = Math.random();
              const baskP = (sp.bask || 0) * (env.lit ? 1 : 0);
              if (bask.length && r < baskP) {
                const b = bask[Math.floor(Math.random() * bask.length)];
                ent._bSig = bSig;
                if (b.path && b.path.length) {
                  ent.baskPath = b.path.map(q => q.slice());
                  ent.path = ent.baskPath.slice(1).map(q => q.slice());
                  ent.tx = ent.baskPath[0][0]; ent.ty = ent.baskPath[0][1]; ent.onRamp = false;
                } else { ent.baskPath = null; ent.path = []; ent.tx = clampN(b.cx + (Math.random() - 0.5) * b.half * 0.6, 0.04, 0.96); ent.ty = b.top; }
                ent.mode = 'climb';
              } else if (r < baskP + 0.25) { ent.mode = 'breathe'; ent.tx = clampN(ent.nx + (Math.random() - 0.5) * 0.2, 0.06, 0.94); ent.ty = surfNy() + 0.02; }
              else if (r < baskP + 0.6) { ent.mode = 'swim'; ent.tx = clampN(ent.nx + (Math.random() - 0.5) * 0.6, 0.06, 0.94); ent.ty = floor - 0.05 - Math.random() * Math.max(0.05, floor - surfNy() - 0.12); }
              else { ent.mode = 'walk'; ent.tx = clampN(ent.nx + (Math.random() - 0.5) * 0.3, 0.06, 0.94); ent.ty = floor; }
            }
            break;
          }
          case 'walker': {
            if (ent.mode === 'swim') {
              ent.surface = 'swim';
              if (stepToward(ent, 0.0012, dt)) { ent.mode = 'sink'; ent.tx = clampN(ent.nx + (Math.random() - 0.5) * 0.1, 0.05, 0.95); ent.ty = floor; }
              break;
            }
            if (ent.mode === 'sink') {
              if (stepToward(ent, 0.0007, dt)) { ent.mode = 'rest'; ent.surface = 'floor'; ent.timer = 4 + Math.random() * 8; }
              break;
            }
            ent.surface = 'floor';
            if (ent.mode === 'walk') {
              if (stepToward(ent, 0.0007 * act, dt)) { ent.mode = 'rest'; ent.timer = 3 + Math.random() * 10; }
            } else if (ent.timer <= 0) {
              if (Math.random() < 0.2) { ent.mode = 'swim'; ent.tx = clampN(ent.nx + (Math.random() - 0.5) * 0.4, 0.08, 0.92); ent.ty = 0.3 + Math.random() * 0.3; }
              else { setTarget(ent, targetFor('floor', env, ent, 0.25)); ent.mode = 'walk'; }
            }
            break;
          }
          default: break;
        }

        // ---- pose: tilt / squash / fin-beat speed ----
        const moving = ['move', 'walk', 'hop', 'dart', 'return', 'gulp', 'swimup', 'sink', 'swim', 'breathe', 'crawl', 'feed', 'climb', 'descend'].includes(ent.mode);
        let tTilt = 0;
        const surf = ent.surface;
        if (surf === 'wallL' || surf === 'wallR') { ent.facing = surf === 'wallL' ? -1 : 1; tTilt = -Math.PI / 2; }
        else if ((ent.mode === 'climb' || ent.mode === 'descend') && ent.onRamp) {
          const ddx = Math.abs((ent.tx - ent.nx) * 1.6), ddy = ent.ty - ent.ny;   // tilt along the ramp slope
          tTilt = Math.max(-0.85, Math.min(0.85, Math.atan2(ddy, Math.max(0.004, ddx))));
        }
        else if (ent.mode === 'gulp' || ent.mode === 'breathe' || ent.mode === 'swimup') tTilt = ent.ty < ent.ny ? -0.75 : 0.5;
        else if (ent.mode === 'root' || ent.mode === 'sift') tTilt = 0.32 + Math.sin(ent.phase * 4) * 0.06;
        else if (ent.mode === 'feed') tTilt = (h === 'cory' || h === 'sifter') ? 0.3 : 0.06;
        else if (ent.mode === 'perch') tTilt = -0.12;
        ent.tilt = (ent.tilt || 0) + (tTilt - (ent.tilt || 0)) * Math.min(1, 0.12 * dt);
        ent.squash = ent.mode === 'side' ? 0.5 : 1;
        ent.phaseRate = moving ? 1 : (ent.mode === 'pick' || ent.mode === 'graze' ? 0.6 : 0.3);
        if (ent.mode === 'pick' || ent.mode === 'rest' && h === 'sucker') {
          ent.jx = Math.sin(ent.phase * 3) * 0.0008;
        } else ent.jx = 0;
      }

      // ---- droppings: every animal poops now and then, by size and species; they sink, drift in the current, then settle into the mulm
      const POOP_COL = { herbivore: '#6b7a3a', carnivore: '#5a4330', omnivore: '#6b5338' };   // a shade lighter than real so it reads against dark water
      function poopKind(sp) {
        if (sp.cat === 'turtle' || sp.shape === 'turtle' || sp.shape === 'axolotl') return 'blob';
        if (sp.shape === 'shrimp') return 'dot';
        if (sp.shape === 'snail') return 'pellets';
        return 'string';
      }
      // eating fills the gut; 30 s – 2 min later the fish passes it (more when it ate more)
      function eatFood(ent) {
        ent.gut = Math.min(4, (ent.gut || 0) + 1);
        if (!(ent.digest > 0)) ent.digest = 1800 + Math.random() * 5400;   // frames at 60 fps
      }
      function spawnPoop(ent, big) {
        const sp = ent.sp, dims = getTankDims();
        const f = Math.max(0.2, fishSizeFrac(sp, fishAgeOf(ent.key, 0)));
        const kind = poopKind(sp);
        const per = { string: 0.17, blob: 0.15, pellets: 0.1, dot: 0.06 }[kind];
        const cm = f * sp.sizeCm * per * (big ? 1.15 : 0.75) * (0.85 + Math.random() * 0.3);
        const sick = state.fishSick?.[ent.key];
        const q = { nx: ent.nx, ny: ent.ny, vy: kind === 'string' ? 0.00045 : 0.0008, kind, cm, life: 1, rot: 0, seed: Math.random() * 6,
          col: sick ? '#d6d3d1' : (POOP_COL[sp.diet] || POOP_COL.omnivore), tw: dims.w || 60, th: dims.h || 40 };
        if (kind === 'string' && !isInvert(sp)) { q.ent = ent; q.hold = 120 + Math.random() * 200; q.grow = 0; }   // trails from the vent for a few seconds
        placeAtVent(q, ent);
        state._poops.push(q);
        return q;
      }
      function placeAtVent(q, ent) {
        const f = Math.max(0.2, fishSizeFrac(ent.sp, fishAgeOf(ent.key, 0)));
        const lenN = f * ent.sp.sizeCm / q.tw;
        const face = ent.facing < 0 ? -1 : 1;
        q.face = face;
        q.nx = ent.nx + (ent.jx || 0) - face * lenN * 0.2;   // the vent: under the belly, just ahead of the anal fin
        q.ny = ent.ny + lenN * (q.tw / q.th) * 0.15;
      }
      function updatePoops(dt, floorNy) {
        if (!state._poops) state._poops = [];
        const P = state._poops;
        if (!state.previewDays && state.entities.length) {
          const lit = state.computed.isLightActuallyOn;
          state.entities.forEach(ent => {
            const sp = ent.sp;
            if (ent.ny < surfNy() + 0.02 || ent.alpha === 0) return;   // basking on the dock or hidden in a cave
            if (ent.gut > 0) {
              ent.digest -= dt * (lit ? 1 : 0.6);
              if (ent.digest <= 0 && P.length < 60) { spawnPoop(ent, true); ent.gut--; ent.digest = ent.gut ? 900 + Math.random() * 1800 : 0; }
              return;
            }
            // between meals now and then too, by size and how messy the species is
            const f = fishSizeFrac(sp, fishAgeOf(ent.key, 0));
            const rate = (1 / 10800) * wasteMult(sp) * Math.sqrt(Math.max(0.3, f * sp.sizeCm / 5));
            if (P.length < 40 && Math.random() < rate * dt * (lit ? 1 : 0.5)) spawnPoop(ent, false);
          });
        }
        P.forEach(q => {
          if (q.ent) {                       // still hanging from the fish
            if (!state.entities.includes(q.ent) || q.ent.ny < surfNy() + 0.02) q.ent = null;
            else {
              q.hold -= dt; q.grow = Math.min(1, q.grow + dt / 90);
              placeAtVent(q, q.ent);
              q.ny = Math.max(surfNy() + 0.01, Math.min(floorNy - 0.004, q.ny));
              q.rot = q.face * (0.55 + Math.sin(q.ent.phase * 0.7 + q.seed) * 0.25);   // trails back and sways with the swimming
              if (q.hold <= 0) { q.ent = null; q.grow = 1; }
              return;
            }
          }
          if (q.ny < floorNy - 0.006) {
            const fw = flowAt(q.nx, q.ny);
            q.ny = Math.min(floorNy - 0.004, q.ny + (q.vy + fw.vy * 0.0016) * dt);
            q.nx += (Math.sin(performance.now() * 0.002 + q.seed) * 0.00012 + fw.vx * 0.0016) * dt;
            q.rot += (Math.sin(performance.now() * 0.003 + q.seed) * 0.004 - q.rot * 0.01) * dt;
            if (q.nx < 0.01 || q.nx > 0.99) { q.nx = Math.max(0.01, Math.min(0.99, q.nx)); }
          } else {                           // on the bottom: lies there a while, then works into the mulm
            q.ny = Math.min(q.ny, floorNy - 0.004); q.settled = true;
            q.rot += (Math.PI / 2 * (q.seed > 3 ? 1 : -1) - q.rot) * 0.05 * dt;   // strings lie down flat
            q.life -= 0.0011 * dt;
          }
        });
        state._poops = P.filter(q => q.life > 0 && q.ny > 0);
      }
      // shrimp & snails pick over fresh droppings on the bottom
      function nearestPoop(ent, range) {
        let best = null, bd = range;
        (state._poops || []).forEach(q => {
          if (!q.settled || (q.by && q.by !== ent.key)) return;
          const d = Math.hypot(q.nx - ent.nx, q.ny - ent.ny);
          if (d < bd) { bd = d; best = q; }
        });
        return best;
      }
      function drawPoops(ctx, tank, hanging = false) {
        const P = state._poops; if (!P || !P.length) return;
        P.forEach(q => {
          if (!!q.ent !== hanging) return;   // ones still hanging from a fish are drawn over it
          const r = Math.max(1.1, q.cm / q.tw * tank.w) * (q.ent ? 0.35 + 0.65 * q.grow : 1);   // real size against the tank
          const x = tank.x + q.nx * tank.w, y = tank.y + q.ny * tank.h;
          ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, q.life * 1.6)) * 0.88;
          ctx.translate(x, y); ctx.rotate(q.rot); ctx.fillStyle = q.col; ctx.strokeStyle = q.col;
          if (q.kind === 'string') {          // a thin string; anchored at the top while it still hangs from the fish
            const top = q.ent ? 0 : -r * 0.5;
            ctx.lineCap = 'round'; ctx.lineWidth = Math.max(0.9, r * 0.16);
            ctx.beginPath(); ctx.moveTo(0, top); ctx.bezierCurveTo(r * 0.18, top + r * 0.35, -r * 0.18, top + r * 0.65, r * 0.05, top + r); ctx.stroke();
          } else if (q.kind === 'blob') {
            ctx.beginPath(); ctx.ellipse(0, 0, r * 0.5, r * 0.3, 0, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.ellipse(r * 0.38, r * 0.12, r * 0.26, r * 0.18, 0.4, 0, Math.PI * 2); ctx.fill();
          } else if (q.kind === 'pellets') {
            for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse((i - 1) * r * 0.4, (i % 2) * r * 0.2, Math.max(0.7, r * 0.2), Math.max(0.5, r * 0.13), 0.5, 0, Math.PI * 2); ctx.fill(); }
          } else { ctx.beginPath(); ctx.arc(0, 0, Math.max(0.7, r * 0.3), 0, Math.PI * 2); ctx.fill(); }
          ctx.restore();
        });
      }
      // ---- mulm on the substrate: drawn from the detritus level, collecting toward the corners and behind the hardscape
      const DET_SEED = (() => { let x = 7654321; const r = () => ((x = (x * 16807) % 2147483647) / 2147483647); return Array.from({ length: 180 }, () => [r(), r(), r(), r()]); })();
      function drawDetritus(ctx, tank) {
        const D = state.detritus || 0;
        if (D < 2) return;
        const k = Math.min(1, D / 100);
        const bare = getSubstrate().id === 'bare';
        const top = bare ? tank.y + tank.h - 3 : tank.y + ((state._floorNy ?? 0.9) - 0.008) * tank.h;
        const band = bare ? 3 : Math.min(7, tank.h * 0.02);
        const sc = Math.max(0.8, tank.w / 600);
        ctx.save();
        if (D > 25) {   // a brown film over the substrate once it gets dirty
          ctx.fillStyle = `rgba(122, 96, 58, ${Math.min(0.45, (D - 25) / 120)})`;
          ctx.fillRect(tank.x, top - 1, tank.w, band + 1);
        }
        const n = Math.round(DET_SEED.length * Math.min(1, k * 1.6));
        for (let i = 0; i < n; i++) {
          const [rx, ry, rs, rc] = DET_SEED[i];
          const u = rc < 0.4 ? rx : (rx < 0.5 ? Math.pow(rx * 2, 1.9) * 0.5 : 1 - Math.pow((1 - rx) * 2, 1.9) * 0.5);   // most of it ends up along the walls
          const x = tank.x + 2 + u * (tank.w - 4);
          const y = top - 1.5 + ry * band;
          const r = (0.9 + rs * 1.8) * sc * (0.7 + k * 0.6);
          ctx.fillStyle = rc > 0.75 ? 'rgba(104, 112, 58, 0.8)' : `rgba(${118 + Math.round(rs * 34)}, ${90 + Math.round(rs * 24)}, ${52 + Math.round(rs * 14)}, 0.85)`;
          ctx.beginPath(); ctx.ellipse(x, y, r * 1.3, r * 0.6, 0, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }

      function updateEntities(dt) {
        const env = benthicEnv();
        const floorNy = env.floor;
        const hasBenthic = state.entities.some(e => HABIT_BY_SHAPE[e.sp.shape]);

        state.pellets.forEach(p => {
          if (p.ny < floorNy - 0.01) {
            p.ny += p.vy * dt;
            p.nx += Math.sin(performance.now() * 0.004 + p.ny * 20) * 0.0003 * dt;
          } else p.ny = floorNy;
        });

        state.particles.forEach(pt => {
          pt.nx += pt.vx * dt;
          pt.ny += pt.vy * dt;
          pt.vy += 0.00007 * dt;
          pt.life -= 0.02 * dt;
        });
        state.particles = state.particles.filter(pt => pt.life > 0 && pt.ny < floorNy + 0.01);
        updatePoops(dt, state._floorNy ?? floorNy);   // droppings rest on top of the sand, they don't sink in like a burrowing loach

        state.entities.forEach(ent => {
          const sp = ent.sp;
          ent.habit = HABIT_BY_SHAPE[sp.shape] || null;
          ent.phase += 0.09 * dt * (ent.phaseRate ?? 1) * (ent.wiggle ?? 1);
          if (ent.habit) {
            updateBenthic(ent, env, dt);
            return;
          }
          ent.alpha = 1;
          ent.tilt = 0;
          ent.squash = 1;
          ent.phaseRate = 1;
          const nightSlow = env.lit ? 1 : 0.45;

          let targetPellet = null;
          let minDist = 0.35;
          state.pellets.forEach(p => {
            if (hasBenthic && p.ny >= floorNy - 0.03) return;   // sunk food is left to the bottom dwellers
            const d = Math.hypot(p.nx - ent.nx, p.ny - ent.ny);
            if (d < minDist) { minDist = d; targetPellet = p; }
          });

          if (targetPellet) {
            const desired = Math.atan2(targetPellet.ny - ent.ny, targetPellet.nx - ent.nx);
            ent.angle += Math.sin(desired - ent.angle) * 0.14 * dt;
            if (minDist < 0.025) {
              const idx = state.pellets.indexOf(targetPellet);
              if (idx >= 0) { state.pellets.splice(idx, 1); eatFood(ent); }
            }
          } else {
            if (Math.random() < 0.04 * dt) ent.turnRate = (Math.random() - 0.5) * 0.065;
            ent.angle += ent.turnRate * dt;
            if (sp.schooling) {
              let avgSin = 0, avgCos = 0, neighbors = 0;
              state.entities.forEach(other => {
                if (other !== ent && other.sp.id === sp.id && Math.hypot(other.nx - ent.nx, other.ny - ent.ny) < 0.16) {
                  avgSin += Math.sin(other.angle);
                  avgCos += Math.cos(other.angle);
                  neighbors++;
                }
              });
              if (neighbors > 0) ent.angle += Math.sin(Math.atan2(avgSin / neighbors, avgCos / neighbors) - ent.angle) * 0.04 * dt;
            }
          }

          // in the pump's stream: stream fish turn to face it (rheotaxis), gentle-water fish turn away, everyone gets pushed a little
          const fw = flowAt(ent.nx, ent.ny);
          if (fw.s > 0.03) {
            const pref = sp.flowPref === 'high' ? 1 : (sp.flowPref === 'low' ? -1 : 0);
            if (!targetPellet) {
              const up = Math.atan2(-fw.vy, -fw.vx);
              if (pref > 0) ent.angle += Math.sin(up - ent.angle) * 0.07 * Math.min(1, fw.s) * dt;
              else if (pref < 0) { const w = state._wave; ent.angle += Math.sin(Math.atan2(ent.ny - w.ny, ent.nx - w.nx) + (Math.random() < 0.5 ? 0.8 : -0.8) - ent.angle) * 0.04 * dt; }
            }
          } else if (sp.flowPref === 'high' && state._wave && Math.random() < 0.003 * dt) {
            const w = state._wave;   // stream fish drift back toward the current now and then
            ent.angle = Math.atan2(w.ny + w.dy * 0.15 - ent.ny, w.nx + w.dx * 0.2 - ent.nx);
          }
          const susc = sp.flowPref === 'high' ? 0.35 : (sp.flowPref === 'low' ? 1 : 0.6);
          const pulse = 0.78 + 0.28 * Math.sin(ent.phase);
          const sk = state.fishSick?.[ent.key];
          const spd = ent.speed * (targetPellet ? 1 : nightSlow) * (sk ? 1 - 0.55 * Math.min(1, sk.sev) : 1);   // sick fish hang about and swim slowly
          const vx = Math.cos(ent.angle) * spd * pulse * dt;
          const vy = Math.sin(ent.angle) * spd * 0.65 * pulse * dt + Math.sin(ent.phase * 0.6) * 0.00035 * dt;
          ent.nx += vx + fw.vx * 0.0011 * susc * dt;
          ent.ny += vy + fw.vy * 0.0011 * susc * dt;
          if (ent.nx < 0.07) { ent.nx = 0.07; ent.angle = Math.atan2(Math.sin(ent.angle), Math.abs(Math.cos(ent.angle))); }
          else if (ent.nx > 0.93) { ent.nx = 0.93; ent.angle = Math.atan2(Math.sin(ent.angle), -Math.abs(Math.cos(ent.angle))); }
          const minY = surfNy() + 0.08, maxY = floorNy - 0.06;
          if (ent.ny < minY) { ent.ny = minY; ent.angle = Math.atan2(Math.abs(Math.sin(ent.angle)), Math.cos(ent.angle)); }
          else if (ent.ny > maxY) { ent.ny = maxY; ent.angle = Math.atan2(-Math.abs(Math.sin(ent.angle)), Math.cos(ent.angle)); }
          if (Math.abs(vx) > 0.00005) ent.facing = vx >= 0 ? 1 : -1;
        });
      }

      // =========================================================================
      // 9. 2D ARTWORK — REALISTIC ILLUSTRATIONS (fish · invertebrates · plants · hardscape)
      // =========================================================================
      function hexToRgb(hex) {
        let hx = String(hex || '#888888').replace('#', '');
        if (hx.length === 3) hx = hx.split('').map(c => c + c).join('');
        const n = parseInt(hx, 16);
        return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      function mixColor(a, b, k, alpha = 1) {
        const A = hexToRgb(a), B = hexToRgb(b);
        const c = A.map((v, i) => Math.round(v + (B[i] - v) * k));
        return `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${alpha})`;
      }
      const shade = (hex, k, alpha = 1) => (k >= 0 ? mixColor(hex, '#ffffff', k, alpha) : mixColor(hex, '#000000', -k, alpha));
      function seededRandom(seed) {
        let h = 2166136261;
        const str = String(seed);
        for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
        let a = h >>> 0;
        return () => {
          a = (a + 0x6D2B79F5) | 0;
          let q = Math.imul(a ^ (a >>> 15), 1 | a);
          q = (q + Math.imul(q ^ (q >>> 7), 61 | q)) ^ q;
          return ((q ^ (q >>> 14)) >>> 0) / 4294967296;
        };
      }

      // Body-plan corrections so each species gets a fitting silhouette
      const FISH_SHAPE_FIX = {
        kr_mandarin: 'perch', kr_ssogari: 'perch', kr_paradise_fish: 'gourami', kr_crucian: 'crucian',
        kr_loach: 'weatherloach', kr_mud_minnow: 'weatherloach', kr_oil_shiner: 'weatherloach', kr_sand_loach: 'gudgeon',
        kr_goby: 'goby', kr_goby_rhinogobius: 'goby', kr_snakehead: 'snakehead',
        kr_false_gudgeon: 'gudgeon', kr_spined_loach: 'weatherloach', kr_eight_barbel_loach: 'weatherloach', kr_muddy_loach: 'weatherloach', kr_dark_sleeper: 'sleeper',
        kr_microphysogobio: 'gudgeon', kr_koreocobitis: 'weatherloach', kr_longbody_loach: 'weatherloach', kr_niwaella: 'weatherloach', kr_spotted_sleeper: 'sleeper', kr_dark_goby: 'goby',
        tr_ramirezi: 'cichlid', tr_apisto_cacatuoides: 'cichlid', tr_cherry_barb: 'barb', wn_us_flagfish: 'platy'
      };
      SPECIES.forEach(sp => { if (FISH_SHAPE_FIX[sp.id]) sp.shape = FISH_SHAPE_FIX[sp.id]; });

      const FISH_PATTERN = {
        tr_neon: 'neon', tr_cardinal: 'cardinal', tr_rummynose: 'rummy', tr_green_neon: 'greenneon', tr_black_neon: 'blackneon',
        tr_harlequin: 'harlequin', tr_zebra_danio: 'zebra', tr_tiger_barb: 'tiger', tr_clown_loach: 'clown', tr_platy: 'mickey',
        tr_cory_panda: 'panda', tr_cory_sterbai: 'spots_light', tr_pygmy_cory: 'lateral', tr_ancistrus: 'spots_light',
        tr_otocinclus: 'darkstripe', tr_sae: 'darkstripe', tr_cherry_barb: 'darkstripe', tr_pearl_gourami: 'pearl',
        tr_dwarf_gourami: 'gourami_bars', tr_ramirezi: 'ram', tr_bolivian_ram: 'ram', tr_congo_tetra: 'congo',
        tr_white_cloud: 'whitecloud', tr_chili_rasbora: 'chili', tr_discus: 'discus', tr_pea_puffer: 'puffer',
        tr_endlers_guppy: 'endler', tr_guppy_tuxedo: 'tuxedo', tr_guppy_tuxedo_blue: 'tuxedo', tr_guppy_cobra: 'cobra', tr_guppy_koi: 'koi', tr_guppy_monkey_banana: 'glassbelly',
        tr_guppy_japan_blue: 'metal_blue', tr_guppy_platinum: 'metal_white', tr_guppy_leopard: 'spots_dark', tr_guppy_pairi: 'koi', tr_kribensis: 'krib', tr_apisto_cacatuoides: 'apisto', tr_ember: '', tr_lemon_tetra: '',
        wn_us_flagfish: 'flag', wn_mm_cpd: 'spots_light', wn_us_rainbow_shiner: 'rainbow', wn_eu_minnow: 'lateral',
        kr_shiri: 'shiri', kr_pale_chub: 'chub', kr_dark_chub: 'darkstripe', kr_dace: 'lateral', kr_gudgeon: 'darkstripe',
        kr_false_dace: 'lateral', kr_opsariichthys: 'chub', kr_slender_gudgeon: 'lateral', kr_striped_gudgeon: 'darkstripe', kr_dwarf_minnow: 'lateral', kr_spined_loach: 'cobitis', kr_longbody_loach: 'cobitis', kr_oil_shiner: 'cobitis', kr_koreocobitis: 'cobitis_big', kr_niwaella: 'bands', kr_sand_loach: 'cobitis', kr_microphysogobio: 'cobitis', kr_eight_barbel_loach: 'darkstripe', kr_spotted_sleeper: 'saddle',
        tr_cory_hastatus: 'hastatus', tr_cory_habrosus: 'darkstripe', tr_cory_albino: '', tr_cory_peppered: 'spots_dark', tr_penguin: 'hockey', tr_diamond_tetra: 'pearl', tr_headtail: 'headtail', tr_black_skirt: 'skirt', tr_threadfin: '', tr_blueeye: '', tr_apisto_agassizii: 'apisto', tr_redtail_shark: '', tr_yoyo: 'bands', kr_false_gudgeon: 'mottled', kr_dark_sleeper: 'mottled', kr_medaka: '', wn_jp_medaka_youkihi: '',
        tr_glowlight: 'glowline', tr_black_phantom: 'phantom', tr_serpae: 'phantom', tr_bleeding_heart: 'heart', tr_xray: 'lateral',
        tr_espei: 'harlequin', tr_odessa_barb: 'odessa', tr_gold_barb: 'spots_dark', tr_rosy_barb: 'spots_dark', tr_leopard_danio: 'spots_dark',
        tr_neon_rainbow: 'lateral', tr_boesemani: 'boesemani', tr_sparkling_gourami: 'pearl', tr_killi_gardneri: 'redspots',
        tr_dalmatian_molly: 'spots_dark', tr_cory_julii: 'leopard', tr_cory_bronze: '', tr_hillstream: 'mottled', tr_glass_catfish: '',
        tr_electric_yellow: '', tr_oscar: 'oscar', tr_flowerhorn: 'oscar', tr_ryukin: '', tr_ranchu: ''
      };
      const FISH_PATTERN_BY_SHAPE = { bitterling: 'bitterling', danio: 'lateral', loach: 'mottled', weatherloach: 'mottled', gudgeon: 'mottled', goby: 'mottled', sleeper: 'mottled', perch: 'mottled', catfish: 'mottled', snakehead: 'mottled', carp: '', crucian: '' };

      const FISH_PROFILES = {
        tetra:      { depth: 0.34, belly: 1.0, tail: 'fork', tailLen: 0.24, dorsal: 0.55, anal: 0.45, adipose: true },
        danio:      { depth: 0.25, belly: 0.95, tail: 'fork', tailLen: 0.24, dorsal: 0.4, anal: 0.42 },
        bitterling: { depth: 0.40, belly: 1.0, tail: 'fork', tailLen: 0.22, dorsal: 0.55, anal: 0.5 },
        barb:       { depth: 0.46, belly: 1.0, tail: 'fork', tailLen: 0.22, dorsal: 0.6, anal: 0.42 },
        carp:       { depth: 0.40, belly: 1.0, tail: 'fork', tailLen: 0.24, dorsal: 0.4, anal: 0.35, dorsalLong: true, barbels: true },
        goldfish:   { depth: 0.62, belly: 1.1, tail: 'twin', tailLen: 0.5, dorsal: 0.65, anal: 0.35, wen: true },
        guppy:      { depth: 0.27, belly: 1.08, tail: 'delta', tailLen: 0.45, dorsal: 0.5, anal: 0.25 },
        platy:      { depth: 0.40, belly: 1.05, tail: 'round', tailLen: 0.22, dorsal: 0.55, anal: 0.3 },
        swordtail:  { depth: 0.32, belly: 1.0, tail: 'sword', tailLen: 0.24, dorsal: 0.6, anal: 0.3 },
        betta:      { depth: 0.30, belly: 1.0, tail: 'halfmoon', tailLen: 0.55, dorsal: 1.1, anal: 1.25, dorsalLong: true, analLong: true },
        gourami:    { depth: 0.46, belly: 1.0, tail: 'round', tailLen: 0.24, dorsal: 0.45, anal: 0.55, analLong: true, feelers: true },
        cichlid:    { depth: 0.38, belly: 1.0, tail: 'round', tailLen: 0.24, dorsal: 0.6, anal: 0.55, dorsalLong: true },
        perch:      { depth: 0.34, belly: 1.0, tail: 'round', tailLen: 0.22, dorsal: 0.6, anal: 0.45, dorsalLong: true, bigMouth: true },
        discus:     { depth: 0.92, belly: 1.0, tail: 'round', tailLen: 0.18, dorsal: 0, anal: 0, skirt: true },
        puffer:     { depth: 0.56, belly: 1.15, tail: 'round', tailLen: 0.2, dorsal: 0.25, anal: 0.25, bigEye: true },
        cory:       { depth: 0.44, belly: 0.75, tail: 'fork', tailLen: 0.22, dorsal: 0.85, anal: 0.3, adipose: true, barbels: true, armored: true, flatBelly: true, snoutDown: true, peakFwd: true },
        pleco:      { depth: 0.30, belly: 0.6, tail: 'fork', tailLen: 0.24, dorsal: 0.85, anal: 0.2, dorsalLong: true, flatBelly: true },
        loach:      { depth: 0.27, belly: 0.85, tail: 'fork', tailLen: 0.2, dorsal: 0.45, anal: 0.3, barbels: true, snoutDown: true },
        weatherloach: { depth: 0.14, belly: 0.95, tail: 'round', tailLen: 0.13, dorsal: 0.35, anal: 0.3, barbels: 'many' },
        gudgeon:    { depth: 0.2, belly: 0.7, tail: 'fork', tailLen: 0.22, dorsal: 0.6, anal: 0.3, barbels: true, flatBelly: true, snoutDown: true },
        goby:       { depth: 0.25, belly: 0.85, tail: 'round', tailLen: 0.2, dorsal: 0.45, anal: 0.35, twoDorsal: true, bigHead: true, flatBelly: true, eyeTop: true },
        catfish:    { depth: 0.22, belly: 1.0, tail: 'round', tailLen: 0.16, dorsal: 0.25, anal: 0.35, analLong: true, barbels: 'long' },
        crucian:    { depth: 0.44, belly: 1.0, tail: 'fork', tailLen: 0.24, dorsal: 0.42, anal: 0.32, dorsalLong: true },
        sleeper:    { depth: 0.27, belly: 0.9, tail: 'round', tailLen: 0.2, dorsal: 0.4, anal: 0.35, twoDorsal: true, bigHead: true, bigMouth: true, flatBelly: true, eyeTop: true },
        snakehead:  { depth: 0.21, belly: 1.0, tail: 'round', tailLen: 0.16, dorsal: 0.3, anal: 0.3, dorsalLong: true, analLong: true }
      };

      // =========================================================================
      // TURTLES — basking lamps, drawing
      // =========================================================================
      const BASK_LAMPS = [
        { id: 'none', name: { ko: '거북 램프 없음', en: 'No turtle lamp', ja: 'カメ用ランプなし' }, watts: 0, uvb: false, heat: false },
        { id: 'bask_spot', name: { ko: '일광욕 스팟 램프 50W (UVB 없음)', en: 'Basking spot lamp 50W (no UVB)', ja: 'バスキングスポット 50W（UVBなし）' }, watts: 50, uvb: false, heat: true },
        { id: 'bask_spot_uvb', name: { ko: '스팟 50W + UVB T5 형광등 8W', en: 'Spot 50W + UVB T5 tube 8W', ja: 'スポット50W＋UVB T5 8W' }, watts: 58, uvb: true, heat: true },
        { id: 'bask_mvb', name: { ko: 'UVB 일체형 메탈할라이드 35W', en: 'All-in-one UVB metal halide 35W', ja: 'UVB一体型メタハラ 35W' }, watts: 35, uvb: true, heat: true }
      ];
      // water surface in normalised tank height (full = 0.08); turtle tanks are usually filled only part-way
      const surfNy = () => 1 - 0.92 * Math.max(0.4, Math.min(1, state.waterLevel ?? 1));
      const getBaskLamp = () => BASK_LAMPS.find(b => b.id === state.baskLampId) || BASK_LAMPS[0];
      const BASK_IDS = new Set(['tt_float_dock', 'tt_cork', 'tt_topper']);
      const TOP_IDS = new Set(['tt_topper']);
      const SIDE_IDS = new Set(['tt_float_dock', 'tt_topper']);   // fixed to the left or right glass
      const FLOAT_IDS = new Set(['tt_float_dock', 'tt_cork']);
      const isTurtleSp = (s) => s && s.cat === 'turtle';
      // highest water level that keeps a turtle on a floating/side dock from reaching the rim
      function safeTurtleLevel(list) {
        if (!list.length || !state.hardscapeItems.some(it => FLOAT_IDS.has(it.id))) return 1;
        const dims = getTankDims();
        const need = Math.max(...list.map(t => t.sizeCm)) * 1.2 + 3;   // rim must be ≥ 1.2× shell above the dock
        const lvl = (dims.h - need) / (dims.h * 0.92);
        return Math.max(0.4, Math.min(1, Math.floor(lvl * 20) / 20));
      }
      const dockGapCm = () => Math.round(getTankDims().h * surfNy() - 3);
      const hasBaskSpot = () => state.hardscapeItems.some(it => BASK_IDS.has(it.id));
      const turtleStock = () => Object.entries(state.stockCounts).filter(([, n]) => n > 0).map(([id]) => SPECIES.find(s => s.id === id)).filter(isTurtleSp);

      function drawTurtleHardscape(ctx, id, w, h, rnd) {
        const lw = Math.max(0.6, w * 0.012);
        const speckle = (n, x0, y0, ww, hh, col, r0 = 0.006, r1 = 0.016) => {
          ctx.fillStyle = col;
          for (let i = 0; i < n; i++) { ctx.beginPath(); ctx.arc(x0 + rnd() * ww, y0 + rnd() * hh, w * (r0 + rnd() * (r1 - r0)), 0, Math.PI * 2); ctx.fill(); }
        };
        const grad = (y0, y1, a, b) => { const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
        if (id === 'tt_float_dock') {
          // commercial floating dock: textured platform at the waterline with a ribbed ramp sloping into the water
          const topY = -h * 0.42, slabB = -h * 0.1;
          ctx.save(); ctx.beginPath(); ctx.rect(-w, -h, w * 2, h * 2); ctx.clip();
          // ramp (behind the slab edge)
          ctx.fillStyle = grad(-h * 0.3, h * 0.5, '#b8a37a', '#6f6046');
          ctx.beginPath();
          ctx.moveTo(w * 0.08, topY + h * 0.06); ctx.lineTo(w * 0.22, topY + h * 0.02);
          ctx.lineTo(w * 0.5, h * 0.46); ctx.lineTo(w * 0.34, h * 0.5); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = 'rgba(50, 40, 25, 0.6)'; ctx.lineWidth = lw; ctx.stroke();
          ctx.strokeStyle = 'rgba(60, 48, 30, 0.55)';
          for (let k = 1; k < 7; k++) { const t = k / 7; ctx.beginPath(); ctx.moveTo(w * (0.08 + t * 0.26), topY + h * 0.06 + t * (h * 0.94 - topY - h * 0.5 + h * 0.5)); ctx.lineTo(w * (0.22 + t * 0.28), topY + h * 0.02 + t * (h * 0.44 - topY)); ctx.stroke(); }
          // pontoon under the platform (darker, below the waterline)
          ctx.fillStyle = 'rgba(70, 60, 42, 0.95)';
          ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(-w * 0.46, slabB - h * 0.04, w * 0.56, h * 0.22, h * 0.08); else ctx.rect(-w * 0.46, slabB - h * 0.04, w * 0.56, h * 0.22); ctx.fill();
          // platform slab
          ctx.fillStyle = grad(topY, slabB, '#e3d5b0', '#9c8a62');
          ctx.beginPath();
          ctx.moveTo(-w * 0.5, topY + h * 0.08);
          ctx.quadraticCurveTo(-w * 0.5, topY, -w * 0.42, topY);
          ctx.lineTo(w * 0.18, topY);
          ctx.quadraticCurveTo(w * 0.24, topY, w * 0.22, topY + h * 0.08);
          ctx.lineTo(w * 0.16, slabB); ctx.lineTo(-w * 0.48, slabB); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = 'rgba(60, 48, 30, 0.7)'; ctx.lineWidth = lw; ctx.stroke();
          ctx.fillStyle = 'rgba(255, 250, 235, 0.35)'; ctx.fillRect(-w * 0.44, topY + h * 0.02, w * 0.6, h * 0.04);
          speckle(26, -w * 0.46, topY + h * 0.06, w * 0.62, slabB - topY - h * 0.08, 'rgba(90, 74, 48, 0.55)');
          // suction cups on the back glass
          ctx.fillStyle = 'rgba(226, 232, 240, 0.6)';
          [-w * 0.38, -w * 0.1].forEach(x => { ctx.beginPath(); ctx.ellipse(x, slabB + h * 0.12, w * 0.03, h * 0.07, 0, 0, Math.PI * 2); ctx.fill(); });
          ctx.restore();
        } else if (id === 'tt_cork') {
          // curved cork-bark slab floating at the surface
          const t = -h * 0.44, th = h * 0.3;
          ctx.fillStyle = grad(t, t + h * 0.7, '#9a6a3c', '#4a2c14');
          ctx.beginPath();
          ctx.moveTo(-w * 0.5, t + h * 0.5);
          for (let i = 0; i <= 12; i++) { const x = -w * 0.5 + (i / 12) * w; const y = t + h * 0.5 - Math.sin((i / 12) * Math.PI) * h * 0.5 + (rnd() - 0.5) * h * 0.06; ctx.lineTo(x, y); }
          ctx.lineTo(w * 0.42, t + h * 0.62);
          for (let i = 12; i >= 0; i--) { const x = -w * 0.42 + (i / 12) * w * 0.84; const y = t + h * 0.62 - Math.sin((i / 12) * Math.PI) * (h * 0.5 - th); ctx.lineTo(x, y); }
          ctx.closePath(); ctx.fill();
          ctx.strokeStyle = 'rgba(30, 16, 6, 0.75)'; ctx.lineWidth = lw; ctx.stroke();
          // deep bark furrows + light ridges
          ctx.save(); ctx.clip();
          for (let i = 0; i < 16; i++) {
            const x = -w * 0.48 + rnd() * w * 0.96, len = h * (0.18 + rnd() * 0.3);
            ctx.strokeStyle = 'rgba(28, 14, 4, 0.8)'; ctx.lineWidth = Math.max(0.6, w * (0.008 + rnd() * 0.01));
            ctx.beginPath(); ctx.moveTo(x, t + h * 0.02); ctx.bezierCurveTo(x + (rnd() - 0.5) * w * 0.05, t + len * 0.4, x + (rnd() - 0.5) * w * 0.05, t + len * 0.7, x + (rnd() - 0.5) * w * 0.04, t + len); ctx.stroke();
          }
          speckle(30, -w * 0.48, t, w * 0.96, h * 0.4, 'rgba(214, 170, 120, 0.4)', 0.004, 0.012);
          ctx.restore();
        } else if (id === 'tt_topper') {
          // clear acrylic basking box hung on the rim, filled with sand, ramp down into the water
          const bx0 = -w * 0.5, bx1 = w * 0.22, top = -h * 0.5, floorB = -h * 0.12;
          // box body (frosted acrylic back panel: a rim light behind it reads as behind the box)
          ctx.fillStyle = 'rgba(30, 41, 59, 0.55)';
          ctx.fillRect(bx0, top, bx1 - bx0, floorB - top);
          ctx.fillStyle = 'rgba(226, 232, 240, 0.14)';
          ctx.fillRect(bx0, top, bx1 - bx0, floorB - top);
          // sand inside
          ctx.fillStyle = grad(floorB - h * 0.1, floorB, '#e7d7a8', '#b89e62');
          ctx.fillRect(bx0 + w * 0.01, floorB - h * 0.1, bx1 - bx0 - w * 0.02, h * 0.1);
          speckle(30, bx0, floorB - h * 0.1, bx1 - bx0, h * 0.1, 'rgba(120, 100, 60, 0.5)', 0.004, 0.009);
          // acrylic edges + rim hooks
          ctx.strokeStyle = 'rgba(241, 245, 249, 0.85)'; ctx.lineWidth = Math.max(0.8, w * 0.01);
          ctx.strokeRect(bx0, top, bx1 - bx0, floorB - top);
          ctx.fillStyle = 'rgba(241, 245, 249, 0.85)';
          ctx.fillRect(bx0 - w * 0.02, top, w * 0.04, h * 0.05); ctx.fillRect(bx1 - w * 0.02, top, w * 0.04, h * 0.05);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.18)'; ctx.fillRect(bx0 + w * 0.03, top + h * 0.03, w * 0.04, floorB - top - h * 0.16);
        } else if (id === 'tt_hide') {
          ctx.fillStyle = '#6f4220';
          ctx.beginPath(); ctx.ellipse(0, h * 0.42, w * 0.48, h * 0.85, 0, Math.PI, 0); ctx.fill();
          ctx.fillStyle = '#0b0f16';
          ctx.beginPath(); ctx.ellipse(0, h * 0.44, w * 0.3, h * 0.55, 0, Math.PI, 0); ctx.fill();
          ctx.strokeStyle = 'rgba(196, 140, 84, 0.5)'; ctx.lineWidth = lw;
          for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(0, h * 0.42, w * (0.36 + i * 0.025), h * (0.62 + i * 0.05), 0, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke(); }
        }
      }

      // side-view turtle facing right; sp.dome = shell height ratio
      function drawTurtle(ctx, sp, w, h, phase) {
        const L = Math.max(6, Math.min(w / 1.02, h / 0.55));
        const S = L * 0.64;              // shell length
        const dome = (sp.dome || 0.26) * L;
        const cx = -L * 0.06;
        const skin = sp.finColor || '#6b7280';
        const shell = sp.color || '#4b5563';
        const stripe = sp.stripe || '#fde047';
        const lw = Math.max(0.5, L * 0.012);
        const paddle = Math.sin(phase) * 0.45;
        const limb = (x, y, len, ang, wide) => {
          ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
          ctx.fillStyle = skin;
          ctx.beginPath();
          if (wide) { ctx.ellipse(len * 0.5, 0, len * 0.6, L * 0.05, 0, 0, Math.PI * 2); }
          else { ctx.ellipse(len * 0.45, 0, len * 0.5, L * 0.04, 0, 0, Math.PI * 2); }
          ctx.fill();
          ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = lw; ctx.stroke();
          ctx.restore();
        };
        // back legs + tail
        limb(cx - S * 0.34, dome * 0.1, L * 0.16, 2.3 + paddle, sp.flippers);
        ctx.fillStyle = skin;
        if (sp._marks?.longTail) { ctx.beginPath(); ctx.moveTo(cx - S * 0.47, dome * 0.0); ctx.quadraticCurveTo(cx - S * 0.66, dome * 0.08, cx - S * 0.8, dome * 0.24); ctx.lineTo(cx - S * 0.45, dome * 0.2); ctx.closePath(); ctx.fill(); }   // males: long, thick tail
        else { ctx.beginPath(); ctx.moveTo(cx - S * 0.48, dome * 0.05); ctx.lineTo(cx - S * 0.62, dome * 0.18); ctx.lineTo(cx - S * 0.46, dome * 0.16); ctx.closePath(); ctx.fill(); }
        // neck + head
        const neckLen = sp.longNeck ? L * 0.34 : L * 0.12;
        const hx = cx + S * 0.5 + neckLen, hy = -dome * 0.05 + Math.sin(phase * 0.5) * L * 0.01;
        ctx.strokeStyle = skin; ctx.lineWidth = L * (sp.longNeck ? 0.07 : 0.1); ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(cx + S * 0.38, dome * 0.02); ctx.quadraticCurveTo(cx + S * 0.5 + neckLen * 0.5, -dome * 0.18, hx - L * 0.04, hy); ctx.stroke();
        ctx.fillStyle = skin;
        ctx.beginPath();
        if (sp.flatHead) { ctx.moveTo(hx - L * 0.06, hy - L * 0.04); ctx.lineTo(hx + L * 0.14, hy - L * 0.01); ctx.lineTo(hx + L * 0.14, hy + L * 0.02); ctx.lineTo(hx - L * 0.06, hy + L * 0.05); ctx.closePath(); }
        else ctx.ellipse(hx, hy, L * 0.085, L * 0.06, 0, 0, Math.PI * 2);
        ctx.fill();
        if (sp.pigNose) { ctx.beginPath(); ctx.ellipse(hx + L * 0.085, hy + L * 0.005, L * 0.03, L * 0.028, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#1f2937'; ctx.beginPath(); ctx.arc(hx + L * 0.105, hy, L * 0.007, 0, Math.PI * 2); ctx.fill(); }
        // head stripes / ear spot
        ctx.strokeStyle = stripe; ctx.lineWidth = Math.max(0.6, L * 0.012);
        if (!sp.flatHead) {
          ctx.beginPath(); ctx.moveTo(hx - L * 0.09, hy + L * 0.01); ctx.lineTo(hx + L * 0.03, hy + L * 0.02); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(hx - L * 0.1, hy - L * 0.025); ctx.lineTo(hx + L * 0.01, hy - L * 0.03); ctx.stroke();
        }
        if (sp.earSpot) { ctx.fillStyle = sp.earSpot; ctx.beginPath(); ctx.ellipse(hx - L * 0.035, hy - L * 0.005, L * 0.03, L * 0.014, 0, 0, Math.PI * 2); ctx.fill(); }
        drawFishEye(ctx, hx + L * 0.035, hy - L * 0.015, Math.max(0.8, L * 0.016), '#facc15');
        // front legs (behind shell edge)
        limb(cx + S * 0.3, dome * 0.12, L * (sp.flippers ? 0.24 : 0.17), 0.9 - paddle, sp.flippers);
        if (sp._marks?.claws) {   // males of some species: long front claws for courtship
          const a = 0.9 - paddle, len = L * 0.17, ex = cx + S * 0.3 + Math.cos(a) * len * 0.95, ey = dome * 0.12 + Math.sin(a) * len * 0.95;
          ctx.strokeStyle = '#f5f5f4'; ctx.lineWidth = Math.max(0.5, L * 0.008); ctx.lineCap = 'round';
          for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ex + Math.cos(a + i * 0.25) * L * 0.07, ey + Math.sin(a + i * 0.25) * L * 0.07); ctx.stroke(); }
        }
        // plastron
        ctx.fillStyle = sp.belly || '#d6c48a';
        ctx.beginPath(); ctx.ellipse(cx, dome * 0.08, S * 0.46, dome * 0.16, 0, 0, Math.PI * 2); ctx.fill();
        // carapace
        const g = ctx.createLinearGradient(0, -dome, 0, dome * 0.1);
        g.addColorStop(0, shade(shell, 0.18)); g.addColorStop(1, shade(shell, -0.25));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(cx - S * 0.5, dome * 0.06);
        if (sp.keel) { ctx.quadraticCurveTo(cx - S * 0.4, -dome * 0.9, cx, -dome); ctx.quadraticCurveTo(cx + S * 0.4, -dome * 0.9, cx + S * 0.5, dome * 0.06); }
        else ctx.bezierCurveTo(cx - S * 0.46, -dome * 1.25, cx + S * 0.46, -dome * 1.25, cx + S * 0.5, dome * 0.06);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = lw; ctx.stroke();
        // scutes
        ctx.save(); ctx.clip();
        ctx.strokeStyle = shade(shell, -0.45, 0.8); ctx.lineWidth = Math.max(0.5, L * 0.01);
        ctx.beginPath(); ctx.ellipse(cx, dome * 0.06, S * 0.42, dome * 0.85, 0, Math.PI, 0); ctx.stroke();
        [-0.18, 0.02, 0.22].forEach(k => { ctx.beginPath(); ctx.moveTo(cx + S * k, -dome * 1.1); ctx.lineTo(cx + S * (k - 0.04), dome * 0.05); ctx.stroke(); });
        if (sp.map) { ctx.strokeStyle = 'rgba(253, 224, 71, 0.55)'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(cx + S * (-0.35 + i * 0.13), -dome * 0.45, L * 0.04, 0, Math.PI * 1.4); ctx.stroke(); } }
        if (sp.rings) { ctx.strokeStyle = 'rgba(17, 24, 39, 0.55)'; for (let i = 0; i < 4; i++) { const x = cx + S * (-0.3 + i * 0.2); for (let r = 1; r <= 3; r++) { ctx.beginPath(); ctx.ellipse(x, -dome * 0.55, L * 0.018 * r, dome * 0.07 * r, 0, 0, Math.PI * 2); ctx.stroke(); } } }
        if (sp.spots) { ctx.fillStyle = 'rgba(30, 22, 14, 0.6)'; for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.arc(cx + S * (-0.42 + Math.abs(Math.sin(i * 7.1)) * 0.84), -dome * (0.15 + Math.abs(Math.sin(i * 3.3)) * 0.7), L * 0.012, 0, Math.PI * 2); ctx.fill(); } }
        if (sp.rough) { ctx.fillStyle = shade(shell, -0.4, 0.6); for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(cx + S * (-0.25 + i * 0.25), -dome * 0.8, L * 0.035, 0, Math.PI * 2); ctx.fill(); } }
        ctx.restore();
        if (sp.redRim) { ctx.strokeStyle = 'rgba(220, 38, 38, 0.85)'; ctx.lineWidth = Math.max(0.8, L * 0.016); ctx.beginPath(); ctx.moveTo(cx - S * 0.5, dome * 0.04); ctx.lineTo(cx + S * 0.5, dome * 0.04); ctx.stroke(); }
        // shine
        ctx.fillStyle = 'rgba(255,255,255,0.12)';
        ctx.beginPath(); ctx.ellipse(cx - S * 0.08, -dome * 0.7, S * 0.22, dome * 0.12, -0.1, 0, Math.PI * 2); ctx.fill();
      }

      function drawFishIllustration(ctx, sp, w, h, phase = 0) {
        const shape = sp.shape || 'tetra';
        ctx.save();
        if (shape === 'turtle') drawTurtle(ctx, sp, w, h, phase);
        else if (shape === 'shrimp' || shape === 'crayfish') drawCrustacean(ctx, sp, w, h, phase);
        else if (shape === 'snail') drawSnail(ctx, sp, w, h, phase);
        else if (shape === 'axolotl') drawAxolotl(ctx, sp, w, h, phase);
        else if (shape === 'angel') drawAngelfish(ctx, sp, w, h, phase);
        else if (shape === 'eel') drawEelLoach(ctx, sp, w, h, phase);
        else if (shape === 'pleco') drawSuckerCat(ctx, sp, w, h, phase);
        else drawBonyFish(ctx, sp, w, h, phase);
        ctx.restore();
      }

      function drawFishEye(ctx, x, y, r, ring) {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = ring;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x + r * 0.08, y, r * 0.64, 0, Math.PI * 2);
        ctx.fillStyle = '#05070d';
        ctx.fill();
        if (r > 1.4) {
          ctx.beginPath();
          ctx.arc(x - r * 0.2, y - r * 0.28, r * 0.24, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
          ctx.fill();
        }
      }

      function drawBonyFish(ctx, sp, w, h, phase) {
        const prof = sp._prof || (sp.prof ? Object.assign({}, FISH_PROFILES[sp.shape], sp.prof) : null) || FISH_PROFILES[sp.shape] || FISH_PROFILES.tetra;
        const tailH = { halfmoon: 2.6, delta: 1.9, twin: 1.7, sword: 1.2 }[prof.tail] || 1.0;
        const finExt = 1 + (prof.dorsal || 0) * 0.95 + (prof.anal || 0) * 0.85;
        const yExt = prof.depth * Math.max(finExt, tailH + 0.1) * (prof.skirt ? 1.15 : 1) + (prof.feelers ? 0.25 : 0);
        const xExt = 1 + prof.tailLen * (prof.tail === 'sword' ? 2.0 : 1.08) + (prof.barbels === 'long' ? 0.12 : 0);
        const L = Math.max(4, Math.min(w / xExt, h / yExt));
        const D = prof.depth * L;
        const pd = D * (prof.depth > 0.7 ? 0.2 : 0.34);
        const nx = 0.5 * L, pX = -0.5 * L;
        const b = prof.belly || 1;
        const body = sp.color || '#94a3b8';
        const fin = sp.finColor || body;
        const detail = L >= 26;
        const rnd = seededRandom(sp.id);
        const sway = Math.sin(phase) * 0.16;
        const lw = Math.max(0.5, L * 0.012);
        ctx.translate((prof.tailLen * L) / 2, ((prof.anal || 0) * 0.85 - (prof.dorsal || 0) * 0.95) * D * 0.22);

        const peakX = prof.bigHead ? 0.2 * L : (prof.peakFwd ? 0.12 * L : 0.05 * L);
        const noseY = prof.snoutDown ? D * 0.26 : D * 0.06;
        const bodyPath = () => {
          ctx.beginPath();
          ctx.moveTo(nx, noseY);
          ctx.bezierCurveTo(nx - (prof.snoutDown ? 0.06 * L : 0), -D * 0.3, peakX + 0.26 * L, -D * 0.5, peakX, -D * 0.5);
          ctx.bezierCurveTo(peakX - 0.26 * L, -D * 0.5, pX + 0.14 * L, -pd * 0.6, pX, -pd / 2);
          ctx.lineTo(pX, pd / 2);
          if (prof.flatBelly) {
            ctx.bezierCurveTo(pX + 0.2 * L, pd * 0.7, -0.1 * L, D * 0.44, 0.15 * L, D * 0.44);
            ctx.quadraticCurveTo(nx - 0.04 * L, D * 0.44, nx, noseY);
          } else {
            ctx.bezierCurveTo(pX + 0.14 * L, pd * 0.6, -0.12 * L, D * 0.5 * b, 0.08 * L, D * 0.5 * b);
            ctx.bezierCurveTo(0.3 * L, D * 0.5 * b, nx, D * 0.32, nx, noseY);
          }
          ctx.closePath();
        };
        const finStyle = (a = 0.78) => mixColor(fin, body, 0.12, a);
        const fillFin = (a) => { ctx.fillStyle = finStyle(a); ctx.fill(); };
        const pattern = sp._plain ? '' : (FISH_PATTERN[sp.id] ?? FISH_PATTERN_BY_SHAPE[sp.shape] ?? '');   // female & young guppies have no male spots

        // ---- tail (behind body) ----
        ctx.save();
        ctx.translate(pX + 0.02 * L, 0);
        ctx.rotate(sway);
        const TL = prof.tailLen * L;
        const H = D * tailH;
        const tg = ctx.createLinearGradient(0, 0, -TL * 1.1, 0);
        tg.addColorStop(0, finStyle(0.92));
        tg.addColorStop(1, finStyle(0.5));
        ctx.fillStyle = tg;
        ctx.beginPath();
        if (prof.tail === 'round') {
          ctx.moveTo(0, -pd * 0.45);
          ctx.bezierCurveTo(-TL * 0.5, -H * 0.5, -TL * 1.05, -H * 0.42, -TL * 1.05, 0);
          ctx.bezierCurveTo(-TL * 1.05, H * 0.42, -TL * 0.5, H * 0.5, 0, pd * 0.45);
        } else if (prof.tail === 'delta') {
          ctx.moveTo(0, -pd * 0.45);
          ctx.lineTo(-TL, -H * 0.5);
          ctx.quadraticCurveTo(-TL * 1.12, 0, -TL, H * 0.5);
          ctx.lineTo(0, pd * 0.45);
        } else if (prof.tail === 'halfmoon') {
          ctx.moveTo(0, -pd * 0.5);
          ctx.bezierCurveTo(-TL * 0.25, -H * 0.52, -TL * 0.85, -H * 0.56, -TL, -H * 0.3);
          ctx.quadraticCurveTo(-TL * 1.14, 0, -TL, H * 0.3);
          ctx.bezierCurveTo(-TL * 0.85, H * 0.56, -TL * 0.25, H * 0.52, 0, pd * 0.5);
        } else if (prof.tail === 'twin') {
          ctx.moveTo(0, -pd * 0.4);
          ctx.bezierCurveTo(-TL * 0.4, -H * 0.6, -TL * 1.1, -H * 0.55, -TL, -H * 0.12);
          ctx.quadraticCurveTo(-TL * 0.7, 0, -TL, H * 0.12);
          ctx.bezierCurveTo(-TL * 1.1, H * 0.55, -TL * 0.4, H * 0.6, 0, pd * 0.4);
        } else {
          ctx.moveTo(0, -pd * 0.45);
          ctx.quadraticCurveTo(-TL * 0.4, -H * 0.3, -TL, -H * 0.5);
          ctx.quadraticCurveTo(-TL * 0.5, 0, -TL, H * 0.5);
          ctx.quadraticCurveTo(-TL * 0.4, H * 0.3, 0, pd * 0.45);
        }
        ctx.closePath();
        ctx.fill();
        ctx.save();
        ctx.clip();   // spots and fin rays stay inside the tail outline (females and young have a shorter, rounder tail)
        if (pattern === 'rummy') {
          ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
          [-1, 0, 1].forEach(k => {
            ctx.beginPath();
            ctx.moveTo(0, k * pd * 0.3 - pd * 0.06);
            ctx.lineTo(-TL * 0.95, k * H * 0.34 - H * 0.06);
            ctx.lineTo(-TL * 0.95, k * H * 0.34 + H * 0.06);
            ctx.lineTo(0, k * pd * 0.3 + pd * 0.06);
            ctx.fill();
          });
        }
        if (sp.shape === 'guppy' && detail && sp.id !== 'kr_medaka') {
          const tl = sp.tail || 'grass';
          if (tl === 'grass' || tl === 'leopard') {          // grass: fine speckles; leopard: bold dark spots
            const big = tl === 'leopard';
            for (let k = 0; k < (big ? 12 : 22); k++) {
              ctx.beginPath();
              ctx.arc(-TL * (0.2 + rnd() * 0.75), (rnd() - 0.5) * H * 0.8, Math.max(0.6, L * (big ? 0.03 : 0.013)), 0, Math.PI * 2);
              ctx.fillStyle = big ? 'rgba(30, 20, 10, 0.75)' : (k % 2 ? shade(fin, -0.45, 0.7) : 'rgba(15, 23, 42, 0.5)');
              ctx.fill();
            }
          } else if (tl === 'mosaic') {                      // mosaic: dark net over the base of the tail
            ctx.fillStyle = 'rgba(15, 23, 42, 0.6)';
            for (let k = 0; k < 10; k++) { ctx.beginPath(); ctx.ellipse(-TL * (0.15 + rnd() * 0.5), (rnd() - 0.5) * H * 0.6, TL * 0.09, H * 0.06, rnd() * 3, 0, Math.PI * 2); ctx.fill(); }
          } else if (tl === 'cobra') {                       // cobra: wavy stripes across the tail
            ctx.strokeStyle = 'rgba(20, 40, 12, 0.65)'; ctx.lineWidth = Math.max(0.7, L * 0.015);
            for (let k = 0; k < 6; k++) { const x0 = -TL * (0.15 + k * 0.14); ctx.beginPath(); for (let t = 0; t <= 6; t++) { const y = -H * 0.5 + t * H / 6, x = x0 + Math.sin(t + k) * TL * 0.03; if (t) ctx.lineTo(x, y); else ctx.moveTo(x, y); } ctx.stroke(); }
          }
          // 'solid': one clean colour
        }
        if (detail) {
          ctx.strokeStyle = shade(fin, -0.35, 0.32);
          ctx.lineWidth = lw * 0.6;
          for (let k = -4; k <= 4; k++) {
            ctx.beginPath();
            ctx.moveTo(0, k * pd * 0.08);
            ctx.lineTo(-TL * 0.95, (k / 4) * H * 0.42);
            ctx.stroke();
          }
        }
        ctx.restore();
        if (prof.tail === 'sword') {
          ctx.beginPath();
          ctx.moveTo(-TL * 0.3, pd * 0.35);
          ctx.lineTo(-TL * 2.0, H * 0.42);
          ctx.lineTo(-TL * 0.6, H * 0.5);
          ctx.closePath();
          ctx.fillStyle = finStyle(0.92);
          ctx.fill();
          ctx.strokeStyle = 'rgba(15, 23, 42, 0.75)';
          ctx.lineWidth = lw * 1.3;
          ctx.beginPath();
          ctx.moveTo(-TL * 0.55, H * 0.49);
          ctx.lineTo(-TL * 2.0, H * 0.43);
          ctx.stroke();
        }
        ctx.restore();

        // ---- dorsal / anal / pelvic fins ----
        ctx.beginPath();
        if (prof.dorsalLong) {
          ctx.moveTo(0.18 * L, -D * 0.47);
          ctx.bezierCurveTo(0.06 * L, -D * (0.5 + prof.dorsal), -0.3 * L, -D * (0.5 + prof.dorsal * 1.05), pX - (sp.shape === 'betta' ? 0.14 * L : 0), -pd * 0.5 - D * prof.dorsal * 0.35);
          ctx.lineTo(pX + 0.06 * L, -pd * 0.55);
        } else if (prof.twoDorsal) {
          ctx.moveTo(0.12 * L, -D * 0.48);
          ctx.quadraticCurveTo(0.04 * L, -D * (0.5 + prof.dorsal), -0.04 * L, -D * 0.47);
          ctx.moveTo(-0.08 * L, -D * 0.45);
          ctx.quadraticCurveTo(-0.2 * L, -D * (0.5 + prof.dorsal * 0.9), -0.3 * L, -D * 0.36);
        } else if (prof.dorsal > 0) {
          ctx.moveTo(0.14 * L, -D * 0.48);
          ctx.quadraticCurveTo(0.02 * L, -D * (0.5 + prof.dorsal * 1.05), -0.11 * L, -D * (0.5 + prof.dorsal));
          ctx.lineTo(-0.16 * L, -D * 0.44);
        }
        ctx.closePath();
        fillFin(0.8);

        ctx.beginPath();
        if (prof.analLong) {
          ctx.moveTo(0.14 * L, D * 0.47 * b);
          ctx.bezierCurveTo(0.0, D * (0.5 + prof.anal), -0.3 * L, D * (0.5 + prof.anal * 1.05), pX - (sp.shape === 'betta' ? 0.14 * L : 0), pd * 0.5 + D * prof.anal * 0.4);
          ctx.lineTo(pX + 0.05 * L, pd * 0.55);
        } else if (prof.anal > 0 && !sp._marks?.gono) {
          ctx.moveTo(-0.02 * L, D * 0.47 * b);
          ctx.quadraticCurveTo(-0.1 * L, D * (0.5 + prof.anal), -0.22 * L, D * (0.48 + prof.anal * 0.9));
          ctx.lineTo(pX + 0.12 * L, pd * 0.6);
        }
        ctx.closePath();
        fillFin(0.75);

        ctx.beginPath();
        ctx.moveTo(0.18 * L, D * 0.44 * b);
        ctx.lineTo(0.06 * L, D * (0.5 * b + 0.32));
        ctx.lineTo(0.03 * L, D * 0.46 * b);
        ctx.closePath();
        fillFin(0.7);
        if (prof.feelers) {
          ctx.strokeStyle = finStyle(0.85);
          ctx.lineWidth = lw * 1.1;
          ctx.beginPath();
          ctx.moveTo(0.16 * L, D * 0.45);
          ctx.quadraticCurveTo(-0.05 * L, D * 0.95 + Math.sin(phase) * D * 0.05, -0.42 * L, D * 0.85);
          ctx.stroke();
        }
        if (prof.adipose) {
          ctx.beginPath();
          ctx.ellipse(pX + 0.12 * L, -pd * 0.66, 0.035 * L, 0.018 * L, -0.3, 0, Math.PI * 2);
          fillFin(0.85);
        }
        if (prof.skirt) {
          ctx.save();
          ctx.scale(1.06, 1.14);
          bodyPath();
          const sg = ctx.createRadialGradient(0, 0, D * 0.3, 0, 0, D * 0.6);
          sg.addColorStop(0, finStyle(0.95));
          sg.addColorStop(1, mixColor(fin, '#0f172a', 0.2, 0.85));
          ctx.fillStyle = sg;
          ctx.fill();
          ctx.restore();
        }

        // ---- body ----
        bodyPath();
        const g = ctx.createLinearGradient(0, -D / 2, 0, D / 2);
        g.addColorStop(0, shade(body, -0.34));
        g.addColorStop(0.38, body);
        g.addColorStop(0.78, shade(body, 0.22));
        g.addColorStop(1, shade(body, 0.5));
        ctx.fillStyle = g;
        ctx.fill();

        ctx.save();
        bodyPath();
        ctx.clip();
        drawFishPattern(ctx, sp, pattern, { L, D, pd, nx, pX, rnd, detail, lw });
        if (detail) {
          const s = Math.max(2.2, L * 0.05);
          ctx.strokeStyle = prof.armored ? shade(body, -0.45, 0.18) : 'rgba(255, 255, 255, 0.09)';
          ctx.lineWidth = lw * 0.6;
          if (prof.armored) {
            for (let x = 0.24 * L; x > pX; x -= s * 1.1) {
              ctx.beginPath();
              ctx.moveTo(x, 0);
              ctx.lineTo(x + s * 0.45, -D * 0.5);
              ctx.moveTo(x, 0);
              ctx.lineTo(x + s * 0.45, D * 0.5);
              ctx.stroke();
            }
            ctx.beginPath();
            ctx.moveTo(0.3 * L, 0);
            ctx.lineTo(pX, 0);
            ctx.stroke();
          } else if (sp.shape !== 'puffer' && sp.shape !== 'discus') {
            let row = 0;
            for (let y = -D * 0.5; y < D * 0.5; y += s * 0.8, row++) {
              for (let x = pX + s; x < 0.28 * L; x += s) {
                ctx.beginPath();
                ctx.arc(x + (row % 2) * s * 0.5, y, s * 0.55, Math.PI / 2, Math.PI * 1.5);
                ctx.stroke();
              }
            }
          }
        }
        const sh = ctx.createLinearGradient(0, -D * 0.5, 0, D * 0.15);
        sh.addColorStop(0, 'rgba(255, 255, 255, 0)');
        sh.addColorStop(0.6, 'rgba(255, 255, 255, 0.16)');
        sh.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = sh;
        ctx.fillRect(pX, -D * 0.5, L, D * 0.65);
        ctx.restore();

        bodyPath();
        ctx.strokeStyle = shade(body, -0.5, 0.45);
        ctx.lineWidth = lw;
        ctx.stroke();
        if (sp._marks) drawSexMarks(ctx, sp._marks, { L, D, b, lw, bodyPath, fin, body });

        // ---- head details ----
        if (prof.wen) {
          ctx.fillStyle = mixColor('#f97316', '#dc2626', 0.45, 0.95);
          for (let k = 0; k < 9; k++) {
            ctx.beginPath();
            ctx.arc(0.28 * L + (rnd() - 0.4) * 0.18 * L, -D * 0.36 + (rnd() - 0.5) * D * 0.25, 0.045 * L, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.strokeStyle = shade(body, -0.45, 0.55);
        ctx.lineWidth = lw;
        ctx.beginPath();
        ctx.moveTo(0.28 * L, -D * 0.32);
        ctx.quadraticCurveTo(0.2 * L, 0, 0.28 * L, D * 0.34 * b);
        ctx.stroke();
        if (detail) {
          ctx.save();
          ctx.translate(0.22 * L, D * 0.12);
          ctx.rotate(0.5 + Math.sin(phase * 1.7) * 0.2);
          ctx.beginPath();
          if (sp.dumbo) ctx.ellipse(-0.12 * L, 0.02 * L, 0.17 * L, 0.08 * L, 0, 0, Math.PI * 2);   // dumbo ear: big pectoral fins
          else ctx.ellipse(-0.06 * L, 0, 0.08 * L, 0.035 * L, 0, 0, Math.PI * 2);
          ctx.fillStyle = finStyle(sp.dumbo ? 0.85 : 0.45);
          ctx.fill();
          ctx.restore();
        }
        const er = Math.max(0.9, L * 0.042 * (prof.bigEye ? 1.7 : 1));
        const ex = (prof.bigHead ? 0.34 : 0.37) * L;
        const ey = -D * (prof.eyeTop ? 0.32 : (prof.armored || prof.flatBelly ? 0.2 : (prof.depth > 0.7 ? 0.05 : 0.1)));
        const ring = sp.id === 'tr_rummynose' || sp.id === 'tr_cardinal' ? '#ef4444' : mixColor(body, '#e7e5e4', 0.6);
        drawFishEye(ctx, ex, ey, er, sp.redEye ? '#fecdd3' : ring);
        if (sp.redEye) { ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(ex + er * 0.08, ey, er * 0.6, 0, Math.PI * 2); ctx.fill(); }   // albino: red eye
        ctx.strokeStyle = shade(body, -0.55, 0.7);
        ctx.lineWidth = lw;
        ctx.beginPath();
        ctx.moveTo(nx, noseY + D * 0.02);
        ctx.lineTo(nx - L * (prof.bigMouth ? 0.12 : 0.05), noseY + D * (prof.bigMouth ? 0.1 : 0.05));
        ctx.stroke();
        if (prof.barbels) {
          const long = prof.barbels === 'long';
          ctx.strokeStyle = shade(body, 0.35, 0.85);
          ctx.lineWidth = lw * 0.8;
          const pairs = prof.barbels === 'many' ? [[0.0, 0.16], [0.08, 0.13], [0.16, 0.1]] : [[0.0, long ? 0.42 : 0.14], [0.1, long ? 0.28 : 0.1]];
          pairs.forEach(([dy, len]) => {
            ctx.beginPath();
            ctx.moveTo(nx - L * 0.02, noseY + D * dy);
            ctx.quadraticCurveTo(nx + L * len * 0.6, noseY + D * (dy + 0.25), nx + L * len * 0.3, noseY + D * (dy + 0.6));
            ctx.stroke();
          });
        }
        if (sp.id === 'tr_ancistrus' && detail) {
          ctx.strokeStyle = shade(body, -0.2, 0.9);
          ctx.lineWidth = lw * 0.8;
          for (let k = 0; k < 6; k++) {
            const bx = nx - L * 0.04 - k * L * 0.025;
            const by = -D * 0.12 - k * D * 0.035;
            ctx.beginPath();
            ctx.moveTo(bx, by);
            ctx.lineTo(bx + L * 0.03, by - L * 0.05);
            ctx.stroke();
          }
        }
      }

      function drawFishPattern(ctx, sp, pat, g) {
        const { L, D, pd, nx, pX, rnd } = g;
        const body = sp.color || '#94a3b8';
        const rect = (x0, x1, y0, y1, fill) => { ctx.fillStyle = fill; ctx.fillRect(Math.min(x0, x1), y0, Math.abs(x1 - x0), y1 - y0); };
        const dots = (n, fill, rMin, rMax, yMin = -0.5, yMax = 0.5) => {
          for (let i = 0; i < n; i++) {
            ctx.beginPath();
            ctx.arc(pX + rnd() * L * 0.85, D * (yMin + rnd() * (yMax - yMin)), L * (rMin + rnd() * (rMax - rMin)), 0, Math.PI * 2);
            ctx.fillStyle = fill;
            ctx.fill();
          }
        };
        const bars = (xs, width, fill) => xs.forEach(x => rect(x * L - width * L / 2, x * L + width * L / 2, -D, D, fill));
        const glowBand = (x0, x1, y0, y1, c0, c1) => {
          const gr = ctx.createLinearGradient(x0, 0, x1, 0);
          gr.addColorStop(0, c0);
          gr.addColorStop(1, c1);
          ctx.save();
          if (g.detail) { ctx.shadowColor = c0; ctx.shadowBlur = L * 0.06; }
          rect(x0, x1, y0, y1, gr);
          ctx.restore();
        };
        switch (pat) {
          case 'neon':
            rect(0.05 * L, pX, D * 0.04, D * 0.6, 'rgba(239, 68, 68, 0.92)');
            glowBand(0.4 * L, pX + 0.1 * L, -D * 0.14, D * 0.03, '#22d3ee', '#3b82f6');
            break;
          case 'cardinal':
            rect(0.42 * L, pX, D * 0.02, D * 0.6, 'rgba(220, 38, 38, 0.95)');
            glowBand(0.42 * L, pX + 0.05 * L, -D * 0.15, D * 0.03, '#22d3ee', '#2563eb');
            break;
          case 'greenneon':
            glowBand(0.4 * L, pX + 0.08 * L, -D * 0.15, D * 0.02, '#5eead4', '#0ea5e9');
            break;
          case 'blackneon':
            rect(0.38 * L, pX, -D * 0.14, -D * 0.07, 'rgba(248, 250, 252, 0.85)');
            rect(0.38 * L, pX, -D * 0.07, D * 0.09, 'rgba(15, 23, 42, 0.9)');
            break;
          case 'rummy': {
            const rg = ctx.createRadialGradient(0.42 * L, 0, 0, 0.42 * L, 0, 0.24 * L);
            rg.addColorStop(0, 'rgba(220, 38, 38, 0.95)');
            rg.addColorStop(1, 'rgba(220, 38, 38, 0)');
            rect(nx, 0.1 * L, -D, D, rg);
            break;
          }
          case 'harlequin':
            ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
            ctx.beginPath();
            ctx.moveTo(0.14 * L, -D * 0.05);
            ctx.lineTo(pX, -pd * 0.5);
            ctx.lineTo(pX, pd * 0.5);
            ctx.lineTo(0.06 * L, D * 0.32);
            ctx.closePath();
            ctx.fill();
            break;
          case 'zebra':
            for (let k = 0; k < 4; k++) rect(nx, pX, -D * 0.27 + k * D * 0.15, -D * 0.2 + k * D * 0.15, 'rgba(29, 78, 216, 0.85)');
            break;
          case 'tiger':
            bars([0.37, 0.12, -0.13], 0.07, 'rgba(10, 10, 15, 0.92)');
            rect(pX + 0.08 * L, pX - 0.02 * L, -D, D, 'rgba(10, 10, 15, 0.92)');
            break;
          case 'clown':
            bars([0.36, 0.03, -0.33], 0.13, 'rgba(15, 15, 18, 0.92)');
            break;
          case 'mickey':
            ctx.fillStyle = 'rgba(10, 10, 15, 0.9)';
            [[pX + 0.1 * L, 0, 0.07], [pX + 0.04 * L, -D * 0.22, 0.045], [pX + 0.04 * L, D * 0.22, 0.045]].forEach(([x, y, r]) => {
              ctx.beginPath();
              ctx.arc(x, y, r * L, 0, Math.PI * 2);
              ctx.fill();
            });
            break;
          case 'panda':
            ctx.fillStyle = 'rgba(15, 15, 18, 0.9)';
            ctx.beginPath(); ctx.arc(0.36 * L, -D * 0.18, 0.09 * L, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.ellipse(0.0, -D * 0.45, 0.13 * L, D * 0.22, 0, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(pX + 0.04 * L, 0, 0.06 * L, 0, Math.PI * 2); ctx.fill();
            break;
          case 'spots_light':
            dots(30, 'rgba(248, 250, 252, 0.75)', 0.008, 0.018);
            break;
          case 'pearl':
            dots(45, 'rgba(248, 250, 252, 0.8)', 0.007, 0.016);
            rect(0.3 * L, pX, -D * 0.02, D * 0.04, 'rgba(31, 41, 55, 0.7)');
            break;
          case 'glowline':
            glowBand(0.42 * L, pX + 0.08 * L, -D * 0.12, D * 0.02, '#fb923c', '#ef4444');
            break;
          case 'phantom':
            ctx.fillStyle = 'rgba(10, 10, 15, 0.88)';
            ctx.beginPath(); ctx.ellipse(0.2 * L, -D * 0.05, 0.06 * L, D * 0.22, 0, 0, Math.PI * 2); ctx.fill();
            break;
          case 'heart':
            ctx.fillStyle = 'rgba(220, 38, 38, 0.9)';
            ctx.beginPath(); ctx.arc(0.18 * L, -D * 0.02, 0.06 * L, 0, Math.PI * 2); ctx.fill();
            break;
          case 'odessa':
            rect(0.32 * L, pX + 0.05 * L, -D * 0.12, D * 0.16, 'rgba(220, 38, 38, 0.85)');
            ctx.fillStyle = 'rgba(10, 10, 15, 0.85)';
            ctx.beginPath(); ctx.arc(pX + 0.12 * L, 0, 0.05 * L, 0, Math.PI * 2); ctx.fill();
            break;
          case 'spots_dark':
            dots(10, 'rgba(15, 23, 42, 0.7)', 0.012, 0.03, -0.35, 0.3);
            break;
          case 'leopard':
            dots(40, 'rgba(15, 23, 42, 0.8)', 0.006, 0.014);
            break;
          case 'redspots':
            dots(26, 'rgba(220, 38, 38, 0.85)', 0.007, 0.014);
            break;
          case 'boesemani': {
            const gr = ctx.createLinearGradient(nx, 0, pX, 0);
            gr.addColorStop(0, 'rgba(59, 130, 246, 0.9)'); gr.addColorStop(0.45, 'rgba(59, 130, 246, 0.6)'); gr.addColorStop(0.55, 'rgba(249, 115, 22, 0.75)'); gr.addColorStop(1, 'rgba(249, 115, 22, 0.95)');
            rect(nx, pX, -D, D, gr);
            break;
          }
          case 'oscar':
            for (let i = 0; i < 7; i++) {
              ctx.beginPath();
              ctx.ellipse(pX + rnd() * L * 0.8, D * (rnd() - 0.5) * 0.7, L * (0.04 + rnd() * 0.05), D * (0.08 + rnd() * 0.12), rnd() * 3, 0, Math.PI * 2);
              ctx.fillStyle = 'rgba(249, 115, 22, 0.75)'; ctx.fill();
            }
            ctx.fillStyle = 'rgba(249, 115, 22, 0.95)'; ctx.beginPath(); ctx.arc(pX + 0.06 * L, -D * 0.1, 0.05 * L, 0, Math.PI * 2); ctx.fill();
            break;
          case 'lateral':
            rect(0.35 * L, pX, -D * 0.05, D * 0.03, shade(body, -0.5, 0.55));
            break;
          case 'darkstripe':
            rect(nx, pX - 0.1 * L, -D * 0.09, D * 0.1, 'rgba(17, 24, 39, 0.85)');
            break;
          case 'shiri':
            rect(nx, pX, -D * 0.34, -D * 0.22, 'rgba(15, 23, 42, 0.85)');
            rect(nx, pX, -D * 0.22, -D * 0.1, 'rgba(249, 115, 22, 0.9)');
            rect(nx, pX, -D * 0.1, D * 0.03, 'rgba(15, 23, 42, 0.85)');
            break;
          case 'chub':
            rect(0.3 * L, pX, D * 0.1, D * 0.6, 'rgba(244, 114, 182, 0.4)');
            for (let x = 0.24 * L; x > pX; x -= 0.1 * L) rect(x, x - 0.05 * L, -D, D, 'rgba(13, 148, 136, 0.5)');
            break;
          case 'cobitis':
          case 'cobitis_big': {
            // spined loaches / gudgeons: a row of dark blotches along the side and fine speckles on the back
            const big = pat === 'cobitis_big', n = big ? 7 : 10;
            for (let i = 0; i < n; i++) {
              ctx.beginPath();
              ctx.ellipse(0.36 * L - i * (0.78 * L / (n - 1)), D * 0.06, L * (big ? 0.05 : 0.03), D * (big ? 0.24 : 0.17), 0, 0, Math.PI * 2);
              ctx.fillStyle = shade(body, -0.62, 0.88);
              ctx.fill();
            }
            dots(big ? 10 : 18, shade(body, -0.55, 0.7), 0.008, 0.016, -0.48, -0.18);
            break;
          }
          case 'bands':
            bars([0.36, 0.27, 0.18, 0.09, 0.0, -0.09, -0.18, -0.27, -0.36, -0.44], 0.045, shade(body, -0.68, 0.82));
            break;
          case 'saddle':
            bars([0.22, -0.04, -0.3], 0.13, shade(body, -0.6, 0.7));
            dots(10, shade(body, -0.65, 0.6), 0.01, 0.02);
            break;
          case 'hastatus':
            rect(0.3 * L, pX + 0.02 * L, -D * 0.04, D * 0.06, 'rgba(15, 23, 42, 0.75)');
            ctx.beginPath(); ctx.ellipse(pX + 0.03 * L, D * 0.01, L * 0.07, D * 0.26, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(10, 10, 15, 0.92)'; ctx.fill();
            break;
          case 'hockey':
            ctx.save(); ctx.strokeStyle = 'rgba(10, 10, 15, 0.92)'; ctx.lineWidth = D * 0.16; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(0.1 * L, 0); ctx.lineTo(pX, 0); ctx.lineTo(pX - 0.2 * L, D * 0.45); ctx.stroke(); ctx.restore();
            break;
          case 'headtail':
            [[0.3 * L, -D * 0.3, 0.06], [pX + 0.06 * L, -D * 0.12, 0.07]].forEach(([x, y, r]) => { const rg = ctx.createRadialGradient(x, y, 0, x, y, L * r); rg.addColorStop(0, 'rgba(251, 146, 60, 0.95)'); rg.addColorStop(1, 'rgba(251, 146, 60, 0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(x, y, L * r, 0, Math.PI * 2); ctx.fill(); });
            break;
          case 'skirt':
            bars([0.22, 0.06], 0.05, 'rgba(15, 15, 18, 0.8)');
            rect(-0.05 * L, pX, D * 0.1, D * 0.6, 'rgba(15, 15, 18, 0.55)');
            break;
          case 'mottled':
            for (let i = 0; i < 16; i++) {
              ctx.beginPath();
              ctx.ellipse(pX + rnd() * L * 0.85, D * (rnd() - 0.6) * 0.8, L * (0.03 + rnd() * 0.05), D * (0.06 + rnd() * 0.1), rnd() * 3, 0, Math.PI * 2);
              ctx.fillStyle = shade(body, -0.5, 0.45);
              ctx.fill();
            }
            break;
          case 'bitterling':
            rect(0.3 * L, pX, D * 0.15, D * 0.6, mixColor(sp.finColor || body, body, 0.3, 0.45));
            ctx.beginPath(); ctx.ellipse(0.18 * L, -D * 0.06, 0.06 * L, D * 0.12, 0, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(14, 165, 233, 0.6)'; ctx.fill();
            rect(0, pX, -D * 0.03, D * 0.03, 'rgba(56, 189, 248, 0.55)');
            break;
          case 'discus':
            ctx.strokeStyle = 'rgba(185, 28, 28, 0.85)';
            ctx.lineWidth = Math.max(0.8, L * 0.025);
            for (let i = 0; i < 10; i++) {
              const x = 0.42 * L - i * 0.09 * L;
              ctx.beginPath();
              for (let y = -D * 0.55; y <= D * 0.55; y += D * 0.05) {
                const xx = x + Math.sin(y / D * 12 + i) * L * 0.015;
                if (y === -D * 0.55) ctx.moveTo(xx, y); else ctx.lineTo(xx, y);
              }
              ctx.stroke();
            }
            break;
          case 'gourami_bars':
            ctx.fillStyle = 'rgba(239, 68, 68, 0.75)';
            for (let i = 0; i < 9; i++) {
              const x = 0.32 * L - i * 0.09 * L;
              ctx.beginPath();
              ctx.moveTo(x, -D * 0.6); ctx.lineTo(x + 0.035 * L, -D * 0.6);
              ctx.lineTo(x - 0.06 * L, D * 0.6); ctx.lineTo(x - 0.095 * L, D * 0.6);
              ctx.fill();
            }
            break;
          case 'ram': {
            const rg = ctx.createRadialGradient(0.38 * L, 0, 0, 0.38 * L, 0, 0.25 * L);
            rg.addColorStop(0, 'rgba(245, 158, 11, 0.85)');
            rg.addColorStop(1, 'rgba(245, 158, 11, 0)');
            rect(nx, 0.1 * L, -D, D, rg);
            rect(0.39 * L, 0.33 * L, -D, D * 0.3, 'rgba(10, 10, 15, 0.85)');
            dots(26, 'rgba(96, 165, 250, 0.8)', 0.008, 0.015);
            ctx.beginPath(); ctx.arc(0.05 * L, -D * 0.05, 0.05 * L, 0, Math.PI * 2); ctx.fillStyle = 'rgba(10, 10, 15, 0.8)'; ctx.fill();
            break;
          }
          case 'congo': {
            const cg = ctx.createLinearGradient(nx, 0, pX, 0);
            cg.addColorStop(0, 'rgba(250, 204, 21, 0.2)');
            cg.addColorStop(0.5, 'rgba(250, 204, 21, 0.6)');
            cg.addColorStop(1, 'rgba(96, 165, 250, 0.5)');
            rect(nx, pX, -D * 0.12, D * 0.12, cg);
            break;
          }
          case 'whitecloud':
            rect(0.32 * L, pX, -D * 0.07, -D * 0.01, 'rgba(253, 224, 71, 0.85)');
            break;
          case 'chili':
            ctx.beginPath(); ctx.ellipse(0.0, 0, 0.08 * L, D * 0.18, 0, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(69, 10, 10, 0.85)'; ctx.fill();
            break;
          case 'puffer':
            rect(nx, pX, D * 0.14, D * 0.7, 'rgba(248, 250, 252, 0.85)');
            dots(18, 'rgba(66, 32, 6, 0.75)', 0.025, 0.045, -0.5, 0.1);
            break;
          case 'tuxedo': {          // half black: the back half of the body is black
            const tg = ctx.createLinearGradient(pX + 0.62 * L, 0, pX + 0.45 * L, 0);
            tg.addColorStop(0, 'rgba(17, 24, 39, 0)'); tg.addColorStop(1, 'rgba(17, 24, 39, 0.9)');
            ctx.fillStyle = tg; ctx.fillRect(pX - 0.05 * L, -D, 0.7 * L, D * 2);
            break;
          }
          case 'cobra':             // snakeskin: wavy dark bands across the body
            ctx.strokeStyle = 'rgba(20, 40, 12, 0.6)'; ctx.lineWidth = Math.max(0.7, L * 0.018);
            for (let k = 0; k < 9; k++) { const x0 = pX + (0.08 + k * 0.085) * L; ctx.beginPath(); for (let t = 0; t <= 6; t++) { const y = -D * 0.5 + t * D / 6, x = x0 + Math.sin(t * 1.3 + k) * 0.02 * L; if (t) ctx.lineTo(x, y); else ctx.moveTo(x, y); } ctx.stroke(); }
            break;
          case 'koi':               // white with a red head patch (koi) / orange flame over the head (pairi)
            ctx.fillStyle = mixColor(sp.finColor || '#ef4444', sp.finColor || '#ef4444', 0, 0.85);
            ctx.beginPath(); ctx.ellipse(0.28 * L, -D * 0.12, 0.2 * L, D * 0.32, -0.2, 0, Math.PI * 2); ctx.fill();
            break;
          case 'glassbelly': {      // see-through lower belly
            const gb = ctx.createLinearGradient(0, D * 0.05, 0, D * 0.5);
            gb.addColorStop(0, 'rgba(255, 255, 255, 0)'); gb.addColorStop(1, 'rgba(255, 255, 255, 0.55)');
            ctx.fillStyle = gb; ctx.fillRect(pX, 0, L, D);
            break;
          }
          case 'metal_blue': case 'metal_white': {   // metallic sheen over the front half
            const mg = ctx.createLinearGradient(0.5 * L, 0, -0.1 * L, 0);
            const mc = pat === 'metal_blue' ? '96, 165, 250' : '255, 255, 255';
            mg.addColorStop(0, `rgba(${mc}, 0.7)`); mg.addColorStop(1, `rgba(${mc}, 0)`);
            ctx.fillStyle = mg; ctx.fillRect(-0.1 * L, -D, 0.65 * L, D * 2);
            break;
          }
          case 'endler':
            ['#f97316', '#22d3ee', '#111827', '#a3e635'].forEach(c => {
              ctx.beginPath();
              ctx.ellipse(pX + (0.1 + rnd() * 0.55) * L, D * (rnd() - 0.5) * 0.6, 0.06 * L, D * 0.14, rnd() * 2, 0, Math.PI * 2);
              ctx.fillStyle = mixColor(c, c, 0, 0.75);
              ctx.fill();
            });
            break;
          case 'krib': {
            const kg = ctx.createRadialGradient(0.02 * L, D * 0.3, 0, 0.02 * L, D * 0.3, 0.2 * L);
            kg.addColorStop(0, 'rgba(236, 72, 153, 0.8)');
            kg.addColorStop(1, 'rgba(236, 72, 153, 0)');
            rect(nx, pX, -D, D, kg);
            rect(0.3 * L, pX, -D * 0.05, D * 0.04, 'rgba(31, 41, 55, 0.7)');
            break;
          }
          case 'apisto':
            bars([0.2, 0.02, -0.16, -0.34], 0.05, 'rgba(31, 41, 55, 0.28)');
            rect(0.32 * L, pX, -D * 0.04, D * 0.04, 'rgba(31, 41, 55, 0.7)');
            break;
          case 'flag':
            for (let row = -2; row <= 2; row++) for (let x = 0.28 * L; x > pX; x -= 0.06 * L) {
              ctx.beginPath(); ctx.arc(x, row * D * 0.12, L * 0.012, 0, Math.PI * 2);
              ctx.fillStyle = 'rgba(220, 38, 38, 0.8)'; ctx.fill();
            }
            break;
          case 'rainbow':
            rect(nx, pX, D * 0.05, D * 0.6, 'rgba(244, 114, 182, 0.45)');
            rect(nx, pX, -D * 0.6, -D * 0.1, 'rgba(59, 130, 246, 0.35)');
            break;
          default:
            break;
        }
      }

      function drawSuckerCat(ctx, sp, w, h, phase) {
        const longfin = sp.id === 'tr_ancistrus';
        const oto = sp.id === 'tr_otocinclus';
        const L = Math.max(4, Math.min(w / (longfin ? 1.5 : 1.28), h / (longfin ? 1.0 : 0.6)));
        const body = sp.color, fin = sp.finColor;
        const lw = Math.max(0.5, L * 0.012);
        const detail = L >= 26;
        const rnd = seededRandom(sp.id);
        const sway = Math.sin(phase) * 0.1;
        ctx.translate(L * (longfin ? 0.22 : 0.12), longfin ? -0.06 * L : 0);
        const belly = oto ? 0.1 * L : 0.115 * L;
        const hump = oto ? -0.12 * L : -0.2 * L;
        const pedX = -0.42 * L, pedH = 0.055 * L;
        const finFill = (a) => mixColor(fin, body, 0.25, a);
        const fl = longfin ? 1.5 : 1;

        // tail: truncate with a longer lower lobe
        ctx.save();
        ctx.translate(pedX, -0.01 * L);
        ctx.rotate(sway);
        ctx.beginPath();
        ctx.moveTo(0.01 * L, -pedH / 2);
        ctx.quadraticCurveTo(-0.08 * L * fl, -0.08 * L * fl, -0.15 * L * fl, -0.1 * L * fl);
        ctx.quadraticCurveTo(-0.1 * L * fl, 0, -0.2 * L * fl, 0.13 * L * fl);
        ctx.quadraticCurveTo(-0.08 * L * fl, 0.08 * L * fl, 0.01 * L, pedH / 2);
        ctx.closePath();
        ctx.fillStyle = finFill(longfin ? 0.62 : 0.85);
        ctx.fill();
        ctx.restore();

        // dorsal sail, adipose spine, anal
        ctx.beginPath();
        ctx.moveTo(0.13 * L, hump + 0.01 * L);
        if (longfin) {
          ctx.bezierCurveTo(0.05 * L, -0.55 * L, -0.25 * L, -0.62 * L + Math.sin(phase) * 0.02 * L, -0.38 * L, -0.5 * L);
          ctx.quadraticCurveTo(-0.22 * L, -0.25 * L, -0.15 * L, hump * 0.75);
        } else {
          ctx.quadraticCurveTo(0.04 * L, hump - 0.16 * L, -0.12 * L, hump - 0.13 * L);
          ctx.lineTo(-0.14 * L, hump * 0.75);
        }
        ctx.closePath();
        ctx.fillStyle = finFill(longfin ? 0.6 : 0.85);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-0.27 * L, -0.07 * L);
        ctx.lineTo(-0.33 * L, -0.11 * L * (longfin ? 1.6 : 1));
        ctx.lineTo(-0.36 * L, -0.055 * L);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-0.18 * L, belly - 0.01 * L);
        ctx.quadraticCurveTo(-0.26 * L, belly + 0.08 * L * fl, -0.34 * L, belly + 0.06 * L * fl);
        ctx.lineTo(-0.3 * L, 0.02 * L);
        ctx.closePath();
        ctx.fill();

        const bp = () => {
          ctx.beginPath();
          ctx.moveTo(0.5 * L, 0.07 * L);
          ctx.bezierCurveTo(0.5 * L, -0.03 * L, 0.34 * L, hump + 0.02 * L, 0.16 * L, hump);
          ctx.quadraticCurveTo(0.04 * L, hump - 0.01 * L, -0.12 * L, hump * 0.72);
          ctx.quadraticCurveTo(-0.3 * L, -0.06 * L, pedX, -0.01 * L - pedH / 2);
          ctx.lineTo(pedX, -0.01 * L + pedH / 2);
          ctx.quadraticCurveTo(-0.2 * L, belly, 0.08 * L, belly);
          ctx.quadraticCurveTo(0.44 * L, belly, 0.5 * L, 0.07 * L);
          ctx.closePath();
        };
        bp();
        const g = ctx.createLinearGradient(0, hump, 0, belly);
        g.addColorStop(0, shade(body, -0.35));
        g.addColorStop(0.55, body);
        g.addColorStop(1, shade(body, 0.4));
        ctx.fillStyle = g;
        ctx.fill();
        ctx.save();
        bp();
        ctx.clip();
        if (oto) {
          ctx.fillStyle = 'rgba(31, 41, 55, 0.85)';
          ctx.fillRect(-0.5 * L, -0.035 * L, L, 0.035 * L);
          ctx.fillStyle = shade(body, -0.45, 0.6);
          ctx.fillRect(-0.5 * L, hump, L, 0.05 * L);
        }
        if (!oto && body !== '#facc15') {
          for (let i = 0; i < 40; i++) {
            ctx.beginPath();
            ctx.arc(-0.45 * L + rnd() * 0.9 * L, hump + rnd() * (belly - hump), L * (0.008 + rnd() * 0.008), 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(248, 250, 252, 0.7)';
            ctx.fill();
          }
        }
        if (detail) {
          ctx.strokeStyle = shade(body, -0.45, 0.25);
          ctx.lineWidth = lw * 0.7;
          [-0.07, -0.02, 0.035].forEach(y => { ctx.beginPath(); ctx.moveTo(0.22 * L, y * L); ctx.lineTo(pedX, y * L * 0.4); ctx.stroke(); });
          for (let x = 0.18 * L; x > pedX; x -= 0.05 * L) { ctx.beginPath(); ctx.moveTo(x, hump); ctx.lineTo(x - 0.02 * L, belly); ctx.stroke(); }
        }
        ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
        ctx.fillRect(-0.5 * L, hump, L, (belly - hump) * 0.3);
        ctx.restore();
        bp();
        ctx.strokeStyle = shade(body, -0.55, 0.5);
        ctx.lineWidth = lw;
        ctx.stroke();

        // pectoral & pelvic fans spread at belly level (with a stout leading spine)
        [[0.3, 0.02, 0.17], [-0.02, -0.15, 0.13]].forEach(([x0, x1, sz]) => {
          ctx.beginPath();
          ctx.moveTo(x0 * L, belly - 0.01 * L);
          ctx.lineTo(x1 * L, belly + sz * 0.55 * L * fl);
          ctx.quadraticCurveTo((x0 + x1) / 2 * L + 0.06 * L, belly + sz * 0.6 * L * fl, x0 * L - 0.02 * L, belly + 0.015 * L);
          ctx.closePath();
          ctx.fillStyle = finFill(longfin ? 0.6 : 0.8);
          ctx.fill();
          ctx.strokeStyle = shade(fin, -0.4, 0.8);
          ctx.lineWidth = lw * 1.4;
          ctx.beginPath();
          ctx.moveTo(x0 * L, belly - 0.01 * L);
          ctx.lineTo(x1 * L, belly + sz * 0.55 * L * fl);
          ctx.stroke();
        });

        // ventral sucker mouth
        ctx.beginPath();
        ctx.ellipse(0.43 * L, belly - 0.005 * L, 0.07 * L, 0.028 * L, -0.15, 0, Math.PI * 2);
        ctx.fillStyle = shade(body, -0.25, 0.95);
        ctx.fill();
        ctx.strokeStyle = shade(body, 0.3, 0.8);
        ctx.lineWidth = lw;
        ctx.stroke();

        // bristles (bushynose tentacles) on the snout
        if (longfin) {
          ctx.strokeStyle = shade(body, -0.05, 0.95);
          ctx.fillStyle = shade(body, 0.2, 0.95);
          ctx.lineWidth = lw * 1.2;
          const few = sp._marks?.bristles === 'few';   // females: a short fringe on the snout edge only
          for (let k = 0; k < (few ? 3 : 7); k++) {
            const f = k / 6;
            const bx = 0.47 * L - f * 0.17 * L;
            const by = 0.0 * L - f * 0.11 * L;
            const ang = -0.6 - f * 0.6 + Math.sin(phase * 0.8 + k) * 0.08;
            const len = (0.04 + rnd() * 0.035) * L * (few ? 0.45 : (sp._marks?.bristles === 'full' ? 1.25 : 1));
            const ex = bx + Math.cos(ang) * len, ey = by + Math.sin(ang) * len;
            ctx.beginPath();
            ctx.moveTo(bx, by);
            ctx.lineTo(ex, ey);
            if (k % 2 === 0) { ctx.moveTo(bx + (ex - bx) * 0.55, by + (ey - by) * 0.55); ctx.lineTo(ex + 0.02 * L, ey + 0.012 * L); }
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(ex, ey, Math.max(0.6, L * 0.008), 0, Math.PI * 2);
            ctx.fill();
          }
        }
        drawFishEye(ctx, 0.3 * L, hump * 0.55, Math.max(0.9, L * (oto ? 0.038 : 0.03)), longfin ? '#fde68a' : mixColor(body, '#e7e5e4', 0.5));
      }

      function drawAngelfish(ctx, sp, w, h, phase) {
        const L = Math.max(4, Math.min(w / 1.4, h / 2.05));
        const D = 0.72 * L;
        const body = sp.color, fin = sp.finColor;
        const lw = Math.max(0.5, L * 0.012);
        const finFill = (a) => mixColor(fin, body, 0.35, a);
        ctx.translate(0.14 * L, 0);
        ctx.save();
        ctx.translate(-0.42 * L, 0);
        ctx.rotate(Math.sin(phase) * 0.12);
        ctx.beginPath();
        ctx.moveTo(0, -D * 0.1);
        ctx.lineTo(-0.36 * L, -D * 0.55);
        ctx.quadraticCurveTo(-0.25 * L, 0, -0.36 * L, D * 0.55);
        ctx.lineTo(0, D * 0.1);
        ctx.closePath();
        ctx.fillStyle = finFill(0.55);
        ctx.fill();
        ctx.restore();
        ctx.fillStyle = finFill(0.72);
        ctx.beginPath();
        ctx.moveTo(0.12 * L, -D * 0.42);
        ctx.quadraticCurveTo(-0.1 * L, -L * 0.75, -0.4 * L, -L * 0.98);
        ctx.quadraticCurveTo(-0.3 * L, -L * 0.45, -0.42 * L, -D * 0.12);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(0.08 * L, D * 0.42);
        ctx.quadraticCurveTo(-0.1 * L, L * 0.75, -0.4 * L, L * 0.98);
        ctx.quadraticCurveTo(-0.3 * L, L * 0.45, -0.42 * L, D * 0.12);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = finFill(0.85);
        ctx.lineWidth = lw * 1.2;
        ctx.beginPath();
        ctx.moveTo(0.14 * L, D * 0.4);
        ctx.quadraticCurveTo(0.05 * L, L * 0.6, -0.08 * L + Math.sin(phase) * 0.03 * L, L * 0.95);
        ctx.stroke();
        const bp = () => {
          ctx.beginPath();
          ctx.moveTo(0.5 * L, D * 0.02);
          ctx.bezierCurveTo(0.42 * L, -D * 0.35, 0.2 * L, -D * 0.52, 0.02 * L, -D * 0.5);
          ctx.bezierCurveTo(-0.22 * L, -D * 0.45, -0.38 * L, -D * 0.2, -0.44 * L, 0);
          ctx.bezierCurveTo(-0.38 * L, D * 0.2, -0.22 * L, D * 0.45, 0.02 * L, D * 0.5);
          ctx.bezierCurveTo(0.2 * L, D * 0.52, 0.42 * L, D * 0.3, 0.5 * L, D * 0.02);
          ctx.closePath();
        };
        bp();
        const g = ctx.createLinearGradient(0, -D / 2, 0, D / 2);
        g.addColorStop(0, shade(body, -0.2));
        g.addColorStop(0.5, body);
        g.addColorStop(1, shade(body, 0.4));
        ctx.fillStyle = g;
        ctx.fill();
        ctx.save();
        bp();
        ctx.clip();
        ctx.fillStyle = 'rgba(15, 23, 42, 0.7)';
        [0.3, 0.0, -0.3].forEach(x => ctx.fillRect(x * L - 0.035 * L, -L, 0.07 * L, 2 * L));
        ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
        ctx.fillRect(-L, -D * 0.5, 2 * L, D * 0.3);
        ctx.restore();
        bp();
        ctx.strokeStyle = shade(body, -0.5, 0.45);
        ctx.lineWidth = lw;
        ctx.stroke();
        drawFishEye(ctx, 0.33 * L, -D * 0.12, Math.max(0.9, L * 0.05), '#dc2626');
      }

      function drawEelLoach(ctx, sp, w, h, phase) {
        const L = Math.max(4, Math.min(w / 1.05, h / 0.42));
        const N = 20;
        const pts = [];
        for (let i = 0; i <= N; i++) {
          const s = i / N;
          pts.push({ x: 0.5 * L - s * L, y: Math.sin(s * Math.PI * 1.6 - phase * 1.2) * L * 0.05 * s, th: L * 0.065 * (1 - 0.55 * s) + L * 0.01 });
        }
        const path = () => {
          ctx.beginPath();
          pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y - p.th) : ctx.moveTo(p.x + p.th * 0.6, p.y)));
          for (let i = N; i >= 0; i--) ctx.lineTo(pts[i].x, pts[i].y + pts[i].th);
          ctx.closePath();
        };
        const last = pts[N];
        ctx.beginPath();
        ctx.ellipse(last.x - L * 0.03, last.y, L * 0.045, L * 0.03, 0, 0, Math.PI * 2);
        ctx.fillStyle = mixColor(sp.color, sp.finColor, 0.4, 0.8);
        ctx.fill();
        path();
        const g = ctx.createLinearGradient(0, -L * 0.07, 0, L * 0.07);
        g.addColorStop(0, shade(sp.color, -0.15));
        g.addColorStop(1, shade(sp.color, 0.45));
        ctx.fillStyle = g;
        ctx.fill();
        ctx.save();
        path();
        ctx.clip();
        ctx.fillStyle = 'rgba(41, 22, 10, 0.9)';
        for (let i = 1; i < N - 1; i += 2) {
          const p = pts[i], q = pts[i + 1];
          ctx.beginPath();
          ctx.moveTo(p.x, p.y - p.th * 1.3);
          ctx.lineTo(q.x, q.y - q.th * 1.3);
          ctx.lineTo(q.x, q.y + q.th * 0.45);
          ctx.lineTo(p.x, p.y + p.th * 0.45);
          ctx.fill();
        }
        ctx.restore();
        drawFishEye(ctx, 0.42 * L, -L * 0.012, Math.max(0.8, L * 0.016), '#d6d3d1');
      }

      function drawCrustacean(ctx, sp, w, h, phase) {
        const cray = sp.shape === 'crayfish';
        const L = Math.max(4, Math.min(w / (cray ? 1.4 : 1.25), h / (cray ? 0.72 : 0.62)));
        const col = sp.color, acc = sp.finColor;
        const lw = Math.max(0.5, L * 0.014);
        const banded = ['sh_crs', 'sh_blue_bolt', 'sh_pinocchio'].includes(sp.id);
        const translucent = sp.id === 'sh_amano' || sp.id === 'sh_pinocchio';
        const P = (s) => ({ x: 0.36 * L - s * 0.72 * L, y: -0.02 * L + Math.pow(Math.max(0, s - 0.35), 2) * 0.55 * L * (cray ? 0.35 : 1) });
        const TH = (s) => L * (cray ? 0.15 : 0.11) * (s < 0.4 ? 1 : 1 - (s - 0.4) * 0.95);
        if (cray) ctx.translate(-0.08 * L, 0);

        ctx.strokeStyle = mixColor(col, '#ffffff', 0.2, 0.75);
        ctx.lineWidth = lw;
        for (let k = 0; k < 5; k++) {
          const p = P(0.08 + k * 0.06);
          const sw = Math.sin(phase * 2 + k) * 0.02 * L;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y + TH(0.1) * 0.7);
          ctx.lineTo(p.x + 0.03 * L + sw, p.y + TH(0.1) + 0.06 * L);
          ctx.lineTo(p.x + 0.05 * L + sw, p.y + TH(0.1) + 0.11 * L);
          ctx.stroke();
        }
        for (let k = 0; k < 4; k++) {
          const s = 0.46 + k * 0.1;
          const p = P(s);
          ctx.beginPath();
          ctx.moveTo(p.x, p.y + TH(s) * 0.8);
          ctx.lineTo(p.x + 0.02 * L, p.y + TH(s) + 0.05 * L + Math.sin(phase * 4 + k) * 0.01 * L);
          ctx.stroke();
        }
        if (cray) {
          [0, 1].forEach(k => {
            const p = P(0.04);
            const cx = 0.66 * L + k * 0.04 * L, cy = 0.05 * L + k * 0.05 * L;
            ctx.strokeStyle = shade(col, -0.1);
            ctx.lineWidth = L * 0.035;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y + 0.06 * L);
            ctx.quadraticCurveTo(0.5 * L, 0.14 * L + k * 0.03 * L, cx - 0.1 * L, cy);
            ctx.stroke();
            ctx.beginPath();
            ctx.ellipse(cx, cy, 0.14 * L, 0.055 * L, -0.1, 0, Math.PI * 2);
            const cg = ctx.createLinearGradient(cx, cy - 0.05 * L, cx, cy + 0.05 * L);
            cg.addColorStop(0, shade(col, 0.15));
            cg.addColorStop(1, shade(col, -0.3));
            ctx.fillStyle = cg;
            ctx.fill();
            ctx.strokeStyle = shade(col, -0.55, 0.8);
            ctx.lineWidth = lw;
            ctx.beginPath();
            ctx.moveTo(cx + 0.02 * L, cy);
            ctx.lineTo(cx + 0.15 * L, cy - 0.005 * L);
            ctx.stroke();
          });
        }

        const S = 24, top = [], bot = [];
        for (let i = 0; i <= S; i++) {
          const s = i / S;
          const p = P(s), q = P(Math.min(1, s + 0.01)), r = P(Math.max(0, s - 0.01));
          const dx = q.x - r.x, dy = q.y - r.y, len = Math.hypot(dx, dy) || 1;
          const nX = -dy / len, nY = dx / len;
          top.push({ x: p.x + nX * TH(s), y: p.y + nY * TH(s) });
          bot.push({ x: p.x - nX * TH(s), y: p.y - nY * TH(s) });
        }
        const head = P(0);
        const bodyPath = () => {
          ctx.beginPath();
          ctx.moveTo(head.x + TH(0) * 0.5, head.y);
          top.forEach(p => ctx.lineTo(p.x, p.y));
          for (let i = bot.length - 1; i >= 0; i--) ctx.lineTo(bot[i].x, bot[i].y);
          ctx.closePath();
        };
        const pe = P(1);
        ctx.save();
        ctx.translate(pe.x, pe.y);
        ctx.rotate(0.9 + Math.sin(phase) * 0.08);
        [-0.5, 0, 0.5].forEach(k => {
          ctx.beginPath();
          ctx.ellipse(-0.07 * L, k * 0.05 * L, 0.09 * L, 0.03 * L, k * 0.5, 0, Math.PI * 2);
          ctx.fillStyle = mixColor(col, acc, 0.35, translucent ? 0.55 : 0.85);
          ctx.fill();
        });
        ctx.restore();

        bodyPath();
        const bg = ctx.createLinearGradient(0, -L * 0.15, 0, L * 0.2);
        bg.addColorStop(0, shade(col, -0.25, translucent ? 0.6 : 0.95));
        bg.addColorStop(0.5, mixColor(col, col, 0, translucent ? 0.45 : 0.92));
        bg.addColorStop(1, shade(col, 0.35, translucent ? 0.55 : 0.92));
        ctx.fillStyle = bg;
        ctx.fill();
        ctx.save();
        bodyPath();
        ctx.clip();
        if (banded) {
          const segs = [[0, 0.22, acc], [0.38, 0.55, acc], [0.72, 0.86, acc]];
          segs.forEach(([a, bb, c]) => {
            const pa = P(a), pb = P(bb);
            ctx.fillStyle = mixColor(c, c, 0, 0.9);
            ctx.beginPath();
            ctx.moveTo(pa.x, pa.y - L * 0.3);
            ctx.lineTo(pb.x, pb.y - L * 0.3);
            ctx.lineTo(pb.x, pb.y + L * 0.3);
            ctx.lineTo(pa.x, pa.y + L * 0.3);
            ctx.fill();
          });
        }
        if (sp.id === 'sh_amano') {
          for (let s = 0.1; s < 0.95; s += 0.05) {
            const p = P(s);
            ctx.beginPath();
            ctx.arc(p.x, p.y + TH(s) * 0.3, Math.max(0.5, L * 0.008), 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(120, 53, 15, 0.8)';
            ctx.fill();
          }
        }
        ctx.strokeStyle = shade(col, -0.45, 0.45);
        ctx.lineWidth = lw * 0.8;
        [0.4, 0.52, 0.63, 0.73, 0.82, 0.9].forEach(s => {
          const i = Math.round(s * S);
          ctx.beginPath();
          ctx.moveTo(top[i].x, top[i].y);
          ctx.quadraticCurveTo(P(s).x - 0.02 * L, P(s).y, bot[i].x, bot[i].y);
          ctx.stroke();
        });
        ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
        ctx.beginPath();
        ctx.ellipse(head.x - 0.12 * L, head.y - TH(0) * 0.45, 0.14 * L, TH(0) * 0.25, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        bodyPath();
        ctx.strokeStyle = shade(col, -0.5, 0.5);
        ctx.lineWidth = lw * 0.8;
        ctx.stroke();

        ctx.fillStyle = mixColor(col, '#ffffff', 0.1, 0.9);
        ctx.beginPath();
        ctx.moveTo(head.x, head.y - TH(0) * 0.45);
        ctx.lineTo(head.x + (cray ? 0.08 : 0.17) * L, head.y - TH(0) * (cray ? 0.3 : 0.7));
        ctx.lineTo(head.x, head.y - TH(0) * 0.05);
        ctx.fill();
        if (sp._marks) drawCrustMarks(ctx, sp._marks, P, TH, L);
        drawFishEye(ctx, head.x - 0.02 * L, head.y - TH(0) * 0.25, Math.max(0.8, L * 0.028), '#1f2937');
        ctx.strokeStyle = mixColor(acc, '#e2e8f0', 0.5, 0.7);
        ctx.lineWidth = lw * 0.7;
        const sw = Math.sin(phase * 1.3) * 0.04 * L;
        ctx.beginPath();
        ctx.moveTo(head.x + 0.02 * L, head.y);
        ctx.quadraticCurveTo(head.x + 0.3 * L, head.y - 0.18 * L, head.x + 0.08 * L + sw, head.y - 0.3 * L);
        ctx.moveTo(head.x + 0.02 * L, head.y + 0.01 * L);
        ctx.quadraticCurveTo(head.x + 0.25 * L, head.y - 0.05 * L, head.x - 0.2 * L - sw, head.y - 0.26 * L);
        ctx.moveTo(head.x + 0.02 * L, head.y);
        ctx.lineTo(head.x + 0.14 * L, head.y - 0.08 * L);
        ctx.stroke();
      }

      function drawSnail(ctx, sp, w, h, phase) {
        const L = Math.max(4, Math.min(w / 1.25, h / 0.95));
        const col = sp.color, acc = sp.finColor;
        const lw = Math.max(0.5, L * 0.014);
        const ext = Math.sin(phase * 0.5) * 0.02 * L;
        const skin = sp.id === 'sh_apple_snail' ? '#d6b25e' : (sp.id === 'sh_kr_snail' ? '#57534e' : '#cbd5e1');
        ctx.fillStyle = mixColor(skin, skin, 0, 0.92);
        ctx.beginPath();
        ctx.ellipse(0.05 * L + ext, 0.36 * L, 0.5 * L, 0.075 * L, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(0.45 * L + ext, 0.29 * L, 0.1 * L, 0.07 * L, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = shade(skin, -0.2, 0.9);
        ctx.lineWidth = Math.max(0.6, L * 0.018);
        ctx.beginPath();
        ctx.moveTo(0.5 * L + ext, 0.26 * L);
        ctx.quadraticCurveTo(0.62 * L + ext, 0.18 * L, 0.7 * L + ext, 0.1 * L);
        ctx.moveTo(0.46 * L + ext, 0.25 * L);
        ctx.quadraticCurveTo(0.55 * L + ext, 0.14 * L, 0.6 * L + ext, 0.06 * L);
        ctx.stroke();

        if (sp.id === 'sh_kr_snail') {
          for (let k = 5; k >= 0; k--) {
            const r = 0.22 * L * (1 - k * 0.13);
            const cx = 0.02 * L - k * 0.085 * L, cy = 0.17 * L - k * 0.06 * L;
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(-0.55);
            const g = ctx.createLinearGradient(0, -r, 0, r);
            g.addColorStop(0, shade(col, 0.25));
            g.addColorStop(1, shade(col, -0.45));
            ctx.beginPath();
            ctx.ellipse(0, 0, r, r * 0.6, 0, 0, Math.PI * 2);
            ctx.fillStyle = g;
            ctx.fill();
            ctx.strokeStyle = shade(col, -0.6, 0.6);
            ctx.lineWidth = lw;
            ctx.stroke();
            ctx.restore();
          }
          return;
        }
        const R = (sp.id === 'sh_apple_snail' ? 0.36 : 0.32) * L;
        const cx = -0.02 * L, cy = 0.04 * L;
        const g = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R);
        g.addColorStop(0, shade(col, 0.4));
        g.addColorStop(0.55, col);
        g.addColorStop(1, shade(col, -0.45));
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, Math.PI * 2);
        ctx.fillStyle = g;
        ctx.fill();
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, Math.PI * 2);
        ctx.clip();
        if (sp.id === 'sh_nerite' || sp.id === 'sh_horn_snail') {
          ctx.strokeStyle = mixColor(acc, acc, 0, 0.85);
          ctx.lineWidth = R * (sp.id === 'sh_nerite' ? 0.1 : 0.07);
          for (let i = -6; i <= 6; i++) {
            ctx.beginPath();
            ctx.moveTo(cx + i * R * 0.28, cy - R);
            ctx.bezierCurveTo(cx + i * R * 0.28 + R * 0.3, cy - R * 0.3, cx + i * R * 0.28 - R * 0.3, cy + R * 0.3, cx + i * R * 0.28 + R * 0.1, cy + R);
            ctx.stroke();
          }
        } else {
          ctx.strokeStyle = shade(col, -0.25, 0.35);
          ctx.lineWidth = lw;
          for (let r = R * 0.3; r < R; r += R * 0.16) {
            ctx.beginPath();
            ctx.arc(cx + R * 0.2, cy - R * 0.1, r, Math.PI * 0.8, Math.PI * 2.1);
            ctx.stroke();
          }
        }
        ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
        ctx.beginPath();
        ctx.ellipse(cx - R * 0.35, cy - R * 0.45, R * 0.35, R * 0.18, -0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        ctx.strokeStyle = shade(col, -0.6, 0.75);
        ctx.lineWidth = lw * 1.2;
        ctx.beginPath();
        for (let a = 0; a <= Math.PI * 3.6; a += 0.15) {
          const r = R * 0.06 + (a / (Math.PI * 3.6)) * R * 0.8;
          const x = cx + R * 0.18 + Math.cos(a + Math.PI) * r;
          const y = cy - R * 0.08 + Math.sin(a + Math.PI) * r * 0.92;
          if (a === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, Math.PI * 2);
        ctx.strokeStyle = shade(col, -0.55, 0.6);
        ctx.lineWidth = lw;
        ctx.stroke();
        if (sp.id === 'sh_horn_snail') {
          ctx.fillStyle = shade(acc, -0.1);
          for (let k = 0; k < 5; k++) {
            const a = -Math.PI * 0.9 + k * 0.4;
            const bx = cx + Math.cos(a) * R, by = cy + Math.sin(a) * R;
            ctx.beginPath();
            ctx.moveTo(bx - R * 0.07, by);
            ctx.lineTo(bx + Math.cos(a) * R * 0.25, by + Math.sin(a) * R * 0.25);
            ctx.lineTo(bx + R * 0.07, by);
            ctx.fill();
          }
        }
      }

      function drawAxolotl(ctx, sp, w, h, phase) {
        const L = Math.max(4, Math.min(w / 1.05, h / 0.62));
        const col = sp.color, acc = sp.finColor;
        const lw = Math.max(0.5, L * 0.012);
        const sw = Math.sin(phase) * 0.04 * L;
        const rnd = seededRandom(sp.id);
        ctx.translate(0, 0.04 * L);
        ctx.beginPath();
        ctx.moveTo(0.05 * L, -0.08 * L);
        ctx.quadraticCurveTo(-0.3 * L, -0.15 * L, -0.5 * L, sw - 0.01 * L);
        ctx.quadraticCurveTo(-0.3 * L, 0.1 * L + sw * 0.3, 0.0, 0.08 * L);
        ctx.closePath();
        ctx.fillStyle = mixColor(col, '#ffffff', 0.2, 0.55);
        ctx.fill();
        const limb = (x, y, back) => {
          ctx.strokeStyle = shade(col, back ? -0.25 : -0.08);
          ctx.lineWidth = L * 0.035;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + 0.04 * L, y + 0.09 * L);
          ctx.lineTo(x + 0.08 * L, y + 0.12 * L);
          ctx.stroke();
          ctx.lineWidth = L * 0.012;
          for (let k = -1; k <= 1; k++) {
            ctx.beginPath();
            ctx.moveTo(x + 0.08 * L, y + 0.12 * L);
            ctx.lineTo(x + 0.11 * L, y + 0.12 * L + k * 0.02 * L);
            ctx.stroke();
          }
        };
        limb(0.2 * L, 0.05 * L, true);
        limb(-0.12 * L, 0.06 * L, true);
        const bp = () => {
          ctx.beginPath();
          ctx.moveTo(0.5 * L, 0.0);
          ctx.bezierCurveTo(0.5 * L, -0.1 * L, 0.38 * L, -0.12 * L, 0.26 * L, -0.1 * L);
          ctx.bezierCurveTo(0.18 * L, -0.08 * L, 0.0, -0.09 * L, -0.15 * L, -0.07 * L);
          ctx.quadraticCurveTo(-0.35 * L, -0.04 * L + sw * 0.3, -0.5 * L, sw);
          ctx.quadraticCurveTo(-0.35 * L, 0.04 * L + sw * 0.3, -0.15 * L, 0.08 * L);
          ctx.bezierCurveTo(0.0, 0.1 * L, 0.18 * L, 0.09 * L, 0.26 * L, 0.1 * L);
          ctx.bezierCurveTo(0.38 * L, 0.11 * L, 0.5 * L, 0.08 * L, 0.5 * L, 0.0);
          ctx.closePath();
        };
        bp();
        const g = ctx.createLinearGradient(0, -0.1 * L, 0, 0.1 * L);
        g.addColorStop(0, shade(col, -0.18));
        g.addColorStop(0.5, col);
        g.addColorStop(1, shade(col, 0.3));
        ctx.fillStyle = g;
        ctx.fill();
        ctx.save();
        bp();
        ctx.clip();
        if (sp.id === 'ax_wild' || sp.id === 'ax_melanoid') {
          for (let i = 0; i < 30; i++) {
            ctx.beginPath();
            ctx.arc(-0.45 * L + rnd() * 0.9 * L, (rnd() - 0.5) * 0.18 * L, L * (0.006 + rnd() * 0.012), 0, Math.PI * 2);
            ctx.fillStyle = sp.id === 'ax_wild' ? 'rgba(28, 25, 23, 0.6)' : 'rgba(148, 163, 184, 0.25)';
            ctx.fill();
          }
        }
        if (sp.id === 'ax_golden') {
          for (let i = 0; i < 25; i++) {
            ctx.beginPath();
            ctx.arc(-0.45 * L + rnd() * 0.9 * L, (rnd() - 0.5) * 0.18 * L, L * 0.007, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(255, 251, 235, 0.8)';
            ctx.fill();
          }
        }
        ctx.restore();
        bp();
        ctx.strokeStyle = shade(col, -0.4, 0.5);
        ctx.lineWidth = lw;
        ctx.stroke();
        for (let k = 0; k < 3; k++) {
          const bx = 0.25 * L - k * 0.035 * L, by = -0.07 * L;
          const tx = 0.16 * L - k * 0.09 * L + Math.sin(phase * 1.5 + k) * 0.015 * L;
          const ty = -0.24 * L + k * 0.045 * L;
          ctx.strokeStyle = shade(acc, -0.1);
          ctx.lineWidth = L * 0.018;
          ctx.beginPath();
          ctx.moveTo(bx, by);
          ctx.quadraticCurveTo(bx - 0.02 * L, (by + ty) / 2 - 0.02 * L, tx, ty);
          ctx.stroke();
          ctx.strokeStyle = mixColor(acc, acc, 0, 0.85);
          ctx.lineWidth = Math.max(0.5, L * 0.008);
          for (let f = 0.25; f <= 1; f += 0.12) {
            const px = bx + (tx - bx) * f, py = by + (ty - by) * f;
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(px - 0.03 * L, py - 0.012 * L);
            ctx.moveTo(px, py);
            ctx.lineTo(px + 0.022 * L, py - 0.022 * L);
            ctx.stroke();
          }
        }
        limb(0.22 * L, 0.06 * L, false);
        limb(-0.1 * L, 0.07 * L, false);
        drawFishEye(ctx, 0.39 * L, -0.045 * L, Math.max(0.8, L * 0.018), sp.id === 'ax_golden' ? '#fbcfe8' : '#1f2937');
        ctx.strokeStyle = shade(col, -0.5, 0.7);
        ctx.lineWidth = lw;
        ctx.beginPath();
        ctx.moveTo(0.49 * L, 0.025 * L);
        ctx.quadraticCurveTo(0.45 * L, 0.05 * L, 0.38 * L, 0.035 * L);
        ctx.stroke();
      }


      // ---- Plants ----
      function plantLeaf(ctx, x, y, len, wid, ang, fill, opts = {}) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(ang);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        if (opts.wavy) {
          const n = 8;
          for (let i = 1; i <= n; i++) { const k = i / n; ctx.lineTo(len * k, -Math.sin(k * Math.PI) * wid * (i % 2 ? 1.1 : 0.82)); }
          for (let i = n - 1; i >= 1; i--) { const k = i / n; ctx.lineTo(len * k, Math.sin(k * Math.PI) * wid * (i % 2 ? 0.82 : 1.1)); }
        } else {
          const tip = opts.round ? 0.7 : 0.45;
          ctx.bezierCurveTo(len * 0.15, -wid * 1.1, len * tip, -wid * 1.15, len, 0);
          ctx.bezierCurveTo(len * tip, wid * 1.15, len * 0.15, wid * 1.1, 0, 0);
        }
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.clip();   // gloss, midrib and veins stay inside the leaf outline
        if (opts.gloss) {
          ctx.save();
          ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
          ctx.beginPath();
          ctx.ellipse(len * 0.45, -wid * 0.45, len * 0.4, wid * 0.4, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        if (opts.rib) {
          ctx.strokeStyle = opts.rib;
          ctx.lineWidth = Math.max(0.35, wid * 0.12);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(len * 0.93, 0);
          ctx.stroke();
          if (opts.veins) {
            ctx.lineWidth = Math.max(0.3, wid * 0.06);
            for (let i = 1; i <= opts.veins; i++) {
              const k = i / (opts.veins + 1);
              const vw = wid * 0.8 * Math.sin(k * Math.PI);
              ctx.beginPath();
              ctx.moveTo(len * k, 0); ctx.lineTo(len * (k + 0.1), -vw);
              ctx.moveTo(len * k, 0); ctx.lineTo(len * (k + 0.1), vw);
              ctx.stroke();
            }
          }
        }
        ctx.restore();
      }

      function stemPlant(ctx, rnd, w, base, H, time, cfg) {
        for (let s = 0; s < cfg.stems; s++) {
          const x0 = (s - (cfg.stems - 1) / 2) * w * 0.22 + (rnd() - 0.5) * w * 0.08;
          const hh = H * (0.72 + rnd() * 0.28);
          const lean = (rnd() - 0.5) * 0.3;
          const pt = (f) => ({ x: x0 + lean * f * hh * 0.35 + Math.sin(time * (1.2 + PLANT_FLOW.s) + s * 1.3 + f * 2.2) * f * f * w * 0.07 * (1 + 2 * PLANT_FLOW.s) + PLANT_FLOW.bias * f * f * hh * 0.45, y: base - f * hh });
          ctx.strokeStyle = cfg.stemColor;
          ctx.lineWidth = Math.max(0.6, w * 0.02);
          ctx.beginPath();
          for (let i = 0; i <= 14; i++) { const p = pt(i / 14); if (i) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); }
          ctx.stroke();
          const nodes = Math.max(4, Math.round(hh / Math.max(2.5, cfg.spacing * w)));
          for (let i = 1; i <= nodes; i++) {
            const f = i / nodes;
            const p = pt(f), q = pt(Math.min(1, f + 0.02));
            const ang = Math.atan2(q.y - p.y, q.x - p.x);
            const col = cfg.colorAt(f, rnd());
            const ll = cfg.leafLen * w * (f > 0.88 ? 0.7 : 1);
            if (cfg.whorl) {
              ctx.strokeStyle = col;
              ctx.lineWidth = Math.max(0.45, w * 0.01);
              for (let k = 0; k < 8; k++) {
                const a = ang + (k < 4 ? -1 : 1) * (0.5 + (k % 4) * 0.28);
                ctx.beginPath();
                ctx.moveTo(p.x, p.y);
                ctx.quadraticCurveTo(p.x + Math.cos(a) * ll * 0.6, p.y + Math.sin(a) * ll * 0.6 - ll * 0.08, p.x + Math.cos(a) * ll, p.y + Math.sin(a) * ll);
                ctx.stroke();
              }
            } else {
              const opts = { rib: cfg.rib, round: cfg.round };
              plantLeaf(ctx, p.x, p.y, ll, cfg.leafWid * w, ang - cfg.spread, col, opts);
              plantLeaf(ctx, p.x, p.y, ll, cfg.leafWid * w, ang + cfg.spread, col, opts);
            }
          }
        }
      }

      let PLANT_FLOW = { s: 0, bias: 0 };   // set per plant from the circulation pump's stream while drawing
      let PLANT_ATTACH = null;   // set while drawing a plant tied onto stone / wood: { lo, hi } px to the stone's edges
      // rhizome ends: ±0.3w normally; tied onto a stone it stays within the stone's top
      function attachSpan(w) {
        if (!PLANT_ATTACH) return [-0.3 * w, 0.3 * w];
        let a = Math.max(-0.3 * w, Math.min(-2, PLANT_ATTACH.lo)), b = Math.min(0.3 * w, Math.max(2, PLANT_ATTACH.hi));
        if (b - a < 6) { const m = (a + b) / 2; a = m - 3; b = m + 3; }
        return [a, b];
      }
      function rhizome(ctx, w, base, color) {
        const [x0, x1] = attachSpan(w);
        const drop = PLANT_ATTACH ? (x1 - x0) * 0.14 : 0;            // drapes over the rounded top of the stone
        ctx.strokeStyle = color;
        ctx.lineWidth = Math.max(1.2, w * 0.045);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x0, base - 1 + drop);
        ctx.quadraticCurveTo((x0 + x1) / 2, base - w * 0.04 - drop * 0.5, x1, base - 2 + drop);
        ctx.stroke();
        if (PLANT_ATTACH) return;   // tied on: no loose roots hanging past the stone
        ctx.strokeStyle = 'rgba(214, 211, 209, 0.6)';
        ctx.lineWidth = Math.max(0.4, w * 0.01);
        for (let k = 0; k < 6; k++) {
          const x = -0.25 * w + k * 0.1 * w;
          ctx.beginPath();
          ctx.moveTo(x, base);
          ctx.lineTo(x - w * 0.03, base + w * 0.05);
          ctx.stroke();
        }
      }

      // ---- parametric art for the extended plant catalogue ----
      const PLANT_ART = {
        pl_dwarf_sag: { form: 'grass', n: 14, bw: 0.032, hmin: 0.55, spread: 0.85, tilt: 0.5, c0: '#15803d', c1: '#86efac' },
        pl_marsilea: { form: 'carpet', leaf: 0.05, clover: true, c0: '#166534', c1: '#4ade80' },
        pl_staurogyne: { form: 'stem', stems: 5, leafLen: 0.15, leafWid: 0.055, spread: 1.2, stemColor: '#3f6212', round: true, c0: '#15803d', c1: '#4ade80' },
        pl_riccia: { form: 'carpet', leaf: 0.03, c0: '#65a30d', c1: '#d9f99d' },
        pl_crypto_parva: { form: 'rosette', n: 8, len: 0.8, lw: 0.05, c0: '#15803d', c1: '#4ade80' },
        pl_pogostemon: { form: 'rosette', n: 10, len: 0.7, lw: 0.07, wavy: true, c0: '#16a34a', c1: '#a3e635' },
        pl_christmas_moss: { alias: 'pl_moss' },
        pl_anubias_barteri: { form: 'epiphyte', n: 7, leafLen: 0.5, leafWid: 0.16, c0: '#14532d', c1: '#15803d' },
        pl_javafern_windelov: { alias: 'pl_javafern' },
        pl_crypto_green: { form: 'rosette', n: 9, len: 0.85, lw: 0.09, c0: '#15803d', c1: '#65a30d' },
        pl_sagittaria: { form: 'grass', n: 12, bw: 0.034, hmin: 0.6, spread: 0.7, tilt: 0.35, c0: '#166534', c1: '#4ade80' },
        pl_blyxa: { form: 'grass', n: 18, bw: 0.02, hmin: 0.5, spread: 0.5, tilt: 0.9, c0: '#4d7c0f', c1: '#bef264' },
        pl_alternanthera: { form: 'stem', stems: 4, leafLen: 0.16, leafWid: 0.045, spread: 1.0, stemColor: '#7f1d1d', c0: '#9d174d', c1: '#f43f5e' },
        pl_tiger_lotus: { form: 'lily', n: 7, c0: '#9f1239', c1: '#e11d48' },
        pl_echinodorus_ozelot: { form: 'rosette', n: 10, len: 0.9, lw: 0.08, spots: true, c0: '#15803d', c1: '#4ade80' },
        pl_pearlweed: { form: 'stem', stems: 5, leafLen: 0.12, leafWid: 0.05, spread: 1.3, stemColor: '#4d7c0f', round: true, c0: '#4d7c0f', c1: '#bef264' },
        pl_ludwigia_repens: { form: 'stem', stems: 4, leafLen: 0.14, leafWid: 0.05, spread: 0.95, stemColor: '#7c2d12', round: true, c0: '#4d7c0f', c1: '#84cc16', tip: '#dc2626', tipStart: 0.55 },
        pl_rotala_rotundifolia: { form: 'stem', stems: 5, leafLen: 0.12, leafWid: 0.03, spread: 1.05, stemColor: '#be185d', c0: '#65a30d', c1: '#a3e635', tip: '#f472b6', tipStart: 0.6 },
        pl_rotala_wallichii: { form: 'stem', stems: 4, leafLen: 0.1, leafWid: 0.012, spread: 1, stemColor: '#9f1239', whorl: true, c0: '#a16207', c1: '#f97316', tip: '#ef4444', tipStart: 0.35 },
        pl_limnophila: { form: 'stem', stems: 4, leafLen: 0.13, leafWid: 0.012, spread: 1, stemColor: '#4d7c0f', whorl: true, c0: '#65a30d', c1: '#d9f99d' },
        pl_cabomba: { form: 'stem', stems: 4, leafLen: 0.16, leafWid: 0.012, spread: 1.25, stemColor: '#3f6212', whorl: true, c0: '#16a34a', c1: '#86efac' },
        pl_bacopa: { form: 'stem', stems: 4, leafLen: 0.11, leafWid: 0.045, spread: 0.7, stemColor: '#365314', round: true, c0: '#4d7c0f', c1: '#a3e635' },
        pl_water_wisteria: { form: 'stem', stems: 3, leafLen: 0.3, leafWid: 0.03, spread: 1.3, stemColor: '#4d7c0f', c0: '#65a30d', c1: '#bef264' },
        pl_vallisneria_spiralis: { form: 'grass', n: 11, bw: 0.042, hmin: 0.7, spread: 0.6, tilt: 0.25, twist: true, c0: '#15803d', c1: '#86efac' },
        pl_crinum: { form: 'grass', n: 10, bw: 0.025, hmin: 0.8, spread: 0.4, tilt: 0.6, wavy: true, c0: '#14532d', c1: '#16a34a' },
        pl_aponogeton: { form: 'rosette', n: 9, len: 1.0, lw: 0.06, wavy: true, c0: '#4d7c0f', c1: '#a3e635' },
        pl_hydrilla: { form: 'stem', stems: 4, leafLen: 0.1, leafWid: 0.02, spread: 1, stemColor: '#14532d', whorl: true, c0: '#14532d', c1: '#4ade80' },
        pl_myriophyllum: { form: 'stem', stems: 4, leafLen: 0.15, leafWid: 0.012, spread: 1.15, stemColor: '#365314', whorl: true, c0: '#3f6212', c1: '#a3e635' },
        pl_duckweed: { alias: 'pl_salvinia' },
        pl_trapa: { form: 'trapa', c0: '#15803d', c1: '#65a30d' },
        pl_egeria: { form: 'stem', stems: 4, leafLen: 0.09, leafWid: 0.03, spread: 1, stemColor: '#3f6212', whorl: true, c0: '#166534', c1: '#4ade80' },
        pl_water_sprite: { form: 'rosette', n: 9, len: 0.9, lw: 0.09, wavy: true, c0: '#4d7c0f', c1: '#a3e635' },
        pl_hydrocotyle_trip: { form: 'carpet', leaf: 0.05, clover: true, c0: '#15803d', c1: '#86efac' },
        pl_pennywort: { form: 'stem', stems: 3, leafLen: 0.16, leafWid: 0.08, spread: 1.3, stemColor: '#4d7c0f', round: true, c0: '#16a34a', c1: '#86efac' },
        pl_heteranthera: { form: 'stem', stems: 5, leafLen: 0.14, leafWid: 0.018, spread: 1.1, stemColor: '#3f6212', c0: '#15803d', c1: '#86efac' },
        pl_ammannia: { form: 'stem', stems: 4, leafLen: 0.2, leafWid: 0.035, spread: 1.1, stemColor: '#7c2d12', c0: '#c2410c', c1: '#fb923c', tip: '#dc2626', tipStart: 0.5 },
        pl_ludwigia_palustris: { form: 'stem', stems: 4, leafLen: 0.13, leafWid: 0.05, spread: 0.95, stemColor: '#7f1d1d', round: true, c0: '#7f1d1d', c1: '#be123c', tip: '#e11d48', tipStart: 0.4 },
        pl_hygro_pinnatifida: { form: 'rosette', n: 8, len: 0.8, lw: 0.08, wavy: true, c0: '#7c2d12', c1: '#84cc16' },
        pl_anubias_petite: { form: 'epiphyte', n: 6, leafLen: 0.35, leafWid: 0.16, c0: '#14532d', c1: '#16a34a' },
        pl_pellia: { form: 'carpet', leaf: 0.04, c0: '#15803d', c1: '#bbf7d0' },
        pl_fissidens: { alias: 'pl_moss' },
        pl_flame_moss: { form: 'grass', n: 12, bw: 0.02, hmin: 0.6, spread: 0.5, tilt: 0.3, twist: true, c0: '#14532d', c1: '#4ade80' },
      };

      function drawPlantForm(ctx, id, p, rnd, w, h, base, H, time, sway, fan) {
        const pick = () => mixColor(p.c0, p.c1, rnd());
        if (p.form === 'stem') {
          const ts = p.tipStart ?? 2;
          stemPlant(ctx, rnd, w, base, H, time, {
            stems: p.stems, spacing: 0.07, leafLen: p.leafLen, leafWid: p.leafWid, spread: p.spread, stemColor: p.stemColor,
            round: !!p.round, whorl: !!p.whorl, rib: p.round ? 'rgba(236, 252, 203, 0.45)' : undefined,
            colorAt: (f, r) => (p.tip && f >= ts ? mixColor(p.c1, p.tip, Math.min(1, (f - ts) / Math.max(0.05, 1 - ts)) * 0.9 + r * 0.1) : mixColor(p.c0, p.c1, f * 0.6 + r * 0.3))
          });
        } else if (p.form === 'grass') {
          ctx.lineCap = 'round';
          for (let i = 0; i < p.n; i++) {
            const x0 = (rnd() - 0.5) * w * p.spread;
            const hh = H * (p.hmin + rnd() * (1 - p.hmin));
            const tilt = (rnd() - 0.5) * p.tilt + sway(i, 0.7);
            const col = pick();
            ctx.strokeStyle = col;
            ctx.lineWidth = Math.max(0.8, w * p.bw);
            ctx.beginPath();
            if (p.wavy) {
              ctx.moveTo(x0, base);
              for (let k = 1; k <= 14; k++) {
                const f = k / 14;
                ctx.lineTo(x0 + tilt * hh * f * 0.8 + Math.sin(f * 14 + i) * w * 0.025 * f, base - hh * f);
              }
            } else {
              ctx.moveTo(x0, base);
              ctx.bezierCurveTo(x0, base - hh * 0.4, x0 + tilt * hh * 0.5, base - hh * 0.75, x0 + tilt * hh, base - hh);
            }
            ctx.stroke();
            if (p.twist) {
              ctx.strokeStyle = 'rgba(236, 253, 245, 0.35)';
              ctx.lineWidth = Math.max(0.4, w * p.bw * 0.3);
              ctx.beginPath();
              for (let k = 0; k <= 12; k++) {
                const f = k / 12, tx = x0 + tilt * hh * f * 0.9 + Math.sin(f * 18 + i) * w * p.bw * 0.4;
                if (k === 0) ctx.moveTo(tx, base - hh * f); else ctx.lineTo(tx, base - hh * f);
              }
              ctx.stroke();
            } else {
              ctx.strokeStyle = 'rgba(236, 253, 245, 0.18)';
              ctx.lineWidth = Math.max(0.3, w * p.bw * 0.25);
              ctx.beginPath();
              ctx.moveTo(x0, base);
              ctx.bezierCurveTo(x0, base - hh * 0.4, x0 + tilt * hh * 0.5, base - hh * 0.75, x0 + tilt * hh, base - hh);
              ctx.stroke();
            }
          }
        } else if (p.form === 'rosette') {
          for (let i = 0; i < p.n; i++) {
            const ang = fan(p.n, i, 2.2) + (rnd() - 0.5) * 0.2 + sway(i, 0.5);
            const len = H * p.len * (0.7 + rnd() * 0.3) * (1 - Math.abs(ang + Math.PI / 2) * 0.22);
            if (p.wavy) {
              ctx.save();
              ctx.translate(0, base); ctx.rotate(ang);
              ctx.beginPath(); ctx.moveTo(0, 0);
              const wd = w * p.lw;
              for (let k = 0; k <= 16; k++) { const f = k / 16; ctx.lineTo(len * f, Math.sin(f * 20) * wd * 0.35 - wd * Math.sin(f * Math.PI) * 0.5); }
              for (let k = 16; k >= 0; k--) { const f = k / 16; ctx.lineTo(len * f, Math.sin(f * 20 + 1) * wd * 0.35 + wd * Math.sin(f * Math.PI) * 0.5); }
              ctx.closePath(); ctx.fillStyle = pick(); ctx.fill();
              ctx.restore();
            } else {
              plantLeaf(ctx, 0, base, len, w * p.lw, ang, pick(), { rib: 'rgba(220, 252, 231, 0.5)', veins: 3, gloss: true });
              if (p.spots) {
                ctx.fillStyle = 'rgba(127, 29, 29, 0.55)';
                for (let k = 0; k < 4; k++) {
                  const f = 0.3 + rnd() * 0.55;
                  ctx.beginPath(); ctx.arc(Math.cos(ang) * len * f, base + Math.sin(ang) * len * f, Math.max(0.6, w * 0.012), 0, Math.PI * 2); ctx.fill();
                }
              }
            }
          }
        } else if (p.form === 'epiphyte') {
          {
            const [x0, x1] = attachSpan(w), drop = PLANT_ATTACH ? (x1 - x0) * 0.14 : 0;
            ctx.strokeStyle = '#3f2a14'; ctx.lineWidth = Math.max(1, w * 0.035); ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(x0, base + drop); ctx.quadraticCurveTo((x0 + x1) / 2, base - H * 0.02 - drop * 0.5, x1, base - H * 0.04 + drop); ctx.stroke();
          }
          for (let i = 0; i < p.n; i++) {
            const ang = fan(p.n, i, 2.4) + sway(i, 0.3);
            const sx = (i / Math.max(1, p.n - 1) - 0.5) * w * 0.5;
            const pet = H * 0.18 * (0.7 + rnd() * 0.5);
            const px = sx + Math.cos(ang) * pet, py = base + Math.sin(ang) * pet;
            ctx.strokeStyle = '#14532d'; ctx.lineWidth = Math.max(0.6, w * 0.012);
            ctx.beginPath(); ctx.moveTo(sx, base); ctx.lineTo(px, py); ctx.stroke();
            plantLeaf(ctx, px, py, H * p.leafLen * (0.75 + rnd() * 0.3), w * p.leafWid, ang, pick(), { rib: 'rgba(187, 247, 208, 0.45)', veins: 4, gloss: true });
          }
        } else if (p.form === 'carpet') {
          ctx.fillStyle = 'rgba(20, 83, 45, 0.45)';
          ctx.beginPath(); ctx.ellipse(0, base - H * 0.12, w * 0.46, H * 0.25, 0, Math.PI, 0); ctx.fill();
          const n = Math.min(110, Math.round(40 + w * 0.7));
          for (let i = 0; i < n; i++) {
            const x = (rnd() - 0.5) * w * 0.92;
            const mound = 1 - Math.pow(Math.abs(x) / (w * 0.46), 2);
            const y = base - rnd() * H * 0.8 * Math.max(0.2, mound);
            const r = Math.max(0.7, w * p.leaf * (0.7 + rnd() * 0.5));
            ctx.fillStyle = pick();
            if (p.clover) {
              for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.ellipse(x + Math.cos(k * Math.PI / 2) * r * 0.55, y + Math.sin(k * Math.PI / 2) * r * 0.4, r * 0.5, r * 0.36, k * Math.PI / 2, 0, Math.PI * 2); ctx.fill(); }
            } else {
              ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.7, rnd() * 3, 0, Math.PI * 2); ctx.fill();
            }
          }
        } else if (p.form === 'lily') {
          for (let i = 0; i < p.n; i++) {
            const ang = fan(p.n, i, 2.0) + (rnd() - 0.5) * 0.25 + sway(i, 0.4);
            const len = H * (0.45 + rnd() * 0.45);
            const px = Math.cos(ang) * len * 0.7, py = base + Math.sin(ang) * len;
            ctx.strokeStyle = '#7f1d1d'; ctx.lineWidth = Math.max(0.6, w * 0.012);
            ctx.beginPath(); ctx.moveTo(0, base); ctx.quadraticCurveTo(px * 0.3, (base + py) / 2, px, py); ctx.stroke();
            const rx = w * 0.13 * (0.8 + rnd() * 0.4), ry = rx * 0.75;
            ctx.fillStyle = pick();
            ctx.beginPath(); ctx.ellipse(px, py, rx, ry, ang + Math.PI / 2, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = 'rgba(69, 10, 10, 0.5)';
            for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.arc(px + (rnd() - 0.5) * rx, py + (rnd() - 0.5) * ry, Math.max(0.5, rx * 0.12), 0, Math.PI * 2); ctx.fill(); }
          }
        } else if (p.form === 'trapa') {
          const padY = -h * 0.2;
          ctx.strokeStyle = 'rgba(241, 245, 249, 0.5)'; ctx.lineWidth = Math.max(0.4, w * 0.008);
          for (let r = 0; r < 6; r++) { const x = (r / 5 - 0.5) * w * 0.4; ctx.beginPath(); ctx.moveTo(x, padY); ctx.lineTo(x + Math.sin(time + r) * w * 0.04, padY + h * 0.5 * (0.6 + rnd() * 0.4)); ctx.stroke(); }
          for (let i = 0; i < 10; i++) {
            const a = (i / 10) * Math.PI * 2;
            const cx2 = Math.cos(a) * w * 0.24, cy2 = padY + Math.sin(a) * w * 0.06;
            ctx.save(); ctx.translate(cx2, cy2); ctx.rotate(a);
            ctx.beginPath(); ctx.moveTo(-w * 0.12, 0); ctx.lineTo(0, -w * 0.05); ctx.lineTo(w * 0.12, 0); ctx.lineTo(0, w * 0.05); ctx.closePath();
            ctx.fillStyle = pick(); ctx.fill();
            ctx.restore();
          }
        }
      }

      function drawPlantIllustration(ctx, id, w, h, seed = id, time = 0) {
        ctx.save();
        const rnd = seededRandom(`${id}|${seed}`);
        const base = h * 0.46;
        const H = h * 0.92;
        const sway = (k, f = 1) => Math.sin(time * (1.3 + PLANT_FLOW.s) + k * 1.7) * 0.08 * f * (1 + 2.2 * PLANT_FLOW.s) + PLANT_FLOW.bias * f;   // a current bends and shakes the plant
        const lean = (f) => Math.sin(time * 1.1 + f) * w * 0.05;
        const fan = (n, i, spread) => -Math.PI / 2 + (i / Math.max(1, n - 1) - 0.5) * spread;

        if (id === 'pl_hairgrass') {
          for (let i = 0; i < 20; i++) {
            const x = (rnd() - 0.5) * w * 0.85;
            const hh = H * (0.5 + rnd() * 0.5);
            const tilt = (rnd() - 0.5) * 0.5 + sway(i, 0.6);
            ctx.strokeStyle = mixColor('#15803d', '#86efac', rnd() * 0.7);
            ctx.lineWidth = Math.max(0.6, w * 0.014);
            ctx.beginPath();
            ctx.moveTo(x, base);
            ctx.quadraticCurveTo(x + tilt * hh * 0.3, base - hh * 0.6, x + tilt * hh * 0.8, base - hh);
            ctx.stroke();
          }
        } else if (id === 'pl_cuba' || id === 'pl_monte') {
          const cuba = id === 'pl_cuba';
          ctx.fillStyle = 'rgba(20, 83, 45, 0.5)';
          ctx.beginPath();
          ctx.ellipse(0, base - H * 0.15, w * 0.46, H * 0.3, 0, Math.PI, 0);
          ctx.fill();
          const n = Math.min(120, Math.round(50 + w * 0.8));
          for (let i = 0; i < n; i++) {
            const x = (rnd() - 0.5) * w * 0.92;
            const mound = 1 - Math.pow(Math.abs(x) / (w * 0.46), 2);
            const y = base - rnd() * H * 0.85 * Math.max(0.2, mound);
            const r = Math.max(0.7, w * (cuba ? 0.026 : 0.042) * (0.7 + rnd() * 0.5));
            ctx.beginPath();
            ctx.ellipse(x, y, r, r * 0.72, rnd() * 3, 0, Math.PI * 2);
            ctx.fillStyle = cuba ? mixColor('#65a30d', '#d9f99d', rnd() * 0.75) : mixColor('#15803d', '#86efac', rnd() * 0.65);
            ctx.fill();
          }
        } else if (id === 'pl_glosso') {
          ctx.strokeStyle = '#3f6212';
          ctx.lineWidth = Math.max(0.6, w * 0.015);
          ctx.beginPath();
          ctx.moveTo(-0.45 * w, base);
          ctx.lineTo(0.45 * w, base - 1);
          ctx.stroke();
          for (let k = 0; k < 11; k++) {
            const x = -0.44 * w + k * 0.088 * w;
            const tiers = 1 + Math.floor(rnd() * 3);
            for (let tt = 0; tt < tiers; tt++) {
              const y = base - tt * Math.min(H * 0.25, w * 0.06);
              const len = Math.min(H * 0.6, w * (0.07 + rnd() * 0.03));
              const col = mixColor('#16a34a', '#86efac', rnd() * 0.6);
              plantLeaf(ctx, x, y, len, len * 0.38, -Math.PI / 2 - 0.55 + sway(k, 0.3), col, { round: true, rib: 'rgba(220, 252, 231, 0.35)' });
              plantLeaf(ctx, x, y, len, len * 0.38, -Math.PI / 2 + 0.55 + sway(k, 0.3), col, { round: true, rib: 'rgba(220, 252, 231, 0.35)' });
            }
          }
        } else if (id === 'pl_moss') {
          ctx.fillStyle = 'rgba(20, 50, 20, 0.75)';
          ctx.beginPath();
          ctx.ellipse(0, base - H * 0.4, w * 0.46, H * 0.48, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.lineWidth = Math.max(0.5, w * 0.012);
          for (let i = 0; i < 170; i++) {
            const a = rnd() * Math.PI * 2;
            const rr = Math.sqrt(rnd());
            const x = Math.cos(a) * rr * w * 0.46;
            const y = base - H * 0.4 + Math.sin(a) * rr * H * 0.48;
            const len = w * (0.04 + rnd() * 0.05);
            const da = rnd() * Math.PI * 2;
            ctx.strokeStyle = mixColor('#14532d', '#65a30d', rnd() * 0.8);
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x + Math.cos(da) * len, y + Math.sin(da) * len);
            ctx.stroke();
          }
        } else if (id === 'pl_anubias') {
          rhizome(ctx, w, base, '#4b3b26');
          const n = 6;
          for (let i = 0; i < n; i++) {
            const ang = fan(n, i, 1.6) + (rnd() - 0.5) * 0.2 + sway(i, 0.4);
            const pet = H * (0.12 + rnd() * 0.18);
            const bx = (i - n / 2) * w * 0.06;
            const px = bx + Math.cos(ang) * pet, py = base + Math.sin(ang) * pet;
            ctx.strokeStyle = '#14532d';
            ctx.lineWidth = Math.max(0.6, w * 0.02);
            ctx.beginPath();
            ctx.moveTo(bx, base);
            ctx.lineTo(px, py);
            ctx.stroke();
            plantLeaf(ctx, px, py, H * (0.38 + rnd() * 0.2), w * 0.11, ang, mixColor('#14532d', '#166534', rnd()), { rib: 'rgba(134, 239, 172, 0.45)', veins: 4, gloss: true });
          }
        } else if (id === 'pl_buce') {
          rhizome(ctx, w, base, '#3f3a2a');
          const n = 8;
          for (let i = 0; i < n; i++) {
            const ang = fan(n, i, 1.8) + (rnd() - 0.5) * 0.25 + sway(i, 0.3);
            const bx = (i - n / 2) * w * 0.05;
            const len = H * (0.4 + rnd() * 0.3);
            plantLeaf(ctx, bx, base, len, w * 0.07, ang, mixColor('#0f766e', '#134e4a', rnd()), { wavy: true, rib: 'rgba(45, 212, 191, 0.35)' });
            ctx.fillStyle = 'rgba(103, 232, 249, 0.75)';
            for (let k = 0; k < 3; k++) {
              const f = 0.3 + rnd() * 0.5;
              ctx.beginPath();
              ctx.arc(bx + Math.cos(ang) * len * f + (rnd() - 0.5) * w * 0.04, base + Math.sin(ang) * len * f, Math.max(0.5, w * 0.01), 0, Math.PI * 2);
              ctx.fill();
            }
          }
        } else if (id === 'pl_javafern') {
          rhizome(ctx, w, base, '#5b4630');
          const n = 7;
          for (let i = 0; i < n; i++) {
            const ang = fan(n, i, 1.3) + (rnd() - 0.5) * 0.15 + sway(i, 0.7);
            plantLeaf(ctx, (i - n / 2) * w * 0.04, base, H * (0.6 + rnd() * 0.38), w * 0.065, ang, mixColor('#15803d', '#22c55e', rnd() * 0.5), { rib: 'rgba(20, 83, 45, 0.85)', veins: 6 });
          }
        } else if (id === 'pl_crypto') {
          const n = 9;
          for (let i = 0; i < n; i++) {
            const ang = fan(n, i, 1.7) + (rnd() - 0.5) * 0.2 + sway(i, 0.4);
            const col = i % 2 ? mixColor('#7c2d12', '#a16207', rnd() * 0.5) : mixColor('#4d7c0f', '#7c2d12', rnd() * 0.6);
            plantLeaf(ctx, (rnd() - 0.5) * w * 0.12, base, H * (0.55 + rnd() * 0.4), w * 0.075, ang, col, { wavy: true, rib: 'rgba(254, 215, 170, 0.35)' });
          }
        } else if (id === 'pl_bolbitis') {
          for (let i = 0; i < 4; i++) {
            const ang = fan(4, i, 1.1) + sway(i, 0.6);
            const len = H * (0.75 + rnd() * 0.22);
            const ex = Math.cos(ang) * len, ey = base + Math.sin(ang) * len;
            ctx.strokeStyle = '#065f46';
            ctx.lineWidth = Math.max(0.6, w * 0.015);
            ctx.beginPath();
            ctx.moveTo(0, base);
            ctx.quadraticCurveTo(ex * 0.4, base + Math.sin(ang) * len * 0.5, ex, ey);
            ctx.stroke();
            for (let f = 0.25; f < 0.98; f += 0.11) {
              const px = ex * f, py = base + (ey - base) * f;
              const pl = w * 0.15 * (1.1 - f * 0.6);
              plantLeaf(ctx, px, py, pl, pl * 0.22, ang - 1.0, 'rgba(16, 185, 129, 0.78)', { rib: 'rgba(6, 95, 70, 0.6)' });
              plantLeaf(ctx, px, py, pl, pl * 0.22, ang + 1.0, 'rgba(16, 185, 129, 0.78)', { rib: 'rgba(6, 95, 70, 0.6)' });
            }
          }
        } else if (id === 'pl_rotala') {
          stemPlant(ctx, rnd, w, base, H, time, {
            stems: 4, spacing: 0.06, leafLen: 0.16, leafWid: 0.03, spread: 1.05, stemColor: '#c2410c',
            colorAt: (f, r) => (f < 0.45 ? mixColor('#16a34a', '#84cc16', r * 0.5) : (f < 0.75 ? mixColor('#84cc16', '#fb923c', (f - 0.45) / 0.3) : mixColor('#fb923c', '#ef4444', (f - 0.75) / 0.25)))
          });
        } else if (id === 'pl_ludwigia') {
          stemPlant(ctx, rnd, w, base, H, time, {
            stems: 3, spacing: 0.08, leafLen: 0.18, leafWid: 0.06, spread: 0.95, stemColor: '#7f1d1d', round: true, rib: 'rgba(254, 202, 202, 0.4)',
            colorAt: (f, r) => mixColor('#991b1b', '#ef4444', f * 0.7 + r * 0.2)
          });
        } else if (id === 'pl_hygrophila') {
          stemPlant(ctx, rnd, w, base, H, time, {
            stems: 3, spacing: 0.08, leafLen: 0.2, leafWid: 0.04, spread: 1.0, stemColor: '#4d7c0f', rib: 'rgba(236, 252, 203, 0.5)',
            colorAt: (f, r) => mixColor('#65a30d', '#bef264', f * 0.5 + r * 0.2)
          });
        } else if (id === 'pl_hornwort') {
          stemPlant(ctx, rnd, w, base, H, time, {
            stems: 3, spacing: 0.05, leafLen: 0.12, leafWid: 0.01, spread: 1, stemColor: '#14532d', whorl: true,
            colorAt: (f, r) => mixColor('#14532d', '#22c55e', 0.3 + r * 0.4)
          });
        } else if (id === 'pl_vallisneria') {
          for (let i = 0; i < 8; i++) {
            const x0 = (rnd() - 0.5) * w * 0.6;
            const hh = H * (0.7 + rnd() * 0.3);
            const wd = Math.max(1.2, w * 0.06);
            const L = [], R = [];
            for (let k = 0; k <= 20; k++) {
              const f = k / 20;
              const x = x0 + Math.sin(f * 2.5 + i) * w * 0.07 * f + Math.sin(time * 1.1 + i + f * 3) * f * w * 0.12;
              const y = base - f * hh;
              const ww = wd * (0.35 + 0.65 * Math.abs(Math.cos(f * 7 + i))) * (f > 0.9 ? (1 - f) * 10 : 1) / 2;
              L.push([x - ww, y]);
              R.push([x + ww, y]);
            }
            ctx.beginPath();
            L.forEach(([x, y], k) => (k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
            for (let k = R.length - 1; k >= 0; k--) ctx.lineTo(R[k][0], R[k][1]);
            ctx.closePath();
            ctx.fillStyle = mixColor('#15803d', '#4ade80', rnd() * 0.7);
            ctx.fill();
          }
        } else if (id === 'pl_sword') {
          const n = 11;
          for (let i = 0; i < n; i++) {
            const ang = fan(n, i, 2.1) + (rnd() - 0.5) * 0.15 + sway(i, 0.5);
            const pet = H * 0.15;
            const px = Math.cos(ang) * pet, py = base + Math.sin(ang) * pet;
            ctx.strokeStyle = '#15803d';
            ctx.lineWidth = Math.max(0.7, w * 0.012);
            ctx.beginPath();
            ctx.moveTo(0, base);
            ctx.lineTo(px, py);
            ctx.stroke();
            const len = H * 0.62 * (0.75 + rnd() * 0.25) * (1 - Math.abs(ang + Math.PI / 2) * 0.22);
            plantLeaf(ctx, px, py, len, w * 0.07, ang, mixColor('#16a34a', '#4ade80', rnd() * 0.5), { rib: 'rgba(220, 252, 231, 0.55)', veins: 5, gloss: true });
          }
        } else if (['pl_frogbit', 'pl_salvinia', 'pl_redroot', 'pl_waterlettuce'].includes(id)) {
          const padY = -h * 0.2;
          const red = id === 'pl_redroot';
          ctx.strokeStyle = red ? 'rgba(253, 164, 175, 0.75)' : 'rgba(241, 245, 249, 0.6)';
          ctx.lineWidth = Math.max(0.4, w * 0.008);
          const roots = id === 'pl_salvinia' ? 0.35 : 1;
          for (let r = 0; r < 9; r++) {
            const x = (r / 8 - 0.5) * w * 0.7;
            const len = (h * 0.62) * roots * (0.6 + rnd() * 0.4);
            ctx.beginPath();
            ctx.moveTo(x, padY);
            ctx.quadraticCurveTo(x + Math.sin(time + r) * w * 0.04, padY + len * 0.5, x + Math.sin(time * 0.8 + r) * w * 0.06, padY + len);
            ctx.stroke();
          }
          if (id === 'pl_waterlettuce') {
            for (let i = 0; i < 7; i++) {
              const ang = fan(7, i, 2.4);
              ctx.save();
              ctx.translate(0, padY);
              ctx.rotate(ang + Math.PI / 2);
              ctx.beginPath();
              ctx.moveTo(0, 0);
              ctx.quadraticCurveTo(-w * 0.1, -h * 0.18, 0, -h * 0.26);
              ctx.quadraticCurveTo(w * 0.1, -h * 0.18, 0, 0);
              ctx.fillStyle = mixColor('#84cc16', '#d9f99d', rnd() * 0.5);
              ctx.fill();
              ctx.strokeStyle = 'rgba(63, 98, 18, 0.5)';
              ctx.lineWidth = Math.max(0.4, w * 0.008);
              for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(k * w * 0.04, -h * 0.22); ctx.stroke(); }
              ctx.restore();
            }
          } else {
            const n = id === 'pl_salvinia' ? 8 : 4;
            for (let i = 0; i < n; i++) {
              const x = (i / Math.max(1, n - 1) - 0.5) * w * 0.75 + (rnd() - 0.5) * w * 0.05;
              const rx = w * (id === 'pl_salvinia' ? 0.07 : 0.13) * (0.8 + rnd() * 0.3);
              const ry = rx * 0.38;
              const y = padY + (rnd() - 0.5) * ry;
              const g = ctx.createLinearGradient(0, y - ry, 0, y + ry);
              const c0 = red ? '#e11d48' : (id === 'pl_salvinia' ? '#a3e635' : '#4ade80');
              g.addColorStop(0, shade(c0, 0.25));
              g.addColorStop(1, shade(c0, -0.35));
              ctx.beginPath();
              ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
              ctx.fillStyle = g;
              ctx.fill();
              ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
              ctx.beginPath();
              ctx.ellipse(x - rx * 0.25, y - ry * 0.35, rx * 0.4, ry * 0.3, 0, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        } else if (PLANT_ART[id] && PLANT_ART[id].alias) {
          ctx.restore();
          drawPlantIllustration(ctx, PLANT_ART[id].alias, w, h, seed, time);
          return;
        } else if (PLANT_ART[id]) {
          drawPlantForm(ctx, id, PLANT_ART[id], rnd, w, h, base, H, time, sway, fan);
        } else {
          plantLeaf(ctx, 0, base, H * 0.8, w * 0.1, -Math.PI / 2, '#22c55e', { rib: 'rgba(220,252,231,0.5)' });
        }
        ctx.restore();
      }

      // ---- Hardscape (stones, driftwood, decor) ----
      const HARDSCAPE_CACHE = new Map();
      // outline points (art-local units, origin = art centre) of the opaque pixels of a cached hardscape bitmap
      function hardscapeHull(c) {
        if (c._pts) return c._pts;
        const pts = [];
        try {
          const W = c.width, H = c.height, d = c.getContext('2d').getImageData(0, 0, W, H).data;
          const sx = c._w / W, sy = c._h / H, step = Math.max(1, Math.round(Math.min(W, H) / 90));
          const op = (x, y) => d[(y * W + x) * 4 + 3] > 60;
          for (let y = 0; y < H; y += step) {
            let a = -1, b = -1;
            for (let x = 0; x < W; x++) if (op(x, y)) { if (a < 0) a = x; b = x; }
            if (a >= 0) { pts.push([a * sx - c._w / 2, y * sy - c._h / 2]); pts.push([(b + 1) * sx - c._w / 2, y * sy - c._h / 2]); }
          }
          for (let x = 0; x < W; x += step) {
            let a = -1, b = -1;
            for (let y = 0; y < H; y++) if (op(x, y)) { if (a < 0) a = y; b = y; }
            if (a >= 0) { pts.push([x * sx - c._w / 2, a * sy - c._h / 2]); pts.push([x * sx - c._w / 2, (b + 1) * sy - c._h / 2]); }
          }
        } catch (_) { /* unreadable canvas: fall back to the box below */ }
        c._pts = pts.length ? pts : [[-c._w * 0.27, -c._h * 0.36], [c._w * 0.27, -c._h * 0.36], [-c._w * 0.27, c._h * 0.36], [c._w * 0.27, c._h * 0.36]];
        return c._pts;
      }
      function getHardscapeCanvas(id, w, h, seed) {
        const scale = Math.min(3, window.devicePixelRatio || 1) * state.zoom;
        const key = `${id}|${seed}|${Math.round(w)}|${Math.round(h)}|${scale.toFixed(2)}`;
        let c = HARDSCAPE_CACHE.get(key);
        if (!c) {
          if (HARDSCAPE_CACHE.size > 160) HARDSCAPE_CACHE.clear();
          c = document.createElement('canvas');
          const cw = Math.ceil(w * 1.4), ch = Math.ceil(h * 1.4);
          c.width = Math.max(1, Math.ceil(cw * scale));
          c.height = Math.max(1, Math.ceil(ch * scale));
          const cx = c.getContext('2d');
          cx.scale(scale, scale);
          cx.translate(cw / 2, ch / 2);
          drawHardscapeIllustration(cx, id, w, h, seed);
          c._w = cw;
          c._h = ch;
          HARDSCAPE_CACHE.set(key, c);
        }
        return c;
      }
      function drawHardscapeCached(ctx, id, w, h, seed) {
        const scale = Math.min(3, window.devicePixelRatio || 1) * state.zoom;
        const key = `${id}|${seed}|${Math.round(w)}|${Math.round(h)}|${scale.toFixed(2)}`;
        let c = HARDSCAPE_CACHE.get(key);
        if (!c) {
          if (HARDSCAPE_CACHE.size > 160) HARDSCAPE_CACHE.clear();
          c = document.createElement('canvas');
          const cw = Math.ceil(w * 1.4), ch = Math.ceil(h * 1.4);
          c.width = Math.max(1, Math.ceil(cw * scale));
          c.height = Math.max(1, Math.ceil(ch * scale));
          const cx = c.getContext('2d');
          cx.scale(scale, scale);
          cx.translate(cw / 2, ch / 2);
          drawHardscapeIllustration(cx, id, w, h, seed);
          c._w = cw;
          c._h = ch;
          HARDSCAPE_CACHE.set(key, c);
        }
        ctx.drawImage(c, -c._w / 2, -c._h / 2, c._w, c._h);
      }

      function rockSilhouette(rnd, w, h, o) {
        const base = h * 0.45;
        const n = o.n || 11;
        const pk = o.peak ?? (0.4 + rnd() * 0.2);
        const pts = [[-0.44 * w, base]];
        for (let i = 0; i <= n; i++) {
          const u = 0.03 + (i / n) * 0.94;
          const u2 = u < pk ? 0.5 * u / pk : 0.5 + 0.5 * (u - pk) / (1 - pk);
          const v = Math.pow(Math.sin(Math.PI * u2), o.sharp || 0.8) * (0.86 + rnd() * (o.jitter ?? 0.22));
          pts.push([(-0.44 + u * 0.88) * w, base - h * 0.9 * v]);
        }
        pts.push([0.44 * w, base]);
        return pts;
      }

      function tracePts(ctx, pts, smooth) {
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        if (!smooth) { pts.slice(1).forEach(([x, y]) => ctx.lineTo(x, y)); }
        else {
          for (let i = 1; i < pts.length - 1; i++) {
            const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2;
            ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
          }
          ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
        }
        ctx.closePath();
      }

      function contactShadow(ctx, w, h) {
        const g = ctx.createRadialGradient(0, h * 0.45, 0, 0, h * 0.45, w * 0.5);
        g.addColorStop(0, 'rgba(0, 0, 0, 0.45)');
        g.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(0, h * 0.45, w * 0.5, h * 0.07, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      function drawRock(ctx, rnd, w, h, o) {
        const pts = rockSilhouette(rnd, w, h, o);
        const path = () => tracePts(ctx, pts, o.smooth);
        contactShadow(ctx, w, h);
        path();
        const g = ctx.createLinearGradient(-w * 0.4, -h * 0.45, w * 0.35, h * 0.45);
        g.addColorStop(0, o.light);
        g.addColorStop(0.45, o.base);
        g.addColorStop(1, o.dark);
        ctx.fillStyle = g;
        ctx.fill();
        ctx.save();
        path();
        ctx.clip();
        for (let i = 1; i < pts.length - 2; i += 2) {
          const [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
          const cx = (x1 + x2) / 2 + (rnd() - 0.5) * w * 0.15;
          const cy = h * 0.45 - rnd() * h * 0.4;
          ctx.beginPath();
          ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(cx, cy); ctx.closePath();
          const right = (x1 + x2) / 2 > 0;
          ctx.fillStyle = right ? `rgba(0, 0, 0, ${0.1 + rnd() * 0.12})` : `rgba(255, 255, 255, ${0.06 + rnd() * 0.08})`;
          ctx.fill();
        }
        const n = Math.min(320, Math.round((w * h) / 30));
        for (let i = 0; i < n; i++) {
          ctx.fillStyle = rnd() > 0.5 ? 'rgba(255, 255, 255, 0.14)' : 'rgba(0, 0, 0, 0.2)';
          ctx.fillRect((rnd() - 0.5) * w, (rnd() - 0.55) * h, Math.max(0.5, w * 0.012 * rnd()), Math.max(0.5, w * 0.012 * rnd()));
        }
        if (o.texture) o.texture(ctx, rnd, w, h);
        const ao = ctx.createLinearGradient(0, h * 0.22, 0, h * 0.46);
        ao.addColorStop(0, 'rgba(0, 0, 0, 0)');
        ao.addColorStop(1, 'rgba(0, 0, 0, 0.38)');
        ctx.fillStyle = ao;
        ctx.fillRect(-w, h * 0.2, w * 2, h * 0.3);
        ctx.restore();
        path();
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
        ctx.lineWidth = Math.max(0.6, w * 0.01);
        ctx.stroke();
      }

      function woodLimb(ctx, pts, w0, w1, pal, detail) {
        const left = [], right = [];
        pts.forEach((p, i) => {
          const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
          const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
          const nX = -dy / len, nY = dx / len;
          const wd = (w0 + (w1 - w0) * (i / (pts.length - 1))) / 2;
          left.push([p[0] + nX * wd, p[1] + nY * wd]);
          right.push([p[0] - nX * wd, p[1] - nY * wd]);
        });
        const path = () => {
          ctx.beginPath();
          left.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
          for (let i = right.length - 1; i >= 0; i--) ctx.lineTo(right[i][0], right[i][1]);
          ctx.closePath();
        };
        path();
        ctx.fillStyle = pal.base;
        ctx.fill();
        ctx.save();
        path();
        ctx.clip();
        ctx.lineWidth = Math.max(0.8, w0 * 0.3);
        ctx.strokeStyle = pal.dark;
        ctx.beginPath();
        right.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        ctx.stroke();
        ctx.lineWidth = Math.max(0.6, w0 * 0.18);
        ctx.strokeStyle = pal.light;
        ctx.beginPath();
        left.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        ctx.stroke();
        if (detail) {
          ctx.strokeStyle = 'rgba(30, 15, 5, 0.35)';
          ctx.lineWidth = Math.max(0.4, w0 * 0.05);
          [-0.25, 0.1, 0.3].forEach(off => {
            ctx.beginPath();
            pts.forEach((p, i) => {
              const l = left[i], r = right[i];
              const x = (l[0] + r[0]) / 2 + (l[0] - r[0]) * off, y = (l[1] + r[1]) / 2 + (l[1] - r[1]) * off;
              if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
            });
            ctx.stroke();
          });
        }
        ctx.restore();
      }

      function curvePts(x0, y0, cx, cy, x1, y1, n = 10) {
        const out = [];
        for (let i = 0; i <= n; i++) {
          const k = i / n;
          out.push([(1 - k) * (1 - k) * x0 + 2 * (1 - k) * k * cx + k * k * x1, (1 - k) * (1 - k) * y0 + 2 * (1 - k) * k * cy + k * k * y1]);
        }
        return out;
      }

      function drawHardscapeIllustration(ctx, id, w, h, seed = id) {
        ctx.save();
        const rnd = seededRandom(`${id}|${seed}`);
        if (id.startsWith('tt_')) { drawTurtleHardscape(ctx, id, w, h, rnd); ctx.restore(); return; }
        const base = h * 0.45;
        const detail = w >= 30;
        const WOOD = { base: '#6f4220', light: 'rgba(196, 140, 84, 0.55)', dark: 'rgba(40, 20, 8, 0.6)' };
        const veins = (color, n) => (c, r, ww, hh) => {
          c.strokeStyle = color;
          c.lineWidth = Math.max(0.6, ww * 0.012);
          for (let i = 0; i < n; i++) {
            const y0 = (r() - 0.7) * hh;
            c.beginPath();
            c.moveTo(-ww * 0.5, y0);
            c.bezierCurveTo(-ww * 0.2, y0 + (r() - 0.5) * hh * 0.4, ww * 0.1, y0 + (r() - 0.5) * hh * 0.4, ww * 0.5, y0 + (r() - 0.3) * hh * 0.3);
            c.stroke();
          }
        };

        if (id === 'st_seiryu') {
          drawRock(ctx, rnd, w, h, { base: '#5f6b78', light: '#a6b2be', dark: '#232a33', sharp: 0.95, n: 13, jitter: 0.32, texture: veins('rgba(241, 245, 249, 0.75)', 4) });
        } else if (id === 'st_ohko') {
          drawRock(ctx, rnd, w, h, {
            base: '#a8743a', light: '#dcae6f', dark: '#4a2e12', sharp: 0.85, n: 11, jitter: 0.3,
            texture: (c, r, ww, hh) => {
              for (let i = 0; i < 9; i++) {
                const x = (r() - 0.5) * ww * 0.7, y = (r() - 0.65) * hh * 0.8, rx = ww * (0.03 + r() * 0.05);
                c.fillStyle = 'rgba(50, 28, 10, 0.85)';
                c.beginPath(); c.ellipse(x, y, rx, rx * 0.65, r() * 2, 0, Math.PI * 2); c.fill();
                c.strokeStyle = 'rgba(255, 226, 170, 0.4)'; c.lineWidth = Math.max(0.5, ww * 0.01);
                c.beginPath(); c.ellipse(x, y - rx * 0.1, rx, rx * 0.65, r() * 2, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
              }
            }
          });
        } else if (id === 'st_lava') {
          drawRock(ctx, rnd, w, h, {
            base: '#6b1d1d', light: '#a3412f', dark: '#240909', sharp: 0.65, n: 9, smooth: true,
            texture: (c, r, ww, hh) => {
              for (let i = 0; i < 70; i++) {
                c.beginPath(); c.arc((r() - 0.5) * ww * 0.85, (r() - 0.6) * hh * 0.85, Math.max(0.6, ww * 0.018 * r()), 0, Math.PI * 2);
                c.fillStyle = 'rgba(20, 6, 6, 0.75)'; c.fill();
              }
            }
          });
        } else if (id === 'st_unam') {
          drawRock(ctx, rnd, w, h, {
            base: '#30363f', light: '#5c6470', dark: '#111418', sharp: 0.5, n: 10, jitter: 0.2,
            texture: (c, r, ww, hh) => {
              for (let i = 0; i < 7; i++) {
                const y = -hh * 0.45 + i * hh * 0.13;
                c.strokeStyle = i % 2 ? 'rgba(148, 163, 184, 0.28)' : 'rgba(0, 0, 0, 0.35)';
                c.lineWidth = Math.max(0.6, hh * 0.02);
                c.beginPath(); c.moveTo(-ww * 0.5, y);
                c.bezierCurveTo(-ww * 0.15, y + (r() - 0.5) * hh * 0.08, ww * 0.15, y + (r() - 0.5) * hh * 0.08, ww * 0.5, y + (r() - 0.5) * hh * 0.06);
                c.stroke();
              }
            }
          });
        } else if (id === 'st_mountain') {
          drawRock(ctx, rnd, w, h, {
            base: '#6b7280', light: '#b2b8c0', dark: '#2a2e33', sharp: 1.5, n: 14, jitter: 0.25, peak: 0.45,
            texture: (c, r, ww, hh) => {
              c.strokeStyle = 'rgba(0, 0, 0, 0.28)'; c.lineWidth = Math.max(0.6, ww * 0.012);
              for (let i = 0; i < 6; i++) {
                const x = (r() - 0.5) * ww * 0.6;
                c.beginPath(); c.moveTo(x, -hh * 0.4); c.quadraticCurveTo(x + ww * 0.05, 0, x + (r() - 0.5) * ww * 0.2, hh * 0.45); c.stroke();
              }
            }
          });
        } else if (id === 'st_white') {
          drawRock(ctx, rnd, w, h, { base: '#d9dce1', light: '#ffffff', dark: '#868d96', sharp: 0.85, n: 10, smooth: true, texture: veins('rgba(100, 116, 139, 0.35)', 3) });
        } else if (id === 'st_river') {
          contactShadow(ctx, w, h);
          [[-0.18, 0.2, 0.25, 0.2, '#8b8f94'], [0.17, 0.27, 0.2, 0.15, '#7c6f64'], [0.02, 0.1, 0.17, 0.15, '#a3a7ab']].forEach(([x, y, rx, ry, c]) => {
            const cx = x * w, cy = y * h;
            const g = ctx.createRadialGradient(cx - rx * w * 0.35, cy - ry * h * 0.5, 0, cx, cy, rx * w);
            g.addColorStop(0, shade(c, 0.45));
            g.addColorStop(0.6, c);
            g.addColorStop(1, shade(c, -0.45));
            ctx.beginPath();
            ctx.ellipse(cx, cy, rx * w, ry * h, (rnd() - 0.5) * 0.3, 0, Math.PI * 2);
            ctx.fillStyle = g;
            ctx.fill();
          });
        } else if (id === 'st_slate') {
          contactShadow(ctx, w, h);
          [[0.0, 0.3, 0.86, 0.22], [-0.04, 0.08, 0.66, 0.2], [0.05, -0.12, 0.44, 0.18]].forEach(([x, y, sw, sh]) => {
            const x0 = (x - sw / 2) * w, x1 = (x + sw / 2) * w, y0 = y * h - sh * h / 2, y1 = y * h + sh * h / 2;
            ctx.beginPath();
            ctx.moveTo(x0, y1); ctx.lineTo(x0 + w * 0.02, y0 + h * 0.03); ctx.lineTo(x1 - w * 0.03, y0); ctx.lineTo(x1, y1 - h * 0.02); ctx.closePath();
            const g = ctx.createLinearGradient(0, y0, 0, y1);
            g.addColorStop(0, '#6b7280'); g.addColorStop(0.25, '#3f4652'); g.addColorStop(1, '#1f242c');
            ctx.fillStyle = g; ctx.fill();
            ctx.strokeStyle = 'rgba(0, 0, 0, 0.4)'; ctx.lineWidth = Math.max(0.5, w * 0.008);
            for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(x0 + w * 0.01, y0 + (y1 - y0) * k / 4); ctx.lineTo(x1 - w * 0.01, y0 + (y1 - y0) * k / 4 + (rnd() - 0.5) * h * 0.02); ctx.stroke(); }
          });
        } else if (id === 'dw_branch') {
          contactShadow(ctx, w, h);
          const trunk = curvePts(-0.2 * w, base, -0.05 * w, -0.05 * h, 0.32 * w, -0.44 * h, 12);
          [[0.3, -0.38, -0.36], [0.5, 0.36, -0.2], [0.65, -0.05, -0.45], [0.42, 0.15, -0.42]].forEach(([k, ex, ey]) => {
            const p = trunk[Math.round(k * 12)];
            woodLimb(ctx, curvePts(p[0], p[1], (p[0] + ex * w) / 2, (p[1] + ey * h) / 2 + h * 0.05, ex * w, ey * h, 8), w * 0.045, w * 0.01, WOOD, detail);
          });
          woodLimb(ctx, trunk, w * 0.1, w * 0.025, WOOD, detail);
        } else if (id === 'dw_mangrove') {
          contactShadow(ctx, w, h);
          const RED = { base: '#7a3b1f', light: 'rgba(214, 140, 96, 0.5)', dark: 'rgba(40, 12, 4, 0.6)' };
          [[-0.4, 0.45], [0.38, 0.45], [-0.15, 0.46]].forEach(([x, y]) => woodLimb(ctx, curvePts(0, base - h * 0.15, x * 0.6 * w, base - h * 0.05, x * w, y * h, 6), w * 0.08, w * 0.02, RED, detail));
          woodLimb(ctx, curvePts(0, base, -0.05 * w, -0.05 * h, -0.18 * w, -0.42 * h, 10), w * 0.2, w * 0.06, RED, detail);
          woodLimb(ctx, curvePts(-0.02 * w, 0.05 * h, 0.15 * w, -0.15 * h, 0.2 * w, -0.4 * h, 8), w * 0.1, w * 0.03, RED, detail);
        } else if (id === 'dw_log') {
          contactShadow(ctx, w, h);
          const y0 = -0.2 * h, y1 = 0.42 * h;
          const g = ctx.createLinearGradient(0, y0, 0, y1);
          g.addColorStop(0, '#8a5a2e'); g.addColorStop(0.4, '#6b4220'); g.addColorStop(1, '#2f1b0c');
          ctx.beginPath(); ctx.roundRect(-0.4 * w, y0, 0.72 * w, y1 - y0, (y1 - y0) * 0.45); ctx.fillStyle = g; ctx.fill();
          ctx.strokeStyle = 'rgba(30, 15, 5, 0.45)'; ctx.lineWidth = Math.max(0.6, w * 0.01);
          for (let k = 0; k < 5; k++) { const y = y0 + (y1 - y0) * (0.15 + k * 0.17); ctx.beginPath(); ctx.moveTo(-0.38 * w, y); ctx.bezierCurveTo(-0.1 * w, y + (rnd() - 0.5) * h * 0.05, 0.1 * w, y + (rnd() - 0.5) * h * 0.05, 0.3 * w, y); ctx.stroke(); }
          const cy = (y0 + y1) / 2, ry = (y1 - y0) / 2;
          ctx.beginPath(); ctx.ellipse(0.32 * w, cy, 0.1 * w, ry, 0, 0, Math.PI * 2); ctx.fillStyle = '#a4743f'; ctx.fill();
          ctx.strokeStyle = 'rgba(80, 45, 15, 0.6)';
          for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.ellipse(0.32 * w, cy, 0.1 * w * (1 - k * 0.18), ry * (1 - k * 0.18), 0, 0, Math.PI * 2); ctx.stroke(); }
          ctx.beginPath(); ctx.ellipse(0.32 * w, cy, 0.05 * w, ry * 0.5, 0, 0, Math.PI * 2); ctx.fillStyle = '#120a04'; ctx.fill();
        } else if (id === 'dw_bonsai') {
          contactShadow(ctx, w, h);
          const trunk = curvePts(0, base, -0.2 * w, -0.05 * h, 0.05 * w, -0.2 * h, 12);
          woodLimb(ctx, trunk, w * 0.12, w * 0.04, WOOD, detail);
          woodLimb(ctx, curvePts(-0.03 * w, -0.05 * h, -0.15 * w, -0.12 * h, -0.25 * w, -0.16 * h, 6), w * 0.04, w * 0.015, WOOD, detail);
          woodLimb(ctx, curvePts(0.02 * w, -0.12 * h, 0.15 * w, -0.16 * h, 0.24 * w, -0.2 * h, 6), w * 0.04, w * 0.015, WOOD, detail);
          [[-0.22, -0.2, 0.2, 0.1], [0.22, -0.24, 0.2, 0.1], [0.0, -0.34, 0.26, 0.12]].forEach(([x, y, rx, ry]) => {
            ctx.fillStyle = 'rgba(20, 60, 20, 0.85)';
            ctx.beginPath(); ctx.ellipse(x * w, y * h, rx * w, ry * h, 0, 0, Math.PI * 2); ctx.fill();
            for (let i = 0; i < 60; i++) {
              const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd());
              ctx.fillStyle = mixColor('#166534', '#84cc16', rnd() * 0.8);
              ctx.beginPath(); ctx.arc(x * w + Math.cos(a) * rr * rx * w, y * h + Math.sin(a) * rr * ry * h, Math.max(0.6, w * 0.015), 0, Math.PI * 2); ctx.fill();
            }
          });
        } else if (id === 'dw_root') {
          contactShadow(ctx, w, h);
          const knot = [0.0, -0.3 * h];
          for (let i = 0; i < 8; i++) {
            const ex = (-0.45 + i * 0.13 + (rnd() - 0.5) * 0.06) * w;
            const ey = i % 3 === 0 ? (-0.1 + rnd() * 0.3) * h : base;
            woodLimb(ctx, curvePts(knot[0], knot[1], (knot[0] + ex) / 2 + (rnd() - 0.5) * w * 0.2, knot[1] + (rnd() * 0.3) * h, ex, ey, 9), w * 0.06, w * 0.008, { base: '#7a4e22', light: 'rgba(214, 170, 110, 0.5)', dark: 'rgba(40, 20, 6, 0.6)' }, detail);
          }
          woodLimb(ctx, curvePts(0, -0.3 * h, 0.05 * w, -0.4 * h, 0.12 * w, -0.46 * h, 5), w * 0.06, w * 0.02, WOOD, detail);
        } else if (id === 'dw_arch') {
          contactShadow(ctx, w, h);
          const pts = [];
          for (let i = 0; i <= 16; i++) { const a = Math.PI + (i / 16) * Math.PI; pts.push([Math.cos(a) * 0.38 * w, base + Math.sin(a) * h * 0.85 + (rnd() - 0.5) * h * 0.04]); }
          woodLimb(ctx, pts.slice(0, 9), w * 0.11, w * 0.06, WOOD, detail);
          woodLimb(ctx, pts.slice(8), w * 0.06, w * 0.1, WOOD, detail);
          woodLimb(ctx, curvePts(-0.05 * w, -0.35 * h, 0.05 * w, -0.48 * h, 0.15 * w, -0.5 * h, 5), w * 0.03, w * 0.01, WOOD, detail);
        } else if (id === 'dc_shrimp_tube' || id === 'dc_pleco_cave') {
          contactShadow(ctx, w, h);
          const tc = (cx, cy, rw, rh) => {
            const g = ctx.createLinearGradient(0, cy - rh, 0, cy + rh);
            g.addColorStop(0, '#d97706'); g.addColorStop(0.5, '#b45309'); g.addColorStop(1, '#6b2f06');
            ctx.beginPath(); ctx.roundRect(cx - rw, cy - rh, rw * 2, rh * 2, rh * 0.9); ctx.fillStyle = g; ctx.fill();
            ctx.beginPath(); ctx.ellipse(cx + rw * 0.85, cy, rh * 0.42, rh * 0.95, 0, 0, Math.PI * 2); ctx.fillStyle = '#c2620f'; ctx.fill();
            ctx.beginPath(); ctx.ellipse(cx + rw * 0.85, cy, rh * 0.3, rh * 0.72, 0, 0, Math.PI * 2); ctx.fillStyle = '#140c06'; ctx.fill();
          };
          if (id === 'dc_shrimp_tube') {
            tc(-0.18 * w, 0.28 * h, 0.2 * w, 0.17 * h);
            tc(0.2 * w, 0.28 * h, 0.2 * w, 0.17 * h);
            tc(0.0, -0.05 * h, 0.2 * w, 0.17 * h);
          } else {
            const g = ctx.createLinearGradient(0, -0.3 * h, 0, base);
            g.addColorStop(0, '#d97706'); g.addColorStop(1, '#7c2d12');
            ctx.beginPath(); ctx.arc(0, base, 0.36 * w, Math.PI, 0); ctx.closePath(); ctx.fillStyle = g; ctx.fill();
            ctx.strokeStyle = 'rgba(70, 25, 5, 0.45)'; ctx.lineWidth = Math.max(0.6, w * 0.012);
            for (let k = 1; k < 5; k++) { ctx.beginPath(); ctx.arc(0, base, 0.36 * w * (k / 5) + 0.05 * w, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
            ctx.beginPath(); ctx.arc(0, base, 0.18 * w, Math.PI, 0); ctx.closePath(); ctx.fillStyle = '#140c06'; ctx.fill();
          }
        } else if (id === 'dc_ruin_arch') {
          contactShadow(ctx, w, h);
          const block = (x, y, bw, bh) => {
            const g = ctx.createLinearGradient(x, y, x + bw, y + bh);
            g.addColorStop(0, '#b6bcc4'); g.addColorStop(1, '#5d646e');
            ctx.fillStyle = g; ctx.fillRect(x, y, bw, bh);
            ctx.strokeStyle = 'rgba(30, 35, 40, 0.55)'; ctx.lineWidth = Math.max(0.5, w * 0.01); ctx.strokeRect(x, y, bw, bh);
          };
          for (let k = 0; k < 4; k++) { block(-0.36 * w, base - (k + 1) * 0.19 * h, 0.17 * w, 0.19 * h); block(0.19 * w, base - (k + 1) * 0.19 * h, 0.17 * w, 0.19 * h); }
          block(-0.4 * w, base - 0.92 * h, 0.8 * w, 0.16 * h);
          for (let i = 0; i < 70; i++) {
            ctx.fillStyle = mixColor('#166534', '#84cc16', rnd() * 0.8, 0.9);
            ctx.beginPath(); ctx.arc((rnd() - 0.5) * 0.8 * w, base - 0.92 * h + rnd() * 0.06 * h, Math.max(0.6, w * 0.018), 0, Math.PI * 2); ctx.fill();
          }
        } else {
          contactShadow(ctx, w, h);
          const r = Math.min(w, h) * 0.36;
          const cy = base - r;
          const g = ctx.createRadialGradient(-r * 0.35, cy - r * 0.35, r * 0.1, 0, cy, r);
          g.addColorStop(0, '#65a30d'); g.addColorStop(0.7, '#166534'); g.addColorStop(1, '#0b2a12');
          ctx.beginPath(); ctx.arc(0, cy, r, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
          ctx.lineWidth = Math.max(0.5, r * 0.04);
          for (let i = 0; i < 90; i++) {
            const a = rnd() * Math.PI * 2;
            ctx.strokeStyle = mixColor('#14532d', '#84cc16', rnd() * 0.8);
            ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 0.92, cy + Math.sin(a) * r * 0.92); ctx.lineTo(Math.cos(a) * r * 1.08, cy + Math.sin(a) * r * 1.08); ctx.stroke();
          }
        }
        ctx.restore();
      }

      // =========================================================================
      // 10. 2D AQUARIUM & FLOW BLUEPRINT RENDERING
      // =========================================================================
      function get2DTankBounds(canvas) {
        const dims = getTankDims();
        const wiring = state.wiringMode !== 'off';
        const padX = Math.max(20, canvas.width * 0.05) + (wiring ? 12 : 0);
        const topper = state.hardscapeItems.some(it => it.id === 'tt_topper');
        const ceilingLamp = ['track', 'hanging'].includes(getLight().style);
        const padTop = Math.max(wiring ? 26 : 22, canvas.height * (wiring ? 0.07 : 0.09)) + (topper || ceilingLamp ? canvas.height * (topper ? 0.24 : 0.16) : 0);
        const padBot = wiring ? canvas.height * 0.36 : Math.max(18, canvas.height * 0.05); // hint row now sits below the canvas
        const maxW = canvas.width - padX * 2;
        const maxH = canvas.height - padTop - padBot;

        const targetRatio = Math.max(0.75, Math.min(3.2, dims.w / Math.max(10, dims.h)));
        let drawW = maxW;
        let drawH = drawW / targetRatio;

        if (drawH > maxH) {
          drawH = maxH;
          drawW = drawH * targetRatio;
        }

        return {
          x: padX + (maxW - drawW) / 2,
          y: padTop + (maxH - drawH) / 2,
          w: drawW,
          h: drawH
        };
      }

      function fitCanvasToDisplay(canvas) {
        const W = Math.round(canvas.offsetWidth || canvas.getBoundingClientRect().width);   // layout size (unaffected by the full-screen turn)
        const H = Math.round(canvas.offsetHeight || canvas.getBoundingClientRect().height);
        const dpr = Math.min(3, window.devicePixelRatio || 1);
        const bw = Math.max(1, Math.round(W * dpr));
        const bh = Math.max(1, Math.round(H * dpr));
        if (canvas.width !== bw || canvas.height !== bh) {
          canvas.width = bw;
          canvas.height = bh;
        }
        return { W, H, dpr };
      }

      // ---- algae look: green haze → speckles on the glass → a film along the bottom & surface → hair algae tufts
      const ALGAE_SEED = (() => { let x = 1234567; const r = () => ((x = (x * 16807) % 2147483647) / 2147483647); return Array.from({ length: 420 }, () => [r(), r(), r(), r()]); })();
      function drawAlgae(ctx, tank, hardNorm) {
        const A = state.algaeLevel;
        if (A < 3) return;
        const k = Math.min(1, A / 100);
        ctx.save();
        ctx.beginPath(); ctx.rect(tank.x, tank.y, tank.w, tank.h); ctx.clip();
        // 1) green haze on the front glass
        const g = ctx.createLinearGradient(0, tank.y, 0, tank.y + tank.h);
        g.addColorStop(0, `rgba(96, 170, 70, ${0.05 + k * 0.16})`);
        g.addColorStop(1, `rgba(60, 128, 44, ${0.08 + k * 0.30})`);
        ctx.fillStyle = g;
        ctx.fillRect(tank.x, tank.y, tank.w, tank.h);
        // 2) spot algae on the glass (more toward the bottom and the lit side)
        const nSpots = Math.round(ALGAE_SEED.length * Math.min(1, A / 70));
        for (let i = 0; i < nSpots; i++) {
          const [rx, ry, rr, ra] = ALGAE_SEED[i];
          const y = tank.y + tank.h * (0.06 + Math.pow(ry, 0.7) * 0.92);
          const x = tank.x + tank.w * rx;
          const r = (0.8 + rr * 2.4) * (0.6 + k * 0.9) * Math.max(1, tank.w / 520);
          ctx.fillStyle = `rgba(${ra > 0.7 ? 128 : 72}, ${ra > 0.7 ? 140 : 150}, ${ra > 0.7 ? 60 : 58}, ${0.25 + k * 0.45})`;
          ctx.beginPath(); ctx.ellipse(x, y, r, r * (0.7 + ra * 0.5), ra * 3, 0, Math.PI * 2); ctx.fill();
        }
        // 3) film along the substrate line and the water surface
        const floorY = tank.y + (state._floorNy ?? 0.9) * tank.h;
        if (A > 15) {
          const band = tank.h * (0.02 + k * 0.07);
          const fg = ctx.createLinearGradient(0, floorY - band, 0, floorY + 2);
          fg.addColorStop(0, 'rgba(70, 140, 50, 0)');
          fg.addColorStop(1, `rgba(70, 140, 50, ${0.25 + k * 0.4})`);
          ctx.fillStyle = fg; ctx.fillRect(tank.x, floorY - band, tank.w, band + 2);
          const sg = ctx.createLinearGradient(0, tank.y, 0, tank.y + band);
          sg.addColorStop(0, `rgba(90, 150, 60, ${0.2 + k * 0.35})`);
          sg.addColorStop(1, 'rgba(90, 150, 60, 0)');
          ctx.fillStyle = sg; ctx.fillRect(tank.x, tank.y, tank.w, band);
        }
        // 4) hair / thread algae tufts on hardscape tops and along the substrate
        if (A > 30) {
          const kk = (A - 30) / 70;
          const len = tank.h * (0.025 + kk * 0.09);
          const t = performance.now() / 1000;
          const tuft = (x, y, n, seed) => {
            ctx.strokeStyle = `rgba(110, 170, 70, ${0.55 + kk * 0.35})`;
            ctx.lineWidth = Math.max(0.8, tank.w / 600);
            for (let j = 0; j < n; j++) {
              const off = (ALGAE_SEED[(seed + j) % ALGAE_SEED.length][0] - 0.5) * len * 1.2;
              const l = len * (0.5 + ALGAE_SEED[(seed + j * 3) % ALGAE_SEED.length][1] * 0.6);
              const sway = Math.sin(t * 1.3 + seed + j) * l * 0.18;
              ctx.beginPath(); ctx.moveTo(x + off, y);
              ctx.quadraticCurveTo(x + off + sway * 0.5, y - l * 0.55, x + off + sway, y - l);
              ctx.stroke();
            }
          };
          (hardNorm || []).forEach((h, i) => tuft(tank.x + h.cx * tank.w, tank.y + h.top * tank.h + 2, 5 + Math.round(kk * 9), i * 17));
          const nFloor = Math.round(4 + kk * 14);
          for (let i = 0; i < nFloor; i++) tuft(tank.x + tank.w * ALGAE_SEED[i + 200][0], floorY + 1, 3 + Math.round(kk * 4), i * 7 + 5);
        }
        ctx.restore();
      }

      function drawAquarium2DScene() {
        if (state.tankCollapsed) return;
        const canvas = document.getElementById('aquariumCanvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        // Hi-DPI: backing store = CSS size × devicePixelRatio, drawing stays in CSS px
        const { W, H, dpr } = fitCanvasToDisplay(canvas);
        // skip frames while the collapse/expand animation leaves the canvas too small to lay out
        if (W < 80 || H < 80) return;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const view = { width: W, height: H };

        ctx.clearRect(0, 0, W, H);

        ctx.save();
        const cx = W / 2;
        const cy = H / 2;
        ctx.translate(cx, cy);
        ctx.scale(state.zoom, state.zoom);
        ctx.translate(-cx, -cy);

        const tank = get2DTankBounds(view);
        const sub = getSubstrate();
        const light = getLight();
        const isLit = state.computed.isLightActuallyOn;

        const waterGrad = ctx.createLinearGradient(0, tank.y, 0, tank.y + tank.h);
        if (isLit) {
          const b = 0.35 + (state.lightBrightness / 100) * 0.65;
          waterGrad.addColorStop(0, `rgba(${Math.round(18 * b)}, ${Math.round(135 * b)}, ${Math.round(168 * b)}, 0.80)`);
          waterGrad.addColorStop(0.55, `rgba(${Math.round(9 * b)}, ${Math.round(68 * b)}, ${Math.round(106 * b)}, 0.88)`);
          waterGrad.addColorStop(1, '#041326');
        } else {
          waterGrad.addColorStop(0, '#07152b');
          waterGrad.addColorStop(1, '#020612');
        }
        ctx.fillStyle = waterGrad;
        ctx.fillRect(tank.x, tank.y, tank.w, tank.h);

        if (light.id !== 'off') {
          // the light's legs stand on the tank ends; next to a basking topper they stand on the rim beside it
          const legL = tank.x + 1, legR = tank.x + tank.w - 1;   // brackets on both tank ends (a basking topper sits over the light)
          const inset = 2;
          const barX = legL + inset;
          const barW = Math.max(tank.w * 0.2, legR - legL - inset * 2);
          if (light.style === 'track' || light.style === 'hanging') {
            drawCeilingLights(ctx, tank, light, isLit);
          } else if (light.style === 'pendant') {
            // Hanging / cantilever lamp fixture
            ctx.strokeStyle = '#94a3b8';
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.moveTo(tank.x + tank.w * 0.5, tank.y - 18);
            ctx.lineTo(tank.x + tank.w * 0.5, tank.y - 10);
            ctx.stroke();
            ctx.fillStyle = '#0f172a';
            ctx.beginPath();
            ctx.roundRect(tank.x + tank.w * 0.34, tank.y - 12, tank.w * 0.32, 7, 3);
            ctx.fill();
            if (isLit) {
              ctx.save();
              ctx.shadowColor = light.color;
              ctx.shadowBlur = 14;
              ctx.fillStyle = light.color;
              ctx.fillRect(tank.x + tank.w * 0.36, tank.y - 6, tank.w * 0.28, 2.5);
              ctx.restore();
            }
          } else if (light.style === 'dual') {
            // Dual high-output light bars
            [-3, 3].forEach((offsetY, idx) => {
              ctx.fillStyle = idx === 0 ? '#1e293b' : '#334155';
              ctx.fillRect(barX, tank.y - 13 + offsetY, barW, 5);
            });
            if (isLit) {
              ctx.save();
              ctx.shadowColor = light.color;
              ctx.shadowBlur = 15;
              ctx.fillStyle = light.color;
              ctx.fillRect(barX + 4, tank.y - 6, barW - 8, 3);
              ctx.restore();
            }
          } else {
            ctx.strokeStyle = light.style === 'slim' ? '#94a3b8' : '#64748b';
            ctx.lineWidth = 2;
            ctx.beginPath();
            // end brackets resting on the rim and hooking over the glass
            const hook = (x, out) => { ctx.moveTo(x, tank.y - 8); ctx.lineTo(x, tank.y - 1); ctx.lineTo(x + out * 4, tank.y - 1); ctx.lineTo(x + out * 4, tank.y + 5); };
            hook(legL, -1);
            hook(legR, 1);
            ctx.stroke();

            ctx.fillStyle = light.style === 'slim' ? '#0f172a' : '#1e293b';
            ctx.fillRect(barX, tank.y - 12, barW, light.style === 'slim' ? 5 : 6);
            if (isLit) {
              ctx.save();
              ctx.shadowColor = light.color;
              ctx.shadowBlur = light.style === 'wrgb' ? 14 : 9;
              ctx.fillStyle = light.color;
              ctx.fillRect(barX + 4, tank.y - 7, barW - 8, 2.5);
              ctx.restore();
            }
          }
        }

        ctx.save();
        ctx.beginPath();
        ctx.rect(tank.x, tank.y, tank.w, tank.h);
        ctx.clip();

        if (isLit) {
          const rayAlpha = 0.03 + (state.lightBrightness / 100) * 0.055;
          for (let r = 0; r < 4; r++) {
            const rx = tank.x + tank.w * (0.20 + r * 0.20);
            const rayGrad = ctx.createLinearGradient(rx, tank.y, rx + 22, tank.y + tank.h * 0.85);
            rayGrad.addColorStop(0, `rgba(186, 230, 253, ${rayAlpha})`);
            rayGrad.addColorStop(1, 'rgba(186, 230, 253, 0)');
            ctx.fillStyle = rayGrad;
            ctx.beginPath();
            ctx.moveTo(rx - 16, tank.y);
            ctx.lineTo(rx + 16, tank.y);
            ctx.lineTo(rx + 50, tank.y + tank.h * 0.88);
            ctx.lineTo(rx - 28, tank.y + tank.h * 0.88);
            ctx.closePath();
            ctx.fill();
          }
        }

        if (state.showGrid) {
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.10)';
          ctx.lineWidth = 1;
          for (let gx = 1; gx < 6; gx++) {
            const px = tank.x + (tank.w / 6) * gx;
            ctx.beginPath();
            ctx.moveTo(px, tank.y);
            ctx.lineTo(px, tank.y + tank.h);
            ctx.stroke();
          }
          for (let gy = 1; gy < 4; gy++) {
            const py = tank.y + (tank.h / 4) * gy;
            ctx.beginPath();
            ctx.moveTo(tank.x, py);
            ctx.lineTo(tank.x + tank.w, py);
            ctx.stroke();
          }
        }

        const waveY = tank.y + tank.h * surfNy();
        if (surfNy() > 0.1) {   // empty space above a lowered water line
          const ag = ctx.createLinearGradient(0, tank.y, 0, waveY);
          ag.addColorStop(0, 'rgba(4, 9, 20, 0.62)'); ag.addColorStop(1, 'rgba(10, 20, 36, 0.5)');
          ctx.fillStyle = ag; ctx.fillRect(tank.x, tank.y, tank.w, waveY - tank.y);
        }
        ctx.strokeStyle = 'rgba(125, 211, 252, 0.65)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let x = tank.x; x <= tank.x + tank.w; x += 10) {
          const wy = waveY + Math.sin(x * 0.045 + performance.now() * 0.0032) * 2;
          if (x === tank.x) ctx.moveTo(x, wy);
          else ctx.lineTo(x, wy);
        }
        ctx.stroke();

        drawFiltersIn2D(ctx, tank);

        if (sub.id !== 'bare') {
          const subH = Math.min(tank.h * 0.24, Math.max(12, (state.substrateDepthCm / 36) * tank.h));
          const subY = tank.y + tank.h - subH;
          state._floorNy = (subY - tank.y) / tank.h + 0.008;
          ctx.fillStyle = sub.color;
          ctx.fillRect(tank.x, subY, tank.w, subH);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.09)';
          ctx.fillRect(tank.x, subY, tank.w, 2);
          ctx.fillStyle = sub.grain;
          for (let i = 0; i < 65; i++) {
            const gx = tank.x + ((i * 53) % Math.max(10, Math.floor(tank.w - 6))) + 3;
            const gy = subY + ((i * 29) % Math.max(6, Math.floor(subH - 4))) + 3;
            ctx.fillRect(gx, gy, 2.2, 1.8);
          }
        }

        photo._tank = { w: tank.w, h: tank.h };
        drawPhotoBackground(ctx, tank);

        const tankDimsCm = getTankDims();
        const itemBounds = [];
        const hardNorm = [];
        const toppers = [];
        if (sub.id === 'bare') state._floorNy = 0.985;
        state.hardscapeItems.forEach(item => {
          const def = HARDSCAPES.find(h => h.id === item.id);
          if (!def) return;
          const hcm = getItemCm(def.id, item.size);
          const itemW = (hcm.w / tankDimsCm.w) * tank.w;
          const itemH = (hcm.h / tankDimsCm.h) * tank.h;
          const side = SIDE_IDS.has(def.id) ? (item.nx < 0.5 ? 1 : -1) : 0;
          let px = side ? (side > 0 ? tank.x + itemW * 0.5 : tank.x + tank.w - itemW * 0.5) : Math.max(tank.x + itemW * 0.38, Math.min(tank.x + tank.w - itemW * 0.38, tank.x + item.nx * tank.w));
          const baseY = TOP_IDS.has(def.id) ? tank.y + itemH * 0.57 : FLOAT_IDS.has(def.id) ? tank.y + tank.h * surfNy() + itemH * 0.87 - Math.min(itemH * 0.32, tank.h * 0.055) : (side ? Math.min(tank.y + tank.h * 0.95, tank.y + item.ny * tank.h) : groundY(tank, item.ny, item.nx, null));   // wood and stone always stand on the substrate
          const centerY = baseY - itemH * 0.45;
          const rot = side ? 0 : (item.rot || 0) * Math.PI / 180;
          const fx = side ? side : (item.flip ? -1 : 1);
          // real outline of the art, rotated about the base pivot → keep it inside the glass and know when it touches a side wall
          let wall = null, hullRel = null;
          if (!side && !TOP_IDS.has(def.id) && !FLOAT_IDS.has(def.id)) {
            const hull = hardscapeHull(getHardscapeCanvas(def.id, itemW, itemH, item.uid));
            const c = Math.cos(rot), sn = Math.sin(rot), oy = centerY - baseY;
            let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
            hull.forEach(([hx, hy]) => {
              const x = hx * fx, y = hy + oy;
              const X = x * c - y * sn, Y = x * sn + y * c;
              if (X < minX) minX = X; if (X > maxX) maxX = X; if (Y < minY) minY = Y; if (Y > maxY) maxY = Y;
            });
            const lo = tank.x - minX, hi = tank.x + tank.w - maxX;
            px = lo <= hi ? Math.max(lo, Math.min(hi, tank.x + item.nx * tank.w)) : tank.x + tank.w / 2;
            hullRel = hull.map(([hx, hy]) => { const x = hx * fx, y = hy + oy; return [x * c - y * sn, x * sn + y * c]; });
            const cmPerPx = tankDimsCm.w / tank.w;
            wall = {
              l: px + minX, r: px + maxX, t: baseY + minY, b: baseY + maxY,
              gapL: Math.max(0, (px + minX - tank.x) * cmPerPx), gapR: Math.max(0, (tank.x + tank.w - (px + maxX)) * cmPerPx),
              tankX: tank.x, tankW: tank.w, tankY: tank.y, tankH: tank.h
            };
          }
          if (TOP_IDS.has(def.id)) toppers.push({ id: def.id, px, centerY, fx, itemW, itemH, uid: item.uid });
          ctx.save();
          if (TOP_IDS.has(def.id)) ctx.globalAlpha = 0;   // drawn later, outside the water clip
          if (rot) { ctx.beginPath(); ctx.rect(tank.x, tank.y, tank.w, tank.h); ctx.clip(); }
          // pivot on the base point so rotated pieces stay planted in the substrate
          ctx.translate(px, baseY);
          if (rot) ctx.rotate(rot);
          ctx.scale(fx, 1);
          ctx.translate(0, centerY - baseY);
          drawHardscapeCached(ctx, def.id, itemW, itemH, item.uid);
          ctx.restore();
          itemBounds.push({
            uid: item.uid, x: px - itemW * 0.42, y: centerY - itemH * 0.5, w: itemW * 0.84, h: itemH * 0.97,
            baseX: px, baseY, pivotX: px, pivotY: baseY, rot, wall,
            label: `${loc(def.name)} · ${item.size || 'M'} ${hcm.w}×${hcm.h}cm`
          });
          // perch point: solid items use their top; branchy wood uses a point on an actual limb
          const anchor = WOOD_ANCHOR[def.id];
          const lx = (anchor ? anchor[0] * itemW : 0) * fx;
          const ly = (centerY + (anchor ? anchor[1] : -0.38) * itemH) - baseY;
          const ax = px + lx * Math.cos(rot) - ly * Math.sin(rot);
          const ay = baseY + lx * Math.sin(rot) + ly * Math.cos(rot);
          const N = (x, y) => [(x - tank.x) / tank.w, (y - tank.y) / tank.h];
          let rampPath = null;
          if (TOP_IDS.has(def.id)) {
            const r = topperRamp(tank, px, centerY, fx, itemW, itemH);
            rampPath = [N(r.x1, r.y1), N(r.x0, r.y0), N(ax, ay)];
          } else if (def.id === 'tt_float_dock') {
            const X = (k) => px + fx * k * itemW, Y = (k) => centerY + k * itemH;
            rampPath = [N(X(0.47), Y(0.5)), N(X(0.18), Y(-0.4)), N(ax, ay)];
          } else if (def.id === 'tt_cork') {
            rampPath = [N(ax + itemW * 0.42, tank.y + tank.h * surfNy() + 3), N(ax, ay)];
          }
          const polyN = hullRel ? hullRel.map(([X, Y]) => [(px + X - tank.x) / tank.w, (baseY + Y - tank.y) / tank.h]) : null;
          const perchTop = (!anchor && polyN) ? polyTopAt(polyN, (ax - tank.x) / tank.w) : null;   // stones: animals rest on the real outline
          hardNorm.push({
            poly: polyN,
            path: rampPath,
            cx: (ax - tank.x) / tank.w,
            half: (itemW * (anchor ? 0.06 : 0.28) * Math.max(0.35, Math.abs(Math.cos(rot)))) / tank.w,
            top: Math.max(-0.1, Math.min(0.97, perchTop !== null ? perchTop : (ay - tank.y) / tank.h)),
            cave: CAVE_IDS.has(def.id),
            bask: BASK_IDS.has(def.id)
          });
        });

        (state.previewDays ? previewPlants(state.previewDays) : state.plantItems).forEach(item => {
          let rested = null;
          const def = PLANTS.find(p => p.id === item.id);
          if (!def) return;
          const pcm0 = getItemCm(def.id, item.size);
          const gsc = plantGrowScale(def, item.gr || 1);
          const pcm = { w: pcm0.w * gsc.w, h: pcm0.h * gsc.h };
          const itemW = (pcm.w / tankDimsCm.w) * tank.w;
          let itemH = Math.max(def.zone === 'fl' ? 14 : 8, (pcm.h / tankDimsCm.h) * tank.h);
          let px = Math.max(tank.x + itemW * 0.38, Math.min(tank.x + tank.w - itemW * 0.38, tank.x + item.nx * tank.w));
          let centerY;
          if (def.zone === 'fl') {
            centerY = tank.y + tank.h * (surfNy() + 0.03) + itemH * 0.20;
          } else {
            const subBand = sub.id === 'bare' ? 0 : Math.max(0, tank.y + tank.h - (tank.y + (state._floorNy ?? 0.9) * tank.h));
            const rootY = groundY(tank, item.ny, item.nx, ATTACHED_PLANTS.has(def.id) ? hardNorm.filter(h => !h.bask) : null, ATTACHED_PLANTS.has(def.id) ? 0 : groundSinkN() * tank.h);   // rooted plants sit on the same ground line as the bottom animals
            rested = groundY.rest;
            if (rested) {
              // tied onto a stone: keep the base over the stone (not hanging off its edge)
              const m = Math.min(itemW * 0.18, (rested.hi - rested.lo) / 2);
              const shift = Math.max(rested.lo + m, Math.min(rested.hi - m, 0));
              px += shift;
              rested = { lo: rested.lo - shift, hi: rested.hi - shift };
            }
            const waterTop = tank.y + tank.h * 0.1;
            itemH = Math.min(itemH, Math.max(8, (rootY - waterTop) / 0.92));
            centerY = rootY - itemH * 0.46;
          }
          const rot = (item.rot || 0) * Math.PI / 180;
          const pivotY = def.zone === 'fl' ? centerY : centerY + itemH * 0.46;
          ctx.save();
          if (rot) { ctx.beginPath(); ctx.rect(tank.x, tank.y, tank.w, tank.h); ctx.clip(); }
          ctx.translate(px, pivotY);
          if (rot) ctx.rotate(rot);
          ctx.scale(item.flip ? -1 : 1, 1);
          ctx.translate(0, centerY - pivotY);
          { const fw = flowAt((px - tank.x) / tank.w, (centerY - itemH * 0.2 - tank.y) / tank.h); PLANT_FLOW = { s: Math.min(1, fw.s), bias: Math.max(-0.35, Math.min(0.35, fw.vx * 0.3)) * (item.flip ? -1 : 1) }; }
          PLANT_ATTACH = rested ? (item.flip ? { lo: -rested.hi * 0.85, hi: -rested.lo * 0.85 } : { lo: rested.lo * 0.85, hi: rested.hi * 0.85 }) : null;
          drawPlantIllustration(ctx, def.id, itemW, itemH, item.uid, performance.now() / 1000);
          PLANT_ATTACH = null;
          PLANT_FLOW = { s: 0, bias: 0 };
          ctx.restore();
          itemBounds.push({
            uid: item.uid, x: px - itemW * 0.48, y: centerY - itemH * (def.zone === 'fl' ? 0.32 : 0.5), w: itemW * 0.96, h: itemH * (def.zone === 'fl' ? 0.78 : 0.97),
            baseX: px, baseY: def.zone === 'fl' ? centerY - itemH * 0.2 : centerY + itemH * 0.46, pivotX: px, pivotY, rot,
            label: `${loc(def.name)} · ${item.size || 'M'} ↕${pcm.h}cm`
          });
        });
        state._itemBounds = itemBounds;
        state._hardNorm = hardNorm;

        ctx.fillStyle = '#f59e0b';
        state.pellets.forEach(p => {
          ctx.beginPath();
          ctx.arc(tank.x + p.nx * tank.w, tank.y + p.ny * tank.h, 2.6, 0, Math.PI * 2);
          ctx.fill();
        });

        drawDetritus(ctx, tank);   // after the plants: mulm settles on the carpet and the sand alike
        drawPoops(ctx, tank);

        if (state.particles.length) {
          ctx.fillStyle = sub.grain || '#a8a29e';
          state.particles.forEach(pt => {
            ctx.globalAlpha = Math.max(0, pt.life) * 0.8;
            ctx.fillRect(tank.x + pt.nx * tank.w - 1, tank.y + pt.ny * tank.h - 1, 2, 2);
          });
          ctx.globalAlpha = 1;
        }

        const floorNyNow = state._floorNy ?? 0.9;
        const fishHits = [];
        state._fishHits = fishHits;
        const drawEnt = (ent) => {
          const px = tank.x + (ent.nx + (ent.jx || 0)) * tank.w;
          const py = tank.y + ent.ny * tank.h;
          // real-scale length: species size (cm) against the tank width (cm)
          const ageNow = fishAgeOf(ent.key, state.previewDays || 0);
          const look = sexLook(ent, ageNow);
          const fishLen = Math.max(ent.sp.cat === 'turtle' ? 16 : (ageNow != null && ageNow < 0 ? 3 : 7), (ent.sp.sizeCm * fishSizeFrac(ent.sp, ageNow) * look.scale / tankDimsCm.w) * tank.w);
          // benthic animals rest their belly / foot on the surface they sit on
          const onSurface = ent.habit && (ent.surface !== 'swim' || ent.ny > floorNyNow - 0.03);
          const lift = onSurface ? (BELLY_LIFT[ent.sp.shape] ?? 0.1) * fishLen : 0;
          const tilt = ent.tilt || 0;
          const face = ent.facing < 0 ? -1 : 1;
          const bx = -Math.sin(tilt) * face, by = Math.cos(tilt);

          ctx.save();
          ctx.globalAlpha = ent.alpha ?? 1;
          ctx.translate(px - bx * lift, py - by * lift);
          if (face < 0) ctx.scale(-1, 1);
          if (tilt) ctx.rotate(tilt);
          if (ent.squash && ent.squash !== 1) ctx.scale(1, ent.squash);
          if (ageNow != null && ageNow < 0) ctx.globalAlpha *= 0.85;                      // fry are see-through
          drawFishIllustration(ctx, look.sp, fishLen, fishLen * 3, ent.phase);
          { const sk = state.fishSick?.[ent.key]; if (sk) drawSickMarks(ctx, ent.key, fishLen, sk); }
          ctx.restore();
          fishHits.push({ id: ent.sp.id, key: ent.key, x: px, y: py - by * lift, r: Math.max(fishLen * 0.55, 12) });
          if (state.selectedFishId === ent.sp.id) {
            ctx.save();
            const me = state.selectedFishKey === ent.key;
            ctx.strokeStyle = me ? '#fde047' : '#fbbf24'; ctx.lineWidth = me ? 2.4 : 1.6; ctx.setLineDash(me ? [] : [4, 3]);
            ctx.beginPath(); ctx.arc(px, py - by * lift, Math.max(fishLen * 0.62, 10), 0, Math.PI * 2); ctx.stroke();
            ctx.restore();
          }
        };
        // turtles on a topper's ramp or land are drawn after the topper and outside the water clip, so they never get cut at the rim
        const aboveRim = (ent) => toppers.length && ent.sp.cat === 'turtle' && (ent.onRamp || ent.mode === 'basking' || ent.ny < surfNy() - 0.02);
        state.entities.forEach(ent => { if (!aboveRim(ent)) drawEnt(ent); });
        drawPoops(ctx, tank, true);

        drawAlgae(ctx, tank, hardNorm);

        ctx.restore();
        toppers.forEach(tp => drawTopper(ctx, tank, tp));
        state.entities.forEach(ent => { if (aboveRim(ent)) drawEnt(ent); });

        ctx.strokeStyle = 'rgba(186, 230, 253, 0.72)';
        ctx.lineWidth = 2.2;
        ctx.strokeRect(tank.x, tank.y, tank.w, tank.h);
        drawEquipmentOutside(ctx, tank, H);
        drawBaskLampFixture(ctx, tank);
        drawProposalOverlay(ctx, tank);
        drawSelection(ctx, W);

        const dims = getTankDims();
        // size label sits just under the tank (right-aligned) so it never covers the filter, pipes or heater
        if (state.wiringMode === 'off') {
        const dimTxt = `${dims.w}×${dims.d}×${dims.h}cm · ${state.computed.netL}L`;
        ctx.font = '600 10px sans-serif';
        const tw = ctx.measureText(dimTxt).width;
        const lx = tank.x + tank.w - tw - 10, ly = tank.y + tank.h + 2;
        ctx.fillStyle = 'rgba(4, 12, 24, 0.72)';
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(lx - 6, ly, tw + 12, 13, 6); else ctx.rect(lx - 6, ly, tw + 12, 13);
        ctx.fill();
        ctx.fillStyle = 'rgba(186, 230, 253, 0.95)';
        ctx.textBaseline = 'middle';
        ctx.fillText(dimTxt, lx, ly + 6.8);
        ctx.textBaseline = 'alphabetic';
        }
        if (state.previewDays) {
          const pv = { 7: L('1주 후', '1 week later', '1週間後'), 30: L('1개월 후', '1 month later', '1か月後'), 90: L('3개월 후', '3 months later', '3か月後'), 180: L('6개월 후', '6 months later', '6か月後') }[state.previewDays] || '';
          const txt = `📅 ${pv} ${L('미리보기', 'preview', 'プレビュー')}`;
          ctx.font = '700 11px sans-serif';
          const w2 = ctx.measureText(txt).width;
          const px2 = tank.x + tank.w / 2 - w2 / 2, py2 = tank.y + tank.h - 22;
          ctx.fillStyle = 'rgba(76, 29, 149, 0.82)';
          ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(px2 - 8, py2, w2 + 16, 17, 8); else ctx.rect(px2 - 8, py2, w2 + 16, 17); ctx.fill();
          ctx.fillStyle = '#f5f3ff'; ctx.textBaseline = 'middle'; ctx.fillText(txt, px2, py2 + 9); ctx.textBaseline = 'alphabetic';
        }

        ctx.restore();
      }

      // =========================================================================
      // 10-B. EQUIPMENT DRAWING (in-tank parts · rim gear · cabinet & wiring)
      // =========================================================================
      const hobXOf = (tank) => {
        const p = state.filterPositions.hob_pos || 'rear_center';
        return p.includes('left') ? tank.x + tank.w * 0.22 : (p.includes('right') ? tank.x + tank.w * 0.78 : tank.x + tank.w * 0.5);
      };
      const internalXOf = (tank) => ((state.filterPositions.internal_pos || 'right_to_left').startsWith('left') ? tank.x + 10 : tank.x + tank.w - 24);
      const spongeXOf = (tank) => {
        const p = state.filterPositions.sponge_pos || 'left_rear';
        return p.includes('right') ? tank.x + tank.w - 30 : (p === 'center_rear' ? tank.x + tank.w * 0.5 : tank.x + 30);
      };
      // intake hugs its side wall; the outlet sits beside it on the same side, or hugs the opposite wall when it is on the other side
      const canisterPipeX = (tank, pos) => {
        const inR = pos.intake.includes('right');
        const outR = pos.outflow.startsWith('right') || pos.outflow === 'rear_right_front';
        return {
          intakeX: inR ? tank.x + tank.w - 14 : tank.x + 14,
          outX: inR === outR ? (outR ? tank.x + tank.w - 32 : tank.x + 32) : (outR ? tank.x + tank.w - 12 : tank.x + 12)
        };
      };
      // x ranges already taken by in-tank equipment (pipes, overflow box, nozzles, ramp foot) — the heater keeps clear of them
      function equipBusyXs(tank, withWave = true) {
        const busy = [];
        const add = (a, b) => busy.push([Math.min(a, b), Math.max(a, b)]);
        if (withWave && getWavePump().id !== 'none') { const wg = waveGeom(tank); add(wg.x - 9, wg.x + 9); }
        state.selectedFilterIds.forEach(fid => {
          const f = FILTERS.find(x => x.id === fid);
          if (!f) return;
          if (f.type === 'canister') {
            const { intakeX, outX } = canisterPipeX(tank, ensureCanisterPosKey(fid));
            add(intakeX - 8, intakeX + 8);
            const dir = outX < tank.x + tank.w / 2 ? 1 : -1;
            add(outX - 6, outX + dir * 22);
          } else if (f.type === 'sump') {
            const inR = state.filterPositions.sump_intake === 'right', outR = state.filterPositions.sump_outflow !== 'left';
            const bw = Math.max(14, Math.min(26, tank.w * 0.05));
            const bx = inR ? tank.x + tank.w - bw - 2 : tank.x + 2;
            add(bx, bx + bw);
            if (outR === inR) add(inR ? bx - 22 : bx + bw, inR ? bx : bx + bw + 22);
            else add(outR ? tank.x + tank.w - 26 : tank.x, outR ? tank.x + tank.w : tank.x + 26);
          } else if (f.type === 'hob') { const hx = hobXOf(tank); add(hx - 18, hx + 20); }
          else if (f.type === 'internal') { const ix = internalXOf(tank); add(ix - 8, ix + 22); }
          else if (f.type === 'sponge') { const sx = spongeXOf(tank); add(sx - 18, sx + 18); }
          else if (f.type === 'overhead') { const px = state.filterPositions.overhead_intake === 'right' ? tank.x + tank.w * 0.82 : tank.x + tank.w * 0.18; add(px - 6, px + 6); }
        });
        return busy;
      }
      // circulation pump on a side glass: x on its wall (moved inward past filter pipes there), y in the water at the chosen height
      function waveGeom(tank) {
        const wp = state.wavePump || {};
        const left = wp.side !== 'right';
        // thin filter pipes simply pass in front of it; only solid boxes on the glass (sump overflow, internal filter) push it inward
        const busy = [];
        state.selectedFilterIds.forEach(fid => {
          const f = FILTERS.find(x => x.id === fid);
          if (f?.type === 'sump') {
            const inR = state.filterPositions.sump_intake === 'right', bw = Math.max(14, Math.min(26, tank.w * 0.05));
            const bx = inR ? tank.x + tank.w - bw - 2 : tank.x + 2; busy.push([bx, bx + bw]);
          } else if (f?.type === 'internal') { const ix = internalXOf(tank); busy.push([ix - 2, ix + 16]); }
        });
        let x = left ? tank.x + 9 : tank.x + tank.w - 9;
        for (let k = 0; k < 12; k++) {
          const hit = busy.find(([a, b]) => x > a - 9 && x < b + 9);
          if (!hit) break;
          x = left ? hit[1] + 11 : hit[0] - 11;
        }
        const surfY = tank.y + tank.h * surfNy(), floorY = tank.y + tank.h * (state._floorNy ?? 0.9);
        const y = Math.min(floorY - 10, Math.max(surfY + 10, surfY + (floorY - surfY) * Math.max(0, Math.min(1, wp.depth ?? 0.35))));
        const aim = (wp.aim ?? 10) * Math.PI / 180;
        const dir = left ? 1 : -1;
        return { x, y, dir, dx: dir * Math.cos(aim), dy: Math.sin(aim), surfY, floorY };
      }
      // strength of the pump's stream relative to the tank (≈0.4 gentle … 1+ strong)
      function waveStrength() {
        const wp = getWavePump();
        if (wp.id === 'none') return 0;
        return Math.min(1.6, (wp.lph * (state.wavePump?.power ?? 70) / 100) / Math.max(10, (state.computed.netL || 60) * 12));
      }
      // flow vector at a normalised point: a cone spreading from the nozzle that fades with distance
      function flowAt(nx, ny) {
        const w = state._wave;
        if (!w || !w.S) return { vx: 0, vy: 0, s: 0 };
        const rx = nx - w.nx, ry = (ny - w.ny) * w.aspect;
        const along = rx * w.dx + ry * w.dy, side = -rx * w.dy + ry * w.dx;
        if (along < -0.02 || along > w.reach) return { vx: 0, vy: 0, s: 0 };
        const half = 0.05 + Math.max(0, along) * 0.38;
        const m = w.S * (1 - Math.max(0, along) / w.reach) * Math.exp(-(side * side) / (half * half));
        return { vx: w.dx * m, vy: w.dy * m / w.aspect, s: m };
      }
      // heater: right-back corner by default; slides inward (then to the left side) until it is clear of the other equipment
      function heaterXOf(tank) {
        const busy = equipBusyXs(tank);
        const clear = (x) => busy.every(([a, b]) => x < a - 10 || x > b + 10);
        const fr = [0.9, 0.86, 0.82, 0.78, 0.74, 0.7, 0.66, 0.1, 0.14, 0.18, 0.22, 0.26, 0.3];
        for (const f of fr) { const x = tank.x + tank.w * f; if (clear(x)) return x; }
        return tank.x + tank.w * 0.9;
      }
      // heater stays fully under water: hangs just below the surface, tilts / lies down when the water is shallow
      function heaterSpec() {
        const dims = getTankDims();
        const lenCm = Math.max(16, Math.min(32, dims.h * 0.42));
        const sub = getSubstrate();
        const floorCm = dims.h * (1 - 0.92) * 0 + (sub.id === 'bare' ? 0 : state.substrateDepthCm);
        const waterCm = dims.h * 0.92 * Math.max(0.4, Math.min(1, state.waterLevel ?? 1));
        const depthCm = waterCm - floorCm - 2.5;          // usable depth below the surface margin
        let ang = 0.12;
        if (lenCm * Math.cos(ang) > depthCm) ang = Math.min(1.5, Math.acos(Math.max(0.05, depthCm / lenCm)));
        return { lenCm, depthCm, ang, flat: ang > 1.2, fits: depthCm >= 4 };
      }
      function heaterGeom(tank) {
        const dims = getTankDims();
        const hs = heaterSpec();
        const pxPerCm = tank.h / dims.h;
        const x = heaterXOf(tank);
        // a tilted / lying heater leans toward the middle of the tank, whichever side it hangs on
        const ang = x < tank.x + tank.w / 2 ? -hs.ang : hs.ang;
        return { x, y: tank.y + tank.h * surfNy() + 2.5 * pxPerCm * 0.6, len: hs.lenCm * pxPerCm, ang, spec: hs };
      }
      const airStoneXs = (tank, ap) => (ap.outlets > 1 ? [tank.x + tank.w * 0.4, tank.x + tank.w * 0.64] : [tank.x + tank.w * 0.6]);

      function drawFiltersIn2D(ctx, tank) {
        const t = performance.now() * 0.003;
        const line = (x1, y1, x2, y2) => { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };
        const fl = Math.max(0.25, state.computed.clogF ?? 1);   // a clogged filter pushes a weaker stream
        const waveY = tank.y + tank.h * surfNy();
        const streaks = (x, y, dir) => {
          ctx.strokeStyle = `rgba(186, 230, 253, ${0.12 + 0.25 * fl})`;
          ctx.lineWidth = 1.2;
          const reach = 70 * fl;
          for (let k = 0; k < 3; k++) {
            const off = (t * 30 * fl + k * 25) % reach;
            line(x + dir * (12 + off), y + k * 3, x + dir * (22 + off), y + 1 + k * 3);
          }
        };
        // outlet above the water line (lowered water level): the water arcs out and splashes into the surface
        const jet = (x, y, dir) => {
          const drop = Math.max(4, waveY - y);
          const vx = (10 + 26 * fl) * dir;
          const ex = x + vx * Math.sqrt(drop / 30), ey = waveY;
          ctx.save();
          ctx.lineCap = 'round';
          // a thin, see-through stream (water, not a pipe) with droplets running down it
          for (let k = 0; k < 3; k++) {
            const jit = Math.sin(t * 6 + k * 1.7) * 1.1;
            ctx.strokeStyle = `rgba(186, 230, 253, ${(0.18 + 0.22 * fl) * (k === 1 ? 1 : 0.6)})`;
            ctx.lineWidth = Math.max(0.8, (k === 1 ? 1.8 : 1) * (0.5 + 0.5 * fl));
            ctx.beginPath(); ctx.moveTo(x, y + k * 0.8); ctx.quadraticCurveTo(x + vx * 0.5, y + k * 0.4 + jit, ex + jit + (k - 1) * 2.2 * dir, ey); ctx.stroke();
          }
          ctx.setLineDash([2, 5]); ctx.lineDashOffset = -t * 40;
          ctx.strokeStyle = `rgba(240, 249, 255, ${0.35 + 0.35 * fl})`; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + vx * 0.5, y, ex, ey); ctx.stroke();
          ctx.setLineDash([]);
          // splash and bubbles where it hits the water
          ctx.fillStyle = `rgba(224, 242, 254, ${0.3 + 0.45 * fl})`;
          for (let b = 0; b < 4; b++) {
            const ph = (t * 1.6 + b * 0.25) % 1;
            ctx.beginPath(); ctx.arc(ex + Math.sin(b * 2.1 + t) * 6, ey + 3 + ph * 18 * fl, 1.3 + (1 - ph) * 1.2, 0, Math.PI * 2); ctx.fill();
          }
          ctx.strokeStyle = `rgba(224, 242, 254, ${0.25 + 0.35 * fl})`; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.ellipse(ex, ey + 1, 5 + 5 * fl, 1.6, 0, 0, Math.PI * 2); ctx.stroke();
          ctx.restore();
        };

        state.selectedFilterIds.forEach(fid => {
          const f = FILTERS.find(x => x.id === fid);
          if (!f) return;

          if (f.type === 'canister') {
            const pos = ensureCanisterPosKey(fid);
            const { intakeX, outX } = canisterPipeX(tank, pos);
            const inBot = tank.y + tank.h * 0.72;
            ctx.strokeStyle = 'rgba(148, 163, 184, 0.85)';
            ctx.lineWidth = 4;
            line(intakeX, tank.y - 6, intakeX, inBot);
            ctx.fillStyle = '#475569';
            ctx.fillRect(intakeX - 4.5, inBot - 2, 9, 17);
            ctx.strokeStyle = '#94a3b8';
            ctx.lineWidth = 1;
            for (let k = 0; k < 5; k++) line(intakeX - 4.5, inBot + 1 + k * 3, intakeX + 4.5, inBot + 1 + k * 3);
            const ny = tank.y + tank.h * 0.14;
            const dir = outX < tank.x + tank.w / 2 ? 1 : -1;
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.95)';
            ctx.lineWidth = 4;
            line(outX, tank.y - 6, outX, ny);
            line(outX, ny, outX + dir * 9, ny + 2);
            if (ny < waveY - 4) jet(outX + dir * 9, ny + 2, dir); else streaks(outX, ny, dir);
          } else if (f.type === 'sponge') {
            const sx = spongeXOf(tank);
            const sy = tank.y + tank.h * 0.72;
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(sx - 16, sy, 12, 24);
            ctx.fillRect(sx + 4, sy, 12, 24);
            ctx.fillStyle = '#94a3b8';
            ctx.fillRect(sx - 2.5, sy - 22, 5, 25);
            ctx.strokeStyle = 'rgba(226, 232, 240, 0.55)';
            ctx.lineWidth = 1.2;
            line(sx, sy - 22, sx, tank.y - 4);
            ctx.fillStyle = 'rgba(186, 230, 253, 0.75)';
            for (let b = 0; b < 4; b++) {
              const by = sy - 24 - ((t * 28 + b * 24) % (tank.h * 0.5));
              ctx.beginPath();
              ctx.arc(sx + Math.sin(t + b) * 2.5, by, 2, 0, Math.PI * 2);
              ctx.fill();
            }
          } else if (f.type === 'hob') {
            const hx = hobXOf(tank);
            ctx.fillStyle = '#475569';
            ctx.fillRect(hx + 12, tank.y, 4, tank.h * 0.55);
            ctx.fillRect(hx + 10, tank.y + tank.h * 0.55, 8, 12);
            // waterfall from the lip: longer when the water level is low, thinner when the filter is clogged
            ctx.strokeStyle = `rgba(224, 242, 254, ${0.25 + 0.35 * fl})`;
            ctx.lineWidth = 0.8 + 0.8 * fl;
            const fallTo = Math.max(tank.y + tank.h * 0.09, waveY + 4);
            const nStr = Math.max(2, Math.round(5 * fl));
            for (let k = 0; k < nStr; k++) {
              const x = hx - 16 + k * (20 / Math.max(1, nStr - 1));
              line(x, tank.y + 2, x + Math.sin(t * 3 + k) * 1.5 - 2 * (1 - fl), fallTo);
            }
            if (waveY > tank.y + tank.h * 0.08) {
              ctx.fillStyle = `rgba(224, 242, 254, ${0.3 + 0.4 * fl})`;
              for (let b = 0; b < 4; b++) { const ph = (t * 1.4 + b * 0.25) % 1; ctx.beginPath(); ctx.arc(hx - 12 + b * 6, waveY + 3 + ph * 16 * fl, 1.2 + (1 - ph), 0, Math.PI * 2); ctx.fill(); }
            }
          } else if (f.type === 'internal') {
            const ix = internalXOf(tank);
            const iy = Math.max(tank.y + tank.h * 0.16, waveY + 6);   // an internal filter must sit under the water line
            ctx.fillStyle = '#1e293b';
            ctx.beginPath();
            ctx.roundRect(ix, iy, 14, 48, 3);
            ctx.fill();
            ctx.fillStyle = 'rgba(45, 212, 191, 0.35)';
            for (let k = 0; k < 4; k++) ctx.fillRect(ix + 2, iy + 12 + k * 9, 10, 5);
            const dir = (state.filterPositions.internal_pos || 'right_to_left').startsWith('left') ? 1 : -1;
            ctx.fillStyle = '#334155';
            ctx.fillRect(dir > 0 ? ix + 14 : ix - 6, iy + 4, 6, 5);
            streaks(dir > 0 ? ix + 18 : ix - 4, iy + 6, dir);
          } else if (f.type === 'overhead') {
            ctx.strokeStyle = '#64748b';
            ctx.lineWidth = 4;
            const px = state.filterPositions.overhead_intake === 'right' ? tank.x + tank.w * 0.82 : tank.x + tank.w * 0.18;
            line(px, tank.y - 4, px, tank.y + tank.h * 0.62);
            ctx.fillStyle = 'rgba(186, 230, 253, 0.7)';
            const ox = state.filterPositions.overhead_outflow === 'left' ? tank.x + tank.w * 0.2 : tank.x + tank.w * 0.6;
            for (let k = 0; k < 6; k++) {
              const dy = (t * 25 + k * 9) % (tank.h * 0.08);
              ctx.fillRect(ox + k * 7, tank.y + dy, 1.6, 3);
            }
          } else if (f.type === 'sump') {
            // overflow box in the corner: surface water spills over the comb, falls down the box and drains to the sump below
            const inR = state.filterPositions.sump_intake === 'right';
            const bw = Math.max(14, Math.min(26, tank.w * 0.05));
            const bx = inR ? tank.x + tank.w - bw - 2 : tank.x + 2;
            const comb = Math.max(tank.y + 6, waveY + 2);            // comb top just under the surface
            const bot = tank.y + tank.h - 3;
            ctx.save();
            ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
            ctx.fillRect(bx, comb, bw, bot - comb);
            ctx.strokeStyle = 'rgba(148, 163, 184, 0.6)'; ctx.lineWidth = 1;
            ctx.strokeRect(bx + 0.5, comb + 0.5, bw - 1, bot - comb - 1);
            // comb teeth with the surface water slipping between them
            ctx.fillStyle = 'rgba(148, 163, 184, 0.75)';
            for (let k = 0; k <= bw; k += 4) ctx.fillRect(bx + k, comb - 3, 2, 4);
            ctx.strokeStyle = `rgba(186, 230, 253, ${0.25 + 0.45 * fl})`; ctx.lineWidth = 1;
            ctx.setLineDash([3, 4]); ctx.lineDashOffset = -t * 30 * fl;
            for (let k = 2; k < bw - 1; k += 4) { ctx.beginPath(); ctx.moveTo(bx + k + 1, comb); ctx.lineTo(bx + k + 1 + Math.sin(t * 3 + k) * 0.6, comb + Math.min(40, (bot - comb) * 0.35) * (0.6 + 0.4 * fl)); ctx.stroke(); }
            ctx.setLineDash([]);
            // water level inside the box, churned by the falling water, and the drain pipe at the bottom
            const inner = comb + (bot - comb) * 0.42;
            ctx.fillStyle = 'rgba(14, 116, 144, 0.55)'; ctx.fillRect(bx + 1, inner, bw - 2, bot - inner - 1);
            ctx.fillStyle = `rgba(224, 242, 254, ${0.35 + 0.35 * fl})`;
            for (let b = 0; b < 4; b++) { const ph = (t * 1.3 + b * 0.27) % 1; ctx.beginPath(); ctx.arc(bx + 3 + ((b * 5) % (bw - 6)), inner + 2 + ph * 14, 1 + (1 - ph) * 0.8, 0, Math.PI * 2); ctx.fill(); }
            ctx.fillStyle = 'rgba(100, 116, 139, 0.95)';
            ctx.fillRect(bx + bw / 2 - 3, bot - 8, 6, 8);
            ctx.restore();
            // return from the sump pump through a drilled hole (bulkhead) — no pipe over the rim.
            // same side as the overflow: the return line rises inside the overflow box and comes out of its top through a loc-line nozzle;
            // other side: a bulkhead drilled in that side glass just under the surface, with a short nozzle aimed into the tank
            const outR = state.filterPositions.sump_outflow !== 'left';
            const dir = outR ? -1 : 1;
            const ry = Math.max(comb + 8, waveY + Math.max(8, tank.h * 0.05));   // always under the water line
            let nx0, ny0;
            ctx.save();
            if (outR === inR) {
              const px = inR ? bx + bw * 0.3 : bx + bw * 0.7;
              ctx.strokeStyle = 'rgba(148, 163, 184, 0.9)'; ctx.lineWidth = 3;
              line(px, bot - 2, px, ry);                                   // return line inside the box (drilled through the bottom)
              ctx.fillStyle = '#64748b'; ctx.fillRect(px - 3.5, bot - 6, 7, 5);
              nx0 = inR ? bx - 2 : bx + bw + 2; ny0 = ry;
              ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3; ctx.lineCap = 'round';
              ctx.beginPath(); ctx.moveTo(px, ry); ctx.quadraticCurveTo(px, ry - 6, nx0, ny0); ctx.stroke();
            } else {
              const wx = outR ? tank.x + tank.w - 2 : tank.x + 2;
              ctx.fillStyle = '#475569';                                    // bulkhead in the side glass
              ctx.beginPath(); ctx.ellipse(wx, ry, 2.5, 6, 0, 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = '#94a3b8'; ctx.fillRect(wx - (outR ? 4 : 0), ry - 3, 4, 6);
              nx0 = wx + dir * 12; ny0 = ry + 2;
            }
            // loc-line segments ending in a flat nozzle
            ctx.fillStyle = '#0ea5e9';
            for (let k = 0; k < 3; k++) { const fx2 = (nx0 - dir * 10) + dir * k * 4, fy2 = ny0 - 1 + k * 0.8; ctx.beginPath(); ctx.ellipse(fx2, fy2, 2.6, 3.2, 0, 0, Math.PI * 2); ctx.fill(); }
            ctx.fillStyle = '#0284c7'; ctx.beginPath(); ctx.moveTo(nx0 - dir * 1, ny0 - 3); ctx.lineTo(nx0 + dir * 4, ny0 - 4); ctx.lineTo(nx0 + dir * 4, ny0 + 4); ctx.lineTo(nx0 - dir * 1, ny0 + 2); ctx.fill();
            ctx.restore();
            streaks(nx0 - dir * 8, ny0 - 1, dir);
          }
        });

        // 🌀 circulation pump: magnet-mounted body on the side glass, a cone of moving streaks shows direction and strength
        state._wave = null;
        if (getWavePump().id !== 'none') {
          const wg = waveGeom(tank);
          const S = waveStrength();
          const reachPx = tank.w * Math.min(0.95, 0.28 + S * 0.55);
          state._wave = { nx: (wg.x - tank.x) / tank.w, ny: (wg.y - tank.y) / tank.h, dx: wg.dx, dy: wg.dy * tank.h / tank.w, aspect: tank.h / tank.w, reach: reachPx / tank.w, S };
          { const n = Math.hypot(state._wave.dx, state._wave.dy); state._wave.dx /= n; state._wave.dy /= n; }
          ctx.save();
          // the stream
          const N = Math.round(10 + 22 * Math.min(1, S));
          for (let i = 0; i < N; i++) {
            const ph = (t * (0.18 + 0.35 * S) + i / N + Math.sin(i * 12.9898) * 0.1) % 1;
            const along = ph * reachPx;
            const spread = (Math.sin(i * 78.233) * 0.5) * (6 + along * 0.38);
            let x = wg.x + wg.dir * 10 + wg.dx * along - wg.dy * spread;
            let y = wg.y + wg.dy * along + Math.abs(wg.dx) * spread;
            y = Math.max(wg.surfY + 3, Math.min(wg.floorY - 3, y));
            if (x < tank.x + 3 || x > tank.x + tank.w - 3) continue;
            const len = 4 + 10 * Math.min(1.2, S) * (1 - ph * 0.6);
            ctx.strokeStyle = `rgba(186, 230, 253, ${(0.08 + 0.32 * Math.min(1, S)) * (1 - ph)})`;
            ctx.lineWidth = 1.1;
            ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - wg.dx * len, y - wg.dy * len); ctx.stroke();
          }
          // pump body: magnet mount on the glass + motor + nozzle cage
          ctx.translate(wg.x, wg.y);
          ctx.rotate(Math.atan2(wg.dy, wg.dx * wg.dir) * wg.dir);
          ctx.scale(wg.dir, 1);
          ctx.fillStyle = '#1f2937'; ctx.beginPath(); ctx.roundRect(-9, -6, 6, 12, 2); ctx.fill();          // magnet
          ctx.fillStyle = '#334155'; ctx.beginPath(); ctx.roundRect(-4, -5, 11, 10, 3); ctx.fill();          // motor
          ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.roundRect(6, -5.5, 7, 11, 2); ctx.stroke();                                    // cage
          for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(8 + k * 2, -5); ctx.lineTo(8 + k * 2, 5); ctx.stroke(); }
          const spin = (t * 6 * Math.max(0.3, S)) % (Math.PI * 2);
          ctx.strokeStyle = 'rgba(186, 230, 253, 0.8)';
          ctx.beginPath(); ctx.moveTo(9.5 + Math.cos(spin) * 3, Math.sin(spin) * 4); ctx.lineTo(9.5 - Math.cos(spin) * 3, -Math.sin(spin) * 4); ctx.stroke();
          ctx.restore();
          // power cord up to the rim
          ctx.strokeStyle = 'rgba(30, 41, 59, 0.9)'; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(wg.x - wg.dir * 4, wg.y - 6); ctx.lineTo(wg.x - wg.dir * 4, tank.y - 4); ctx.stroke();
        }

        const heater = getHeater();
        if (heater.watts > 0 && !heater.cooling) {
          const hg = heaterGeom(tank);
          const hx = hg.x, y1 = hg.y, len = hg.len;
          // power cord from the rim down to the submerged heater cap
          ctx.strokeStyle = 'rgba(30, 41, 59, 0.9)'; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.moveTo(hx, tank.y - 4); ctx.lineTo(hx, y1); ctx.stroke();
          ctx.save();
          ctx.translate(hx, y1);
          ctx.rotate(hg.ang);
          ctx.fillStyle = 'rgba(226, 232, 240, 0.3)';
          ctx.strokeStyle = 'rgba(226, 232, 240, 0.75)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.roundRect(-4, 0, 8, len, 4);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = `rgba(249, 115, 22, ${0.55 + 0.25 * Math.sin(t * 2)})`;
          ctx.fillRect(-2, len * 0.4, 4, len * 0.5);
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(-5, -4, 10, 8);
          ctx.restore();
        }

        const ap = getAirPump();
        if (ap.id !== 'none') {
          const floorY = tank.y + (state._floorNy ?? 0.9) * tank.h;
          const strength = Math.max(0.3, Math.min(2, ap.ratedL / Math.max(5, state.computed.netL)));
          airStoneXs(tank, ap).forEach((sx, si) => {
            ctx.strokeStyle = 'rgba(226, 232, 240, 0.5)';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(sx, tank.y - 4);
            ctx.quadraticCurveTo(sx + 6, tank.y + tank.h * 0.4, sx, floorY - 7);
            ctx.stroke();
            const sg = ctx.createLinearGradient(sx, floorY - 9, sx, floorY - 1);
            sg.addColorStop(0, '#9ca3af');
            sg.addColorStop(1, '#4b5563');
            ctx.fillStyle = sg;
            ctx.beginPath();
            ctx.roundRect(sx - 7, floorY - 9, 14, 8, 3);
            ctx.fill();
            const n = Math.round(8 + strength * 9);
            const rise = floorY - 10 - (tank.y + tank.h * 0.08);
            for (let i = 0; i < n; i++) {
              const prog = ((t * (0.18 + strength * 0.06) + i / n + si * 0.37) % 1);
              const by = floorY - 10 - prog * rise;
              const bxx = sx + Math.sin(t * 2 + i * 1.7) * (2 + prog * 6);
              ctx.beginPath();
              ctx.arc(bxx, by, 0.9 + prog * 1.8, 0, Math.PI * 2);
              ctx.fillStyle = `rgba(224, 242, 254, ${0.75 - prog * 0.35})`;
              ctx.fill();
            }
          });
        }

        if (state.co2Mode !== 'none') {
          const cx = tank.x + tank.w - 16;
          const cy = tank.y + tank.h * 0.76;
          ctx.fillStyle = '#e2e8f0';
          ctx.beginPath();
          ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(224, 242, 254, 0.8)';
          for (let i = 0; i < 5; i++) {
            const by = cy - ((t * 22 + i * 22) % (tank.h * 0.58));
            ctx.beginPath();
            ctx.arc(cx + Math.sin(t * 2 + i) * 2.5, by, 1.3, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      const CABLE_COLORS = { wave: '#22d3ee', filter: '#38bdf8', heater: '#f97316', chiller: '#60a5fa', light: '#facc15', co2: '#a78bfa', air: '#e2e8f0' };
      const cableColor = (d) => (d.ftype === 'sponge' ? '#2dd4bf' : (CABLE_COLORS[d.type] || '#94a3b8'));

      function getPowerDevices() {
        const list = [];
        state.selectedFilterIds.forEach(fid => {
          const f = FILTERS.find(x => x.id === fid);
          if (!f) return;
          list.push({ key: fid, type: 'filter', ftype: f.type, name: loc(f.name) + (f.type === 'sponge' ? L(' (에어펌프)', ' (air pump)', '（エアポンプ）') : ''), watts: f.watts });
        });
        const heater = getHeater();
        if (heater.watts > 0) list.push({ key: 'heater', type: heater.cooling ? 'chiller' : 'heater', name: loc(heater.name), watts: heater.watts });
        const light = getLight();
        if (light.id !== 'off') list.push({ key: 'light', type: 'light', name: loc(light.name), watts: light.watts });
        if (state.co2Mode === 'pressurized') list.push({ key: 'co2', type: 'co2', name: L('CO₂ 솔레노이드 밸브', 'CO₂ solenoid valve', 'CO₂ソレノイドバルブ'), watts: 3 });
        const ap = getAirPump();
        if (ap.id !== 'none') list.push({ key: 'air', type: 'air', name: loc(ap.name), watts: ap.watts });
        const bl = getBaskLamp();
        if (bl.watts > 0) list.push({ key: 'bask', type: 'bask', name: loc(bl.name), watts: bl.watts });
        const wv = getWavePump();
        if (wv.id !== 'none') list.push({ key: 'wave', type: 'wave', name: loc(wv.name), watts: wv.watts });
        return list;
      }

      // above-tank basking box: sits on the rim, ramp runs down to the actual water line
      // ramp from the water up to the sand inside the topper, hooked on the box edge at sand level
      function topperRamp(tank, px, centerY, fx, itemW, itemH) {
        const x0 = px + fx * itemW * 0.22, y0 = centerY - itemH * 0.22 + 1;     // box edge, sand surface
        const y1 = tank.y + tank.h * surfNy() + tank.h * 0.05;
        const x1 = x0 + fx * (y1 - y0) * 0.5;
        return { x0, y0, x1, y1 };
      }
      function drawTopper(ctx, tank, tp) {
        ctx.save();
        ctx.translate(tp.px, tp.centerY);
        ctx.scale(tp.fx, 1);
        drawHardscapeCached(ctx, tp.id, tp.itemW, tp.itemH, tp.uid);
        ctx.restore();
        const { x0, y0, x1, y1 } = topperRamp(tank, tp.px, tp.centerY, tp.fx, tp.itemW, tp.itemH);
        const wdt = Math.max(5, tp.itemW * 0.1);
        ctx.save();
        ctx.beginPath(); ctx.rect(tank.x, tank.y - tank.h, tank.w, tank.h * 2); ctx.clip();
        ctx.fillStyle = 'rgba(226, 232, 240, 0.22)';
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + tp.fx * wdt, y0); ctx.lineTo(x1 + tp.fx * wdt, y1); ctx.lineTo(x1, y1); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(241, 245, 249, 0.8)'; ctx.lineWidth = 1.2; ctx.stroke();
        for (let k = 1; k < 10; k++) {
          const t = k / 10, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + tp.fx * wdt, y - 1.5); ctx.stroke();
        }
        ctx.restore();
      }

      // lights mounted on the ceiling instead of the tank: track spotlights on a rail, or wire-hung pendants
      function drawCeilingLights(ctx, tank, light, isLit) {
        const n = light.spots || 3;
        const head = tank.y;                                   // free space above the tank
        const railY = Math.max(6, head * 0.16);
        // spots spread over the water part; a basking topper has its own lamp, so they leave that end free
        let a0 = tank.x, a1 = tank.x + tank.w;
        state.hardscapeItems.filter(it => it.id === 'tt_topper').forEach(it => {
          const tw = (getItemCm(it.id, it.size).w / getTankDims().w) * tank.w * 0.72;
          if (it.nx < 0.5) a0 = Math.max(a0, tank.x + tw); else a1 = Math.min(a1, tank.x + tank.w - tw);
        });
        const xs = Array.from({ length: n }, (_, i) => a0 + (a1 - a0) * ((i + 0.5) / n));
        const r = Math.max(6, Math.min(16, tank.w * 0.028));
        ctx.save();
        if (light.style === 'track') {
          // rail
          ctx.fillStyle = '#0b0f17';
          ctx.fillRect(tank.x - tank.w * 0.04, railY - 3, tank.w * 1.08, 6);
          ctx.fillStyle = 'rgba(148, 163, 184, 0.35)';
          ctx.fillRect(tank.x - tank.w * 0.04, railY - 3, tank.w * 1.08, 1.2);
        }
        xs.forEach((x, i) => {
          const lampY = light.style === 'track' ? railY + r * 2.6 : head * 0.62;
          // stem / wire
          ctx.strokeStyle = light.style === 'track' ? '#111827' : 'rgba(203, 213, 225, 0.7)';
          ctx.lineWidth = light.style === 'track' ? Math.max(1.6, r * 0.22) : 1;
          ctx.beginPath(); ctx.moveTo(x, light.style === 'track' ? railY : 0); ctx.lineTo(x, lampY - r * 1.2); ctx.stroke();
          // light cone onto the tank
          if (isLit) {
            const cg = ctx.createLinearGradient(0, lampY, 0, tank.y + tank.h * 0.55);
            cg.addColorStop(0, light.style === 'track' ? 'rgba(255, 237, 200, 0.42)' : 'rgba(224, 242, 254, 0.36)');
            cg.addColorStop(1, 'rgba(255, 237, 200, 0)');
            ctx.fillStyle = cg;
            const spread = tank.w / n * 0.55;
            ctx.beginPath(); ctx.moveTo(x - r * 0.7, lampY + r * 0.4); ctx.lineTo(x + r * 0.7, lampY + r * 0.4); ctx.lineTo(x + spread, tank.y + tank.h * 0.55); ctx.lineTo(x - spread, tank.y + tank.h * 0.55); ctx.closePath(); ctx.fill();
          }
          if (light.style === 'track') {
            // cylinder spot head, slightly tilted
            ctx.save(); ctx.translate(x, lampY); ctx.rotate((i - (n - 1) / 2) * 0.06);
            ctx.fillStyle = '#111827';
            ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(-r * 0.75, -r * 1.3, r * 1.5, r * 1.75, r * 0.35); else ctx.rect(-r * 0.75, -r * 1.3, r * 1.5, r * 1.75); ctx.fill();
            ctx.fillStyle = 'rgba(148, 163, 184, 0.35)'; ctx.fillRect(-r * 0.75, -r * 1.3, r * 0.25, r * 1.75);
            ctx.fillStyle = isLit ? '#fffbeb' : '#475569';
            ctx.beginPath(); ctx.ellipse(0, r * 0.45, r * 0.62, r * 0.2, 0, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
          } else {
            // flat round pendant
            ctx.fillStyle = '#1f2937';
            ctx.beginPath(); ctx.ellipse(x, lampY, r * 2.2, r * 0.5, 0, Math.PI, 0); ctx.fill();
            ctx.fillStyle = isLit ? '#f0f9ff' : '#475569';
            ctx.beginPath(); ctx.ellipse(x, lampY, r * 2.0, r * 0.25, 0, 0, Math.PI * 2); ctx.fill();
          }
          if (isLit) { ctx.save(); ctx.shadowColor = light.color; ctx.shadowBlur = 16; ctx.fillStyle = 'rgba(255, 251, 235, 0.9)'; ctx.beginPath(); ctx.arc(x, lampY + (light.style === 'track' ? r * 0.45 : 0), r * 0.35, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
        });
        ctx.restore();
      }

      function drawBaskLampFixture(ctx, tank) {
        const bl = getBaskLamp();
        if (bl.id === 'none') return;
        const spot = (state._hardNorm || []).find(x => x.bask);
        const x = tank.x + (spot ? spot.cx : 0.78) * tank.w;
        const r = Math.max(8, tank.w * 0.045);
        const y = Math.max(r * 1.15, Math.min(tank.y - tank.h * 0.1, tank.y + (spot ? spot.top * tank.h : 0) - r * 5.5));
        const on = state.computed.isLightActuallyOn;
        if (on) {
          const tgtY = Math.max(y + tank.h * 0.3, spot ? tank.y + spot.top * tank.h : tank.y + tank.h * 0.2);   // beam never shorter than ~⅓ of the tank
          // straight top-down falloff: always visible, whatever the water level / land height
          const gr = ctx.createLinearGradient(0, y, 0, tgtY + r * 1.5);
          gr.addColorStop(0, bl.uvb ? 'rgba(253, 230, 138, 0.5)' : 'rgba(253, 186, 116, 0.48)');
          gr.addColorStop(0.75, bl.uvb ? 'rgba(253, 230, 138, 0.22)' : 'rgba(253, 186, 116, 0.2)');
          gr.addColorStop(1, 'rgba(253, 186, 116, 0)');
          ctx.fillStyle = gr;
          ctx.beginPath(); ctx.moveTo(x - r * 0.8, y + r * 0.4); ctx.lineTo(x + r * 0.8, y + r * 0.4); ctx.lineTo(x + r * 3.2, tgtY + r); ctx.lineTo(x - r * 3.2, tgtY + r); ctx.closePath(); ctx.fill();
        }
        // clamp arm + dome: the arm runs to the nearer outside edge of the glass and clamps there,
        // so it never stands over the basking land (a turtle up there must not look like it is climbing the lamp)
        if (['track', 'hanging'].includes(getLight().style)) {
          // with ceiling lighting the basking lamp hangs from the same rail / ceiling
          const railY = Math.max(6, tank.y * 0.16);
          ctx.strokeStyle = getLight().style === 'track' ? '#111827' : 'rgba(203, 213, 225, 0.7)'; ctx.lineWidth = Math.max(1.2, r * 0.18);
          ctx.beginPath(); ctx.moveTo(x, railY); ctx.lineTo(x, y - r * 0.9); ctx.stroke();
        } else {
          const sideR = x > tank.x + tank.w / 2;
          const ex = sideR ? tank.x + tank.w + r * 0.55 : tank.x - r * 0.55;
          ctx.strokeStyle = '#64748b'; ctx.lineWidth = Math.max(1.2, r * 0.18); ctx.lineJoin = 'round';
          ctx.beginPath(); ctx.moveTo(x, y - r * 0.85); ctx.lineTo(x + (sideR ? r * 0.8 : -r * 0.8), y - r * 1.7); ctx.lineTo(ex, y - r * 1.7); ctx.lineTo(ex, tank.y + r * 0.9); ctx.stroke();
          ctx.fillStyle = '#475569';
          ctx.fillRect(ex - r * 0.35, tank.y - r * 0.15, r * 0.7, r * 1.1);
        }
        ctx.fillStyle = '#334155';
        ctx.beginPath(); ctx.arc(x, y, r, Math.PI, 0); ctx.lineTo(x + r, y + r * 0.3); ctx.lineTo(x - r, y + r * 0.3); ctx.closePath(); ctx.fill();
        ctx.fillStyle = on ? (bl.uvb ? '#fef3c7' : '#fed7aa') : '#64748b';
        ctx.beginPath(); ctx.ellipse(x, y + r * 0.3, r * 0.72, r * 0.2, 0, 0, Math.PI * 2); ctx.fill();
      }

      function drawEquipmentOutside(ctx, tank, canvasH) {
        const t = performance.now() * 0.003;
        const mode = state.wiringMode;
        const rimY = tank.y;

        // ---- rim-mounted gear (always shown) ----
        state.selectedFilterIds.forEach(fid => {
          const f = FILTERS.find(x => x.id === fid);
          if (!f) return;
          if (f.type === 'hob') {
            const hx = hobXOf(tank);
            ctx.fillStyle = '#334155';
            ctx.beginPath();
            ctx.roundRect(hx - 24, rimY - 16, 48, 20, 4);
            ctx.fill();
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(hx - 24, rimY - 16, 48, 4);
          } else if (f.type === 'overhead') {
            const ox = tank.x + tank.w * 0.12;
            const ow = tank.w * 0.76;
            ctx.fillStyle = '#334155';
            ctx.beginPath();
            ctx.roundRect(ox, rimY - 20, ow, 18, 3);
            ctx.fill();
            ctx.strokeStyle = 'rgba(148, 163, 184, 0.5)';
            ctx.lineWidth = 1;
            for (let k = 1; k < 3; k++) {
              ctx.beginPath();
              ctx.moveTo(ox + 4, rimY - 20 + k * 6);
              ctx.lineTo(ox + ow - 4, rimY - 20 + k * 6);
              ctx.stroke();
            }
          } else if (f.type === 'canister') {
            const { intakeX, outX } = canisterPipeX(tank, ensureCanisterPosKey(fid));
            [[intakeX, '#64748b'], [outX, '#0ea5e9']].forEach(([x, col]) => {
              ctx.strokeStyle = col;
              ctx.lineWidth = 4;
              ctx.beginPath();
              ctx.moveTo(x, rimY - 6);
              ctx.quadraticCurveTo(x, rimY - 16, x + (x < tank.x + tank.w / 2 ? -9 : 9), rimY - 12);
              ctx.stroke();
            });
          }
        });
        const heater = getHeater();
        const fanX = tank.x + tank.w * 0.62;
        if (heater.cooling) {
          ctx.fillStyle = '#1e293b';
          ctx.beginPath();
          ctx.roundRect(fanX - 14, rimY - 24, 28, 22, 4);
          ctx.fill();
          ctx.save();
          ctx.translate(fanX, rimY - 13);
          ctx.rotate(t * 6);
          ctx.fillStyle = '#93c5fd';
          for (let k = 0; k < 3; k++) {
            ctx.rotate((Math.PI * 2) / 3);
            ctx.beginPath();
            ctx.ellipse(5, 0, 5, 2.4, 0, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
        if (mode === 'off') return;

        // ---- stand / cabinet ----
        const cabX = tank.x - 6;
        const cabW = tank.w + 12;
        const cabY = tank.y + tank.h + 6;
        const cabH = Math.max(44, canvasH - cabY - 26);   // leave a strip below the stand for the status label
        const floorY = cabY + cabH - 5;
        ctx.fillStyle = '#5b4330';
        ctx.fillRect(cabX - 4, cabY - 5, cabW + 8, 5);
        ctx.fillStyle = '#3b2a1e';
        ctx.fillRect(cabX, cabY, cabW, cabH);
        ctx.fillStyle = 'rgba(8, 6, 4, 0.78)';
        ctx.fillRect(cabX + 5, cabY + 4, cabW - 10, cabH - 9);

        const devs = getPowerDevices();
        const sources = {};
        const bodyH = Math.min(cabH * 0.6, 70);
        let slotX = cabX + 12;
        const dashed = (pts, col, w) => {
          ctx.save();
          ctx.setLineDash([5, 4]);
          ctx.strokeStyle = col;
          ctx.lineWidth = w;
          ctx.beginPath();
          ctx.moveTo(pts[0][0], pts[0][1]);
          pts.slice(1).forEach(p => ctx.lineTo(p[0], p[1]));
          ctx.stroke();
          ctx.restore();
        };

        devs.forEach(d => {
          if (d.ftype === 'canister') {
            const bw = Math.max(20, Math.min(30, cabW * 0.12));
            const by = floorY - bodyH;
            const { intakeX, outX } = canisterPipeX(tank, ensureCanisterPosKey(d.key));
            dashed([[slotX + bw * 0.3, by], [slotX + bw * 0.3, cabY - 2], [intakeX - 8, rimY + 6], [intakeX - 8, rimY - 10]], 'rgba(100, 116, 139, 0.55)', 3.5);
            dashed([[slotX + bw * 0.7, by], [slotX + bw * 0.7, cabY - 2], [outX + 8, rimY + 6], [outX + 8, rimY - 10]], 'rgba(14, 165, 233, 0.5)', 3.5);
            ctx.fillStyle = '#0f766e';
            ctx.beginPath();
            ctx.roundRect(slotX, by + 8, bw, bodyH - 8, 5);
            ctx.fill();
            ctx.fillStyle = '#134e4a';
            ctx.beginPath();
            ctx.roundRect(slotX - 2, by, bw + 4, 12, 4);
            ctx.fill();
            sources[d.key] = { x: slotX + bw - 3, y: by + 4, inCab: true };
            slotX += bw + 14;
          } else if (d.ftype === 'sump') {
            const sw = Math.min(cabW * 0.3, 90);
            const sh = bodyH * 0.75;
            const sy = floorY - sh;
            ctx.strokeStyle = 'rgba(148, 163, 184, 0.7)';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(slotX, sy, sw, sh);
            ctx.fillStyle = 'rgba(14, 116, 144, 0.45)';
            ctx.fillRect(slotX + 1, sy + sh * 0.35, sw - 2, sh * 0.65 - 1);
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(slotX + sw - 16, sy + sh - 18, 12, 14);
            const inX = state.filterPositions.sump_intake === 'right' ? tank.x + tank.w - 15 : tank.x + 15;
            dashed([[slotX + 8, sy], [slotX + 8, cabY - 2], [inX, rimY + tank.h - 6]], 'rgba(100, 116, 139, 0.55)', 3.5);
            sources[d.key] = { x: slotX + sw - 10, y: sy + sh - 18, inCab: true };
            slotX += sw + 12;
          } else if (d.ftype === 'sponge') {
            const py = floorY - 14;
            ctx.fillStyle = '#e2e8f0';
            ctx.beginPath();
            ctx.roundRect(slotX, py, 24, 13, 3);
            ctx.fill();
            dashed([[slotX + 12, py], [slotX + 12, cabY - 2], [spongeXOf(tank), rimY - 4]], 'rgba(226, 232, 240, 0.45)', 1.4);
            sources[d.key] = { x: slotX + 22, y: py + 2, inCab: true };
            slotX += 34;
          } else if (d.type === 'air') {
            const ap = getAirPump();
            const big = ap.kind === 'blower';
            const bw = big ? 40 : 28, bh = big ? 24 : 15;
            const py = floorY - bh - 1;
            ctx.fillStyle = big ? '#cbd5e1' : '#e5e7eb';
            ctx.beginPath();
            ctx.roundRect(slotX, py, bw, bh, big ? 7 : 4);
            ctx.fill();
            ctx.strokeStyle = 'rgba(100, 116, 139, 0.7)';
            ctx.lineWidth = 1;
            for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(slotX + 5 + k * 5, py + 4); ctx.lineTo(slotX + 5 + k * 5, py + 11); ctx.stroke(); }
            airStoneXs(tank, ap).forEach(sx => dashed([[slotX + 14, py], [slotX + 14, cabY - 2], [sx, rimY - 4]], 'rgba(226, 232, 240, 0.45)', 1.4));
            sources[d.key] = { x: slotX + bw - 2, y: py + 3, inCab: true };
            slotX += bw + 10;
          } else if (d.type === 'co2') {
            const ch = bodyH;
            ctx.fillStyle = '#475569';
            ctx.beginPath();
            ctx.roundRect(slotX, floorY - ch, 13, ch, 5);
            ctx.fill();
            ctx.fillStyle = '#a78bfa';
            ctx.fillRect(slotX - 2, floorY - ch - 8, 17, 8);
            dashed([[slotX + 6, floorY - ch - 8], [slotX + 6, cabY - 2], [tank.x + tank.w - 16, tank.y + tank.h * 0.76]], 'rgba(226, 232, 240, 0.4)', 1.2);
            sources[d.key] = { x: slotX + 15, y: floorY - ch - 4, inCab: true };
            slotX += 26;
          }
        });
        devs.forEach(d => {
          if (sources[d.key]) return;
          if (d.type === 'light') sources[d.key] = { x: tank.x + tank.w * 0.86, y: rimY - 9 };
          else if (d.type === 'heater') sources[d.key] = { x: heaterXOf(tank), y: tank.y - 4 };
          else if (d.type === 'wave') { const wg = waveGeom(tank); sources[d.key] = { x: wg.x - wg.dir * 4, y: tank.y - 4 }; }
          else if (d.type === 'chiller') sources[d.key] = { x: fanX + 14, y: rimY - 13 };
          else if (d.ftype === 'hob') sources[d.key] = { x: hobXOf(tank) + 24, y: rimY - 8 };
          else if (d.ftype === 'internal') sources[d.key] = { x: internalXOf(tank) + 7, y: tank.y + tank.h * 0.16 };
          else if (d.ftype === 'overhead') sources[d.key] = { x: tank.x + tank.w * 0.88, y: rimY - 11 };
          else sources[d.key] = { x: tank.x + tank.w - 10, y: rimY - 4 };
        });

        // ---- power strip ----
        const n = devs.length;
        const sockets = n <= 4 ? 4 : (n <= 6 ? 6 : n);
        const gap = 13;
        const stripW = sockets * gap + 8;
        const stripH = 11;
        const stripX = cabX + cabW - stripW - 26;
        const stripY = mode === 'messy' ? floorY - stripH : cabY + cabH * 0.4;
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath();
        ctx.roundRect(stripX, stripY, stripW, stripH, 3);
        ctx.fill();
        for (let i = 0; i < sockets; i++) {
          ctx.fillStyle = '#94a3b8';
          ctx.beginPath();
          ctx.arc(stripX + 10 + i * gap, stripY + stripH / 2, 3, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(stripX, stripY + stripH / 2);
        ctx.quadraticCurveTo(stripX - 14, stripY + stripH / 2, stripX - 14, floorY);
        ctx.stroke();

        // ---- cables ----
        const rnd = (i, k) => { const v = Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
        devs.forEach((d, i) => {
          const src = sources[d.key];
          const col = cableColor(d);
          const sx = stripX + 10 + i * gap;
          ctx.save();
          ctx.strokeStyle = col;
          ctx.lineWidth = 2;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.beginPath();
          if (mode === 'neat') {
            const sb = stripY + stripH + 1;
            const low = sb + 13 + i * 1.6;
            const wallX = cabX + cabW - 8 - i * 2.4;
            const ceilY = cabY + 7 + i * 2.4;
            ctx.moveTo(sx, sb);
            ctx.bezierCurveTo(sx, low, wallX, low, wallX, sb);
            ctx.lineTo(wallX, ceilY);
            if (src.inCab) {
              ctx.lineTo(src.x, ceilY);
              ctx.lineTo(src.x, src.y);
            } else {
              const outX = tank.x + tank.w + 6 + i * 2.6;
              const rimLane = rimY - 2 - i * 2.2;
              ctx.lineTo(outX, cabY - 3);
              ctx.lineTo(outX, rimLane);
              ctx.lineTo(src.x, rimLane);
              ctx.lineTo(src.x, src.y);
            }
          } else {
            ctx.moveTo(sx, stripY);
            ctx.bezierCurveTo(
              sx + (rnd(i, 1) - 0.5) * 140, stripY - 30 - rnd(i, 2) * 60,
              src.x + (rnd(i, 3) - 0.5) * 120, src.y + 40 + rnd(i, 4) * 90,
              src.x, src.y
            );
            ctx.moveTo(sx, stripY);
            const lx = sx + (rnd(i, 5) - 0.5) * 80;
            ctx.bezierCurveTo(lx - 20, floorY - 4, lx + 30, floorY - 2, lx, floorY - 12);
          }
          ctx.stroke();
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(sx - 3.5, stripY + 1, 7, 9);
          ctx.fillStyle = col;
          ctx.fillRect(sx - 3.5, stripY + 7, 7, 3);
          ctx.restore();
        });

        if (mode === 'neat' && n > 0) {
          ctx.fillStyle = 'rgba(241, 245, 249, 0.9)';
          const bx = tank.x + tank.w + 4;
          for (let y = cabY - 12; y > rimY + 8; y -= 26) ctx.fillRect(bx, y, n * 2.6 + 4, 2.5);
          const wx = cabX + cabW - 10 - (n - 1) * 2.4;
          for (let y = cabY + cabH * 0.22; y < stripY - 4; y += 18) ctx.fillRect(wx - 1, y, n * 2.4 + 3, 2.5);
        }

        ctx.font = 'bold 9px sans-serif';
        ctx.textAlign = 'right';
        ctx.fillStyle = 'rgba(226, 232, 240, 0.92)';
        const stripLabel = `🔌 ${L('멀티탭', 'Power strip', '電源タップ')} ${sockets}${L('구', '', '口')} · ${devs.reduce((a, b) => a + b.watts, 0)}W`;
        const slw = ctx.measureText(stripLabel).width;
        ctx.fillStyle = 'rgba(2, 6, 23, 0.82)';
        ctx.beginPath();
        ctx.roundRect(stripX + stripW - slw - 6, stripY - 16, slw + 8, 14, 4);
        ctx.fill();
        ctx.fillStyle = 'rgba(226, 232, 240, 0.95)';
        ctx.fillText(stripLabel, stripX + stripW - 2, stripY - 5);
        ctx.textAlign = 'left';
        const status = mode === 'neat'
          ? L('✅ 드립 루프 · 케이블 타이 · 벽면 고정', '✅ Drip loops · cable ties · wall-mounted', '✅ ドリップループ・結束・壁面固定')
          : L('⚠️ 드립 루프 없음 · 엉킴 · 바닥에 둔 멀티탭', '⚠️ No drip loops · tangled · strip on floor', '⚠️ ドリップループなし・絡まり・床置き');
        const sw = ctx.measureText(status).width;
        ctx.fillStyle = 'rgba(2, 6, 23, 0.82)';
        ctx.beginPath();
        ctx.roundRect(cabX, cabY + cabH + 3, sw + 10, 15, 5);
        ctx.fill();
        ctx.fillStyle = mode === 'neat' ? '#6ee7b7' : '#fca5a5';
        ctx.fillText(status, cabX + 5, cabY + cabH + 14);
        ctx.textAlign = 'start';
      }

      // ---- Filtration check & wiring guide (Gear tab) ----
      const FILTER_INSTALL_TIPS = {
        canister: ['본체는 수조보다 낮게(받침대 안) 두고 호스가 꺾이지 않게 짧게 연결. 입수 스트레이너는 바닥에서 5cm 이상, 출수구는 수면 바로 아래.', 'Keep the body below the tank (inside the stand) with short, kink-free hoses. Intake 5cm+ above the substrate, outlet just under the surface.', '本体は水槽より低く（台の中）、ホースは折れないよう短く。吸水口は底から5cm以上、排水口は水面直下。'],
        hob: ['수조 뒷벽에 걸고 수위를 토출구 1~2cm 아래로 유지 (물 떨어지는 소리↓). 뒤쪽 벽과 5cm 이상 간격 필요.', 'Hang on the back glass; keep water 1–2cm below the spout to cut noise. Needs 5cm+ clearance behind.', '背面に掛け、水位は排水口の1〜2cm下に（落水音↓）。背面に5cm以上の隙間が必要。'],
        internal: ['흡착판으로 측면 유리에 붙이고 윗면이 수면 아래 2cm 이상 잠기게. 전원선은 수조 뒤로 빼기.', 'Suction-mount on the side glass, top at least 2cm under water. Route the cord behind the tank.', '吸盤で側面に固定し、上端は水面下2cm以上。コードは背面へ。'],
        sponge: ['에어펌프는 수면보다 높게 두거나 역류방지 밸브 설치 (정전 시 물 역류 방지). 스펀지는 한 달에 한 번 사육수로 헹굼.', 'Put the air pump above the waterline or fit a check valve. Rinse sponges monthly in tank water.', 'エアポンプは水面より高く置くか逆流防止弁を。スポンジは月1回飼育水ですすぐ。'],
        overhead: ['수조 위 덮개 자리를 차지 → 조명 위치를 먼저 정하기. 배수 구멍이 막히면 넘치니 정기 청소.', 'Sits where the lid goes — plan the light first. Clean drip holes to avoid overflow.', 'フタの位置を占有 → 照明配置を先に決める。排水穴の詰まりはあふれの原因。'],
        sump: ['오버플로우 배관 + 리턴펌프 구성. 정전 시 역류하는 물 양을 계산해 섬프 수위를 낮게 유지.', 'Overflow + return pump. Keep the sump low enough to hold the back-siphon in a power cut.', 'オーバーフロー配管＋リターンポンプ。停電時の逆流量を見込みサンプ水位は低めに。']
      };

      function checkFiltration() {
        const c = state.computed;
        const stock = getOtherStock(null);
        const reasons = [];
        const add = (level, text) => reasons.push({ level, text });
        const types = state.selectedFilterIds.map(id => FILTERS.find(f => f.id === id)?.type).filter(Boolean);

        if (!types.length) {
          add('bad', L('여과기가 없습니다', 'No filter installed', 'ろ過器がありません'));
        } else {
          if (c.turnover < 4) add('bad', L(`순환 ${c.turnover}회/h → 부족 (노폐물이 고임)`, `Turnover ${c.turnover}x/h → too low`, `循環 ${c.turnover}回/h → 不足`));
          else if (c.turnover > 10) {
            const gentle = stock.filter(o => o.sp.flowPref === 'low');
            add(gentle.length ? 'warn' : 'info', gentle.length
              ? L(`순환 ${c.turnover}회/h로 강함 → ${joinNames(gentle)} 스트레스. 출수구를 벽 쪽으로 돌리거나 유량 조절`, `Strong ${c.turnover}x/h → stresses ${joinNames(gentle)}; aim outlet at the glass`, `循環 ${c.turnover}回/hで強い → ${joinNames(gentle)}にストレス。排水を壁側へ`)
              : L(`순환 ${c.turnover}회/h로 강한 편 (계류어·수초항엔 적합)`, `Strong ${c.turnover}x/h (fine for stream fish & planted tanks)`, `循環 ${c.turnover}回/hで強め（渓流魚・水草水槽向き）`));
          } else add('ok', L(`순환 ${c.turnover}회/h · 적정`, `Turnover ${c.turnover}x/h · good`, `循環 ${c.turnover}回/h · 適正`));

          if (c.stockingPct > 100) add('bad', L(`생물 여과 용량 초과 (${c.stockingPct}%) → 여과재가 많은 여과기 추가`, `Bio-filter overloaded (${c.stockingPct}%)`, `生物ろ過の容量超過（${c.stockingPct}%）`));
          else if (c.stockingPct > 75) add('warn', L(`생물 여과 여유 ${100 - c.stockingPct}% → 추가 입수는 신중하게`, `Only ${100 - c.stockingPct}% bio headroom left`, `生物ろ過の余裕 ${100 - c.stockingPct}%`));
          else add('ok', L(`생물 여과 여유 ${100 - c.stockingPct}%`, `${100 - c.stockingPct}% bio headroom`, `生物ろ過の余裕 ${100 - c.stockingPct}%`));

          if (c.dissolvedO2 < 5.5) add('warn', L(`용존산소 ${c.dissolvedO2}mg/L → 수면 흔들림·기포기 필요`, `DO ${c.dissolvedO2}mg/L → add surface agitation`, `溶存酸素 ${c.dissolvedO2}mg/L → 水面攪拌が必要`));
          const hasShrimp = stock.some(o => o.sp.shape === 'shrimp');
          if (hasShrimp && types.some(tp => tp !== 'sponge') && !types.includes('sponge')) {
            add('warn', L('새우가 있으면 입수구에 스펀지 필수 (치비 흡입 방지)', 'With shrimp, fit an intake sponge', 'エビがいるなら吸水口にスポンジ必須'));
          }
        }

        const perFilter = state.selectedFilterIds.map(fid => {
          const f = FILTERS.find(x => x.id === fid);
          if (!f) return null;
          const lo = Math.round(f.lph / 10);
          const hi = Math.round(f.lph / 4);
          const ok = c.netL >= lo && c.netL <= hi;
          const verdict = ok ? L('적합', 'good fit', '適合') : (c.netL < lo ? L('수조에 비해 강함', 'strong for this tank', '水槽に対して強い') : L('수조에 비해 약함', 'weak for this tank', '水槽に対して弱い'));
          return {
            name: loc(f.name),
            level: ok ? 'ok' : 'warn',
            tip: tri(FILTER_INSTALL_TIPS[f.type] || FILTER_INSTALL_TIPS.canister),
            fitText: L(`권장 수조 약 ${lo}~${hi}L · 현재 ${c.netL}L → ${verdict}`, `For ≈${lo}–${hi}L · now ${c.netL}L → ${verdict}`, `推奨 約${lo}〜${hi}L · 現在 ${c.netL}L → ${verdict}`)
          };
        }).filter(Boolean);

        const level = reasons.some(r => r.level === 'bad') ? 'bad' : (reasons.some(r => r.level === 'warn') ? 'warn' : 'ok');
        return { level, reasons, perFilter };
      }

      // ---- fit hints for the equipment step ----
      const LIGHT_LV = (i) => ['', L('저광', 'Low', '弱光'), L('중광', 'Medium', '中光'), L('고광', 'High', '強光')][i];
      function lightLevelFor(l) {
        if (!l || !l.watts) return 0;
        const wpl = l.watts / Math.max(1, state.computed.netL || 1);
        return wpl < 0.25 ? 1 : (wpl < 0.55 ? 2 : 3);
      }
      function plantLightNeed() {
        const rank = { '저광': 1, '중광': 2, '고광': 3 };
        return (state.plantItems || []).reduce((m, it) => Math.max(m, rank[PLANTS.find(p => p.id === it.id)?.lightNeed?.ko] || 0), 0);
      }
      function stockTempRange() {
        const sp = Object.entries(state.stockCounts || {}).filter(([, n]) => n > 0).map(([id]) => SPECIES.find(x => x.id === id)).filter(Boolean);
        if (!sp.length) return null;
        return [Math.max(...sp.map(x => x.temp[0])), Math.min(...sp.map(x => x.temp[1]))];
      }
      const HEATER_USE = {
        none: () => L('토종어·금붕어·송사리', 'Native fish, goldfish, medaka', '日本の淡水魚・金魚・メダカ'),
        heater_25: () => L('열대어 일반·새우', 'Most tropical fish, shrimp', '一般的な熱帯魚・エビ'),
        heater_27: () => L('고온성 열대어·치료', 'Warm-water tropicals, treatment', '高温性の熱帯魚・治療'),
        chiller_18: () => L('우파루파·계류어', 'Axolotls, stream fish', 'ウーパールーパー・渓流魚')
      };
      function heaterHintHTML(h) {
        const r = stockTempRange();
        if (!r) return `<span class="choice-meta" style="color:var(--c-info)">${L('용도', 'For', '用途')}: ${HEATER_USE[h.id] ? HEATER_USE[h.id]() : ''}</span>`;
        if (r[0] > r[1]) return `<span class="choice-meta" style="color:var(--c-warn)">${L('지금 생물들의 적정 수온이 겹치지 않아요', 'Your livestock have no shared temperature range', '今の生体の適温が重なりません')}</span>`;
        return h.target >= r[0] && h.target <= r[1]
          ? `<span class="choice-meta" style="color:var(--c-ok)">👍 ${L('지금 생물에 알맞음', 'Suits your livestock', '今の生体に適合')} (${r[0]}~${r[1]}°C)</span>`
          : `<span class="choice-meta" style="color:var(--c-warn)">${L('적정 수온 밖', 'Outside their range', '適温の範囲外')} (${r[0]}~${r[1]}°C)</span>`;
      }
      function lightHintHTML(l) {
        const lv = lightLevelFor(l);
        if (!lv) return '';
        const need = plantLightNeed();
        const base = `${L('이 수조에서', 'In this tank', 'この水槽で')} ${LIGHT_LV(lv)}`;
        if (!need) return `<span class="choice-meta" style="color:var(--c-info)">${base}${lv === 3 ? L(' · CO₂ 권장', ' · CO₂ advised', ' · CO₂推奨') : ''}</span>`;
        return lv >= need
          ? `<span class="choice-meta" style="color:var(--c-ok)">👍 ${base} · ${L('지금 수초에 충분', 'enough for your plants', '今の水草に十分')}</span>`
          : `<span class="choice-meta" style="color:var(--c-warn)">${base} · ${L(`수초에 ${LIGHT_LV(need)} 필요`, `plants need ${LIGHT_LV(need)}`, `水草に${LIGHT_LV(need)}が必要`)}</span>`;
      }

      function renderFiltrationCheckHTML() {
        const c = state.computed;
        const fc = checkFiltration();
        const noPickYet = !state.selectedFilterIds.length && !Object.values(state.stockCounts || {}).some(n => n > 0);
        const turnPct = Math.min(100, (c.turnover / 15) * 100);
        const bioPct = Math.min(100, c.stockingPct);
        return `
          <div class="section-block">
            <div class="section-label">
              <span>${L('🧪 여과 능력 체크', '🧪 Filtration Check', '🧪 ろ過能力チェック')}</span>
              ${noPickYet ? `<span class="compat-badge" style="color:var(--c-skyl);border-color:rgba(56,189,248,.5);background:rgba(56,189,248,.12)">${L('선택 전', 'Not chosen', '未選択')}</span>` : `<span class="compat-badge ${fc.level}">${COMPAT_LABEL[fc.level]()}</span>`}
            </div>
            <div class="gauge">
              <div class="gauge-label"><span>${L('순환 횟수 (권장 4~10회/h)', 'Turnover (ideal 4–10x/h)', '循環回数（推奨 4〜10回/h）')}</span><strong>${c.turnover}x/h</strong></div>
              <div class="gauge-track turnover"><div class="gauge-fill" style="width:${turnPct}%"></div></div>
            </div>
            <div class="gauge">
              <div class="gauge-label"><span>${L('생물 여과 사용률', 'Bio-filter load', '生物ろ過の負荷')}</span><strong>${c.stockingPct}%</strong></div>
              <div class="gauge-track"><div class="gauge-fill ${c.stockingPct > 100 ? 'bad' : (c.stockingPct > 75 ? 'warn' : '')}" style="width:${bioPct}%"></div></div>
            </div>
            ${noPickYet
              ? `<div class="compat-box info"><div class="compat-reason info">• ${L(`실수량 ${c.netL}L 수조예요. 👍 표시된 여과기는 혼자서 권장 순환(시간당 4~10회)을 맞춰요.`, `This tank holds ${c.netL} L net. Filters marked 👍 reach the ideal 4–10 turnovers per hour on their own.`, `実水量${c.netL}Lの水槽です。👍の付いたろ過器は単体で推奨循環（1時間に4〜10回）を満たします。`)}</div></div>`
              : `<div class="compat-box ${fc.level}">
              ${fc.reasons.map(r => `<div class="compat-reason ${r.level}">• ${r.text}</div>`).join('')}
            </div>`}
            ${fc.perFilter.length ? `
              <div class="modal-section-title">🛠 ${L('설치 방법 (위 수조에 설치 모습 표시)', 'How to install (shown in the tank above)', '設置方法（上の水槽に表示）')}</div>
              <div class="need-list">
                ${fc.perFilter.map(p => `<div class="need-item ${p.level}"><span><strong>${p.name}</strong><br>${p.tip}<br><span class="gauge-hint">${p.fitText}</span></span></div>`).join('')}
              </div>` : ''}
          </div>`;
      }

      const WIRING_LABEL = {
        off: () => L('전선 숨김', 'Hide cables', '配線を隠す'),
        neat: () => L('✅ 정리된 배선', '✅ Tidy wiring', '✅ 整理した配線'),
        messy: () => L('⚠️ 정리 전 모습', '⚠️ Before tidying', '⚠️ 整理前')
      };
      const WIRING_TIPS = [
        ['드립 루프: 콘센트 앞에서 전선을 U자로 늘어뜨려, 전선을 타고 흐른 물이 콘센트가 아닌 바닥으로 떨어지게', 'Drip loop: let each cord dip into a U below the socket so water drips off before reaching it', 'ドリップループ：コンセント手前でコードをU字に垂らし、伝った水を下に落とす'],
        ['멀티탭은 바닥이 아닌 받침대 벽면 높은 곳에 고정 (물 넘침·누수 대비)', 'Mount the strip high on the stand wall, never on the floor', 'タップは床でなく台の壁面高めに固定'],
        ['누전 차단 기능이 있는 멀티탭을 쓰고 정격 용량(W)을 확인', 'Use a strip with leakage protection and check its rated wattage', '漏電遮断付きタップを使い定格容量を確認'],
        ['플러그마다 라벨(여과기·히터·조명)을 붙여 환수 때 필요한 것만 끄기', 'Label each plug so you can switch off just what you need', 'プラグにラベルを貼り必要な機器だけ切る'],
        ['환수 전엔 히터부터 끄기 (물 밖에서 가열되면 파손 위험)', 'Unplug the heater before water changes (it can crack in air)', '換水前はヒーターを先に切る（空気中で加熱すると破損）'],
        ['케이블 타이로 수조 뒤 한쪽에 묶고, 조명은 타이머에 연결', 'Bundle cords to one side behind the tank; put lights on a timer', '結束バンドで背面の片側にまとめ、照明はタイマーへ']
      ];

      function renderWiringGuideHTML() {
        const devs = getPowerDevices();
        const n = devs.length;
        const sockets = n <= 4 ? 4 : (n <= 6 ? 6 : n);
        const totalW = devs.reduce((a, d) => a + d.watts, 0);
        return `
          <div class="section-block">
            <div class="section-label">
              <span>${L('🔌 전선·배선 보기', '🔌 Wiring View', '🔌 配線ビュー')}</span>
              <span>${n}${L('개 장치', ' devices', '台')} · ${totalW}W</span>
            </div>
            <div class="grid-3">
              ${['off', 'neat', 'messy'].map(m => `<button type="button" class="btn btn-sm ${state.wiringMode === m ? 'active' : ''}" data-wiring-mode="${m}">${WIRING_LABEL[m]()}</button>`).join('')}
            </div>
            <div class="need-list">
              ${devs.map((d, i) => `<div class="need-item"><span><span class="plug-dot" style="background:${cableColor(d)}"></span>${L(`${i + 1}번 콘센트`, `Socket ${i + 1}`, `${i + 1}口目`)} · ${d.name}</span><span class="gauge-hint">${d.watts}W</span></div>`).join('') || `<div class="need-item"><span>${L('전원이 필요한 장치가 없습니다', 'No powered devices', '電源が必要な機器はありません')}</span></div>`}
            </div>
            <div class="shop-summary">🔌 ${L(`멀티탭 ${sockets}구 이상 권장 (총 ${totalW}W)`, `Use a ${sockets}+ socket strip (${totalW}W total)`, `${sockets}口以上のタップ推奨（合計 ${totalW}W）`)}</div>
            <div class="compat-box ok">
              <div class="compat-head">💡 ${L('전선 정리 요령', 'Cable management tips', '配線のコツ')}</div>
              ${WIRING_TIPS.map(tip => `<div class="compat-reason">• ${tri(tip)}</div>`).join('')}
            </div>
          </div>`;
      }

      function applyWiringClass() {
        const band = document.getElementById('pinnedTankBand');
        if (band) band.classList.toggle('wiring', state.wiringMode !== 'off');
      }

      function syncWiringAuto() {
        const inGear = state.view === 'shop' && state.mainTab === 'gear';
        if (inGear && state.wiringMode === 'off' && !state.wiringUserOff) {
          state.wiringMode = 'neat';
          state.wiringAuto = true;
        } else if (!inGear && state.wiringAuto) {
          state.wiringMode = 'off';
          state.wiringAuto = false;
        }
        applyWiringClass();
      }


      function drawFlowBlueprintDiagram() {
        const canvas = document.getElementById('flowBlueprintCanvas');
        const summaryEl = document.getElementById('flowSummaryBox');
        if (!canvas || !summaryEl) return;

        const { W, H, dpr } = fitCanvasToDisplay(canvas);
        if (!W || !H) return;
        const ctx = canvas.getContext('2d');
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, W, H);

        const bx = 24;
        const by = 24;
        const bw = W - 48;
        const bh = H - 42;

        ctx.fillStyle = '#09152b';
        ctx.fillRect(bx, by, bw, bh);
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
        ctx.lineWidth = 2;
        ctx.strokeRect(bx, by, bw, bh);

        ctx.fillStyle = 'rgba(148, 163, 184, 0.65)';
        ctx.font = '11px sans-serif';
        ctx.fillText('FLOW VECTOR DIAGRAM', bx + 8, by - 7);

        if (state.selectedFilterIds.length === 0) {
          ctx.fillStyle = '#f87171';
          ctx.font = 'bold 13px sans-serif';
          ctx.fillText('NO FILTER / STAGNANT FLOW', bx + 18, by + bh / 2);
          summaryEl.textContent = state.lang === 'en'
            ? '⚠️ No filter active. Add a filter in Tab ②.'
            : (state.lang === 'ja' ? '⚠️ ろ過器が選択されていません。②タブで追加してください。' : '⚠️ 여과기가 선택되지 않아 수류가 정체되어 있습니다.');
          return;
        }

        const notes = [];
        function drawArrow(x1, y1, x2, y2, color, dashed = false) {
          ctx.save();
          ctx.strokeStyle = color;
          ctx.fillStyle = color;
          ctx.lineWidth = 2.3;
          if (dashed) ctx.setLineDash([5, 4]);
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
          ctx.setLineDash([]);

          const ang = Math.atan2(y2 - y1, x2 - x1);
          ctx.beginPath();
          ctx.moveTo(x2, y2);
          ctx.lineTo(x2 - 8.5 * Math.cos(ang - 0.42), y2 - 8.5 * Math.sin(ang - 0.42));
          ctx.lineTo(x2 - 8.5 * Math.cos(ang + 0.42), y2 - 8.5 * Math.sin(ang + 0.42));
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }

        state.selectedFilterIds.forEach(fid => {
          const f = FILTERS.find(x => x.id === fid);
          if (!f) return;
          const fName = loc(f.name);

          if (f.type === 'canister') {
            const pos = ensureCanisterPosKey(fid);
            const inCoords = {
              left_back: [bx + 18, by + 22],
              right_back: [bx + bw - 18, by + 22],
              rear_left: [bx + bw * 0.25, by + 18],
              rear_right: [bx + bw * 0.75, by + 18]
            }[pos.intake] || [bx + 18, by + 22];

            ctx.fillStyle = '#fbbf24';
            ctx.beginPath();
            ctx.arc(inCoords[0], inCoords[1], 6.5, 0, Math.PI * 2);
            ctx.fill();
            drawArrow(inCoords[0] + (inCoords[0] < bx + bw / 2 ? 28 : -28), inCoords[1] + 22, inCoords[0], inCoords[1], '#fbbf24', true);

            if (pos.outflow === 'left_to_right') {
              drawArrow(bx + 16, by + bh * 0.35, bx + bw - 20, by + bh * 0.35, '#38bdf8');
              drawArrow(bx + bw - 24, by + bh * 0.45, bx + 26, by + bh * 0.78, '#2dd4bf', true);
            } else if (pos.outflow === 'right_to_left') {
              drawArrow(bx + bw - 16, by + bh * 0.35, bx + 20, by + bh * 0.35, '#38bdf8');
              drawArrow(bx + 24, by + bh * 0.45, bx + bw - 26, by + bh * 0.78, '#2dd4bf', true);
            } else if (pos.outflow === 'rear_left_front') {
              drawArrow(bx + bw * 0.25, by + 16, bx + bw * 0.35, by + bh - 16, '#38bdf8');
              drawArrow(bx + bw * 0.40, by + bh - 18, bx + bw * 0.78, by + bh * 0.35, '#2dd4bf', true);
            } else {
              drawArrow(bx + bw * 0.75, by + 16, bx + bw * 0.65, by + bh - 16, '#38bdf8');
              drawArrow(bx + bw * 0.60, by + bh - 18, bx + bw * 0.22, by + bh * 0.35, '#2dd4bf', true);
            }
            const inLbl = loc(CANISTER_INTAKE_OPTS.find(o => o.id === pos.intake)?.label);
            const outLbl = loc(CANISTER_OUTFLOW_OPTS.find(o => o.id === pos.outflow)?.label);
            notes.push(`• ${fName}: ${inLbl} → ${outLbl}`);
          } else if (f.type === 'sponge') {
            const spPos = state.filterPositions.sponge_pos || 'left_rear';
            const sx = spPos.includes('right') ? bx + bw - 26 : (spPos === 'center_rear' ? bx + bw * 0.5 : bx + 26);
            const sy = by + 24;
            ctx.fillStyle = '#2dd4bf';
            ctx.beginPath();
            ctx.arc(sx, sy, 7, 0, Math.PI * 2);
            ctx.fill();
            drawArrow(sx, sy, bx + bw * 0.5, by + bh - 16, '#2dd4bf', true);
            notes.push(`• ${fName}: ${f.lph} L/h`);
          } else if (f.type === 'hob') {
            const hPos = state.filterPositions.hob_pos || 'rear_center';
            const hx = hPos.includes('left') ? bx + bw * 0.22 : (hPos.includes('right') ? bx + bw * 0.78 : bx + bw * 0.5);
            drawArrow(hx, by + 12, hx, by + bh - 16, '#38bdf8');
            notes.push(`• ${fName}: ${f.lph} L/h`);
          } else if (f.type === 'internal') {
            const iPos = state.filterPositions.internal_pos || 'right_to_left';
            if (iPos === 'left_to_right') drawArrow(bx + 16, by + bh * 0.5, bx + bw - 18, by + bh * 0.5, '#38bdf8');
            else drawArrow(bx + bw - 16, by + bh * 0.5, bx + 18, by + bh * 0.5, '#38bdf8');
            notes.push(`• ${fName}: ${f.lph} L/h`);
          } else if (f.type === 'overhead') {
            const inX = state.filterPositions.overhead_intake === 'right' ? bx + bw - 24 : bx + 24;
            const outX = state.filterPositions.overhead_outflow === 'left' ? bx + 24 : bx + bw - 24;
            ctx.fillStyle = '#fbbf24';
            ctx.beginPath();
            ctx.arc(inX, by + 20, 6.5, 0, Math.PI * 2);
            ctx.fill();
            drawArrow(outX, by + 16, inX, by + bh - 18, '#38bdf8');
            notes.push(`• ${fName}: ${f.lph} L/h`);
          } else if (f.type === 'sump') {
            const inX = state.filterPositions.sump_intake === 'right' ? bx + bw - 22 : bx + 22;
            const outX = state.filterPositions.sump_outflow === 'left' ? bx + 22 : bx + bw - 22;
            ctx.fillStyle = '#fbbf24';
            ctx.fillRect(inX - 6, by + 14, 12, 12);
            drawArrow(outX, by + 20, inX, by + bh - 18, '#38bdf8');
            notes.push(`• ${fName}: ${f.lph} L/h`);
          }
        });

        summaryEl.innerHTML = notes.join('<br>');
      }

      // =========================================================================
      // 10-C. SELECTION (highlight · size change · delete for placed items)
      // =========================================================================
      const findPlacedItem = (uid) => state.hardscapeItems.find(x => x.uid === uid) || state.plantItems.find(x => x.uid === uid) || null;
      const placedKind = (it) => (state.hardscapeItems.includes(it) ? 'hardscape' : 'plant');

      function drawSelection(ctx, canvasW) {
        if (!state.selectedUid) return;
        const b = (state._itemBounds || []).find(x => x.uid === state.selectedUid);
        if (!b) return;
        const pad = 4;
        const x = b.x - pad, y = b.y - pad, w = b.w + pad * 2, h = b.h + pad * 2;
        ctx.save();
        if (b.rot) {
          ctx.translate(b.pivotX, b.pivotY);
          ctx.rotate(b.rot);
          ctx.translate(-b.pivotX, -b.pivotY);
        }
        ctx.fillStyle = 'rgba(251, 191, 36, 0.08)';
        ctx.fillRect(x, y, w, h);
        const z = state.zoom || 1;
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 1.8 / z;
        ctx.setLineDash([6 / z, 4 / z]);
        ctx.lineDashOffset = -performance.now() * 0.02;
        ctx.strokeRect(x, y, w, h);
        ctx.setLineDash([]);
        ctx.fillStyle = '#fbbf24';
        const hs = 3 / z;
        [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].forEach(([cx, cy]) => ctx.fillRect(cx - hs, cy - hs, hs * 2, hs * 2));
        ctx.beginPath();
        ctx.arc(b.baseX, b.baseY, 3.2 / z, 0, Math.PI * 2);
        ctx.fill();
        // rotate knob above the frame (drag to rotate)
        const k = selectionKnob(b);
        const kx = x + w / 2, ky = y - k.off;
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 1.4 / z;
        ctx.beginPath(); ctx.moveTo(kx, y); ctx.lineTo(kx, ky + k.r); ctx.stroke();
        ctx.fillStyle = state.rotatingUid ? '#fbbf24' : 'rgba(4, 10, 22, 0.92)';
        ctx.beginPath(); ctx.arc(kx, ky, k.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = state.rotatingUid ? '#0b1220' : '#fbbf24';
        ctx.lineWidth = 1.5 / z;
        ctx.beginPath(); ctx.arc(kx, ky, k.r * 0.5, -Math.PI * 0.9, Math.PI * 0.45); ctx.stroke();
        ctx.restore();
        drawWallContact(ctx, b);
        if (state.rotatingUid) {
          const deg = Math.round((b.rot || 0) * 180 / Math.PI);
          ctx.save();
          ctx.font = `800 ${11 / z}px system-ui, sans-serif`;
          const txt = `${deg}°`;
          const tw = ctx.measureText(txt).width;
          const p = selectionKnobPos(b);
          ctx.fillStyle = 'rgba(4, 10, 22, 0.9)';
          ctx.beginPath(); ctx.roundRect(p.x + 12 / z, p.y - 8 / z, tw + 8 / z, 16 / z, 4 / z); ctx.fill();
          ctx.fillStyle = '#fde68a';
          ctx.fillText(txt, p.x + 16 / z, p.y + 4 / z);
          ctx.restore();
        }
      }

      // side-glass contact for the selected hardscape: glowing strip when touching, cm gap when close
      function drawWallContact(ctx, b) {
        const W = b.wall;
        if (!W) return;
        const z = state.zoom || 1;
        const TOUCH = 0.6, NEAR = 12;   // cm
        const top = Math.max(W.tankY, W.t), bot = Math.min(W.tankY + W.tankH, W.b);
        const tag = (txt, x, y, alignRight) => {
          ctx.font = `800 ${10.5 / z}px system-ui, sans-serif`;
          const tw = ctx.measureText(txt).width, ph = 15 / z, pw = tw + 8 / z;
          const bx = alignRight ? x - pw : x;
          ctx.fillStyle = 'rgba(4, 10, 22, 0.9)';
          ctx.beginPath(); ctx.roundRect ? ctx.roundRect(bx, y - ph / 2, pw, ph, 4 / z) : ctx.rect(bx, y - ph / 2, pw, ph); ctx.fill();
          ctx.fillStyle = ctx.strokeStyle;
          ctx.fillText(txt, bx + 4 / z, y + 4 / z);
        };
        ctx.save();
        [['L', W.gapL], ['R', W.gapR]].forEach(([sd, gap]) => {
          const wx = sd === 'L' ? W.tankX : W.tankX + W.tankW;
          const ex = sd === 'L' ? W.l : W.r;
          const midY = (top + bot) / 2;
          if (gap <= TOUCH) {
            ctx.strokeStyle = '#2dd4bf';
            ctx.shadowColor = '#2dd4bf'; ctx.shadowBlur = 8 / z;
            ctx.lineWidth = 4 / z;
            ctx.beginPath(); ctx.moveTo(wx, top); ctx.lineTo(wx, bot); ctx.stroke();
            ctx.shadowBlur = 0;
            tag(L(sd === 'L' ? '◧ 왼쪽 벽에 붙음' : '오른쪽 벽에 붙음 ◨', sd === 'L' ? '◧ Touching left glass' : 'Touching right glass ◨', sd === 'L' ? '◧ 左の壁に接触' : '右の壁に接触 ◨'),
              sd === 'L' ? wx + 6 / z : wx - 6 / z, top + 12 / z, sd === 'R');
          } else if (gap <= NEAR) {
            ctx.strokeStyle = '#93c5fd';
            ctx.lineWidth = 1.3 / z;
            ctx.setLineDash([3 / z, 3 / z]);
            ctx.beginPath(); ctx.moveTo(wx, midY); ctx.lineTo(ex, midY); ctx.stroke();
            ctx.setLineDash([]);
            [wx, ex].forEach(x0 => { ctx.beginPath(); ctx.moveTo(x0, midY - 4 / z); ctx.lineTo(x0, midY + 4 / z); ctx.stroke(); });
            const txt = `${gap < 10 ? gap.toFixed(1) : Math.round(gap)}cm`;
            tag(txt, sd === 'L' ? wx + 4 / z : wx - 4 / z, midY - 12 / z, sd === 'R');
          }
        });
        ctx.restore();
      }

      // knob geometry shared by drawing and hit-testing (sizes stay constant on screen)
      function selectionKnob() {
        const z = state.zoom || 1;
        return { r: 7 / z, off: 18 / z };
      }
      function selectionKnobPos(b) {
        const k = selectionKnob(b);
        const lx = b.x + b.w / 2 - b.pivotX;
        const ly = b.y - 4 - k.off - b.pivotY;
        const r = b.rot || 0;
        return { x: b.pivotX + lx * Math.cos(r) - ly * Math.sin(r), y: b.pivotY + lx * Math.sin(r) + ly * Math.cos(r) };
      }
      // point → item-local (unrotated) coordinates
      function toItemLocal(b, x, y) {
        const r = -(b.rot || 0);
        if (!r) return { x, y };
        const dx = x - b.pivotX, dy = y - b.pivotY;
        return { x: b.pivotX + dx * Math.cos(r) - dy * Math.sin(r), y: b.pivotY + dx * Math.sin(r) + dy * Math.cos(r) };
      }
      function normDeg(d) {
        d = ((d + 180) % 360 + 360) % 360 - 180;
        return Math.round(d);
      }

      // =========================================================================
      // 10-D. HISTORY (multi-step undo / redo of layout & equipment)
      // =========================================================================
      const HISTORY_KEYS = ['hardscapeItems', 'plantItems', 'plantCounts', 'stockCounts', 'substrateId', 'substrateDepthCm', 'substrateSlopeCm',
        'selectedFilterIds', 'filterPositions', 'heaterId', 'lightId', 'lightBrightness', 'co2Mode', 'co2Bps', 'airPumpId', 'baskLampId', 'waterLevel',
        'liquidFert', 'tankPresetId', 'customW', 'customD', 'customH'];
      const hist = { undo: [], redo: [], last: null };
      const snapLayout = () => JSON.stringify(Object.fromEntries(HISTORY_KEYS.map(k => [k, state[k]])));

      function historyCheckpoint() {
        const cur = snapLayout();
        if (hist.last === null) { hist.last = cur; updateHistoryButtons(); return; }
        if (cur === hist.last) return;
        hist.undo.push(hist.last);
        if (hist.undo.length > 60) hist.undo.shift();
        hist.redo = [];
        hist.last = cur;
        updateHistoryButtons();
      }

      function historyStep(dir) {
        historyCheckpoint();                    // commit anything not yet recorded
        const from = dir < 0 ? hist.undo : hist.redo;
        const to = dir < 0 ? hist.redo : hist.undo;
        if (!from.length) {
          showToast(dir < 0 ? L('되돌릴 작업이 없습니다', 'Nothing to undo', '元に戻す操作はありません') : L('다시 실행할 작업이 없습니다', 'Nothing to redo', 'やり直す操作はありません'));
          return;
        }
        to.push(hist.last);
        const snap = from.pop();
        Object.assign(state, JSON.parse(snap));
        hist.last = snap;
        if (state.selectedUid && !findPlacedItem(state.selectedUid)) state.selectedUid = null;
        state.draggingUid = null;
        state.rotatingUid = null;
        recalcAndRenderAll(true);
        updateHistoryButtons();
        showToast(dir < 0 ? L(`↶ 실행 취소 (남은 ${hist.undo.length})`, `↶ Undo (${hist.undo.length} left)`, `↶ 元に戻す（残り${hist.undo.length}）`)
                          : L(`↷ 다시 실행 (남은 ${hist.redo.length})`, `↷ Redo (${hist.redo.length} left)`, `↷ やり直し（残り${hist.redo.length}）`));
      }

      function updateHistoryButtons() {
        const u = document.getElementById('btnUndo');
        const r = document.getElementById('btnRedo');
        if (u) { u.disabled = !hist.undo.length; u.title = L('실행 취소', 'Undo', '元に戻す'); }
        if (r) { r.disabled = !hist.redo.length; r.title = L('다시 실행', 'Redo', 'やり直し'); }
      }

      // =========================================================================
      // 10-E. AUTO PLACEMENT — new pieces go to the emptiest spot
      // =========================================================================
      function findFreeNx(kind, id, size) {
        const dims = getTankDims();
        const isFloat = kind === 'plant' && PLANTS.find(p => p.id === id)?.zone === 'fl';
        const myW = Math.min(0.9, getItemCm(id, size).w / dims.w);
        const others = [];
        if (!isFloat) state.hardscapeItems.forEach(it => others.push({ nx: it.nx, w: getItemCm(it.id, it.size).w / dims.w * 0.84 }));
        state.plantItems.forEach(it => {
          const fl = PLANTS.find(p => p.id === it.id)?.zone === 'fl';
          if (fl === isFloat) others.push({ nx: it.nx, w: getItemCm(it.id, it.size).w / dims.w * 0.9 });
        });
        const lo = Math.max(0.08, myW * 0.4), hi = Math.min(0.92, 1 - myW * 0.4);
        if (lo >= hi) return 0.5;
        let best = null;
        for (let x = lo; x <= hi + 1e-9; x += 0.01) {
          let gap = 1;
          others.forEach(o => { gap = Math.min(gap, Math.abs(x - o.nx) - (o.w + myW) / 2); });
          const score = gap - Math.abs(x - 0.5) * 0.04 + Math.random() * 0.006;
          if (!best || score > best.s) best = { x, s: score };
        }
        return Math.round(best.x * 1000) / 1000;
      }

      // =========================================================================
      // 10-G. RECOMMENDED SETUPS by experience level (one tap → full tank)
      // =========================================================================
      const SETUP_PRESETS = [
        {
          id: 'starter', icon: '🌱', color: '#4ade80', stars: 1,
          level: { ko: '입문', en: 'First tank', ja: '入門' },
          title: { ko: '처음 어항 — 튼튼한 생물로 시작', en: 'First tank — hardy and forgiving', ja: 'はじめての水槽 — 丈夫な生体で' },
          desc: { ko: '스펀지 여과기와 기포기로 고장 걱정 없이, CO₂·비료 없이도 잘 자라는 수초와 튼튼한 물고기만 골랐어요.', en: 'Sponge filter + air pump, no CO₂ or fertiliser, only very hardy plants and fish.', ja: 'スポンジフィルター＋エアポンプ。CO₂・肥料なしで育つ水草と丈夫な魚だけ。' },
          tips: { ko: ['물잡이 2~4주 후 물고기 입수', '주 1회 1/4 환수', '먹이는 2분 안에 먹을 만큼만'], en: ['Cycle 2–4 weeks before adding fish', 'Change 1/4 of the water weekly', 'Feed only what is eaten in 2 min'], ja: ['水作り2〜4週間後に生体投入', '週1回 1/4 換水', '餌は2分で食べきる量'] },
          cfg: { tankPresetId: 'tank45', substrateId: 'black_sand', substrateDepthCm: 3, substrateSlopeCm: 0, selectedFilterIds: ['sponge_twin'], heaterId: 'heater_25', lightId: 'basic_led', lightBrightness: 70, co2Mode: 'none', co2Bps: 1.5, airPumpId: 'gex_eair1500sb', liquidFert: false },
          hard: [['st_river', 'M', 0.30], ['dc_moss_ball', 'S', 0.70]],
          plants: [['pl_anubias', 'M', 0.36], ['pl_javafern', 'M', 0.20], ['pl_hornwort', 'M', 0.84], ['pl_hornwort', 'M', 0.92], ['pl_frogbit', 'S', 0.55]],
          fish: { tr_platy: 4, tr_cory_panda: 6, sh_nerite: 2 }
        },
        {
          id: 'beginner', icon: '🌿', color: '#38bdf8', stars: 2,
          level: { ko: '초보', en: 'Beginner', ja: '初心者' },
          title: { ko: '2자 저관리 수초항', en: '60cm low-tech planted tank', ja: '60cm ローテク水草水槽' },
          desc: { ko: '표준 60cm에 영양소일·걸이식 여과기. CO₂ 없이 비료만으로 기르는 음성·후경 수초와 네온 군영.', en: 'Standard 60cm, nutrient soil and a HOB filter. Low-light plants without CO₂ and a neon school.', ja: '60cm規格・栄養系ソイル・外掛けフィルター。CO₂なしで育つ水草とネオンの群泳。' },
          tips: { ko: ['조명 하루 6~7시간', '주 1회 1/3 환수 + 액비', '이끼는 오토싱·새우가 청소'], en: ['Light 6–7 h a day', 'Weekly 1/3 water change + liquid fertiliser', 'Otos and shrimp handle algae'], ja: ['照明は1日6〜7時間', '週1回 1/3 換水＋液肥', 'コケはオトシン・エビが掃除'] },
          cfg: { tankPresetId: 'tank60', substrateId: 'aqua_soil', substrateDepthCm: 5, substrateSlopeCm: 2, selectedFilterIds: ['hob_filter'], heaterId: 'heater_25', lightId: 'wrgb_plant', lightBrightness: 70, co2Mode: 'none', co2Bps: 1.5, airPumpId: 'none', liquidFert: true },
          hard: [['dw_branch', 'M', 0.40], ['st_river', 'S', 0.26], ['st_river', 'S', 0.58]],
          plants: [['pl_dwarf_sag', 'S', 0.48], ['pl_dwarf_sag', 'S', 0.66], ['pl_crypto', 'M', 0.30], ['pl_anubias_barteri', 'M', 0.42], ['pl_vallisneria', 'M', 0.10], ['pl_vallisneria', 'M', 0.88], ['pl_hygrophila', 'M', 0.78], ['pl_salvinia', 'S', 0.60]],
          fish: { tr_neon: 10, tr_cory_panda: 6, tr_otocinclus: 6, sh_amano: 6 }
        },
        {
          id: 'intermediate', icon: '🪨', color: '#fbbf24', stars: 3,
          level: { ko: '중수', en: 'Intermediate', ja: '中級' },
          title: { ko: '유목·돌 네이처 레이아웃 + CO₂', en: 'Nature layout with wood, stone and CO₂', ja: '流木・石のネイチャーレイアウト＋CO₂' },
          desc: { ko: '광폭 60cm에 외부여과기·고압 CO₂·수초등. 뒤를 높인 바닥, 앞쪽 몬테카를로 카펫과 유경 수초 배경.', en: '60cm wide with canister, pressurised CO₂ and a plant LED. Sloped soil, Monte Carlo carpet, stem-plant backdrop.', ja: '60ワイドに外部フィルター・CO₂・水草ライト。後ろを高くした底床、前景カーペット、有茎草の背景。' },
          tips: { ko: ['CO₂는 조명 1시간 전 ON', '유경 수초는 2주마다 트리밍', '물잡이 초기엔 조명 6시간부터'], en: ['CO₂ on 1 h before lights', 'Trim stem plants every 2 weeks', 'Start with 6 h light while cycling'], ja: ['CO₂は点灯1時間前にON', '有茎草は2週間ごとにトリミング', '立ち上げ初期は照明6時間から'] },
          cfg: { tankPresetId: 'tank60w', substrateId: 'aqua_soil', substrateDepthCm: 6, substrateSlopeCm: 4, selectedFilterIds: ['eheim_2213'], heaterId: 'heater_25', lightId: 'chihiros_wrgb2_60', lightBrightness: 80, co2Mode: 'pressurized', co2Bps: 1.5, airPumpId: 'none', liquidFert: true },
          hard: [['dw_bonsai', 'M', 0.38], ['st_seiryu', 'M', 0.24], ['st_seiryu', 'S', 0.54], ['st_seiryu', 'S', 0.70]],
          plants: [['pl_monte', 'S', 0.44], ['pl_monte', 'S', 0.60], ['pl_monte', 'S', 0.76], ['pl_staurogyne', 'S', 0.30], ['pl_christmas_moss', 'S', 0.38], ['pl_buce', 'S', 0.56], ['pl_rotala', 'M', 0.86], ['pl_rotala', 'M', 0.08], ['pl_ludwigia', 'M', 0.94], ['pl_crypto_green', 'M', 0.16]],
          fish: { tr_cardinal: 15, tr_ember: 10, tr_otocinclus: 6, sh_amano: 6 }
        },
        {
          id: 'advanced', icon: '🏆', color: '#f472b6', stars: 4,
          level: { ko: '고수', en: 'Advanced', ja: '上級' },
          title: { ko: '3자 하이테크 수초 레이아웃', en: '90cm high-tech planted layout', ja: '90cm ハイテク水草レイアウト' },
          desc: { ko: '90cm 대형 외부여과기·고광량·고압 CO₂. 쿠바 카펫, 붉은 유경 수초, 유목·청룡석 산맥 구도에 대군영.', en: '90cm, big canister, high light and CO₂. HC carpet, red stem plants, wood-and-stone ridge and a big school.', ja: '90cm・大型外部フィルター・高光量・CO₂。キューバパールの絨毯、赤系有茎草、流木と石の稜線と大群泳。' },
          tips: { ko: ['주 2회 비료·주 1회 50% 환수', '쿠바는 초기 2~3주 고CO₂', '붉은 수초 색은 광량·철분으로'], en: ['Fertilise twice a week, 50% water change weekly', 'High CO₂ for the first 2–3 weeks for HC', 'Red colour needs light and iron'], ja: ['肥料は週2回・換水は週1回50%', 'キューバパールは初期2〜3週間 高CO₂', '赤系の発色は光量と鉄分'] },
          cfg: { tankPresetId: 'tank90', substrateId: 'aqua_soil', substrateDepthCm: 7, substrateSlopeCm: 6, selectedFilterIds: ['eheim_2217'], heaterId: 'heater_25', lightId: 'ada_solar_rgb', lightBrightness: 90, co2Mode: 'pressurized', co2Bps: 1.5, airPumpId: 'none', liquidFert: true },
          hard: [['dw_root', 'L', 0.32], ['st_seiryu', 'L', 0.62], ['st_seiryu', 'M', 0.20], ['st_seiryu', 'S', 0.48]],
          plants: [['pl_cuba', 'S', 0.40], ['pl_cuba', 'S', 0.52], ['pl_cuba', 'S', 0.64], ['pl_cuba', 'S', 0.76], ['pl_glosso', 'S', 0.88], ['pl_moss', 'S', 0.34], ['pl_buce', 'S', 0.58], ['pl_blyxa', 'M', 0.14], ['pl_alternanthera', 'M', 0.70], ['pl_rotala_wallichii', 'M', 0.82], ['pl_rotala_rotundifolia', 'M', 0.92], ['pl_pogostemon', 'M', 0.06], ['pl_ludwigia_repens', 'M', 0.86]],
          fish: { tr_rummynose: 15, tr_cardinal: 20, tr_otocinclus: 6, sh_amano: 8 }
        },
        {
          id: 't_starter', group: 'turtle', icon: '🐢', color: '#4ade80', stars: 1,
          level: { ko: '입문', en: 'First turtle', ja: '入門' },
          title: { ko: '커먼 머스크 한 마리 (2자 수조)', en: 'One common musk turtle (60cm)', ja: 'ニオイガメ1匹（60cm）' },
          desc: { ko: '다 커도 10~12cm라 2자 수조로 평생 키울 수 있는 대표 입문종. 수위 80%에 수조 위 상단 육지를 올려 계단으로 오르내려요.', en: 'Stays 10–12cm, a 60cm tank lasts a lifetime. 80% water with an above-tank topper and ramp.', ja: '成体でも10〜12cmで60cm水槽で一生。水位80%、上部陸地とスロープ。' },
          tips: { ko: ['수위는 80% 정도', '스팟 램프 아래 육지는 30~32°C', '먹이는 이틀에 한 번, 5분 안에 먹을 양'], en: ['Water around 80%', '30–32°C under the spot lamp', 'Feed every other day, what is eaten in 5 min'], ja: ['水位は80%程度', 'スポット下は30〜32°C', '餌は2日に1回、5分で食べる量'] },
          cfg: { tankPresetId: 'tank60', substrateId: 'river_sand', substrateDepthCm: 2, substrateSlopeCm: 0, selectedFilterIds: ['eheim_2213'], heaterId: 'heater_25', lightId: 'track_spot3', lightBrightness: 80, co2Mode: 'none', co2Bps: 1.5, airPumpId: 'none', baskLampId: 'bask_spot_uvb', liquidFert: false, waterLevel: 0.8 },
          hard: [['tt_topper', 'M', 0.8], ['tt_hide', 'M', 0.3]],
          plants: [],
          fish: { tt_common_musk: 1 }
        },
        {
          id: 't_beginner', group: 'turtle', icon: '🐢', color: '#38bdf8', stars: 2,
          level: { ko: '초보', en: 'Beginner', ja: '初心者' },
          title: { ko: '2자 광폭 레이저백 수조', en: '60cm wide razorback tank', ja: '60ワイド カブトニオイガメ水槽' },
          desc: { ko: '등이 지붕처럼 솟은 레이저백 머스크. 15cm 정도로 크고 물속 생활을 좋아해서 깊이 있는 광폭 수조에 유목·은신처와 상단 육지를 넣었어요.', en: 'Razorback musk (~15cm) loves the water: deeper 60cm wide tank with wood, a hide and a topper.', ja: '屋根型の甲羅のカブトニオイガメ（約15cm）。深めの60ワイドに流木・隠れ家・上部陸地。' },
          tips: { ko: ['유목을 타고 숨 쉬러 올라와요', '수위 80%, 육지는 계단으로 연결', '주 1회 30% 환수, 여과재 자주 헹굼'], en: ['Climbs wood to breathe', '80% water, land reached by the ramp', 'Weekly 30% water change'], ja: ['流木を伝って呼吸に上がる', '水位80%、陸地はスロープで', '週1回30%換水'] },
          cfg: { tankPresetId: 'tank60w', substrateId: 'river_sand', substrateDepthCm: 2, substrateSlopeCm: 0, selectedFilterIds: ['eheim_2217'], heaterId: 'heater_25', lightId: 'track_spot3', lightBrightness: 80, co2Mode: 'none', co2Bps: 1.5, airPumpId: 'none', baskLampId: 'bask_spot_uvb', liquidFert: false, waterLevel: 0.8 },
          hard: [['tt_topper', 'M', 0.8], ['dw_root', 'M', 0.42], ['tt_hide', 'M', 0.16]],
          plants: [],
          fish: { tt_razorback: 1 }
        },
        {
          id: 't_intermediate', group: 'turtle', icon: '🐢', color: '#fbbf24', stars: 3,
          level: { ko: '중수', en: 'Intermediate', ja: '中級' },
          title: { ko: '3자 테라핀 기수 수조', en: '90cm brackish terrapin tank', ja: '90cm キスイガメ汽水水槽' },
          desc: { ko: '하구에 사는 다이아몬드백 테라핀(수컷·소형 개체 기준). 기수를 맞추고 산호사로 약알칼리를 유지하며, 상단 육지에서 일광욕해요.', en: 'Diamondback terrapin (male / smaller adult): brackish water, coral sand, above-tank topper.', ja: 'キスイガメ（オス・小型個体）。汽水とサンゴ砂、上部陸地で日光浴。' },
          tips: { ko: ['해수염으로 비중 1.005~1.012', '수위 80%, 환수할 때도 같은 염도', '암컷은 20cm 넘게 커서 4자 이상 권장'], en: ['Marine salt to SG 1.005–1.012', '80% water; match salinity at water changes', 'Females exceed 20cm — 120cm+ tank'], ja: ['海水の素で比重1.005〜1.012', '水位80%、換水時も同じ塩分', 'メスは20cm超、120cm以上推奨'] },
          cfg: { tankPresetId: 'tank90', substrateId: 'coral_sand', substrateDepthCm: 2, substrateSlopeCm: 0, selectedFilterIds: ['eheim_2217'], heaterId: 'heater_25', lightId: 'track_spot3', lightBrightness: 80, co2Mode: 'none', co2Bps: 1.5, airPumpId: 'none', baskLampId: 'bask_spot_uvb', liquidFert: false, waterLevel: 0.8 },
          hard: [['tt_topper', 'M', 0.78], ['st_white', 'M', 0.32]],
          plants: [],
          fish: { tt_terrapin: 1 }
        },
        {
          id: 't_advanced', group: 'turtle', icon: '🐢', color: '#f472b6', stars: 4,
          level: { ko: '고수', en: 'Advanced', ja: '上級' },
          title: { ko: '150 테라핀 섬프 수조 (상단 육지)', en: '150cm terrapin sump tank with topper', ja: '150cm キスイガメ オーバーフロー水槽（上部陸地）' },
          desc: { ko: '다 큰 암컷 테라핀까지 키울 수 있는 150×60×60 섬프 수조. 수위 80%, 수조 위 아크릴 육지에서 UVB 일체형 램프로 일광욕하고 섬프로 물을 깨끗하게 유지해요.', en: '150×60×60 sump tank for adult female terrapins: 80% water, acrylic topper under an all-in-one UVB lamp.', ja: '成体メスまで飼える150×60×60のオーバーフロー水槽。水位80%、上部アクリル陸地とUVB一体型ランプ。' },
          tips: { ko: ['수위 80% · 상단 육지라 탈출 걱정 없음', '해수염으로 비중 1.005~1.012, 염분계로 확인', '섬프 덕분에 물이 깨끗하고 환수도 쉬워요'], en: ['80% water · topper prevents escapes', 'Marine salt to SG 1.005–1.012', 'Sump keeps water clean, easy changes'], ja: ['水位80%・上部陸地で脱走なし', '比重1.005〜1.012', 'オーバーフローで水がきれい'] },
          cfg: { tankPresetId: 'custom', customW: 150, customD: 60, customH: 60, substrateId: 'coral_sand', substrateDepthCm: 2, substrateSlopeCm: 0, selectedFilterIds: ['sump_system'], heaterId: 'heater_25', lightId: 'track_spot5', lightBrightness: 80, co2Mode: 'none', co2Bps: 1.5, airPumpId: 'none', baskLampId: 'bask_mvb', liquidFert: false, waterLevel: 0.8 },
          hard: [['tt_topper', 'L', 0.76], ['st_white', 'M', 0.36]],
          plants: [],
          fish: { tt_terrapin: 1 }
        }
      ];

      function presetSummary(p) {
        const tk = TANK_PRESETS.find(x => x.id === p.cfg.tankPresetId);
        const f = FILTERS.find(x => x.id === p.cfg.selectedFilterIds[0]);
        const lt = LIGHTS.find(x => x.id === p.cfg.lightId);
        const sub = SUBSTRATES.find(x => x.id === p.cfg.substrateId);
        const co2 = { none: L('CO₂ 없음', 'No CO₂', 'CO₂なし'), diy: L('자작 CO₂', 'DIY CO₂', '発酵式CO₂'), pressurized: L('고압 CO₂', 'Pressurised CO₂', '添加式CO₂') }[p.cfg.co2Mode];
        const fishN = Object.values(p.fish).reduce((a, b) => a + b, 0);
        const bask = loc(BASK_LAMPS.find(b => b.id === (p.cfg.baskLampId || 'none'))?.name);
        const heater = loc(HEATERS.find(h => h.id === p.cfg.heaterId)?.name);
        return { bask, heater, tank: p.cfg.tankPresetId === 'custom' ? `${p.cfg.customW}×${p.cfg.customD}×${p.cfg.customH}cm` : loc(tk?.name), filter: loc(f?.name), light: loc(lt?.name), sub: loc(sub?.name).split(' (')[0].split('（')[0], co2, fishN, plantN: p.plants.length, hardN: p.hard.length };
      }

      let presetGroup = 'fish';
      function renderPresetModalHTML() {
        const list = SETUP_PRESETS.filter(p => (p.group || 'fish') === presetGroup);
        const ids = (p) => [...new Set([...p.hard.map(h => 'hardscape:' + h[0]), ...p.plants.map(x => 'plant:' + x[0]), ...Object.keys(p.fish).map(id => 'fish:' + id)])];
        return `<p class="ps-intro">${L('물생활 경험에 맞는 세팅을 고르면 수조·장비·바닥재·수초·물고기가 한 번에 배치돼요. 적용 후 마음대로 바꿀 수 있고 ↶ 로 되돌릴 수 있어요.', 'Pick a level and the tank, gear, substrate, plants and fish are set up in one go. Change anything afterwards, or ↶ to undo.', '経験に合わせて選ぶと、水槽・機材・底床・水草・魚が一度に配置されます。適用後も自由に変更でき、↶ で元に戻せます。')}</p>
          <div class="ps-groups">
            <button type="button" class="btn btn-sm ${presetGroup === 'fish' ? 'btn-teal active' : ''}" data-preset-group="fish">🐟 ${L('물고기·수초항', 'Fish & plants', '魚・水草水槽')}</button>
            <button type="button" class="btn btn-sm ${presetGroup === 'turtle' ? 'btn-teal active' : ''}" data-preset-group="turtle">🐢 ${L('거북이항', 'Turtle tank', 'カメ水槽')}</button>
          </div>
          ${presetGroup === 'turtle' ? `<div class="ps-legal">⚠️ ${L('붉은귀거북·노랑배거북 등 붉은귀거북속 전종, 리버쿠터, 중국줄무늬목거북, 플로리다붉은배거북, 늑대거북·악어거북은 생태계교란 생물이라 새로 사거나 팔 수 없어요. 어떤 거북도 자연에 풀어 주면 안 돼요.', 'In Korea, all Trachemys sliders, river cooters, Chinese stripe-necked, Florida red-bellied, snapping and alligator snapping turtles are designated invasive — no new purchase or sale. Never release any turtle.', '韓国ではアカミミガメ属全種、リバークーター、ハナガメ、フロリダアカハラガメ、カミツキガメ・ワニガメは生態系撹乱生物で新規購入・販売不可。どのカメも放流は禁止です。')}</div>` : ''}
          ${list.map(p => {
            const s = presetSummary(p);
            return `<div class="ps-card" style="--ps:${p.color}">
              <div class="ps-top"><span class="ps-level">${p.icon} ${loc(p.level)}</span><span class="ps-stars">${'★'.repeat(p.stars)}${'☆'.repeat(4 - p.stars)}</span></div>
              <div class="ps-title">${loc(p.title)}</div>
              <div class="ps-desc">${loc(p.desc)}</div>
              <div class="ps-spec">
                <span>📏 ${s.tank}</span><span>🧽 ${s.filter}</span>${p.group === 'turtle' ? `<span>☀️ ${s.bask}</span>` : `<span>💡 ${s.light}</span>`}<span>🟫 ${s.sub} ${p.cfg.substrateDepthCm}cm</span>${p.group === 'turtle' ? `<span>🌡️ ${s.heater}</span>` : `<span>🫧 ${s.co2}</span>`}
              </div>
              <div class="ps-thumbs">${ids(p).map(k => { const [kind, id] = k.split(':'); return `<canvas class="pa-thumb" width="102" height="81" data-thumb-kind="${kind}" data-thumb-id="${id}"></canvas>`; }).join('')}</div>
              <div class="ps-count">${L(`구조물 ${s.hardN} · 수초 ${s.plantN} · 생물 ${s.fishN}마리`, `${s.hardN} hardscape · ${s.plantN} plants · ${s.fishN} animals`, `レイアウト素材 ${s.hardN}・水草 ${s.plantN}・生体 ${s.fishN}匹`)}</div>
              <ul class="ps-tips">${loc(p.tips).map(x => `<li>${x}</li>`).join('')}</ul>
              <button type="button" class="btn btn-teal btn-sm ps-apply" data-preset-apply="${p.id}">${L('이 세팅 적용', 'Apply this setup', 'このセットを適用')}</button>
            </div>`;
          }).join('')}
          <div class="photo-actions"><button type="button" class="btn btn-sm" data-preset-close="1">${L('닫기', 'Close', '閉じる')}</button></div>`;
      }

      function openPresetModal() {
        document.getElementById('presetTitle').textContent = L('🎯 경험별 추천 세팅', '🎯 Recommended setups', '🎯 経験別おすすめセット');
        document.getElementById('presetBody').innerHTML = renderPresetModalHTML();
        document.getElementById('presetModal').classList.add('open');
        drawAllThumbnails();
      }

      function applySetupPreset(id) {
        const p = SETUP_PRESETS.find(x => x.id === id);
        if (!p) return;
        historyCheckpoint();
        state.baskLampId = 'none';
        state.waterLevel = 1;
        state.wavePumpId = 'none';
        Object.assign(state, JSON.parse(JSON.stringify(p.cfg)));
        state.prevSubstrateId = null;
        state.hardscapeItems = p.hard.map(([hid, size, nx, ny]) => ({ uid: nextUid('hs'), id: hid, size, nx, ny: ny ?? (FLOAT_IDS.has(hid) ? 0.15 : 0.85) }));
        state.plantItems = p.plants.map(([pid, size, nx]) => ({ uid: nextUid('pl'), id: pid, size, nx, ny: PLANTS.find(x => x.id === pid)?.zone === 'fl' ? 0.12 : 0.88 }));
        state.plantCounts = {};
        state.plantItems.forEach(it => { state.plantCounts[it.id] = (state.plantCounts[it.id] || 0) + 1; });
        state.stockCounts = { ...p.fish };
        state.fishSex = {}; state.fishBorn = {}; state.fishSick = {}; state.fishPreg = {}; state.treatUntil = 0;
        state.events = []; state._evCounts = {}; addEvent('setup');
        state.pellets = []; state._poops = [];
        state.ammonia = 0; state.nitrite = 0; state.nitrate = 5; state.algaeLevel = 3; state.detritus = 0;
        state.cycleMaturity = 100;
        state.selectedUid = null; state.selectedFishId = null; state.draggingUid = null; state.zoom = 1.0; state.previewDays = 0;
        if (photo.proposal) { photo.proposal = null; renderProposalSheet(); }
        if (typeof syncWiringAuto === 'function') syncWiringAuto();
        recalcAndRenderAll(true);
        renderSelectionBar();
        historyCheckpoint();
        document.getElementById('presetModal').classList.remove('open');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        addLog(L(`${p.icon} ${loc(p.level)} 추천 세팅 적용`, `${p.icon} ${loc(p.level)} setup applied`, `${p.icon} ${loc(p.level)}セットを適用`));
        showToast(L(`${p.icon} ${loc(p.level)} 세팅을 적용했어요 · ↶ 로 되돌리기`, `${p.icon} ${loc(p.level)} setup applied · ↶ to undo`, `${p.icon} ${loc(p.level)}セットを適用しました · ↶ で戻す`), 'ok');
      }

      // =========================================================================
      // 10-F. PHOTO → LAYOUT (tracing background) with an aquarium-likeness check
      // =========================================================================
      const photo = { img: null, active: false, visible: true, opacity: 0.55, zoom: 1, ox: 0, oy: 0, analysis: null, pending: null };

      function rgbToHsv(r, g, b) {
        r /= 255; g /= 255; b /= 255;
        const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
        let h = 0;
        if (d) {
          if (mx === r) h = ((g - b) / d) % 6;
          else if (mx === g) h = (b - r) / d + 2;
          else h = (r - g) / d + 4;
          h *= 60; if (h < 0) h += 360;
        }
        return [h, mx ? d / mx : 0, mx];
      }

      // Colour-distribution heuristic. Not image recognition: it looks for the water-blue / plant-green
      // share that almost every planted or community tank photo has, and for signs of documents/screens.
      function guessSubstrate(r, g, b) {
        const [bh, bs, bv] = rgbToHsv(r, g, b);
        if (bv < 0.22) return 'aqua_soil';
        if (bv < 0.36 && bs < 0.25) return 'black_sand';
        if (bh >= 20 && bh <= 55 && bv >= 0.45 && bs <= 0.55) return bv > 0.75 && bs < 0.2 ? 'coral_sand' : 'river_sand';
        if (bs < 0.2 && bv >= 0.36) return 'gravel';
        if (bv < 0.4) return 'aqua_soil';
        return null;
      }

      function analyzeAquariumPhoto(img) {
        const S = 96;
        const c = document.createElement('canvas');
        const ar = img.width / img.height;
        c.width = ar >= 1 ? S : Math.max(8, Math.round(S * ar));
        c.height = ar >= 1 ? Math.max(8, Math.round(S / ar)) : S;
        const cx = c.getContext('2d', { willReadFrequently: true });
        cx.drawImage(img, 0, 0, c.width, c.height);
        const d = cx.getImageData(0, 0, c.width, c.height).data;
        let n = 0, water = 0, plant = 0, paper = 0, skinOrWarm = 0, sat = 0, sumV = 0;
        const bottom = { r: 0, g: 0, b: 0, n: 0 };
        for (let y = 0; y < c.height; y++) {
          for (let x = 0; x < c.width; x++) {
            const i = (y * c.width + x) * 4;
            const [h, s, v] = rgbToHsv(d[i], d[i + 1], d[i + 2]);
            n++;
            sat += s;
            sumV += v;
            if (h >= 165 && h <= 240 && s >= 0.2 && v >= 0.22) water++;
            else if (h >= 65 && h < 165 && s >= 0.22 && v >= 0.18) plant++;
            if (s < 0.08 && v > 0.86) paper++;
            if (h >= 8 && h <= 45 && s >= 0.2 && s <= 0.7 && v > 0.35) skinOrWarm++;
            if (y >= c.height * 0.82) { bottom.r += d[i]; bottom.g += d[i + 1]; bottom.b += d[i + 2]; bottom.n++; }
          }
        }
        const wr = water / n, pr = plant / n, paperR = paper / n, warmR = skinOrWarm / n;
        let score = wr + 0.75 * pr;
        if (paperR > 0.45) score -= 0.25;          // documents, screenshots, white walls
        if (warmR > 0.45 && wr < 0.1) score -= 0.1; // faces, food, wood rooms
        let verdict = score >= 0.26 ? 'likely' : (score >= 0.12 ? 'maybe' : 'unlikely');
        // very dark shots (lights off) hide water colour, so don't call them "not a tank"
        if (verdict === 'unlikely' && sumV / n < 0.22 && paperR < 0.2) verdict = 'maybe';
        // substrate guess from the bottom strip
        const subGuess = bottom.n ? guessSubstrate(bottom.r / bottom.n, bottom.g / bottom.n, bottom.b / bottom.n) : null;
        return { verdict, score, water: wr, plant: pr, paper: paperR, subGuess, avgSat: sat / n };
      }

      function loadPhotoFile(file) {
        if (!file) return;
        if (!/^image\//.test(file.type || '') && !/\.(jpe?g|png|webp|heic|heif|gif|bmp)$/i.test(file.name || '')) {
          showToast(L('⚠️ 사진(이미지) 파일만 사용할 수 있어요', '⚠️ Please choose an image file', '⚠️ 画像ファイルを選んでください'), 'warn');
          return;
        }
        if (file.size > 30 * 1024 * 1024) {
          showToast(L('⚠️ 사진이 너무 큽니다 (30MB 이하)', '⚠️ Image too large (max 30MB)', '⚠️ 画像が大きすぎます（30MB以下）'), 'warn');
          return;
        }
        const url = URL.createObjectURL(file);
        const im = new Image();
        im.onload = () => {
          URL.revokeObjectURL(url);
          if (im.width < 120 || im.height < 80) {
            showToast(L('⚠️ 사진 해상도가 너무 낮아요', '⚠️ Image resolution too low', '⚠️ 解像度が低すぎます'), 'warn');
            return;
          }
          // downscale once so drawing every frame stays cheap
          const MAX = 1400;
          const k = Math.min(1, MAX / Math.max(im.width, im.height));
          const c = document.createElement('canvas');
          c.width = Math.round(im.width * k);
          c.height = Math.round(im.height * k);
          c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
          photo.pending = c;
          photo.analysis = analyzeAquariumPhoto(c);
          openPhotoModal();
        };
        im.onerror = () => {
          URL.revokeObjectURL(url);
          showToast(L('⚠️ 이 사진을 열 수 없어요 (HEIC는 JPG로 변환 후 시도)', '⚠️ Could not open this image (convert HEIC to JPG)', '⚠️ 画像を開けません（HEICはJPGに変換）'), 'warn');
        };
        im.src = url;
      }

      function openPhotoModal() {
        const a = photo.analysis;
        const body = document.getElementById('photoModalBody');
        const pct = (v) => Math.round(v * 100);
        const V = {
          likely: { icon: '✅', cls: 'ok', title: L('어항 사진으로 보여요', 'Looks like an aquarium', '水槽の写真のようです'),
            text: L('이 사진을 수조 밑그림으로 깔고, 그 위에 수초·구조물을 따라 배치하면 됩니다.', 'Use it as a tracing background and place plants and hardscape over it.', '写真を下絵にして、その上に水草・レイアウト素材を配置できます。') },
          maybe: { icon: '🤔', cls: 'warn', title: L('어항인지 확실하지 않아요', 'Not sure this is an aquarium', '水槽かどうか判別できません'),
            text: L('물·수초 색이 적게 보입니다. 어두운 수조, 조명 꺼진 사진, 수초 없는 수조라면 그대로 써도 괜찮아요.', 'Little water/plant colour found. Fine for dark, unlit or unplanted tanks.', '水・水草の色が少なめです。暗い水槽や照明オフの写真なら問題ありません。') },
          unlikely: { icon: '⚠️', cls: 'bad', title: L('어항 사진이 아닌 것 같아요', 'This doesn\'t look like an aquarium', '水槽の写真ではないようです'),
            text: L('밑그림으로 쓰면 배치 기준이 맞지 않을 수 있어요. 수조 정면이 나오게 다시 찍은 사진을 추천합니다.', 'Tracing over it may not help. A straight-on photo of the tank front works best.', '下絵として合わない可能性があります。水槽を正面から撮った写真がおすすめです。') }
        }[a.verdict];
        const subDef = a.subGuess ? SUBSTRATES.find(s => s.id === a.subGuess) : null;
        body.innerHTML = `
          <div class="photo-preview"><img alt="" src="${photo.pending.toDataURL('image/jpeg', 0.7)}"></div>
          <div class="photo-verdict ${V.cls}"><b>${V.icon} ${V.title}</b><span>${V.text}</span></div>
          <div class="photo-stats">
            <span>${L('물빛', 'Water tones', '水の色')} ${pct(a.water)}%</span>
            <span>${L('수초빛', 'Plant tones', '水草の色')} ${pct(a.plant)}%</span>
            ${a.paper > 0.3 ? `<span>${L('흰 배경', 'White area', '白い領域')} ${pct(a.paper)}%</span>` : ''}
            ${subDef && a.verdict !== 'unlikely' ? `<span>${L('바닥 추정', 'Floor guess', '底床推定')}: ${loc(subDef.name).split(' (')[0]}</span>` : ''}
          </div>
          <p class="photo-note">${L('※ 사진 속 색 분포로만 판단하므로 틀릴 수 있어요. 사진은 이 기기 안에서만 쓰이고 저장되지 않습니다.', '※ Judged from colour distribution only, so it can be wrong. The photo stays on this device and is not saved.', '※ 色の分布だけで判定するため誤ることがあります。写真は端末内でのみ使用し保存しません。')}</p>
          <div class="photo-actions">
            ${a.verdict === 'likely'
              ? `<button type="button" class="btn btn-teal" data-photo-act="use">🖼️ ${L('밑그림으로 사용', 'Use as background', '下絵に使う')}</button>
                 <button type="button" class="btn" data-photo-act="again">📷 ${L('다른 사진', 'Another photo', '別の写真')}</button>`
              : `<button type="button" class="btn btn-teal" data-photo-act="again">📷 ${L('다른 사진 선택', 'Choose another photo', '別の写真を選ぶ')}</button>
                 <button type="button" class="btn" data-photo-act="use">${L('그래도 사용', 'Use anyway', 'それでも使う')}</button>`}
            <button type="button" class="btn" data-photo-act="cancel">${L('취소', 'Cancel', 'キャンセル')}</button>
          </div>`;
        document.getElementById('photoModal').classList.add('open');
      }

      function openPhotoGuide() {
        const box = document.getElementById('photoGuideBody');
        box.innerHTML = `
          <div class="pg-section">${L('이렇게 찍으면 잘 인식해요', 'Photos that work best', 'うまく認識できる写真')}</div>
          <div class="pg-grid">
            <div class="pg-card ok"><b>✅ ${L('정면에서', 'Straight-on', '正面から')}</b><span>${L('유리와 수평으로, 수조 앞쪽 정면', 'Level with the glass, from the front', 'ガラスと水平に正面から')}</span></div>
            <div class="pg-card ok"><b>✅ ${L('조명 켠 상태', 'Light on', '照明オン')}</b><span>${L('수조 조명을 켜고 방 불은 끄면 더 좋아요', 'Tank light on; room light off is even better', '水槽照明オン、部屋の照明オフがおすすめ')}</span></div>
            <div class="pg-card ok"><b>✅ ${L('수조가 꽉 차게', 'Tank fills the frame', '水槽を画面いっぱいに')}</b><span>${L('방 배경은 적게, 바닥재까지 나오게', 'Little room around it, substrate visible', '背景は少なく、底床まで写す')}</span></div>
            <div class="pg-card bad"><b>⚠️ ${L('피해 주세요', 'Avoid', '避けたい写真')}</b><span>${L('비스듬한 각도 · 유리 반사 · 강한 빛줄기 · 어두운 사진', 'Angled shots · glass reflections · strong light beams · dark photos', '斜めの角度・ガラスの反射・強い光の筋・暗い写真')}</span></div>
          </div>
          <div class="pg-section">${L('진행 순서', 'Steps', '手順')}</div>
          <ol class="pg-steps">
            <li><b>${L('사진 선택', 'Choose a photo', '写真を選ぶ')}</b> — ${L('어항 사진인지 먼저 확인해요', 'we first check it looks like a tank', 'まず水槽の写真か確認します')}</li>
            <li><b>${L('수조 영역 지정', 'Mark the tank area', '水槽範囲を指定')}</b> — ${L('노란 상자를 물 부분(유리 안쪽·바닥재 포함)에 맞춰요', 'fit the yellow box to the water area, substrate included', '黄色い枠を水の部分（底床を含む）に合わせます')}</li>
            <li><b>${L('🤖 사진 분석', '🤖 Analyse', '🤖 写真を分析')}</b> — ${L('수초·유목·돌·바닥재를 찾아 점선 상자로 보여 줘요', 'plants, wood, stones and substrate are outlined', '水草・流木・石・底床を点線で表示します')}</li>
            <li><b>${L('확인 후 적용', 'Review & apply', '確認して適用')}</b> — ${L('필요 없는 건 체크 해제 → 적용 · ↶ 로 되돌리기 가능', 'untick what you don\'t want → apply · ↶ to undo', '不要なものはチェックを外して適用 · ↶ で戻せます')}</li>
          </ol>
          <p class="pg-note">${L('※ 사진은 이 기기 안에서만 분석되고 저장·전송되지 않아요. 수초·구조물과 물고기 종류·마릿수는 색과 모양으로 추정한 값이라 실제와 다를 수 있으니, 적용 전에 확인하고 고쳐 주세요.', '※ The photo is analysed on this device only and is never uploaded. Plants, hardscape and fish species and counts are estimated from colour and shape and may differ from your tank, so check and adjust them before applying.', '※ 写真はこの端末内でのみ分析され、保存・送信されません。水草・レイアウト素材と魚の種類・数は色と形から推定した値のため実際と異なることがあります。適用前に確認して修正してください。')}</p>
          <label class="pg-hide"><input type="checkbox" id="pgHide"> ${L('다음부터 이 안내 보지 않기', "Don't show this again", '次回から表示しない')}</label>
          <div class="photo-actions">
            <button type="button" class="btn btn-teal" data-pg-act="pick">📷 ${L('사진 선택', 'Choose photo', '写真を選ぶ')}</button>
            <button type="button" class="btn" data-pg-act="close">${L('닫기', 'Close', '閉じる')}</button>
          </div>`;
        document.getElementById('photoGuideTitle').textContent = L('📷 사진으로 레이아웃 만들기', '📷 Build a layout from a photo', '📷 写真からレイアウトを作る');
        document.getElementById('photoGuideModal').classList.add('open');
      }

      function closePhotoModal() {
        document.getElementById('photoModal').classList.remove('open');
      }

      function activatePhoto() {
        photo.img = photo.pending;
        photo.pending = null;
        photo.active = true;
        photo.visible = true;
        photo.opacity = 0.55;
        photo.zoom = 1; photo.ox = 0; photo.oy = 0;
        photo.proposal = null;
        photo.crop = suggestTankRect(photo.img);
        closePhotoModal();
        renderPhotoBar();
        renderProposalSheet();
        updateAllDisplays();
        openCropModal();
      }

      function removePhoto() {
        photo.img = null;
        photo.sizeSuggest = null;
        photo.crop = null;
        photo.proposal = null;
        renderProposalSheet();
        photo.active = false;
        renderPhotoBar();
        updateAllDisplays();
      }

      function renderPhotoBar() {
        const bar = document.getElementById('photoBar');
        if (!bar) return;
        if (!photo.active) { bar.hidden = true; bar.innerHTML = ''; return; }
        const a = photo.analysis || {};
        const subDef = a.subGuess ? SUBSTRATES.find(s => s.id === a.subGuess) : null;
        const showSub = subDef && a.verdict !== 'unlikely' && state.substrateId !== a.subGuess;
        bar.hidden = false;
        bar.innerHTML = `
          <div class="photo-bar-head">
            <b>🖼️ ${L('사진 밑그림', 'Photo background', '写真の下絵')}</b>
            <div class="photo-bar-btns">
              <button type="button" class="sel-btn ${photo.visible ? 'active' : ''}" data-photo-act="toggle">${photo.visible ? '👁' : '🙈'}</button>
              <button type="button" class="sel-btn" data-photo-act="guide" title="${L('사진 안내', 'Photo guide', '写真ガイド')}">❔</button>
              <button type="button" class="sel-btn" data-photo-act="again" title="${L('사진 바꾸기', 'Change photo', '写真を変更')}">📷</button>
              <button type="button" class="sel-btn" data-photo-act="autofit" title="${L('사진에서 수조 영역 지정', 'Mark tank area in photo', '写真の水槽範囲を指定')}">📐</button>
              <button type="button" class="sel-btn" data-photo-act="reset" title="${L('위치 초기화', 'Reset fit', '位置リセット')}">⟲</button>
              <button type="button" class="sel-btn danger" data-photo-act="remove" title="${L('사진 제거', 'Remove photo', '写真を削除')}">✕</button>
            </div>
          </div>
          <div class="photo-sliders">
          <label class="photo-slider"><span>${L('투명도', 'Opacity', '不透明度')}</span><input type="range" min="10" max="100" step="5" value="${Math.round(photo.opacity * 100)}" data-photo-rng="opacity"></label>
          <label class="photo-slider"><span>${L('확대', 'Zoom', '拡大')}</span><input type="range" min="50" max="250" step="5" value="${Math.round(photo.zoom * 100)}" data-photo-rng="zoom"></label>
          <label class="photo-slider"><span>${L('좌우', 'Left/Right', '左右')}</span><input type="range" min="-50" max="50" step="1" value="${Math.round(photo.ox * 100)}" data-photo-rng="ox"></label>
          <label class="photo-slider"><span>${L('상하', 'Up/Down', '上下')}</span><input type="range" min="-50" max="50" step="1" value="${Math.round(photo.oy * 100)}" data-photo-rng="oy"></label>
          </div>
          ${showSub ? `<button type="button" class="btn btn-sm photo-sub-btn" data-photo-act="substrate">🪨 ${L(`사진 바닥색 → ${loc(subDef.name).split(' (')[0]} 적용`, `Floor looks like ${loc(subDef.name)} → apply`, `床の色 → ${loc(subDef.name).split('（')[0]} を適用`)}</button>` : ''}
          ${renderSizeSuggestHTML()}
          ${photo.proposal ? `<div class="photo-tip">🤖 ${L('아래 제안 창에서 확인 후 적용하세요', 'Review the suggestion panel below', '下の提案パネルで確認してください')}</div>` : `<button type="button" class="btn btn-primary btn-sm pa-run" data-photo-act="analyze">🤖 ${L('사진 분석 → 자동 배치 제안', 'Analyse photo → suggest layout', '写真を分析 → レイアウト提案')}</button>
          <div class="photo-tip">💡 ${L('📐 로 사진 속 수조 영역을 정확히 지정할수록 결과가 좋아요 · 조명 켠 상태로 정면에서 찍은 사진이 가장 잘 맞습니다', 'Mark the tank area precisely with 📐 · straight-on photos with the light on work best', '📐 で水槽範囲を正確に指定するほど精度が上がります · 照明点灯・正面からの写真が最適です')}</div>`}`;
      }

      // drawn over the simulated background/substrate and under plants, hardscape and fish
      // where the whole photo lands, relative to the tank's top-left corner.
      // With a crop (the tank area the user marked) that area is stretched onto the tank exactly.
      function photoDestRect(t) {
        const img = photo.img;
        if (photo.crop) {
          const c = photo.crop;
          const sx = t.w / c.w * photo.zoom, sy = t.h / c.h * photo.zoom;
          return { x: t.w / 2 - (c.x + c.w / 2) * sx + photo.ox * t.w, y: t.h / 2 - (c.y + c.h / 2) * sy + photo.oy * t.h, w: img.width * sx, h: img.height * sy };
        }
        const cover = Math.max(t.w / img.width, t.h / img.height) * photo.zoom;
        const w = img.width * cover, h = img.height * cover;
        return { x: (t.w - w) / 2 + photo.ox * t.w, y: (t.h - h) / 2 + photo.oy * t.h, w, h };
      }

      function drawPhotoBackground(ctx, tank) {
        if (!photo.active || !photo.visible || !photo.img) return;
        const img = photo.img;
        const r = photoDestRect(tank);
        const x = tank.x + r.x, y = tank.y + r.y, w = r.w, h = r.h;
        ctx.save();
        ctx.beginPath();
        ctx.rect(tank.x, tank.y, tank.w, tank.h);
        ctx.clip();
        ctx.globalAlpha = photo.opacity;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, x, y, w, h);
        ctx.restore();
      }

      function handlePhotoAction(act) {
        const inp = document.getElementById('inpPhoto');
        if (act === 'again') { closePhotoModal(); inp.value = ''; inp.click(); return; }
        if (act === 'use') { activatePhoto(); return; }
        if (act === 'cancel') { photo.pending = null; closePhotoModal(); return; }
        if (act === 'toggle') { photo.visible = !photo.visible; renderPhotoBar(); return; }
        if (act === 'reset') { photo.zoom = 1; photo.ox = 0; photo.oy = 0; photo.opacity = 0.55; renderPhotoBar(); return; }
        if (act === 'autofit') { openCropModal(); return; }
        if (act === 'guide') { openPhotoGuide(); return; }
        if (act.startsWith('size:')) { applyTankSize(act.slice(5)); return; }
        if (act.startsWith('fish-inc:') || act.startsWith('fish-dec:')) {
          const pr = photo.proposal, gi = +act.split(':')[1];
          if (!pr || !pr.fish[gi]) return;
          pr.fish[gi].count = Math.max(1, Math.min(50, pr.fish[gi].count + (act.startsWith('fish-inc') ? 1 : -1)));
          renderProposalSheet();
          return;
        }
        if (act === 'size-custom') {
          const w = Math.max(20, Math.min(200, Number(document.getElementById('inpPhotoTankW')?.value) || 0));
          const sg = photo.sizeSuggest;
          if (!w || !sg) return;
          state.tankPresetId = 'custom';
          state.customW = Math.round(w);
          state.customH = Math.max(20, Math.min(100, Math.round(w / sg.ratio)));
          state.customD = Math.max(15, Math.min(100, Number(state.customD) || Math.round(w / 2)));
          recalcAndRenderAll(true);
          renderPhotoBar();
          showToast(L(`📏 ${state.customW}×${state.customD}×${state.customH}cm 로 맞췄어요`, `📏 Tank set to ${state.customW}×${state.customD}×${state.customH} cm`, `📏 ${state.customW}×${state.customD}×${state.customH}cm に合わせました`), 'ok');
          return;
        }
        if (act === 'autofit-legacy') {
          const ok = autoFitPhoto();
          renderPhotoBar();
          showToast(ok ? L('📐 사진 속 수조에 맞췄어요 · 어긋나면 조절바로 다듬으세요', '📐 Fitted to the tank in the photo · fine-tune with the sliders', '📐 写真の水槽に合わせました · ずれはスライダーで調整')
                       : L('📐 수조 영역을 찾지 못했어요 · 조절바로 직접 맞춰 주세요', '📐 Could not find the tank area · align it with the sliders', '📐 水槽の範囲が見つかりません · スライダーで合わせてください'), ok ? 'ok' : 'warn');
          return;
        }
        if (act === 'analyze') { runPhotoAnalysis(); return; }
        if (act === 'pa-replace' || act === 'pa-add') { applyPhotoProposal(act === 'pa-replace'); return; }
        if (act === 'pa-cancel') { photo.proposal = null; photo.showProposal = false; renderPhotoBar(); renderProposalSheet(); return; }
        if (act === 'remove') { removePhoto(); showToast(L('🖼️ 사진 밑그림을 제거했어요', '🖼️ Photo removed', '🖼️ 下絵を削除しました')); return; }
        if (act === 'substrate' && photo.analysis?.subGuess) {
          state.substrateId = photo.analysis.subGuess;
          recalcAndRenderAll(true);
          historyCheckpoint();
          renderPhotoBar();
          showToast(L(`🪨 바닥재를 ${loc(getSubstrate().name)}(으)로 바꿨어요`, `🪨 Substrate set to ${loc(getSubstrate().name)}`, `🪨 底床を ${loc(getSubstrate().name)} に変更`), 'ok');
        }
      }

      // =========================================================================
      // 10-G. PHOTO → AUTO LAYOUT (on-device colour analysis, no network)
      // =========================================================================
      const PA_CLR = { plant: '#4ade80', red: '#f87171', wood: '#f59e0b', stone: '#cbd5e1', floor: '#a78bfa' };

      function classifyPx(r, g, b) {
        const [h, s, v] = rgbToHsv(r, g, b);
        if (v < 0.13) return 'dark';
        if (h >= 60 && h < 170 && s >= 0.22 && v >= 0.16) return 'plant';
        // red / orange / yellow foliage (red stem plants, coloured tips) - bright and saturated
        if ((h >= 330 || h <= 22) && s >= 0.45 && v >= 0.28) return 'red';
        if (h > 22 && h < 60 && s >= 0.68 && v >= 0.62) return 'red';
        // grey rock first: low saturation of any hue (blue-grey stones must not read as water)
        if (s < 0.3 && v >= 0.25) return 'stone';
        if (h >= 170 && h <= 260) return 'water';
        if (h > 12 && h <= 60 && s >= 0.25 && v <= 0.75) return 'wood';
        return 'other';
      }

      // Where in the photo is the tank? Look for the bright, colourful block (water/plants/light).
      function autoFitPhoto() {
        const img = photo.img;
        if (!img) return false;
        const t = photo._tank || { w: 600, h: 360 };
        const S = 140;
        const k = S / Math.max(img.width, img.height);
        const cw = Math.max(8, Math.round(img.width * k)), ch = Math.max(8, Math.round(img.height * k));
        const c = document.createElement('canvas'); c.width = cw; c.height = ch;
        const cx = c.getContext('2d', { willReadFrequently: true });
        cx.drawImage(img, 0, 0, cw, ch);
        const d = cx.getImageData(0, 0, cw, ch).data;
        const col = new Float32Array(cw), row = new Float32Array(ch);
        for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
          const i = (y * cw + x) * 4;
          const cl = classifyPx(d[i], d[i + 1], d[i + 2]);
          const on = cl === 'water' || cl === 'plant' || cl === 'red' ? 1 : 0;
          col[x] += on / ch; row[y] += on / cw;
        }
        const run = (arr, thr) => {
          let best = null, s0 = -1;
          for (let i = 0; i <= arr.length; i++) {
            const on = i < arr.length && arr[i] >= thr;
            if (on && s0 < 0) s0 = i;
            if (!on && s0 >= 0) { if (!best || i - s0 > best[1] - best[0]) best = [s0, i]; s0 = -1; }
          }
          return best;
        };
        const cr = run(col, 0.22), rr = run(row, 0.22);
        if (!cr || !rr || cr[1] - cr[0] < cw * 0.25 || rr[1] - rr[0] < ch * 0.2) return false;
        // extend downward a little to include the substrate band under the water
        const y1 = Math.min(ch, rr[1] + Math.round((rr[1] - rr[0]) * 0.12));
        const bx = cr[0] / k, bw = (cr[1] - cr[0]) / k, by = rr[0] / k, bh = (y1 - rr[0]) / k;
        const base = Math.max(t.w / img.width, t.h / img.height);
        const cover = Math.min(t.w / bw, t.h / bh) > 0 ? Math.max(t.w / bw, t.h / bh) : base;
        photo.zoom = Math.max(0.5, Math.min(2.5, cover / base));
        const cov = base * photo.zoom;
        photo.ox = Math.max(-0.5, Math.min(0.5, (t.w / 2 - (bx + bw / 2) * cov - (t.w - img.width * cov) / 2) / t.w));
        photo.oy = Math.max(-0.5, Math.min(0.5, (t.h / 2 - (by + bh / 2) * cov - (t.h - img.height * cov) / 2) / t.h));
        return true;
      }

      // Sample the photo exactly as it is aligned in the tank, classify a grid, and turn regions into catalogue items.
      function analyzePhotoLayout() {
        const img = photo.img;
        if (!img) return null;
        const t = photo._tank || { w: 600, h: 360 };
        const GW = 120, GH = Math.max(30, Math.round(GW * t.h / t.w));
        const kk = GW / t.w, kky = GH / t.h;
        const dr = photoDestRect(t);
        const c = document.createElement('canvas'); c.width = GW; c.height = GH;
        const cx = c.getContext('2d', { willReadFrequently: true });
        cx.imageSmoothingQuality = 'high';
        cx.drawImage(img, dr.x * kk, dr.y * kky, dr.w * kk, dr.h * kky);
        const d = cx.getImageData(0, 0, GW, GH).data;
        normalizePhotoColors(d);
        const bgModel = learnBackground(d, GW, GH);
        const cls = new Array(GW * GH);
        const hsvs = new Array(GW * GH);
        for (let i = 0; i < GW * GH; i++) {
          const p = i * 4;
          if (d[p + 3] < 128) { cls[i] = 'none'; continue; }
          cls[i] = classifyPx(d[p], d[p + 1], d[p + 2]);
          hsvs[i] = rgbToHsv(d[p], d[p + 1], d[p + 2]);
          if (bgModel && cls[i] !== 'plant' && cls[i] !== 'red') {
            const y = (i / GW) | 0;
            const dd = Math.hypot(d[p] - bgModel[0], d[p + 1] - bgModel[1], d[p + 2] - bgModel[2]);
            const bgV = Math.max(bgModel[0], bgModel[1], bgModel[2]);
            if (dd < (bgV < 70 ? 22 : 46) && y < GH * 0.85) cls[i] = 'water';
          }
        }
        // the top band holds the light / water surface glare
        const topSkip = Math.round(GH * 0.06);
        // floor line: lowest stretch of rows dominated by substrate-like cells
        const subLike = (cl) => cl === 'wood' || cl === 'stone' || cl === 'other' || cl === 'dark';
        let floor = GH;
        for (let y = GH - 1; y >= Math.round(GH * 0.55); y--) {
          let n = 0, m = 0;
          for (let x = 0; x < GW; x++) { const cl = cls[y * GW + x]; if (cl === 'none') continue; m++; if (subLike(cl)) n++; }
          if (m && n / m >= 0.72) floor = y; else if (floor < GH && y < floor - 1) break;
        }
        if (GH - floor < 2) floor = GH;          // no visible substrate band (bare bottom)
        let tankSub = null;
        if (floor < GH) {
          let r = 0, g = 0, b = 0, n = 0;
          for (let y = floor; y < GH; y++) for (let x = 0; x < GW; x++) { const p = (y * GW + x) * 4; if (d[p + 3] < 128) continue; r += d[p]; g += d[p + 1]; b += d[p + 2]; n++; }
          if (n) tankSub = guessSubstrate(r / n, g / n, b / n);
        }
        // components per group (8-neighbour, after a 1-cell dilation so leaves/branches join up)
        const groupOf = (cl) => cl === 'plant' || cl === 'red' ? 'plant' : (cl === 'wood' ? 'wood' : (cl === 'stone' ? 'stone' : null));
        const comps = [];
        ['plant', 'wood', 'stone'].forEach(gk => {
          const mask = new Uint8Array(GW * GH);
          for (let y = topSkip; y < floor; y++) for (let x = 0; x < GW; x++) if (groupOf(cls[y * GW + x]) === gk) mask[y * GW + x] = 1;
          if (gk === 'plant') {
            // bridge the darker mid-tone band of red stem plants: wood/other cells with foliage both above and below
            const isP = (x, y) => y >= 0 && y < GH && (cls[y * GW + x] === 'plant' || cls[y * GW + x] === 'red');
            for (let y = topSkip; y < floor; y++) for (let x = 0; x < GW; x++) {
              const cl = cls[y * GW + x];
              if (mask[y * GW + x] || (cl !== 'wood' && cl !== 'other')) continue;
              let up = false, dn = false;
              for (let k4 = 1; k4 <= 4; k4++) { if (isP(x, y - k4)) up = true; if (isP(x, y + k4)) dn = true; }
              if (up && dn) mask[y * GW + x] = 1;
            }
          }
          const dil = new Uint8Array(GW * GH);
          for (let y = topSkip; y < floor; y++) for (let x = 0; x < GW; x++) {
            if (!mask[y * GW + x]) continue;
            for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
              const yy = y + dy, xx = x + dx;
              if (yy >= topSkip && yy < floor && xx >= 0 && xx < GW) dil[yy * GW + xx] = 1;
            }
          }
          const seen = new Uint8Array(GW * GH);
          for (let i = 0; i < GW * GH; i++) {
            if (!dil[i] || seen[i]) continue;
            const stack = [i]; seen[i] = 1;
            let x0 = GW, x1 = 0, y0 = GH, y1 = 0, area = 0, red = 0, vs = 0, ss = 0, hs = 0;
            const cells = [];
            while (stack.length) {
              const j = stack.pop();
              const x = j % GW, y = (j / GW) | 0;
              if (mask[j]) {
                area++;
                cells.push(j);
                if (cls[j] === 'red') red++;
                const hv = hsvs[j]; if (hv) { hs += hv[0]; ss += hv[1]; vs += hv[2]; }
                if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
              }
              for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
                const xx = x + dx, yy = y + dy;
                if (xx < 0 || xx >= GW || yy < 0 || yy >= GH) continue;
                const q = yy * GW + xx;
                if (dil[q] && !seen[q]) { seen[q] = 1; stack.push(q); }
              }
            }
            // floating plants are small pads near the surface: allow smaller areas up there
            const nearTop = y1 / GH < 0.3;
            const minArea = GW * GH * (gk === 'wood' ? 0.005 : (gk === 'plant' && nearTop ? 0.0012 : 0.004));
            if (area < minArea || x1 < x0) continue;
            const bw = x1 - x0 + 1, bh = y1 - y0 + 1;
            // thin vertical grey things are equipment (heater, intake pipe), huge grey areas are pale water
            if (gk === 'stone' && (bh / bw > 3.2 || area / (GW * GH) > 0.22)) continue;
            comps.push({ g: gk, x0: x0 / GW, x1: (x1 + 1) / GW, y0: y0 / GH, y1: (y1 + 1) / GH, area: area / (GW * GH),
              fill: area / (bw * bh), red: red / area, h: hs / area, s: ss / area, v: vs / area, cells, bx0: x0, bx1: x1 });
          }
        });
        for (let k3 = comps.length - 1; k3 >= 0; k3--) {
          const c = comps[k3];
          if (c.g !== 'wood') continue;
          let n = 0, pl = 0;
          for (let y = Math.floor(c.y0 * GH); y < Math.ceil(c.y1 * GH); y++) for (let x = Math.floor(c.x0 * GW); x < Math.ceil(c.x1 * GW); x++) {
            const cl = cls[y * GW + x]; n++; if (cl === 'plant' || cl === 'red') pl++;
          }
          if (n && pl / n > 0.3) comps.splice(k3, 1);
        }
        comps.forEach(c => {
          if (c.g !== 'wood') return;
          const ar = (c.y1 - c.y0) / (c.x1 - c.x0);
          const onFloor = c.y1 >= floor / GH - 0.06;
          // compact lumps, or lighter tan lumps resting on the floor, are stones (dragon stone etc.); driftwood is darker or branchy
          let base = 0;
          if (c.cells && c.cells.length) {
            const by0 = Math.floor(c.y0 * GH), by1 = Math.ceil(c.y1 * GH), lim = by1 - Math.max(1, (by1 - by0) * 0.2);
            const cols = new Set();
            c.cells.forEach(j => { if (((j / GW) | 0) >= lim) cols.add(j % GW); });
            base = cols.size / Math.max(1, Math.round((c.x1 - c.x0) * GW));
          }
          if ((c.fill >= 0.38 && ar > 0.45) || (onFloor && c.v >= 0.42 && c.fill >= 0.3 && ar > 0.45 && ar < 2.5) || (onFloor && base > 0.55 && ar < 1.6)) c.g = 'stone';
        });
        for (let k5 = comps.length - 1; k5 >= 0; k5--) {
          const c = comps[k5];
          if (c.g === 'stone' && c.y1 < floor / GH - 0.12) comps.splice(k5, 1);
          else if (c.g === 'wood' && (c.v < 0.22 || (c.x1 - c.x0) < 0.08)) comps.splice(k5, 1);
        }
        const split = [];
        comps.forEach(c => {
          if (c.g !== 'plant' || !c.cells.length) { split.push(c); return; }
          const top = new Array(GW).fill(null), bot = new Array(GW).fill(null);
          const colCells = {};
          c.cells.forEach(j => {
            const x = j % GW, y = (j / GW) | 0;
            if (top[x] === null || y < top[x]) top[x] = y;
            if (bot[x] === null || y > bot[x]) bot[x] = y;
            (colCells[x] = colCells[x] || []).push(j);
          });
          const sm = top.map((v, x) => {
            const w3 = [top[x - 1], v, top[x + 1]].filter(q => q !== null && q !== undefined).sort((a, b) => a - b);
            return w3.length ? w3[(w3.length / 2) | 0] : null;
          });
          const segs = [];
          let cur = null, gap = 0;
          for (let x = c.bx0; x <= c.bx1 + 1; x++) {
            const t2 = x <= c.bx1 ? sm[x] : null;
            if (t2 === null) {
              gap++;
              if (cur && gap >= 2) { segs.push(cur); cur = null; }
              continue;
            }
            gap = 0;
            if (cur && Math.abs(t2 - cur.lastTop) > GH * 0.09) { segs.push(cur); cur = null; }
            if (!cur) cur = { xs: [], lastTop: t2 };
            cur.xs.push(x); cur.lastTop = cur.lastTop * 0.6 + t2 * 0.4;
          }
          if (cur) segs.push(cur);
          const agg = (xs) => {
            let y0 = GH, y1 = 0, area = 0, red = 0, vs = 0, ss2 = 0;
            xs.forEach(x => (colCells[x] || []).forEach(j => {
              const y = (j / GW) | 0;
              if (y < y0) y0 = y; if (y > y1) y1 = y;
              area++; if (cls[j] === 'red') red++; vs += hsvs[j] ? hsvs[j][2] : 0; ss2 += hsvs[j] ? hsvs[j][1] : 0;
            }));
            const hN = (y1 + 1 - y0) / GH;
            const cat = (y0 / GH) < 0.3 && (y1 / GH) < 0.3 ? 'fl' : (hN >= 0.42 ? 'bg' : (hN < 0.22 && (y1 + 1) / GH >= floor / GH - 0.08 ? 'fg' : 'mg'));
            return { xs, y0, y1, area, red, vs, ss: ss2, cat };
          };
          const parts = segs.filter(sg => sg.xs.length >= 2).map(sg => agg(sg.xs));
          const merged = [];
          const stemLike = (a) => a.cat === 'bg' || (a.cat === 'mg' && (a.y1 + 1 - a.y0) / GH >= 0.25);
          parts.forEach(pt => {
            const last = merged[merged.length - 1];
            const near = last && pt.xs[0] - last.xs[last.xs.length - 1] <= 3;
            if (near && (last.cat === pt.cat || ((last.cat === 'bg' || pt.cat === 'bg') && stemLike(last) && stemLike(pt)))) {
              const m2 = agg(last.xs.concat(pt.xs));
              if (last.cat === 'bg' || pt.cat === 'bg') m2.cat = 'bg';
              merged[merged.length - 1] = m2;
            } else merged.push(pt);
          });
          merged.forEach(pt => {
            if (pt.area < GW * GH * 0.0012) return;
            {
              const hN2 = (pt.y1 + 1 - pt.y0) / GH, top2 = pt.y0 / GH, bot2 = (pt.y1 + 1) / GH;
              const fill2 = pt.area / ((pt.xs[pt.xs.length - 1] - pt.xs[0] + 1) * (pt.y1 - pt.y0 + 1));
              const floating = top2 < 0.3 && bot2 < 0.3;
              // long sparse leaves hanging in mid-water belong to a plant rooted elsewhere (e.g. arching vallisneria)
              if (!floating && bot2 < floor / GH - 0.1 && fill2 < 0.3 && hN2 > 0.25) return;
            }
            const sx0 = pt.xs[0], sx1 = pt.xs[pt.xs.length - 1];
            const seg = { g: 'plant', x0: sx0 / GW, x1: (sx1 + 1) / GW, y0: pt.y0 / GH, y1: (pt.y1 + 1) / GH, area: pt.area / (GW * GH),
              fill: pt.area / ((sx1 - sx0 + 1) * (pt.y1 - pt.y0 + 1)), red: pt.red / pt.area, v: pt.vs / pt.area, s: pt.ss / pt.area, h: c.h };
            // a compact, low, wide green lump sitting on the floor is a moss-covered stone, not a plant
            const sh = seg.y1 - seg.y0, sw = seg.x1 - seg.x0;
            if (seg.fill >= 0.5 && sh >= 0.1 && sh <= 0.4 && sw >= sh * 1.1 && seg.y1 >= floor / GH - 0.06 && seg.red < 0.15) { seg.g = 'stone'; seg.moss = true; }
            split.push(seg);
          });
        });
        comps.length = 0;
        split.forEach(c => comps.push(c));
        const floorN = floor / GH;
        const dims = getTankDims();
        const bestSize = (id, wantHcm, wantWcm) => {
          let best = 'M', err = Infinity;
          ['S', 'M', 'L'].forEach(sz => {
            const cm = getItemCm(id, sz);
            const e = wantHcm != null ? Math.abs(cm.h - wantHcm) : Math.abs(cm.w - wantWcm);
            if (e < err) { err = e; best = sz; }
          });
          return best;
        };
        const items = [];
        const pushSpread = (kind, id, c, ny, n, size) => {
          for (let k2 = 0; k2 < n; k2++) {
            const nx = c.x0 + (c.x1 - c.x0) * ((k2 + 0.5) / n);
            items.push({ kind, id, size, nx: Math.round(Math.max(0.04, Math.min(0.96, nx)) * 1000) / 1000, ny, box: [c.x0, c.y0, c.x1, c.y1], g: c.g === 'plant' && c.red > 0.3 ? 'red' : c.g });
          }
        };
        comps.sort((a, b) => b.area - a.area).slice(0, 16).forEach(c => {
          const hN = c.y1 - c.y0, wN = c.x1 - c.x0;
          const hCm = hN * dims.h, wCm = wN * dims.w;
          if (c.g === 'plant') {
            const id = choosePlantId(c, hN, wN, wCm, floorN);
            const fl = PLANTS.find(p => p.id === id)?.zone === 'fl';
            const size = fl ? 'M' : bestSize(id, hCm);
            const per = getItemCm(id, size).w;
            const zone = PLANTS.find(p => p.id === id)?.zone;
            const grass = ['pl_vallisneria', 'pl_vallisneria_spiralis', 'pl_crinum', 'pl_sagittaria', 'pl_blyxa', 'pl_dwarf_sag'].includes(id);
            const spacing = grass ? 2.4 : (zone === 'mg' ? 1.6 : (zone === 'fg' ? 1 : 0.9));
            const cap = grass ? 3 : (zone === 'mg' ? 3 : (fl ? 5 : 6));
            const n = Math.max(1, Math.min(cap, Math.round(wCm / Math.max(3, per * spacing))));
            pushSpread('plant', id, c, fl ? 0.12 : 0.88, n, size);
          } else if (c.g === 'wood') {
            const id = c.fill > 0.6 && hN < 0.3 ? 'dw_log' : (c.fill < 0.32 && c.y1 < floorN - 0.04 ? 'dw_branch' : (hN / wN > 0.9 ? 'dw_root' : 'dw_branch'));
            pushSpread('hardscape', id, c, 0.85, 1, bestSize(id, null, wCm));
          } else {
            const isBrown = c.h > 15 && c.h < 50 && c.s > 0.14;
            const id = c.moss ? (hN / wN < 0.45 ? 'st_river' : 'st_seiryu') : (hN / wN < 0.45 ? 'st_slate' : (c.v < 0.35 ? 'st_unam' : (c.v > 0.72 ? 'st_white' : (isBrown ? 'st_ohko' : 'st_seiryu'))));
            pushSpread('hardscape', id, c, 0.85, 1, bestSize(id, hCm));
          }
        });
        return { items: items.slice(0, 28), floor: floorN, subGuess: tankSub, comps: comps.length };
      }

      // ---- fish estimate: small blobs in open water that stand out from the background ----
      function detectFishInPhoto(floorN, hardBoxes = []) {
        const img = photo.img;
        if (!img) return [];
        const t = photo._tank || { w: 600, h: 360 };
        const FW = 220, FH = Math.max(40, Math.round(FW * t.h / t.w));
        const dr = photoDestRect(t);
        const c = document.createElement('canvas'); c.width = FW; c.height = FH;
        const cx = c.getContext('2d', { willReadFrequently: true });
        cx.imageSmoothingQuality = 'high';
        cx.drawImage(img, dr.x * FW / t.w, dr.y * FH / t.h, dr.w * FW / t.w, dr.h * FH / t.h);
        const d = cx.getImageData(0, 0, FW, FH).data;
        const raw = new Uint8ClampedArray(d);   // white balance turns brown bodies grey-blue, so judge "brown" on the original colours
        normalizePhotoColors(d);
        const bg = learnBackground(d, FW, FH);
        const bgV = bg ? Math.max(bg[0], bg[1], bg[2]) / 255 : 0.25;
        const yMax = Math.min(FH, Math.round(FH * Math.min(0.97, floorN - 0.02)));
        const yMaxLow = Math.min(FH, Math.round(FH * Math.min(0.99, floorN + 0.04)));   // loaches lie on the substrate line
        const cand = new Uint8Array(FW * FH), candB = new Uint8Array(FW * FH), hsv = new Array(FW * FH), brownPx = new Uint8Array(FW * FH);
        // substrate colour (just below the floor line): brown pixels that match it are sand/soil, not a fish
        let subRGB = null;
        { let n = 0, sr = 0, sg = 0, sb = 0;
          for (let y = Math.round(FH * Math.min(0.98, floorN + 0.04)); y < Math.min(FH, Math.round(FH * Math.min(1, floorN + 0.1))); y++)
            for (let x = 0; x < FW; x += 2) { const p = (y * FW + x) * 4; sr += raw[p]; sg += raw[p + 1]; sb += raw[p + 2]; n++; }
          if (n) subRGB = [sr / n, sg / n, sb / n]; }
        const isBrown = (q) => q[0] >= 15 && q[0] <= 48 && q[1] >= 0.3 && q[1] <= 0.75 && q[2] >= 0.22 && q[2] <= 0.68;
        // local surroundings (box mean, radius ~6 cells) so light beams and gradients don't count as fish
        const IW = FW + 1, ir = new Float64Array(IW * (FH + 1)), ig = new Float64Array(IW * (FH + 1)), ib = new Float64Array(IW * (FH + 1));
        for (let y = 0; y < FH; y++) {
          let sr = 0, sg = 0, sb = 0;
          for (let x = 0; x < FW; x++) {
            const p = (y * FW + x) * 4;
            sr += d[p]; sg += d[p + 1]; sb += d[p + 2];
            const q = (y + 1) * IW + x + 1;
            ir[q] = ir[q - IW] + sr; ig[q] = ig[q - IW] + sg; ib[q] = ib[q - IW] + sb;
          }
        }
        const R = 9;
        const localMean = (x, y) => {
          const xa = Math.max(0, x - R), xb = Math.min(FW, x + R + 1), ya = Math.max(0, y - R), yb = Math.min(FH, y + R + 1);
          const n = (xb - xa) * (yb - ya);
          const box = (A) => (A[yb * IW + xb] - A[ya * IW + xb] - A[yb * IW + xa] + A[ya * IW + xa]) / n;
          return [box(ir), box(ig), box(ib)];
        };
        for (let y = Math.round(FH * 0.05); y < yMaxLow; y++) for (let x = 0; x < FW; x++) {
          const i = y * FW + x, p = i * 4;
          if (d[p + 3] < 128) continue;
          const hv = rgbToHsv(d[p], d[p + 1], d[p + 2]);
          hsv[i] = hv;
          const cl = classifyPx(d[p], d[p + 1], d[p + 2]);
          // leaves are excluded, but pale bright bodies lit by yellow-green light can read as "plant"
          if (cl === 'plant' && !(hv[2] > 0.6 && hv[1] < 0.45)) continue;
          const dist = bg ? Math.hypot(d[p] - bg[0], d[p + 1] - bg[1], d[p + 2] - bg[2]) : 999;
          const lm = localMean(x, y);
          const lmV = Math.max(lm[0], lm[1], lm[2]) / 255;
          const dLocal = Math.hypot(d[p] - lm[0], d[p + 1] - lm[1], d[p + 2] - lm[2]);
          const bright = hv[2] > 0.35 && hv[2] - lmV > 0.12;
          const vivid = hv[1] > 0.45 && hv[2] > 0.3 && (cl === 'red' || (hv[0] >= 170 && hv[0] <= 260) || (hv[0] >= 35 && hv[0] < 65)) && dLocal > 32;
          // brown bodies (loaches, gobies, crucian carp) are darker than the water, so test them separately,
          // skipping areas already read as driftwood/stone
          const rawHv = rgbToHsv(raw[p], raw[p + 1], raw[p + 2]);
          if (isBrown(hv) || isBrown(rawHv)) brownPx[i] = 1;
          const earthy = brownPx[i] && dLocal > 26 && !(subRGB && Math.hypot(raw[p] - subRGB[0], raw[p + 1] - subRGB[1], raw[p + 2] - subRGB[2]) < 30)
            && !hardBoxes.some(bx => bx && x / FW >= bx[0] && x / FW <= bx[2] && y / FH >= bx[1] && y / FH <= bx[3]);
          if (y < yMax && (bright || vivid) && dist > 40) cand[i] = 1;
          else if (earthy) candB[i] = 1;
        }
        const dims = getTankDims();
        const seen = new Uint8Array(FW * FH);
        const blobs = [];
        for (let i = 0; i < FW * FH; i++) {
          if (!cand[i] || seen[i]) continue;
          const st = [i]; seen[i] = 1;
          let x0 = FW, x1 = 0, y0 = FH, y1 = 0, n = 0, white = 0, blue = 0, red = 0, orange = 0, yellow = 0, grey = 0;
          while (st.length) {
            const j = st.pop(), x = j % FW, y = (j / FW) | 0;
            n++;
            if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
            const [h, s, v] = hsv[j];
            if (s < 0.28 && v > 0.55) white++;
            else if (s < 0.28 && v > 0.3) grey++;
            else if (h >= 175 && h <= 255 && s > 0.35) blue++;
            else if ((h <= 20 || h >= 335) && s > 0.45) red++;
            else if (h > 20 && h <= 40 && s > 0.45) orange++;
            else if (h > 40 && h < 65 && s > 0.4) yellow++;
            for (let dy = -2; dy <= 2; dy++) for (let dx = -3; dx <= 3; dx++) {   // bridge small gaps (fins, stripe and tail of one fish)
              const xx = x + dx, yy = y + dy;
              if (xx < 0 || xx >= FW || yy < 0 || yy >= FH) continue;
              const q = yy * FW + xx;
              if (cand[q] && !seen[q]) { seen[q] = 1; st.push(q); }
            }
          }
          const bw = x1 - x0 + 1, bh = y1 - y0 + 1;
          if (n < 3 || n > FW * FH * 0.02 || bw > FW * 0.22 || bh > FH * 0.3) continue;
          const wCm = bw / FW * dims.w, hCm = bh / FH * dims.h, lenCm = Math.max(wCm, hCm);
          const f = (k) => k / n;
          const tall = hCm / Math.max(0.5, wCm);
          // pipes / heaters (long vertical) and very flat streaks (glare, leaf edges) are not fish
          if (tall > 2.6 || tall < 0.22) continue;
          // tiny round white dots are bubbles
          if (n < 7 && f(white) > 0.6 && Math.abs(bw - bh) <= 1) continue;
          const pale = f(white) + f(yellow) * 0.6;
          const cyN = (y0 + bh / 2) / FH;
          // the bright band at the water surface / light reflection is not a fish
          if (cyN < 0.15 && tall < 0.45) continue;
          let id = null;
          if (f(blue) >= 0.15 && f(red) >= 0.12) id = f(red) >= 0.35 ? 'tr_cardinal' : 'tr_neon';
          else if (f(blue) >= 0.4 && f(red) >= 0.04 && tall < 0.6) id = 'tr_neon';           // slim blue fish with a red tail
          else if (f(white) >= 0.45 && cyN > floorN - 0.14 && tall < 0.7) id = 'tr_cory_panda'; // pale fish on the bottom
          else if (pale >= 0.4 && tall >= 0.75 && lenCm >= 3.5) id = 'tr_angelfish';   // tall, flat, pale body with long fins
          else if (f(white) + f(grey) + f(red) + f(orange) >= 0.55 && tall >= 0.4 && tall < 0.75 && lenCm >= 4 && lenCm < 11)
            id = lenCm < 7 ? 'kr_rosy_bitterling' : 'kr_lanceolate_bitterling';                 // deep, flat silvery body (bitterlings)
          else if (f(white) + f(grey) >= 0.55 && tall < 0.45 && lenCm >= 4.5)                      // slim silver Korean minnows
            id = lenCm < 6 ? 'kr_dwarf_minnow' : (lenCm < 9.5 ? 'kr_slender_gudgeon' : 'kr_pale_chub');
          else if (f(white) >= 0.45) id = lenCm < 5 ? 'tr_white_cloud' : 'kr_pale_chub';
          else if (f(red) >= 0.4) id = lenCm < 6 ? 'tr_cherry_barb' : 'tr_swordtail';
          else if (f(orange) >= 0.35) id = lenCm < 3.5 ? 'tr_ember' : (lenCm < 9 ? 'tr_platy' : 'tr_goldfish');
          else if (f(yellow) >= 0.35) id = lenCm < 6 ? 'tr_lemon_tetra' : 'tr_honey_gourami';
          else if (f(blue) >= 0.35 && n >= 8 && tall >= 0.25 && tall < 0.7) id = lenCm < 4 ? 'tr_green_neon' : 'tr_dwarf_gourami';
          if (!id || !SPECIES.find(sp => sp.id === id)) continue;
          blobs.push({ id, n, x: (x0 + bw / 2) / FW, y: (y0 + bh / 2) / FH });
        }
        // second pass: brown bodies only (kept apart so they don't merge with bright blobs, sand edges or wood)
        for (let i = 0; i < FW * FH; i++) {
          if (!candB[i] || seen[i]) continue;
          const st = [i]; seen[i] = 1;
          let x0 = FW, x1 = 0, y0 = FH, y1 = 0, n = 0;
          while (st.length) {
            const j = st.pop(), x = j % FW, y = (j / FW) | 0;
            n++;
            if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
            for (let dy = -1; dy <= 1; dy++) for (let dx = -2; dx <= 2; dx++) {
              const xx = x + dx, yy = y + dy;
              if (xx < 0 || xx >= FW || yy < 0 || yy >= FH) continue;
              const q = yy * FW + xx;
              if (candB[q] && !seen[q]) { seen[q] = 1; st.push(q); }
            }
          }
          const bw = x1 - x0 + 1, bh = y1 - y0 + 1;
          const wCm = bw / FW * dims.w, hCm = bh / FH * dims.h, cyN = (y0 + bh / 2) / FH;
          // loaches resting side by side on the bottom merge into one long, thin strip: split it by a typical body length
          const pieces = cyN > floorN - 0.2 && hCm < 3.2 && wCm > 14 ? Math.min(8, Math.round(wCm / 9)) : 1;
          if (n < 5 || bw / pieces > FW * 0.2 || bh > FH * 0.25 || n / (bw * bh) < 0.35) continue;   // thin twigs and big wood areas are not fish
          // the visible edge of a bigger brown object (rock, wood, leaf litter) has more brown right above it; a fish has water there
          { let above = 0, tot = 0;
            for (let yy = Math.max(0, y0 - 3); yy < y0; yy++) for (let xx = x0; xx <= x1; xx++) { tot++; if (brownPx[yy * FW + xx]) above++; }
            if (tot && above / tot > 0.4) continue; }
          const lenCm = Math.max(wCm / pieces, hCm);
          const tall = hCm / Math.max(0.5, wCm / pieces);
          let id = null;
          if (cyN > floorN - 0.2 && tall >= 0.08 && tall < 0.32 && lenCm >= 4 && lenCm < 20)          // brown, slim, on the bottom
            id = lenCm < 7 ? 'kr_eight_barbel_loach' : (lenCm < 12 ? 'kr_spined_loach' : 'kr_loach');
          else if (tall >= 0.35 && tall < 0.75 && lenCm >= 7 && lenCm < 25 && n >= 12) id = 'kr_crucian';
          if (!id || !SPECIES.find(sp => sp.id === id)) continue;
          for (let k = 0; k < pieces; k++) blobs.push({ id, n: n / pieces, x: (x0 + bw * (k + 0.5) / pieces) / FW, y: (y0 + bh / 2) / FH });
        }
        // fish swimming close together merge into one blob: estimate how many by size vs. a typical single fish
        const groups = {};
        blobs.slice(0, 80).forEach(b => { (groups[b.id] = groups[b.id] || { id: b.id, count: 0, pts: [], ns: [] }); groups[b.id].ns.push(b.n); groups[b.id].pts.push([b.x, b.y]); });
        Object.values(groups).forEach(g => {
          const sorted = [...g.ns].sort((a, b) => a - b);
          const typical = sorted[Math.floor(sorted.length * 0.35)] || sorted[0];
          g.count = g.ns.reduce((a, n) => a + Math.max(1, Math.min(6, Math.round(n / Math.max(3, typical)))), 0);
          delete g.ns;
        });
        return Object.values(groups).map(g => ({ ...g, count: Math.min(30, g.count) })).sort((a, b) => b.count - a.count);
      }

      // pick the closest catalogue plant from colour (hue/brightness/red share), density (fill) and shape
      function choosePlantId(c, hN, wN, wCm, floorN) {
        const hue = c.h || 100, v = c.v || 0.4, fill = c.fill || 0.4, red = c.red || 0;
        const lime = hue < 88 && v > 0.5;
        const grassy = fill < 0.3 || wN / Math.max(0.01, hN) < 0.22;
        // floating: near the surface
        if (c.y1 < 0.3 && hN < 0.2) {
          if (red > 0.2) return 'pl_redroot';
          if (c.area < 0.004) return 'pl_duckweed';
          return (c.s || 0.4) > 0.5 ? 'pl_salvinia' : 'pl_frogbit';
        }
        // foreground: low, on the floor
        if (c.y1 >= floorN - 0.08 && hN < 0.22) {
          if (grassy) return hN > 0.12 ? 'pl_dwarf_sag' : 'pl_hairgrass';
          if (fill > 0.55) return lime ? 'pl_riccia' : (v > 0.5 ? 'pl_monte' : 'pl_marsilea');
          return lime ? 'pl_cuba' : 'pl_staurogyne';
        }
        // background: tall
        if (hN >= 0.42) {
          if (red > 0.45) return wN > 0.12 ? 'pl_ludwigia' : 'pl_rotala_wallichii';
          if (red > 0.2) return v > 0.55 ? 'pl_rotala_rotundifolia' : 'pl_rotala';
          if (red > 0.08) return 'pl_ludwigia_repens';
          if (grassy) return hN > 0.75 ? 'pl_crinum' : (v < 0.35 ? 'pl_vallisneria_spiralis' : 'pl_vallisneria');
          if (fill >= 0.5 && wN / hN > 0.55) return wCm > 18 ? 'pl_sword' : 'pl_water_wisteria';
          if (v < 0.32) return 'pl_hydrilla';
          if (lime) return fill < 0.42 ? 'pl_limnophila' : 'pl_pearlweed';
          if (fill < 0.4) return hue > 120 ? 'pl_cabomba' : 'pl_myriophyllum';
          return fill > 0.55 ? 'pl_bacopa' : 'pl_hygrophila';
        }
        // midground
        if (red > 0.4) return 'pl_alternanthera';
        if (red > 0.25) return 'pl_crypto';
        if (grassy) return fill < 0.2 ? 'pl_blyxa' : 'pl_sagittaria';
        if (fill >= 0.45 && v < 0.38) return wCm > 12 ? 'pl_anubias_barteri' : 'pl_anubias';
        if (fill >= 0.45 && v >= 0.38) return lime ? 'pl_pearlweed' : 'pl_crypto_green';
        return v < 0.42 ? 'pl_javafern' : 'pl_bolbitis';
      }

      // small pictures of each species / plant / hardscape, cached so the overlay can draw them every frame
      const OV_ICON = new Map();
      function overlayIcon(kind, id) {
        const key = kind + ':' + id;
        if (OV_ICON.has(key)) return OV_ICON.get(key);
        const c = document.createElement('canvas');
        c.width = 96; c.height = 72;
        const g = c.getContext('2d');
        g.translate(48, 36);
        try {
          if (kind === 'fish') { const sp = SPECIES.find(s => s.id === id); if (sp) drawFishIllustration(g, sp, 96 * 0.86, 72 * 0.86); }
          else if (kind === 'plant') drawPlantIllustration(g, id, 96 * 0.8, 72 * 0.84);
          else drawHardscapeIllustration(g, id, 96 * 0.8, 72 * 0.8);
        } catch (_) {}
        OV_ICON.set(key, c);
        return c;
      }

      function drawProposalOverlay(ctx, tank) {
        const pr = photo.proposal;
        if (!pr || !photo.showProposal) return;
        const z = state.zoom || 1;
        ctx.save();
        ctx.beginPath(); ctx.rect(tank.x, tank.y, tank.w, tank.h); ctx.clip();
        ctx.lineWidth = 1.6 / z;
        ctx.font = `700 ${10 / z}px system-ui, sans-serif`;
        const LH = 14 / z, IW = 17 / z, PAD = 3 / z;
        const placed = [{ x: tank.x, y: tank.y, w: tank.w * 0.62, h: 22 / z }];   // keep the tank-size caption readable
        // label = [icon][text] in a dark pill; nudged down/up so labels never sit on top of each other
        const label = (kind, id, text, x, y, color) => {
          const w = IW + ctx.measureText(text).width + PAD * 3;
          x = Math.max(tank.x, Math.min(tank.x + tank.w - w, x));
          y = Math.max(tank.y, Math.min(tank.y + tank.h - LH, y));
          const hit = (yy) => placed.some(r => x < r.x + r.w && x + w > r.x && yy < r.y + r.h && yy + LH > r.y);
          let yy = y;
          for (let k = 1; k < 12 && hit(yy); k++) yy = y + Math.ceil(k / 2) * (LH + 1 / z) * (k % 2 ? 1 : -1);
          yy = Math.max(tank.y, Math.min(tank.y + tank.h - LH, yy));
          placed.push({ x, y: yy, w, h: LH });
          ctx.setLineDash([]);
          ctx.fillStyle = 'rgba(2, 6, 23, 0.84)';
          ctx.beginPath();
          if (ctx.roundRect) ctx.roundRect(x, yy, w, LH, 4 / z); else ctx.rect(x, yy, w, LH);
          ctx.fill();
          ctx.drawImage(overlayIcon(kind, id), x + PAD * 0.6, yy + 0.8 / z, IW, LH - 1.6 / z);
          ctx.fillStyle = color;
          ctx.fillText(text, x + IW + PAD * 1.6, yy + LH * 0.74);
          return yy;
        };
        const done = new Set();
        ctx.setLineDash([5 / z, 4 / z]);
        pr.items.forEach((it, i) => {
          if (!pr.on[i]) return;
          const key = it.box.join(',');
          if (done.has(key)) return;
          done.add(key);
          const [x0, y0, x1, y1] = it.box;
          const X = tank.x + x0 * tank.w, Y = tank.y + y0 * tank.h, W = (x1 - x0) * tank.w, H = (y1 - y0) * tank.h;
          ctx.strokeStyle = PA_CLR[it.g] || '#fff';
          ctx.setLineDash([5 / z, 4 / z]);
          ctx.strokeRect(X, Y, W, H);
        });
        done.clear();
        pr.items.forEach((it, i) => {
          if (!pr.on[i]) return;
          const key = it.box.join(',');
          if (done.has(key)) return;
          done.add(key);
          const [x0, y0] = it.box;
          const def = it.kind === 'plant' ? PLANTS.find(p => p.id === it.id) : HARDSCAPES.find(p => p.id === it.id);
          const n = pr.items.filter((o, j) => pr.on[j] && o.box.join(',') === key).length;
          const text = `${loc(def?.name).split(' (')[0].split('（')[0]}${n > 1 ? ' ×' + n : ''}`;
          label(it.kind, it.id, text, tank.x + x0 * tank.w, tank.y + y0 * tank.h - LH - 1 / z, PA_CLR[it.g] || '#fff');
        });
        (pr.fish || []).forEach((f, gi) => {
          if (!pr.fishOn || !pr.fishOn[gi]) return;
          ctx.setLineDash([]);
          ctx.strokeStyle = '#38bdf8';
          f.pts.forEach(([fx, fy]) => { ctx.beginPath(); ctx.arc(tank.x + fx * tank.w, tank.y + fy * tank.h, 5 / z, 0, Math.PI * 2); ctx.stroke(); });
          const [lx, ly] = f.pts[0];
          const sp = SPECIES.find(x => x.id === f.id);
          const text = `${loc(sp?.name).split(' (')[0].split('（')[0]} ×${f.count}`;
          label('fish', f.id, text, tank.x + lx * tank.w + 7 / z, tank.y + ly * tank.h - LH / 2, '#7dd3fc');
        });
        if (pr.floor < 0.995) {
          ctx.strokeStyle = PA_CLR.floor;
          ctx.setLineDash([2 / z, 3 / z]);
          const fy = tank.y + pr.floor * tank.h;
          ctx.beginPath(); ctx.moveTo(tank.x, fy); ctx.lineTo(tank.x + tank.w, fy); ctx.stroke();
        }
        ctx.restore();
      }

      function renderProposalHTML() {
        const pr = photo.proposal;
        if (!pr) return '';
        if (!pr.items.length && !(pr.fish && pr.fish.length)) {
          return `<div class="pa-box"><b>🤖 ${L('자동 배치 분석', 'Auto layout', '自動レイアウト')}</b>
            <div class="pa-empty">${L('사진에서 수초·유목·돌을 찾지 못했어요. 📐 자동 맞춤이나 확대·위치를 조절해 사진 속 수조를 화면 수조에 맞춘 뒤 다시 시도해 보세요.', 'No plants, wood or stones found. Align the photo with 📐 Auto-fit or the sliders and try again.', '水草・流木・石が見つかりませんでした。📐 自動フィットやスライダーで写真の水槽を合わせてから再試行してください。')}</div>
            <div class="pa-actions"><button type="button" class="btn btn-sm" data-photo-act="pa-cancel">${L('닫기', 'Close', '閉じる')}</button></div></div>`;
        }
        // group identical items for a compact list
        const groups = [];
        pr.items.forEach((it, i) => {
          let gObj = groups.find(gg => gg.id === it.id && gg.size === it.size);
          if (!gObj) { gObj = { id: it.id, kind: it.kind, size: it.size, g: it.g, idx: [] }; groups.push(gObj); }
          gObj.idx.push(i);
        });
        const nOn = pr.on.filter(Boolean).length + (pr.fishOn || []).filter(Boolean).length;
        const fishChips = (pr.fish || []).map((f, i) => {
          const sp = SPECIES.find(x => x.id === f.id);
          return `<span class="pa-fish"><label class="pa-chip ${pr.fishOn[i] ? 'on' : ''}" style="--pa:#38bdf8"><input type="checkbox" data-pa-fish="${i}" ${pr.fishOn[i] ? 'checked' : ''}><canvas class="pa-thumb" width="102" height="81" data-thumb-kind="fish" data-thumb-id="${f.id}"></canvas>${loc(sp?.name).split(' (')[0].split('（')[0]} <small>×${f.count}</small></label><button type="button" class="pa-cnt" data-photo-act="fish-dec:${i}" aria-label="-1">−</button><button type="button" class="pa-cnt" data-photo-act="fish-inc:${i}" aria-label="+1">+</button></span>`;
        }).join('');
        const sub = pr.subGuess ? SUBSTRATES.find(s => s.id === pr.subGuess) : null;
        return `<div class="pa-box">
          <div class="pa-head"><b>🤖 ${L('자동 배치 제안', 'Suggested layout', '自動レイアウト提案')}</b><span>${L(`${nOn}개 선택`, `${nOn} selected`, `${nOn}個選択`)}</span></div>
          <div class="pa-list">
            ${groups.map(gg => {
              const def = gg.kind === 'plant' ? PLANTS.find(p => p.id === gg.id) : HARDSCAPES.find(p => p.id === gg.id);
              const on = gg.idx.some(i => pr.on[i]);
              return `<label class="pa-chip ${on ? 'on' : ''}" style="--pa:${PA_CLR[gg.g]}"><input type="checkbox" data-pa-group="${gg.idx.join(',')}" ${on ? 'checked' : ''}><canvas class="pa-thumb" width="102" height="81" data-thumb-kind="${gg.kind}" data-thumb-id="${gg.id}"></canvas>${loc(def?.name).split(' (')[0].split('（')[0]} <small>${gg.size}${gg.idx.length > 1 ? ' ×' + gg.idx.length : ''}</small></label>`;
            }).join('')}
            ${fishChips}
            ${sub ? `<label class="pa-chip ${pr.useSub ? 'on' : ''}" style="--pa:${PA_CLR.floor}"><input type="checkbox" data-pa-sub="1" ${pr.useSub ? 'checked' : ''}><canvas class="pa-thumb sub" width="120" height="70" data-swatch-id="${sub.id}"></canvas>${loc(sub.name).split(' (')[0]}</label>` : ''}
          </div>
          <div class="pa-note">${L('※ 사진 색·모양으로 추정한 결과예요. 수초·물고기 종류는 비슷한 것으로 대신하고, 물고기 수는 겹치거나 가려지면 달라질 수 있어요. 적용 후 드래그·크기·회전으로 다듬으세요.', '※ Estimated from colour and shape. Plant and fish species are approximations; fish counts can be off when fish overlap or hide. Fine-tune after applying.', '※ 色と形から推定した結果です。水草・魚の種類は近いもので代用し、魚の数は重なりや隠れで変わることがあります。適用後に調整してください。')}</div>
          <div class="pa-actions">
            <button type="button" class="btn btn-teal btn-sm" data-photo-act="pa-replace" ${nOn ? '' : 'disabled'}>${L('기존 배치 바꾸기', 'Replace layout', '置き換える')}</button>
            <button type="button" class="btn btn-sm" data-photo-act="pa-add" ${nOn ? '' : 'disabled'}>${L('기존에 추가', 'Add to layout', '追加する')}</button>
            <button type="button" class="btn btn-sm" data-photo-act="pa-cancel">${L('취소', 'Cancel', 'キャンセル')}</button>
          </div>
        </div>`;
      }

      function runPhotoAnalysis() {
        const pr = analyzePhotoLayout();
        if (!pr) return;
        pr.on = pr.items.map(() => true);
        try { pr.fish = detectFishInPhoto(pr.floor, pr.items.filter(it => it.kind === 'hardscape').map(it => it.box)); } catch (_) { pr.fish = []; }
        pr.fishOn = pr.fish.map(() => true);
        pr.useSub = !!pr.subGuess && pr.subGuess !== state.substrateId;
        photo.proposal = pr;
        photo.showProposal = true;
        renderPhotoBar();
        renderProposalSheet();
        if (pr.items.length || pr.fish.length) {
          const cnt = (g) => pr.items.filter(i => (g === 'plant' ? i.kind === 'plant' : i.g === g)).length;
          const fishN = pr.fish.reduce((a, f) => a + f.count, 0);
          showToast(L(`🤖 수초 ${cnt('plant')} · 유목 ${cnt('wood')} · 돌 ${cnt('stone')} · 물고기 약 ${fishN}마리\n아래에서 확인 후 적용하세요`,
                      `🤖 ${cnt('plant')} plants · ${cnt('wood')} wood · ${cnt('stone')} stones · ~${fishN} fish\nReview below, then apply`,
                      `🤖 水草${cnt('plant')}・流木${cnt('wood')}・石${cnt('stone')}・魚 約${fishN}匹\n下で確認して適用してください`), 'ok');
        }
      }

      function applyPhotoProposal(replace) {
        const pr = photo.proposal;
        if (!pr) return;
        const picked = pr.items.filter((_, i) => pr.on[i]);
        if (replace) {
          state.hardscapeItems = [];
          state.plantItems = [];
          state.plantCounts = {};
        }
        picked.forEach(it => {
          if (it.kind === 'plant') {
            state.plantItems.push({ uid: nextUid('pl'), id: it.id, size: it.size, nx: it.nx, ny: it.ny });
            state.plantCounts[it.id] = (state.plantCounts[it.id] || 0) + 1;
          } else {
            state.hardscapeItems.push({ uid: nextUid('hs'), id: it.id, size: it.size, nx: it.nx, ny: it.ny });
          }
        });
        if (pr.useSub && pr.subGuess) state.substrateId = pr.subGuess;
        const fishPicked = (pr.fish || []).filter((_, i) => pr.fishOn && pr.fishOn[i]);
        if (fishPicked.length) {
          if (replace) state.stockCounts = {};
          fishPicked.forEach(f => { state.stockCounts[f.id] = (state.stockCounts[f.id] || 0) + f.count; });
        }
        state.selectedUid = null;
        photo.proposal = null;
        photo.showProposal = false;
        photo.opacity = Math.min(photo.opacity, 0.35);   // keep the photo faintly visible for comparison
        recalcAndRenderAll(true);
        renderSelectionBar();
        renderPhotoBar();
        renderProposalSheet();
        const fishN = fishPicked.reduce((a, f) => a + f.count, 0);
        showToast(L(`✅ ${picked.length}개 배치${fishN ? ` · 물고기 ${fishN}마리 입수` : ''} · ↶ 로 되돌릴 수 있어요`, `✅ Placed ${picked.length} items${fishN ? ` · added ${fishN} fish` : ''} · ↶ to undo`, `✅ ${picked.length}個配置${fishN ? `・魚${fishN}匹を追加` : ''} · ↶ で元に戻せます`), 'ok');
      }

      // white balance (grey-world) + brightness stretch, in place, so warm/dim photos classify like neutral ones
      function normalizePhotoColors(d) {
        let r = 0, g = 0, b = 0, n = 0;
        const lum = [];
        for (let p = 0; p < d.length; p += 4) {
          if (d[p + 3] < 128) continue;
          const mx = Math.max(d[p], d[p + 1], d[p + 2]);
          lum.push(mx);
          if (mx < 20 || mx > 250) continue;
          r += d[p]; g += d[p + 1]; b += d[p + 2]; n++;
        }
        if (!n) return;
        const avg = (r + g + b) / (3 * n);
        // only undo warm / yellow lighting casts; blue-green water is the subject, not a cast
        const warm = (r + g) / 2 > b * 1.3;
        const gr = warm ? Math.min(1.4, Math.max(0.75, avg / (r / n))) : 1, gg = warm ? Math.min(1.4, Math.max(0.75, avg / (g / n))) : 1, gb = warm ? Math.min(1.4, Math.max(0.75, avg / (b / n))) : 1;
        lum.sort((a, c) => a - c);
        const p92 = lum[Math.floor(lum.length * 0.92)] || 255;
        const gain = Math.min(3.5, Math.max(1, 225 / Math.max(1, p92)));
        for (let p = 0; p < d.length; p += 4) {
          d[p] = Math.min(255, d[p] * gr * gain);
          d[p + 1] = Math.min(255, d[p + 1] * gg * gain);
          d[p + 2] = Math.min(255, d[p + 2] * gb * gain);
        }
      }

      // the most common colour in the open upper-middle water area = this photo's "water/background"
      function learnBackground(d, GW, GH) {
        const bins = new Map();
        for (let y = Math.round(GH * 0.12); y < Math.round(GH * 0.55); y++) for (let x = 0; x < GW; x++) {
          const p = (y * GW + x) * 4;
          if (d[p + 3] < 128) continue;
          const key = (d[p] >> 5) * 64 + (d[p + 1] >> 5) * 8 + (d[p + 2] >> 5);
          const e = bins.get(key) || { n: 0, r: 0, g: 0, b: 0 };
          e.n++; e.r += d[p]; e.g += d[p + 1]; e.b += d[p + 2];
          bins.set(key, e);
        }
        let best = null, total = 0;
        bins.forEach(e => { total += e.n; if (!best || e.n > best.n) best = e; });
        if (!best || best.n < total * 0.12) return null;
        const col = [best.r / best.n, best.g / best.n, best.b / best.n];
        const k = classifyPx(col[0], col[1], col[2]);
        if (k === 'plant' || k === 'red') return null;      // a densely planted top band is not background
        return col;
      }

      // best guess of the tank rectangle in the photo (image pixels): colour first, then brightness
      function suggestTankRect(img) {
        const S = 160;
        const k = S / Math.max(img.width, img.height);
        const cw = Math.max(8, Math.round(img.width * k)), ch = Math.max(8, Math.round(img.height * k));
        const c = document.createElement('canvas'); c.width = cw; c.height = ch;
        const cx = c.getContext('2d', { willReadFrequently: true });
        cx.drawImage(img, 0, 0, cw, ch);
        const d = cx.getImageData(0, 0, cw, ch).data;
        const run = (arr, thr) => {
          let best = null, s0 = -1;
          for (let i = 0; i <= arr.length; i++) {
            const on = i < arr.length && arr[i] >= thr;
            if (on && s0 < 0) s0 = i;
            if (!on && s0 >= 0) { if (!best || i - s0 > best[1] - best[0]) best = [s0, i]; s0 = -1; }
          }
          return best;
        };
        const tryMask = (fn, thrR, thrC) => {
          const row = new Float32Array(ch);
          for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) { const p = (y * cw + x) * 4; if (fn(d[p], d[p + 1], d[p + 2])) row[y] += 1 / cw; }
          const rr = run(row, thrR);
          if (!rr || rr[1] - rr[0] < ch * 0.18) return null;
          const col = new Float32Array(cw);
          for (let y = rr[0]; y < rr[1]; y++) for (let x = 0; x < cw; x++) { const p = (y * cw + x) * 4; if (fn(d[p], d[p + 1], d[p + 2])) col[x] += 1 / (rr[1] - rr[0]); }
          const cr = run(col, thrC);
          if (!cr || cr[1] - cr[0] < cw * 0.3) return null;
          return { x: cr[0] / k, y: rr[0] / k, w: (cr[1] - cr[0]) / k, h: Math.min(ch - rr[0], (rr[1] - rr[0]) * 1.1) / k };
        };
        const colour = tryMask((r, g, b) => { const cl = classifyPx(r, g, b); return cl === 'water' || cl === 'plant' || cl === 'red'; }, 0.22, 0.22);
        if (colour) return { ...colour, src: 'colour' };
        const bright = tryMask((r, g, b) => Math.max(r, g, b) > 40, 0.5, 0.45);
        if (bright) return { ...bright, src: 'bright' };
        return { x: img.width * 0.05, y: img.height * 0.1, w: img.width * 0.9, h: img.height * 0.8, src: 'fallback' };
      }

      // ---------- tank-area picker (drag a box over the tank in the photo) ----------
      const crop = { rect: null, drag: null, scale: 1 };
      function openCropModal() {
        if (!photo.img) return;
        crop.rect = photo.crop ? { ...photo.crop } : suggestTankRect(photo.img);
        crop.touched = false;
        document.getElementById('cropModal').classList.add('open');
        document.getElementById('cropTitle').textContent = L('📐 사진에서 수조 영역 지정', '📐 Mark the tank in the photo', '📐 写真の水槽範囲を指定');
        document.getElementById('cropHint').textContent = L('노란 상자를 끌어 사진 속 수조의 물 부분(유리 안쪽, 바닥재 포함)에 맞추세요. 모서리를 끌면 크기가 바뀝니다.', 'Drag the yellow box over the water area of the tank (inside the glass, including the substrate). Drag corners to resize.', '黄色い枠をドラッグして、写真の水槽の水の部分（ガラスの内側・底床を含む）に合わせてください。角をドラッグでサイズ変更。');
        document.getElementById('btnCropAuto').textContent = L('🔍 자동 찾기', '🔍 Auto-detect', '🔍 自動検出');
        document.getElementById('btnCropFull').textContent = L('⬜ 전체', '⬜ Whole photo', '⬜ 全体');
        document.getElementById('btnCropOk').textContent = L('✅ 이 영역으로 맞추기', '✅ Use this area', '✅ この範囲で合わせる');
        document.getElementById('btnCropCancel').textContent = L('취소', 'Cancel', 'キャンセル');
        requestAnimationFrame(drawCropCanvas);
      }
      function closeCropModal() { document.getElementById('cropModal').classList.remove('open'); }
      function drawCropCanvas() {
        const cv = document.getElementById('cropCanvas');
        const img = photo.img;
        if (!cv || !img) return;
        const maxW = Math.min(cv.parentElement.clientWidth || 340, 640);
        const sc = Math.min(maxW / img.width, (window.innerHeight * 0.55) / img.height);
        crop.scale = sc;
        const dpr = window.devicePixelRatio || 1;
        cv.style.width = `${img.width * sc}px`; cv.style.height = `${img.height * sc}px`;
        cv.width = Math.round(img.width * sc * dpr); cv.height = Math.round(img.height * sc * dpr);
        const ctx = cv.getContext('2d');
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.drawImage(img, 0, 0, img.width * sc, img.height * sc);
        const r = crop.rect;
        const X = r.x * sc, Y = r.y * sc, W = r.w * sc, H = r.h * sc;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
        ctx.fillRect(0, 0, img.width * sc, Y);
        ctx.fillRect(0, Y + H, img.width * sc, img.height * sc - Y - H);
        ctx.fillRect(0, Y, X, H);
        ctx.fillRect(X + W, Y, img.width * sc - X - W, H);
        ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2; ctx.setLineDash([6, 4]);
        ctx.strokeRect(X, Y, W, H); ctx.setLineDash([]);
        ctx.fillStyle = '#fbbf24';
        [[X, Y], [X + W, Y], [X, Y + H], [X + W, Y + H]].forEach(([hx, hy]) => { ctx.beginPath(); ctx.arc(hx, hy, 7, 0, Math.PI * 2); ctx.fill(); });
      }
      function cropPointer(e) {
        const cv = document.getElementById('cropCanvas');
        const b = cv.getBoundingClientRect();
        const pt = e.touches ? e.touches[0] : e;
        return { x: (pt.clientX - b.left) / crop.scale, y: (pt.clientY - b.top) / crop.scale };
      }
      function bindCropEvents() {
        const cv = document.getElementById('cropCanvas');
        const start = (e) => {
          const p = cropPointer(e), r = crop.rect, tol = 22 / crop.scale;
          const corners = { nw: [r.x, r.y], ne: [r.x + r.w, r.y], sw: [r.x, r.y + r.h], se: [r.x + r.w, r.y + r.h] };
          let mode = null;
          Object.entries(corners).forEach(([k, [cx, cy]]) => { if (!mode && Math.hypot(p.x - cx, p.y - cy) < tol) mode = k; });
          if (!mode && p.x > r.x && p.x < r.x + r.w && p.y > r.y && p.y < r.y + r.h) mode = 'move';
          if (!mode) return;
          crop.drag = { mode, p0: p, r0: { ...r } };
          if (e.cancelable) e.preventDefault();
        };
        const move = (e) => {
          if (!crop.drag) return;
          if (e.cancelable) e.preventDefault();
          const p = cropPointer(e), { mode, p0, r0 } = crop.drag, img = photo.img;
          const dx = p.x - p0.x, dy = p.y - p0.y, MIN = Math.min(img.width, img.height) * 0.08;
          let { x, y, w, h } = r0;
          if (mode === 'move') { x = Math.max(0, Math.min(img.width - w, x + dx)); y = Math.max(0, Math.min(img.height - h, y + dy)); }
          else {
            if (mode.includes('w')) { const nx = Math.max(0, Math.min(x + w - MIN, x + dx)); w += x - nx; x = nx; }
            if (mode.includes('e')) w = Math.max(MIN, Math.min(img.width - x, w + dx));
            if (mode.includes('n')) { const ny = Math.max(0, Math.min(y + h - MIN, y + dy)); h += y - ny; y = ny; }
            if (mode.includes('s')) h = Math.max(MIN, Math.min(img.height - y, h + dy));
          }
          crop.rect = { x, y, w, h };
          crop.touched = true;
          drawCropCanvas();
        };
        const end = () => { crop.drag = null; };
        cv.addEventListener('mousedown', start); window.addEventListener('mousemove', move); window.addEventListener('mouseup', end);
        cv.addEventListener('touchstart', start, { passive: false }); cv.addEventListener('touchmove', move, { passive: false }); cv.addEventListener('touchend', end);
        document.getElementById('btnCropAuto').addEventListener('click', () => { crop.rect = suggestTankRect(photo.img); crop.touched = false; drawCropCanvas(); });
        document.getElementById('btnCropFull').addEventListener('click', () => { crop.rect = { x: 0, y: 0, w: photo.img.width, h: photo.img.height, src: 'full' }; crop.touched = false; drawCropCanvas(); });
        document.getElementById('btnCropCancel').addEventListener('click', closeCropModal);
        document.getElementById('btnCropOk').addEventListener('click', () => {
          photo.crop = { ...crop.rect };
          photo.zoom = 1; photo.ox = 0; photo.oy = 0;
          photo.proposal = null;
          closeCropModal();
          const sg = inferTankFromCrop();
          photo.sizeSuggest = sg;
          let msg = L('📐 수조 영역을 맞췄어요 · 이제 🤖 사진 분석을 눌러 보세요', '📐 Tank area set · now try 🤖 Analyse photo', '📐 水槽範囲を合わせました · 🤖 写真を分析 を押してください');
          const img = photo.img, cr = crop.rect;
          const coverage = (cr.w * cr.h) / (img.width * img.height);
          // only trust the ratio when the box was adjusted by hand or clearly detected (not the whole frame)
          const trusted = crop.touched || (cr.src === 'colour' && coverage < 0.85);
          if (sg) sg.trusted = trusted;
          if (sg && !trusted) msg = L('📐 수조 영역을 정했어요 · 노란 상자를 수조에 맞추면 어항 크기도 자동으로 맞춰요', '📐 Area set · fit the yellow box to the tank and the tank size is matched too', '📐 範囲を設定しました · 枠を水槽に合わせるとサイズも自動で合わせます');
          if (sg && trusted && sg.ranked[0].err < 0.4) {
            const best = TANK_PRESETS.find(t => t.id === sg.ranked[0].id);
            if (state.tankPresetId !== best.id) applyTankSize(best.id, true);
            msg = L(`📏 사진 비율로 보아 ${loc(best.name)} 로 맞췄어요\n다르면 아래에서 바꾸세요 · 다음: 🤖 사진 분석`, `📏 Looks like ${loc(best.name)} from the photo ratio\nChange it below if needed · next: 🤖 Analyse`, `📏 写真の比率から ${loc(best.name)} に合わせました\n違う場合は下で変更 · 次は 🤖 写真を分析`);
          }
          renderPhotoBar(); renderProposalSheet();
          showToast(msg, 'ok');
        });
      }

      // The marked area is the water area (inside the glass, substrate included). Its width:height ratio
      // (water usually sits ~10% below the rim) points to the closest standard tank.
      function inferTankFromCrop() {
        const c = photo.crop;
        if (!c || !c.h) return null;
        const ratio = (c.w / c.h) * 0.9;
        const ranked = TANK_PRESETS.filter(t => t.id !== 'custom')
          .map(t => ({ id: t.id, w: t.w, d: t.d, h: t.h, r: t.w / t.h, err: Math.abs(Math.log((t.w / t.h) / ratio)) }))
          .sort((a, b) => a.err - b.err);
        return { ratio, ranked };
      }
      function applyTankSize(id, quiet) {
        state.tankPresetId = id;
        recalcAndRenderAll(true);
        renderPhotoBar();
        if (!quiet) { const tp = TANK_PRESETS.find(t => t.id === id); showToast(L(`📏 ${loc(tp.name)} 로 바꿨어요`, `📏 Tank set to ${loc(tp.name)}`, `📏 ${loc(tp.name)} に変更しました`), 'ok'); }
      }
      function renderSizeSuggestHTML() {
        const sg = photo.sizeSuggest;
        if (!sg) return '';
        const top = sg.ranked.slice(0, 3);
        const curW = getTankDims().w;
        return `<div class="sz-box">
          <div class="sz-head">📏 ${L(`사진 비율 가로:세로 ≈ ${sg.ratio.toFixed(1)} : 1`, `Photo ratio W:H ≈ ${sg.ratio.toFixed(1)} : 1`, `写真の比率 横:縦 ≈ ${sg.ratio.toFixed(1)} : 1`)}${sg.trusted ? '' : ` <small>${L('(수조 영역을 맞추면 정확해져요)', '(fit the tank area for accuracy)', '（範囲を合わせると正確になります）')}</small>`}</div>
          <div class="sz-chips">${top.map(t => `<button type="button" class="sz-chip ${state.tankPresetId === t.id ? 'on' : ''}" data-photo-act="size:${t.id}">${t.w}×${t.d}×${t.h}${t === sg.ranked[0] ? ' ★' : ''}</button>`).join('')}</div>
          <div class="sz-custom">
            <span>${L('실제 가로', 'Actual width', '実際の横幅')}</span>
            <input type="number" id="inpPhotoTankW" min="20" max="200" step="1" value="${curW}" inputmode="numeric">
            <span>cm</span>
            <button type="button" class="btn btn-sm" data-photo-act="size-custom">${L('높이 자동 적용', 'Apply (height auto)', '高さ自動で適用')}</button>
          </div>
          <div class="sz-note">${L('※ 사진만으로는 실제 크기를 알 수 없어 비율이 가장 가까운 규격을 골랐어요. 정확한 가로 길이를 알면 입력하세요.', '※ A photo shows proportions, not real size; the closest standard tank was picked. Enter the real width if you know it.', '※ 写真だけでは実寸は分からないため、比率が最も近い規格を選びました。実際の横幅が分かれば入力してください。')}</div>
        </div>`;
      }

      // proposal lives in a bottom sheet so it is never cut off under the pinned tank
      function renderProposalSheet() {
        const sh = document.getElementById('paSheet');
        if (!sh) return;
        if (!photo.proposal) { sh.hidden = true; sh.innerHTML = ''; return; }
        sh.hidden = false;
        sh.innerHTML = renderProposalHTML();
        drawAllThumbnails();
        drawSubstrateSwatches();
      }

      function renderSelectionBar() {
        const bar = document.getElementById('selBar');
        if (!bar) return;
        const it = state.selectedUid ? findPlacedItem(state.selectedUid) : null;
        if (it) state.selectedFishId = null;
        if (state.selectedFishId && !(state.stockCounts[state.selectedFishId] > 0)) state.selectedFishId = null;
        const fsp = !it && state.selectedFishId ? SPECIES.find(x => x.id === state.selectedFishId) : null;
        bar.parentElement?.classList.toggle('has-sel', !!(it || fsp));
        if (fsp) {
          const n = state.stockCounts[fsp.id] || 0;
          const unit = L('마리', '', '匹');
          if (state.selectedFishKey && !state.selectedFishKey.startsWith(fsp.id + '_') || state.selectedFishKey && Number(state.selectedFishKey.slice(fsp.id.length + 1)) >= n) state.selectedFishKey = null;
          const sc = sexCounts(fsp.id);
          const me = state.selectedFishKey;
          const meAge = me ? state.fishAge?.[me] : null;
          const meTxt = me ? ` · ${L('이 개체', 'this one', 'この個体')} ${sexOf(me) === 'm' ? '♂' : '♀'}${meAge != null ? (meAge < 0 ? L(' 갓 태어난 새끼', ' newborn', ' 生まれたて') : ` ${Math.floor(meAge)}${L('일째', 'd', '日目')}`) : ''}${me in (state.fishBorn || {}) ? ' 🐣' : ''}${(() => { const pr = state.fishPreg?.[me]; if (pr == null) return ''; const r = breedRule(fsp); const left = Math.max(1, gestDays(r) - pr); return r.mode === 'live' ? L(` · 임신 중, 약 ${left}일 후 출산`, ` · pregnant, due in ~${left} d`, ` · 妊娠中、約${left}日後に出産`) : L(` · 포란 중, 약 ${left}일 후 부화`, ` · carrying eggs, hatch in ~${left} d`, ` · 抱卵中、約${left}日後に孵化`); })()}` : '';
          bar.hidden = false;
          bar.innerHTML = `
            <span class="sel-name" title="${loc(fsp.name)}"><canvas class="sel-thumb" width="80" height="60" data-thumb-kind="fish" data-thumb-id="${fsp.id}" ${me ? `data-thumb-key="${me}"` : ''}></canvas><span class="sel-txt"><span class="sel-l1">${me ? (sexOf(me) === 'm' ? '<b class="sx-m">♂</b> ' : '<b class="sx-f">♀</b> ') : ''}${loc(fsp.name)}</span><small class="sel-l2">×${n}${unit} <span class="sx-m">♂${sc.m}</span> <span class="sx-f">♀${sc.f}</span>${sc.fry ? ` · ${L('새끼', 'young', '稚魚')} ${sc.fry}` : ''}${(() => { const ev = (t) => (state.events || []).filter(e => e.type === t && e.id === fsp.id).reduce((a, e) => a + (e.n || 1), 0); const bn = ev('birth'), dd = ev('death'); return (bn ? ` · 🐣${L('태어남', 'born', '誕生')} ${bn}` : '') + (dd ? ` · 🪦${L('죽음', 'died', '死亡')} ${dd}` : ''); })()} · ${(() => { let sum = 0; for (let i = 0; i < n; i++) sum += fishSizeFrac(fsp, fishAgeOf(`${fsp.id}_${i}`)); const cm = Math.round(fsp.sizeCm * sum / Math.max(1, n) * 10) / 10; return cm < fsp.sizeCm - 0.2 ? `${cm}/${fsp.sizeCm}cm` : `${fsp.sizeCm}cm`; })()}${meTxt}</small></span></span>
            <button type="button" class="sel-btn" data-sel-fish="-1" title="${me ? L('이 개체 빼기', 'Remove this one', 'この個体を減らす') : L('1마리 빼기', 'Remove one', '1匹減らす')}">−1</button>
            <button type="button" class="sel-btn sx-m" data-sel-sex="m" title="${L('수컷 1마리 더하기', 'Add a male', 'オスを1匹増やす')}">+♂</button>
            <button type="button" class="sel-btn sx-f" data-sel-sex="f" title="${L('암컷 1마리 더하기', 'Add a female', 'メスを1匹増やす')}">+♀</button>
            <button type="button" class="sel-btn" data-sel-act="info" title="${L('상세', 'Details', '詳細')}">ⓘ</button>
            <button type="button" class="sel-btn danger" data-sel-act="delete" title="${L('이 종 모두 빼기', 'Remove all of this species', 'この種をすべて外す')}">🗑</button>
            <button type="button" class="sel-btn" data-sel-act="close" title="${L('선택 해제', 'Deselect', '選択解除')}">✕</button>`;
        } else if (!it) {
          state.selectedUid = null;
          bar.hidden = true;
          bar.innerHTML = '';
        } else {
          const kind = placedKind(it);
          const def = kind === 'hardscape' ? HARDSCAPES.find(h => h.id === it.id) : PLANTS.find(p => p.id === it.id);
          const size = it.size || 'M';
          bar.hidden = false;
          bar.innerHTML = `
            <span class="sel-name" title="${loc(def?.name)}"><canvas class="sel-thumb" width="80" height="60" data-thumb-kind="${kind === 'hardscape' ? 'hardscape' : 'plant'}" data-thumb-id="${it.id}"></canvas><span class="sel-txt"><span class="sel-l1">${loc(def?.name)}</span><small class="sel-l2">${size} ${getItemCm(it.id, size).w}×${getItemCm(it.id, size).h}cm${it.rot ? ` · ${it.rot}°` : ''}${kind !== 'hardscape' && (it.gr || 1) > 1.02 ? ` · 🌱${Math.round((it.gr || 1) * 100)}%` : ''}</small></span></span>
            ${SIZE_VARIANTS.map(v => {
              const f = checkItemFit(kind, it.id, v.id);
              return `<button type="button" class="sel-btn ${size === v.id ? 'active' : ''} ${f.level === 'bad' ? 'bad' : ''}" data-sel-size="${v.id}" title="${f.cm.w}×${f.cm.h}cm">${v.id}</button>`;
            }).join('')}
            <button type="button" class="sel-btn" data-sel-act="rotl" title="${L('왼쪽으로 15° 회전', 'Rotate 15° left', '左に15°回転')}">⟲</button>
            <button type="button" class="sel-btn" data-sel-act="rotr" title="${L('오른쪽으로 15° 회전', 'Rotate 15° right', '右に15°回転')}">⟳</button>
            <button type="button" class="sel-btn ${it.flip ? 'active' : ''}" data-sel-act="flip" title="${L('좌우 반전', 'Mirror', '左右反転')}">⇋</button>
            ${kind !== 'hardscape' && (it.gr || 1) > 1.05 ? `<button type="button" class="sel-btn" data-sel-act="trim" title="${L('트리밍 (심었을 때 크기로)', 'Trim back to planting size', 'トリミング（植えたときの大きさへ）')}">✂️</button>` : ''}
            <button type="button" class="sel-btn" data-sel-act="info" title="${L('상세', 'Details', '詳細')}">ⓘ</button>
            <button type="button" class="sel-btn danger" data-sel-act="delete" title="${L('삭제', 'Remove', '削除')}">🗑</button>
            <button type="button" class="sel-btn" data-sel-act="close" title="${L('선택 해제', 'Deselect', '選択解除')}">✕</button>`;
        }
        if (!bar.hidden) drawAllThumbnails(bar);
        if (state.view === 'shop' && state.mainTab === 'layout') renderCatalogList();
      }

      function handleSelectionBarClick(e) {
        const it = findPlacedItem(state.selectedUid);
        if (!it && state.selectedFishId) {
          const id = state.selectedFishId;
          const sp = SPECIES.find(x => x.id === id);
          const fd = e.target.closest('[data-sel-fish]');
          const act = e.target.closest('[data-sel-act]')?.dataset.selAct;
          const before = state.stockCounts[id] || 0;
          const sx = e.target.closest('[data-sel-sex]')?.dataset.selSex;
          if (fd || sx) {
            const delta = sx ? 1 : Number(fd.dataset.selFish);
            if (sx) state.selectedFishKey = addIndividual(id, sx, 0);
            else if (delta < 0 && state.selectedFishKey && state.selectedFishKey.startsWith(id + '_')) { removeIndividual(state.selectedFishKey); state.selectedFishKey = null; }
            else state.stockCounts[id] = Math.max(0, before + delta);
            if (!state.stockCounts[id]) state.selectedFishId = null;
            recalcAndRenderAll(true);
            if (state.stockCounts[id] !== before) notifyFishChange(id, delta);
          } else if (act === 'info') {
            openDetailModal('fish', id);
          } else if (act === 'delete') {
            state.stockCounts[id] = 0; state.selectedFishId = null;
            recalcAndRenderAll(true);
            showToast(L(`🗑 ${loc(sp?.name)} ${before}마리 모두 뺐어요`, `🗑 Removed all ${before} ${loc(sp?.name)}`, `🗑 ${loc(sp?.name)} ${before}匹をすべて外しました`), '', {
              label: L('되돌리기', 'Undo', '元に戻す'),
              fn: () => { state.stockCounts[id] = before; state.selectedFishId = id; recalcAndRenderAll(true); showToast(L('↩ 되돌렸습니다', '↩ Restored', '↩ 元に戻しました'), 'ok'); }
            });
          } else if (act === 'close') {
            state.selectedFishId = null;
            renderSelectionBar(); renderHomeStock(true);
          }
          return;
        }
        if (!it) return;
        const kind = placedKind(it);
        const sizeBtn = e.target.closest('[data-sel-size]');
        if (sizeBtn) {
          it.size = sizeBtn.dataset.selSize;
          const fit = checkItemFit(kind, it.id, it.size);
          recalcAndRenderAll(true);
          const bad = fit.reasons.find(r => r.level === 'bad');
          showToast(bad ? `⛔ ${bad.text}` : L(`📏 크기 ${it.size} · ${fit.cm.w}×${fit.cm.h}cm`, `📏 Size ${it.size} · ${fit.cm.w}×${fit.cm.h}cm`, `📏 サイズ ${it.size} · ${fit.cm.w}×${fit.cm.h}cm`));
          return;
        }
        const act = e.target.closest('[data-sel-act]')?.dataset.selAct;
        if (act === 'rotl' || act === 'rotr') {
          let d = (it.rot || 0) + (act === 'rotl' ? -15 : 15);
          d = Math.round(d / 15) * 15;
          it.rot = normDeg(d);
          renderSelectionBar();
          showToast(L(`↻ 회전 ${it.rot}°`, `↻ Rotation ${it.rot}°`, `↻ 回転 ${it.rot}°`));
          return;
        }
        if (act === 'flip') {
          it.flip = !it.flip;
          renderSelectionBar();
          return;
        }
        if (act === 'trim') {
          const g = it.gr || 1;
          it.gr = 1;
          recalcAndRenderAll(false);
          showToast(L('✂️ 심었을 때 크기로 다듬었어요', '✂️ Trimmed back to planting size', '✂️ 植えたときの大きさに整えました'), 'ok', { label: L('되돌리기', 'Undo', '元に戻す'), fn: () => { it.gr = g; recalcAndRenderAll(false); } });
          return;
        }
        if (act === 'info') {
          openDetailModal(kind, it.id);
        } else if (act === 'delete') {
          const list = kind === 'hardscape' ? state.hardscapeItems : state.plantItems;
          const pos = list.indexOf(it);
          const def = kind === 'hardscape' ? HARDSCAPES.find(h => h.id === it.id) : PLANTS.find(p => p.id === it.id);
          if (kind === 'hardscape') {
            state.hardscapeItems = state.hardscapeItems.filter(x => x !== it);
          } else {
            state.plantItems = state.plantItems.filter(x => x !== it);
            state.plantCounts[it.id] = Math.max(0, (state.plantCounts[it.id] || 0) - 1);
          }
          state.selectedUid = null;
          recalcAndRenderAll(true);
          showToast(L(`🗑 ${loc(def?.name)} 삭제됨`, `🗑 Removed ${loc(def?.name)}`, `🗑 ${loc(def?.name)} を削除`), '', {
            label: L('되돌리기', 'Undo', '元に戻す'),
            fn: () => {
              const target = kind === 'hardscape' ? state.hardscapeItems : state.plantItems;
              target.splice(Math.min(pos, target.length), 0, it);
              if (kind !== 'hardscape') state.plantCounts[it.id] = (state.plantCounts[it.id] || 0) + 1;
              state.selectedUid = it.uid;
              recalcAndRenderAll(true);
              renderSelectionBar();
              showToast(L('↩ 되돌렸습니다', '↩ Restored', '↩ 元に戻しました'), 'ok');
            }
          });
        } else if (act === 'close') {
          state.selectedUid = null;
          renderSelectionBar();
        }
      }


      // =========================================================================
      // 11. UI RENDERING, DETAIL MODAL & LANGUAGE SYNC
      // =========================================================================
      function applyLanguageStaticLabels() {
        document.documentElement.lang = state.lang;
        document.getElementById('selLang').value = state.lang;
        document.querySelectorAll('[data-lang-pick]').forEach(b => { const on = b.dataset.langPick === state.lang; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
        document.getElementById('txtBrandTitle').textContent = t('brandTitle');
        document.getElementById('txtBrandSub').textContent = t('brandSub');
        document.getElementById('btnSaveLocal').textContent = t('save');
        document.getElementById('btnLoadLocal').textContent = t('load');
        document.getElementById('btnResetTank').textContent = t('reset');
        document.getElementById('txtStageTitle').textContent = t('stageTitle');
        document.getElementById('btnCollapseTank').textContent = state.tankCollapsed ? t('collapseOff') : t('collapseOn');
        // footer links open the content pages in the current language (KO at the root, EN/JA in sub-folders)
        const pageDir = state.lang === 'ko' ? '' : `${state.lang}/`;
        [['lnkGuide', 'guide.html', '생물·수초 도감', 'Species & Plant Guide', '生体・水草図鑑'],
         ['lnkArticles', 'articles.html', '어항 가이드', 'Aquarium Guides', '水槽ガイド'],
         ['lnkAbout', 'about.html', '소개·문의', 'About & Contact', '紹介・お問い合わせ'],
         ['lnkPrivacy', 'privacy.html', '개인정보처리방침', 'Privacy Policy', 'プライバシーポリシー']].forEach(([id, file, k, e, j]) => {
          const a = document.getElementById(id);
          a.textContent = L(k, e, j);
          a.href = pageDir + file;
          a.hreflang = state.lang;
        });
        document.documentElement.lang = state.lang;
        document.getElementById('txtHomePreset').textContent = L('🎯 처음이라 막막하다면? 물고기·거북이항 입문~고수 추천 세팅으로 시작해 보세요', '🎯 Not sure where to start? Try a recommended setup by level', '🎯 何から始めるか迷ったら、経験別おすすめセットから');
        document.getElementById('txtHomePresetGo').textContent = L('보기 ›', 'Open ›', '見る ›');
        document.getElementById('btnPreset').title = L('경험별 추천 세팅', 'Recommended setups', '経験別おすすめセット');
        document.getElementById('btnPhoto').title = L('사진으로 레이아웃 (밑그림)', 'Photo → layout (tracing)', '写真からレイアウト（下絵）');
        document.getElementById('photoModalTitle').textContent = L('📷 사진으로 레이아웃', '📷 Photo → layout', '📷 写真からレイアウト');
        updateHistoryButtons();
        document.getElementById('txtCanvasHint').textContent = t('canvasHint');
        document.getElementById('btnFeed').textContent = L('🍖 먹이', '🍖 Feed', '🍖 餌やり');
        document.getElementById('btnScrapeAlgae').textContent = L('🧽 이끼', '🧽 Algae', '🧽 コケ');
        document.getElementById('btnScrapeAlgae').title = L('유리면 이끼 청소', 'Clean algae off the glass', 'ガラス面のコケ掃除');
        document.getElementById('btnTimeOpen').textContent = L('⏱️ 시간', '⏱️ Time', '⏱️ 時間');
        document.getElementById('btnTimeOpen').classList.toggle('active', !document.getElementById('timeBar').hidden);
        {
          const lb = document.getElementById('lightBar'), lt = getLight(), none = lt.id === 'off';
          const badge = document.getElementById('lightStatusBadge');
          badge.classList.toggle('off', none || state.nightMode || !state.computed.isLightActuallyOn);
          badge.classList.toggle('active', !lb.hidden);
          badge.title = L('조명 켜기·끄기, 밝기, 점등 시간', 'Lights on/off, brightness, timer', '照明のオン・オフ、明るさ、点灯時間');
          document.getElementById('txtLightTitle').textContent = L('💡 조명', '💡 Lights', '💡 照明');
          ['lightModeSeg', 'txtLightMode', 'rngLightQuick'].forEach(id => { document.getElementById(id).hidden = none; });
          document.querySelectorAll('#lightBar .lb-row').forEach(r => { r.hidden = none; });
          const mode = state.nightMode ? 'off' : (state.lightForceOn ? 'on' : 'auto');
          const lbl = { auto: L('⏰ 타이머', '⏰ Timer', '⏰ タイマー'), on: L('💡 켜기', '💡 On', '💡 点灯'), off: L('🌙 끄기', '🌙 Off', '🌙 消灯') };
          document.querySelectorAll('#lightModeSeg [data-light-mode]').forEach(b => { const m = b.dataset.lightMode; b.textContent = lbl[m]; b.classList.toggle('on', m === mode); b.setAttribute('aria-checked', m === mode ? 'true' : 'false'); b.setAttribute('role', 'radio'); });
          document.getElementById('txtLightMode').textContent = mode === 'auto'
            ? L(`${PHOTO_ON}:00–${PHOTO_OFF}:00에 자동으로 켜지고 꺼져요`, `Turns on at ${PHOTO_ON}:00 and off at ${PHOTO_OFF}:00 by itself`, `${PHOTO_ON}:00–${PHOTO_OFF}:00に自動で点灯・消灯`)
            : mode === 'on' ? L('점등 시간 밖에도 계속 켜져 있어요 · 감상이 끝나면 ⏰ 타이머로 돌려 주세요', 'Stays on outside the timer · switch back to ⏰ Timer when you are done', '点灯時間外も点いたまま · 見終わったら⏰ タイマーへ')
            : L('다시 바꿀 때까지 꺼져 있어요', 'Stays off until you change it', '変えるまで消灯したまま');
          const rq = document.getElementById('rngLightQuick'); if (document.activeElement !== rq) rq.value = state.lightBrightness;
          document.getElementById('txtLightBright').innerHTML = `☀️ ${L('밝기', 'Brightness', '明るさ')} <b>${state.lightBrightness}%</b>`;
          document.getElementById('txtLightFixture').textContent = none ? L('조명이 설치돼 있지 않아요', 'No light fitted', '照明がありません') : `${loc(lt.name).split(' (')[0].split('（')[0]} · ${lt.watts}W`;
          document.getElementById('btnLightGear').textContent = none ? L('조명 고르기 ›', 'Choose a light ›', '照明を選ぶ ›') : L('조명 바꾸기 ›', 'Change light ›', '照明を変える ›');
        }
        {   // while the time or preview panel is open, the home layer behind it is hidden so scrolling stays on the panel
          const open = CARE_PANELS.some(k => !document.getElementById(k).hidden);
          if (document.body.classList.contains('care-panel') !== open) { document.body.classList.toggle('care-panel', open); if (open) window.scrollTo({ top: 0 }); }
        }
        {
          const nTrim = plantsNeedingTrim().length;
          const bt = document.getElementById('btnTrim');
          bt.textContent = `✂️ ${L('트리밍', 'Trim', 'トリミング')}${nTrim ? ` (${nTrim})` : ''}`;
          bt.classList.toggle('has-trim', nTrim > 0);
          bt.title = L('자란 수초 다듬기', 'Trim grown plants', '伸びた水草を整える');
          bt.hidden = !state.plantItems.length;
          const bp = document.getElementById('btnPreview');
          bp.textContent = `📅 ${L('미리보기', 'Preview', '先を見る')}`;
          bp.title = L('1주~6개월 뒤 모습 미리보기', 'See the tank 1 week to 6 months ahead', '1週間〜6か月後の様子を見る');
          bp.classList.toggle('active', !document.getElementById('previewBar').hidden);
          bp.hidden = isTankEmpty();
        }
        {
          const vt = (id, txt, title, on) => { const b = document.getElementById(id); b.textContent = txt; b.title = title; b.setAttribute('aria-label', title); if (on !== undefined) { b.classList.toggle('active', !!on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); } };
          vt('btnToggleGrid', `📐 ${L('눈금', 'Grid', '目盛り')}`, state.showGrid ? L('눈금 안내 끄기', 'Hide grid', '目盛りを隠す') : L('눈금 안내 켜기', 'Show grid', '目盛りを表示'), state.showGrid);
          vt('btnZoomOut', '➖', L('축소', 'Zoom out', '縮小'));
          vt('btnZoomIn', '➕', L('확대', 'Zoom in', '拡大'));
          vt('btnFullTank', '⛶', L('수조 전체 화면으로 보기', 'View the tank full screen', '水槽を全画面で見る'));
          { const fx = document.getElementById('btnFullExit'); fx.title = L('전체 화면 닫기', 'Exit full screen', '全画面を閉じる'); fx.setAttribute('aria-label', fx.title); }
          vt('btnZoomReset', `${Math.round((state.zoom || 1) * 100)}%`, L('원래 크기', 'Reset zoom', '元の大きさ'));
        }

        document.getElementById('lblKpiVol').textContent = t('kpiVol');
        document.getElementById('lblKpiTempPh').textContent = t('kpiTempPh');
        document.getElementById('lblKpiFlow').textContent = t('kpiFlow');
        document.getElementById('lblKpiDo').textContent = t('kpiDo');
        document.getElementById('lblKpiStock').textContent = t('kpiStock');
        document.getElementById('lblKpiPower').textContent = t('kpiPower');

        document.getElementById('btnStep1').textContent = L('+1시간', '+1 h', '+1時間');
        document.getElementById('btnStep6').textContent = L('+6시간', '+6 h', '+6時間');
        document.getElementById('btnStep24').textContent = L('+1일', '+1 day', '+1日');
        document.getElementById('btnResetDay').textContent = L('Day 1로', 'Day 1', 'Day 1へ');
        document.getElementById('txtTimeTitle').textContent = L('⏱️ 시간', '⏱️ Time', '⏱️ 時間');
        syncPhoto();
        document.getElementById('txtPhotoLabel').textContent = L('⏰ 점등 시간', '⏰ Light timer', '⏰ 点灯時間');
        {
          const sel = document.getElementById('selPhoto');
          const html = [8, 10, 12, 14].map(h => `<option value="${h}" ${PHOTO_ON === h ? 'selected' : ''}>${String(h).padStart(2, '0')}:00 – ${String(h + PHOTO_LEN).padStart(2, '0')}:00 (${L('8시간', '8 h', '8時間')})</option>`).join('');
          if (sel._h !== html) { sel.innerHTML = html; sel._h = html; }
        }
        document.getElementById('btnRealTime').textContent = state.realTime
          ? L('🟢 실시간 켜짐 · 세팅한 때부터 실제로 흐른 시간만큼 어항 시간이 흘러요', '🟢 Real time on · tank time counts real time since you set it up', '🟢 リアルタイム オン · セットしてから実際に経った時間だけ水槽の時間が進みます')
          : L('⏸ 실시간 꺼짐 · 버튼을 누를 때만 시간이 흘러요', '⏸ Real time off · time moves only when you press a button', '⏸ リアルタイム オフ · ボタンを押したときだけ時間が進みます');
        document.getElementById('btnRealTime').classList.toggle('off', !state.realTime);
        document.getElementById('btnBreeding').textContent = state.breeding !== false
          ? L('🐣 번식 켜짐 · 조건이 맞는 암수는 새끼를 낳아요', '🐣 Breeding on · pairs breed when conditions are right', '🐣 繁殖オン · 条件が合うペアは子を産みます')
          : L('🚫 번식 꺼짐 · 마릿수가 늘지 않아요', '🚫 Breeding off · numbers stay as they are', '🚫 繁殖オフ · 数は増えません');
        document.getElementById('btnBreeding').classList.toggle('off', state.breeding === false);
        document.getElementById('btnRealMode').textContent = state.realMode
          ? L('☠️ 현실 모드 켜짐 · 병을 오래 방치하면 죽을 수 있어요', '☠️ Real mode on · fish left sick too long can die', '☠️ リアルモード オン · 病気を放置すると死ぬことがあります')
          : L('🛡️ 현실 모드 꺼짐 · 병이 깊어져도 죽지 않아요', '🛡️ Real mode off · sick fish never die', '🛡️ リアルモード オフ · 病気が重くても死にません');
        document.getElementById('btnRealMode').classList.toggle('off', !state.realMode);
        document.getElementById('txtTimeNote').textContent = L(`🌏 시각은 접속한 기기의 현지 시간${localTZ() ? `(${localTZ()})` : ''} 기준이에요. `, `🌏 Times follow your device's local time${localTZ() ? ` (${localTZ()})` : ''}. `, `🌏 時刻は端末の現地時間${localTZ() ? `（${localTZ()}）` : ''}基準です。`) + L('실시간이 켜져 있으면 창을 닫았다 다시 열어도 그동안 흐른 시간(최대 14일)이 반영돼요. 위 버튼으로 시간을 앞당겨 결과를 미리 볼 수도 있어요.', 'With real time on, the time you were away (up to 14 days) is applied when you come back. The buttons above fast-forward time.', 'リアルタイムがオンなら、閉じていた間の時間（最大14日）が再訪時に反映されます。上のボタンで時間を早送りできます。');
        document.getElementById('btnResetDay').title = L('세팅한 날로: 수초·생물 크기와 수질을 처음 상태로', 'Back to set-up day: plants, animals and water as they started', 'セットした日へ：水草・生体の大きさと水質を最初の状態に');
        document.getElementById('btnAutoSim').textContent = state.autoSim ? L('⏸ 멈춤', '⏸ Stop', '⏸ 停止') : L('▶ 빠르게', '▶ Fast', '▶ 早送り');
        document.getElementById('btnAutoSim').title = L('1초에 1시간씩 빠르게 진행', 'Run 1 hour per second', '1秒に1時間ずつ進める');
        document.getElementById('btnWaterChange').textContent = L('💧 환수', '💧 Water', '💧 換水');
        document.getElementById('btnWaterChange').title = L('물 50% 갈아 주기', 'Change 50% of the water', '水を50%換える');
        document.getElementById('btnBacteria').textContent = L('🧪 박테리아', '🧪 Bacteria', '🧪 バクテリア');
        {
          const bt = document.getElementById('btnTreat'); const n = sickCount();
          bt.hidden = !n;
          bt.textContent = (state.treatUntil || 0) >= state.simDay ? L(`💊 치료 중`, '💊 Treating', '💊 治療中') : L(`💊 치료 ${n}`, `💊 Treat ${n}`, `💊 治療 ${n}`);
          bt.title = L('아픈 물고기 치료하기', 'Treat the sick fish', '病魚を治療する');
        }
        {
          const bf = document.getElementById('btnFilterClean');
          const clog = Math.round((state.filterClog || 0) * 100);
          bf.hidden = !state.selectedFilterIds.length;
          bf.textContent = `🧰 ${L('여과기', 'Filter', 'ろ過器')}${clog >= 45 ? ' ⚠️' : ''}`;
          bf.title = L(`여과재 헹구기 · 지금 막힘 ${clog}%`, `Rinse the filter media · clogged ${clog}%`, `ろ材をすすぐ · 詰まり ${clog}%`);
          bf.classList.toggle('has-trim', clog >= 45);
        }

        document.getElementById('btnTankInfo').textContent = L('📋 상세', '📋 Details', '📋 詳細');
        document.getElementById('txtHomeLayoutTitle').textContent = L('🪴 레이아웃 변경', '🪴 Change Layout', '🪴 レイアウト変更');
        document.getElementById('txtHomeLayoutSub').textContent = L('수조 · 바닥재 · 장비 · 수초·구조물', 'Tank · Substrate · Gear · Plants', '水槽 · 底床 · 機器 · 水草・素材');
        document.getElementById('txtHomeFishTitle').textContent = L('🐟 생물 추가', '🐟 Add Livestock', '🐟 生体を追加');
        document.getElementById('txtHomeFishSub').textContent = L('궁합 확인 · 부족한 장비 안내', 'Compatibility · Missing gear', '相性チェック · 不足機器の案内');
        document.getElementById('btnShopBack').textContent = L('← 홈', '← Home', '← ホーム');
        document.getElementById('btnShopBackBottom').textContent = L('← 홈으로', '← Back to home', '← ホームへ');
        updateAutoSaveButton();
        updateThemeButton();
        document.getElementById('txtBrandName').textContent = L('수조다', 'Sujoda', 'Sujoda');
        document.getElementById('txtBrandMeaning').textContent = L('수조(어항)를 다 담다', '“All of the tank”', '「水槽をまるごと」');
        document.getElementById('txtBrandMeaning2').textContent = L(' · 어항 설계 시뮬레이터', ' · aquarium planner & simulator', ' · 水槽設計シミュレーター');
        document.getElementById('txtAutoSaveTitle').textContent = L('⟳ 자동 저장 켜기', '⟳ Turn on auto-save', '⟳ 自動保存をオン');
        document.getElementById('btnAutoSaveCancel').textContent = L('취소', 'Cancel', 'キャンセル');
        document.getElementById('btnAutoSaveOn').textContent = L('주의 사항 확인, 켜기', 'Got it, turn on', '確認してオン');
        document.getElementById('btnPreset').textContent = L('🎯 추천', '🎯 Setups', '🎯 おすすめ');
        document.getElementById('btnPhoto').textContent = L('📷 사진', '📷 Photo', '📷 写真');
        ['btnUndo', 'btnRedo', 'btnPreset', 'btnPhoto'].forEach(id => { const el = document.getElementById(id); if (el && el.title) el.setAttribute('aria-label', el.title); });
        document.getElementById('txtTankInfoTitle').textContent = L('📐 어항 상세 정보', '📐 Tank Details', '📐 水槽の詳細');
        document.getElementById('btnCloseTankInfo').textContent = t('close');
        document.getElementById('txtGearCheckTitle').textContent = L('🧰 장비 점검', '🧰 Equipment Check', '🧰 機器チェック');

        document.getElementById('txtFlowTitle').textContent = t('flowTitle');
        document.getElementById('txtFlowLegend').textContent = t('flowLegend');
        document.getElementById('txtDiagTitle').textContent = t('diagTitle');
        document.getElementById('txtFooter').textContent = t('footer');
        document.getElementById('txtFooterNote').textContent = L('생물·장비·전기세 수치와 법 규정 안내는 참고용이며 실제와 다를 수 있어요 · 제품명은 비교용으로만 쓰였고 제조사와 무관합니다 · 저장한 세팅은 이 브라우저에만 보관돼요', 'Species, equipment, power-cost and legal notes are for reference only and may differ from reality · Product names are used for comparison only, no affiliation with manufacturers · Saved setups stay in this browser only', '生体・機材・電気代の数値や法規の案内は参考用で、実際と異なる場合があります・製品名は比較目的のみでメーカーとは無関係です・保存した設定はこのブラウザにのみ保存されます');
        document.getElementById('txtSummaryModalTitle').textContent = t('summaryModalTitle');
        document.getElementById('btnCloseSummaryModal').textContent = t('close');
        document.getElementById('btnCopySummary').textContent = t('copy');
        document.getElementById('btnCloseDetailModal').textContent = t('close');
      }

      function updateAllDisplays() {
        applyLanguageStaticLabels();
        const c = state.computed;
        const dims = getTankDims();
        const isEn = state.lang === 'en';
        const isJa = state.lang === 'ja';

        document.getElementById('kpiVolume').textContent = `${c.grossL}L / ${c.netL}L`;
        document.getElementById('kpiDimSub').textContent = `${dims.w} × ${dims.d} × ${dims.h} cm`;
        document.getElementById('kpiTempPh').textContent = `${c.temp}°C · pH ${c.ph}`;
        document.getElementById('kpiHardness').textContent = `GH ${c.gh} · KH ${c.kh}`;
        document.getElementById('kpiTurnover').textContent = `${c.turnover}x / h`;
        document.getElementById('kpiFlowSub').textContent = isEn
          ? `Flow ${c.totalFlowLph} L/h · Bio ${c.bioCapacity}`
          : (isJa ? `流量 ${c.totalFlowLph} L/h · ろ過力 ${c.bioCapacity}` : `총 유량 ${c.totalFlowLph} L/h · 여과력 ${c.bioCapacity}`);

        document.getElementById('kpiDo').textContent = `${c.dissolvedO2} mg/L`;
        document.getElementById('kpiDoSub').textContent = isEn
          ? `${c.dissolvedO2 >= 5.5 ? 'O₂ Good' : 'O₂ Low'} · Algae ${Math.round(state.algaeLevel)}%`
          : (isJa ? `${c.dissolvedO2 >= 5.5 ? '酸素良好' : '酸素不足'} · コケ ${Math.round(state.algaeLevel)}%` : `${c.dissolvedO2 >= 5.5 ? '산소 양호' : '산소 부족'} · 이끼 ${Math.round(state.algaeLevel)}%`);

        document.getElementById('kpiStock').textContent = isEn
          ? `${c.stockingPct}% (${c.totalAnimals})`
          : (isJa ? `${c.stockingPct}% (${c.totalAnimals}匹)` : `${c.stockingPct}% (${c.totalAnimals}마리)`);

        document.getElementById('kpiStockSub').textContent = c.stockingPct > 100
          ? (isEn ? 'Overstocked' : (isJa ? '過密注意' : '과밀 주의'))
          : (c.stockingPct > 75
            ? (isEn ? 'Near limit' : (isJa ? '適正上限' : '적정 상한'))
            : (isEn ? 'Comfortable density' : (isJa ? 'ゆとりある生体密度' : '여유로운 생태 밀도')));

        document.getElementById('kpiPower').textContent = isEn
          ? `${c.totalWatts}W · ₩${c.monthlyCostWon.toLocaleString()}`
          : (isJa ? `${c.totalWatts}W · ${c.monthlyCostWon.toLocaleString()}ウォン` : `${c.totalWatts}W · ${c.monthlyCostWon.toLocaleString()}원`);

        document.getElementById('kpiCycleSub').textContent = isEn
          ? `Bio Cycle ${Math.round(state.cycleMaturity)}%`
          : (isJa ? `サイクル成熟度 ${Math.round(state.cycleMaturity)}%` : `물잡이 성숙도 ${Math.round(state.cycleMaturity)}%`);

        {
          const hh = Math.floor(state.simHour), mm = Math.floor((state.simHour - hh) * 60);
          const tc = tankClock();
          document.getElementById('simClock').innerHTML = `<span class="rt-dot ${state.realTime && !isTankEmpty() ? '' : 'off'}"></span>Day ${tc.day} · ${String(tc.hh).padStart(2, '0')}:${String(tc.mm).padStart(2, '0')}`;
          document.getElementById('simClock').title = L(`현지 시각 기준${localTZ() ? ` (${localTZ()})` : ''} · 세팅 후 ${state.simDay - 1}일 ${hh}시간 ${mm}분`, `Your local time${localTZ() ? ` (${localTZ()})` : ''} · ${state.simDay - 1} d ${hh} h ${mm} min since set-up`, `現地時刻${localTZ() ? `（${localTZ()}）` : ''} · セットしてから${state.simDay - 1}日${hh}時間${mm}分`) + ' · ' + (state.realTime ? L('실시간으로 흐르는 중', 'running in real time', 'リアルタイムで進行中') : L('버튼으로만 진행', 'advances with the buttons', 'ボタンで進行'));
          const lv = (v, w, b) => v >= b ? 'bad' : (v >= w ? 'warn' : '');
          // ammonia / nitrite only appear once they are present, so the line stays short on phones
          const chem = [];
          if (state.ammonia >= 0.05) chem.push(`NH₃ <b class="${lv(state.ammonia, 0.25, 1)}">${state.ammonia.toFixed(2)}</b>`);
          if (state.nitrite >= 0.05) chem.push(`NO₂ <b class="${lv(state.nitrite, 0.25, 1)}">${state.nitrite.toFixed(2)}</b>`);
          chem.push(`NO₃ <b class="${lv(state.nitrate, 40, 80)}">${Math.round(state.nitrate)}</b>`);
          chem.push(`${L('이끼', 'Algae', 'コケ')} <b class="${lv(state.algaeLevel, 30, 60)}">${Math.round(state.algaeLevel)}%</b>`);
          { const nS = sickCount(); if (nS) chem.push(`🤒 <b class="${Object.values(state.fishSick).some(x => x.sev >= 0.6) ? 'bad' : 'warn'}">${nS}</b>`); }
          if ((state.detritus || 0) >= 15) chem.push(`${L('찌꺼기', 'Waste', '汚れ')} <b class="${lv(state.detritus, 45, 75)}">${Math.round(state.detritus)}%</b>`);
          document.getElementById('chemSummary').innerHTML = chem.join(' · ');
          const dg = state.computed.diagnostics || [];
          const nb = dg.filter(d => d.level === 'bad').length, nw = dg.filter(d => d.level === 'warn').length;
          const rb = document.getElementById('btnReport');
          rb.textContent = nb ? `🩺 ${L('위험', 'Alert', '危険')} ${nb}` : (nw ? `🩺 ${L('주의', 'Check', '注意')} ${nw}` : `🩺 ${L('양호', 'OK', '良好')}`);
          rb.className = 'ts-report' + (nb ? ' bad' : (nw ? ' warn' : ''));
          rb.title = L('진단 리포트 열기', 'Open the tank report', '診断レポートを開く');
        }
        document.getElementById('chemNh3').textContent = isEn ? `NH₃: ${state.ammonia.toFixed(2)} ppm` : (isJa ? `NH₃ アンモニア: ${state.ammonia.toFixed(2)} ppm` : `NH₃ 암모니아: ${state.ammonia.toFixed(2)} ppm`);
        document.getElementById('chemNo2').textContent = isEn ? `NO₂: ${state.nitrite.toFixed(2)} ppm` : (isJa ? `NO₂ 亜硝酸: ${state.nitrite.toFixed(2)} ppm` : `NO₂ 아질산: ${state.nitrite.toFixed(2)} ppm`);
        document.getElementById('chemNo3').textContent = isEn ? `NO₃: ${state.nitrate.toFixed(1)} ppm` : (isJa ? `NO₃ 硝酸塩: ${state.nitrate.toFixed(1)} ppm` : `NO₃ 질산염: ${state.nitrate.toFixed(1)} ppm`);
        document.getElementById('chemAlgae').textContent = isEn ? `🟢 Algae: ${Math.round(state.algaeLevel)}%` : (isJa ? `🟢 コケ: ${Math.round(state.algaeLevel)}%` : `🟢 이끼: ${Math.round(state.algaeLevel)}%`);

        document.getElementById('stageZoomBadge').textContent = t('zoomLabel')(state.zoom);
        document.getElementById('lightStatusBadge').textContent = c.isLightActuallyOn ? (state.lightForceOn ? L(`💡 수동 점등 (${state.lightBrightness}%)`, `💡 On by hand (${state.lightBrightness}%)`, `💡 手動点灯 (${state.lightBrightness}%)`) : t('lightOn')(state.lightBrightness))
          : (getLight().id === 'off' ? L('💡 조명 없음', '💡 No light', '💡 照明なし') : state.nightMode ? L('🌙 조명 꺼짐', '🌙 Lights off', '🌙 消灯中') : (state.realTime && !isTankEmpty() ? L(`🌙 소등 시간 · ${PHOTO_ON}:00 점등`, `🌙 Lights off · on at ${PHOTO_ON}:00`, `🌙 消灯中 · ${PHOTO_ON}:00 点灯`) : t('lightOff')));

        renderDiagnostics();
        renderEvents();
        renderPreviewBar();
        renderHomeStock();
        drawFlowBlueprintDiagram();
        renderGearGaps();
      }

      function renderDiagnostics() {
        const listEl = document.getElementById('diagList');
        const badgeEl = document.getElementById('diagBadge');
        if (!listEl || !badgeEl) return;

        const diags = state.computed.diagnostics;
        const badCount = diags.filter(d => d.level === 'bad').length;
        const warnCount = diags.filter(d => d.level === 'warn').length;
        const isEn = state.lang === 'en';
        const isJa = state.lang === 'ja';

        if (badCount > 0) {
          badgeEl.textContent = isEn ? `Alert ${badCount}` : (isJa ? `危険 ${badCount}件` : `위험 ${badCount}건`);
          badgeEl.style.color = 'var(--red)';
        } else if (warnCount > 0) {
          badgeEl.textContent = isEn ? `Notice ${warnCount}` : (isJa ? `注意 ${warnCount}件` : `주의 ${warnCount}건`);
          badgeEl.style.color = 'var(--amber)';
        } else if (isTankEmpty()) {
          badgeEl.textContent = isEn ? 'Empty tank' : (isJa ? '空の水槽' : '빈 어항');
          badgeEl.style.color = 'var(--muted)';
        } else {
          badgeEl.textContent = isEn ? 'Optimal' : (isJa ? '最適状態' : '최적 상태');
          badgeEl.style.color = 'var(--green)';
        }

        listEl.innerHTML = diags.map(d => `<div class="diag-item ${d.level}">${d.text}</div>`).join('');
      }

      function renderLogs() {
        const box = document.getElementById('logBox');
        if (!box) return;
        box.innerHTML = state.logs.map(l => `<div>${typeof l === 'string' ? l : `[${l.s}] ${t(l.k)}`}</div>`).join('');
      }

      function openDetailModal(kind, id) {
        const modal = document.getElementById('detailModal');
        const titleEl = document.getElementById('detailModalTitle');
        const bodyEl = document.getElementById('detailModalBody');
        if (!modal || !titleEl || !bodyEl) return;
        state.detailOpen = { kind, id };

        const isEn = state.lang === 'en';
        const isJa = state.lang === 'ja';

        if (kind === 'fish') {
          const sp = SPECIES.find(s => s.id === id);
          if (!sp) return;
          const cnt = state.stockCounts[sp.id] || 0;
          titleEl.textContent = `🐟 ${loc(sp.name)}`;
          const flowText = sp.flowPref === 'low'
            ? (isEn ? 'Low / Gentle' : (isJa ? '弱流（穏やか）' : '약한 수류 선호'))
            : (sp.flowPref === 'high'
              ? (isEn ? 'High / Stream' : (isJa ? '強流（渓流）' : '강한 여울 수류 선호'))
              : (isEn ? 'Moderate' : (isJa ? '中程度の水流' : '보통~약한 수류')));
          const dietText = sp.diet === 'carnivore'
            ? (isEn ? 'Carnivore' : (isJa ? '肉食性' : '육식성'))
            : (sp.diet === 'herbivore' ? (isEn ? 'Herbivore / Algae' : (isJa ? '草食・コケ食' : '초식·이끼식')) : (isEn ? 'Omnivore' : (isJa ? '雑食性' : '잡식성')));

          bodyEl.innerHTML = `
            <div class="detail-hero">
              <canvas id="detailArtCanvas" class="detail-canvas" width="336" height="252"></canvas>
              <div>
                <div style="font-size:15px;font-weight:800;">${loc(sp.name)}</div>
                <div style="font-size:12px;color:var(--teal);margin-top:3px;">${isEn ? 'Current in tank' : (isJa ? '現在の導入数' : '현재 수조 입수')}: <strong>${cnt}</strong>${cnt ? (() => { const c = sexCounts(sp.id); const pg = Object.keys(state.fishPreg || {}).filter(k => k.startsWith(sp.id + '_')).length; return ` · <span class="sx-m">♂${c.m}</span> <span class="sx-f">♀${c.f}</span>${c.fry ? ` · ${L('새끼', 'young', '稚魚')} ${c.fry}` : ''}${pg ? ` · ${L('임신·포란', 'carrying', '妊娠・抱卵')} ${pg}` : ''}`; })() : ''}</div>
              </div>
            </div>
            <div class="detail-sex">
              <div class="detail-sex-title">♂♀ ${L('암수 구별', 'Telling males from females', 'オス・メスの見分け方')}</div>
              ${sexDiffers(sp) ? `<div class="detail-sex-art"><figure><canvas id="detailSexM" width="220" height="140"></canvas><figcaption class="sx-m">♂ ${L('수컷', 'Male', 'オス')}</figcaption></figure><figure><canvas id="detailSexF" width="220" height="140"></canvas><figcaption class="sx-f">♀ ${L('암컷', 'Female', 'メス')}</figcaption></figure></div>` : ''}
              <div class="detail-sex-text">${sexHintText(sp)}</div>
            </div>
            <div class="detail-grid">
              <div class="detail-stat"><div class="detail-stat-k">${isEn ? 'Adult Size' : (isJa ? '体長目安' : '성어 크기')}</div><div class="detail-stat-v">${sp.sizeCm} cm</div></div>
              <div class="detail-stat"><div class="detail-stat-k">${isEn ? 'Temp Range' : (isJa ? '適正水温' : '적정 수온')}</div><div class="detail-stat-v">${sp.temp[0]} ~ ${sp.temp[1]} °C</div></div>
              <div class="detail-stat"><div class="detail-stat-k">${isEn ? 'pH Range' : (isJa ? '適正pH' : '적정 pH')}</div><div class="detail-stat-v">${sp.ph[0]} ~ ${sp.ph[1]}</div></div>
              <div class="detail-stat"><div class="detail-stat-k">${isEn ? 'Flow & Diet' : (isJa ? '水流・食性' : '수류 & 식성')}</div><div class="detail-stat-v">${flowText} · ${dietText}</div></div>
            </div>
            ${renderCompatDetailHTML(sp)}
            <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:4px;">
              <button type="button" class="btn btn-sm" data-modal-fish-delta="-1" data-modal-fish-id="${sp.id}">－ 1</button>
              <button type="button" class="btn btn-sm sx-m" data-modal-fish-sex="m" data-modal-fish-id="${sp.id}">＋ ♂</button>
              <button type="button" class="btn btn-sm sx-f" data-modal-fish-sex="f" data-modal-fish-id="${sp.id}">＋ ♀</button>
              <button type="button" class="btn btn-primary btn-sm" data-modal-fish-delta="1" data-modal-fish-id="${sp.id}">＋ 1</button>
            </div>
          `;
          modal.classList.add('open');
          const dCvs = document.getElementById('detailArtCanvas');
          if (dCvs) {
            const dCtx = dCvs.getContext('2d');
            dCtx.clearRect(0, 0, dCvs.width, dCvs.height);
            dCtx.save();
            dCtx.translate(dCvs.width / 2, dCvs.height / 2);
            drawFishIllustration(dCtx, sp, dCvs.width * 0.78, dCvs.height * 0.78);
            dCtx.restore();
          }
          [['detailSexM', 'm'], ['detailSexF', 'f']].forEach(([cid, sx]) => {   // adult male and female side by side
            const cv = document.getElementById(cid); if (!cv) return;
            const g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height); g.save(); g.translate(cv.width / 2, cv.height / 2);
            const T = sexTraits(sp, sx, true, null);
            const look = Object.assign({}, sp, { _prof: T.prof || undefined, _marks: T.marks || undefined, _plain: !!T.plain, color: T.color || sp.color, finColor: T.fin || sp.finColor });
            const k = Math.min(1.15, T.scale);
            drawFishIllustration(g, look, cv.width * 0.8 * k, cv.height * 0.8 * k);
            g.restore();
          });
        } else {
          const item = kind === 'hardscape' ? HARDSCAPES.find(h => h.id === id) : PLANTS.find(p => p.id === id);
          if (!item) return;
          const cnt = kind === 'hardscape' ? state.hardscapeItems.filter(x => x.id === id).length : (state.plantCounts[id] || 0);
          titleEl.textContent = `${kind === 'hardscape' ? '🪨' : '🌿'} ${loc(item.name)}`;
          bodyEl.innerHTML = `
            <div class="detail-hero">
              <canvas id="detailArtCanvas" class="detail-canvas" width="336" height="252"></canvas>
              <div>
                <div style="font-size:15px;font-weight:800;">${loc(item.name)}</div>
                <div style="font-size:12px;color:var(--muted);margin-top:4px;">${loc(item.desc)}</div>
                <div style="font-size:12px;color:var(--teal);margin-top:4px;">${isEn ? 'Placed count' : (isJa ? '配置数' : '현재 배치 수')}: <strong>${cnt}</strong></div>
              </div>
            </div>
            <div class="detail-grid">
              ${kind === 'hardscape' ? `
                <div class="detail-stat"><div class="detail-stat-k">${isEn ? 'Volume Displacement' : (isJa ? '体積（水量減）' : '수조 부피 점유')}</div><div class="detail-stat-v">${item.volL} L</div></div>
                <div class="detail-stat"><div class="detail-stat-k">${isEn ? 'pH Effect' : (isJa ? 'pH影響' : 'pH 영향')}</div><div class="detail-stat-v">${item.phDelta >= 0 ? '+' : ''}${item.phDelta}</div></div>
              ` : `
                <div class="detail-stat"><div class="detail-stat-k">${isEn ? 'Light Requirement' : (isJa ? '要求光量' : '권장 광량')}</div><div class="detail-stat-v">${loc(item.lightNeed)}</div></div>
                <div class="detail-stat"><div class="detail-stat-k">CO₂</div><div class="detail-stat-v">${loc(item.co2Need)}</div></div>
              `}
            </div>
            ${renderFitDetailHTML(kind, id)}
            <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:4px;">
              <button type="button" class="btn btn-sm" data-modal-layout-delta="-1" data-modal-layout-kind="${kind}" data-modal-layout-id="${id}">－ 1</button>
              <button type="button" class="btn btn-primary btn-sm" data-modal-layout-delta="1" data-modal-layout-kind="${kind}" data-modal-layout-id="${id}">＋ 1</button>
            </div>
          `;
          modal.classList.add('open');
          const dCvs = document.getElementById('detailArtCanvas');
          if (dCvs) {
            const dCtx = dCvs.getContext('2d');
            dCtx.clearRect(0, 0, dCvs.width, dCvs.height);
            dCtx.save();
            dCtx.translate(dCvs.width / 2, dCvs.height / 2);
            if (kind === 'hardscape') drawHardscapeIllustration(dCtx, id, dCvs.width * 0.72, dCvs.height * 0.72);
            else drawPlantIllustration(dCtx, id, dCvs.width * 0.72, dCvs.height * 0.72);
            dCtx.restore();
          }
        }
      }

      // long equipment lists: chosen + best-fitting items first, the rest behind "show all"
      const GEAR_SHOW = 6;
      function gearVisible(key, list, rank) {
        const isOn = (x) => key === 'filter' ? state.selectedFilterIds.includes(x.id) : (key === 'air' ? state.airPumpId === x.id : (key === 'wave' ? state.wavePumpId === x.id : (key === 'light' ? state.lightId === x.id : false)));
        const sorted = list.map((x, i) => ({ x, i, r: isOn(x) ? -1 : rank(x) })).sort((a, b) => a.r - b.r || a.i - b.i).map(o => o.x);
        return state.gearShowAll?.[key] ? sorted : sorted.slice(0, Math.max(GEAR_SHOW, sorted.filter(isOn).length));
      }
      function gearMoreBtn(key, total) {
        if (total <= GEAR_SHOW) return '';
        const all = !!state.gearShowAll?.[key];
        return `<button type="button" class="gear-more" data-gear-more="${key}">${all ? L('▲ 추천만 보기', '▲ Show recommended only', '▲ おすすめだけ表示') : L(`▼ 전체 보기 (${total}개)`, `▼ Show all (${total})`, `▼ すべて表示（${total}件）`)}</button>`;
      }
      const gearShowBask = () => Object.entries(state.stockCounts).some(([sid, n]) => n > 0 && SPECIES.find(x => x.id === sid)?.cat === 'turtle') || state.hardscapeItems.some(it => BASK_IDS.has(it.id)) || state.baskLampId !== 'none';
      function gearStepList(showBask) {
        const fl = state.selectedFilterIds.map(id => FILTERS.find(f => f.id === id)).filter(Boolean);
        const short = (o) => loc(o?.name).split(' (')[0].split('（')[0];
        const steps = [
          { id: 'filter', label: () => L('🧽 여과', '🧽 Filter', '🧽 ろ過'), sum: () => fl.length ? `${state.computed.turnover}${L('회/h', 'x/h', '回/h')}` : L('선택 전', 'not set', '未選択') },
          { id: 'flow', label: () => L('🌀 수류', '🌀 Flow', '🌀 水流'), sum: () => getWavePump().id === 'none' ? L('없음', 'none', 'なし') : `${state.wavePump.power}%` },
          { id: 'air', label: () => L('🫧 기포', '🫧 Air', '🫧 エア'), sum: () => state.airPumpId === 'none' ? L('없음', 'none', 'なし') : short(getAirPump()) },
          { id: 'heat', label: () => L('🌡️ 수온', '🌡️ Heat', '🌡️ 水温'), sum: () => `${state.computed.temp}°C` },
          { id: 'light', label: () => L('💡 조명', '💡 Light', '💡 照明'), sum: () => state.lightId === 'off' ? L('없음', 'none', 'なし') : `${state.lightBrightness}%` }
        ];
        // CO₂ & fertiliser are for planted tanks: hidden in a turtle set-up unless already in use
        if (!showBask || state.co2Mode !== 'none' || state.liquidFert) steps.push({ id: 'co2', label: () => L('🌿 CO₂', '🌿 CO₂', '🌿 CO₂'), sum: () => state.co2Mode === 'none' ? (state.liquidFert ? L('비료만', 'fert only', '肥料のみ') : L('없음', 'none', 'なし')) : `${state.co2Bps}bps` });
        if (showBask) steps.push({ id: 'bask', label: () => L('🐢 거북 램프', '🐢 Turtle lamp', '🐢 カメ用ランプ'), sum: () => getBaskLamp().id === 'none' ? L('없음', 'none', 'なし') : `${getBaskLamp().watts}W` });
        return steps;
      }

      function renderControlTab() {
        const container = document.getElementById('tabContent');
        if (!container) return;
        // park the flow card before the tab HTML is replaced, so it isn't destroyed with it
        const flowCard = document.getElementById('flowCard');
        if (flowCard && flowCard.parentElement?.id !== 'flowParking') document.getElementById('flowParking').appendChild(flowCard);
        const isEn = state.lang === 'en';
        const isJa = state.lang === 'ja';

        renderShopChrome();
        syncWiringAuto();

        if (state.mainTab === 'tank') {
          container.innerHTML = renderTankSizeHTML() + `
            <div class="section-block">
              <div class="section-label"><span>💧 ${L('물 높이 (수위)', 'Water level', '水位')}</span><span id="txtWaterLevel">${Math.round((state.waterLevel ?? 1) * 100)}%</span></div>
              <input id="rngWaterLevel" type="range" min="40" max="100" step="5" value="${Math.round((state.waterLevel ?? 1) * 100)}">
              <div class="item-spec">${L('물고기 수조는 보통 가득(100%), 거북이 수조는 육지를 물 위로 내고 탈출을 막으려고 60~75% 정도로 채워요.', 'Fish tanks are usually full; turtle tanks are often filled 60–75% so the land sits above water and turtles cannot climb out.', '魚の水槽は満水、カメの水槽は陸地を水上に出し脱走を防ぐため60〜75%程度。')}</div>
            </div>` + renderTankAdviceHTML();
          mountFlowDiagram();
          return;
        }
        if (state.mainTab === 'substrate') {
          container.innerHTML = renderSubstrateHTML();
          drawSubstrateSwatches();
        } else if (state.mainTab === 'gear') {
          // equipment in small steps instead of one long scroll: filter → air → heater → light & CO₂ → (turtle lamp)
          const gSteps = gearStepList(gearShowBask());
          if (!gSteps.some(g => g.id === state.gearStep)) state.gearStep = 'filter';
          const gi = gSteps.findIndex(g => g.id === state.gearStep);
          const gearBar = `<div class="gear-steps n${gSteps.length}" role="tablist">${gSteps.map((g, i) => `<button type="button" role="tab" class="gear-step ${g.id === state.gearStep ? 'on' : ''}" data-gear-step="${g.id}" aria-selected="${g.id === state.gearStep}"><b>${i + 1}</b> ${g.label()}<small>${g.sum()}</small></button>`).join('')}</div>`;
          const gearNext = gi < gSteps.length - 1
            ? `<button type="button" class="gear-next" data-gear-step="${gSteps[gi + 1].id}">${L('다음', 'Next', '次へ')}: ${gSteps[gi + 1].label()} →</button>` : '';
          const SECT = {
            filter: () => `
            ${renderFiltrationCheckHTML()}
            <div class="section-block">
              <div class="section-label">
                <span>${isEn ? 'Filters (Multi-select)' : (isJa ? 'ろ過器選択（複数可）' : '여과기 선택 (복수 조합 가능)')}</span>
                <span>${state.computed.totalFlowLph} L/h</span>
              </div>
              <div class="grid-2">
                ${gearVisible('filter', FILTERS, (f) => { const t = f.lph / Math.max(1, state.computed.netL || 1); return t >= 4 && t <= 10 ? 0 : (t > 10 ? 1 : 2); }).map(f => {
                  const active = state.selectedFilterIds.includes(f.id);
                  return `
                    <button type="button" class="choice-card ${active ? 'active' : ''}" data-filter-id="${f.id}">
                      <span class="choice-title">${active ? '✅ ' : ''}${loc(f.name)}</span>
                      <span class="choice-meta">${f.lph}L/h · Bio ${f.bio} · ${f.watts}W</span>
                      ${(() => { const net = Math.max(1, state.computed.netL || 1), t = f.lph / net;
                        return t >= 4 && t <= 10 ? `<span class="choice-meta" style="color:var(--c-ok)">👍 ${L('이 수조에 알맞음', 'Good fit for this tank', 'この水槽に適合')} · ${t.toFixed(1)}${L('회/h', 'x/h', '回/h')}</span>`
                          : t < 4 ? `<span class="choice-meta" style="color:var(--c-warn)">${L('용량 부족', 'Too small', '容量不足')} · ${t.toFixed(1)}${L('회/h', 'x/h', '回/h')}</span>`
                          : `<span class="choice-meta" style="color:var(--c-info)">${L('물살 강함', 'Strong flow', '水流が強い')} · ${t.toFixed(1)}${L('회/h', 'x/h', '回/h')}</span>`; })()}
                    </button>
                  `;
                }).join('')}
              </div>

              ${gearMoreBtn('filter', FILTERS.length)}
              ${state.selectedFilterIds.map(fid => {
                const f = FILTERS.find(x => x.id === fid);
                if (!f) return '';
                const fName = loc(f.name);
                if (f.type === 'canister') {
                  const pos = ensureCanisterPosKey(fid);
                  return `
                    <div class="gear-pos-box">
                      <div style="font-size:12px;font-weight:700;color:var(--c-sky);">🔧 ${fName}</div>
                      <div class="grid-2">
                        <div class="field">
                          <label>${isEn ? 'Intake' : (isJa ? '入水口' : '입수구')}</label>
                          <select data-canister-intake="${fid}">
                            ${CANISTER_INTAKE_OPTS.map(o => `<option value="${o.id}" ${pos.intake === o.id ? 'selected' : ''}>${loc(o.label)}</option>`).join('')}
                          </select>
                        </div>
                        <div class="field">
                          <label>${isEn ? 'Outflow' : (isJa ? '排水口' : '출수구')}</label>
                          <select data-canister-outflow="${fid}">
                            ${CANISTER_OUTFLOW_OPTS.map(o => `<option value="${o.id}" ${pos.outflow === o.id ? 'selected' : ''}>${loc(o.label)}</option>`).join('')}
                          </select>
                        </div>
                      </div>
                    </div>
                  `;
                }
                if (f.type === 'sponge') {
                  return `
                    <div class="gear-pos-box">
                      <div class="field">
                        <label>🫧 ${fName}</label>
                        <select id="selSpongePos">
                          <option value="left_rear" ${state.filterPositions.sponge_pos === 'left_rear' ? 'selected' : ''}>${isEn ? 'Left Rear' : (isJa ? '左奥' : '좌측 후면')}</option>
                          <option value="center_rear" ${state.filterPositions.sponge_pos === 'center_rear' ? 'selected' : ''}>${isEn ? 'Center Rear' : (isJa ? '中央奥' : '중앙 후면')}</option>
                          <option value="right_rear" ${state.filterPositions.sponge_pos === 'right_rear' ? 'selected' : ''}>${isEn ? 'Right Rear' : (isJa ? '右奥' : '우측 후면')}</option>
                        </select>
                      </div>
                    </div>
                  `;
                }
                if (f.type === 'hob') {
                  return `
                    <div class="gear-pos-box">
                      <div class="field">
                        <label>💧 ${fName}</label>
                        <select id="selHobPos">
                          <option value="rear_center" ${state.filterPositions.hob_pos === 'rear_center' ? 'selected' : ''}>${isEn ? 'Rear Center' : (isJa ? '背面中央' : '뒷면 중앙')}</option>
                          <option value="rear_left" ${state.filterPositions.hob_pos === 'rear_left' ? 'selected' : ''}>${isEn ? 'Rear Left' : (isJa ? '背面左' : '뒷면 좌측')}</option>
                          <option value="rear_right" ${state.filterPositions.hob_pos === 'rear_right' ? 'selected' : ''}>${isEn ? 'Rear Right' : (isJa ? '背面右' : '뒷면 우측')}</option>
                        </select>
                      </div>
                    </div>
                  `;
                }
                if (f.type === 'internal') {
                  return `
                    <div class="gear-pos-box">
                      <div class="field">
                        <label>🌊 ${fName}</label>
                        <select id="selInternalPos">
                          <option value="right_to_left" ${state.filterPositions.internal_pos === 'right_to_left' ? 'selected' : ''}>${isEn ? 'Right → Left' : (isJa ? '右 → 左' : '우측 → 좌측')}</option>
                          <option value="left_to_right" ${state.filterPositions.internal_pos === 'left_to_right' ? 'selected' : ''}>${isEn ? 'Left → Right' : (isJa ? '左 → 右' : '좌측 → 우측')}</option>
                        </select>
                      </div>
                    </div>
                  `;
                }
                if (f.type === 'overhead') {
                  return `
                    <div class="gear-pos-box">
                      <div style="font-size:12px;font-weight:700;color:var(--c-sky);">🏗️ ${fName}</div>
                      <div class="grid-2">
                        <div class="field"><label>${isEn ? 'Intake' : (isJa ? '入水' : '입수')}</label><select id="selOverheadIn"><option value="left" ${state.filterPositions.overhead_intake === 'left' ? 'selected' : ''}>Left / 左 / 좌</option><option value="right" ${state.filterPositions.overhead_intake === 'right' ? 'selected' : ''}>Right / 右 / 우</option></select></div>
                        <div class="field"><label>${isEn ? 'Outflow' : (isJa ? '排水' : '출수')}</label><select id="selOverheadOut"><option value="right" ${state.filterPositions.overhead_outflow === 'right' ? 'selected' : ''}>Right / 右 / 우</option><option value="left" ${state.filterPositions.overhead_outflow === 'left' ? 'selected' : ''}>Left / 左 / 좌</option></select></div>
                      </div>
                    </div>
                  `;
                }
                if (f.type === 'sump') {
                  return `
                    <div class="gear-pos-box">
                      <div style="font-size:12px;font-weight:700;color:var(--c-sky);">🏛️ ${fName}</div>
                      <div class="grid-2">
                        <div class="field"><label>${isEn ? 'Overflow' : (isJa ? '入水' : '입수')}</label><select id="selSumpIn"><option value="left" ${state.filterPositions.sump_intake === 'left' ? 'selected' : ''}>Left / 左 / 좌</option><option value="right" ${state.filterPositions.sump_intake === 'right' ? 'selected' : ''}>Right / 右 / 우</option></select></div>
                        <div class="field"><label>${isEn ? 'Return' : (isJa ? '排水' : '출수')}</label><select id="selSumpOut"><option value="right" ${state.filterPositions.sump_outflow === 'right' ? 'selected' : ''}>Right / 右 / 우</option><option value="left" ${state.filterPositions.sump_outflow === 'left' ? 'selected' : ''}>Left / 左 / 좌</option></select></div>
                      </div>
                    </div>
                  `;
                }
                return '';
              }).join('')}
              <div id="flowDiagramSlot" class="flow-diagram-slot"></div>
            </div>
            `,
            flow: () => renderWavePumpHTML(),
            air: () => `
            ${renderAirPumpHTML()}
            `,
            heat: () => `
            <div class="section-block">
              <div class="section-label">
                <span>${isEn ? 'Temperature Control' : (isJa ? '水温コントロール' : '수온 제어 (히터 / 냉각기)')}</span>
                <span>${state.computed.temp}°C</span>
              </div>
              <div class="grid-2">
                ${HEATERS.map(h => `
                  <button type="button" class="choice-card ${state.heaterId === h.id ? 'active' : ''}" data-heater-id="${h.id}">
                    <span class="choice-title">${loc(h.name)}</span>
                    <span class="choice-meta">${h.watts}W</span>
                    ${heaterHintHTML(h)}
                  </button>
                `).join('')}
              </div>
            </div>
            `,
            light: () => `
            <div class="section-block">
              <div class="section-label">
                <span>💡 ${L('조명', 'Lighting', '照明')}</span>
                <span>${getLight().id === 'off' ? L('없음', 'none', 'なし') : `${getLight().watts}W`}</span>
              </div>
              ${getLight().id !== 'off' ? `
              <label class="gear-slider"><span>☀️ ${L('밝기', 'Brightness', '明るさ')} <b>${state.lightBrightness}%</b></span>
                <input id="rngLightBright" type="range" min="10" max="100" step="5" value="${state.lightBrightness}"></label>` : ''}
              <div class="gear-note">${L('켜기·끄기와 점등 시간은 수조 아래 💡 버튼에서 바로 바꿀 수 있어요.', 'Turn the lights on/off and set the timer from the 💡 button under the tank.', '点灯・消灯と点灯時間は水槽下の💡ボタンからすぐ変えられます。')}</div>
              <div class="grid-2">
                ${gearVisible('light', LIGHTS, (l) => { if (l.id === 'off') return 3; const lv = lightLevelFor(l), need = plantLightNeed(); return !lv ? 2 : (need ? (lv >= need ? 0 : 1) : (lv <= 2 ? 0 : 1)); }).map(l => `
                  <button type="button" class="choice-card ${state.lightId === l.id ? 'active' : ''}" data-light-id="${l.id}">
                    <span class="choice-title">${state.lightId === l.id ? '✅ ' : ''}${loc(l.name)}</span>
                    <span class="choice-meta">${l.watts}W</span>
                    ${lightHintHTML(l)}
                  </button>
                `).join('')}
              </div>
              ${gearMoreBtn('light', LIGHTS.length)}
            </div>
            `,
            co2: () => `
            <div class="section-block">
              <div class="section-label">
                <span>🌿 ${L('이탄(CO₂) 공급', 'CO₂ injection', 'CO₂添加')}</span>
                <span>${state.co2Mode === 'none' ? L('없음', 'none', 'なし') : `${state.co2Bps} bps`}</span>
              </div>
              <div class="gear-note">${L('수초가 빛을 쓰려면 CO₂가 필요해요. 고광량 조명·까다로운 수초일수록 이탄이 효과적이고, 물고기만 기르면 없어도 돼요.', 'Plants need CO₂ to use the light. It matters most with strong light and demanding plants; a fish-only tank can skip it.', '水草が光を使うにはCO₂が必要です。強い照明や難しい水草ほど効果的で、魚だけなら不要です。')}</div>
              <div class="grid-3" style="margin-top:4px;">
                <button type="button" class="btn btn-sm ${state.co2Mode === 'none' ? 'active' : ''}" data-co2-mode="none">${isEn ? 'No CO₂' : (isJa ? 'CO₂なし' : 'CO₂ 없음')}</button>
                <button type="button" class="btn btn-sm ${state.co2Mode === 'diy' ? 'active' : ''}" data-co2-mode="diy">${isEn ? 'DIY CO₂' : (isJa ? '発酵式CO₂' : '자작 이탄')}</button>
                <button type="button" class="btn btn-sm ${state.co2Mode === 'pressurized' ? 'active' : ''}" data-co2-mode="pressurized">${isEn ? 'Pressurized' : (isJa ? '添加式CO₂' : '고압 이탄')}</button>
              </div>
              ${state.co2Mode !== 'none' ? `
                <label class="gear-slider"><span>🫧 ${L('초당 이탄 방울 수', 'CO₂ bubbles per second', 'CO₂ 1秒あたりの泡数')} <b>${state.co2Bps} bps</b></span>
                  <input id="rngCo2Bps" type="range" min="0.5" max="5.0" step="0.5" value="${state.co2Bps}"></label>
              ` : ''}
            </div>
            <div class="section-block">
              <div class="section-label"><span>🧪 ${L('액체비료', 'Liquid fertiliser', '液体肥料')}</span><span>${state.liquidFert ? 'ON' : 'OFF'}</span></div>
              <button id="btnToggleFert" type="button" class="btn btn-sm ${state.liquidFert ? 'btn-teal active' : ''}" style="margin-top:4px;">
                🧪 ${isEn ? 'Liquid Fertilizer' : (isJa ? '液体肥料' : '종합 액체비료')}: ${state.liquidFert ? 'ON' : 'OFF'}
              </button>
            </div>
            `,
            bask: () => `
            <div class="section-block">
              <div class="section-label">
                <span>🐢 ${L('거북 일광욕·UVB 램프', 'Turtle basking / UVB lamp', 'カメ用バスキング・UVBランプ')}</span>
                <span>${getBaskLamp().watts}W</span>
              </div>
              <div class="grid-2">
                ${BASK_LAMPS.map(b => `
                  <button type="button" class="choice-card ${state.baskLampId === b.id ? 'active' : ''}" data-bask-lamp="${b.id}">
                    <span class="choice-title">${loc(b.name)}</span>
                    <span class="choice-meta">${b.watts}W${b.uvb ? ' · UVB' : ''}</span>
                  </button>`).join('')}
              </div>
              <div class="item-spec">${L('거북이는 몸을 말리고 데우는 일광욕과 UVB가 필요해요. 물고기만 키우면 필요 없어요.', 'Turtles need a warm basking spot and UVB. Not needed for fish-only tanks.', 'カメには日光浴の熱とUVBが必要です。魚だけなら不要です。')}</div>
            </div>
            `
          };
          container.innerHTML = `
            ${gearBar}
            ${SECT[state.gearStep]()}
            ${gearNext}
            ${gi === gSteps.length - 1 ? `<details class="wiring-fold" ${state.wiringOpen ? 'open' : ''}><summary>${L('🔌 배선 보기 (콘센트·전기 정리)', '🔌 Wiring (outlets & power)', '🔌 配線（コンセント・電源）')}</summary>${renderWiringGuideHTML()}</details>` : ''}
          `;
        } else if (state.mainTab === 'layout') {
          const lc = (k) => [...HARDSCAPES.map(h => h.cat), ...PLANTS.map(p => p.zone)].filter(z => z === k).length;
          const cats = [
            { id: 'all', label: `${L('전체', 'All', 'すべて')} (${HARDSCAPES.length + PLANTS.length})` },
            { id: 'wood', label: `🪵 ${L('유목', 'Wood', '流木')} (${lc('wood')})` },
            { id: 'stone', label: `🪨 ${L('수석', 'Stone', '石')} (${lc('stone')})` },
            { id: 'decor', label: `🏺 ${L('장식', 'Decor', '装飾')} (${lc('decor')})` },
            { id: 'fg', label: `🌱 ${L('전경', 'Fore', '前景')} (${lc('fg')})` },
            { id: 'mg', label: `🌿 ${L('중경', 'Mid', '中景')} (${lc('mg')})` },
            { id: 'bg', label: `🌾 ${L('후경', 'Back', '後景')} (${lc('bg')})` },
            { id: 'fl', label: `🪷 ${L('부상', 'Float', '浮草')} (${lc('fl')})` },
            { id: 'turtle', label: `🐢 ${L('거북 육지', 'Turtle', 'カメ用')} (${lc('turtle')})` }
          ].filter(c => c.id === 'all' || lc(c.id) > 0);
          container.innerHTML = `
            ${state.guided ? '' : `<button type="button" class="ps-banner" data-preset-open="1"><span>🎯 ${L('처음이라 막막하다면? 물고기·거북이항 입문~고수 추천 세팅으로 시작해 보세요', 'Not sure where to start? Try a recommended setup by level', '何から始めるか迷ったら、経験別おすすめセットから')}</span><b>${L('보기 ›', 'Open ›', '見る ›')}</b></button>`}
            <div class="filter-bar">
              <label class="sr-only" for="selLayoutCat">${L('분류', 'Category', '分類')}</label>
              <select id="selLayoutCat" class="filter-select">${cats.map(c => `<option value="${c.id}" ${state.layoutCat === c.id ? 'selected' : ''}>${c.label}</option>`).join('')}</select>
            </div>
            ${renderLayoutSpaceHTML()}
            <input id="inpLayoutSearch" type="text" placeholder="${isEn ? '🔍 Search wood, stone, plants...' : (isJa ? '🔍 流木・石・水草を検索...' : '🔍 유목 · 수석 · 수초 이름 검색...')}" value="${state.layoutSearch}">
            <div id="catalogList" class="catalog-list"></div>
            <nav id="catalogPager" class="cat-pager"></nav>
          `;
          renderCatalogList();
        } else if (state.mainTab === 'fish') {
          const catCount = (cat) => SPECIES.filter(s => s.cat === cat).length;
          const fishTabs = [
            { id: 'all', label: isEn ? `All (${SPECIES.length})` : (isJa ? `すべて (${SPECIES.length})` : `전체 (${SPECIES.length})`) },
            { id: 'native', label: isEn ? `🇰🇷 KR Native (${catCount('native')})` : (isJa ? `🇰🇷 韓国在来 (${catCount('native')})` : `🇰🇷 한국 토종어 (${catCount('native')})`) },
            { id: 'world_native', label: isEn ? `🌍 World Native (${catCount('world_native')})` : (isJa ? `🌍 海外在来 (${catCount('world_native')})` : `🌍 해외 토종어 (${catCount('world_native')})`) },
            { id: 'tropical', label: isEn ? `🐠 Tropical (${catCount('tropical')})` : (isJa ? `🐠 熱帯魚 (${catCount('tropical')})` : `🐠 열대어 (${catCount('tropical')})`) },
            { id: 'axolotl', label: isEn ? `🦎 Axolotl (${catCount('axolotl')})` : (isJa ? `🦎 ウーパールーパー (${catCount('axolotl')})` : `🦎 우파루파 (${catCount('axolotl')})`) },
            { id: 'shrimp', label: isEn ? `🦐 Shrimp/Snail (${catCount('shrimp')})` : (isJa ? `🦐 エビ・貝 (${catCount('shrimp')})` : `🦐 새우·달팽이 (${catCount('shrimp')})`) },
            { id: 'turtle', label: `🐢 ${L('거북이', 'Turtles', 'カメ')} (${catCount('turtle')})` }
          ];
          container.innerHTML = `
            <div class="filter-bar">
              <label class="sr-only" for="selFishCat">${L('분류', 'Category', '分類')}</label>
              <select id="selFishCat" class="filter-select">${fishTabs.map(ft => `<option value="${ft.id}" ${state.fishCat === ft.id ? 'selected' : ''}>${ft.label}</option>`).join('')}</select>
              <button type="button" class="filter-toggle ${state.fishCompatOnly ? 'on' : ''}" data-fish-compat-toggle="1" aria-pressed="${state.fishCompatOnly ? 'true' : 'false'}">${state.fishCompatOnly ? '✅' : '⬜'} ${L('궁합 맞는 것만', 'Compatible only', '相性◎のみ')}</button>
            </div>
            <input id="inpFishSearch" type="text" placeholder="${isEn ? '🔍 Search fish, shrimp, snail...' : (isJa ? '🔍 生体を検索...' : '🔍 한국 민물고기 · 열대어 · 새우 검색...')}" value="${state.fishSearch}">
            <div id="catalogList" class="catalog-list"></div>
            <nav id="catalogPager" class="cat-pager"></nav>
          `;
          renderCatalogList();
        }
        mountFlowDiagram();
      }

      // the flow blueprint lives in the gear tab under the filter picks (only once a filter is chosen)
      function mountFlowDiagram() {
        const card = document.getElementById('flowCard');
        const slot = document.getElementById('flowDiagramSlot');
        if (!card) return;
        if (slot && state.selectedFilterIds.length) {
          if (card.parentElement !== slot) slot.appendChild(card);
          requestAnimationFrame(drawFlowBlueprintDiagram);
        } else if (card.parentElement?.id !== 'flowParking') {
          document.getElementById('flowParking').appendChild(card);
        }
      }

      // ---- paging for the long catalogue lists ----
      const CAT_PER = 10;
      let catPage = 1, catPageKey = '', catPageTotal = 0, catPageCount = 0;
      function pageSlice(list, key) {
        if (key !== catPageKey) { catPageKey = key; catPage = 1; }
        catPageCount = list.length;
        catPageTotal = Math.max(1, Math.ceil(list.length / CAT_PER));
        catPage = Math.min(catPage, catPageTotal);
        return list.slice((catPage - 1) * CAT_PER, catPage * CAT_PER);
      }
      function renderCatalogPager() {
        const el = document.getElementById('catalogPager');
        if (!el) return;
        if (catPageTotal <= 1) { el.innerHTML = ''; return; }
        const a = (catPage - 1) * CAT_PER + 1, b = Math.min(catPage * CAT_PER, catPageCount);
        const nums = [];
        for (let i = 1; i <= catPageTotal; i++) {
          if (i === 1 || i === catPageTotal || Math.abs(i - catPage) <= 1) nums.push(i);
          else if (nums[nums.length - 1] !== '…') nums.push('…');
        }
        el.innerHTML = `<button type="button" class="cp-btn" data-cat-page="${catPage - 1}" ${catPage === 1 ? 'disabled' : ''}>‹</button>`
          + nums.map(n => n === '…' ? '<span class="cp-gap">…</span>' : `<button type="button" class="cp-btn ${n === catPage ? 'on' : ''}" data-cat-page="${n}">${n}</button>`).join('')
          + `<button type="button" class="cp-btn" data-cat-page="${catPage + 1}" ${catPage === catPageTotal ? 'disabled' : ''}>›</button>`
          + `<span class="cp-info">${L(`${catPageCount}개 중 ${a}–${b}`, `${a}–${b} of ${catPageCount}`, `${catPageCount}件中 ${a}–${b}`)}</span>`;
      }

      function renderCatalogList() {
        const listEl = document.getElementById('catalogList');
        if (!listEl) return;
        const emptyHTML = `<div class="diag-item">${L('조건에 맞는 항목이 없습니다.', 'No matching items.', '該当する項目がありません。')}</div>`;

        if (state.mainTab === 'layout') {
          const allEntries = [
            ...HARDSCAPES.map(h => ({ ...h, kind: 'hardscape', catKey: h.cat })),
            ...PLANTS.map(p => ({ ...p, kind: 'plant', catKey: p.zone }))
          ].filter(item => {
            if (state.layoutCat !== 'all' && item.catKey !== state.layoutCat) return false;
            if (state.layoutSearch) {
              const q = state.layoutSearch.toLowerCase();
              const matchAny = [item.name?.ko, item.name?.en, item.name?.ja, item.desc?.ko, item.desc?.en, item.desc?.ja]
                .some(str => (str || '').toLowerCase().includes(q));
              if (!matchAny) return false;
            }
            return true;
          });

          listEl.innerHTML = pageSlice(allEntries, 'layout:' + state.layoutCat + ':' + state.layoutSearch).map(item => {
            const count = item.kind === 'hardscape'
              ? state.hardscapeItems.filter(x => x.id === item.id).length
              : (state.plantCounts[item.id] || 0);
            const pick = state.pickSize[item.id] || 'M';
            const isSel = findPlacedItem(state.selectedUid)?.id === item.id;
            const fit = checkItemFit(item.kind, item.id, pick);
            const specText = item.kind === 'hardscape'
              ? `📏 ${pick} ${fit.cm.w}×${fit.cm.h}cm · pH ${item.phDelta >= 0 ? '+' : ''}${item.phDelta} · ${loc(item.desc)}`
              : `📏 ↕${fit.cm.h}cm · ${loc(item.lightNeed)} · CO₂ ${loc(item.co2Need)}`;
            const issue = fit.reasons.find(r => r.level === fit.level) || fit.reasons.find(r => r.level === 'info');
            return `
              <div class="catalog-item ${count > 0 ? 'has-count' : ''} ${fit.level === 'bad' ? 'compat-bad' : ''} ${isSel ? 'is-selected' : ''}" data-detail-kind="${item.kind}" data-detail-id="${item.id}">
                <div class="item-left">
                  <canvas class="item-thumb" width="144" height="114" data-thumb-kind="${item.kind}" data-thumb-id="${item.id}"></canvas>
                  <div class="item-info">
                    <div class="item-name"><span class="compat-badge ${fit.level}">${FIT_LABEL[fit.level](item.kind)}</span>${loc(item.name)}</div>
                    <div class="item-spec">${specText}</div>
                    ${issue ? `<div class="item-compat ${issue.level}">${issue.text}</div>` : ''}
                  </div>
                </div>
                <div class="counter-box">
                  <button type="button" class="cnt-btn" data-layout-delta="-1" data-layout-kind="${item.kind}" data-layout-id="${item.id}">－</button>
                  <span class="cnt-val">${count}</span>
                  <button type="button" class="cnt-btn" data-layout-delta="1" data-layout-kind="${item.kind}" data-layout-id="${item.id}">＋</button>
                </div>
              </div>
            `;
          }).join('') || emptyHTML;
        } else if (state.mainTab === 'fish') {
          const rows = SPECIES.filter(sp => {
            if (state.fishCat !== 'all' && sp.cat !== state.fishCat) return false;
            if (state.fishSearch) {
              const q = state.fishSearch.toLowerCase();
              const matchAny = [sp.name?.ko, sp.name?.en, sp.name?.ja].some(str => (str || '').toLowerCase().includes(q));
              if (!matchAny) return false;
            }
            return true;
          })
            .map(sp => ({ sp, compat: checkSpeciesCompat(sp) }))
            .filter(r => !state.fishCompatOnly || r.compat.level === 'ok' || (state.stockCounts[r.sp.id] || 0) > 0);

          listEl.innerHTML = pageSlice(rows, 'fish:' + state.fishCat + ':' + state.fishSearch + ':' + state.fishCompatOnly).map(({ sp, compat }) => {
            const count = state.stockCounts[sp.id] || 0;
            const issue = compat.reasons.find(r => r.level === compat.level) || compat.reasons.find(r => r.level === 'info');
            return `
              <div class="catalog-item ${count > 0 ? 'has-count' : ''} ${compat.level === 'bad' ? 'compat-bad' : ''}" data-detail-kind="fish" data-detail-id="${sp.id}">
                <div class="item-left">
                  <canvas class="item-thumb" width="144" height="114" data-thumb-kind="fish" data-thumb-id="${sp.id}"></canvas>
                  <div class="item-info">
                    <div class="item-name"><span class="compat-badge ${compat.level}">${COMPAT_LABEL[compat.level]()}</span>${loc(sp.name)}</div>
                    <div class="item-spec">${sp.sizeCm}cm · ${sp.temp[0]}~${sp.temp[1]}°C · pH ${sp.ph[0]}~${sp.ph[1]}</div>
                    ${issue ? `<div class="item-compat ${issue.level}">${issue.text}</div>` : ''}
                  </div>
                </div>
                <div class="counter-col">
                  <div class="counter-box">
                    <button type="button" class="cnt-btn" data-fish-delta="-1" data-fish-id="${sp.id}" aria-label="${L('하나 빼기', 'Remove one', '1匹減らす')}">－</button>
                    <span class="cnt-val">${count}</span>
                    <button type="button" class="cnt-btn" data-fish-delta="1" data-fish-id="${sp.id}" aria-label="${L('하나 더하기', 'Add one', '1匹増やす')}">＋</button>
                  </div>
                  <div class="counter-sex">
                    <button type="button" class="cnt-btn sx-btn sx-m" data-fish-sex="m" data-fish-id="${sp.id}" title="${L('수컷 1마리 더하기', 'Add a male', 'オスを1匹増やす')}">+♂</button>
                    <button type="button" class="cnt-btn sx-btn sx-f" data-fish-sex="f" data-fish-id="${sp.id}" title="${L('암컷 1마리 더하기', 'Add a female', 'メスを1匹増やす')}">+♀</button>
                  </div>
                  ${count ? (() => { const c = sexCounts(sp.id); return `<div class="counter-sexn"><span class="sx-m">♂${c.m}</span> <span class="sx-f">♀${c.f}</span></div>`; })() : ''}
                </div>
              </div>
            `;
          }).join('') || emptyHTML;
        }
        renderCatalogPager();
        drawAllThumbnails();
      }

      function drawAllThumbnails(root = document) {
        root.querySelectorAll('canvas[data-thumb-id]').forEach(cvs => {
          const ctx = cvs.getContext('2d');
          const kind = cvs.dataset.thumbKind;
          const id = cvs.dataset.thumbId;
          ctx.clearRect(0, 0, cvs.width, cvs.height);
          ctx.save();
          ctx.translate(cvs.width / 2, cvs.height / 2);
          if (kind === 'hardscape') {
            drawHardscapeIllustration(ctx, id, cvs.width * 0.72, cvs.height * 0.72);
          } else if (kind === 'plant') {
            drawPlantIllustration(ctx, id, cvs.width * 0.72, cvs.height * 0.72);
          } else if (kind === 'fish') {
            const sp = SPECIES.find(s => s.id === id);
            const key = cvs.dataset.thumbKey;   // one particular animal: draw it as it looks (sex, age, pregnancy)
            if (sp) drawFishIllustration(ctx, key ? sexLook({ sp, key }, fishAgeOf(key, 0)).sp : sp, cvs.width * 0.78, cvs.height * 0.76);
          }
          ctx.restore();
        });
      }

      // =========================================================================
      // 12. INTERACTION & EVENT BINDINGS
      // =========================================================================
      // a completely empty, unequipped tank (first visit and 초기화 share this)
      function setEmptyTank() {
        state.hardscapeItems = [];
        state.plantCounts = {};
        state.plantItems = [];
        state.stockCounts = {};
        state.fishAge = {}; state.fishSex = {}; state.fishBorn = {}; state.fishSick = {}; state.fishPreg = {}; state.treatUntil = 0;
        state.events = []; state._evCounts = {};
        state.filterClog = 0;
        state.pellets = []; state._poops = [];
        state.ammonia = 0;
        state.nitrite = 0;
        state.nitrate = 0;
        state.algaeLevel = 0;
        state.detritus = 0;
        state.simDay = 1;
        state.simHour = 0;
        state.tankPresetId = 'tank60';
        state.customW = 60; state.customD = 30; state.customH = 36;
        state.substrateId = 'bare';
        state.prevSubstrateId = null;
        state.selectedFilterIds = [];
        state.heaterId = 'none';
        state.lightId = 'off';
        state.lightBrightness = 80;
        state.co2Mode = 'none';
        state.co2Bps = 1.5;
        state.airPumpId = 'none';
        state.wavePumpId = 'none';
        state.baskLampId = 'none';
        state.waterLevel = 1;
        state.liquidFert = false;
        state.nightMode = false; state.lightForceOn = false;
        state.wiringMode = 'off';
        state.wiringAuto = false;
        state.wiringUserOff = false;
        state.selectedUid = null; state.selectedFishId = null;
        state.draggingUid = null;
        state.zoom = 1.0;
      }

      // start guide over an empty tank: recommended setup / photo / build it yourself
      let startDismissed = false;
      function isTankEmpty() {
        return !state.hardscapeItems.length && !state.plantItems.length && !Object.values(state.stockCounts || {}).some(n => n > 0);
      }
      function updateStartOverlay() {
        const el = document.getElementById('startOverlay');
        if (!el) return;
        const show = !startDismissed && isTankEmpty();
        // while the start card waits for a choice, the controls below the tank stay out of the way
        document.body.classList.toggle('start-pending', show);
        if (!show) { if (!el.hidden) el.hidden = true; return; }
        if (el.dataset.lang !== state.lang || el.hidden) {
          el.dataset.lang = state.lang;
          el.innerHTML = `<div class="start-card" role="dialog" aria-label="${L('시작하기', 'Get started', 'はじめる')}">
            <button type="button" class="start-close" data-start="close" aria-label="${L('닫기', 'Close', '閉じる')}">×</button>
            <h3>🐠 ${L('빈 어항에서 시작해요', 'Start with an empty tank', '空の水槽から始めましょう')}</h3>
            <p>${L('처음이라면 추천 세팅으로, 익숙하다면 직접 꾸며 보세요.', 'New? Pick a recommended setup or build your own.', '初めてならおすすめセット、慣れていれば自由にレイアウト。')}</p>
            <div class="start-grid">
              <button type="button" class="start-btn primary" data-start="fish">🐟 ${L('추천 세팅', 'Fish setups', 'おすすめセット')}<small>${L('입문·초보·중수·고수', 'Starter to advanced', '入門〜上級')}</small></button>
              <button type="button" class="start-btn primary" data-start="turtle">🐢 ${L('거북이항 추천', 'Turtle setups', 'カメ水槽セット')}<small>${L('머스크·레이저백·테라핀', 'Musk · razorback · terrapin', 'ニオイガメ・カブト・テラピン')}</small></button>
              <button type="button" class="start-btn" data-start="diy">🌿 ${L('직접 꾸미기', 'Build my own', '自分で作る')}<small>${L('수조 → 바닥재 → 장비 → 수초 → 생물', 'Tank → substrate → gear → plants → fish', '水槽→底床→機器→水草→生体')}</small></button>
              <button type="button" class="start-btn" data-start="photo">📷 ${L('사진으로 시작', 'Start from a photo', '写真から始める')}<small>${L('내 어항 사진 불러오기', 'Use a photo of my tank', '水槽の写真を使う')}</small></button>
            </div>
          </div>`;
        }
        el.hidden = false;
      }
      function handleStartOverlayClick(e) {
        const b = e.target.closest('[data-start]');
        if (!b) return;
        const act = b.dataset.start;
        if (act === 'fish' || act === 'turtle') { presetGroup = act; openPresetModal(); return; }
        startDismissed = true;
        updateStartOverlay();
        if (act === 'diy') { state.guided = true; state.tankGroup = 'cube'; openShop('layout', 'tank'); }
        else if (act === 'photo') document.getElementById('btnPhoto').click();
      }

      function recalcAndRenderAll(rerenderTab = false) {
        trackStockEvents();
        const emptyNow = isTankEmpty();
        if (state._wasEmpty === true && !emptyNow) markSetup();
        state._wasEmpty = emptyNow;
        state._pvVer = (state._pvVer || 0) + 1;
        syncEntitiesWithStock();
        calculateEcosystem();
        updateAllDisplays();
        if (rerenderTab) {
          renderControlTab();
          renderTankSizeSection();
        }
        renderSelectionBar();
        updateStartOverlay();
        renderHomeStock();
      }

      // 🗂️ home: everything in the tank as chips — tap to select it in the tank, −/+ to change counts right here
      function renderHomeStock(force) {
        const box = document.getElementById('homeStock');
        if (!box) return;
        const short = (o) => loc(o?.name).split(' (')[0].split('（')[0];
        const group = (arr) => { const m = {}; arr.forEach(x => { m[x.id] = (m[x.id] || 0) + 1; }); return Object.entries(m); };
        const fish = Object.entries(state.stockCounts).filter(([, n]) => n > 0);
        const plants = group(state.plantItems), hard = group(state.hardscapeItems);
        const selItem = state.selectedUid ? findPlacedItem(state.selectedUid) : null;
        const sexSig = fish.map(([id]) => { const c = sexCounts(id); return `${c.m}/${c.f}/${c.fry}`; });
        const sig = JSON.stringify([state.lang, fish, sexSig, plants, hard, state.selectedFishId, selItem?.id]);
        if (!force && box._sig === sig) return;
        box._sig = sig;
        if (!fish.length && !plants.length && !hard.length) { box.hidden = true; box.innerHTML = ''; return; }
        const chip = (kind, id, name, n, clr) => {
          const sel = kind === 'fish' ? state.selectedFishId === id : selItem?.id === id;
          const dAttr = (d) => kind === 'fish' ? `data-fish-delta="${d}" data-fish-id="${id}"` : `data-layout-delta="${d}" data-layout-kind="${kind}" data-layout-id="${id}"`;
          return `<span class="pa-fish"><button type="button" class="pa-chip on hs-pick ${sel ? 'sel' : ''}" style="--pa:${clr}" data-hs-pick="${kind}:${id}" title="${L('수조에서 선택', 'Select in the tank', '水槽で選択')}"><canvas class="pa-thumb" width="102" height="81" data-thumb-kind="${kind}" data-thumb-id="${id}"></canvas>${name} <small>×${n}${kind === 'fish' ? (() => { const c = sexCounts(id); return ` ♂${c.m}♀${c.f}${c.fry ? ` 🐣${c.fry}` : ''}`; })() : ''}</small></button><button type="button" class="pa-cnt" ${dAttr(-1)} aria-label="${L('하나 빼기', 'Remove one', '1つ減らす')}">−</button><button type="button" class="pa-cnt" ${dAttr(1)} aria-label="${L('하나 더하기', 'Add one', '1つ増やす')}">+</button></span>`;
        };
        const sec = (label, html) => html ? `<div class="hs-sec">${label}</div><div class="pa-list">${html}</div>` : '';
        const nFish = fish.reduce((a, [, n]) => a + n, 0);
        box.hidden = false;
        box.innerHTML = `<div class="hs-head"><b>🗂️ ${L('내 어항 구성', 'In my tank', 'わたしの水槽')}</b><button type="button" class="hs-share" data-share-open="1">🔗 ${L('세팅 공유', 'Share setup', '設定を共有')}</button></div>
          <div class="hs-head"><span>${L('이름을 누르면 수조에서 선택 · −/+로 바로 조절', 'Tap a name to select it in the tank · −/+ to adjust', '名前をタップで水槽内を選択 · −/+で調整')}</span></div>
          ${sec(`🐟 ${L(`생물 ${nFish}마리`, `Livestock ${nFish}`, `生体 ${nFish}匹`)}`, fish.map(([id, n]) => chip('fish', id, short(SPECIES.find(s => s.id === id)), n, '#38bdf8')).join(''))}
          ${sec(`🌿 ${L(`수초 ${state.plantItems.length}포기`, `Plants ${state.plantItems.length}`, `水草 ${state.plantItems.length}株`)}`, plants.map(([id, n]) => chip('plant', id, short(PLANTS.find(p => p.id === id)), n, '#4ade80')).join(''))}
          ${sec(`🪨 ${L(`구조물 ${state.hardscapeItems.length}개`, `Hardscape ${state.hardscapeItems.length}`, `素材 ${state.hardscapeItems.length}個`)}`, hard.map(([id, n]) => chip('hardscape', id, short(HARDSCAPES.find(h => h.id === id)), n, '#d6a36b')).join(''))}`;
        drawAllThumbnails();
      }

      function getNormalizedPointFromEvent(e) {
        const canvas = document.getElementById('aquariumCanvas');
        const rect = canvas.getBoundingClientRect();
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        const cx = rect.width / 2;
        const cy = rect.height / 2;
        const unzoomedX = (clientX - rect.left - cx) / state.zoom + cx;
        const unzoomedY = (clientY - rect.top - cy) / state.zoom + cy;
        const tank = get2DTankBounds({ width: rect.width, height: rect.height });

        return {
          nx: Math.max(0.06, Math.min(0.94, (unzoomedX - tank.x) / tank.w)),
          ny: Math.max(0.10, Math.min(0.94, (unzoomedY - tank.y) / tank.h))
        };
      }

      function renderPowerHTML() {
        const c = state.computed;
        const RATE = 155;
        const won = (n) => `${Math.round(n).toLocaleString()}${L('원', ' KRW', 'ウォン')}`;
        const hoursOf = (d) => d.type === 'heater' || d.type === 'chiller' || d.type === 'bask' ? 10 : d.type === 'light' ? 8 * (state.lightBrightness / 100) : d.type === 'co2' ? 8 : 24;
        const hoursLabel = (d) => d.type === 'heater' || d.type === 'chiller' || d.type === 'bask' ? L('하루 약 10시간', '~10 h/day', '1日約10時間')
          : d.type === 'light' ? L(`하루 8시간 · 밝기 ${state.lightBrightness}%`, `8 h/day · ${state.lightBrightness}%`, `1日8時間・明るさ${state.lightBrightness}%`)
          : d.type === 'co2' ? L('하루 8시간', '8 h/day', '1日8時間') : L('24시간', '24 h/day', '24時間');
        const icon = { filter: '🧽', heater: '🌡️', chiller: '❄️', light: '💡', co2: '🫧', air: '💨', bask: '☀️' };
        const devs = getPowerDevices().map(d => { const kwh = d.watts * hoursOf(d) * 30 / 1000; return { ...d, kwh, cost: kwh * RATE }; });
        const total = devs.reduce((a, d) => a + d.cost, 0) || 1;
        const short = (n) => n.split(' (')[0].split('（')[0];
        return `<div class="pw-box">
          <div class="pw-head">
            <div><span>⚡ ${L('예상 월 전기세', 'Est. monthly electricity', '月額電気代の目安')}</span><b>${L('약 ', '≈ ', '約')}${won(c.monthlyCostWon)}</b></div>
            <div class="pw-side"><span>${c.totalWatts}W</span><span>${c.monthlyKwh ?? '-'}kWh/${L('월', 'mo', '月')}</span></div>
          </div>
          ${devs.length ? devs.sort((a, b) => b.cost - a.cost).map(d => `
            <div class="pw-row">
              <div class="pw-top"><span>${icon[d.type] || '🔌'} ${short(d.name)}</span><b>${won(d.cost)}</b></div>
              <div class="pw-bar"><i style="width:${Math.max(3, d.cost / total * 100).toFixed(0)}%"></i></div>
              <div class="pw-meta">${d.watts}W · ${hoursLabel(d)} · ${d.kwh.toFixed(1)}kWh</div>
            </div>`).join('') : `<div class="pw-meta">${L('전기를 쓰는 장비가 없어요', 'No powered gear', '電気を使う機器はありません')}</div>`}
          <div class="pw-note">※ ${L(`1kWh당 ${RATE}원 기준 추정치예요 (누진제·기본요금 제외).`, `Estimate at ${RATE} KRW/kWh (excl. tiers & base fee).`, `1kWh=${RATE}ウォン換算の目安です（累進・基本料金除く）。`)}</div>
        </div>`;
      }

      function buildSummaryText() {
        const dims = getTankDims();
        const sub = getSubstrate();
        const c = state.computed;
        const won = (n) => `${Math.round(n).toLocaleString()}${L('원', ' KRW', 'ウォン')}`;
        const filterNames = state.selectedFilterIds.map(id => loc(FILTERS.find(f => f.id === id)?.name)).filter(Boolean).join(', ') || L('없음', 'None', 'なし');
        const stockLines = Object.entries(state.stockCounts)
          .filter(([, cnt]) => cnt > 0)
          .map(([id, cnt]) => `  - ${loc(SPECIES.find(s => s.id === id)?.name)}: ${cnt}${L('마리', '', '匹')}`)
          .join('\n') || `  - ${L('없음', 'None', 'なし')}`;

        // same assumptions as the KPI estimate: pumps 24h, heater ~10h/day duty, light × brightness × 8h, CO₂ valve 8h
        const RATE = 155;
        const hoursOf = (d) => d.type === 'heater' || d.type === 'chiller' || d.type === 'bask' ? 10 : d.type === 'light' ? 8 * (state.lightBrightness / 100) : d.type === 'co2' ? 8 : 24;
        const hoursLabel = (d) => d.type === 'heater' || d.type === 'chiller' || d.type === 'bask' ? L('하루 약 10시간 가동', '~10 h/day', '1日約10時間')
          : d.type === 'light' ? L(`하루 8시간 · 밝기 ${state.lightBrightness}%`, `8 h/day · ${state.lightBrightness}%`, `1日8時間・明るさ${state.lightBrightness}%`)
          : d.type === 'co2' ? L('하루 8시간', '8 h/day', '1日8時間') : L('24시간', '24 h', '24時間');
        const devs = getPowerDevices();
        const powerLines = devs.length
          ? devs.map(d => {
              const kwh = d.watts * hoursOf(d) * 30 / 1000;
              return `  - ${d.name}: ${d.watts}W (${hoursLabel(d)}) → ${kwh.toFixed(1)}kWh · ${won(kwh * RATE)}`;
            }).join('\n')
          : `  - ${L('전기 장비 없음', 'No powered gear', '電気機器なし')}`;
        const LINE = '──────────────────────';

        return [
          `${L('수조', 'Tank', '水槽')}: ${dims.w} × ${dims.d} × ${dims.h} cm (${L('실수량', 'net', '実水量')} ${c.netL}L)`,
          (() => { const sc = substrateCalc(); return `${L('바닥재', 'Substrate', '底床')}: ${loc(sub.name)} (${state.substrateSlopeCm ? `${L('앞', 'front', '前')} ${sc ? Math.round(sc.front * 10) / 10 : ''}~${L('뒤', 'back', '奥')} ${sc ? Math.round(sc.back * 10) / 10 : ''}` : state.substrateDepthCm}cm)${sc ? ` · ${L('필요량', 'need', '必要量')} ${Math.round(sc.needL * 10) / 10}L ≈ ${Math.round(sc.kg * 10) / 10}kg${sc.plan ? ` (${sc.plan.plan.map(([sz, n]) => `${sz}${sc.cfg.unit}×${n}`).join(' + ')})` : ''}` : ''}`; })(),
          `${L('여과기', 'Filter', 'ろ過')}: ${filterNames} (${c.totalFlowLph}L/h · ${c.turnover}${L('회/h', 'x/h', '回/h')})`,
          `${L('히터', 'Heater', 'ヒーター')}: ${loc(getHeater().name)}`,
          `${L('조명', 'Light', '照明')}: ${loc(getLight().name)}`,
          `${L('기포기', 'Air', 'エア')}: ${loc(getAirPump().name)}`,
          `${L('수질', 'Water', '水質')}: ${c.temp}°C · pH ${c.ph} · GH ${c.gh} · DO ${c.dissolvedO2}mg/L`,
          LINE,
          `⚡ ${L('전기세', 'Electricity', '電気代')}`,
          `${L('현재 소비전력', 'Current draw', '現在の消費電力')}: ${c.totalWatts}W`,
          `${L('예상 월 사용량', 'Est. monthly use', '月間使用量')}: ${c.monthlyKwh ?? '-'}kWh`,
          `${L('예상 월 전기세', 'Est. monthly cost', '月額電気代')}: ${L('약 ', '≈ ', '約')}${won(c.monthlyCostWon)}`,
          powerLines,
          `  ※ ${L(`1kWh당 ${RATE}원 기준 추정치 (누진제·기본요금 제외)`, `Estimate at ${RATE} KRW/kWh (excl. tiers & base fee)`, `1kWh=${RATE}ウォン換算の目安（累進・基本料金除く）`)}`,
          LINE,
          `🐟 ${L('생물', 'Livestock', '生体')}`,
          stockLines
        ].join('\n');
      }

      function bindEvents() {
        document.getElementById('selLang').addEventListener('change', (e) => {
          setTimeout(renderPhotoBar, 0);
          state.lang = e.target.value;
          try { localStorage.setItem('aq_lang', state.lang); } catch (_) {}
          recalcAndRenderAll(true);
          renderLogs();
        });

        // undo / redo
        document.getElementById('btnUndo').addEventListener('click', () => historyStep(-1));
        document.getElementById('btnRedo').addEventListener('click', () => historyStep(1));
        // any click / committed input may have changed the layout → record a checkpoint afterwards
        document.addEventListener('click', () => setTimeout(historyCheckpoint, 0), true);
        document.addEventListener('change', () => setTimeout(historyCheckpoint, 0), true);
        // Esc closes the top-most open popup the same way a tap outside it does
        document.addEventListener('keydown', (e) => {
          if (e.key !== 'Escape') return;
          const open = [...document.querySelectorAll('.modal-backdrop.open')];
          if (!open.length) return;
          const top = open.find(m => m.classList.contains('on-top')) || open[open.length - 1];
          top.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        });
        document.addEventListener('keydown', (e) => {
          if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 'z') return;
          if (/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '')) return;
          e.preventDefault();
          historyStep(e.shiftKey ? 1 : -1);
        });

        // photo → layout
        const pickPhoto = () => { const inp = document.getElementById('inpPhoto'); inp.value = ''; inp.click(); };
        document.getElementById('btnPreset').addEventListener('click', openPresetModal);
        document.getElementById('presetModal').addEventListener('click', (e) => {
          const a = e.target.closest('[data-preset-apply]');
          if (a) { applySetupPreset(a.dataset.presetApply); return; }
          const gb = e.target.closest('[data-preset-group]');
          if (gb) { presetGroup = gb.dataset.presetGroup; document.getElementById('presetBody').innerHTML = renderPresetModalHTML(); drawAllThumbnails(); return; }
          if (e.target.closest('[data-preset-close]')) document.getElementById('presetModal').classList.remove('open');
        });
        document.addEventListener('click', (e) => { if (e.target.closest('[data-preset-open]')) openPresetModal(); });
        document.getElementById('btnPhoto').addEventListener('click', () => {
          let skip = false;
          try { skip = localStorage.getItem('aq_photo_guide_hide') === '1'; } catch (_) {}
          if (skip) pickPhoto(); else openPhotoGuide();
        });
        document.getElementById('photoGuideModal').addEventListener('click', (e) => {
          const b = e.target.closest('[data-pg-act]');
          if (!b && e.target.id !== 'photoGuideModal') return;
          const act = b ? b.dataset.pgAct : 'close';
          if (document.getElementById('pgHide').checked) { try { localStorage.setItem('aq_photo_guide_hide', '1'); } catch (_) {} }
          document.getElementById('photoGuideModal').classList.remove('open');
          if (act === 'pick') pickPhoto();
        });
        document.getElementById('inpPhoto').addEventListener('change', (e) => loadPhotoFile(e.target.files && e.target.files[0]));
        document.getElementById('photoModal').addEventListener('click', (e) => {
          const b = e.target.closest('[data-photo-act]');
          if (b) handlePhotoAction(b.dataset.photoAct);
          else if (e.target.id === 'photoModal') handlePhotoAction('cancel');
        });
        document.getElementById('photoBar').addEventListener('click', (e) => {
          const b = e.target.closest('[data-photo-act]');
          if (b) handlePhotoAction(b.dataset.photoAct);
        });
        bindCropEvents();
        document.getElementById('paSheet').addEventListener('click', (e) => {
          const b = e.target.closest('[data-photo-act]');
          if (b) handlePhotoAction(b.dataset.photoAct);
        });
        document.getElementById('paSheet').addEventListener('change', (e) => {
          const pr = photo.proposal;
          if (!pr) return;
          if (e.target.dataset.paGroup) e.target.dataset.paGroup.split(',').forEach(i => { pr.on[+i] = e.target.checked; });
          else if (e.target.dataset.paFish !== undefined) pr.fishOn[+e.target.dataset.paFish] = e.target.checked;
          else if (e.target.dataset.paSub) pr.useSub = e.target.checked;
          renderProposalSheet();
        });
        document.getElementById('photoBar').addEventListener('change', (e) => {
          const pr = photo.proposal;
          if (!pr) return;
          if (e.target.dataset.paGroup) {
            e.target.dataset.paGroup.split(',').forEach(i => { pr.on[+i] = e.target.checked; });
            renderPhotoBar();
          } else if (e.target.dataset.paSub) {
            pr.useSub = e.target.checked;
            renderPhotoBar();
          }
        });
        document.getElementById('photoBar').addEventListener('input', (e) => {
          const k = e.target.dataset.photoRng;
          if (!k) return;
          const v = Number(e.target.value) / 100;
          photo[k] = v;
        });

        document.getElementById('btnCollapseTank').addEventListener('click', () => {
          state.tankCollapsed = !state.tankCollapsed;
          document.getElementById('pinnedTankBand').classList.toggle('collapsed', state.tankCollapsed);
          updateAllDisplays();
        });

        // Home ↔ Shop navigation
        document.getElementById('btnOpenLayoutShop').addEventListener('click', () => openShop('layout'));
        document.getElementById('btnOpenFishShop').addEventListener('click', () => openShop('fish', 'fish'));
        document.getElementById('btnShopBack').addEventListener('click', goHome);
        document.getElementById('btnShopBackBottom').addEventListener('click', goHome);
        document.addEventListener('click', (e) => {
          const b = e.target.closest('[data-cat-page]');
          if (!b || b.disabled) return;
          catPage = Math.max(1, Math.min(catPageTotal, Number(b.dataset.catPage)));
          renderCatalogList();
          const list = document.getElementById('catalogList');
          const pinned = document.querySelector('.top-pinned-shell');
          if (list) window.scrollTo({ top: list.getBoundingClientRect().top + window.scrollY - (pinned && !isSplitLayout() ? pinned.offsetHeight : 0) - 60, behavior: 'smooth' });
        });
        document.getElementById('shopTabs').addEventListener('click', (e) => {
          const b = e.target.closest('[data-shop-tab]');
          if (!b) return;
          state.mainTab = b.dataset.shopTab;
          renderControlTab();
        });

        // Tank detail modal (📐 button on the tank)
        document.getElementById('btnTankInfo').addEventListener('click', () => {
          document.getElementById('tankInfoModal').classList.add('open');
          renderTankSizeSection();
          renderGearGaps();
        });
        document.getElementById('btnCloseTankInfo').addEventListener('click', () => {
          document.getElementById('tankInfoModal').classList.remove('open');
        });
        // One-tap "apply recommended gear" buttons (modal, shop notice, item detail)
        document.addEventListener('click', (e) => {
          const fx = e.target.closest('[data-fix-species]');
          if (fx) { applySpeciesFix(fx.dataset.fixSpecies, fx.dataset.fixMode); return; }
          const b = e.target.closest('[data-apply-kind]');
          if (b) applyGearAction(b.dataset.applyKind, b.dataset.applyId);
        });

        // Tap outside a modal to close it
        document.querySelectorAll('.modal-backdrop').forEach(m => {
          m.addEventListener('click', (e) => {
            if (e.target !== m) return;
            m.classList.remove('open');
            if (m.id === 'detailModal') state.detailOpen = null;
          });
        });


        const tabContent = document.getElementById('tabContent');
        const tankOverview = document.getElementById('tankOverview');
        const handlePanelClick = (e) => {
          const airBtn = e.target.closest('[data-air-pump]');
          if (airBtn) { state.airPumpId = airBtn.dataset.airPump; recalcAndRenderAll(true); return; }
          const wiringBtn = e.target.closest('[data-wiring-mode]');
          if (wiringBtn) {
            state.wiringMode = wiringBtn.dataset.wiringMode;
            state.wiringAuto = false;
            state.wiringUserOff = state.wiringMode === 'off';
            applyWiringClass();
            renderControlTab();
            return;
          }
          const compatToggle = e.target.closest('[data-fish-compat-toggle]');
          if (compatToggle) { state.fishCompatOnly = !state.fishCompatOnly; renderControlTab(); return; }

          const tankGrpBtn = e.target.closest('[data-tank-group]');
          if (tankGrpBtn) {
            state.tankGroup = tankGrpBtn.dataset.tankGroup;
            if (state.tankGroup === 'custom') { state.tankPresetId = 'custom'; recalcAndRenderAll(true); } else renderControlTab();
            return;
          }
          const tankBtn = e.target.closest('[data-tank-preset]');
          if (tankBtn) { state.tankPresetId = tankBtn.dataset.tankPreset; state.tankGroup = TANK_PRESETS.find(x => x.id === state.tankPresetId)?.group || null; recalcAndRenderAll(true); return; }

          const subBtn = e.target.closest('[data-substrate]');
          if (subBtn) {
            const nextSub = subBtn.dataset.substrate;
            if (nextSub !== state.substrateId) state.prevSubstrateId = state.substrateId;
            state.substrateId = nextSub;
            recalcAndRenderAll(true);
            return;
          }

          const filterBtn = e.target.closest('[data-filter-id]');
          if (filterBtn) {
            const fid = filterBtn.dataset.filterId;
            if (state.selectedFilterIds.includes(fid)) state.selectedFilterIds = state.selectedFilterIds.filter(x => x !== fid);
            else state.selectedFilterIds.push(fid);
            recalcAndRenderAll(true);
            return;
          }

          const baskBtn = e.target.closest('[data-bask-lamp]');
          if (baskBtn) { state.baskLampId = baskBtn.dataset.baskLamp; recalcAndRenderAll(true); return; }

          const heaterBtn = e.target.closest('[data-heater-id]');
          if (heaterBtn) { state.heaterId = heaterBtn.dataset.heaterId; recalcAndRenderAll(true); return; }

          const lightBtn = e.target.closest('[data-light-id]');
          if (lightBtn) { state.lightId = lightBtn.dataset.lightId; recalcAndRenderAll(true); return; }

          const co2Btn = e.target.closest('[data-co2-mode]');
          if (co2Btn) { state.co2Mode = co2Btn.dataset.co2Mode; recalcAndRenderAll(true); return; }

          if (e.target.closest('#btnToggleFert')) { state.liquidFert = !state.liquidFert; recalcAndRenderAll(true); return; }

          const waveBtn = e.target.closest('[data-wave-pump]');
          if (waveBtn) { state.wavePumpId = waveBtn.dataset.wavePump; recalcAndRenderAll(true); return; }
          const gearStepBtn = e.target.closest('[data-gear-step]');
          if (gearStepBtn) { state.gearStep = gearStepBtn.dataset.gearStep; renderControlTab(); requestAnimationFrame(() => scrollUnderPinned(document.querySelector('#tabContent .gear-steps'))); return; }
          const gearMore = e.target.closest('[data-gear-more]');
          if (gearMore) { state.gearShowAll = Object.assign({}, state.gearShowAll, { [gearMore.dataset.gearMore]: !state.gearShowAll?.[gearMore.dataset.gearMore] }); renderControlTab(); return; }
          const layoutCatBtn = e.target.closest('[data-layout-cat]');
          if (layoutCatBtn) { state.layoutCat = layoutCatBtn.dataset.layoutCat; renderControlTab(); return; }

          const fishCatBtn = e.target.closest('[data-fish-cat]');
          if (fishCatBtn) { state.fishCat = fishCatBtn.dataset.fishCat; renderControlTab(); return; }

          const layoutDeltaBtn = e.target.closest('[data-layout-delta]');
          if (layoutDeltaBtn) {
            e.stopPropagation();
            const delta = Number(layoutDeltaBtn.dataset.layoutDelta);
            const kind = layoutDeltaBtn.dataset.layoutKind;
            const id = layoutDeltaBtn.dataset.layoutId;
            const beforeN = state.hardscapeItems.length + state.plantItems.length;

            if (kind === 'hardscape') {
              if (delta > 0) { state.hardscapeItems.push({ uid: nextUid('hs'), id, size: state.pickSize[id] || 'M', nx: findFreeNx('hardscape', id, state.pickSize[id] || 'M'), ny: FLOAT_IDS.has(id) ? 0.15 : 0.85 }); state.selectedUid = state.hardscapeItems[state.hardscapeItems.length - 1].uid; }
              else {
                const idx = state.hardscapeItems.findLastIndex(x => x.id === id);
                if (idx >= 0) state.hardscapeItems.splice(idx, 1);
              }
            } else {
              const cur = state.plantCounts[id] || 0;
              const next = Math.max(0, cur + delta);
              state.plantCounts[id] = next;
              if (delta > 0) {
                const def = PLANTS.find(p => p.id === id);
                state.plantItems.push({ uid: nextUid('pl'), id, size: state.pickSize[id] || 'M', nx: findFreeNx('plant', id, state.pickSize[id] || 'M'), ny: def?.zone === 'fl' ? 0.12 : 0.88 }); state.selectedUid = state.plantItems[state.plantItems.length - 1].uid;
              } else if (delta < 0 && cur > 0) {
                const idx = state.plantItems.findLastIndex(x => x.id === id);
                if (idx >= 0) state.plantItems.splice(idx, 1);
              }
            }
            recalcAndRenderAll(true);
            if (state.hardscapeItems.length + state.plantItems.length !== beforeN) notifyLayoutChange(kind, id, delta);
            return;
          }

          const fishSexBtn = e.target.closest('[data-fish-sex]');
          if (fishSexBtn) {
            e.stopPropagation();
            const id = fishSexBtn.dataset.fishId;
            addIndividual(id, fishSexBtn.dataset.fishSex, 0);
            recalcAndRenderAll(true);
            notifyFishChange(id, 1);
            return;
          }
          const fishDeltaBtn = e.target.closest('[data-fish-delta]');
          if (fishDeltaBtn) {
            e.stopPropagation();
            const delta = Number(fishDeltaBtn.dataset.fishDelta);
            const id = fishDeltaBtn.dataset.fishId;
            const before = state.stockCounts[id] || 0;
            state.stockCounts[id] = Math.max(0, before + delta);
            recalcAndRenderAll(true);
            if (state.stockCounts[id] !== before) notifyFishChange(id, delta);
            return;
          }

          const detailCard = e.target.closest('[data-detail-kind]');
          if (detailCard) {
            openDetailModal(detailCard.dataset.detailKind, detailCard.dataset.detailId);
          }
        };
        tabContent.addEventListener('click', handlePanelClick);
        document.getElementById('homeStock').addEventListener('click', (e) => {
          const pick = e.target.closest('[data-hs-pick]');
          if (pick) {
            const [kind, id] = pick.dataset.hsPick.split(':');
            if (kind === 'fish') { state.selectedUid = null; state.selectedFishKey = null; state.selectedFishId = state.selectedFishId === id ? null : id; }
            else {
              const list = kind === 'hardscape' ? state.hardscapeItems : state.plantItems;
              const cur = findPlacedItem(state.selectedUid);
              const same = list.filter(x => x.id === id);
              // tapping again steps through items of the same kind
              const i = cur && cur.id === id ? (same.indexOf(cur) + 1) % same.length : same.length - 1;
              state.selectedFishId = null; state.selectedUid = same[i]?.uid || null;
            }
            renderSelectionBar(); renderHomeStock(true);
            if (window.matchMedia('(min-width: 1100px)').matches === false) document.getElementById('pinnedTankBand')?.scrollIntoView?.({ block: 'nearest' });
            return;
          }
          handlePanelClick(e);
        });
        tankOverview.addEventListener('click', (e) => {
          const b = e.target.closest('[data-ov-go]');
          if (!b) return;   // (the 🔗 share button is handled by the document-level listener)
          document.getElementById('tankInfoModal').classList.remove('open');
          if (b.dataset.ovGo === 'fish') openShop('fish', 'fish'); else openShop('layout', b.dataset.ovGo);
        });

        // Detail modal quantity buttons
        document.getElementById('detailModalBody').addEventListener('click', (e) => {
          const pickBtn = e.target.closest('[data-pick-size]');
          if (pickBtn) {
            state.pickSize[pickBtn.dataset.pickId] = pickBtn.dataset.pickSize;
            openDetailModal(pickBtn.dataset.pickKind || 'hardscape', pickBtn.dataset.pickId);
            renderCatalogList();
            return;
          }
          const mSex = e.target.closest('[data-modal-fish-sex]');
          if (mSex) {
            const id = mSex.dataset.modalFishId;
            addIndividual(id, mSex.dataset.modalFishSex, 0);
            recalcAndRenderAll(true);
            openDetailModal('fish', id);
            notifyFishChange(id, 1);
            return;
          }
          const mFish = e.target.closest('[data-modal-fish-delta]');
          if (mFish) {
            const delta = Number(mFish.dataset.modalFishDelta);
            const id = mFish.dataset.modalFishId;
            const before = state.stockCounts[id] || 0;
            state.stockCounts[id] = Math.max(0, before + delta);
            recalcAndRenderAll(true);
            openDetailModal('fish', id);
            if (state.stockCounts[id] !== before) notifyFishChange(id, delta);
            return;
          }
          const mLay = e.target.closest('[data-modal-layout-delta]');
          if (mLay) {
            const delta = Number(mLay.dataset.modalLayoutDelta);
            const kind = mLay.dataset.modalLayoutKind;
            const id = mLay.dataset.modalLayoutId;
            const beforeN = state.hardscapeItems.length + state.plantItems.length;
            if (kind === 'hardscape') {
              if (delta > 0) { state.hardscapeItems.push({ uid: nextUid('hs'), id, size: state.pickSize[id] || 'M', nx: findFreeNx('hardscape', id, state.pickSize[id] || 'M'), ny: FLOAT_IDS.has(id) ? 0.15 : 0.85 }); state.selectedUid = state.hardscapeItems[state.hardscapeItems.length - 1].uid; }
              else {
                const idx = state.hardscapeItems.findLastIndex(x => x.id === id);
                if (idx >= 0) state.hardscapeItems.splice(idx, 1);
              }
            } else {
              const cur = state.plantCounts[id] || 0;
              const next = Math.max(0, cur + delta);
              state.plantCounts[id] = next;
              if (delta > 0) {
                const def = PLANTS.find(p => p.id === id);
                state.plantItems.push({ uid: nextUid('pl'), id, size: state.pickSize[id] || 'M', nx: findFreeNx('plant', id, state.pickSize[id] || 'M'), ny: def?.zone === 'fl' ? 0.12 : 0.88 }); state.selectedUid = state.plantItems[state.plantItems.length - 1].uid;
              } else if (delta < 0 && cur > 0) {
                const idx = state.plantItems.findLastIndex(x => x.id === id);
                if (idx >= 0) state.plantItems.splice(idx, 1);
              }
            }
            recalcAndRenderAll(true);
            openDetailModal(kind, id);
            if (state.hardscapeItems.length + state.plantItems.length !== beforeN) notifyLayoutChange(kind, id, delta);
          }
        });

        document.getElementById('btnCloseDetailModal').addEventListener('click', () => {
          state.detailOpen = null;
          document.getElementById('detailModal').classList.remove('open');
        });

        const handlePanelInput = (e) => {
          const wpKey = { selWaveSide: 'side', selWaveDepth: 'depth', selWaveAim: 'aim', rngWavePower: 'power' }[e.target.id];
          if (wpKey) {
            state.wavePump = Object.assign({}, state.wavePump, { [wpKey]: wpKey === 'side' ? e.target.value : Number(e.target.value) });
            if (wpKey === 'power') { const t = document.getElementById('txtWavePower'); if (t) t.textContent = `${state.wavePump.power}%`; calculateEcosystem(); updateAllDisplays(); }
            else recalcAndRenderAll(true);
            return;
          }
          if (e.target.id === 'selTankGroup') {
            state.tankGroup = e.target.value;
            if (state.tankGroup === 'custom') { state.tankPresetId = 'custom'; recalcAndRenderAll(true); } else renderControlTab();
            return;
          }
          if (e.target.id === 'selTankSize' && e.target.value) {
            state.tankPresetId = e.target.value; state.tankGroup = TANK_PRESETS.find(x => x.id === state.tankPresetId)?.group || null;
            recalcAndRenderAll(true);
            return;
          }
          if (e.target.id === 'selFishCat') { state.fishCat = e.target.value; renderControlTab(); return; }
          if (e.target.id === 'selLayoutCat') { state.layoutCat = e.target.value; renderControlTab(); return; }
          if (e.target.id === 'inpCustomW') { state.customW = Math.max(10, Number(e.target.value) || 20); recalcAndRenderAll(false); }
          if (e.target.id === 'inpCustomD') { state.customD = Math.max(10, Number(e.target.value) || 15); recalcAndRenderAll(false); }
          if (e.target.id === 'inpCustomH') { state.customH = Math.max(10, Number(e.target.value) || 20); recalcAndRenderAll(false); }
          if (['inpCustomW', 'inpCustomD', 'inpCustomH'].includes(e.target.id)) {
            const adv = document.querySelector('.tank-advice');
            if (adv) adv.outerHTML = renderTankAdviceHTML();
          }
          // Sliders: recalc only while dragging (re-rendering would kill the drag on mobile); full re-render on 'change'
          if (e.target.id === 'rngSubDepth' || e.target.id === 'rngSubSlope') {
            if (e.target.id === 'rngSubDepth') state.substrateDepthCm = Number(e.target.value); else state.substrateSlopeCm = Number(e.target.value);
            recalcAndRenderAll(false);
            const box = document.querySelector('.sub-calc');
            if (box) box.outerHTML = renderSubstrateCalcHTML();
            const lab = e.target.previousElementSibling?.lastElementChild;
            if (lab) lab.textContent = `${e.target.value} cm`;
          }
          if (e.target.id === 'rngWaterLevel') {
            state.waterLevel = Number(e.target.value) / 100;
            recalcAndRenderAll(false);
            const lab = document.getElementById('txtWaterLevel'); if (lab) lab.textContent = `${e.target.value}%`;
          }
          if (e.target.id === 'rngLightBright') { state.lightBrightness = Number(e.target.value); recalcAndRenderAll(false); }
          if (e.target.id === 'rngCo2Bps') { state.co2Bps = Number(e.target.value); recalcAndRenderAll(false); }
          // Search: only refresh the list so the input keeps focus (and Korean IME composition)
          if (e.target.id === 'inpLayoutSearch') { state.layoutSearch = e.target.value; renderCatalogList(); }
          if (e.target.id === 'inpFishSearch') { state.fishSearch = e.target.value; renderCatalogList(); }
        };
        tabContent.addEventListener('input', handlePanelInput);

        tabContent.addEventListener('change', (e) => {
          if (e.target.dataset.canisterIntake) { ensureCanisterPosKey(e.target.dataset.canisterIntake).intake = e.target.value; drawFlowBlueprintDiagram(); }
          if (e.target.dataset.canisterOutflow) { ensureCanisterPosKey(e.target.dataset.canisterOutflow).outflow = e.target.value; drawFlowBlueprintDiagram(); }
          if (e.target.id === 'selSpongePos') { state.filterPositions.sponge_pos = e.target.value; drawFlowBlueprintDiagram(); }
          if (e.target.id === 'selHobPos') { state.filterPositions.hob_pos = e.target.value; drawFlowBlueprintDiagram(); }
          if (e.target.id === 'selInternalPos') { state.filterPositions.internal_pos = e.target.value; drawFlowBlueprintDiagram(); }
          if (e.target.id === 'selOverheadIn') { state.filterPositions.overhead_intake = e.target.value; drawFlowBlueprintDiagram(); }
          if (e.target.id === 'selOverheadOut') { state.filterPositions.overhead_outflow = e.target.value; drawFlowBlueprintDiagram(); }
          if (e.target.id === 'selSumpIn') { state.filterPositions.sump_intake = e.target.value; drawFlowBlueprintDiagram(); }
          if (e.target.id === 'selSumpOut') { state.filterPositions.sump_outflow = e.target.value; drawFlowBlueprintDiagram(); }
          if (['rngSubDepth', 'rngSubSlope', 'rngLightBright', 'rngCo2Bps'].includes(e.target.id)) renderControlTab();
        });

        const toggleTimeBar = (open) => {
          const tb = document.getElementById('timeBar');
          openCarePanel((open === undefined ? tb.hidden : open) ? 'timeBar' : null);
        };
        document.getElementById('btnTimeOpen').addEventListener('click', () => toggleTimeBar());
        document.getElementById('simClock').addEventListener('click', () => toggleTimeBar(true));
        document.getElementById('timeBar').addEventListener('click', (e) => { if (e.target.closest('[data-time-close]')) toggleTimeBar(false); });
        document.getElementById('selPhoto').addEventListener('change', (e) => {
          state.photoStart = Number(e.target.value);
          syncPhoto();
          calculateEcosystem();
          updateAllDisplays();
          showToast(L(`💡 조명이 ${PHOTO_ON}:00에 켜지고 ${PHOTO_OFF}:00에 꺼져요`, `💡 Lights on at ${PHOTO_ON}:00, off at ${PHOTO_OFF}:00`, `💡 照明は${PHOTO_ON}:00に点灯、${PHOTO_OFF}:00に消灯します`), 'ok');
        });
        document.getElementById('btnRealTime').addEventListener('click', () => {
          state.realTime = !state.realTime;
          state.lastRealTs = Date.now();
          if (state.realTime) { state.autoSim = false; reanchorClock(); }
          calculateEcosystem();
          updateAllDisplays();
          showToast(state.realTime ? L('🟢 실시간을 켰어요. 시계에 맞춰 어항 시간이 흘러요', '🟢 Real time on. Tank time now follows the clock', '🟢 リアルタイムをオンにしました') : L('⏸ 실시간을 껐어요. 버튼을 누를 때만 시간이 흘러요', '⏸ Real time off. Time moves only with the buttons', '⏸ リアルタイムをオフにしました'), 'ok');
        });
        document.getElementById('btnRealMode').addEventListener('click', () => {
          state.realMode = !state.realMode;
          calculateEcosystem(); updateAllDisplays();
          showToast(state.realMode ? L('☠️ 현실 모드를 켰어요. 아픈 물고기를 오래 두면 죽을 수 있어요 (꺼 두면 죽지 않아요)', '☠️ Real mode on. Sick fish left untreated can die (turn it off and they never do)', '☠️ リアルモードをオンにしました。病気を放置すると死ぬことがあります') : L('🛡️ 현실 모드를 껐어요. 병이 깊어져도 죽지 않아요', '🛡️ Real mode off. Sick fish won\'t die', '🛡️ リアルモードをオフにしました。死ぬことはありません'), state.realMode ? 'warn' : 'ok');
        });
        document.getElementById('btnBreeding').addEventListener('click', () => {
          state.breeding = state.breeding === false;
          if (!state.breeding) state.fishPreg = {};
          calculateEcosystem(); updateAllDisplays();
          showToast(state.breeding ? L('🐣 번식을 켰어요. 리포트에서 종별 번식 조건을 볼 수 있어요', '🐣 Breeding on. See each species\' conditions in the report', '🐣 繁殖をオンにしました。種ごとの条件はレポートで確認できます') : L('🚫 번식을 껐어요', '🚫 Breeding off', '🚫 繁殖をオフにしました'), 'ok');
        });
        const reportSheet = document.getElementById('reportSheet');
        document.getElementById('btnReport').addEventListener('click', () => { reportSheet.hidden = !reportSheet.hidden; });
        reportSheet.addEventListener('click', (e) => {
          if (e.target.closest('[data-report-close]')) reportSheet.hidden = true;
          if (e.target.closest('[data-ev-more]')) { state._evShow = (state._evShow || 30) + 50; renderEvents(); }
        });
        document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !reportSheet.hidden) reportSheet.hidden = true; });
        document.getElementById('btnResetDay').addEventListener('click', () => {
          const KEYS = ['simDay', 'simHour', 'setupClockH', 'lastRealTs', 'plantItems', 'plantCounts', 'fishAge', 'ammonia', 'nitrite', 'nitrate', 'algaeLevel', 'filterClog', 'detritus', 'stockCounts', 'fishSex', 'fishBorn', 'fishSick', 'fishPreg', 'treatUntil', 'events'];
          const prev = JSON.parse(JSON.stringify(Object.fromEntries(KEYS.map(k => [k, state[k]]))));
          // back to the day the tank was set up: plants to planting size (runner plantlets removed), animals young again, fresh water
          state.plantItems = state.plantItems.filter(it => !it.kid).map(it => Object.assign(it, { gr: 1, rd: 0 }));
          state.plantCounts = {}; state.plantItems.forEach(it => { state.plantCounts[it.id] = (state.plantCounts[it.id] || 0) + 1; });
          Object.keys(state.stockCounts).forEach(sid => compactSpecies(sid, (i, k) => !(k in (state.fishBorn || {}))));   // young born here weren't there on day 1
          state.fishBorn = {}; state.fishSick = {}; state.fishPreg = {}; state.treatUntil = 0;
          state.events = []; state._evCounts = {};   // back to set-up day: the record starts over (undo brings it back)
          Object.keys(state.fishAge || {}).forEach(k => { state.fishAge[k] = 0; });
          state.ammonia = 0; state.nitrite = 0; state.nitrate = 0; state.algaeLevel = 0; state.filterClog = 0; state.detritus = 0;
          markSetup();
          recalcAndRenderAll(true);
          showToast(L('📅 세팅한 날(Day 1)로 돌렸어요 · 수초·생물은 처음 크기로, 수질은 새 물로', '📅 Back to set-up day (Day 1) · plants and animals at starting size, fresh water', '📅 セットした日（Day 1）に戻しました · 水草・生体は最初の大きさ、水質は新しい水に'), 'ok', {
            label: L('되돌리기', 'Undo', '元に戻す'),
            fn: () => { Object.assign(state, prev); evSnap(); recalcAndRenderAll(true); }
          });
        });
        document.querySelectorAll('[data-step]').forEach(btn => {
          btn.addEventListener('click', () => advanceSimulationHours(Number(btn.dataset.step)));
        });

        document.getElementById('btnAutoSim').addEventListener('click', () => {
          state.autoSim = !state.autoSim;
          updateAllDisplays();
        });

        document.getElementById('btnWaterChange').addEventListener('click', doWaterChange50);
        document.getElementById('btnBacteria').addEventListener('click', () => {
          state.cycleMaturity = Math.min(100, state.cycleMaturity + 35);
          state.ammonia = Number((state.ammonia * 0.65).toFixed(3));
          state.nitrite = Number((state.nitrite * 0.65).toFixed(3));
          recalcAndRenderAll(false);
          addLog(t('toastBacteria'), 'toastBacteria');
          showToast(t('toastBacteria'));
        });

        document.getElementById('btnFeed').addEventListener('click', feedFish);
        document.getElementById('btnScrapeAlgae').addEventListener('click', scrapeAlgae);
        document.getElementById('btnTreat').addEventListener('click', () => {
          const S = state.fishSick || {}; const types = [...new Set(Object.values(S).map(x => x.t))];
          if (!types.length) return;
          const prev = { treatUntil: state.treatUntil };
          state.treatUntil = state.simDay + 7;
          addEvent('treat');
          calculateEcosystem(); updateAllDisplays();
          const steps = types.map(tp => ({ ich: L('백점병: 수온을 천천히 28–30°C로 올리고 약을 넣음', 'white spot: heat raised slowly to 28–30°C plus remedy', '白点病：水温をゆっくり28–30°Cに上げて投薬'), fin: L('지느러미 썩음병: 환수 후 항균제 약욕', 'fin rot: water change, then antibacterial bath', '尾ぐされ病：換水後に抗菌剤で薬浴'), fungus: L('솜털병: 격리 후 수생균 약욕', 'fungus: isolated and treated for fungus', '水カビ病：隔離して薬浴') }[tp]));
          showToast(L(`💊 7일 동안 치료해요 · ${steps.join(' / ')}. 실제로는 약 설명서를 따르고, 새우·달팽이·수초가 있으면 격리 수조에서 하세요. (게임용 단순 모델이며 진단이 아니에요)`,
            `💊 Treating for 7 days · ${steps.join(' / ')}. In a real tank follow the label, and treat in a hospital tank if you keep shrimp, snails or plants. (A simple game model, not a diagnosis)`,
            `💊 7日間治療します · ${steps.join(' / ')}。実際は薬の説明書に従い、エビ・貝・水草がいる場合は隔離水槽で。（ゲーム用の簡易モデルで診断ではありません）`), 'ok', { label: L('되돌리기', 'Undo', '元に戻す'), fn: () => { Object.assign(state, prev); calculateEcosystem(); updateAllDisplays(); } });
        });
        document.getElementById('btnFilterClean').addEventListener('click', () => {
          const prev = { filterClog: state.filterClog, cycleMaturity: state.cycleMaturity };
          const clog = Math.round((state.filterClog || 0) * 100);
          state.filterClog = 0;
          state.cycleMaturity = Math.max(0, state.cycleMaturity - (clog >= 30 ? 4 : 1));   // rinsing in tank water keeps most of the bacteria
          calculateEcosystem(); updateAllDisplays();
          showToast(L(`🧰 여과재를 어항 물로 헹궜어요 · 막힘 ${clog}% → 0%, 출수량이 원래대로 돌아왔어요 (수돗물로 헹구면 박테리아가 죽으니 꼭 어항 물로!)`, `🧰 Rinsed the media in tank water · clog ${clog}% → 0%, flow restored (never rinse in tap water — it kills the bacteria)`, `🧰 ろ材を飼育水ですすぎました · 詰まり ${clog}% → 0%、流量が戻りました（水道水ですすぐとバクテリアが死ぬので必ず飼育水で）`), 'ok', {
            label: L('되돌리기', 'Undo', '元に戻す'), fn: () => { Object.assign(state, prev); calculateEcosystem(); updateAllDisplays(); }
          });
        });
        document.getElementById('btnTrim').addEventListener('click', () => {
          const list = plantsNeedingTrim();
          if (!list.length) {
            const grown = state.plantItems.filter(it => (it.gr || 1) > 1.05);
            showToast(grown.length ? L('아직 다듬을 만큼 자란 수초는 없어요. 수초를 탭하면 하나씩 다듬을 수 있어요', 'Nothing needs trimming yet. Tap a plant to trim it individually', 'まだトリミングが必要な水草はありません。水草をタップすると個別に整えられます')
                                   : L('아직 다듬을 수초가 없어요. 시간이 지나면 수초가 자라요', 'Nothing to trim yet. Plants grow as time passes', 'まだトリミングする水草はありません。時間がたつと水草が育ちます'));
            return;
          }
          const snap = trimPlants(list);
          recalcAndRenderAll(false);
          showToast(L(`✂️ 수초 ${list.length}포기를 심었을 때 크기로 다듬었어요`, `✂️ Trimmed ${list.length} plants back to planting size`, `✂️ 水草${list.length}株を植えたときの大きさに整えました`), 'ok', {
            label: L('되돌리기', 'Undo', '元に戻す'),
            fn: () => { snap.forEach(([it, g]) => { it.gr = g; }); recalcAndRenderAll(false); }
          });
        });
        document.getElementById('btnPreview').addEventListener('click', () => {
          const bar = document.getElementById('previewBar');
          openCarePanel(bar.hidden ? 'previewBar' : null);
        });
        document.getElementById('previewBar').addEventListener('click', (e) => {
          const b = e.target.closest('[data-pv-days]');
          if (b) { state.previewDays = Number(b.dataset.pvDays); renderPreviewBar(); return; }
          if (e.target.closest('[data-pv-close]')) { document.getElementById('previewBar').hidden = true; state.previewDays = 0; updateAllDisplays(); }
        });

        // ---- ⛶ full-screen tank view (real full screen where the browser allows it, otherwise a fixed overlay)
        const setTankFull = (on) => {
          if (document.body.classList.contains('tank-full') === on) return;
          document.body.classList.toggle('tank-full', on);
          document.getElementById('btnFullExit').hidden = !on;
          state.selectedUid = null; state.selectedFishId = null; state.selectedFishKey = null; renderSelectionBar();
          try {
            if (on && document.documentElement.requestFullscreen && !document.fullscreenElement) document.documentElement.requestFullscreen({ navigationUI: 'hide' })
              .then(() => screen.orientation?.lock?.('landscape')).then(() => { state._portraitLocked = true; updateTankRot(); }).catch(() => {});
            if (!on) { state._portraitLocked = false; try { screen.orientation?.unlock?.(); } catch (_) {} }
            if (!on && document.fullscreenElement) document.exitFullscreen().catch(() => {});
          } catch (_) {}
          updateTankRot();
        };
        // full screen is viewed wide (landscape): lock the screen where the browser allows it, otherwise a phone held
        // upright shows the tank turned sideways to fill the tall screen (taps are mapped through the turn)
        const updateTankRot = () => {
          const phone = window.matchMedia('(pointer: coarse)').matches && Math.min(innerWidth, innerHeight) <= 600;
          const rot = document.body.classList.contains('tank-full') && phone && innerHeight > innerWidth;   // if the lock took, the screen is already landscape
          document.body.classList.toggle('tank-rot', rot);
        };
        window.addEventListener('resize', updateTankRot);
        window.addEventListener('orientationchange', () => setTimeout(updateTankRot, 150));
        document.getElementById('btnFullTank').addEventListener('click', () => setTankFull(true));
        document.getElementById('btnFullExit').addEventListener('click', () => setTankFull(false));
        document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) setTankFull(false); });
        document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.body.classList.contains('tank-full')) setTankFull(false); });

        // ---- 💡 light quick panel: on/off, brightness and timer right under the tank
        document.getElementById('lightStatusBadge').addEventListener('click', () => {
          if (document.body.classList.contains('in-shop')) {   // while setting up: jump to the light step instead
            state.mainTab = 'gear'; state.gearStep = 'light'; renderControlTab();
            requestAnimationFrame(() => scrollUnderPinned(document.querySelector('#tabContent .gear-steps')));
            return;
          }
          openCarePanel('lightBar');
        });
        document.getElementById('lightBar').addEventListener('click', (e) => {
          if (e.target.closest('[data-light-close]')) openCarePanel(null);
        });
        document.getElementById('lightModeSeg').addEventListener('click', (e) => {
          const m = e.target.closest('[data-light-mode]')?.dataset.lightMode; if (!m) return;
          state.lightForceOn = m === 'on'; state.nightMode = m === 'off';
          recalcAndRenderAll(false);
          showToast(m === 'on' ? L('💡 조명을 직접 켰어요 · 점등 시간과 상관없이 켜져 있어요 (오래 켜 두면 이끼가 늘어요)', '💡 Lights on by hand · they stay on outside the timer (long hours grow algae)', '💡 手動で点灯 · 点灯時間に関係なく点いています（長時間はコケが増えます）')
            : m === 'off' ? L('🌙 조명을 직접 껐어요 · 다시 켤 때까지 꺼져 있어요', '🌙 Lights off by hand · they stay off until you change it', '🌙 手動で消灯 · 変えるまで消えています')
            : L(`⏰ 타이머로 돌아갔어요 · ${PHOTO_ON}:00에 켜지고 ${PHOTO_OFF}:00에 꺼져요`, `⏰ Back on the timer · on at ${PHOTO_ON}:00, off at ${PHOTO_OFF}:00`, `⏰ タイマーに戻しました · ${PHOTO_ON}:00点灯、${PHOTO_OFF}:00消灯`), 'ok');
        });
        document.getElementById('rngLightQuick').addEventListener('input', (e) => {
          state.lightBrightness = Number(e.target.value);
          calculateEcosystem(); updateAllDisplays();
        });
        // remember whether the wiring guide is unfolded (toggle events don't bubble, so listen in the capture phase)
        document.getElementById('tabContent').addEventListener('toggle', (e) => { if (e.target.classList?.contains('wiring-fold')) state.wiringOpen = e.target.open; }, true);
        document.getElementById('btnLightGear').addEventListener('click', () => { openCarePanel(null); openShop('layout', 'gear'); state.gearStep = 'light'; renderControlTab(); });

        document.getElementById('btnToggleGrid').addEventListener('click', (e) => {
          state.showGrid = !state.showGrid;
          e.target.classList.toggle('active', state.showGrid);
          updateAllDisplays();
        });

        document.getElementById('btnZoomIn').addEventListener('click', () => { state.zoom = Math.min(1.8, Number((state.zoom + 0.15).toFixed(2))); updateAllDisplays(); });
        document.getElementById('btnZoomOut').addEventListener('click', () => { state.zoom = Math.max(0.75, Number((state.zoom - 0.15).toFixed(2))); updateAllDisplays(); });
        document.getElementById('btnZoomReset').addEventListener('click', () => { state.zoom = 1.0; updateAllDisplays(); });

        const canvas = document.getElementById('aquariumCanvas');
        const getCanvasXY = (e) => {
          const src = e.touches ? e.touches[0] : e;
          if (document.body.classList.contains('tank-rot')) {   // tank turned +90° on an upright phone
            const r = canvas.getBoundingClientRect(), w = canvas.offsetWidth, h = canvas.offsetHeight;
            const lx = src.clientY - r.top, ly = r.right - src.clientX;
            return { x: (lx - w / 2) / state.zoom + w / 2, y: (ly - h / 2) / state.zoom + h / 2 };
          }
          const rect = canvas.getBoundingClientRect();
          const cx = rect.width / 2;
          const cy = rect.height / 2;
          return { x: (src.clientX - rect.left - cx) / state.zoom + cx, y: (src.clientY - rect.top - cy) / state.zoom + cy };
        };
        const findItemAt = (x, y) => {
          let best = null;
          (state._itemBounds || []).forEach(bd => {
            const pad = 6;
            const q = toItemLocal(bd, x, y);
            if (q.x >= bd.x - pad && q.x <= bd.x + bd.w + pad && q.y >= bd.y - pad && q.y <= bd.y + bd.h + pad) {
              const area = bd.w * bd.h;
              if (!best || area < best.area) best = { uid: bd.uid, area };
            }
          });
          return best ? best.uid : null;
        };

        const findFishAt = (x, y) => {
          let best = null;
          (state._fishHits || []).forEach(h => {
            const d = Math.hypot(x - h.x, y - h.y);
            if (d <= h.r && (!best || d < best.d)) best = { id: h.id, key: h.key, d };
          });
          findFishAt.key = best ? best.key : null;
          return best ? best.id : null;
        };

        const startDrag = (e) => {
          if (state.tankCollapsed) return;
          const { x, y } = getCanvasXY(e);
          // rotate knob of the current selection takes priority
          if (state.selectedUid) {
            const bd = (state._itemBounds || []).find(b => b.uid === state.selectedUid);
            if (bd) {
              const kp = selectionKnobPos(bd);
              const hitR = 16 / (state.zoom || 1);
              if (Math.hypot(x - kp.x, y - kp.y) <= hitR) {
                state.rotatingUid = bd.uid;
                state.draggingUid = null;
                state._rotPivot = { x: bd.pivotX, y: bd.pivotY, a0: Math.atan2(kp.x - bd.pivotX, -(kp.y - bd.pivotY)) - (bd.rot || 0) };
                if (e.cancelable) e.preventDefault();
                return;
              }
            }
          }
          const uid0 = findItemAt(x, y);
          // a fish under the finger wins, unless the tap is on the item that is already selected (so it can still be dragged)
          const fishId = (uid0 && uid0 === state.selectedUid) ? null : findFishAt(x, y);
          if (fishId) {
            state.selectedUid = null; state.draggingUid = null; state.selectedFishId = fishId; state.selectedFishKey = findFishAt.key;
            renderSelectionBar(); renderHomeStock(true);
            return;
          }
          const uid = uid0;
          if (state.selectedFishId) { state.selectedFishId = null; state.selectedFishKey = null; if (!uid) renderSelectionBar(); renderHomeStock(true); }
          if (uid !== state.selectedUid) {
            state.selectedUid = uid;
            renderSelectionBar();
          }
          state.draggingUid = uid;
          if (uid) {
            const pt = getNormalizedPointFromEvent(e);
            const it = findPlacedItem(uid);
            state.dragOffset = { dx: it.nx - pt.nx, dy: it.ny - pt.ny };
          }
        };

        const moveDrag = (e) => {
          if (state.rotatingUid) {
            if (e.cancelable) e.preventDefault();
            const it = findPlacedItem(state.rotatingUid);
            const pv = state._rotPivot;
            if (!it || !pv) return;
            const { x, y } = getCanvasXY(e);
            let deg = (Math.atan2(x - pv.x, -(y - pv.y)) - pv.a0) * 180 / Math.PI;
            deg = normDeg(deg);
            if (Math.abs(deg) <= 4) deg = 0;                // snap upright
            else if (Math.abs(deg % 45) <= 3 || Math.abs(deg % 45) >= 42) deg = Math.round(deg / 45) * 45;  // soft snap to 45°
            it.rot = deg;
            return;
          }
          if (!state.draggingUid) return;
          if (e.cancelable) e.preventDefault();
          const pt = getNormalizedPointFromEvent(e);
          const target = findPlacedItem(state.draggingUid);
          const off = state.dragOffset || { dx: 0, dy: 0 };
          if (target) {
            target.nx = Math.max(0.06, Math.min(0.94, pt.nx + off.dx));
            target.ny = Math.max(0.10, Math.min(0.97, pt.ny + off.dy));
          }
        };

        const endDrag = () => {
          setTimeout(historyCheckpoint, 0);
          if (state.rotatingUid) {
            state.rotatingUid = null;
            state._rotPivot = null;
            renderSelectionBar();
          }
          state.draggingUid = null;
        };

        canvas.addEventListener('mousedown', startDrag);
        document.getElementById('selBar').addEventListener('click', handleSelectionBarClick);
        window.addEventListener('mousemove', moveDrag);
        window.addEventListener('mouseup', endDrag);
        canvas.addEventListener('touchstart', startDrag, { passive: false });
        canvas.addEventListener('touchmove', moveDrag, { passive: false });
        canvas.addEventListener('touchend', endDrag);
        canvas.addEventListener('wheel', (e) => {
          e.preventDefault();
          state.zoom = Math.max(0.75, Math.min(1.8, Number((state.zoom + (e.deltaY < 0 ? 0.1 : -0.1)).toFixed(2))));
          updateAllDisplays();
        }, { passive: false });

        document.getElementById('btnSaveLocal').addEventListener('click', () => {
          if (saveSetupNow()) showToast(t('toastSaved'));
        });
        // auto-save: on/off per browser; while on, changes are written to the same slot as 💾 Save
        document.getElementById('btnAutoSave').addEventListener('click', () => {
          if (autoSaveOn()) {
            setAutoSave(false);
            showToast(L('⟳ 자동 저장을 껐어요. 마지막으로 저장된 세팅은 그대로 남아요', '⟳ Auto-save is off. Your last saved setup stays as it is', '⟳ 自動保存をオフにしました。最後に保存したセットはそのまま残ります'));
          } else {
            document.getElementById('autoSaveBody').innerHTML = autoSaveNotesHTML();
            document.getElementById('autoSaveModal').classList.add('open');
          }
        });
        document.querySelectorAll('[data-lang-pick]').forEach(b => b.addEventListener('click', () => {
          const sel = document.getElementById('selLang');
          if (sel.value === b.dataset.langPick) return;
          sel.value = b.dataset.langPick;
          sel.dispatchEvent(new Event('change', { bubbles: true }));
        }));
        document.getElementById('btnTheme').addEventListener('click', () => setTheme(currentTheme() === 'light' ? 'dark' : 'light', true));
        try {   // follow the device while the user has not picked a theme
          matchMedia('(prefers-color-scheme: light)').addEventListener('change', (e) => {
            let saved = null; try { saved = localStorage.getItem('aq_theme'); } catch (_) {}
            if (saved !== 'light' && saved !== 'dark') setTheme(e.matches ? 'light' : 'dark', false);
          });
        } catch (_) {}
        document.getElementById('btnAutoSaveCancel').addEventListener('click', () => document.getElementById('autoSaveModal').classList.remove('open'));
        document.getElementById('btnAutoSaveOn').addEventListener('click', () => {
          document.getElementById('autoSaveModal').classList.remove('open');
          setAutoSave(true);
          saveSetupNow();
          showToast(L('⟳ 자동 저장을 켰어요. 바꿀 때마다 이 브라우저에 저장돼요', '⟳ Auto-save is on. Changes are saved in this browser as you go', '⟳ 自動保存をオンにしました。変更するたびにこのブラウザに保存されます'), 'ok');
        });
        setInterval(() => { if (autoSaveOn()) saveSetupNow(); }, 4000);
        window.addEventListener('pagehide', () => { if (autoSaveOn()) saveSetupNow(); });
        document.addEventListener('visibilitychange', () => { if (document.hidden && autoSaveOn()) saveSetupNow(); });

        document.getElementById('btnLoadLocal').addEventListener('click', () => {
          try {
            const raw = localStorage.getItem('aquarium_sim_save_v2');
            if (!raw) { showToast(t('toastNoSave')); return; }
            applySavedData(JSON.parse(raw));
            recalcAndRenderAll(true);
            renderLogs();
            showToast(t('toastLoaded'));
          } catch (_) {}
        });


        document.getElementById('btnCloseSummaryModal').addEventListener('click', () => {
          document.getElementById('summaryModal').classList.remove('open');
        });

        document.getElementById('btnCopySummary').addEventListener('click', () => {
          const ta = document.createElement('textarea');
          ta.value = document.getElementById('summaryPre').textContent;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
          showToast(t('toastCopied'));
        });

        document.getElementById('btnResetTank').addEventListener('click', () => {
          const RESET_KEYS = ['hardscapeItems', 'plantCounts', 'plantItems', 'stockCounts', 'fishAge', 'fishSex', 'fishBorn', 'fishSick', 'fishPreg', 'treatUntil', 'events', 'ammonia', 'nitrite', 'nitrate', 'algaeLevel', 'detritus', 'simDay', 'simHour',
            'tankPresetId', 'customW', 'customD', 'customH', 'substrateId', 'substrateDepthCm', 'substrateSlopeCm', 'selectedFilterIds', 'filterPositions', 'heaterId', 'lightId',
            'lightBrightness', 'co2Mode', 'co2Bps', 'airPumpId', 'baskLampId', 'waterLevel', 'liquidFert', 'nightMode', 'lightForceOn', 'zoom', 'wavePumpId', 'wavePump'];
          const snap = JSON.parse(JSON.stringify(Object.fromEntries(RESET_KEYS.map(k => [k, state[k]]))));
          setEmptyTank();
          startDismissed = false;
          syncWiringAuto();
          renderSelectionBar();
          recalcAndRenderAll(true);
          addLog(t('toastReset'), 'toastReset');
          showToast(t('toastReset'), '', {
            label: L('되돌리기', 'Undo', '元に戻す'),
            fn: () => {
              Object.assign(state, snap);
              evSnap(); state._wasEmpty = false;   // an undone reset is the same tank, not a new set-up (keeps its day and record)
              state.pellets = []; state._poops = [];
              recalcAndRenderAll(true);
              renderSelectionBar();
              showToast(L('↩ 초기화 전 상태로 되돌렸습니다', '↩ Tank restored', '↩ リセット前に戻しました'), 'ok');
            }
          });
        });

        window.addEventListener('resize', () => {
          drawFlowBlueprintDiagram();
        });
      }

      // =========================================================================
      // 13. MAIN ANIMATION LOOP & BOOTSTRAP
      // =========================================================================
      let lastTime = 0;
      let autoSimAccum = 0;

      function mainLoop(now) {
        if (!lastTime) lastTime = now;
        const dt = Math.min(3, (now - lastTime) / 16.67);
        lastTime = now;

        if (!mainLoop._rt || now - mainLoop._rt > 15000) { mainLoop._rt = now; try { realTimeTick(); } catch (_) {} }
        if (state.autoSim) {
          autoSimAccum += now - (now - dt * 16.67);
          if (autoSimAccum >= 1200) {
            autoSimAccum = 0;
            advanceSimulationHours(1);
          }
        }

        // schedule first so a single bad frame can never stop the animation
        requestAnimationFrame(mainLoop);
        try {
          updateEntities(dt);
          drawAquarium2DScene();
        } catch (err) {
          if (!mainLoop._warned) { mainLoop._warned = true; console.warn('frame skipped:', err); }
        }
      }

      // Google AdSense: only on a real http(s) site with a configured publisher ID
      function initAds() {
        const client = String(window.ADSENSE_CLIENT || '');
        const slots = window.ADSENSE_SLOTS || {};
        if (!/^ca-pub-\d{10,}$/.test(client) || !/^https?:$/.test(location.protocol)) return;
        const sc = document.createElement('script');
        sc.async = true;
        sc.crossOrigin = 'anonymous';
        sc.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${client}`;
        document.head.appendChild(sc);
        document.querySelectorAll('.ad-slot[data-ad-key]').forEach(box => {
          const slot = String(slots[box.dataset.adKey] || '');
          if (!/^\d{6,}$/.test(slot)) return;
          box.hidden = false;
          box.innerHTML = `<ins class="adsbygoogle" style="display:block" data-ad-client="${client}" data-ad-slot="${slot}" data-ad-format="auto" data-full-width-responsive="true"></ins>`;
          try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (_) {}
        });
      }

      // keep the most recently opened modal above any other open one
      new MutationObserver(muts => {
        muts.forEach(m => {
          const el = m.target;
          if (el.classList.contains('modal-backdrop') && el.classList.contains('open') && !(m.oldValue || '').split(' ').includes('open')) {
            document.querySelectorAll('.modal-backdrop.on-top').forEach(x => x.classList.remove('on-top'));
            el.classList.add('on-top');
          }
        });
      }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true });

      // open with the last saved setup (a ?lang= in the address still wins for the language)
      const SAVE_KEY = 'aquarium_sim_save_v2';
      let lastSavedJson = null;
      function saveSetupNow() {
        try {
          const json = JSON.stringify({
                lang: state.lang, tankPresetId: state.tankPresetId, customW: state.customW, customD: state.customD, customH: state.customH,
                substrateId: state.substrateId, substrateDepthCm: state.substrateDepthCm, substrateSlopeCm: state.substrateSlopeCm, selectedFilterIds: state.selectedFilterIds,
                filterPositions: state.filterPositions, heaterId: state.heaterId, lightId: state.lightId, lightBrightness: state.lightBrightness,
                co2Mode: state.co2Mode, co2Bps: state.co2Bps, airPumpId: state.airPumpId, baskLampId: state.baskLampId, waterLevel: state.waterLevel, liquidFert: state.liquidFert, hardscapeItems: state.hardscapeItems,
                plantCounts: state.plantCounts, plantItems: state.plantItems, stockCounts: state.stockCounts, fishAge: state.fishAge, fishSex: state.fishSex, fishBorn: state.fishBorn, breeding: state.breeding, fishSick: state.fishSick, fishPreg: state.fishPreg, events: state.events, nightMode: state.nightMode, lightForceOn: state.lightForceOn, realMode: state.realMode, treatUntil: state.treatUntil, realTime: state.realTime, lastRealTs: state.lastRealTs, photoStart: state.photoStart, setupClockH: state.setupClockH, filterClog: state.filterClog, wavePumpId: state.wavePumpId, wavePump: state.wavePump,
                ammonia: state.ammonia, nitrite: state.nitrite, nitrate: state.nitrate, algaeLevel: state.algaeLevel, detritus: state.detritus,
                cycleMaturity: state.cycleMaturity, simDay: state.simDay, simHour: state.simHour
              });
          if (json === lastSavedJson) return true;
          localStorage.setItem(SAVE_KEY, json);
          lastSavedJson = json;
          return true;
        } catch (_) { return false; }
      }
      function currentTheme() { return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark'; }
      function updateThemeButton() {
        const b = document.getElementById('btnTheme');
        if (!b) return;
        const light = currentTheme() === 'light';
        b.textContent = light ? '🌙' : '☀️';
        b.title = light ? L('어두운 화면으로', 'Switch to dark theme', 'ダークテーマに切り替え') : L('밝은 화면으로', 'Switch to light theme', 'ライトテーマに切り替え');
        b.setAttribute('aria-label', light ? L('어두운 화면으로', 'Switch to dark theme', 'ダークテーマに切り替え') : L('밝은 화면으로', 'Switch to light theme', 'ライトテーマに切り替え'));
        const meta = document.querySelector('meta[name="theme-color"]');
        if (meta) meta.setAttribute('content', light ? '#eef3f8' : '#040914');
      }
      function setTheme(t, remember) {
        document.documentElement.setAttribute('data-theme', t);
        if (remember) { try { localStorage.setItem('aq_theme', t); } catch (_) {} }
        updateThemeButton();
        try { drawAllThumbnails(); } catch (_) {}
      }
      function autoSaveOn() { try { return localStorage.getItem('aq_autosave') === '1'; } catch (_) { return false; } }
      function setAutoSave(on) {
        try { if (on) localStorage.setItem('aq_autosave', '1'); else localStorage.removeItem('aq_autosave'); } catch (_) {}
        updateAutoSaveButton();
      }
      function updateAutoSaveButton() {
        const b = document.getElementById('btnAutoSave');
        if (!b) return;
        const on = autoSaveOn();
        b.textContent = on ? L('⟳ 자동저장 켬', '⟳ Auto: on', '⟳ 自動: オン') : L('⟳ 자동저장 끔', '⟳ Auto: off', '⟳ 自動: オフ');
        b.title = L('자동 저장', 'Auto-save', '自動保存');
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      }
      function autoSaveNotesHTML() {
        const notes = [
          L('바꿀 때마다 <b>💾 저장과 같은 칸</b>에 덮어써요. 켜기 전에 저장해 둔 세팅은 지금 상태로 바뀌어요.', 'Every change overwrites <b>the same slot as 💾 Save</b>. A setup you saved before turning this on will be replaced by the current one.', '変更のたびに<b>💾 保存と同じ枠</b>に上書きします。オンにする前に保存したセットは今の状態に置き換わります。'),
          L('<b>🔄 초기화</b>를 하면 빈 어항도 그대로 저장돼요. 실수했다면 초기화 직후 뜨는 <b>되돌리기</b>를 눌러 주세요.', '<b>🔄 Reset</b> also saves the empty tank. If it was a mistake, tap <b>Undo</b> on the message that appears right after.', '<b>🔄 初期化</b>すると空の水槽もそのまま保存されます。間違えた場合は直後に出る<b>元に戻す</b>を押してください。'),
          L('<b>이 브라우저에만</b> 저장돼요. 다른 기기·다른 브라우저와는 공유되지 않아요.', 'It is stored <b>only in this browser</b>, not shared with other devices or browsers.', '<b>このブラウザにだけ</b>保存されます。ほかの端末やブラウザとは共有されません。'),
          L('<b>시크릿(비공개) 창</b>이나 <b>방문 기록·사이트 데이터 삭제</b>를 하면 저장한 세팅도 함께 지워져요.', '<b>Private windows</b> and <b>clearing browsing or site data</b> also erase the saved setup.', '<b>シークレットウィンドウ</b>や<b>閲覧履歴・サイトデータの削除</b>で、保存したセットも消えます。'),
          L('다음에 열면 저장된 세팅으로 바로 이어져요. 끄면 그 뒤로는 저장하지 않고, 마지막 저장본은 남아요.', 'Next time, the site opens your saved setup. Turning it off stops saving; the last saved setup stays.', '次に開くと保存したセットから続きます。オフにするとそれ以降は保存せず、最後の保存データは残ります。')
        ];
        return `<ul class="autosave-notes">${notes.map(n => `<li>${n}</li>`).join('')}</ul>`;
      }

      // older saves had no water values: an empty tank then starts clean instead of inheriting the demo defaults
      // =========================================================================
      // 🔗 SHARE LINK — the setup travels in the address (#s=...), nothing is uploaded anywhere
      // =========================================================================
      const SHARE_KEYS = ['tankPresetId', 'customW', 'customD', 'customH', 'substrateId', 'substrateDepthCm', 'substrateSlopeCm', 'selectedFilterIds', 'filterPositions',
        'heaterId', 'lightId', 'lightBrightness', 'co2Mode', 'co2Bps', 'airPumpId', 'baskLampId', 'waterLevel', 'liquidFert', 'stockCounts', 'wavePumpId', 'wavePump'];
      const r3 = (v) => Math.round((v || 0) * 1000) / 1000;
      function buildSharePayload() {
        const o = { v: 1 };
        SHARE_KEYS.forEach(k => { if (state[k] !== undefined) o[k] = state[k]; });
        o.stockCounts = Object.fromEntries(Object.entries(state.stockCounts || {}).filter(([, n]) => n > 0));
        const pack = (it) => { const a = [it.id, it.size || 'M', r3(it.nx), r3(it.ny)]; if (it.rot || it.flip) { a.push(it.rot || 0); if (it.flip) a.push(1); } return a; };
        o.h = state.hardscapeItems.map(pack);
        o.p = state.plantItems.map(pack);
        return o;
      }
      const b64u = {
        enc: (bytes) => { let bin = ''; bytes.forEach(b => { bin += String.fromCharCode(b); }); return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); },
        dec: (str) => { const bin = atob(str.replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(bin, c => c.charCodeAt(0)); }
      };
      async function streamBytes(bytes, Stream) {
        const out = new Response(new Blob([bytes]).stream().pipeThrough(new Stream('deflate-raw')));
        return new Uint8Array(await out.arrayBuffer());
      }
      async function encodeShare(obj) {
        const raw = new TextEncoder().encode(JSON.stringify(obj));
        if (typeof CompressionStream === 'function') { try { return 'z' + b64u.enc(await streamBytes(raw, CompressionStream)); } catch (_) {} }
        return 'j' + b64u.enc(raw);
      }
      async function decodeShare(code) {
        const kind = code[0], bytes = b64u.dec(code.slice(1));
        const raw = kind === 'z' ? await streamBytes(bytes, DecompressionStream) : bytes;
        return JSON.parse(new TextDecoder().decode(raw));
      }
      function shareLinkBase() { return location.protocol === 'file:' ? location.href.split('#')[0].split('?')[0] : `${location.origin}${location.pathname}`; }
      function shareSummary(o) {
        const fish = Object.entries(o.stockCounts || {}).filter(([, n]) => n > 0);
        const nFish = fish.reduce((a, [, n]) => a + n, 0);
        const names = fish.slice(0, 4).map(([id, n]) => `${loc(SPECIES.find(s => s.id === id)?.name).split(' (')[0].split('（')[0]} ${n}`).join(', ');
        const preset = TANK_PRESETS.find(t => t.id === o.tankPresetId);
        const dims = (preset && preset.id !== 'custom') ? `${preset.w}×${preset.d}×${preset.h}cm` : (o.customW ? `${o.customW}×${o.customD}×${o.customH}cm` : '');
        return `${dims ? `📏 ${dims}<br>` : ''}🌿 ${L(`수초 ${(o.p || []).length}포기`, `${(o.p || []).length} plants`, `水草 ${(o.p || []).length}株`)} · 🪨 ${L(`구조물 ${(o.h || []).length}개`, `${(o.h || []).length} decor`, `素材 ${(o.h || []).length}個`)}<br>🐟 ${L(`생물 ${nFish}마리`, `${nFish} animals`, `生体 ${nFish}匹`)}${names ? ` <small>(${names}${fish.length > 4 ? '…' : ''})</small>` : ''}`;
      }
      function applySharePayload(o) {
        const unpack = (prefix) => (a) => { const it = { uid: nextUid(prefix), id: a[0], size: a[1] || 'M', nx: a[2], ny: a[3] }; if (a[4]) it.rot = a[4]; if (a[5]) it.flip = true; return it; };
        setEmptyTank();
        SHARE_KEYS.forEach(k => { if (o[k] !== undefined) state[k] = JSON.parse(JSON.stringify(o[k])); });
        state.hardscapeItems = (o.h || []).filter(a => HARDSCAPES.some(h => h.id === a[0])).map(unpack('hs'));
        state.plantItems = (o.p || []).filter(a => PLANTS.some(p => p.id === a[0])).map(unpack('pl'));
        state.plantCounts = {}; state.plantItems.forEach(it => { state.plantCounts[it.id] = (state.plantCounts[it.id] || 0) + 1; });
        state.stockCounts = Object.fromEntries(Object.entries(o.stockCounts || {}).filter(([id, n]) => n > 0 && SPECIES.some(s => s.id === id)));
        state.cycleMaturity = 100;   // a shared setup opens as a settled (cycled) tank
        state.selectedUid = null; state.selectedFishId = null;
        state.pellets = []; state._poops = [];
        recalcAndRenderAll(true);
      }
      async function openShareModal() {
        const m = document.getElementById('shareModal');
        const body = document.getElementById('shareBody'), acts = document.getElementById('shareActions');
        document.getElementById('txtShareTitle').textContent = L('🔗 세팅 공유', '🔗 Share this setup', '🔗 設定を共有');
        const empty = !state.hardscapeItems.length && !state.plantItems.length && !Object.values(state.stockCounts).some(n => n > 0);
        if (empty) { showToast(L('먼저 수초나 생물을 넣어 어항을 꾸며 주세요', 'Add some plants or livestock first', 'まず水草や生体を入れてください'), 'warn'); return; }
        const payload = buildSharePayload();
        const url = `${shareLinkBase()}#s=${await encodeShare(payload)}`;
        body.innerHTML = `<div class="share-sum">${shareSummary(payload)}</div>
          <input class="share-url" id="shareUrl" readonly value="${url}">
          <p class="share-note">${L('이 링크를 열면 같은 수조·장비·레이아웃·생물 구성이 그대로 열려요. 세팅 정보는 링크 주소 안에만 담기고 서버에 올라가지 않아요. 수질·날짜 같은 진행 상태는 담기지 않아요.', 'Opening this link loads the same tank, equipment, layout and livestock. The setup lives only inside the link and is not uploaded anywhere. Water values and the simulation day are not included.', 'このリンクを開くと、同じ水槽・機材・レイアウト・生体の構成がそのまま開きます。設定はリンクの中だけに入っていて、サーバーには送られません。水質や日付などの進行状況は含まれません。')}</p>`;
        acts.innerHTML = `<button type="button" class="btn btn-sm" data-share-act="close">${L('닫기', 'Close', '閉じる')}</button>
          ${navigator.share ? `<button type="button" class="btn btn-sm" data-share-act="native">📤 ${L('앱으로 보내기', 'Send…', '送る')}</button>` : ''}
          <button type="button" class="btn btn-teal btn-sm" data-share-act="copy">📋 ${L('링크 복사', 'Copy link', 'リンクをコピー')}</button>`;
        m.dataset.mode = 'out'; m._url = url;
        m.classList.add('open');
      }
      function openImportModal(o) {
        const m = document.getElementById('shareModal');
        document.getElementById('txtShareTitle').textContent = L('🔗 공유받은 어항 세팅', '🔗 Shared aquarium setup', '🔗 共有された水槽設定');
        document.getElementById('shareBody').innerHTML = `<div class="share-sum">${shareSummary(o)}</div>
          <p class="share-note">${L('지금 화면의 세팅은 이 세팅으로 바뀌어요. 저장해 둔 세팅은 💾 저장을 누르기 전까지 그대로 남아 있어요.', 'Your current tank on screen will be replaced. Anything you saved stays saved until you press 💾 Save.', '今の画面の設定はこの設定に置き換わります。保存済みの設定は💾保存を押すまでそのまま残ります。')}</p>`;
        document.getElementById('shareActions').innerHTML = `<button type="button" class="btn btn-sm" data-share-act="close">${L('내 세팅 유지', 'Keep mine', '自分の設定のまま')}</button>
          <button type="button" class="btn btn-teal btn-sm" data-share-act="import">${L('이 세팅 열기', 'Open this setup', 'この設定を開く')}</button>`;
        m.dataset.mode = 'in'; m._payload = o;
        m.classList.add('open');
      }
      async function handleSharedLinkOnLoad() {
        const mt = (location.hash || '').match(/[#&]s=([A-Za-z0-9_-]+)/);
        if (!mt) return;
        try { history.replaceState(null, '', location.href.split('#')[0]); } catch (_) {}
        let o = null;
        try { o = await decodeShare(mt[1]); } catch (_) {}
        if (!o || typeof o !== 'object') { showToast(L('공유 링크를 읽지 못했어요. 링크가 잘리지 않았는지 확인해 주세요', 'Could not read the shared link. Check that it was copied in full', '共有リンクを読み込めませんでした。リンクが途中で切れていないか確認してください'), 'warn'); return; }
        const empty = !state.hardscapeItems.length && !state.plantItems.length && !Object.values(state.stockCounts).some(n => n > 0);
        if (empty) { applySharePayload(o); historyCheckpoint(); showToast(L('🔗 공유받은 세팅을 열었어요', '🔗 Opened the shared setup', '🔗 共有された設定を開きました'), 'ok'); }
        else openImportModal(o);
      }
      function bindShare() {
        document.addEventListener('click', (e) => { if (e.target.closest('[data-share-open]')) { document.getElementById('tankInfoModal')?.classList.remove('open'); openShareModal(); } });
        const m = document.getElementById('shareModal');
        m.addEventListener('click', async (e) => {
          if (e.target === m) { m.classList.remove('open'); return; }
          const act = e.target.closest('[data-share-act]')?.dataset.shareAct;
          if (!act) return;
          if (act === 'close') m.classList.remove('open');
          else if (act === 'import') { applySharePayload(m._payload); m.classList.remove('open'); historyCheckpoint(); showToast(L('🔗 공유받은 세팅을 열었어요 · ↶로 되돌릴 수 있어요', '🔗 Opened the shared setup · ↶ to undo', '🔗 共有された設定を開きました · ↶で戻せます'), 'ok'); }
          else if (act === 'native') { try { await navigator.share({ title: L('수조다 어항 세팅', 'Sujoda aquarium setup', 'スジョダの水槽設定'), text: L('내 어항 세팅을 수조다에서 확인해 보세요', 'Have a look at my aquarium setup on Sujoda', 'スジョダで私の水槽設定を見てみてください'), url: m._url }); } catch (_) {} }
          else if (act === 'copy') {
            let ok = false;
            try { await navigator.clipboard.writeText(m._url); ok = true; } catch (_) {}
            if (!ok) { const inp = document.getElementById('shareUrl'); inp.select(); try { ok = document.execCommand('copy'); } catch (_) {} }
            showToast(ok ? L('📋 링크를 복사했어요', '📋 Link copied', '📋 リンクをコピーしました') : L('링크를 길게 눌러 직접 복사해 주세요', 'Long-press the link to copy it', 'リンクを長押ししてコピーしてください'), ok ? 'ok' : 'warn');
          }
        });
      }

      // 📅 future preview: shows the tank N days ahead with the current light / CO₂ / fertiliser, without changing anything
      function renderPreviewBar() {
        const bar = document.getElementById('previewBar');
        if (!bar || bar.hidden) return;
        const d = state.previewDays || 0;
        const steps = [[0, L('지금', 'Now', '今')], [7, L('1주', '1 wk', '1週')], [30, L('1개월', '1 mo', '1か月')], [90, L('3개월', '3 mo', '3か月')], [180, L('6개월', '6 mo', '6か月')]];
        const plants = state.plantItems.length;
        const pl = d ? previewPlants(d) : state.plantItems;
        const orig = pl.filter(it => !String(it.uid).startsWith('pv_'));
        const avg = plants ? Math.round(orig.reduce((a, it) => a + (it.gr || 1), 0) / Math.max(1, orig.length) * 100) : 0;
        const trim = plantsNeedingTrim(pl).length;
        const cover = Math.round(floatingCover(pl) * 100);
        const newKids = pl.length - state.plantItems.length;
        const hasFloat = state.plantItems.some(it => plantDef(it.id)?.zone === 'fl');
        const slow = state.plantItems.filter(it => plantGrowthPerDay(plantDef(it.id), 0) < GROW_BASE[growClass(it.id)] * 0.45).length;
        const lines = [];
        if (plants) lines.push(`🌿 ${L(`수초 평균 크기 ${avg}% (심었을 때 100%)`, `Average plant size ${avg}% (100% = as planted)`, `水草の平均サイズ ${avg}%（植えたとき100%）`)}`);
        if (newKids > 0) lines.push(`🌱 ${L(`런너로 새로 생긴 포기 ${newKids}개`, `${newKids} new plantlets from runners`, `ランナーで増えた株 ${newKids}株`)}`);
        if (plants) lines.push(trim ? `✂️ ${L(`트리밍이 필요한 수초 ${trim}포기`, `${trim} plants will need trimming`, `トリミングが必要な水草 ${trim}株`)}` : `✅ ${L('트리밍이 필요한 수초 없음', 'No plants need trimming', 'トリミングが必要な水草なし')}`);
        if (hasFloat) lines.push(`🪷 ${L(`부상 수초가 수면의 ${cover}%를 덮음`, `Floating plants cover ${cover}% of the surface`, `浮き草が水面の${cover}%を覆う`)}${cover > 60 ? L(' → 아래 수초가 그늘져 덜 자라요', ' → plants below get shaded', ' → 下の水草が日陰になります') : ''}`);
        if (slow) lines.push(`🐢 ${L(`빛·CO₂가 부족해 거의 자라지 않는 수초 ${slow}포기`, `${slow} plants barely grow (light or CO₂ too low)`, `光やCO₂不足でほとんど育たない水草 ${slow}株`)}`);
        if (Object.values(state.stockCounts).some(n => n > 0)) {
          const now = state.computed.stockingPct, then = stockingAt(d), adult = state.computed.stockingPctAdult;
          lines.push(`🐟 ${L(`수용률 지금 ${now}%`, `Stocking now ${now}%`, `収容率 今 ${now}%`)}${d ? ` → ${then}%` : ''} · ${L(`다 자라면 ${adult}%`, `full-grown ${adult}%`, `成長後 ${adult}%`)}${adult > 100 ? ' ⚠️' : ''}`);
        }
        if (!plants && !lines.length) lines.push(L('수초나 생물을 넣으면 자라는 모습을 미리 볼 수 있어요.', 'Add plants or livestock to see how they grow.', '水草や生体を入れると育つ様子を確認できます。'));
        bar.innerHTML = `<div class="photo-bar-head"><b>📅 ${L('미래 미리보기', 'Future preview', '未来プレビュー')}${d ? ` · ${steps.find(x => x[0] === d)?.[1]} ${L('후', 'later', '後')}` : ''}</b><button type="button" class="sel-btn" data-pv-close="1" aria-label="close">✕</button></div>
          <div class="pv-steps">${steps.map(([n, lb]) => `<button type="button" data-pv-days="${n}" class="${n === d ? 'on' : ''}">${lb}</button>`).join('')}</div>
          <div class="pv-sum">${lines.join('<br>')}</div>
          <div class="pv-note">${L('지금의 조명·CO₂·비료를 그대로 둘 때의 추정이에요. 미리보기는 실제 어항을 바꾸지 않아요.', 'An estimate with the current light, CO₂ and fertiliser. Previewing does not change your tank.', '今の照明・CO₂・肥料のままの場合の推定です。プレビューは実際の水槽を変えません。')}</div>`;
      }

      function applySavedData(data) {
        Object.assign(state, data);
        if (!data.fishAge) { state.fishAge = {}; state._legacyAdult = true; }
        if (data.setupClockH == null) state.setupClockH = 0;   // older saves: tank hour = light hour
        syncPhoto();   // saves from before growth: keep those animals full-grown
        if (!('nitrate' in data)) {
          const empty = !(data.hardscapeItems || []).length && !(data.plantItems || []).length && !Object.values(data.stockCounts || {}).some(n => n > 0);
          if (empty) { state.detritus = 0; state.ammonia = 0; state.nitrite = 0; state.nitrate = 0; state.algaeLevel = 0; state.cycleMaturity = 100; state.simDay = 1; state.simHour = 0; }
        }
      }
      function restoreSavedSetup() {
        try {
          const raw = localStorage.getItem('aquarium_sim_save_v2');
          if (!raw) return false;
          const data = JSON.parse(raw);
          const urlLang = new URLSearchParams(location.search).get('lang');
          let prefLang = null; try { prefLang = localStorage.getItem('aq_lang'); } catch (_) {}
          if (['ko', 'en', 'ja'].includes(urlLang) || ['ko', 'en', 'ja'].includes(prefLang)) delete data.lang;
          applySavedData(data);
          return true;
        } catch (_) { return false; }
      }

      window.addEventListener('load', () => {
        try { initAds(); } catch (_) {}
        const restored = restoreSavedSetup();
        if (!restored) { setEmptyTank(); state.cycleMaturity = 100; }
        bindEvents();
        bindShare();
        document.getElementById('startOverlay').addEventListener('click', handleStartOverlayClick);
        document.getElementById('shopView').addEventListener('click', handleGuideClick);
        recalcAndRenderAll(true);
        renderLogs();
        if (restored) { try { catchUpRealTime(); recalcAndRenderAll(false); } catch (_) {} }
        historyCheckpoint();
        const shared = /[#&]s=/.test(location.hash || '');
        if (shared) handleSharedLinkOnLoad();
        if (restored && !shared) setTimeout(() => showToast(L('📂 저장해 둔 세팅으로 열었어요', '📂 Opened your saved setup', '📂 保存した設定で開きました'), 'ok'), 400);
        requestAnimationFrame(mainLoop);
      });
    })();
  