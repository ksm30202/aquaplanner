// app/features/tools.js — Practical fishkeeper toolkit:
// 1) Reverse tankmate recommender (live compatibility & headroom aware)
// 2) Tank total weight & furniture-load safety calculator + substrate bag summary
// 3) Salt bath / liquid dosing + water-change temperature drop & TDS dilution calculators
// 4) Symptom-based emergency troubleshooting guide linked to editorial articles
(function (SJ) {
  'use strict';
  const {
    state, L, loc, SPECIES, HARDSCAPES, BASK_IDS, getTankDims, getSubstrate, getLight,
    substrateCalc, checkSpeciesCompat, isInvert,
    historyCheckpoint, showToast, addLog, notifyFishChange,
  } = SJ;
  const isTurtleSp = (s) => !!(s && s.cat === 'turtle');
  const hasBaskSpot = () => (state.hardscapeItems || []).some(it => BASK_IDS.has(it.id));

  const esc = (v) => String(v ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const r1 = (v) => Math.round((Number(v) || 0) * 10) / 10;
  const pagePrefix = () => (state.lang === 'ko' ? '' : `${state.lang}/`);

  // =========================================================================
  // 1. TANK TOTAL WEIGHT & FURNITURE SAFETY CALCULATOR
  // =========================================================================
  function calcTankWeight() {
    const dims = getTankDims();
    const c = state.computed || {};
    const tMm = dims.w >= 150 ? 12 : dims.w >= 120 ? 10 : dims.w >= 75 ? 8 : dims.w >= 55 ? 6 : 5;
    // 5 glass panes (bottom + 2 front/back + 2 left/right), density ~2.5 kg/L
    const areaCm2 = dims.w * dims.d + 2 * dims.w * dims.h + 2 * dims.d * dims.h;
    const glassKg = (areaCm2 * (tMm / 10) / 1000) * 2.5;
    const waterKg = Math.max(0, Number(c.netL) || 0);

    const sub = getSubstrate();
    const sc = substrateCalc();
    let subKg = 0;
    if (sub && sub.id !== 'bare') {
      const subVolL = sc ? sc.volL : (dims.w * dims.d * (state.substrateDepthCm || 0) / 1000);
      const density = (sub.id === 'aquasoil' || sub.id === 'akadama') ? 0.85 : 1.55;
      subKg = Math.max(0, subVolL * density);
    }

    let decorKg = 0;
    for (const it of (state.hardscapeItems || [])) {
      const def = HARDSCAPES.find(h => h.id === it.id);
      if (!def) continue;
      const mult = it.size === 'L' ? 1.45 : it.size === 'S' ? 0.65 : 1;
      const dens = def.cat === 'stone' ? 2.5 : def.cat === 'wood' ? 0.9 : 1.4;
      decorKg += (def.volL || 1) * mult * dens;
    }
    const gearKg = (state.selectedFilterIds || []).length * 0.8 + (getLight().id !== 'off' ? 0.6 : 0) + (state.heaterId && state.heaterId !== 'none' ? 0.3 : 0);
    const totalKg = glassKg + waterKg + subKg + decorKg + gearKg;

    let level = 'ok', advice;
    if (totalKg <= 25) {
      level = 'ok';
      advice = L('튼튼한 일반 책상이나 선반에 올릴 수 있어요. 방수 매트만 깔아 주세요.', 'Fine for most sturdy desks or shelves; use a levelling mat underneath.', '丈夫な机や棚に置けます。下に水槽マットを敷いてください。');
    } else if (totalKg <= 55) {
      level = 'info';
      advice = L('성인 한 명에 가까운 무게예요. 원목·철제 가구를 권하고, 얇은 합판·MDF 서랍장은 피하세요.', 'Heavy for flat-pack furniture; use solid wood, steel, or an aquarium stand.', 'かなり重いので無垢材やスチールラックを推奨。薄い合板・MDF家具は避けてください。');
    } else if (totalKg <= 110) {
      level = 'warn';
      advice = L('일반 가구는 시간이 지나며 휘거나 무너질 수 있어요. 전용 어항 받침대·철제 축양장을 권해요.', 'Ordinary furniture can sag or fail over time. Use a dedicated aquarium stand.', '一般家具はたわみ・破損の危険があります。専用の水槽台をおすすめします。');
    } else {
      level = 'bad';
      advice = L('매우 무거운 대형 수조예요. 하중 인증을 받은 전용 받침대와 바닥 수평 확인이 필수예요.', 'Very heavy setup — a weight-rated aquarium stand and level floor check are essential.', '非常に重い大型水槽です。耐荷重を確認した専用水槽台と床の水平確認が必須です。');
    }

    return {
      glassMm: tMm,
      glassKg: r1(glassKg),
      waterKg: r1(waterKg),
      subKg: r1(subKg),
      decorKg: r1(decorKg + gearKg),
      totalKg: r1(totalKg),
      level,
      advice,
      subCalc: sc,
    };
  }

  function renderTankWeightBox() {
    const box = document.getElementById('tankWeightBox');
    if (!box) return;
    const w = calcTankWeight();
    const sc = w.subCalc;
    const bagTxt = sc && sc.plan
      ? `${sc.plan.plan.map(([sz, n]) => `${sz}${sc.cfg.unit}×${n}`).join(' + ')} (${r1(sc.plan.total)}${sc.cfg.unit})`
      : '';
    box.innerHTML = `<div class="wt-card wt-${w.level}">
      <div class="wt-head">
        <span>⚖️ ${L('예상 총 무게 (가구 하중)', 'Estimated total weight', '予想総重量（設置耐荷重）')}</span>
        <strong>${typeof SJ.fmtKg === 'function' ? SJ.fmtKg(w.totalKg) : `${w.totalKg.toLocaleString()} kg`}</strong>
      </div>
      <div class="wt-parts">
        <span>💧 ${L('물', 'Water', '水')} ${w.waterKg}kg</span>
        <span>🪟 ${L('유리', 'Glass', 'ガラス')}(${w.glassMm}T) ${w.glassKg}kg</span>
        <span>🟫 ${L('바닥재', 'Substrate', '底床')} ${w.subKg}kg${bagTxt ? ` · ${esc(bagTxt)}` : ''}</span>
        <span>🪨 ${L('구조물·장비', 'Decor & gear', '素材・機材')} ${w.decorKg}kg</span>
      </div>
      <p class="wt-advice">${esc(w.advice)}</p>
    </div>`;
  }

  // =========================================================================
  // 2. REVERSE TANKMATE RECOMMENDER (LIVE COMPATIBILITY & HEADROOM)
  // =========================================================================
  const ALGAE_IDS = new Set(['tr_otocinclus', 'tr_ancistrus', 'tr_clown_pleco', 'tr_hillstream', 'tr_siamese_algae', 'sh_amano', 'sh_cherry', 'sh_yellow', 'sh_blue_velvet', 'sh_crs', 'sh_blue_bolt', 'sh_pinocchio', 'kr_shrimp', 'sn_nerite', 'sn_horned', 'sn_apple', 'kr_marsh_snail', 'kr_apple_snail']);
  const BOTTOM_SHAPES = new Set(['cory', 'loach', 'weatherloach', 'gudgeon', 'goby', 'catfish', 'sleeper', 'pleco']);

  function recommendTankmates(limitPerRole = 4) {
    const c = state.computed || {};
    const curTemp = Number(c.temp) || 24;
    const usedAdultPct = Number(c.stockingPctAdult) || 0;
    const remainPct = Math.max(0, 90 - usedAdultPct);
    const cap = Math.max(10, Number(c.effectiveCapacity) || 30);
    const allowTurtle = hasBaskSpot() || Object.entries(state.stockCounts || {}).some(([id, n]) => n > 0 && isTurtleSp(SPECIES.find(s => s.id === id)));

    const groups = { swim: [], bottom: [], algae: [] };
    if (remainPct < 4) {
      return { groups, remainPct: Math.round(remainPct), usedAdultPct: Math.round(usedAdultPct), full: true };
    }

    for (const sp of SPECIES) {
      if ((state.stockCounts?.[sp.id] || 0) > 0) continue;
      if (isTurtleSp(sp) && !allowTurtle) continue;
      const compat = checkSpeciesCompat(sp);
      if (!compat || compat.level !== 'ok') continue;

      const bio = Math.max(0.4, Number(sp.bioLoad) || 1.5);
      const maxFit = Math.floor(((remainPct / 100) * cap) / bio);
      const minNeed = sp.schooling ? 5 : 1;
      if (maxFit < minNeed) continue;

      const recCount = sp.schooling
        ? Math.min(maxFit, Math.max(5, Math.min(8, maxFit)))
        : (isInvert(sp) ? Math.min(maxFit, 5) : Math.min(maxFit, 2));

      const tempMid = (sp.temp[0] + sp.temp[1]) / 2;
      const score = Math.abs(tempMid - curTemp) * 2 + (sp.sizeCm > 10 ? 4 : 0) + (sp.cat === 'world' ? 2 : 0);

      const entry = { sp, recCount, score };
      if (ALGAE_IDS.has(sp.id) || (isInvert(sp) && sp.shape !== 'crayfish') || sp.diet === 'herbivore') {
        groups.algae.push(entry);
      } else if (BOTTOM_SHAPES.has(sp.shape)) {
        groups.bottom.push(entry);
      } else {
        groups.swim.push(entry);
      }
    }

    for (const k of ['swim', 'bottom', 'algae']) {
      groups[k].sort((a, b) => a.score - b.score || a.sp.sizeCm - b.sp.sizeCm);
      groups[k] = groups[k].slice(0, limitPerRole);
    }

    return { groups, remainPct: Math.round(remainPct), usedAdultPct: Math.round(usedAdultPct), full: false };
  }

  // =========================================================================
  // 3. PRACTICAL CALCULATORS (SALT BATH / DOSING / WATER-CHANGE TEMP & TDS)
  // =========================================================================
  function calcSaltDose(liters, pct) {
    const Ltr = Math.max(0, Number(liters) || 0);
    const P = Math.max(0, Math.min(1, Number(pct) || 0));
    const grams = r1(Ltr * P * 10);
    const tsp = r1(grams / 5);
    const tbsp = r1(grams / 15);

    const warnings = [];
    const present = Object.entries(state.stockCounts || {}).filter(([, n]) => n > 0).map(([id]) => SPECIES.find(s => s.id === id)).filter(Boolean);
    if (present.some(isInvert)) {
      warnings.push(L('🦐 현재 어항에 새우·달팽이가 있어요. 소금욕이나 구리 성분 약품은 치명적이니 별도 격리항에서 약욕하세요.', '🦐 Shrimp or snails are in this tank. Salt or copper meds can be fatal — treat in a separate quarantine tank.', '🦐 エビ・貝が入っています。塩浴や銅成分の薬は致命的なため、別の隔離水槽で行ってください。'));
    }
    if (present.some(s => ['cory', 'loach', 'weatherloach', 'pleco', 'catfish'].includes(s.shape))) {
      warnings.push(L('🐟 코리도라스·안시·미꾸리류는 소금에 민감해요. 본항 투여는 0.1% 이하로 낮추거나 격리항을 쓰세요.', '🐟 Corydoras, loaches and plecos are salt-sensitive. Keep main-tank salt ≤0.1% or use a hospital tank.', '🐟 コリドラス・プレコ・ドジョウ類は塩分に敏感です。0.1%以下にするか隔離水槽を使ってください。'));
    }
    if ((state.plantItems || []).length > 0 && P >= 0.3) {
      warnings.push(L('🌿 수초가 있는 어항에 0.3% 이상 소금을 넣으면 수초가 녹을 수 있어요. 환수통·격리항에서 약욕하는 편이 안전해요.', '🌿 Salt at 0.3%+ can melt live plants. Treating in a separate bucket or quarantine tank is safer.', '🌿 水草水槽に0.3%以上の塩を入れると水草が傷みます。別容器での塩浴が安全です。'));
    }
    return { liters: r1(Ltr), pct: P, grams, tsp, tbsp, warnings };
  }

  function calcLiquidDose(liters, mlPerUnit, unitLiters) {
    const Ltr = Math.max(0, Number(liters) || 0);
    const rate = Math.max(0, Number(mlPerUnit) || 0);
    const unit = Math.max(1, Number(unitLiters) || 10);
    const ml = Math.round((Ltr / unit) * rate * 100) / 100;
    const drops = Math.round(ml * 20);
    return { ml, drops };
  }

  function calcWaterChangeTemp(tankC, newC, pct) {
    const t0 = Number(tankC), t1 = Number(newC), p = Math.max(0, Math.min(100, Number(pct) || 0)) / 100;
    const afterC = r1(t0 * (1 - p) + t1 * p);
    const deltaC = r1(afterC - t0);
    const absD = Math.abs(deltaC);
    const level = absD <= 1.5 ? 'ok' : absD <= 3.0 ? 'warn' : 'bad';
    const note = level === 'ok'
      ? L('안전한 수온 변화 범위(±1.5°C 이내)예요.', 'Within a safe temperature swing (±1.5°C).', '安全な水温変化の範囲（±1.5°C以内）です。')
      : level === 'warn'
        ? L('수온 차가 조금 커요. 천천히 붓거나 미지근한 물을 살짝 섞어 1.5°C 이내로 맞춰 주세요.', 'Noticeable swing — pour slowly or temper the new water within 1.5°C.', '水温差がやや大きめです。ぬるま湯を足して±1.5°C以内に合わせてください。')
        : L('수온 쇼크·백점병 위험이 높아요! 반드시 온수를 섞어 어항 수온과 ±1~2°C 이내로 맞춘 뒤 환수하세요.', 'High shock / ich risk! Always temper the new water within 1–2°C of the tank first.', '温度ショック・白点病の危険が高いです！必ず水温を±1〜2°C以内に合わせてから換水してください。');
    return { afterC, deltaC, level, note };
  }

  function calcTdsMix(curTds, targetTds, newTds, liters) {
    const cur = Number(curTds), tgt = Number(targetTds), nw = Number(newTds), Ltr = Math.max(1, Number(liters) || 50);
    if (!Number.isFinite(cur) || !Number.isFinite(tgt) || !Number.isFinite(nw) || cur === nw) {
      return { ok: false, reason: L('현재 TDS와 새 물 TDS가 달라야 계산할 수 있어요.', 'Current and new water TDS must differ.', '現在のTDSと新しい水のTDSが異なる必要があります。') };
    }
    const frac = (tgt - cur) / (nw - cur);
    if (frac <= 0) {
      return { ok: false, reason: L('목표 TDS가 이미 현재 값보다 반대 방향이에요.', 'Target TDS is in the opposite direction of the new water.', '目標TDSが新しい水と逆方向です。') };
    }
    if (frac >= 1) {
      return { ok: false, reason: L('새 물의 TDS로는 목표치에 도달할 수 없어요 (새 물이 목표보다 더 낮거나 높아야 해요).', 'New water cannot reach that target TDS.', 'この新しい水のTDSでは目標値に届きません。') };
    }
    const pct = r1(frac * 100);
    const changeL = r1(Ltr * frac);
    const safeSteps = pct > 30 ? Math.ceil(Math.log(1 - frac) / Math.log(0.7)) : 1;
    return { ok: true, pct, changeL, safeSteps };
  }

  // =========================================================================
  // 4. SYMPTOM-BASED EMERGENCY TROUBLESHOOTER
  // =========================================================================
  const SYMPTOMS = [
    {
      id: 'gasp', icon: '😮',
      title: { ko: '물고기가 수면에서 뻐끔거려요', en: 'Fish gasping at the surface', ja: '魚が水面でパクパクしている' },
      causes: {
        ko: ['용존산소 부족 (고수온·수면 정체·과밀)', '암모니아·아질산 중독 (물잡이 미완성·여과력 저하)', 'CO₂ 과다 투입 (조명 꺼진 뒤에도 계속 들어감)'],
        en: ['Low dissolved oxygen (warm water, still surface, crowding)', 'Ammonia or nitrite poisoning (incomplete cycle or weak filtration)', 'Excess CO₂ (still running with lights off)'],
        ja: ['酸欠（高水温・水面の動き不足・過密）', 'アンモニア・亜硝酸中毒（立ち上げ不足・ろ過低下）', 'CO₂の過剰添加（消灯後も止め忘れ）'],
      },
      actions: {
        ko: ['에어스톤·기포기를 즉시 켜거나 여과기 출수구로 수면을 세게 흔들어 주세요.', 'CO₂를 사용 중이면 즉시 잠그고, 수온이 28°C 넘으면 히터를 확인하세요.', '염소제거제를 탄 비슷한 수온의 물로 30~40% 즉시 부분 환수하세요.'],
        en: ['Turn on an air stone right away or agitate the surface with the filter outflow.', 'Shut off CO₂ immediately and check the thermometer for heater failure.', 'Do an immediate 30–40% temperature-matched water change with dechlorinator.'],
        ja: ['エアレーションをすぐ強めるか、フィルター排水で水面を揺らしてください。', 'CO₂添加中なら即停止し、ヒーター異常による高水温を確認します。', 'カルキ抜きした同水温の水で30〜40%すぐ換水してください。'],
      },
      article: 'article-cycle.html',
      articleLabel: { ko: '물잡이와 질소 사이클 가이드', en: 'Cycling & nitrogen cycle guide', ja: '立ち上げと窒素サイクルガイド' },
    },
    {
      id: 'cloudy', icon: '🌫️',
      title: { ko: '물이 갑자기 뿌옇게(백탁) 변했어요', en: 'Water suddenly turned cloudy/milky', ja: '水が急に白濁した' },
      causes: {
        ko: ['세팅 초기·여과재 세척 후 박테리아 급증(박테리아 블룸)', '먹이 과다 또는 바닥재 분진 부유'],
        en: ['Bacterial bloom in a new tank or after over-cleaning filter media', 'Overfeeding or stirred-up substrate dust'],
        ja: ['立ち上げ初期・ろ材洗浄後のバクテリアブルーム', '餌の与えすぎ・底床の濁り'],
      },
      actions: {
        ko: ['2~3일간 먹이를 끊거나 절반 이하로 줄여 주세요.', '수돗물로 여과재를 씻지 마세요. 암모니아·아질산 수치가 높을 때만 30% 환수합니다.', '산소가 빠르게 소비되므로 기포기(에어레이션)를 켜 두면 안전합니다.'],
        en: ['Fast the fish for 2–3 days or cut feeding in half.', 'Do not rinse filter media under tap water; only change 30% if NH₃/NO₂ reads above 0.', 'Keep strong surface aeration running while the bloom clears.'],
        ja: ['2〜3日絶食するか餌を半分以下に減らしてください。', 'ろ材を水道水で洗わず、アンモニア・亜硝酸が出ている時だけ30%換水します。', '酸素消費が増えるためエアレーションを強めておきます。'],
      },
      article: 'article-cloudy-water.html',
      articleLabel: { ko: '어항 물 백탁·녹조 원인별 해결법', en: 'Cloudy water causes & fixes', ja: '白濁・アオコの原因と対策' },
    },
    {
      id: 'algae', icon: '🟢',
      title: { ko: '녹조·붓이끼·갈색 이끼가 번졌어요', en: 'Green water, BBA or brown algae outbreak', ja: 'コケ（茶ゴケ・黒ヒゲ・アオコ）が増えた' },
      causes: {
        ko: ['조명 시간 과다(하루 9시간 이상) 또는 직사광선 유입', '환수 부족·먹이 과다로 인한 질산염·인산염 축적'],
        en: ['Photoperiod too long (>8–9 h/day) or direct sunlight hitting the tank', 'Excess nitrates/phosphates from overfeeding or skipped water changes'],
        ja: ['点灯時間が長すぎる（9時間以上）または直射日光', '換水不足・給餌過多による硝酸塩・リン酸塩の蓄積'],
      },
      actions: {
        ko: ['조명을 타이머로 하루 6~7시간으로 줄이고, 창가 직사광선을 가려 주세요.', '유리면·장식 이끼를 긁어낸 직후 30~40% 환수로 포자를 함께 빼냅니다.', '오토싱·야마토 새우·생이새우 등 이끼 청소부 합사를 검토하세요.'],
        en: ['Put the light on a 6–7 h timer and block any direct sunlight.', 'Scrape glass and siphon out loose algae during a 30–40% water change.', 'Consider compatible algae eaters such as Amano shrimp or otocinclus.'],
        ja: ['タイマーで点灯を1日6〜7時間に短縮し、直射日光を遮ります。', 'コケを落とした直後に30〜40%換水して胞子を吸い出します。', 'ヤマトヌマエビやオトシンクルスなどのコケ取り生体も有効です。'],
      },
      article: 'article-algae.html',
      articleLabel: { ko: '어항 이끼 원인별 제거 가이드', en: 'Algae control guide', ja: 'コケ対策ガイド' },
    },
    {
      id: 'ich', icon: '⚪',
      title: { ko: '몸에 흰 점(소금 뿌린 듯)이나 솜털이 보여요', en: 'White spots or cottony fuzz on fish', ja: '体に白い点や綿のようなものが付いた' },
      causes: {
        ko: ['백점병 — 환수 수온 급변, 새 물고기 검역 없이 투입, 히터 고장', '수생균(곰팡이) — 상처나 수질 악화로 2차 감염'],
        en: ['Ich (white spot) — temperature shock during water changes or unquarantined new fish', 'Fungal infection — secondary growth on fin/skin injuries in poor water'],
        ja: ['白点病 — 換水時の水温急変や新魚からの持ち込み', '水カビ病 — 傷や水質悪化による二次感染'],
      },
      actions: {
        ko: ['수온을 하루 1~2°C씩 천천히 28°C 안팎까지 올려 주세요(냉수어·새우 제외).', '위 "💊 소금욕·수온·TDS" 탭에서 실수량에 맞는 0.3% 소금욕 또는 전용 약품 용량을 계산하세요.', '수초·새우·코리도라스가 있으면 본항 대신 격리항에서 약욕하는 것이 안전합니다.'],
        en: ['Raise temperature gently (1–2°C/day) toward ~28°C if all species tolerate it.', 'Use the Dosing tab above to calculate a 0.3% salt bath or dedicated ich medication.', 'Quarantine before medicating if the tank has shrimp, snails, plants or scaleless fish.'],
        ja: ['対応魚種であれば1日1〜2°Cずつ28°C前後までゆっくり加温します。', '上の「塩浴・計算」タブで実水量に合う0.3%塩浴や専用薬の量を計算してください。', 'エビ・水草・コリドラスがいる場合は隔離容器での治療が安全です。'],
      },
      article: 'article-disease.html',
      articleLabel: { ko: '물고기 질병 증상·성분별 치료 가이드', en: 'Fish disease & medication guide', ja: '魚の病気と薬ガイド' },
    },
    {
      id: 'plant_melt', icon: '🍂',
      title: { ko: '수초 잎이 녹거나 구멍이 뚫려요', en: 'Plant leaves melting or yellowing', ja: '水草の葉が溶ける・黄色くなる' },
      causes: {
        ko: ['아누비아스·자바펀·부세의 뿌리줄기(근경)가 바닥재에 묻힘', '수상엽 → 수중엽 전환기 녹음 (정상적인 적응 과정)', '광량 부족 또는 칼륨·철분 등 영양 결핍'],
        en: ['Rhizome of Anubias, Java fern or Bucephalandra buried under substrate', 'Normal melt during emersed-to-submersed transition', 'Insufficient light or potassium/micronutrient deficiency'],
        ja: ['アヌビアス・ミクロソリウム等の根茎が底床に埋まっている', '水上葉から水中葉への移行期の溶け（正常な適応）', '光量不足やカリウム・微量元素の不足'],
      },
      actions: {
        ko: ['활착 수초는 뿌리줄기가 물속에 드러나도록 돌·유목 위로 꺼내 고정하세요.', '녹은 잎만 가위로 정리하고, 뿌리줄기가 단단하면 새잎이 나올 때까지 2~3주 지켜봅니다.', '하루 7~8시간 일정한 조명을 유지하고, 필요 시 수초 액체 비료를 소량 보충하세요.'],
        en: ['Lift epiphytes out of the substrate and attach their rhizomes onto stone or driftwood.', 'Trim melted leaves; if the rhizome is firm, new submersed leaves emerge in 2–3 weeks.', 'Keep a steady 7–8 h photoperiod and dose a light all-in-one liquid fertiliser.'],
        ja: ['活着水草は根茎を底床から出して石や流木に固定してください。', '溶けた葉だけトリミングし、根茎が硬ければ2〜3週間様子を見ます。', '1日7〜8時間の点灯を保ち、必要に応じて液体肥料を少量添加します。'],
      },
      article: 'article-epiphyte.html',
      articleLabel: { ko: '활착 수초 붙이는 법 & 관리 가이드', en: 'Epiphyte plant care guide', ja: '活着水草の育て方ガイド' },
    },
    {
      id: 'shrimp_death', icon: '🦐',
      title: { ko: '새우가 죽거나 탈피에 실패해요', en: 'Shrimp dying or failing to molt', ja: 'エビが落ちる・脱皮不全を起こす' },
      causes: {
        ko: ['물맞댐 부족 또는 환수 시 수온·TDS·pH 급변', '수초 검역 없이 투입한 잔류 농약·구리 성분 약품', '물잡이 미완성(암모니아·아질산) 또는 미네랄(GH) 부족'],
        en: ['Fast acclimation or sudden TDS/pH/temperature swing during water changes', 'Pesticide residue from new plants or copper-based medications', 'Unfinished cycle (NH₃/NO₂) or low mineral hardness (GH)'],
        ja: ['水合わせ不足・換水時の水温やTDS急変', '新しく入れた水草の残留農薬や銅成分', '立ち上げ不足（アンモニア・亜硝酸）または硬度(GH)不足'],
      },
      actions: {
        ko: ['새우 환수는 한 번에 10~20%씩, 점적(천천히 떨어뜨리기) 방식으로 수온을 맞춰 진행하세요.', '농약 의심 시 활성탄을 여과기에 넣고 20%씩 여러 번 환수합니다.', '새우가 먹는 미네랄 사료나 소량의 미네랄 첨가제로 적정 GH(4~8)를 유지하세요.'],
        en: ['Limit shrimp water changes to 10–20% and drip new temperature-matched water slowly.', 'If pesticide/copper is suspected, run activated carbon and do gentle 20% changes.', 'Keep GH in the 4–8 dGH range for clean molting.'],
        ja: ['エビ水槽の換水は1回10〜20%を点滴のようにゆっくり行います。', '農薬が疑われる場合は活性炭を入れ、20%ずつ数回換水してください。', '脱皮に必要な硬度（GH 4〜8目安）を保ちます。'],
      },
      article: 'article-shrimp.html',
      articleLabel: { ko: '체리새우 오래 기르기 가이드', en: 'Cherry shrimp keeping guide', ja: 'チェリーシュリンプ飼育ガイド' },
    },
    {
      id: 'lethargic', icon: '🤒',
      title: { ko: '바닥에 가라앉아 움직이지 않아요', en: 'Fish sitting on the bottom / lethargic', ja: '底でじっとして動かない' },
      causes: {
        ko: ['수온이 너무 낮거나 히터 고장', '합사 어종에게 괴롭힘·지느러미 뜯김 스트레스', '수질 악화(고질산염·낮은 pH) 또는 과식으로 인한 부레 이상'],
        en: ['Water too cold or failed heater', 'Bullying or fin-nipping stress from incompatible tankmates', 'Poor water quality or overfeeding / swim-bladder pressure'],
        ja: ['低水温またはヒーター故障', '混泳相手からの攻撃・ストレス', '水質悪化や食べすぎによる浮袋の不調'],
      },
      actions: {
        ko: ['온도계로 실제 수온을 먼저 확인하고, 24시간 먹이를 중단해 관찰하세요.', '괴롭히는 어종이 보이면 격리통·부화통으로 분리하고 은신처(수초·유목)를 늘려 주세요.', '수조다 시뮬레이터에서 현재 생물 조합의 합사 궁합 경고를 확인해 보세요.'],
        en: ['Check the actual thermometer reading first and fast the fish for 24 hours.', 'Separate any aggressive tankmates and add plant/wood cover.', 'Check your current species list in the Sujoda compatibility checker.'],
        ja: ['まず水温計で実測水温を確認し、24時間絶食して様子を見ます。', '追い回す魚がいれば隔離し、水草や流木の隠れ家を増やします。', 'Sujodaの混泳相性チェックで組み合わせに問題がないか確認してください。'],
      },
      article: 'article-compat.html',
      articleLabel: { ko: '합사 궁합 체크 5가지 기준', en: '5-point compatibility checklist', ja: '混泳相性チェックの5つの基準' },
    },
    {
      id: 'foam', icon: '🫧',
      title: { ko: '수면에 거품·유막이 끼고 냄새가 나요', en: 'Surface film, lingering foam or bad odor', ja: '水面の油膜・消えない泡・臭い' },
      causes: {
        ko: ['먹이 과다·죽은 잎/생물로 인한 단백질·유기물 축적', '수면 순환 부족(출수구가 너무 깊거나 유량이 약함)'],
        en: ['Excess protein/organics from leftover food or decaying leaves', 'Stagnant surface (outflow aimed too deep or clogged filter)'],
        ja: ['食べ残しや枯れ葉による有機物・タンパク質の蓄積', '水面の流れ不足（排水位置が深すぎる・フィルター詰まり）'],
      },
      actions: {
        ko: ['키친타월을 수면에 살짝 얹어 유막을 걷어내고, 바닥 찌꺼기를 사이펀으로 청소하며 30% 환수하세요.', '여과기 출수구를 수면 쪽으로 살짝 올려 물결이 생기게 조정하세요.', '여과기 스펀지를 어항 물에 가볍게 헹궈 유량을 회복시켜 주세요.'],
        en: ['Blot the surface gently with a paper towel, siphon detritus and change 30% water.', 'Angle the filter outflow slightly upward to create a gentle surface ripple.', 'Rinse clogged filter sponges gently in removed tank water.'],
        ja: ['キッチンペーパーで油膜を吸い取り、底の汚れをサイフォンで吸いながら30%換水します。', 'フィルター排水口を少し水面に向けて波立ちを作ります。', '詰まったろ材は飼育水で軽くすすいで流量を回復させます。'],
      },
      article: 'article-water-change.html',
      articleLabel: { ko: '환수 방법과 주기 가이드', en: 'Water change guide', ja: '水換えの方法と頻度ガイド' },
    },
  ];

  // =========================================================================
  // 5. MODAL UI RENDERING & EVENTS
  // =========================================================================
  let activeTab = 'recommend';
  let activeSym = 'gasp';

  function renderRecommendTab() {
    const res = recommendTankmates(4);
    const curTemp = r1((state.computed || {}).temp || 24);
    const curPh = r1((state.computed || {}).ph || 7.0);
    const dims = getTankDims();

    if (res.full) {
      return `<div class="tl-box tl-warn">
        <b>⚠️ ${L(`현재 다 자란 기준 수용률이 ${res.usedAdultPct}%예요`, `Adult stocking is already at ${res.usedAdultPct}%`, `成長時の収容率がすでに${res.usedAdultPct}%です`)}</b>
        <p>${L('지금 어항에 여유 공간이 거의 없어 추가 합사를 권하지 않아요. 더 큰 수조로 바꾸거나 기존 마릿수를 줄이면 추천 목록이 나타나요.', 'There is little stocking headroom left right now. Upgrade the tank or reduce current stock to see compatible additions.', '現在これ以上追加する余裕がありません。水槽を大きくするか既存の匹数を減らすとおすすめが表示されます。')}</p>
      </div>`;
    }

    const roles = [
      ['swim', `🌊 ${L('상·중층 유영 어종', 'Top / mid swimmers', '上・中層の遊泳魚')}`],
      ['bottom', `🧹 ${L('바닥층·저서어', 'Bottom dwellers', '底層の魚')}`],
      ['algae', `🌿 ${L('이끼 청소부 (새우·달팽이·오토싱)', 'Algae eaters (shrimp, snails, plecos)', 'コケ取り生体（エビ・貝・オトシン）')}`],
    ];
    const anyFound = roles.some(([k]) => res.groups[k].length > 0);

    return `<p class="tl-lead">${L(`현재 어항(${dims.w}×${dims.d}×${dims.h}cm · ${curTemp}°C · pH ${curPh} · 여유 수용률 ${res.remainPct}%)에서 기존 생물과 문제없이 합사 가능한 종을 골랐어요.`, `Compatible additions for your current tank (${dims.w}×${dims.d}×${dims.h} cm · ${curTemp}°C · pH ${curPh} · ${res.remainPct}% headroom).`, `現在の水槽（${dims.w}×${dims.d}×${dims.h}cm・${curTemp}°C・pH ${curPh}・余裕${res.remainPct}%）で既存生体と問題なく混泳できる候補です。`)}</p>
      ${!anyFound ? `<div class="tl-box">${L('현재 조건(수조 크기·수온·기존 공격적/포식성 생물)에 딱 맞는 추가 합사 후보가 없어요. 단독 사육이 안전하거나 수조 크기를 키워 보세요.', 'No safe additions match the current size, temperature, or existing aggressive species.', '現在の条件に合う安全な追加候補がありません。単独飼育が安全か、水槽サイズを大きくしてみてください。')}</div>` : roles.map(([k, title]) => {
        const list = res.groups[k];
        if (!list.length) return '';
        return `<div class="tl-sec"><h4>${title}</h4><div class="tl-rec-list">${list.map(({ sp, recCount }) => `
          <div class="tl-rec-row">
            <div class="tl-rec-info">
              <b>${esc(loc(sp.name))}</b>
              <small>${sp.sizeCm}cm · ${sp.temp[0]}~${sp.temp[1]}°C · pH ${sp.ph[0]}~${sp.ph[1]}</small>
            </div>
            <button type="button" class="btn btn-teal btn-sm" data-tool-add-fish="${esc(sp.id)}" data-tool-add-n="${recCount}">+${recCount}${L('마리 추가', ' add', '匹追加')}</button>
          </div>`).join('')}</div></div>`;
      }).join('')}`;
  }

  function renderWeightTab() {
    const w = calcTankWeight();
    const sc = w.subCalc;
    const bagTxt = sc && sc.plan
      ? sc.plan.plan.map(([sz, n]) => `${sz}${sc.cfg.unit} × ${n}${L('포', ' bags', '袋')}`).join(' + ') + ` = ${r1(sc.plan.total)}${sc.cfg.unit}`
      : L('바닥재 없음 (탱크항)', 'Bare bottom (no substrate)', 'ベアタンク（底床なし）');
    return `<div class="wt-card wt-${w.level}" style="margin:0 0 12px;">
        <div class="wt-head">
          <span>⚖️ ${L('만수 시 예상 총 무게', 'Estimated filled weight', '満水時の予想総重量')}</span>
          <strong style="font-size:1.3rem;">${typeof SJ.fmtKg === 'function' ? SJ.fmtKg(w.totalKg) : `${w.totalKg.toLocaleString()} kg`}</strong>
        </div>
        <p class="wt-advice">${esc(w.advice)}</p>
      </div>
      <div class="tl-grid">
        <div class="tl-kv"><span>💧 ${L('물 무게', 'Water', '水')}</span><b>${w.waterKg} kg</b></div>
        <div class="tl-kv"><span>🪟 ${L('유리 수조', 'Glass tank', 'ガラス水槽')} (${w.glassMm}mm)</span><b>${w.glassKg} kg</b></div>
        <div class="tl-kv"><span>🟫 ${L('바닥재 무게', 'Substrate', '底床')}</span><b>${w.subKg} kg</b></div>
        <div class="tl-kv"><span>🪨 ${L('구조물·장비', 'Decor & gear', '素材・機材')}</span><b>${w.decorKg} kg</b></div>
      </div>
      <div class="tl-sec">
        <h4>🛍️ ${L('바닥재 구매 포대 수', 'Substrate bags needed', '底床の必要袋数')}</h4>
        <div class="tl-box"><b>${esc(bagTxt)}</b>${sc ? `<p style="margin:6px 0 0;font-size:12px;color:var(--muted);">${L(`평균 두께 ${r1(sc.avg)}cm 기준 필요 부피 약 ${r1(sc.volL)}L`, `About ${r1(sc.volL)} L needed at ${r1(sc.avg)} cm average depth`, `平均厚さ${r1(sc.avg)}cmで約${r1(sc.volL)}L必要`)}</p>` : ''}</div>
      </div>`;
  }

  function renderCalcTab() {
    const netL = Math.max(1, r1((state.computed || {}).netL || 40));
    const tankC = r1((state.computed || {}).temp || 25);
    return `
      <div class="tl-sec">
        <h4>🧂 ${L('소금욕 · 약품 투여량 계산', 'Salt bath & liquid dosing', '塩浴・液体添加量の計算')}</h4>
        <div class="tl-form-row">
          <label>${L('실수량 (L)', 'Real volume (L)', '実水量 (L)')}<input id="tlVol" type="number" min="1" max="5000" step="1" value="${netL}"></label>
          <label>${L('소금 농도 (%)', 'Salt level (%)', '塩分濃度 (%)')}<select id="tlSaltPct">
            <option value="0.1">0.1% (${L('순한 회복', 'Mild', '軽め')})</option>
            <option value="0.3" selected>0.3% (${L('일반 백점·지느러미', 'Standard 0.3%', '標準 0.3%')})</option>
            <option value="0.5">0.5% (${L('강한 격리 약욕', 'Strong quarantine', '強め・隔離用')})</option>
          </select></label>
        </div>
        <div id="tlSaltOut" class="tl-box"></div>
        <div class="tl-form-row" style="margin-top:8px;">
          <label>${L('약품/물갈이제 기준 (mL)', 'Dose (mL)', '規定量 (mL)')}<input id="tlDoseMl" type="number" min="0.1" max="500" step="0.5" value="5"></label>
          <label>${L('기준 물양 (L당)', 'Per water (L)', '基準水量 (Lあたり)')}<input id="tlDosePerL" type="number" min="1" max="500" step="1" value="20"></label>
        </div>
        <div id="tlDoseOut" class="tl-box"></div>
      </div>
      <div class="tl-sec">
        <h4>🌡️ ${L('환수 수온 변화 계산 (겨울철 쇼크 예방)', 'Water-change temperature drop', '換水時の水温変化チェック')}</h4>
        <div class="tl-form-row tri">
          <label>${L('어항 수온 (°C)', 'Tank (°C)', '水槽 (°C)')}<input id="tlTankC" type="number" min="5" max="36" step="0.5" value="${tankC}"></label>
          <label>${L('새 물 수온 (°C)', 'New water (°C)', '新水 (°C)')}<input id="tlNewC" type="number" min="2" max="40" step="0.5" value="18"></label>
          <label>${L('환수 비율 (%)', 'Change (%)', '換水率 (%)')}<input id="tlWcPct" type="number" min="5" max="90" step="5" value="30"></label>
        </div>
        <div id="tlWcOut" class="tl-box"></div>
      </div>
      <div class="tl-sec">
        <h4>💧 ${L('TDS 목표 환수량 계산 (RO수·새우항)', 'TDS target dilution calculator', 'TDS目標の換水量計算')}</h4>
        <div class="tl-form-row tri">
          <label>${L('현재 TDS', 'Current TDS', '現在 TDS')}<input id="tlCurTds" type="number" min="0" max="2000" step="10" value="260"></label>
          <label>${L('목표 TDS', 'Target TDS', '目標 TDS')}<input id="tlTgtTds" type="number" min="0" max="2000" step="10" value="180"></label>
          <label>${L('새 물 TDS (RO=0)', 'New TDS (RO=0)', '新水 TDS')}<input id="tlNewTds" type="number" min="0" max="2000" step="10" value="0"></label>
        </div>
        <div id="tlTdsOut" class="tl-box"></div>
      </div>`;
  }

  function updateCalcOutputs() {
    const vol = Number(document.getElementById('tlVol')?.value) || 0;
    const saltPct = Number(document.getElementById('tlSaltPct')?.value) || 0.3;
    const saltOut = document.getElementById('tlSaltOut');
    if (saltOut) {
      const s = calcSaltDose(vol, saltPct);
      saltOut.innerHTML = `<b>🧂 ${L('천일염', 'Aquarium salt', '粗塩')} ${s.grams}g</b> · ${L(`티스푼 약 ${s.tsp}개 / 밥숟가락 약 ${s.tbsp}개`, `≈ ${s.tsp} tsp / ${s.tbsp} tbsp`, `小さじ約${s.tsp}杯 / 大さじ約${s.tbsp}杯`)}
        <div class="tl-sub">${L('어항 물에 완전히 녹여서 2~3번에 나누어 천천히 넣어 주세요.', 'Dissolve completely in tank water and add gradually in 2–3 portions.', '飼育水に完全に溶かし、2〜3回に分けてゆっくり入れてください。')}</div>
        ${s.warnings.map(w => `<div class="tl-warn-line">${esc(w)}</div>`).join('')}`;
    }
    const doseOut = document.getElementById('tlDoseOut');
    if (doseOut) {
      const ml = Number(document.getElementById('tlDoseMl')?.value) || 0;
      const perL = Number(document.getElementById('tlDosePerL')?.value) || 20;
      const d = calcLiquidDose(vol, ml, perL);
      doseOut.innerHTML = `<b>💧 ${L('투여량', 'Dose', '添加量')}: ${d.ml} mL</b> <span class="tl-sub">(${L(`약 ${d.drops}방울`, `≈ ${d.drops} drops`, `約${d.drops}滴`)})</span>`;
    }
    const wcOut = document.getElementById('tlWcOut');
    if (wcOut) {
      const r = calcWaterChangeTemp(document.getElementById('tlTankC')?.value, document.getElementById('tlNewC')?.value, document.getElementById('tlWcPct')?.value);
      const sign = r.deltaC > 0 ? '+' : '';
      const afterF = (r.afterC * 9 / 5 + 32).toFixed(1), deltaF = (r.deltaC * 9 / 5).toFixed(1);
      const tempDisp = state.lang === 'en' ? `${afterF}°F / ${r.afterC}°C (${sign}${deltaF}°F)` : `${r.afterC}°C (${sign}${r.deltaC}°C)`;
      wcOut.className = `tl-box tl-${r.level}`;
      wcOut.innerHTML = `<b>${L('환수 후 예상 수온', 'Estimated temperature after change', '換水後の予想水温')}: ${tempDisp}</b><div class="tl-sub">${esc(r.note)}</div>`;
    }
    const tdsOut = document.getElementById('tlTdsOut');
    if (tdsOut) {
      const r = calcTdsMix(document.getElementById('tlCurTds')?.value, document.getElementById('tlTgtTds')?.value, document.getElementById('tlNewTds')?.value, vol);
      if (!r.ok) {
        tdsOut.innerHTML = `<span class="tl-sub">${esc(r.reason)}</span>`;
      } else {
        const gal = (r.changeL / 3.78541).toFixed(1);
        tdsOut.innerHTML = `<b>${L(`1회 환수 시 ${r.pct}% (약 ${r.changeL}L)`, `${r.pct}% change (≈ ${gal} gal / ${r.changeL} L)`, `1回換水で${r.pct}%（約${r.changeL}L）`)}</b>
          <div class="tl-sub">${r.safeSteps > 1 ? L(`⚠️ 한 번에 30% 넘게 갈면 생물이 쇼크를 받아요 → 30%씩 약 ${r.safeSteps}회 나누어 환수하세요.`, `⚠️ Changing >30% at once risks shock — split into ~${r.safeSteps} changes of 30%.`, `⚠️ 一度に30%以上換えると負担が大きいため、30%ずつ約${r.safeSteps}回に分けてください。`) : L('✅ 한 번의 안전한 부분 환수 범위(30% 이하)예요.', '✅ Within a single safe partial change (≤30%).', '✅ 1回の安全な換水範囲（30%以下）です。')}</div>`;
      }
    }
  }

  function renderSymptomTab() {
    const cur = SYMPTOMS.find(s => s.id === activeSym) || SYMPTOMS[0];
    const href = `${pagePrefix()}${cur.article}`;
    return `<div class="tl-sym-chips">${SYMPTOMS.map(s => `<button type="button" class="tl-chip ${s.id === cur.id ? 'on' : ''}" data-tool-sym="${s.id}">${s.icon} ${esc(loc(s.title))}</button>`).join('')}</div>
      <div class="tl-box" style="margin-top:10px;">
        <h4 style="margin:0 0 6px;">${cur.icon} ${esc(loc(cur.title))}</h4>
        <div class="tl-sub" style="font-weight:700;margin-top:6px;">${L('주요 원인', 'Most likely causes', '主な原因')}</div>
        <ul class="tl-ul">${loc(cur.causes).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
        <div class="tl-sub" style="font-weight:700;margin-top:8px;">${L('오늘 당장 할 일', 'What to do right now', '今すぐやること')}</div>
        <ol class="tl-ul">${loc(cur.actions).map(x => `<li>${esc(x)}</li>`).join('')}</ol>
        <p style="margin:10px 0 0;"><a class="btn btn-sm btn-teal" href="${href}" target="_blank" rel="noopener">📖 ${esc(loc(cur.articleLabel))} ›</a></p>
      </div>`;
  }

  function renderToolsModal() {
    const m = document.getElementById('toolsModal');
    if (!m) return;
    document.getElementById('txtToolsTitle').textContent = L('🧰 실전 물생활 계산기 · 합사 추천 · 응급 진단', '🧰 Fishkeeper Toolkit · Tankmates · Calculators', '🧰 アクアリウム計算機・混泳おすすめ・緊急診断');
    const tabs = [
      ['recommend', `🐟 ${L('합사 추천', 'Tankmates', '混泳おすすめ')}`],
      ['weight', `⚖️ ${L('총 무게·하중', 'Weight & load', '総重量・耐荷重')}`],
      ['calc', `💊 ${L('소금욕·수온·TDS', 'Salt · Temp · TDS', '塩浴・水温・TDS')}`],
      ['symptom', `🩺 ${L('응급 진단', 'Troubleshoot', '緊急診断')}`],
    ];
    document.getElementById('toolsTabs').innerHTML = tabs.map(([id, lbl]) =>
      `<button type="button" class="tl-tab ${id === activeTab ? 'on' : ''}" data-tools-tab="${id}">${lbl}</button>`
    ).join('');
    const body = document.getElementById('toolsBody');
    if (activeTab === 'recommend') body.innerHTML = renderRecommendTab();
    else if (activeTab === 'weight') body.innerHTML = renderWeightTab();
    else if (activeTab === 'calc') { body.innerHTML = renderCalcTab(); updateCalcOutputs(); }
    else body.innerHTML = renderSymptomTab();
    document.getElementById('toolsActions').innerHTML = `<button type="button" class="btn btn-sm" data-tools-close="1">${L('닫기', 'Close', '閉じる')}</button>`;
  }

  function openToolsModal(tab) {
    if (tab && ['recommend', 'weight', 'calc', 'symptom'].includes(tab)) activeTab = tab;
    renderToolsModal();
    document.getElementById('toolsModal')?.classList.add('open');
    window.sjTrack?.('tools_open', { tab: activeTab });
  }

  function bindTools() {
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-tools-open]');
      if (btn) {
        const t = btn.dataset.toolsOpen;
        openToolsModal(t === '1' ? activeTab : t);
      }
    });
    const m = document.getElementById('toolsModal');
    if (!m) return;
    m.addEventListener('click', (e) => {
      if (e.target === m || e.target.closest('[data-tools-close]')) { m.classList.remove('open'); return; }
      const tabBtn = e.target.closest('[data-tools-tab]');
      if (tabBtn) { activeTab = tabBtn.dataset.toolsTab; renderToolsModal(); return; }
      const symBtn = e.target.closest('[data-tool-sym]');
      if (symBtn) { activeSym = symBtn.dataset.toolSym; renderToolsModal(); return; }
      const addBtn = e.target.closest('[data-tool-add-fish]');
      if (addBtn) {
        const sid = addBtn.dataset.toolAddFish, n = Math.max(1, Number(addBtn.dataset.toolAddN) || 1);
        const sp = SPECIES.find(s => s.id === sid);
        if (!sp) return;
        state.stockCounts[sid] = (state.stockCounts[sid] || 0) + n;
        notifyFishChange?.();
        SJ.recalcAndRenderAll?.(true);
        historyCheckpoint?.();
        addLog?.(L(`🐟 합사 추천으로 ${loc(sp.name)} ${n}마리 추가`, `🐟 Added ${n} ${loc(sp.name)} from recommendations`, `🐟 おすすめから${loc(sp.name)}を${n}匹追加`));
        showToast?.(L(`✅ ${loc(sp.name)} ${n}마리를 추가했어요 · ↶로 되돌리기`, `✅ Added ${n} ${loc(sp.name)} · ↶ to undo`, `✅ ${loc(sp.name)}を${n}匹追加しました · ↶で戻す`), 'ok');
        renderToolsModal();
      }
    });
    m.addEventListener('input', (e) => {
      if (activeTab === 'calc' && e.target.id && e.target.id.startsWith('tl')) updateCalcOutputs();
    });
    m.addEventListener('change', (e) => {
      if (activeTab === 'calc' && e.target.id && e.target.id.startsWith('tl')) updateCalcOutputs();
    });
  }

  Object.assign(SJ, {
    calcTankWeight, renderTankWeightBox, recommendTankmates,
    calcSaltDose, calcLiquidDose, calcWaterChangeTemp, calcTdsMix,
    SYMPTOMS, openToolsModal, renderToolsModal, bindTools,
  });
})(typeof window !== 'undefined' ? (window.__SJ = window.__SJ || {}) : (globalThis.__SJ = globalThis.__SJ || {}));
