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
      const density = sc?.cfg?.kgPerL ?? SJ.SUB_CALC?.[sub.id]?.kgPerL ?? (sub.softSoil ? 1.0 : 1.5);
      subKg = Math.max(0, subVolL * density);
    }

    let decorKg = 0;
    for (const it of (state.hardscapeItems || [])) {
      const def = HARDSCAPES.find(h => h.id === it.id);
      if (!def) continue;
      const mult = it.size === 'L' ? 1.45 : it.size === 'S' ? 0.65 : 1;
      const dens = def.cat === 'stone' ? 2.5 : def.cat === 'wood' ? 1.05 : 1.4;
      decorKg += (def.volL ?? 0) * Math.pow(mult, 3) * dens;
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
      ? `${sc.plan.plan.map(([sz, n]) => `${sz}${sc.cfg.unit} × ${n}`).join(' + ')} · ${r1(sc.plan.total)}${sc.cfg.unit}`
      : '';
    const kg = (v) => (typeof SJ.fmtKg === 'function' ? SJ.fmtKg(v) : `${v}kg`);
    box.innerHTML = `<div class="wt-card wt-${w.level}">
      <div class="wt-head">
        <span>⚖️ ${L('예상 총 무게 (가구 하중)', 'Estimated total weight', '予想総重量（設置耐荷重）')}</span>
        <strong>${kg(w.totalKg)}</strong>
      </div>
      <div class="wt-parts">
        <span>💧 ${L('물', 'Water', '水')} ${kg(w.waterKg)}</span>
        <span>🪟 ${L(`유리(${w.glassMm}T)`, `Glass (${w.glassMm}mm)`, `ガラス(${w.glassMm}mm)`)} ${kg(w.glassKg)}</span>
        <span>🟫 ${L('바닥재', 'Substrate', '底床')} ${kg(w.subKg)}${bagTxt ? ` · ${esc(bagTxt)}` : ''}</span>
        <span>🪨 ${L('구조물·장비', 'Decor & gear', '素材・機材')} ${kg(w.decorKg)}</span>
      </div>
      <p class="wt-advice">${esc(w.advice)}</p>
      <div class="wt-foot"><button type="button" class="btn btn-sm" data-tools-open="weight">⚖️ ${L('상세 하중·계산기 ›', 'Load & calculators ›', '詳細重量・計算機 ›')}</button></div>
    </div>`;
  }

  // =========================================================================
  // 2. REVERSE TANKMATE RECOMMENDER (LIVE COMPATIBILITY & HEADROOM)
  // =========================================================================
  const ALGAE_IDS = new Set(['tr_otocinclus', 'tr_ancistrus', 'tr_clown_pleco', 'tr_hillstream', 'tr_sae', 'sh_amano', 'sh_cherry', 'sh_yellow', 'sh_blue_velvet', 'sh_bloody_mary', 'sh_orange_sunkist', 'sh_pinocchio', 'sh_crs', 'sh_blue_bolt', 'sh_kr_shrimp', 'sh_nerite', 'sh_horn_snail', 'sh_apple_snail', 'sh_kr_snail', 'sh_kr_mud_snail']);
  const BEGINNER_REC_IDS = new Set(['tr_neon', 'tr_cardinal', 'tr_ember', 'tr_guppy', 'tr_guppy_fancy', 'tr_platy', 'tr_zebra_danio', 'tr_white_cloud', 'tr_harlequin', 'tr_cory_panda', 'tr_cory_bronze', 'tr_cory_sterbai', 'tr_pygmy_cory', 'tr_cherry_barb', 'tr_black_molly', 'tr_betta', 'sh_cherry', 'sh_yellow', 'sh_blue_velvet', 'sh_amano', 'sh_nerite', 'sh_horn_snail', 'kr_medaka', 'wn_jp_medaka_youkihi']);
  const BOTTOM_SHAPES = new Set(['cory', 'loach', 'weatherloach', 'gudgeon', 'goby', 'catfish', 'sleeper', 'pleco', 'crayfish', 'eel', 'stingray']);
  const isShrimpSafeSp = (sp) => {
    if (!sp) return false;
    if (sp.cat === 'shrimp') return sp.shape !== 'crayfish' && sp.id !== 'sh_kr_palaemon' && sp.id !== 'sh_kr_mussel';
    if (sp.cat === 'turtle' || sp.cat === 'axolotl') return false;
    if (sp.diet === 'carnivore') return false;
    if (['tr_serpae', 'tr_black_skirt', 'tr_tiger_barb', 'tr_dwarf_chain_loach'].includes(sp.id)) return false;
    if (['cichlid', 'betta', 'gourami', 'puffer', 'perch', 'snakehead', 'sleeper', 'arowana', 'stingray', 'goldfish'].includes(sp.shape)) return false;
    return sp.sizeCm <= 5.5 || sp.shape === 'cory' || ['tr_otocinclus', 'tr_hillstream', 'tr_kuhli'].includes(sp.id);
  };

  // without: a species imagined out of the tank — what could live there in its place (the tank itself is not changed)
  function recommendTankmates(limitPerRole = 4, filter = 'all', without = null) {
    if (without && state.stockCounts?.[without] > 0) {
      const keep = state.stockCounts; state.stockCounts = Object.assign({}, keep); delete state.stockCounts[without];
      try { return recommendTankmates.pick(limitPerRole, filter, without, keep[without]); } finally { state.stockCounts = keep; }
    }
    return recommendTankmates.pick(limitPerRole, filter, null, 0);
  }
  recommendTankmates.pick = (limitPerRole, filter, without, freed) => {
    const c = state.computed || {};
    const curTemp = Number(c.temp) || 24;
    const cap = Math.max(3, Number(c.effectiveCapacity) || 30), out = without && SPECIES.find(s => s.id === without);
    const usedAdultPct = (Number(c.stockingPctAdult) || 0) - (out ? SJ.stockLoad(out) * freed / cap * 100 : 0);
    const remainPct = Math.max(0, 90 - usedAdultPct);
    const allowTurtle = hasBaskSpot() || Object.entries(state.stockCounts || {}).some(([id, n]) => n > 0 && isTurtleSp(SPECIES.find(s => s.id === id)));

    const groups = { swim: [], bottom: [], algae: [] };
    const solo = Object.entries(state.stockCounts || {}).filter(([id, n]) => n > 0 && id !== without).map(([id]) => SPECIES.find(s => s.id === id)).find(s => s && (s.cat === 'turtle' || s.cat === 'axolotl'));
    if (solo) return { groups, remainPct: Math.round(remainPct), usedAdultPct: Math.round(usedAdultPct), full: false, solo };   // turtles and axolotls eat what they can catch: nothing to suggest
    if (remainPct < 4) {
      return { groups, remainPct: Math.round(remainPct), usedAdultPct: Math.round(usedAdultPct), full: true };
    }

    const SOLITARY_IDS = new Set(['tr_betta', 'tr_betta_plakat', 'tr_redtail_shark', 'tr_flowerhorn', 'tr_oscar', 'tr_silver_arowana', 'kr_snakehead', 'kr_ssogari', 'tr_pea_puffer', 'tr_redeye_puffer', 'tr_amazon_puffer', 'tr_dwarf_gourami', 'kr_paradise_fish']);
    const isSolitary = (sp) => SOLITARY_IDS.has(sp.id) || sp.cat === 'turtle' || sp.cat === 'axolotl' || sp.shape === 'crayfish';
    for (const sp of SPECIES) {
      if ((state.stockCounts?.[sp.id] || 0) > 0 || sp.id === without) continue;
      if (sp.id === 'sh_kr_mussel') continue; // filter-feeding mussel starves in clean aquariums; never auto-recommend
      if (isTurtleSp(sp) && !allowTurtle) continue;
      if (filter === 'beginner' && !BEGINNER_REC_IDS.has(sp.id)) continue;
      if (filter === 'shrimp_safe' && !isShrimpSafeSp(sp)) continue;
      const compat = checkSpeciesCompat(sp);
      if (!compat || compat.level !== 'ok') continue;
      if (compat.reasons.some(r => r.pair)) continue;   // 'ok, but watch it' with the animals here is not a suggestion

      const bio = Math.max(0.4, typeof SJ.stockLoad === 'function' ? SJ.stockLoad(sp) : (Number(sp.bioLoad) || 1.5));
      const maxFit = Math.floor(((remainPct / 100) * cap) / bio);
      const minNeed = sp.schooling ? 6 : 1;
      if (maxFit < minNeed) continue;

      const recCount = isSolitary(sp)
        ? 1
        : (sp.schooling
          ? Math.min(maxFit, Math.max(6, Math.min(8, maxFit)))
          : (isInvert(sp) ? Math.min(maxFit, 5) : Math.min(maxFit, 2)));

      const tempMid = (sp.temp[0] + sp.temp[1]) / 2;
      const score = Math.abs(tempMid - curTemp) * 2 + (sp.sizeCm > 10 ? 4 : 0) + (sp.cat === 'world_native' ? 2 : 0);

      const entry = { sp, recCount, score };
      if (ALGAE_IDS.has(sp.id)) {
        groups.algae.push(entry);
      } else if (BOTTOM_SHAPES.has(sp.shape) || sp.cat === 'shrimp') {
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
  };

  // =========================================================================
  // 3. PRACTICAL CALCULATORS (SALT BATH / DOSING / WATER-CHANGE TEMP & TDS)
  // =========================================================================
  function calcSaltDose(liters, pct, isMainTank = true) {
    const Ltr = Math.max(0, Number(liters) || 0);
    const P = Math.max(0, Math.min(1, Number(pct) || 0));
    const grams = r1(Ltr * P * 10);
    const tsp = r1(grams / 5);
    const tbsp = r1(grams / 15);

    const warnings = [];
    if (isMainTank) {
      const present = Object.entries(state.stockCounts || {}).filter(([, n]) => n > 0).map(([id]) => SPECIES.find(s => s.id === id)).filter(Boolean);
      if (present.some(isInvert)) {
        warnings.push(L('🦐 현재 어항에 새우·달팽이가 있어요. 소금욕이나 구리 성분 약품은 치명적이니 별도 격리항에서 약욕하세요.', '🦐 Shrimp or snails are in this tank. Salt or copper meds can be fatal — treat in a separate quarantine tank.', '🦐 エビ・貝が入っています。塩浴や銅成分の薬は致命的なため、別の隔離水槽で行ってください。'));
      }
      if (present.some(s => ['cory', 'loach', 'weatherloach', 'pleco', 'catfish', 'eel', 'stingray'].includes(s.shape))) {
        warnings.push(L('🐟 코리도라스·안시·로치·가오리 등 무비늘/바닥 어종은 소금에 민감해요. 본항 투여는 0.1% 이하로 낮추거나 격리항을 쓰세요.', '🐟 Corydoras, loaches, plecos, eels, and stingrays are salt-sensitive. Keep main-tank salt ≤0.1% or use a hospital tank.', '🐟 コリドラス・プレコ・ドジョウ・エイ類は塩分に敏感です。0.1%以下にするか隔離水槽を使ってください。'));
      }
      if (present.some(s => s.cat === 'axolotl')) {
        warnings.push(L('🦎 우파루파는 일반 어항 소금욕에 매우 민감합니다. 본항에 소금을 넣지 말고 별도 냉수 격리·전용 지침을 따르세요.', '🦎 Axolotls are highly sensitive to standard fish aquarium salt. Never dose salt into an axolotl main tank.', '🦎 ウーパールーパーは通常の魚用塩浴に非常に敏感です。本水槽に塩を入れないでください。'));
      }
      if ((state.plantItems || []).length > 0 && P >= 0.3) {
        warnings.push(L('🌿 수초가 있는 어항에 0.3% 이상 소금을 넣으면 수초가 녹을 수 있어요. 환수통·격리항에서 약욕하는 편이 안전해요.', '🌿 Salt at 0.3%+ can melt live plants. Treating in a separate bucket or quarantine tank is safer.', '🌿 水草水槽に0.3%以上の塩を入れると水草が傷みます。別容器での塩浴が安全です。'));
      }
    }
    return { liters: r1(Ltr), pct: P, grams, tsp, tbsp, warnings };
  }

  function calcLiquidDose(liters, mlPerUnit, unitLiters) {
    const Ltr = Math.max(0, Number(liters) || 0);
    const rate = Math.max(0, Number(mlPerUnit) || 0);
    const unit = Math.max(0.01, Number(unitLiters) || 10);
    const ml = Math.round((Ltr / unit) * rate * 100) / 100;
    const drops = Math.round(ml * 20);
    return { ml, drops };
  }

  function calcWaterChangeTemp(tankC, newC, pct) {
    const empty = (v) => v === '' || v === null || v === undefined;
    const t0 = Number(tankC), t1 = Number(newC), pRaw = Number(pct);
    if (empty(tankC) || empty(newC) || empty(pct) || !Number.isFinite(t0) || !Number.isFinite(t1) || !Number.isFinite(pRaw)) {
      return { ok: false, afterC: null, deltaC: null, level: 'info', note: L('어항 수온·새 물 수온·환수 비율을 모두 입력해 주세요.', 'Enter tank temp, new water temp, and change percentage.', '水槽水温・新水水温・換水率をすべて入力してください。') };
    }
    if (t0 < 0 || t0 > 45 || t1 < 0 || t1 > 50 || pRaw <= 0 || pRaw > 100) {
      return { ok: false, afterC: null, deltaC: null, level: 'warn', note: L('어항 수온 0~45°C, 새 물 0~50°C, 환수 비율 1~100% 범위로 입력해 주세요.', 'Enter tank temp 32–113°F (0–45°C), new water 32–122°F (0–50°C), and change 1–100%.', '水槽水温0〜45°C、新水0〜50°C、換水率1〜100%の範囲で入力してください。') };
    }
    const p = pRaw / 100;
    const rawAfterC = t0 * (1 - p) + t1 * p;
    const rawDeltaC = rawAfterC - t0;
    const afterC = r1(rawAfterC);
    const deltaC = r1(rawDeltaC);
    const absD = Math.abs(deltaC);
    const level = absD <= 1.5 ? 'ok' : absD <= 3.0 ? 'warn' : 'bad';
    const note = level === 'ok'
      ? L('안전한 수온 변화 범위(±1.5°C 이내)예요.', 'Within a safe temperature swing (±2.7°F / ±1.5°C).', '安全な水温変化の範囲（±1.5°C以内）です。')
      : level === 'warn'
        ? L('수온 차가 조금 커요. 천천히 붓거나 미지근한 물을 살짝 섞어 1.5°C 이내로 맞춰 주세요.', 'Noticeable swing — pour slowly or temper the new water within 2.7°F (1.5°C).', '水温差がやや大きめです。ぬるま湯を足して±1.5°C以内に合わせてください。')
        : L('수온 쇼크·백점병 위험이 높아요! 반드시 온수를 섞어 어항 수온과 ±1~2°C 이내로 맞춘 뒤 환수하세요.', 'High shock / ich risk! Always temper the new water within 2–3.5°F (1–2°C) of the tank first.', '温度ショック・白点病の危険が高いです！必ず水温を±1〜2°C以内に合わせてから換水してください。');
    return { ok: true, afterC, deltaC, rawAfterC, rawDeltaC, level, note };
  }

  function calcTapMix(bucketL, targetC, coldC, hotC) {
    const empty = (v) => v === '' || v === null || v === undefined;
    if (empty(bucketL) || empty(targetC) || empty(coldC) || empty(hotC)) {
      return { ok: false, note: L('환수통 용량·목표 수온·냉수·온수 온도를 모두 입력해 주세요.', 'Enter bucket volume, target, cold, and hot water temperatures.', 'バケツ容量・目標水温・冷水・お湯の温度をすべて入力してください。') };
    }
    const vol = Number(bucketL), tgt = Number(targetC), cold = Number(coldC), hot = Number(hotC);
    if (!Number.isFinite(vol) || vol <= 0) {
      return { ok: false, note: L('환수통 용량은 0보다 크게 입력해 주세요.', 'Enter a positive bucket volume.', 'バケツ容量は0より大きく入力してください。') };
    }
    if (!Number.isFinite(tgt) || !Number.isFinite(cold) || !Number.isFinite(hot) || hot <= cold) {
      return { ok: false, note: L('온수 온도가 냉수 온도보다 높아야 배합을 계산할 수 있어요.', 'Hot water must be warmer than cold water.', 'お湯の温度は冷水より高く入力してください。') };
    }
    if (cold < 0 || cold > 45 || hot > 90 || tgt < 0 || tgt > 45) {
      return { ok: false, note: L('수온은 냉수 0~45°C, 온수 90°C 이하 범위로 입력해 주세요.', 'Enter cold tap 32–113°F (0–45°C) and hot tap ≤ 194°F (90°C).', '冷水は0〜45°C、お湯は90°C以下の範囲で入力してください。') };
    }
    const fmtT = (c) => state.lang === 'en' ? `${r1(c * 9 / 5 + 32)}°F` : `${r1(c)}°C`;
    if (tgt < cold) {
      return { ok: false, note: L(`목표 수온(${fmtT(tgt)})이 냉수(${fmtT(cold)})보다 낮아요. 얼음팩이나 쿨링팬으로 식혀 주세요.`, `Target (${fmtT(tgt)}) is cooler than cold tap (${fmtT(cold)}).`, `目標水温(${fmtT(tgt)})が冷水(${fmtT(cold)})より低いです。`) };
    }
    if (tgt > hot) {
      return { ok: false, note: L(`목표 수온(${fmtT(tgt)})이 온수(${fmtT(hot)})보다 높아요. 온수 온도를 높여 주세요.`, `Target (${fmtT(tgt)}) is warmer than hot tap (${fmtT(hot)}).`, `目標水温(${fmtT(tgt)})がお湯(${fmtT(hot)})より高いです。`) };
    }
    const fracHot = (tgt - cold) / (hot - cold);
    const hotL = Math.round(vol * fracHot * 100) / 100;
    const coldL = Math.round((vol - hotL) * 100) / 100;
    const pctHot = r1(fracHot * 100);
    return { ok: true, vol: r1(vol), targetC: r1(tgt), rawTargetC: tgt, coldL, hotL, pctHot };
  }

  function calcTdsMix(curTds, targetTds, newTds, liters) {
    const empty = (v) => v === '' || v === null || v === undefined;
    if (empty(curTds) || empty(targetTds) || empty(newTds)) {
      return { ok: false, reason: L('현재·목표·새 물 TDS 값을 모두 입력해 주세요.', 'Enter current, target, and new water TDS.', '現在・目標・新水のTDS値をすべて入力してください。') };
    }
    const cur = Number(curTds), tgt = Number(targetTds), nw = Number(newTds), Ltr = Number(liters);
    if (!Number.isFinite(cur) || !Number.isFinite(tgt) || !Number.isFinite(nw) || cur < 0 || tgt < 0 || nw < 0 || !Number.isFinite(Ltr) || Ltr <= 0) {
      return { ok: false, reason: L('0 이상의 올바른 TDS와 수량을 입력해 주세요.', 'Enter valid non-negative TDS and tank volume.', '0以上の正しいTDSと水量を入力してください。') };
    }
    if (cur === nw) {
      return { ok: false, reason: L('현재 TDS와 새 물 TDS가 달라야 계산할 수 있어요.', 'Current and new water TDS must differ.', '現在のTDSと新しい水のTDSが異なる必要があります。') };
    }
    if (cur === tgt) {
      return { ok: false, reason: L('현재 TDS가 이미 목표치와 같아요 (환수 불필요).', 'Current TDS is already at your target (no dilution needed).', '現在のTDSはすでに目標値と同じです（換水不要）。') };
    }
    const frac = (tgt - cur) / (nw - cur);
    if (frac <= 0 || frac >= 1) {   // mixing only moves toward the new water, so that must lie beyond the target
      return { ok: false, reason: tgt > cur
        ? L(`TDS를 ${cur} → ${tgt}(으)로 올리려면 새 물이 ${tgt}보다 높아야 해요. 지금 새 물은 ${nw}이에요.`, `To raise TDS from ${cur} to ${tgt}, the new water must be above ${tgt}. It is ${nw} now.`, `TDSを${cur} → ${tgt}に上げるには、新しい水が${tgt}より高い必要があります。今の新しい水は${nw}です。`)
        : L(`TDS를 ${cur} → ${tgt}(으)로 낮추려면 새 물이 ${tgt}보다 낮아야 해요. 지금 새 물은 ${nw}이에요.`, `To lower TDS from ${cur} to ${tgt}, the new water must be below ${tgt}. It is ${nw} now.`, `TDSを${cur} → ${tgt}に下げるには、新しい水が${tgt}より低い必要があります。今の新しい水は${nw}です。`) };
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
        ko: ['흰 점(백점병)이면 수온을 하루 1~2°C씩 천천히 28°C 안팎까지 올려 주세요(금붕어·냉수어·새우 제외).', '솜털이거나 입·등에 회백색 얼룩이 있으면 수온을 올리지 마세요. 비슷해 보이는 세균병(컬럼나리스)은 따뜻할수록 빨리 번져요. 격리한 뒤 치료하세요.', '위 "💊 소금욕·수온·TDS" 탭에서 실수량에 맞는 0.3% 소금욕 또는 전용 약품 용량을 계산하세요.', '수초·새우·코리도라스가 있으면 본항 대신 격리항에서 약욕하는 것이 안전합니다.'],
        en: ['White spots (ich): raise the temperature gently, 1–2°C a day toward about 28°C (not for goldfish, cool-water fish or shrimp).', 'Fuzz, or grey-white patches on the mouth or back: do not raise the heat. Columnaris, a look-alike bacterial disease, spreads faster in warm water. Isolate the fish, then treat.', 'Use the Salt · Temp · TDS tab above to calculate a 0.3% salt bath or dedicated ich medication.', 'Quarantine before medicating if the tank has shrimp, snails, plants or scaleless fish.'],
        ja: ['白い点（白点病）なら1日1〜2°Cずつ28°C前後までゆっくり加温します（金魚・冷水魚・エビは除く）。', '綿のようなものや、口・背中の灰白色の斑なら加温しないでください。似て見える細菌性のカラムナリスは高水温ほど早く広がります。隔離してから治療します。', '上の「塩浴・水温・TDS」タブで実水量に合う0.3%塩浴や専用薬の量を計算してください。', 'エビ・水草・コリドラスがいる場合は隔離容器での治療が安全です。'],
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
    {
      id: 'algae_diatom', icon: '🟤',
      title: { ko: '이끼: 갈조류 (유리·수초에 갈색 먼지)', en: 'Algae: Brown Diatoms (dusty brown film)', ja: 'コケ：茶ゴケ（ガラス・葉の茶色い膜）' },
      causes: {
        ko: ['세팅 초기(1~4주) 규산염(실리카)·불안정한 여과 사이클', '광량이 부족하거나 점등 시간이 지나치게 긴 경우'],
        en: ['New-tank silicates & immature bio-filter (weeks 1–4)', 'Low light or overly long photoperiod'],
        ja: ['立ち上げ初期（1〜4週）のケイ酸塩と未熟なろ過', '光量不足または長すぎる点灯時間'],
      },
      actions: {
        ko: ['대부분 세팅 초기 자연 현상입니다. 스크래퍼·스펀지로 닦아내고 30% 환수하세요.', '네라이트 달팽이·야마토새우가 갈조류를 잘 먹어요. 물잡이가 끝난 뒤에 넣으세요. 오토싱도 잘 먹지만 새 수조에서는 굶기 쉬워 몇 달 뒤가 좋아요.', '여과가 안정되는 3~4주가 지나면 자연스럽게 사라집니다.'],
        en: ['Normal in new tanks: wipe gently off glass/leaves and siphon with a 30% water change.', 'Nerite snails and Amano shrimp graze diatoms well; add them once the tank is cycled. Otocinclus do too, but often starve in a new tank, so wait a few months.', 'Typically fades naturally once the filter matures around week 4.'],
        ja: ['立ち上げ初期の自然な現象です。スクレーパーで拭き取り30%換水しましょう。', '石巻貝・ヤマトヌマエビがよく食べます。立ち上げが終わってから入れてください。オトシンクルスも食べますが、新しい水槽では餓死しやすいので数か月後がおすすめです。', 'ろ過が安定する3〜4週間で自然と落ち着きます。'],
      },
      article: 'article-algae.html',
      articleLabel: { ko: '어항 이끼 5종 완전 정복', en: 'Complete aquarium algae guide', ja: '水槽のコケ対策ガイド' },
    },
    {
      id: 'algae_gsa', icon: '🟢',
      title: { ko: '이끼: 녹점이끼 (유리에 단단한 초록 점)', en: 'Algae: Green Spot Algae (hard green dots)', ja: 'コケ：スポット状コケ（硬い緑の点）' },
      causes: {
        ko: ['강한 조명 + 장시간 점등(8시간 초과)', '수초 대비 인산염(PO₄) 부족 또는 CO₂ 부족'],
        en: ['Strong lighting or long photoperiod (>8 hours)', 'Low phosphate (PO₄) or low CO₂ relative to light'],
        ja: ['強い照明や8時間超の長時間点灯', '水草に対するリン酸塩(PO₄)・CO₂不足'],
      },
      actions: {
        ko: ['칼날 스크래퍼나 신용카드로 유리벽을 긁어낸 뒤 30% 환수하세요.', '조명 점등 시간을 6~7시간으로 줄이고 밝기를 15~20% 낮추세요.', '수초항이라면 종합 액비를 소량 보충해 수초 성장을 도와주세요.'],
        en: ['Scrape off glass with a razor/card scraper before a 30% water change.', 'Trim photoperiod to 6–7 h and dim intensity by 15–20%.', 'In planted tanks, dose a balanced all-in-one fertilizer so plants outcompete GSA.'],
        ja: ['スクレーパーやカードでガラス面を削ぎ落とし、30%換水します。', '点灯時間を6〜7時間・明るさを15〜20%下げてください。', '水草水槽なら総合液肥を少量補い水草の成長を促します。'],
      },
      article: 'article-algae.html',
      articleLabel: { ko: '어항 이끼 원인별 제거법', en: 'Algae removal by type', ja: '種類別コケ除去ガイド' },
    },
    {
      id: 'algae_hair', icon: '🧵',
      title: { ko: '이끼: 실이끼 (초록 실타래가 엉킴)', en: 'Algae: Green Hair / Thread Algae', ja: 'コケ：糸状ゴケ（緑の糸が絡む）' },
      causes: {
        ko: ['광량 과다 + CO₂ 부족 + 질산염/유기물 축적', '수초 밀도가 낮은 상태에서 과도한 비료 투입'],
        en: ['Too much light paired with low CO₂ and excess nutrients/organics', 'Heavy dosing in a sparsely planted tank'],
        ja: ['光量過多＋CO₂不足＋有機物・硝酸塩の蓄積', '水草が少ない状態での液肥過多'],
      },
      actions: {
        ko: ['칫솔이나 나무젓가락으로 돌돌 말아 물리적으로 최대한 걷어내세요.', '점등 6시간 단축 + 액비 일시 중단 + 주 2회 30% 환수로 영양 과다를 빼세요.', '야마토새우·시아미즈 알지이터(SAE) 투입이 실이끼 제거에 특효입니다.'],
        en: ['Twirl and remove strands manually with a clean toothbrush or chopstick.', 'Cut light to 6 h, pause ferts briefly, and do 30% water changes twice a week.', 'Amano shrimp and Siamese Algae Eaters (SAE) actively graze hair algae.'],
        ja: ['歯ブラシや割り箸で巻き取って物理的に取り除きます。', '点灯6時間に短縮・液肥一時停止・週2回の30%換水を実施。', 'ヤマトヌマエビやサイアミーズフライングフォックスが効果的です。'],
      },
      article: 'article-algae.html',
      articleLabel: { ko: '실이끼·수초항 밸런스 가이드', en: 'Hair algae & planted balance', ja: '糸状ゴケと水草バランス' },
    },
    {
      id: 'algae_bba', icon: '🖤',
      title: { ko: '이끼: 붓이끼 (유목·잎 끝에 검붉은 털)', en: 'Algae: Black Beard Algae (dark tufts)', ja: 'コケ：黒ヒゲゴケ（流木・葉先の黒い毛）' },
      causes: {
        ko: ['CO₂ 농도 급변(들쭉날쭉) 또는 광량 대비 CO₂ 부족', '물살이 강한 출수구 주변 + 여과기 막힘으로 유기물 증가'],
        en: ['Fluctuating or insufficient CO₂ relative to light', 'High-flow spots plus accumulated organics from clogged filter'],
        ja: ['CO₂濃度の変動・不足と光量のアンバランス', '強い水流箇所＋フィルター詰まりによる有機物増加'],
      },
      actions: {
        ko: ['이끼가 심한 잎은 과감히 잘라내고, 꺼낼 수 있는 돌·유목은 목초액/구연산 희석액으로 국소 처리한 뒤 깨끗이 헹궈 넣으세요.', '여과기 스펀지를 헹궈 유기물을 줄이고, CO₂를 일정하게(타이머 연동) 유지하세요.', '조명 밝기를 20% 낮추고 환수 시 바닥 찌꺼기를 꼼꼼히 사이펀하세요.'],
        en: ['Trim heavily affected leaves; spot-treat removable rocks/wood outside the tank and rinse them well before they go back.', 'Clean clogged filter media to drop organics and stabilize CO₂ timing.', 'Dim light by 20% and siphon detritus thoroughly during weekly changes.'],
        ja: ['ひどい葉はカットし、取り出せる石・流木は木酢液などで局所処理し、よくすすいでから戻します。', 'フィルター掃除で有機物を減らし、CO₂添加をタイマーで安定させます。', '照明を20%弱め、底床のゴミを丁寧に吸い出しましょう。'],
      },
      article: 'article-algae.html',
      articleLabel: { ko: '붓이끼(BBA) 집중 퇴치법', en: 'How to beat Black Beard Algae', ja: '黒ヒゲゴケ撃退ガイド' },
    },
    {
      id: 'algae_cyano', icon: '🧪',
      title: { ko: '이끼: 남조류 (청록색 끈적한 막·비린내)', en: 'Algae: Cyanobacteria (blue-green slime)', ja: 'コケ：藍藻（青緑のぬめり・異臭）' },
      causes: {
        ko: ['수류 사각지대(물 정체) + 바닥 유기물 부패', '질산염(NO₃) 고갈 대비 인산염 과다(N:P 불균형)'],
        en: ['Dead flow zones with decaying organics in the substrate', 'Very low nitrate (NO₃) combined with excess phosphate'],
        ja: ['水流の淀み（止水域）と底床有機物の腐敗', '硝酸塩不足に対するリン酸塩過多'],
      },
      actions: {
        ko: ['실은 세균(박테리아)입니다! 가는 호스로 청록색 막을 통째로 빨아내고 30% 이상 환수하세요.', '출수구 각도를 조정하거나 수류 모터를 추가해 정체 구간을 없애세요.', '심하면 3일간 완전 암막(빛 차단 + 에어레이션) 후 50% 환수가 매우 효과적입니다.'],
        en: ['It is actually bacteria! Siphon out every blue-green mat and change 30%+ water.', 'Eliminate dead spots by re-aiming filter outflow or adding gentle circulation.', 'For severe outbreaks, a 3-day total blackout (with strong aeration) + 50% WC works wonders.'],
        ja: ['正体は細菌です！細いホースで青緑の膜を丸ごと吸い出し30%以上換水します。', '排水の向きを変えるか水流ポンプで淀みを解消してください。', 'ひどい場合は3日間の完全遮光（エアレーション強化）＋50%換水が有効です。'],
      },
      article: 'article-algae.html',
      articleLabel: { ko: '남조류 완전 제거 가이드', en: 'Cyanobacteria blackout guide', ja: '藍藻の完全駆除ガイド' },
    },
  ];

  // =========================================================================
  // 5. MODAL UI RENDERING & EVENTS
  // =========================================================================
  let activeTab = 'recommend';
  let activeSym = 'gasp';
  let recFilter = 'all';

  function renderRecommendTab() {
    const res = recommendTankmates(4, recFilter);
    const curTemp = r1((state.computed || {}).temp || 24);
    const curPh = r1((state.computed || {}).ph || 7.0);
    const dims = getTankDims();

    if (res.solo) {
      const nm = esc(loc(res.solo.name)), tt = res.solo.cat === 'turtle';
      return `<div class="tl-box tl-warn"><b>${tt ? '🐢' : '🦎'} ${L(`${nm}은(는) 단독 사육을 권해요`, `Best kept alone: ${nm}`, `${nm}は単独飼育がおすすめです`)}</b>
        <p>${tt
    ? L('물고기·새우·달팽이는 잡아먹히거나 물릴 수 있어 합사 후보를 추천하지 않아요. 이끼는 청소생물 대신 스크래퍼와 부분 환수로 관리해 주세요.', 'Fish, shrimp and snails may be eaten or bitten, so no tankmates are suggested. Keep algae down with a scraper and partial water changes instead of cleaner animals.', '魚・エビ・貝は食べられたり噛まれたりするため、混泳候補はおすすめしません。コケは掃除生体ではなくスクレーパーと部分換水で管理してください。')
    : L('작은 생물은 삼켜질 수 있고 물고기는 아가미를 쪼을 수 있어 합사 후보를 추천하지 않아요.', 'It may swallow small animals, and fish may nip its gills, so no tankmates are suggested.', '小さな生体は飲み込まれ、魚はエラをかじる恐れがあるため、混泳候補はおすすめしません。')}</p></div>`;
    }
    if (res.full) {
      // no room to add — but one kind could make way for another: the heaviest kinds in the tank, and what fits in their place
      const inTank = Object.entries(state.stockCounts || {}).filter(([, n]) => n > 0).map(([id, n]) => ({ sp: SPECIES.find(s => s.id === id), n })).filter(q => q.sp)
        .sort((a, b) => SJ.stockLoad(b.sp) * b.n - SJ.stockLoad(a.sp) * a.n).slice(0, 3);
      const swaps = inTank.map(q => { const r = recommendTankmates(2, 'all', q.sp.id); return { ...q, list: [...r.groups.swim, ...r.groups.bottom, ...r.groups.algae].sort((a, b) => a.score - b.score).slice(0, 3) }; }).filter(q => q.list.length);
      const swapHtml = swaps.map(q => `<div class="tl-sec"><h4>🔁 ${L(`${esc(loc(q.sp.name))} ${q.n}마리 대신`, `Instead of ${q.n} ${esc(loc(q.sp.name))}`, `${esc(loc(q.sp.name))}${q.n}匹の代わりに`)}</h4><div class="tl-rec-list">${q.list.map(({ sp, recCount }) => `
          <div class="tl-rec-row">
            <div class="tl-rec-info"><b>${esc(loc(sp.name))}</b><small>${sp.sizeCm}cm · pH ${sp.ph[0]}${state.lang === 'en' ? '–' : '~'}${sp.ph[1]}</small></div>
            <div class="tl-rec-acts">
              <button type="button" class="btn btn-sm" data-tool-detail="${esc(sp.id)}">🔍 ${L('상세', 'Info', '詳細')}</button>
              <button type="button" class="btn btn-teal btn-sm" data-tool-add-fish="${esc(sp.id)}" data-tool-add-n="${recCount}" data-tool-out="${esc(q.sp.id)}">🔁 ${L(`${recCount}마리로 바꾸기`, `Swap for ${recCount}`, `${recCount}匹に入れ替え`)}</button>
            </div>
          </div>`).join('')}</div></div>`).join('');
      return `<div class="tl-box tl-warn">
        <b>⚠️ ${L('수용률', 'Stocking', '収容率')}: ${SJ.stockingText()}</b>
        <p>${L('지금 어항에 여유 공간이 거의 없어 추가 합사를 권하지 않아요. 더 큰 수조로 바꾸거나 기존 마릿수를 줄이면 추천 목록이 나타나요.', 'There is little stocking headroom left right now. Upgrade the tank or reduce current stock to see compatible additions.', '現在これ以上追加する余裕がありません。水槽を大きくするか既存の匹数を減らすとおすすめが表示されます。')}</p>
      </div>${swapHtml}`;
    }

    const roles = [
      ['swim', `🌊 ${L('상·중층 유영 어종', 'Top / mid swimmers', '上・中層の遊泳魚')}`],
      ['bottom', `🧹 ${L('바닥층·저서어', 'Bottom dwellers', '底層の魚')}`],
      ['algae', `🌿 ${L('이끼 청소부 (새우·달팽이·오토싱)', 'Algae eaters (shrimp, snails, plecos)', 'コケ取り生体（エビ・貝・オトシン）')}`],
    ];
    const filters = [
      ['all', L('전체', 'All', 'すべて')],
      ['beginner', `⭐ ${L('초보 추천만', 'Beginner only', '初心者向けのみ')}`],
      ['shrimp_safe', `🦐 ${L('새우 합사 가능만', 'Shrimp-safe only', 'エビ混泳OKのみ')}`]
    ];
    const anyFound = roles.some(([k]) => res.groups[k].length > 0);

    const tDisp = typeof SJ.fmtTemp === 'function' ? SJ.fmtTemp(curTemp) : `${curTemp}°C`;
    const spTemp = (sp) => state.lang === 'en' ? `${sp.temp[0]}–${sp.temp[1]}°C (${Math.round(sp.temp[0] * 9 / 5 + 32)}–${Math.round(sp.temp[1] * 9 / 5 + 32)}°F)` : `${sp.temp[0]}~${sp.temp[1]}°C`;
    return `<p class="tl-lead">${L(`현재 어항(${dims.w}×${dims.d}×${dims.h}cm · ${tDisp} · pH ${curPh} · 여유 수용률 ${res.remainPct}%)에서 기존 생물과 문제없이 합사 가능한 종을 골랐어요.`, `Compatible additions for your current tank (${dims.w}×${dims.d}×${dims.h} cm · ${tDisp} · pH ${curPh} · ${res.remainPct}% headroom).`, `現在の水槽（${dims.w}×${dims.d}×${dims.h}cm・${tDisp}・pH ${curPh}・余裕${res.remainPct}%）で既存生体と問題なく混泳できる候補です。`)}</p>
      <div class="tl-sym-chips" style="margin-bottom:8px;">${filters.map(([k, lb]) => `<button type="button" class="tl-chip ${recFilter === k ? 'on' : ''}" data-rec-filter="${k}">${lb}</button>`).join('')}</div>
      ${!anyFound ? `<div class="tl-box">${!(state.selectedFilterIds || []).length
        ? L('아직 여과기가 설치되지 않았어요. ⚙️ 장비에서 여과기를 먼저 고르면 이 어항에 맞는 합사 후보를 추천해 드려요.', 'No filter is installed yet. Pick a filter under ⚙️ Gear first to see compatible tankmate suggestions.', 'まだろ過器が未選択です。⚙️ 機器でろ過器を選ぶと混泳候補をおすすめできます。')
        : L('현재 조건(필터·수조 크기·수온·기존 생물)에 딱 맞는 추가 합사 후보가 없어요. 필터를 전체로 바꾸거나 수조 크기를 키워 보세요.', 'No safe additions match the current filter, size, temperature, or existing species.', '現在の条件に合う追加候補がありません。フィルターを「すべて」に戻すか水槽サイズを大きくしてみてください。')}</div>` : roles.map(([k, title]) => {
        const list = res.groups[k];
        if (!list.length) return '';
        return `<div class="tl-sec"><h4>${title}</h4><div class="tl-rec-list">${list.map(({ sp, recCount }) => `
          <div class="tl-rec-row">
            <div class="tl-rec-info">
              <b>${esc(loc(sp.name))}</b>
              <small>${sp.sizeCm}cm · ${spTemp(sp)} · pH ${sp.ph[0]}${state.lang === 'en' ? '–' : '~'}${sp.ph[1]}</small>
            </div>
            <div class="tl-rec-acts">
              <button type="button" class="btn btn-sm" data-tool-detail="${esc(sp.id)}">🔍 ${L('상세', 'Info', '詳細')}</button>
              <button type="button" class="btn btn-teal btn-sm" data-tool-add-fish="${esc(sp.id)}" data-tool-add-n="${recCount}">+${recCount}${L('마리 추가', ' add', '匹追加')}</button>
            </div>
          </div>`).join('')}</div></div>`;
      }).join('')}`;
  }

  function renderWeightTab() {
    const w = calcTankWeight();
    const sc = w.subCalc;
    const bagTxt = sc && sc.plan
      ? sc.plan.plan.map(([sz, n]) => `${sz}${sc.cfg.unit} × ${n}${L('포', n === 1 ? ' bag' : ' bags', '袋')}`).join(' + ') + ` = ${r1(sc.plan.total)}${sc.cfg.unit}`
      : L('바닥재 없음 (탱크항)', 'Bare bottom (no substrate)', 'ベアタンク（底床なし）');
    return `<div class="wt-card wt-${w.level}" style="margin:0 0 12px;">
        <div class="wt-head">
          <span>⚖️ ${L('만수 시 예상 총 무게', 'Estimated filled weight', '満水時の予想総重量')}</span>
          <strong style="font-size:1.3rem;">${typeof SJ.fmtKg === 'function' ? SJ.fmtKg(w.totalKg) : `${w.totalKg.toLocaleString()} kg`}</strong>
        </div>
        <p class="wt-advice">${esc(w.advice)}</p>
      </div>
      <div class="tl-grid">
        <div class="tl-kv"><span>💧 ${L('물 무게', 'Water', '水')}</span><b>${typeof SJ.fmtKg === 'function' ? SJ.fmtKg(w.waterKg) : `${w.waterKg} kg`}</b></div>
        <div class="tl-kv"><span>🪟 ${L('유리 수조', 'Glass tank', 'ガラス水槽')} (${w.glassMm}mm)</span><b>${typeof SJ.fmtKg === 'function' ? SJ.fmtKg(w.glassKg) : `${w.glassKg} kg`}</b></div>
        <div class="tl-kv"><span>🟫 ${L('바닥재 무게', 'Substrate', '底床')}</span><b>${typeof SJ.fmtKg === 'function' ? SJ.fmtKg(w.subKg) : `${w.subKg} kg`}</b></div>
        <div class="tl-kv"><span>🪨 ${L('구조물·장비', 'Decor & gear', '素材・機材')}</span><b>${typeof SJ.fmtKg === 'function' ? SJ.fmtKg(w.decorKg) : `${w.decorKg} kg`}</b></div>
      </div>
      <div class="tl-sec">
        <h4>🛍️ ${L('바닥재 구매 포대 수', 'Substrate bags needed', '底床の必要袋数')}</h4>
        <div class="tl-box"><b>${esc(bagTxt)}</b>${sc ? `<p style="margin:6px 0 0;font-size:12px;color:var(--muted);">${L(`평균 두께 ${r1(sc.avg)}cm 기준 부피 약 ${r1(sc.volL)}L · 여유 10% 포함 ${r1(sc.needL)}L`, `About ${r1(sc.volL)} L at ${r1(sc.avg)} cm average depth · ${r1(sc.needL)} L with 10% extra`, `平均厚さ${r1(sc.avg)}cmで約${r1(sc.volL)}L · 余裕10%込みで${r1(sc.needL)}L`)}</p>` : ''}</div>
      </div>
      <div class="tl-foot-links">
        <button type="button" class="btn btn-sm btn-teal" data-list-open="1">🛒 ${L('준비물 목록에서 바닥재·장비 구매 ›', 'Open Shopping List for bags & gear ›', '必要なものリストで購入 ›')}</button>
      </div>`;
  }

  let calcTargetMain = true;
  let calcDraft = null;
  function saveCalcDraft() {
    const g = (id) => document.getElementById(id);
    const body = g('toolsBody');
    const domSig = body?.dataset?.calcSig || '';
    if (!g('tlVol') || !domSig) return;
    const GAL_TO_L = 3.78541;
    const toL = (id) => { const el = g(id); if (!el || el.value === '') return ''; const v = Number(el.value); return Number.isFinite(v) ? (el.dataset.volUnit === 'gal' ? Math.round(v * GAL_TO_L * 100) / 100 : v) : ''; };
    const toC = (id) => { const el = g(id); if (!el || el.value === '') return ''; const v = Number(el.value); return Number.isFinite(v) ? (el.dataset.tempUnit === 'F' ? Math.round(((v - 32) * 5 / 9) * 1000) / 1000 : v) : ''; };
    calcDraft = {
      sig: domSig,
      main: calcTargetMain,
      volL: toL('tlVol'), saltPct: g('tlSaltPct')?.value ?? '0.3',
      doseMl: g('tlDoseMl')?.value ?? '', dosePerL: toL('tlDosePerL'),
      tankC: toC('tlTankC'), newC: toC('tlNewC'), wcPct: g('tlWcPct')?.value ?? '',
      mixVolL: toL('tlMixVol'), mixColdC: toC('tlMixCold'), mixHotC: toC('tlMixHot'),
      tdsVolL: toL('tlTdsVol'), curTds: g('tlCurTds')?.value ?? '', tgtTds: g('tlTgtTds')?.value ?? '', newTds: g('tlNewTds')?.value ?? ''
    };
  }
  function renderCalcTab() {
    const isEn = state.lang === 'en';
    const netL = Math.max(1, r1((state.computed || {}).netL || 40));
    const tankC = r1((state.computed || {}).temp || 25);
    const actSlotId = typeof SJ.slotsLoad === 'function' ? (SJ.slotsLoad().activeId || 'default') : 'default';
    const curSig = `${actSlotId}|${netL}|${tankC}`;
    const dr = calcDraft && calcDraft.sig === curSig ? calcDraft : null;
    const toF = (c) => r1(c * 9 / 5 + 32);
    const toGal = (l) => Math.max(0.1, Math.round((l / 3.78541) * 10) / 10);
    const fmtV = (l, fb) => (l === '' || l == null ? fb : (isEn ? toGal(l) : r1(l)));
    const fmtT = (c, fb) => (c === '' || c == null ? fb : (isEn ? toF(c) : r1(c)));
    let lastTds = 260;
    try {
      const cLog = typeof SJ.careLoad === 'function' ? (SJ.careLoad(actSlotId).log || []) : [];
      const hit = cLog.find(e => typeof e.tds === 'number' && Number.isFinite(e.tds));
      if (hit) lastTds = Math.round(hit.tds);
    } catch (_) {}
    calcTargetMain = dr ? dr.main : true;
    const wc30 = Math.max(1, r1(netL * 0.3));
    const defTgtTds = lastTds > 200 ? 180 : (lastTds > 10 ? Math.max(0, Math.round((lastTds * 0.7) / 10) * 10) : 100);
    const volChips = isEn
      ? [
        [toGal(netL), `This tank ${toGal(netL)} gal`, 1],
        [toGal(wc30), `30% WC ${toGal(wc30)} gal`, 0],
        [0.5, '0.5 gal (Small tub)', 0],
        [1.3, '1.3 gal (Quarantine)', 0],
        [2.5, '2.5 gal (Bucket)', 0],
        [5, '5 gal', 0]
      ]
      : [
        [netL, `${L('현재 어항', 'This tank', '今の水槽')} ${netL}L`, 1],
        [wc30, `${L('30% 환수', '30% WC', '30%換水')} ${wc30}L`, 0],
        [2, `2L (${L('소형 격리통', 'Small tub', '小隔離')})`, 0],
        [5, `5L (${L('격리통', 'Quarantine', '隔離容器')})`, 0],
        [10, `10L (${L('버킷', 'Bucket', 'バケツ')})`, 0],
        [20, '20L', 0]
      ];
    const vDef = isEn ? toGal(netL) : netL;
    const mixDef = isEn ? Math.max(1, Math.round(toGal(Math.min(20, Math.max(5, Math.round(netL * 0.3)))))) : Math.min(20, Math.max(5, Math.round(netL * 0.3)));
    const dosePresets = isEn
      ? [['1:10', 'Prime 1mL/10gal'], ['5:10', 'Conditioner 5mL/10gal'], ['5:5', 'Conditioner 5mL/5gal'], ['1:2.6', 'Plant fert 1mL/2.6gal']]
      : [['1:40', L('프라임 1mL/40L', 'Prime 1mL/40L', 'プライム 1mL/40L')], ['5:10', L('아쿠아세이프 5mL/10L', 'AquaSafe 5mL/10L', 'カルキ抜き 5mL/10L')], ['5:20', L('물갈이제 5mL/20L', 'Conditioner 5mL/20L', '調整剤 5mL/20L')], ['1:10', L('수초 액비 1mL/10L', 'Plant fert 1mL/10L', '水草液肥 1mL/10L')]];
    const saltVal = dr ? dr.saltPct : '0.3';
    const curVolVal = dr ? fmtV(dr.volL, vDef) : vDef;
    const curDoseMl = dr && dr.doseMl !== '' ? dr.doseMl : '5';
    const curDosePerL = dr ? fmtV(dr.dosePerL, isEn ? 5 : 20) : (isEn ? 5 : 20);
    return `
      <div class="tl-sec">
        <h4>🧂 ${L('소금욕 · 약품 투여량 계산', 'Salt bath & liquid dosing', '塩浴・液体添加量の計算')}</h4>
        <div class="tl-sym-chips" style="margin-bottom:6px;">${volChips.map(([v, lb, isMain], i) => {
          const isOn = (!dr && i === 0) || (dr && Math.abs(Number(curVolVal) - Number(v)) < 0.05 && (dr.main == null || (isMain === 1) === Boolean(dr.main)));
          return `<button type="button" class="tl-chip ${isOn ? 'on' : ''}" data-calc-vol="${v}" data-calc-main="${isMain}">${lb}</button>`;
        }).join('')}</div>
        <div class="tl-form-row">
          <label>${isEn ? 'Bath / tank volume (gal)' : L('약욕·격리 수량 (L)', 'Bath / tub volume (L)', '薬浴・隔離水量 (L)')}<input id="tlVol" type="number" inputmode="decimal" min="0.1" max="5000" step="any" value="${curVolVal}" data-vol-unit="${isEn ? 'gal' : 'L'}"></label>
          <label>${L('소금 농도 (%)', 'Salt level (%)', '塩分濃度 (%)')}<select id="tlSaltPct">
            <option value="0.1"${saltVal === '0.1' ? ' selected' : ''}>0.1% (${L('순한 회복', 'Mild', '軽め')})</option>
            <option value="0.3"${saltVal === '0.3' ? ' selected' : ''}>0.3% (${L('일반 백점·지느러미', 'Standard 0.3%', '標準 0.3%')})</option>
            <option value="0.5"${saltVal === '0.5' ? ' selected' : ''}>0.5% (${L('강한 격리 약욕', 'Strong quarantine', '強め・隔離用')})</option>
          </select></label>
        </div>
        <div id="tlSaltOut" class="tl-box"></div>
        <div class="tl-preset-row">
          ${dosePresets.map(([val, lb]) => {
            const [pMl, pVol] = val.split(':').map(Number);
            const active = Math.abs(Number(curDoseMl) - pMl) < 0.01 && Math.abs(Number(curDosePerL) - pVol) < 0.05;
            return `<button type="button" class="tl-chip ${active ? 'on' : ''}" data-dose-preset="${val}">${lb}</button>`;
          }).join('')}
        </div>
        <div class="tl-form-row" style="margin-top:6px;">
          <label>${L('약품/물갈이제 기준 (mL)', 'Dose (mL)', '規定量 (mL)')}<input id="tlDoseMl" type="number" inputmode="decimal" min="0.1" max="500" step="any" value="${esc(curDoseMl)}"></label>
          <label>${isEn ? 'Per water (gal)' : L('기준 물양 (L당)', 'Per water (L)', '基準水量 (Lあたり)')}<input id="tlDosePerL" type="number" inputmode="decimal" min="0.1" max="500" step="any" value="${curDosePerL}" data-vol-unit="${isEn ? 'gal' : 'L'}"></label>
        </div>
        <div id="tlDoseOut" class="tl-box"></div>
      </div>
      <div class="tl-sec">
        <h4>🌡️ ${L('환수 수온 변화 · 냉온수 배합 계산', 'Water-change temp & hot/cold tap mix', '換水時の水温変化・冷水お湯の配合計算')}</h4>
        <div class="tl-form-row tri">
          <label>${isEn ? 'Tank (°F)' : L('어항 수온 (°C)', 'Tank (°C)', '水槽 (°C)')}<input id="tlTankC" type="number" inputmode="decimal" min="${isEn ? 32 : 0}" max="${isEn ? 113 : 45}" step="any" value="${dr ? fmtT(dr.tankC, isEn ? toF(tankC) : tankC) : (isEn ? toF(tankC) : tankC)}" data-temp-unit="${isEn ? 'F' : 'C'}"></label>
          <label>${isEn ? 'New water (°F)' : L('새 물 수온 (°C)', 'New water (°C)', '新水 (°C)')}<input id="tlNewC" type="number" inputmode="decimal" min="${isEn ? 32 : 0}" max="${isEn ? 122 : 50}" step="any" value="${dr ? fmtT(dr.newC, isEn ? 64 : 18) : (isEn ? 64 : 18)}" data-temp-unit="${isEn ? 'F' : 'C'}"></label>
          <label>${L('환수 비율 (%)', 'Change (%)', '換水率 (%)')}<input id="tlWcPct" type="number" inputmode="decimal" min="1" max="100" step="5" value="${dr && dr.wcPct !== '' ? esc(dr.wcPct) : 30}"></label>
        </div>
        <div id="tlWcOut" class="tl-box" data-nounit></div>
        <div class="tl-form-row tri" style="margin-top:8px;">
          <label>${isEn ? 'Bucket (gal)' : L('환수통 용량 (L)', 'Bucket (L)', 'バケツ (L)')}<input id="tlMixVol" type="number" inputmode="decimal" min="0.1" max="200" step="any" value="${dr ? fmtV(dr.mixVolL, mixDef) : mixDef}" data-vol-unit="${isEn ? 'gal' : 'L'}"></label>
          <label>${isEn ? 'Cold tap (°F)' : L('냉수 수온 (°C)', 'Cold tap (°C)', '冷水 (°C)')}<input id="tlMixCold" type="number" inputmode="decimal" min="${isEn ? 32 : 0}" max="${isEn ? 113 : 45}" step="any" value="${dr ? fmtT(dr.mixColdC, isEn ? 54 : 12) : (isEn ? 54 : 12)}" data-temp-unit="${isEn ? 'F' : 'C'}"></label>
          <label>${isEn ? 'Hot tap (°F)' : L('온수 수온 (°C)', 'Hot tap (°C)', 'お湯 (°C)')}<input id="tlMixHot" type="number" inputmode="decimal" min="${isEn ? 41 : 5}" max="${isEn ? 194 : 90}" step="any" value="${dr ? fmtT(dr.mixHotC, isEn ? 118 : 48) : (isEn ? 118 : 48)}" data-temp-unit="${isEn ? 'F' : 'C'}"></label>
        </div>
        <div id="tlMixOut" class="tl-box" data-nounit></div>
      </div>
      <div class="tl-sec">
        <h4>💧 ${L('TDS 목표 환수량 계산 (RO수·새우항)', 'TDS target dilution calculator', 'TDS目標の換水量計算')}</h4>
        <div class="tl-form-row">
          <label>${isEn ? 'Main tank net volume (gal)' : L('메인 어항 실수량 (L)', 'Main tank net volume (L)', 'メイン水槽の実水量 (L)')}<input id="tlTdsVol" type="number" inputmode="decimal" min="0.1" max="5000" step="any" value="${dr ? fmtV(dr.tdsVolL, vDef) : vDef}" data-vol-unit="${isEn ? 'gal' : 'L'}"></label>
          <label>${L('현재 TDS', 'Current TDS', '現在 TDS')}<input id="tlCurTds" type="number" inputmode="decimal" min="0" max="2000" step="10" value="${dr && dr.curTds !== '' ? esc(dr.curTds) : lastTds}"></label>
        </div>
        <div class="tl-form-row" style="margin-top:6px;">
          <label>${L('목표 TDS', 'Target TDS', '目標 TDS')}<input id="tlTgtTds" type="number" inputmode="decimal" min="0" max="2000" step="10" value="${dr && dr.tgtTds !== '' ? esc(dr.tgtTds) : defTgtTds}"></label>
          <label>${L('새 물 TDS (RO=0)', 'New TDS (RO=0)', '新水 TDS')}<input id="tlNewTds" type="number" inputmode="decimal" min="0" max="2000" step="10" value="${dr && dr.newTds !== '' ? esc(dr.newTds) : 0}"></label>
        </div>
        <div id="tlTdsOut" class="tl-box" data-nounit></div>
      </div>
      <div class="tl-foot-links">
        <button type="button" class="btn btn-sm btn-teal" data-tools-tab="acclimate">⏱️ ${L('물맞댐 타이머로 이어가기 ›', 'Continue to Acclimation Timer ›', '水合わせタイマーへ進む ›')}</button>
      </div>`;
  }

  function updateCalcOutputs() {
    saveCalcDraft();
    const GAL_TO_L = 3.78541;
    const readVolL = (id) => {
      const el = document.getElementById(id);
      if (!el || el.value === '') return NaN;
      const n = Number(el.value);
      return Number.isFinite(n) ? (el.dataset?.volUnit === 'gal' ? n * GAL_TO_L : n) : NaN;
    };
    const readTempC = (id, fallback) => {
      const el = document.getElementById(id);
      if (!el || el.tagName !== 'INPUT') return fallback;
      if (el.value === '') return '';
      const n = Number(el.value);
      if (!Number.isFinite(n)) return NaN;
      return el.dataset?.tempUnit === 'F' ? ((n - 32) * 5 / 9) : n;
    };
    const vol = readVolL('tlVol');
    const netL = Math.max(1, r1((state.computed || {}).netL || 40));
    const isMainTank = calcTargetMain !== null ? calcTargetMain : (Number.isFinite(vol) && vol >= netL * 0.85);
    const saltPct = Number(document.getElementById('tlSaltPct')?.value) || 0.3;
    const saltOut = document.getElementById('tlSaltOut');
    if (saltOut) {
      if (!Number.isFinite(vol) || vol <= 0) {
        saltOut.innerHTML = `<span class="tl-sub">${L('수량(L)을 입력해 주세요.', 'Enter water volume (gal).', '水量(L)を入力してください。')}</span>`;
      } else {
        const s = calcSaltDose(vol, saltPct, isMainTank);
        saltOut.innerHTML = `<b>🧂 ${L('천일염', 'Aquarium salt', '粗塩')} ${s.grams}g</b> · ${L(`티스푼 약 ${s.tsp}개 / 밥숟가락 약 ${s.tbsp}개`, `≈ ${s.tsp} tsp / ${s.tbsp} tbsp`, `小さじ約${s.tsp}杯 / 大さじ約${s.tbsp}杯`)}
          <div class="tl-sub">${isMainTank ? L('어항 물에 완전히 녹여서 2~3번에 나누어 천천히 넣어 주세요.', 'Dissolve completely in tank water and add gradually in 2–3 portions.', '飼育水に完全に溶かし、2〜3回に分けてゆっくり入れてください。') : L('별도 격리통·환수통 기준 계산이에요 (본항 생물·수초에는 영향 없음).', 'Calculated for a separate tub/bucket (safe from main-tank plants & shrimp).', '別容器・隔離容器での計算です（本水槽の生体・水草に影響しません）。')}</div>
          ${s.warnings.map(w => `<div class="tl-warn-line">${esc(w)}</div>`).join('')}`;
      }
    }
    const doseOut = document.getElementById('tlDoseOut');
    if (doseOut) {
      const rawMl = document.getElementById('tlDoseMl')?.value;
      const ml = rawMl === '' ? NaN : Number(rawMl);
      const perL = readVolL('tlDosePerL');
      if (!Number.isFinite(vol) || vol <= 0 || !Number.isFinite(ml) || ml <= 0 || !Number.isFinite(perL) || perL <= 0) {
        doseOut.innerHTML = `<span class="tl-sub">${L('수량·투여 기준(mL / L당)을 0보다 크게 입력해 주세요.', 'Enter positive volume, dose (mL), and per-gallon values.', '水量・規定量（mL / Lあたり）を0より大きく入力してください。')}</span>`;
      } else {
        const d = calcLiquidDose(vol, ml, perL);
        doseOut.innerHTML = `<b>💧 ${L('투여량', 'Dose', '添加量')}: ${d.ml} mL</b> <span class="tl-sub">(${L(`약 ${d.drops}방울`, `≈ ${d.drops} drops`, `約${d.drops}滴`)})</span><div class="tl-sub">${L('같은 제품도 나라·농도에 따라 용량이 달라요. 가지고 계신 병의 라벨 숫자를 넣어 주세요.', 'The same product can differ by country and strength. Use the figures on your own bottle.', '同じ製品でも国や濃度で用量が違います。お手元のボトルの表示に合わせてください。')}</div>`;
      }
    }
    const wcOut = document.getElementById('tlWcOut');
    if (wcOut) {
      const pctEl = document.getElementById('tlWcPct');
      const r = calcWaterChangeTemp(
        readTempC('tlTankC', state.computed?.temp ?? 25),
        readTempC('tlNewC', 22),
        pctEl && pctEl.tagName === 'INPUT' ? pctEl.value : 30
      );
      if (r.ok === false) {
        wcOut.className = `tl-box${r.level === 'warn' ? ' tl-warn' : ''}`;
        wcOut.innerHTML = `<span class="tl-sub">${esc(r.note)}</span>`;
      } else {
        const rawAfterC = Number.isFinite(r.rawAfterC) ? r.rawAfterC : r.afterC;
        const rawDeltaC = Number.isFinite(r.rawDeltaC) ? r.rawDeltaC : r.deltaC;
        const deltaFNum = Math.round((rawDeltaC * 9 / 5) * 10) / 10;
        const signC = r.deltaC > 0 ? '+' : '';
        const signF = deltaFNum > 0 ? '+' : '';
        const afterF = (rawAfterC * 9 / 5 + 32).toFixed(1), deltaF = (Object.is(deltaFNum, -0) ? 0 : deltaFNum).toFixed(1);
        const tempDisp = state.lang === 'en' ? `${afterF}°F / ${r.afterC}°C (${signF}${deltaF}°F)` : `${r.afterC}°C (${signC}${r.deltaC}°C)`;
        wcOut.className = `tl-box tl-${r.level}`;
        wcOut.innerHTML = `<b>${L('환수 후 예상 수온', 'Estimated temperature after change', '換水後の予想水温')}: ${tempDisp}</b><div class="tl-sub">${esc(r.note)}</div>`;
      }
    }
    const mixOut = document.getElementById('tlMixOut');
    if (mixOut) {
      const mixVolL = readVolL('tlMixVol');
      const mr = calcTapMix(
        Number.isFinite(mixVolL) ? mixVolL : '',
        readTempC('tlTankC', state.computed?.temp ?? 25),
        readTempC('tlMixCold', 12),
        readTempC('tlMixHot', 48)
      );
      if (!mr.ok) {
        mixOut.innerHTML = `<span class="tl-sub">${esc(mr.note)}</span>`;
      } else {
        const rawTgtC = Number.isFinite(mr.rawTargetC) ? mr.rawTargetC : mr.targetC;
        const tgtDisp = state.lang === 'en' ? `${(rawTgtC * 9 / 5 + 32).toFixed(1)}°F (${mr.targetC}°C)` : `${mr.targetC}°C`;
        const mixDisp = state.lang === 'en'
          ? `Cold ${(mr.coldL / GAL_TO_L).toFixed(2)} gal (${mr.coldL}L) + Hot ${(mr.hotL / GAL_TO_L).toFixed(2)} gal (${mr.hotL}L)`
          : L(`냉수 ${mr.coldL}L + 온수 ${mr.hotL}L`, `Cold ${mr.coldL}L + Hot ${mr.hotL}L`, `冷水 ${mr.coldL}L ＋ お湯 ${mr.hotL}L`);
        mixOut.innerHTML = `<b>🚿 ${L(`목표 ${tgtDisp} 맞추기`, `To match ${tgtDisp}`, `目標${tgtDisp}に合わせる`)}: ${mixDisp}</b>
          <div class="tl-sub">${L(`온수 비율 약 ${mr.pctHot}% · 온수관 구리·배관 침전물을 피하려면 온수는 몇 초 흘려보낸 뒤 받으세요.`, `Hot share ≈ ${mr.pctHot}% · Run hot tap briefly first and dechlorinate before pouring.`, `お湯比率 約${mr.pctHot}% · 配管の滞留水を数秒流してから汲んでください。`)}</div>`;
      }
    }
    const tdsOut = document.getElementById('tlTdsOut');
    if (tdsOut) {
      const tdsVol = readVolL('tlTdsVol');
      const r = calcTdsMix(document.getElementById('tlCurTds')?.value, document.getElementById('tlTgtTds')?.value, document.getElementById('tlNewTds')?.value, tdsVol);
      if (!r.ok) {
        tdsOut.innerHTML = `<span class="tl-sub">${esc(r.reason)}</span>`;
      } else {
        const gal = (r.changeL / GAL_TO_L).toFixed(1);
        tdsOut.innerHTML = `<b>${L(`1회 환수 시 ${r.pct}% (약 ${r.changeL}L)`, `${r.pct}% change (≈ ${gal} gal / ${r.changeL} L)`, `1回換水で${r.pct}%（約${r.changeL}L）`)}</b>
          <div class="tl-sub">${r.safeSteps > 1 ? L(`⚠️ 한 번에 30% 넘게 갈면 생물이 쇼크를 받아요 → 30%씩 약 ${r.safeSteps}회 나누어 환수하세요.`, `⚠️ Changing >30% at once risks shock — split into ~${r.safeSteps} changes of 30%.`, `⚠️ 一度に30%以上換えると負担が大きいため、30%ずつ約${r.safeSteps}回に分けてください。`) : L('✅ 한 번의 안전한 부분 환수 범위(30% 이하)예요.', '✅ Within a single safe partial change (≤30%).', '✅ 1回の安全な換水範囲（30%以下）です。')}</div>`;
      }
    }
  }

  // =========================================================================
  // 5. LIVE ACCLIMATION TIMER (Temp + Bag/Drip Step-by-Step Guide)
  // =========================================================================
  const ACCLIM_MODES = {
    general: {
      name: { ko: '일반 열대어 · 토종어 (~30분)', en: 'General Fish (~30 min)', ja: '一般の熱帯魚・日淡（約30分）' },
      steps: [
        { sec: 900, title: { ko: '1단계 · 온도맞댐 (15분)', en: 'Step 1 · Temp Match (15 min)', ja: 'Step 1・温度合わせ（15分）' }, desc: { ko: '어항 조명을 끄고 봉지를 닫은 채 수면에 15분간 띄워 수온을 맞춥니다.', en: 'Turn tank lights off and float the sealed bag for 15 minutes to match temperature.', ja: '照明を消し、袋を閉じたまま水面に15分浮かべて水温を合わせます。' } },
        { sec: 300, title: { ko: '2단계 · 1차 물맞댐 (5분)', en: 'Step 2 · 1st Water Mix (5 min)', ja: 'Step 2・1回目水合わせ（5分）' }, desc: { ko: '봉지를 열고 어항 물을 종이컵 반 컵(봉지 물의 약 20%) 천천히 부어 5분 기다립니다.', en: 'Open the bag, add ~20% tank water slowly, and wait 5 minutes.', ja: '袋を開け、水槽の水を袋の水の約20%ゆっくり入れて5分待ちます。' } },
        { sec: 300, title: { ko: '3단계 · 2차 물맞댐 (5분)', en: 'Step 3 · 2nd Water Mix (5 min)', ja: 'Step 3・2回目水合わせ（5分）' }, desc: { ko: '어항 물을 한 번 더 20% 추가하고 호흡·움직임이 안정적인지 관찰합니다.', en: 'Add another 20% tank water and watch for calm breathing and posture.', ja: 'もう一度20%の水槽水を加え、呼吸や動きが落ち着いているか確認します。' } },
        { sec: 300, title: { ko: '4단계 · 3차 물맞댐 후 입수 (5분)', en: 'Step 4 · Final Mix & Release (5 min)', ja: 'Step 4・最終水合わせ＆導入（5分）' }, desc: { ko: '마지막으로 20% 추가 후 5분 뒤, 봉지 물은 버리고 뜰채로 생물만 조심히 넣으세요.', en: 'Add a final 20%, wait 5 min, then net ONLY the fish into the tank (discard bag water).', ja: '最後に20%足して5分後、袋の水は捨てて網で生体だけをそっと入れます。' } }
      ]
    },
    drip: {
      name: { ko: '새우 · CRS · 민감 어종 점적 (~60분)', en: 'Shrimp / CRS / Sensitive Drip (~60 min)', ja: 'エビ・CRS・繊細種の点滴法（約60分）' },
      steps: [
        { sec: 900, title: { ko: '1단계 · 온도맞댐 (15분)', en: 'Step 1 · Temp Match (15 min)', ja: 'Step 1・温度合わせ（15分）' }, desc: { ko: '조명을 끄고 봉지째 15분 띄워 수온 차이를 없앱니다. (새우는 수온 급변에 매우 약해요)', en: 'Lights off; float the sealed bag for 15 min (shrimp are very sensitive to temp swings).', ja: '消灯し袋ごと15分浮かべ水温を合わせます（エビは急変に弱いです）。' } },
        { sec: 1350, title: { ko: '2단계 · 점적 전반 (22분 30초)', en: 'Step 2 · Slow Drip Half 1 (22.5 min)', ja: 'Step 2・点滴 前半（22分30秒）' }, desc: { ko: '작은 통에 봉지째 옮긴 뒤, 에어호스+조절밸브로 초당 1~2방울씩 어항 물을 떨어뜨립니다.', en: 'Empty bag into a clean cup/bucket and drip tank water at 1–2 drops/sec via airline tubing.', ja: '容器に移し、エアチューブとコックで1秒1〜2滴ずつ水槽の水を垂らします。' } },
        { sec: 1350, title: { ko: '3단계 · 점적 후반 · 2배 희석 (22분 30초)', en: 'Step 3 · Slow Drip Half 2 (22.5 min)', ja: 'Step 3・点滴 後半・2倍希釈（22分30秒）' }, desc: { ko: '물이 처음의 2~3배가 될 때까지 천천히 맞춘 뒤, 뜰채로 새우·생물만 옮기고 점적 물은 버리세요.', en: 'Continue until volume doubles/triples, then net ONLY the shrimp/fish into the tank (discard drip water).', ja: '水量が2〜3倍になるまでゆっくり合わせ、網で生体だけを水槽へ移します。' } }
      ]
    }
  };
  const ACCLIM_KEY = 'aq_acclim_v1';
  let acclimMode = 'general';
  let acclimStep = 0;
  let acclimLeft = ACCLIM_MODES.general.steps[0].sec;
  let acclimRun = false;
  let acclimEndTs = 0;
  let acclimIv = null;
  let acclimSound = true;
  let acclimAudioCtx = null;
  let acclimDone = false;
  function saveAcclimState() {
    try {
      localStorage.setItem(ACCLIM_KEY, JSON.stringify({
        mode: acclimMode, step: acclimStep, left: acclimLeft, run: acclimRun,
        endTs: acclimEndTs, wait: acclimWaitingNext, done: acclimDone, sound: acclimSound, at: Date.now()
      }));
    } catch (_) {}
  }
  function loadAcclimState() {
    try {
      const o = JSON.parse(localStorage.getItem(ACCLIM_KEY) || 'null');
      if (!o || !ACCLIM_MODES[o.mode]) return;
      acclimMode = o.mode;
      const steps = ACCLIM_MODES[acclimMode].steps;
      acclimStep = Math.max(0, Math.min(steps.length - 1, Number(o.step) || 0));
      acclimSound = o.sound !== false;
      const since = o.run ? Number(o.endTs) : Number(o.at) || 0;
      if (Date.now() - since > 12 * 3600e3) { acclimStep = 0; acclimLeft = steps[0].sec; return; }   // left days ago: those fish are long in the tank
      acclimDone = !!o.done;
      acclimWaitingNext = !!o.wait;
      if (o.run && Number(o.endTs) > 0) {
        const rem = Math.max(0, Math.ceil((Number(o.endTs) - Date.now()) / 1000));
        if (rem > 0) { acclimLeft = rem; acclimEndTs = Number(o.endTs); acclimRun = true; }
        else { acclimLeft = 0; acclimEndTs = 0; acclimRun = false; acclimWaitingNext = true; }
      } else {
        acclimLeft = Math.max(0, Math.min(steps[acclimStep].sec, Number.isFinite(Number(o.left)) ? Number(o.left) : steps[acclimStep].sec));
      }
    } catch (_) {}
  }

  function ensureAcclimAudio() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!acclimAudioCtx || acclimAudioCtx.state === 'closed') acclimAudioCtx = new AC();
      if (acclimAudioCtx.state === 'suspended') acclimAudioCtx.resume().catch(() => {});
      return acclimAudioCtx;
    } catch (_) { return null; }
  }

  function playAcclimChime() {
    if (!acclimSound) return;
    try {
      const ctx = ensureAcclimAudio();
      if (!ctx) return;
      const playNotes = () => {
        const now = ctx.currentTime;
        [587.33, 880].forEach((freq, idx) => {
          const osc = ctx.createOscillator(), gain = ctx.createGain();
          osc.type = 'sine'; osc.frequency.setValueAtTime(freq, now + idx * 0.18);
          gain.gain.setValueAtTime(0.001, now + idx * 0.18);
          gain.gain.exponentialRampToValueAtTime(0.16, now + idx * 0.18 + 0.03);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.18 + 0.32);
          osc.connect(gain); gain.connect(ctx.destination);
          osc.start(now + idx * 0.18); osc.stop(now + idx * 0.18 + 0.34);
        });
      };
      if (ctx.state === 'suspended') ctx.resume().then(playNotes).catch(() => {});
      else playNotes();
    } catch (_) {}
  }

  let acclimWaitingNext = false;
  function updateAcclimPill() {
    if (typeof document === 'undefined' || !document.body) return;
    document.body.classList.toggle('acclim-on', acclimRun);   // the screen stays on while it counts: a phone asleep would never ring
    const modalOpen = !!document.getElementById('toolsModal')?.classList.contains('open');
    const showPill = (acclimRun || acclimWaitingNext) && (!modalOpen || activeTab !== 'acclimate');
    let pill = document.getElementById('acclimFloatPill');
    if (!showPill) {
      if (pill) pill.remove();
      return;
    }
    if (!pill) {
      pill = document.createElement('button');
      pill.id = 'acclimFloatPill';
      pill.type = 'button';
      pill.className = 'acclim-float-pill';
      pill.addEventListener('click', () => openToolsModal('acclimate'));
      document.body.appendChild(pill);
    }
    const isLast = acclimStep >= (ACCLIM_MODES[acclimMode].steps.length - 1);
    pill.classList.toggle('done', !acclimRun && acclimWaitingNext);
    pill.textContent = (!acclimRun && acclimWaitingNext)
      ? (isLast
        ? `🔔 ${L('물맞댐 완료 · 입수 진행', 'Acclimation done · Release fish', '水合わせ完了・導入へ')}`
        : `🔔 ${L(`${acclimStep + 1}단계 완료 · 다음 진행`, `Step ${acclimStep + 1} done · Tap next`, `ステップ${acclimStep + 1}完了・次へ`)}`)
      : `⏱️ ${fmtMmSs(acclimLeft)} · ${L('물맞댐 진행 중', 'Acclimating', '水合わせ中')}`;
    pill.title = L('클릭해 물맞댐 타이머로 돌아가기', 'Click to return to Acclimation Timer', 'タップして水合わせタイマーへ戻る');
  }
  function acclimStop() {
    if (acclimRun && acclimEndTs) acclimLeft = Math.max(0, Math.ceil((acclimEndTs - Date.now()) / 1000));
    acclimRun = false;
    acclimEndTs = 0;
    if (acclimIv) { clearInterval(acclimIv); acclimIv = null; }
    saveAcclimState();
    updateAcclimPill();
  }
  function acclimSetMode(mode) {
    acclimWaitingNext = false;
    acclimDone = false;
    acclimStop();
    acclimMode = ACCLIM_MODES[mode] ? mode : 'general';
    acclimStep = 0;
    acclimLeft = ACCLIM_MODES[acclimMode].steps[0].sec;
    saveAcclimState();
  }
  function acclimNextStep() {
    const steps = ACCLIM_MODES[acclimMode].steps;
    acclimWaitingNext = false;
    acclimStop();
    if (acclimStep < steps.length - 1) {
      acclimStep++;
      acclimLeft = steps[acclimStep].sec;
      acclimDone = false;
    } else {
      acclimLeft = 0;
      acclimDone = true;
      showToast?.(L('🎉 물맞댐 완료! 봉지 물은 버리고 개체만 조심히 넣어 주세요 (24시간 소등·절식 권장)', '🎉 Acclimation complete! Net only the animals in (discard bag water) and keep lights off for 24 h.', '🎉 水合わせ完了！袋の水は捨てて生体だけをそっと入れ、24時間は消灯・絶食が安心です'), 'ok');
    }
    saveAcclimState();
    updateAcclimPill();
  }
  function fmtMmSs(s) {
    const sec = Math.max(0, Math.floor(s));
    return `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
  }
  function updateAcclimDisplay() {
    const clk = document.getElementById('tlAcclimClock');
    if (clk) clk.textContent = fmtMmSs(acclimLeft);
    const bar = document.getElementById('tlAcclimBar');
    if (bar) {
      const tot = ACCLIM_MODES[acclimMode].steps[acclimStep].sec || 1;
      bar.style.width = `${Math.round(((tot - acclimLeft) / tot) * 100)}%`;
    }
    updateAcclimPill();
  }
  function renderAcclimTab() {
    const m = ACCLIM_MODES[acclimMode];
    const cur = m.steps[acclimStep];
    const tot = cur.sec || 1;
    const pct = Math.round(((tot - acclimLeft) / tot) * 100);
    const href = `${pagePrefix()}article-acclimation.html`;
    return `<div class="tl-sym-chips">
        ${Object.entries(ACCLIM_MODES).map(([k, v]) => `<button type="button" class="tl-chip ${k === acclimMode ? 'on' : ''}" data-acclim-mode="${k}">${esc(loc(v.name))}</button>`).join('')}
      </div>
      <div class="tl-box acclim-card" style="margin-top:10px;">
        <div class="acclim-step-lbl">${esc(loc(cur.title))}</div>
        <div id="tlAcclimClock" class="acclim-clock">${fmtMmSs(acclimLeft)}</div>
        <div class="acclim-track"><i id="tlAcclimBar" style="width:${pct}%"></i></div>
        <p class="acclim-desc">${esc(loc(cur.desc))}</p>
        <div class="acclim-acts">
          ${acclimDone
            ? `<button type="button" class="btn btn-sm btn-teal" data-acclim-act="reset">🎉 ${L('완료됨 · 새로 시작', 'Done · Start again', '完了・もう一度')}</button>`
            : ((!acclimRun && acclimLeft <= 0)
              ? (acclimStep < m.steps.length - 1
                ? `<button type="button" class="btn btn-sm btn-teal" data-acclim-act="next-start">▶ ${L(`${acclimStep + 2}단계 시작`, `Start Step ${acclimStep + 2}`, `ステップ${acclimStep + 2}開始`)}</button><button type="button" class="btn btn-sm" data-acclim-act="next">⏭ ${L('다음 단계', 'Next step', '次のステップ')}</button>`
                : `<button type="button" class="btn btn-sm btn-teal" data-acclim-act="next">✅ ${L('입수 완료', 'Finish', '完了')}</button>`)
              : `<button type="button" class="btn btn-sm btn-teal" data-acclim-act="toggle">${acclimRun ? `⏸ ${L('일시정지', 'Pause', '一時停止')}` : (acclimLeft < tot && acclimLeft > 0 ? `▶ ${L('계속', 'Resume', '再開')}` : `▶ ${L('타이머 시작', 'Start timer', 'タイマー開始')}`)}</button><button type="button" class="btn btn-sm" data-acclim-act="next">${acclimStep < m.steps.length - 1 ? `⏭ ${L('다음 단계', 'Next step', '次のステップ')}` : `✅ ${L('입수 완료', 'Finish', '完了')}`}</button>`)}
          ${acclimDone ? '' : `<button type="button" class="btn btn-sm" data-acclim-act="reset">↺ ${L('처음부터', 'Reset', 'リセット')}</button>`}
          <button type="button" class="btn btn-sm" data-acclim-act="sound" aria-pressed="${acclimSound ? 'true' : 'false'}" title="${L('단계 완료 시 알림음 재생', 'Play chime when step finishes', 'ステップ終了時に通知音を鳴らす')}">${acclimSound ? `🔔 ${L('알림음', 'Sound on', '通知音ON')}` : `🔕 ${L('무음', 'Muted', '消音')}`}</button>
        </div>
      </div>
      <div class="acclim-steps">
        ${m.steps.map((st, idx) => `<button type="button" class="acclim-st ${(acclimDone || idx < acclimStep) ? 'done' : (idx === acclimStep ? 'cur' : '')}" data-acclim-jump="${idx}"><span>${(acclimDone || idx < acclimStep) ? '✅' : (idx === acclimStep ? '👉' : '○')}</span><b>${esc(loc(st.title))}</b></button>`).join('')}
      </div>
      <div class="tl-box tl-warn" style="margin-top:8px;">
        <b>⚠️ ${L('입수 황금 규칙 3가지', '3 Golden Rules on Arrival', '導入時の3つの鉄則')}</b>
        <ul class="tl-ul">
          <li>${L('매장 봉지 물에는 약품·기생충·고농도 암모니아가 섞여 있을 수 있으니 절대 어항에 붓지 마세요.', 'Never pour store bag water into your tank — it may carry meds, parasites, or ammonia.', 'ショップの袋の水は病気やアンモニアの持ち込み防止のため絶対に水槽へ入れないでください。')}</li>
          <li>${L('입수 직후 12~24시간은 조명을 끄고 먹이를 주지 않아야 스트레스가 확 줄어듭니다.', 'Keep lights off and skip feeding for 12–24 hours after release to cut stress.', '導入後12〜24時間は消灯・絶食するとストレスが大きく減ります。')}</li>
          <li>${L('새우·CRS·오토싱·안시는 반드시 점적 물맞댐(45~60분)을 권장합니다.', 'Always drip-acclimate shrimp, CRS, Otocinclus, and plecos slowly (45–60 min).', 'エビ・CRS・オトシンクルスは点滴法（45〜60分）を強くおすすめします。')}</li>
        </ul>
        <p style="margin:8px 0 0;"><a class="btn btn-sm btn-teal" href="${href}" target="_blank" rel="noopener">📖 ${L('물맞댐 상세 가이드 보기 ›', 'Read full acclimation guide ›', '水合わせ完全ガイド ›')}</a></p>
      </div>`;
  }

  function renderSymptomTab() {
    const cur = SYMPTOMS.find(s => s.id === activeSym) || SYMPTOMS[0];
    const href = `${pagePrefix()}${cur.article}`;
    const extraBtns = [];
    if (cur.id === 'ich') {
      extraBtns.push(`<button type="button" class="btn btn-sm btn-teal" data-tools-tab="calc">🧂 ${L('소금욕·약품 용량 계산', 'Salt & Med Calculator', '塩浴・薬量計算')}</button>`);
      extraBtns.push(`<button type="button" class="btn btn-sm" data-tool-treat="1">💊 ${L('7일 어항 치료 시작', 'Start 7-day treatment', '7日間治療を開始')}</button>`);
    } else if (cur.id.startsWith('algae')) {
      extraBtns.push(`<button type="button" class="btn btn-sm btn-teal" data-tool-algae="1">🧽 ${L('유리벽 이끼 청소', 'Scrape Glass Algae', 'コケ掃除')}</button>`);
      extraBtns.push(`<button type="button" class="btn btn-sm" data-tool-light="1">💡 ${L('조명 시간·밝기 조절', 'Adjust Light Timer', '照明を調整')}</button>`);
    } else if (cur.id === 'plant_melt') {
      extraBtns.push(`<button type="button" class="btn btn-sm btn-teal" data-tool-light="1">💡 ${L('조명 시간·밝기 조절', 'Adjust Light Timer', '照明を調整')}</button>`);
    } else if (cur.id === 'shrimp_death') {
      extraBtns.push(`<button type="button" class="btn btn-sm btn-teal" data-tool-drip="1">⏱️ ${L('새우 점적 물맞댐 (60분)', 'Shrimp Drip Timer (60m)', 'エビ点滴水合わせ')}</button>`);
      extraBtns.push(`<button type="button" class="btn btn-sm" data-tools-tab="calc">🧪 ${L('수온·TDS 환수 계산', 'Temp & TDS Calc', '水温・TDS計算')}</button>`);
    } else {
      extraBtns.push(`<button type="button" class="btn btn-sm" data-tool-report="1">🩺 ${L('어항 진단 리포트 열기', 'Open Diagnosis Report', '診断レポートを開く')}</button>`);
    }
    const wcPctForSym = cur.id === 'plant_melt' ? 0
      : cur.id === 'shrimp_death' ? 0.2
      : cur.id === 'gasp' ? 0.35
      : (cur.id.startsWith('algae') || cur.id === 'cloudy' || cur.id === 'foam') ? 0.3
      : 0.5;
    const wcPctInt = Math.round(wcPctForSym * 100);
    const wcBtnHTML = wcPctForSym > 0
      ? `<button type="button" class="btn btn-sm" data-tool-wc="${wcPctForSym}">💧 ${cur.id === 'shrimp_death'
        ? L(`시뮬 ${wcPctInt}% 소량 환수`, `Sim ${wcPctInt}% Gentle WC`, `シミュ${wcPctInt}%少量換水`)
        : L(`시뮬 ${wcPctInt}% 환수`, `Sim ${wcPctInt}% Water Change`, `シミュ${wcPctInt}%換水`)}</button><button type="button" class="btn btn-sm" data-tool-care-wc="${wcPctInt}">📒 ${L('수첩에 환수 기록', 'Log WC in Care', 'ノートに換水記録')}</button>`
      : '';
    // the answer opens right under the symptom that was tapped
    const answer = `<div class="tl-box tl-sym-ans">
        <div class="tl-sub" style="font-weight:700;margin-top:6px;">${L('주요 원인', 'Most likely causes', '主な原因')}</div>
        <ul class="tl-ul">${loc(cur.causes).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
        <div class="tl-sub" style="font-weight:700;margin-top:8px;">${L('오늘 당장 할 일', 'What to do right now', '今すぐやること')}</div>
        <ol class="tl-ul">${loc(cur.actions).map(x => `<li>${esc(x)}</li>`).join('')}</ol>
        <div class="tl-foot-links" style="margin-top:10px;">
          ${extraBtns.join('')}
          ${wcBtnHTML}
          <a class="btn btn-sm" href="${href}" target="_blank" rel="noopener">📖 ${esc(loc(cur.articleLabel))} ›</a>
        </div>
      </div>`;
    return `<div class="tl-sym-chips">${SYMPTOMS.map(s => `<button type="button" class="tl-chip ${s.id === cur.id ? 'on' : ''}" aria-expanded="${s.id === cur.id}" data-tool-sym="${s.id}">${s.icon} ${esc(loc(s.title))}</button>${s.id === cur.id ? answer : ''}`).join('')}</div>`;
  }

  function renderToolsModal() {
    const m = document.getElementById('toolsModal');
    if (!m) return;
    document.getElementById('txtToolsTitle').textContent = L('🧰 실전 물생활 계산기 · 합사 추천 · 물맞댐 · 응급 진단', '🧰 Fishkeeper Toolkit · Tankmates · Acclimation · Guides', '🧰 アクアリウム計算機・混泳・水合わせ・緊急診断');
    const tabs = [
      ['recommend', `🐟 ${L('합사 추천', 'Tankmates', '混泳おすすめ')}`],
      ['weight', `⚖️ ${L('총 무게·하중', 'Weight & load', '総重量・耐荷重')}`],
      ['calc', `💊 ${L('소금욕·수온·TDS', 'Salt · Temp · TDS', '塩浴・水温・TDS')}`],
      ['acclimate', `⏱️ ${L('물맞댐 타이머', 'Acclimate', '水合わせ')}`],
      ['symptom', `🩺 ${L('응급·이끼 진단', 'Troubleshoot', '緊急・コケ診断')}`],
    ];
    document.getElementById('toolsTabs').innerHTML = tabs.map(([id, lbl]) =>
      `<button type="button" class="tl-tab ${id === activeTab ? 'on' : ''}" data-tools-tab="${id}">${lbl}</button>`
    ).join('');
    const body = document.getElementById('toolsBody');
    if (activeTab === 'calc') saveCalcDraft();
    if (activeTab === 'recommend') { delete body.dataset.calcSig; body.innerHTML = renderRecommendTab(); }
    else if (activeTab === 'weight') { delete body.dataset.calcSig; body.innerHTML = renderWeightTab(); }
    else if (activeTab === 'calc') {
      body.innerHTML = renderCalcTab();
      const actSlotId = typeof SJ.slotsLoad === 'function' ? (SJ.slotsLoad().activeId || 'default') : 'default';
      body.dataset.calcSig = `${actSlotId}|${Math.max(1, r1((state.computed || {}).netL || 40))}|${r1((state.computed || {}).temp || 25)}`;
      updateCalcOutputs();
    }
    else if (activeTab === 'acclimate') { delete body.dataset.calcSig; body.innerHTML = renderAcclimTab(); }
    else { delete body.dataset.calcSig; body.innerHTML = renderSymptomTab(); }
  }

  function openToolsModal(tab) {
    if (tab && ['recommend', 'weight', 'calc', 'acclimate', 'symptom'].includes(tab)) activeTab = tab;
    renderToolsModal();
    document.getElementById('toolsModal')?.classList.add('open');
    updateAcclimPill();
    window.sjTrack?.('tools_open', { tab: activeTab });
  }

  function bindTools() {
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-tools-open]');
      if (btn) {
        document.getElementById('tankInfoModal')?.classList.remove('open');
        const t = btn.dataset.toolsOpen;
        openToolsModal(t === '1' ? activeTab : t);
      }
    });
    const m = document.getElementById('toolsModal');
    if (!m) return;
    m.addEventListener('click', (e) => {
      if (e.target === m || e.target.closest('[data-tools-close]')) { m.classList.remove('open'); updateAcclimPill(); return; }
      const tabBtn = e.target.closest('[data-tools-tab]');
      if (tabBtn) { if (activeTab === 'calc') saveCalcDraft(); activeTab = tabBtn.dataset.toolsTab; renderToolsModal(); updateAcclimPill(); return; }
      const symBtn = e.target.closest('[data-tool-sym]');
      if (symBtn) {
        activeSym = symBtn.dataset.toolSym; renderToolsModal();
        const now = m.querySelector(`[data-tool-sym="${activeSym}"]`);
        now?.focus?.({ preventScroll: true }); now?.scrollIntoView?.({ block: 'start' });   // a longer answer above may have closed and moved it
        return;
      }
      const rfBtn = e.target.closest('[data-rec-filter]');
      if (rfBtn) { recFilter = rfBtn.dataset.recFilter || 'all'; renderToolsModal(); return; }
      const cvBtn = e.target.closest('[data-calc-vol]');
      if (cvBtn) {
        const inp = document.getElementById('tlVol');
        if (inp) inp.value = cvBtn.dataset.calcVol;
        calcTargetMain = cvBtn.dataset.calcMain === '1';
        m.querySelectorAll?.('[data-calc-vol]')?.forEach(x => x.classList?.toggle('on', x === cvBtn));
        updateCalcOutputs();
        return;
      }
      const dpBtn = e.target.closest('[data-dose-preset]');
      if (dpBtn) {
        const [ml, perL] = String(dpBtn.dataset.dosePreset || '').split(':');
        const mlInp = document.getElementById('tlDoseMl');
        const perInp = document.getElementById('tlDosePerL');
        if (mlInp && ml) mlInp.value = ml;
        if (perInp && perL) perInp.value = perL;
        m.querySelectorAll?.('[data-dose-preset]')?.forEach(x => x.classList?.toggle('on', x === dpBtn));
        updateCalcOutputs();
        return;
      }
      const am = e.target.closest('[data-acclim-mode]');
      if (am) { acclimSetMode(am.dataset.acclimMode); renderToolsModal(); return; }
      const aj = e.target.closest('[data-acclim-jump]');
      if (aj) {
        const idx = Number(aj.dataset.acclimJump);
        const steps = ACCLIM_MODES[acclimMode].steps;
        if (idx >= 0 && idx < steps.length) { acclimDone = false; acclimWaitingNext = false; acclimStop(); acclimStep = idx; acclimLeft = steps[idx].sec; saveAcclimState(); renderToolsModal(); }
        return;
      }
      const aa = e.target.closest('[data-acclim-act]');
      if (aa) {
        const act = aa.dataset.acclimAct;
        const startTimer = () => {
          if (acclimSound) ensureAcclimAudio();
          if (acclimLeft <= 0) acclimLeft = ACCLIM_MODES[acclimMode].steps[acclimStep].sec;
          acclimWaitingNext = false;
          acclimDone = false;
          acclimRun = true;
          acclimEndTs = Date.now() + acclimLeft * 1000;
          saveAcclimState();
          acclimIv = setInterval(() => {
            acclimLeft = Math.max(0, Math.ceil((acclimEndTs - Date.now()) / 1000));
            updateAcclimDisplay();
            if (acclimLeft <= 0) {
              acclimWaitingNext = true;
              acclimStop();
              playAcclimChime();
              const isLastStep = acclimStep >= ACCLIM_MODES[acclimMode].steps.length - 1;
              showToast?.(isLastStep
                ? L('🎉 마지막 물맞댐 단계 시간이 끝났어요! 이제 생물을 본항에 입수해 주세요.', '🎉 Final acclimation step finished! You can now release the livestock into the tank.', '🎉 最終ステップ終了！生体を水槽へ導入してください。')
                : L('🔔 현재 물맞댐 단계 시간이 끝났어요! 다음 단계로 넘어가세요.', '🔔 Step timer finished! Move on to the next step.', '🔔 このステップのタイマー終了！次へ進みましょう。'), 'ok');
              if (activeTab === 'acclimate') renderToolsModal();
              updateAcclimPill();
            }
          }, 500);
          renderToolsModal();
          updateAcclimPill();
        };
        if (act === 'reset') { acclimSetMode(acclimMode); renderToolsModal(); return; }
        if (act === 'next') { acclimNextStep(); renderToolsModal(); return; }
        if (act === 'next-start') { acclimNextStep(); if (acclimLeft > 0) startTimer(); else renderToolsModal(); return; }
        if (act === 'sound') { acclimSound = !acclimSound; saveAcclimState(); if (acclimSound) { ensureAcclimAudio(); playAcclimChime(); } renderToolsModal(); return; }
        if (act === 'toggle') {
          if (acclimRun) { acclimStop(); renderToolsModal(); return; }
          startTimer();
          return;
        }
      }
      const detBtn = e.target.closest('[data-tool-detail]');
      if (detBtn) {
        const sid = detBtn.dataset.toolDetail;
        m.classList.remove('open');
        updateAcclimPill();
        SJ.openDetailModal?.('fish', sid, { returnTo: 'tools' });
        return;
      }
      const wcBtn = e.target.closest('[data-tool-wc]');
      if (wcBtn) {
        const pct = Number(wcBtn.dataset.toolWc);
        m.classList.remove('open'); updateAcclimPill();
        if (pct > 0 && pct <= 0.8 && typeof SJ.doWaterChange === 'function') SJ.doWaterChange(pct);
        else SJ.doWaterChange50?.();
        return;
      }
      const careWcBtn = e.target.closest('[data-tool-care-wc]');
      if (careWcBtn) {
        const pct = Number(careWcBtn.dataset.toolCareWc) || 30;
        const noteStr = L(`응급 환수 ${pct}%`, `Emergency ${pct}% WC`, `緊急換水 ${pct}%`);
        const slotSnap = typeof SJ.getCareSlot === 'function' ? SJ.getCareSlot() : 'default';
        const res = SJ.careQuickLog?.('wc', noteStr);
        if (res) {
          const undoSlot = (typeof res === 'object' && res.slotId) ? res.slotId : slotSnap;
          const undoDate = (typeof res === 'object' && res.date) ? res.date : (() => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); })();
          const nm = (typeof res === 'object' && res.tankName) ? ` (${res.tankName})` : '';
          showToast?.(L(`📒 실제 어항 관리 수첩${nm}에 오늘 환수(${pct}%)를 기록했어요`, `📒 Logged today's ${pct}% water change in Care Notebook${nm}`, `📒 今日の換水(${pct}%)をお世話ノート${nm}に記録しました`), 'ok', {
            label: L('되돌리기', 'Undo', '元に戻す'),
            epoch: false,
            fn: () => {
              if (typeof SJ.careLoad !== 'function' || typeof SJ.careSave !== 'function') return;
              const cur = SJ.careLoad(undoSlot);
              const idx = (cur.log || []).findIndex(x => x.d === undoDate && x.k === 'wc' && x.v === noteStr);
              if (idx >= 0) {
                cur.log.splice(idx, 1);
                SJ.careSave(cur, undoSlot);
                SJ.renderCare?.();
                showToast?.(L('↩ 응급 환수 기록을 취소했어요', '↩ Undid emergency WC log', '↩ 緊急換水記録を取り消しました'), 'ok');
              }
            }
          });
        }
        return;
      }
      if (e.target.closest('[data-tool-algae]')) {
        m.classList.remove('open'); updateAcclimPill();
        SJ.scrapeAlgae?.();
        return;
      }
      if (e.target.closest('[data-tool-treat]')) {
        m.classList.remove('open'); updateAcclimPill();
        const bt = document.getElementById('btnTreat');
        if (bt && !bt.hidden) bt.click();
        else {
          const prev = state.treatUntil;
          state.treatUntil = Math.max(state.treatUntil || 0, (state.simDay || 1) + 7);
          SJ.calculateEcosystem?.(); SJ.updateAllDisplays?.();
          showToast?.(L('💊 7일간 예방·치료 모드를 켰어요 (매일 수온·수질 관찰, 새우·수초 항은 격리 권장)', '💊 Started 7-day treatment mode (monitor temp & water daily; quarantine shrimp/plants)', '💊 7日間治療モードを開始しました'), 'ok', {
            label: L('되돌리기', 'Undo', '元に戻す'),
            fn: () => { state.treatUntil = prev; SJ.calculateEcosystem?.(); SJ.updateAllDisplays?.(); }
          });
        }
        return;
      }
      if (e.target.closest('[data-tool-light]')) {
        m.classList.remove('open'); updateAcclimPill();
        if (document.body.classList.contains('tank-full')) {
          if (SJ.fsTab !== 'care') SJ.fsOpen?.('care');
          SJ.openCarePanel?.('lightBar');
        } else if (document.body.classList.contains('in-shop')) {
          state.gearStep = 'light';
          SJ.openShop?.('layout', 'gear');
          SJ.renderControlTab?.();
        } else {
          SJ.openCarePanel?.('lightBar');
        }
        return;
      }
      if (e.target.closest('[data-tool-report]')) {
        m.classList.remove('open'); updateAcclimPill();
        const rs = document.getElementById('reportSheet');
        if (rs) rs.hidden = false;
        return;
      }
      if (e.target.closest('[data-tool-drip]')) {
        if (isAcclimIdle()) acclimSetMode('drip');
        activeTab = 'acclimate';
        renderToolsModal();
        updateAcclimPill();
        return;
      }
      const addBtn = e.target.closest('[data-tool-add-fish]');
      if (addBtn) {
        const sid = addBtn.dataset.toolAddFish, n = Math.max(1, Number(addBtn.dataset.toolAddN) || 1);
        const sp = SPECIES.find(s => s.id === sid);
        if (!sp) return;
        historyCheckpoint?.();
        const outId = addBtn.dataset.toolOut, outSp = outId && outId !== sid && SPECIES.find(s => s.id === outId);
        if (outSp) state.stockCounts[outId] = 0;
        state.stockCounts[sid] = (state.stockCounts[sid] || 0) + n;
        notifyFishChange?.(sid, n);
        SJ.recalcAndRenderAll?.(true);
        historyCheckpoint?.();
        addLog?.(outSp ? L(`🔁 합사 추천으로 ${loc(outSp.name)} 대신 ${loc(sp.name)} ${n}마리`, `🔁 Swapped ${loc(outSp.name)} for ${n} ${loc(sp.name)}`, `🔁 ${loc(outSp.name)}を${loc(sp.name)}${n}匹に入れ替え`) : L(`🐟 합사 추천으로 ${loc(sp.name)} ${n}마리 추가`, `🐟 Added ${n} ${loc(sp.name)} from recommendations`, `🐟 おすすめから${loc(sp.name)}を${n}匹追加`));
        const takeBack = SJ.historyUndoer();
        showToast?.(outSp ? L(`🔁 ${loc(outSp.name)} 대신 ${loc(sp.name)} ${n}마리로 바꿨어요`, `🔁 ${loc(outSp.name)} swapped for ${n} ${loc(sp.name)}`, `🔁 ${loc(outSp.name)}を${loc(sp.name)}${n}匹に入れ替えました`) : L(`✅ ${loc(sp.name)} ${n}마리를 추가했어요`, `✅ Added ${n} ${loc(sp.name)}`, `✅ ${loc(sp.name)}を${n}匹追加しました`), 'ok', {
          label: L('되돌리기', 'Undo', '元に戻す'),
          fn: () => { takeBack(); renderToolsModal(); }
        });
        renderToolsModal();
      }
    });
    m.addEventListener('input', (e) => {
      if (activeTab === 'calc' && e.target.id && e.target.id.startsWith('tl')) {
        if (e.target.id === 'tlVol') { calcTargetMain = null; m.querySelectorAll?.('[data-calc-vol]')?.forEach(x => x.classList?.remove('on')); }
        if (e.target.id === 'tlDoseMl' || e.target.id === 'tlDosePerL') m.querySelectorAll?.('[data-dose-preset]')?.forEach(x => x.classList?.remove('on'));
        updateCalcOutputs();
      }
    });
    m.addEventListener('change', (e) => {
      if (activeTab === 'calc' && e.target.id && e.target.id.startsWith('tl')) updateCalcOutputs();
    });
    loadAcclimState();
    if (acclimRun && acclimEndTs > Date.now()) {
      acclimIv = setInterval(() => {
        acclimLeft = Math.max(0, Math.ceil((acclimEndTs - Date.now()) / 1000));
        updateAcclimDisplay();
        if (acclimLeft <= 0) {
          acclimWaitingNext = true;
          acclimStop();
          playAcclimChime();
          const isLastStep = acclimStep >= (ACCLIM_MODES[acclimMode]?.steps?.length || 1) - 1;
          showToast?.(isLastStep
            ? L('🎉 마지막 물맞댐 단계가 끝났어요! 이제 생물을 어항에 입수하세요.', '🎉 Final acclimation step finished! You can now release the livestock into the tank.', '🎉 最後の水合わせステップが終了しました！生体を水槽へ導入してください。')
            : L('🔔 현재 물맞댐 단계 시간이 끝났어요! 다음 단계로 넘어가세요.', '🔔 Step timer finished! Move on to the next step.', '🔔 このステップのタイマー終了！次へ進みましょう。'), 'ok');
          if (activeTab === 'acclimate') renderToolsModal();
          updateAcclimPill();
        }
      }, 500);
      updateAcclimPill();
    } else if (acclimWaitingNext) {
      updateAcclimPill();
    }
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible' && acclimRun && acclimEndTs) {
          acclimLeft = Math.max(0, Math.ceil((acclimEndTs - Date.now()) / 1000));
          updateAcclimDisplay();
        }
      });
    }
  }

  const isAcclimIdle = () => !acclimRun && !acclimWaitingNext && (acclimDone || (acclimStep === 0 && acclimLeft >= (ACCLIM_MODES[acclimMode]?.steps?.[0]?.sec || 0)));
  Object.assign(SJ, {
    calcTankWeight, renderTankWeightBox, recommendTankmates,
    calcSaltDose, calcLiquidDose, calcWaterChangeTemp, calcTapMix, calcTdsMix,
    SYMPTOMS, openToolsModal, renderToolsModal, bindTools,
    updateAcclimPill, acclimSetMode, isAcclimIdle
  });
})(typeof window !== 'undefined' ? (window.__SJ = window.__SJ || {}) : (globalThis.__SJ = globalThis.__SJ || {}));
