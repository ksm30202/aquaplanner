// app/features/presets.js — Sujoda runtime module
(function (SJ) {
  'use strict';
  const {
    TANK_PRESETS, FILTERS, LIGHTS, SUBSTRATES, L, loc, BASK_LAMPS, HEATERS, SETUP_PRESETS, PRESET_GROUPS, t, state, trackOnce, getItemCm, historyCheckpoint, nextUid, FLOAT_IDS, PLANTS, addEvent, photo, syncWiringAuto, addLog, showToast
  } = SJ;

  // =========================================================================
  // 10-G. RECOMMENDED SETUPS — MODAL & APPLIER
  // =========================================================================
  function presetSummary(p) {
    const tk = TANK_PRESETS.find(x => x.id === p.cfg.tankPresetId);
    const w = p.cfg.tankPresetId === 'custom' ? (Number(p.cfg.customW) || 60) : (tk?.w || 60);
    const d = p.cfg.tankPresetId === 'custom' ? (Number(p.cfg.customD) || 30) : (tk?.d || 30);
    const h = p.cfg.tankPresetId === 'custom' ? (Number(p.cfg.customH) || 36) : (tk?.h || 36);
    const wl = Number(p.cfg.waterLevel ?? 1);
    const subCm = p.cfg.substrateId === 'bare' ? 0 : (Number(p.cfg.substrateDepthCm) || 0);
    const sh = p.cfg.substrateShape || 'flat', shCm = Number(p.cfg.substrateShapeCm) || 0;
    const moundAvg = (p.cfg.substrateId !== 'bare' && sh !== 'flat' && shCm > 0) ? (sh === 'island' ? shCm * 0.48 : shCm * 0.5) : 0;
    const subVolL = p.cfg.substrateId === 'bare' ? 0 : (w * d * (subCm + moundAvg * 0.6)) / 1000;
    const HS = SJ.HARDSCAPES || [];
    const sf = (sz) => (typeof SJ.sizeFactor === 'function' ? SJ.sizeFactor(sz) : (sz === 'L' ? 1.4 : (sz === 'S' ? 0.68 : 1)));
    let hardVolL = 0;
    (p.hard || []).forEach(([hid, sz]) => {
      const def = HS.find(x => x.id === hid);
      if (def && def.volL) hardVolL += def.volL * Math.pow(sf(sz), 3);
    });
    const grossL = (w * d * h * wl) / 1000;
    const netL = Math.max(Math.min(5, grossL * 0.5), Math.round((grossL * 0.92 - subVolL - hardVolL) * 10) / 10);
    const flts = (p.cfg.selectedFilterIds || []).map(id => FILTERS.find(x => x.id === id)).filter(Boolean);
    const f = flts[0];
    const lt = LIGHTS.find(x => x.id === p.cfg.lightId);
    const ht = HEATERS.find(x => x.id === p.cfg.heaterId);
    const bk = BASK_LAMPS.find(b => b.id === (p.cfg.baskLampId || 'none'));
    const sub = SUBSTRATES.find(x => x.id === p.cfg.substrateId);
    const co2 = { none: L('CO₂ 없음', 'No CO₂', 'CO₂なし'), diy: L('자작 CO₂', 'DIY CO₂', '発酵式CO₂'), pressurized: L('고압 CO₂', 'Pressurised CO₂', '添加式CO₂') }[p.cfg.co2Mode];
    const fishN = Object.values(p.fish).reduce((a, b) => a + b, 0);
    const pw = typeof SJ.estimatePowerForSetup === 'function' ? SJ.estimatePowerForSetup({
      ...p.cfg,
      roomTemp: 21,
      hardscapeItems: (p.hard || []).map(([id, size]) => ({ id, size })),
      stockCounts: p.fish || {}
    }) : null;
    const kwh = pw ? pw.kwh : (
      flts.reduce((a, x) => a + (x.watts || 0), 0) * 24
      + (lt?.watts || 0) * 8 * ((p.cfg.lightBrightness ?? 100) / 100)
      + (ht && ht.id !== 'none' ? (ht.watts || 0) * 6 : 0)
      + (bk && bk.id !== 'none' ? (bk.watts || 0) * 10 : 0)
    ) * 30 / 1000;
    const estPower = pw && pw.cost ? `${pw.cost}/${L('월', 'mo', '月')}` : (
      (typeof SJ.money === 'function' && typeof SJ.powerRate === 'function')
        ? `${SJ.money(kwh * SJ.powerRate())}/${L('월', 'mo', '月')}`
        : ''
    );
    const netVol = typeof SJ.fmtVol === 'function' ? SJ.fmtVol(netL) : `${netL}L`;
    const bask = loc(bk?.name);
    const heater = loc(ht?.name);
    const customDim = state.lang === 'en' ? `${w}×${d}×${h}cm (${Math.round(w / 2.54)}×${Math.round(d / 2.54)}×${Math.round(h / 2.54)}")` : `${w}×${d}×${h}cm`;
    const filter = flts.map(x => loc(x.name)).join(' + ');
    return { bask, heater, netVol, estPower, tank: p.cfg.tankPresetId === 'custom' ? customDim : loc(tk?.name), filter, light: loc(lt?.name), sub: loc(sub?.name).split(' (')[0].split('（')[0], co2, fishN, plantN: presetPlantRows(p).length, hardN: p.hard.length };
  }

  // what the setup costs to start with, from the same list the shopping checklist shows once it is applied
  function presetBudget(p) {
    return SJ.estimateSetupBudget ? SJ.estimateSetupBudget({
      ...p.cfg,
      hardscapeItems: (p.hard || []).map(([id, size]) => ({ id, size })),
      plantItems: presetPlantRows(p).map(([id, size]) => ({ id, size })),
      stockCounts: p.fish || {}
    }) : '';
  }

  SJ.presetGroup = 'fish';
  SJ.presetLevel = 0;   // 0 = all levels
  SJ.presetSize = 'all';   // 'all' | 's' (<=45cm) | 'm' (46~75cm) | 'l' (>=76cm)
  SJ.presetQuery = '';
  function presetWidthCm(p) {
    if (p.cfg.tankPresetId === 'custom') return Number(p.cfg.customW) || 60;
    return TANK_PRESETS.find(x => x.id === p.cfg.tankPresetId)?.w || 60;
  }
  function presetSizeBucket(p) {
    const w = presetWidthCm(p);
    return w <= 45 ? 's' : (w <= 75 ? 'm' : 'l');
  }
  function presetMatchesQuery(p, q) {
    if (!q) return true;
    const s = presetSummary(p);
    const grp = PRESET_GROUPS.find(g => g.id === (p.group || 'fish'));
    const grpTxt = grp ? `${grp.id} ${grp.name?.ko || ''} ${grp.name?.en || ''} ${grp.name?.ja || ''} ${grp.words || ''}` : '';
    const fishNames = Object.keys(p.fish || {}).map(id => {
      const sp = (SJ.SPECIES || []).find(x => x.id === id);
      return sp ? `${sp.name?.ko || ''} ${sp.name?.en || ''} ${sp.name?.ja || ''}` : id;
    }).join(' ');
    const plantNames = (p.plants || []).map(x => {
      const id = Array.isArray(x) ? x[0] : x;
      const pl = (PLANTS || []).find(o => o.id === id);
      return pl ? `${pl.name?.ko || ''} ${pl.name?.en || ''} ${pl.name?.ja || ''}` : id;
    }).join(' ');
    const hardNames = (p.hard || []).map(x => {
      const id = Array.isArray(x) ? x[0] : x;
      const hs = (SJ.HARDSCAPES || []).find(o => o.id === id);
      return hs ? `${hs.name?.ko || ''} ${hs.name?.en || ''} ${hs.name?.ja || ''}` : id;
    }).join(' ');
    const hay = `${p.id} ${grpTxt} ${p.title?.ko || ''} ${p.title?.en || ''} ${p.title?.ja || ''} ${p.desc?.ko || ''} ${p.desc?.en || ''} ${p.desc?.ja || ''} ${loc(p.level)} ${s.tank} ${s.filter} ${s.sub} ${s.co2} ${(loc(p.tips) || []).join(' ')} ${fishNames} ${plantNames} ${hardNames}`;
    return SJ.matchSearch ? SJ.matchSearch(hay, q) : q.split(/\s+/).every(tok => hay.toLowerCase().includes(tok));
  }
  function renderPresetResultsHTML() {
    const q = String(SJ.presetQuery || '').trim().toLowerCase();
    const escQ = String(SJ.presetQuery || '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
    const fitQ = (p) => SJ.searchRank ? SJ.searchRank([p.title?.ko, p.title?.en, p.title?.ja, ...Object.keys(p.fish || {}).flatMap(id => Object.values((SJ.SPECIES || []).find(x => x.id === id)?.name || {}))], q) : 0;
    const all = q ? SETUP_PRESETS.filter(p => presetMatchesQuery(p, q)).map(p => [fitQ(p), p]).sort((a, b) => a[0] - b[0]).map(x => x[1]) : SETUP_PRESETS.filter(p => (p.group || 'fish') === SJ.presetGroup);
    // the level tabs exist only on the fish tab when not searching across all categories
    const byLevel = (!q && SJ.presetGroup === 'fish' && SJ.presetLevel) ? all.filter(p => p.stars === SJ.presetLevel) : all;
    const sizeOpts = [
      ['all', L('📏 전체 크기', '📏 All sizes', '📏 全サイズ')],
      ['s', L('≤45cm 소형', '≤45cm Small', '≤45cm 小型')],
      ['m', L('60cm (2자)', '60cm Med', '60cm水槽')],
      ['l', L('≥90cm 대형', '≥90cm Large', '≥90cm 大型')]
    ];
    const sizeCount = (k) => k === 'all' ? byLevel.length : byLevel.filter(p => presetSizeBucket(p) === k).length;
    const list = SJ.presetSize && SJ.presetSize !== 'all' ? byLevel.filter(p => presetSizeBucket(p) === SJ.presetSize) : byLevel;
    const ids = (p) => [...new Set([...p.hard.map(h => 'hardscape:' + h[0]), ...p.plants.map(x => 'plant:' + x[0]), ...Object.keys(p.fish).map(id => 'fish:' + id)])];
    const itemShortName = (kind, id) => {
      const def = kind === 'fish'
        ? (SJ.SPECIES || []).find(x => x.id === id)
        : kind === 'plant'
          ? (PLANTS || []).find(x => x.id === id)
          : (SJ.HARDSCAPES || []).find(x => x.id === id);
      return def ? loc(def.name).split(' (')[0].split('（')[0].trim() : id;
    };
    const escAttr = (s) => String(s || '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
    const totalPresets = SETUP_PRESETS.length;
    return `${q ? `<div class="ps-search-note">${L(`전체 ${totalPresets}종 중 "${escQ}" 검색 결과 ${list.length}개`, `${list.length} matches across all ${totalPresets} setups for "${escQ}"`, `全${totalPresets}セット中「${escQ}」の一致 ${list.length}件`)}</div>` : ''}
      <div class="ps-top-row">
        ${(() => { const cur = PRESET_GROUPS.find(g => g.id === SJ.presetGroup) || PRESET_GROUPS[0], n = (id) => SETUP_PRESETS.filter(p => (p.group || 'fish') === id).length, unit = L('개', '', '件');
          return `<div class="ps-groups">
          <button type="button" class="ps-combo-btn" data-ps-combo aria-haspopup="listbox" aria-expanded="false">${q ? `🔍 ${L('전체 검색 중', 'Searching all', '全体検索中')}<small>${totalPresets}${unit}</small>` : `${cur.icon} ${loc(cur.name)}<small>${n(cur.id)}${unit}</small>`}<span class="ps-caret">▾</span></button>
          <div class="ps-combo-list" role="listbox">${PRESET_GROUPS.map(g => `<button type="button" role="option" aria-selected="${g.id === cur.id}" class="ps-combo-opt ${g.id === cur.id ? 'active' : ''}" data-preset-group="${g.id}">${g.icon} ${loc(g.name)}<small>${n(g.id)}${unit}</small></button>`).join('')}</div>
        </div>`; })()}
        <select class="ps-size-sel ${SJ.presetSize && SJ.presetSize !== 'all' ? 'active' : ''}" data-preset-size-sel aria-label="${L('수조 크기 필터', 'Tank size filter', '水槽サイズ絞り込み')}">${sizeOpts.map(([k, lb]) => {
          const cnt = sizeCount(k);
          return `<option value="${k}" ${SJ.presetSize === k ? 'selected' : ''} ${cnt === 0 && k !== 'all' && SJ.presetSize !== k ? 'disabled' : ''}>${lb}${k !== 'all' ? ` (${cnt})` : ''}</option>`;
        }).join('')}</select>
      </div>
      ${!q && SJ.presetGroup === 'fish' ? `<div class="ps-levels">${[[0, L('전체', 'All', 'すべて')], [1, L('🌱 입문', '🌱 First', '🌱 入門')], [2, L('🌿 초보', '🌿 Beginner', '🌿 初心者')], [3, L('🪨 중수', '🪨 Intermediate', '🪨 中級')], [4, L('👑 고수', '👑 Advanced', '👑 上級')]].map(([v, t]) => `<button type="button" class="btn btn-sm ${SJ.presetLevel === v ? 'btn-teal active' : ''}" data-preset-level="${v}">${t} <small>${v ? all.filter(p => p.stars === v).length : all.length}</small></button>`).join('')}</div>
      <p class="ps-level-note">${[L('입문 → 고수로 갈수록 수질 적응력·먹이 반응·합사·번식·장비 요구가 까다로워져요.', 'From First to Advanced, water tolerance, feeding, tankmates, breeding and gear get more demanding.', '入門→上級になるほど水質適応・餌・混泳・繁殖・機材の要求が厳しくなります。'), L('물잡이 직후에도 잘 버티고 기본 사료에 빨리 적응하는 강한 어종', 'Tough fish that cope with a just-cycled tank and take ordinary food', '立ち上げ直後でも丈夫で、普通の餌にすぐ慣れる魚'), L('24~26°C 유지와 주기적인 부분 환수만 지키면 건강한 대중 어종', 'Popular fish that thrive with 24–26°C and regular partial water changes', '24〜26°Cと定期的な部分換水で元気に育つ定番魚'), L('약산성 연수 등 수질 조건, 까다로운 식성·영역 다툼을 다뤄야 하는 어종', 'Fish that need specific water, picky feeding or territory management', '弱酸性の軟水など水質条件、難しい食性や縄張りを扱う魚'), L('대형 수조·정교한 여과·RO수·생먹이·자연 번식 유도 등 깊은 노하우가 필요한 어종', 'Big tanks, precise filtration, RO water, live food and breeding know-how', '大型水槽・精密なろ過・RO水・生餌・繁殖誘導など深いノウハウが必要')][SJ.presetLevel]}</p>` : ''}
      ${!q && SJ.presetGroup === 'value' ? `<p class="ps-level-note">${L('꼭 필요한 장비와 잘 자라는 수초만 담은 세팅이에요. 금액은 대략의 추정치이고, 생물 값은 빠져 있어요. 이미 있는 물건은 적용한 뒤 준비물 목록에서 체크하면 빼고 계산해요.', 'Only the gear you need and plants that grow easily. Prices are rough estimates without livestock. After applying one, tick what you already own in the shopping list and it is left out of the total.', '必要な機材とよく育つ水草だけのセットです。金額はおおよその目安で、生体代は含みません。適用後に準備リストで持っている物にチェックすると、その分を除いて計算します。')}</p>` : ''}
      ${!q && SJ.presetGroup === 'native' ? `<div class="ps-legal">⚠️ ${L('멸종위기 야생생물과 포획 금지 기간·구역의 물고기는 잡거나 기를 수 없어요. 기르던 물고기는 하천에 풀어 주지 마세요.', 'Protected species, and fish from closed seasons or protected waters, may not be caught or kept. Never release kept fish into a river.', '絶滅危惧種や、禁漁期・保護区域の魚は捕ったり飼ったりできません。飼っていた魚を川に放さないでください。')} <a href="${state.lang === 'ko' ? '' : state.lang + '/'}article-native.html" target="_blank" rel="noopener" style="color: inherit; font-weight: 700;">${L('토종 민물고기 가이드', 'Native fish guide', '在来魚ガイド')} →</a></div>` : ''}
      ${!q && SJ.presetGroup === 'world' ? `<div class="ps-legal">🌏 ${L('다른 나라의 토종어로 꾸민 세팅이에요. 국내에서 정식으로 분양되는 개체만 들이고, 어떤 물고기도 하천이나 저수지에 풀어 주지 마세요.', 'Setups built from the native fish of other countries. Only buy fish legally sold where you live, and never release any fish into rivers or ponds.', '他の国の在来魚でつくったセットです。国内で正式に販売されている個体だけを迎え、どの魚も川や池に放さないでください。')}</div>` : ''}
      ${!q && SJ.presetGroup === 'biotope' ? `<div class="ps-legal">🌍 ${L('한 지역의 자연 서식지를 본뜬 세팅이에요. 그 지역의 물고기를 중심으로 바닥 재료와 물색, 물살까지 맞췄어요. 수초와 이끼 청소 생물 일부는 다른 지역 종이에요.', 'Each setup copies one natural habitat: fish from that region, with matching floor materials, water colour and current. Some plants and algae eaters come from elsewhere.', '一つの地域の自然の生息地を再現したセットです。その地域の魚を中心に、底の素材・水の色・流れを合わせました。水草とコケ取り生体の一部は別の地域の種です。')}</div>` : ''}
      ${!q && SJ.presetGroup === 'turtle' ? `<div class="ps-legal">⚠️ ${L('붉은귀거북·노랑배거북 등 붉은귀거북속 전종, 리버쿠터, 중국줄무늬목거북, 플로리다붉은배거북, 늑대거북·악어거북은 생태계교란 생물이라 새로 사거나 팔 수 없어요. 어떤 거북도 자연에 풀어 주면 안 돼요.', 'Rules differ by country. In the EU, pond sliders (Trachemys scripta, including red-eared sliders) are a listed invasive species, with restrictions on sale, keeping, breeding and release, and other places restrict sliders or snapping turtles too. Check your local rules before getting a turtle, and never release any turtle.', '日本ではアカミミガメは条件付特定外来生物です。今飼っている個体は飼い続けられますが、販売・購入・輸入・野外への放出は禁止されています。カミツキガメは特定外来生物で、飼育は原則として禁止です。どのカメも野外に放さないでください。')}</div>` : ''}
      ${list.length ? list.map(p => {
        const s = presetSummary(p);
        return `<div class="ps-card" style="--ps:${p.color}">
          <div class="ps-top"><span class="ps-level">${p.icon} ${loc(p.level)}</span><span class="ps-stars">${'★'.repeat(p.stars)}${'☆'.repeat(4 - p.stars)}</span></div>
          <div class="ps-title">${loc(p.title)}</div>
          <div class="ps-desc">${loc(p.desc)}</div>
          <div class="ps-spec">
            <span>📏 ${s.tank}</span><span>💧 ${s.netVol}</span><span>🧽 ${s.filter}</span>${p.group === 'turtle' ? `<span>☀️ ${s.bask}</span>` : `<span>💡 ${s.light}</span>`}<span>🟫 ${s.sub}${p.cfg.substrateId === 'bare' ? '' : ` ${p.cfg.substrateDepthCm}cm`}</span>${s.heater ? `<span>🌡️ ${s.heater}</span>` : ''}${p.cfg.co2Mode && p.cfg.co2Mode !== 'none' ? `<span>🫧 ${s.co2}</span>` : ''}${s.estPower ? `<span>⚡ ~${s.estPower}</span>` : ''}${(b => b ? `<span>💰 ${b} ${L('(생물 별도)', '(excl. livestock)', '（生体別）')}</span>` : '')(presetBudget(p))}
          </div>
          <div class="ps-thumbs">${ids(p).map(k => { const [kind, id] = k.split(':'); const nm = itemShortName(kind, id); return `<canvas class="pa-thumb" width="102" height="81" data-thumb-kind="${kind}" data-thumb-id="${id}" data-detail-kind="${kind}" data-detail-id="${id}" title="${escAttr(nm)}" role="button" tabindex="0" aria-label="${escAttr(nm)}"></canvas>`; }).join('')}</div>
          <div class="ps-roster">${Object.entries(p.fish || {}).filter(([, n]) => n > 0).map(([fid, n]) => `<button type="button" class="ps-chip ps-chip-fish" data-detail-kind="fish" data-detail-id="${fid}">🐟 ${escAttr(itemShortName('fish', fid))} ×${n}</button>`).join('')}${[...new Set((p.plants || []).map(x => x[0]))].slice(0, 5).map(pid => `<button type="button" class="ps-chip ps-chip-plant" data-detail-kind="plant" data-detail-id="${pid}">🌿 ${escAttr(itemShortName('plant', pid))}</button>`).join('')}${[...new Set((p.plants || []).map(x => x[0]))].length > 5 ? `<span class="ps-chip-more">+${[...new Set((p.plants || []).map(x => x[0]))].length - 5}</span>` : ''}</div>
          <div class="ps-count">${L(`구조물 ${s.hardN} · 수초 ${s.plantN} · 생물 ${s.fishN}마리`, `${s.hardN} hardscape · ${s.plantN} plant${s.plantN === 1 ? '' : 's'} · ${s.fishN} animal${s.fishN === 1 ? '' : 's'}`, `レイアウト素材 ${s.hardN}・水草 ${s.plantN}・生体 ${s.fishN}匹`)}</div>
          <ul class="ps-tips">${loc(p.tips).map(x => `<li>${x}</li>`).join('')}</ul>
          <button type="button" class="btn btn-teal btn-sm ps-apply" data-preset-apply="${p.id}">${L('이 세팅 적용', 'Apply this setup', 'このセットを適用')}</button>
        </div>`;
      }).join('') : `<div class="ps-empty"><p>${q ? L('검색 조건에 맞는 추천 세팅이 없어요.', 'No recommended setups match your search.', '検索条件に合うおすすめセットがありません。') : L('선택한 수조 크기에 해당하는 추천 세팅이 없어요.', 'No recommended setups match this tank size.', '選択した水槽サイズに合うおすすめセットがありません。')}</p><button type="button" class="btn btn-sm" ${q ? 'data-preset-clear-q="1"' : 'data-preset-size="all"'}>${q ? L('검색·필터 초기화', 'Clear search & filter', '検索・条件をリセット') : L('전체 크기 보기', 'Show all sizes', '全サイズを表示')}</button></div>`}`;
  }
  function renderPresetModalHTML() {
    const q = String(SJ.presetQuery || '').trim();
    const escQ = String(SJ.presetQuery || '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
    return `<p class="ps-intro">${L('물생활 경험에 맞는 세팅을 고르면 수조·장비·바닥재·수초·물고기가 한 번에 배치돼요. 적용 후 마음대로 바꿀 수 있고 ↶ 로 되돌릴 수 있어요.', 'Pick a level and the tank, gear, substrate, plants and fish are set up in one go. Change anything afterwards, or ↶ to undo.', '経験に合わせて選ぶと、水槽・機材・底床・水草・魚が一度に配置されます。適用後も自由に変更でき、↶ で元に戻せます。')}</p>
      <div class="ps-search-row">
        <input id="psSearch" type="search" value="${escQ}" placeholder="${L('🔍 어종·컨셉·초성 검색 (예: 베타, 새우, 쉬리, ㄱㅍ, 거북이...)', '🔍 Search setups (e.g. betta, shrimp, amazon, turtle, low-tech...)', '🔍 セット検索（ベタ・エビ・グッピー・カメ・陰性など）')}" aria-label="${L('추천 세팅 검색', 'Search setups', 'おすすめセット検索')}">
        <button type="button" class="btn btn-sm" data-preset-clear-q="1" aria-label="${L('검색 초기화', 'Clear search', '検索クリア')}" ${q ? '' : 'hidden'}>✕</button>
      </div>
      <div id="psResults">${renderPresetResultsHTML()}</div>`;
  }

  function openPresetModal() {
    trackOnce('preset_open', { group: String(SJ.presetGroup || 'fish') });
    document.getElementById('presetTitle').textContent = L('🎯 경험별 추천 세팅', '🎯 Recommended setups', '🎯 経験別おすすめセット');
    document.getElementById('presetBody').innerHTML = renderPresetModalHTML();
    document.getElementById('presetModal').classList.add('open');
    SJ.drawAllThumbnails();
  }

  // a preset's plant rows: [id, size, nx], or a span [id, size, from, to] filled side by side for the preset's tank width;
  // an optional fifth value is where it stands front to back (0 back glass … 1 front glass), so the layout has depth in 3D
  function presetPlantRows(p) {
    const tk = TANK_PRESETS.find(x => x.id === p.cfg.tankPresetId);
    const Wcm = p.cfg.tankPresetId === 'custom' ? (Number(p.cfg.customW) || 60) : (tk?.w || 60);
    const out = [];
    p.plants.forEach(([pid, size, a, b, nz]) => {
      const n = b == null ? 1 : Math.max(1, Math.round((b - a) / Math.max(0.04, getItemCm(pid, size).w * 0.9 / Wcm)) + 1);
      for (let i = 0; i < n; i++) out.push([pid, size, n === 1 ? (b == null ? a : (a + b) / 2) : a + (b - a) * i / (n - 1), nz == null ? null : Math.max(0.05, Math.min(0.95, nz + (i % 2 ? 0.05 : -0.03) + (i % 3 === 2 ? 0.04 : 0)))]);   // a row is planted a little unevenly
    });
    return out;
  }
  // what the tank holds, in short: used to tell whether the visitor changed anything since a setup or template was applied
  function tankSig() {
    const it = (a) => (a || []).map(x => [x.id, x.size || 'M', Math.round((x.nx || 0) * 100), Math.round((x.ny || 0) * 100), Math.round((x.rot || 0) * 10), x.flip ? 1 : 0, x.z ?? '', typeof x.nz === 'number' ? Math.round(x.nz * 100) : ''].join(':')).sort().join(',');
    return [
      state.tankPresetId, state.customW, state.customD, state.customH,
      state.substrateId, state.substrateDepthCm, state.substrateSlopeCm, state.substrateShape, state.substrateShapeCm,
      (state.selectedFilterIds || []).join('+'), state.heaterId, state.coolerId, state.lightId, state.lightBrightness,
      state.co2Mode, state.co2Bps, state.airPumpId, state.wavePumpId, state.baskLampId, state.waterLevel, state.roomTemp, state.liquidFert ? 1 : 0,
      Object.entries(state.stockCounts || {}).filter(([, n]) => n > 0).map(([k, n]) => k + n).sort().join(','),
      it(state.plantItems), it(state.hardscapeItems)
    ].join('|');
  }
  // a recommended setup / layout template replaces the tank (and so the auto-saved one): ask first when it holds the visitor's own work
  function confirmReplace(kind, go) {
    const own = kind === 'layout'
      ? (state.plantItems.length || state.hardscapeItems.length)
      : kind === 'backup'
        ? ((!SJ.isTankEmpty() && !SJ.isExampleTank?.()) || (SJ.slotsLoad?.().slots?.length || 0) > 0)   // the example tank a newcomer never made is nothing to lose
        : !SJ.isTankEmpty();
    if (!own || (kind !== 'reset' && kind !== 'backup' && state._presetSig === tankSig())) { go(); return; }
    const old = document.getElementById('replaceConfirm'); if (old) old.remove();
    const bd = document.createElement('div'); bd.id = 'replaceConfirm'; bd.className = 'rc-bd'; bd.setAttribute('role', 'alertdialog'); bd.setAttribute('aria-modal', 'true');
    const card = document.createElement('div'); card.className = 'rc-card';
    const h = document.createElement('div'); h.className = 'rc-title';
    h.textContent = kind === 'layout'
      ? L('⚠️ 지금 레이아웃이 바뀌어요', '⚠️ This replaces your layout', '⚠️ 今のレイアウトが置き換わります')
      : kind === 'reset'
        ? L('⚠️ 지금 어항을 초기화할까요?', '⚠️ Reset this tank?', '⚠️ 今の水槽をリセットしますか？')
        : kind === 'slot'
          ? L('⚠️ 저장된 슬롯으로 바꿀까요?', '⚠️ Switch to this saved slot?', '⚠️ 保存スロットに切り替えますか？')
          : kind === 'backup'
            ? L('⚠️ 백업 파일로 덮어쓸까요?', '⚠️ Restore from backup file?', '⚠️ バックアップファイルで上書きしますか？')
            : L('⚠️ 지금 어항이 바뀌어요', '⚠️ This replaces your tank', '⚠️ 今の水槽が置き換わります');
    const t = document.createElement('div'); t.id = 'replaceConfirmText'; t.className = 'rc-body';
    t.textContent = kind === 'layout'
      ? L('지금 심어 둔 수초와 돌·유목 배치가 이 구도로 바뀌고, 자동 저장된 어항도 함께 바뀌어요. 물고기와 장비는 그대로예요. 적용한 뒤 ↶ 로 되돌릴 수 있어요.', 'The plants, rocks and wood you placed are replaced by this layout, and so is the auto-saved tank. Fish and equipment stay. You can undo with ↶ afterwards.', '植えた水草と石・流木の配置がこの構図に置き換わり、自動保存された水槽も一緒に変わります。魚と機材はそのままです。適用後は ↶ で元に戻せます。')
      : kind === 'reset'
        ? L('현재 수조의 레이아웃·생물·장비·시뮬레이션 기록이 모두 비워집니다. 계속 진행하기 전에 내 어항 슬롯에 백업해 둘 수 있어요.', 'Your layout, livestock, equipment, and simulation log will be cleared. You can back up this tank to a slot before resetting.', '現在のレイアウト・生体・機材・シミュレーション記録がすべてクリアされます。リセット前にマイ水槽スロットへ保存できます。')
        : kind === 'slot'
          ? L('현재 작업 중인 어항이 선택한 저장 슬롯의 어항으로 바뀝니다. 지금 어항을 먼저 다른 슬롯에 백업해 두고 열 수도 있어요.', 'Your current unsaved tank will be replaced by the selected slot. You can back up this tank to a new slot before switching.', '現在編集中の水槽が選択したスロットに切り替わります。今の水槽を別スロットへ保存してから開くこともできます。')
          : kind === 'backup'
            ? L('현재 어항과 저장된 슬롯·관리수첩이 백업 파일 내용으로 덮어씌워집니다. 불러온 직후 토스트의 되돌리기로 복구할 수 있어요.', 'Your current tank, saved slots, and care notebook will be replaced by this backup. You can still Undo from the toast right after.', '現在の水槽・保存スロット・お世話ノートがバックアップ内容で上書きされます。読み込み直後のトーストから元に戻せます。')
            : L('지금 어항의 레이아웃·생물·장비가 이 추천 세팅으로 모두 바뀌고, 자동 저장된 어항도 함께 바뀌어요. 적용한 뒤 ↶ 로 되돌릴 수 있지만, 페이지를 닫으면 이전 어항은 복구할 수 없어요.', 'The layout, livestock and equipment of your tank are all replaced by this setup, and so is the auto-saved tank. You can undo with ↶ afterwards, but once the page is closed the previous tank cannot be recovered.', '今の水槽のレイアウト・生体・機材がすべてこのおすすめセットに置き換わり、自動保存された水槽も一緒に変わります。適用後は ↶ で元に戻せますが、ページを閉じると以前の水槽は復元できません。');
    const inSlot = (kind === 'tank' || kind === 'reset') && SJ.activeSlotKept?.();
    if (inSlot) t.textContent = L(`지금 어항은 고친 그대로 “${inSlot.name}” 슬롯에 저장돼요. 내 어항에서 언제든 다시 열 수 있어요.`, `This tank is kept in its slot “${inSlot.name}” as it is now. Open it again from My tanks at any time.`, `今の水槽は、変更した内容のまま「${inSlot.name}」スロットに保存されます。マイ水槽からいつでも開けます。`);
    const row = document.createElement('div'); row.className = 'rc-row';
    const no = document.createElement('button'); no.type = 'button'; no.dataset.rc = 'no'; no.className = 'rc-btn rc-no'; no.textContent = L('취소', 'Cancel', 'キャンセル');
    // a tank already in its slot with nothing changed since: a backup would only make a second, identical slot
    const bk = (kind !== 'backup' && typeof SJ.saveToSlot === 'function' && !(inSlot && !SJ.isActiveSlotDirty())) ? document.createElement('button') : null;
    if (bk) {
      bk.type = 'button'; bk.dataset.rc = 'backup'; bk.className = 'rc-btn rc-bk';
      bk.textContent = kind === 'reset'
        ? L('💾 슬롯 백업 후 초기화', '💾 Save to slot & reset', '💾 スロット保存してリセット')
        : L('💾 슬롯 백업 후 바꾸기', '💾 Save to slot & replace', '💾 スロット保存して置換');
    }
    const yes = document.createElement('button'); yes.type = 'button'; yes.dataset.rc = 'yes'; yes.className = 'rc-btn rc-yes';
    yes.textContent = kind === 'reset' ? L('바로 초기화', 'Reset', 'そのままリセット') : (kind === 'backup' ? L('백업 불러오기', 'Restore backup', 'バックアップ復元') : L('바로 바꾸기', 'Replace', 'そのまま置換'));
    const prevFocus = document.activeElement;
    const close = () => {
      bd.remove();
      document.removeEventListener('keydown', onKey, true);
      if (prevFocus && prevFocus.isConnected && typeof prevFocus.focus === 'function') prevFocus.focus({ preventScroll: true });
    };
    const onKey = (e) => { if (e.key === 'Escape') { e.stopImmediatePropagation(); e.stopPropagation(); close(); } };
    no.addEventListener('click', close);
    if (bk) bk.addEventListener('click', () => {
      const saved = SJ.saveToSlot('', null, { activate: false });
      if (!saved) {
        if (SJ.saveToSlot._lastErr !== 'quota') showToast(L('슬롯이 가득 찼어요(6/6). 내 어항에서 하나 비운 뒤 다시 시도해 주세요', 'Slots are full (6/6). Free one in My tanks first', 'スロットが満杯(6/6)です。マイ水槽で1つ削除してください'), 'warn');
        return;
      }
      if (kind !== 'layout') SJ.detachActiveSlot?.({ keep: false });
      close();
      go();
      showToast(kind === 'reset'
        ? L(`💾 "${saved.name}" 슬롯에 백업하고 어항을 초기화했어요`, `💾 Backed up to "${saved.name}" & reset`, `💾 「${saved.name}」に保存してリセットしました`)
        : L(`💾 "${saved.name}" 슬롯에 백업하고 새 세팅을 열었어요`, `💾 Backed up to "${saved.name}" & applied`, `💾 「${saved.name}」に保存して適用しました`), 'ok');
    });
    yes.addEventListener('click', () => { close(); go(); });
    bd.addEventListener('click', (e) => { if (e.target === bd) close(); });
    document.addEventListener('keydown', onKey, true);
    if (bk) row.append(no, bk, yes); else row.append(no, yes);
    card.append(h, t, row); bd.appendChild(card); document.body.appendChild(bd); no.focus();
  }
  function applySetupPreset(id, quiet, opts = {}) {
    if (!quiet) window.sjTrack?.('preset_apply', { preset: String(id) });
    const p = SETUP_PRESETS.find(x => x.id === id);
    if (!p) return;
    SJ.easyOver?.();
    SJ.detachActiveSlot?.();
    if (!opts.skipPreCheckpoint) historyCheckpoint();
    state.setupId = quiet ? '' : p.id;   // called by its name on the home card
    state.baskLampId = 'none';
    state.coolerId = 'none';
    state.waterLevel = 1;
    state.wavePumpId = 'none';
    state.wavePump = { side: 'left', depth: 0.35, aim: 10, power: 70 };
    state.filterPositions = {};
    SJ.setFast(false);
    state.lightSpots = null; state.airStone = 'round';
    state.substrateShape = 'flat'; state.substrateShapeCm = 0; state.substrateSlopeCm = 0;
    state.roomTemp = 21; state.nightMode = false; state.lightForceOn = false; state.filterClog = 0;
    Object.assign(state, JSON.parse(JSON.stringify(p.cfg)));
    state.tankGroup = state.tankPresetId === 'custom' ? 'custom' : (TANK_PRESETS.find(x => x.id === state.tankPresetId)?.group || null);
    state.prevSubstrateId = null;
    state.hardscapeItems = p.hard.map(([hid, size, nx, ny, nz]) => ({ uid: nextUid('hs'), id: hid, size, nx, ny: ny ?? (FLOAT_IDS.has(hid) ? 0.15 : 0.85), ...(nz == null ? {} : { nz }) }));   // nz: how far front it stands (0 back … 1 front)
    state.plantItems = presetPlantRows(p).map(([pid, size, nx, nz]) => { const it = { uid: nextUid('pl'), id: pid, size, nx, ny: PLANTS.find(x => x.id === pid)?.zone === 'fl' ? 0.12 : 0.88 }; if (nz != null) it.nz = nz; return it; });
    state.plantCounts = {};
    state.plantItems.forEach(it => { state.plantCounts[it.id] = (state.plantCounts[it.id] || 0) + 1; });
    state.stockCounts = { ...p.fish };
    state.fishAge = {}; state.fishSex = {}; state.fishBorn = {}; state.fishSick = {}; state.fishPreg = {}; state.treatUntil = 0;
    if (['starter_live', 'advanced_apisto', 'advanced_wildbetta', 'intermediate_guppy', 'n_bitterling', 'beginner_betta', 'b_wafrica'].includes(p.id)) {
      Object.entries(p.fish || {}).forEach(([sid, cnt]) => {
        const sp = (SJ.SPECIES || []).find(s => s.id === sid);
        const adultAge = sp && typeof SJ.fishMatureDays === 'function' ? Math.ceil(SJ.fishMatureDays(sp) * 0.75) : 90;
        for (let i = 0; i < (cnt || 0); i++) state.fishAge[`${sid}_${i}`] = adultAge;
      });
    }
    state.events = []; state._evCounts = {};
    if (typeof SJ.markSetup === 'function') SJ.markSetup();
    else { state.simDay = 1; state.simHour = 0; addEvent('setup'); }
    state.pellets = []; state._poops = [];
    state.ammonia = 0; state.nitrite = 0; state.nitrate = 5; state.algaeLevel = 3; state.detritus = 0; state.chemHistory = [];
    state.cycleMaturity = 100;
    state.selectedUid = null; state.selectedFishId = null; state.selectedFishKey = null; state.draggingUid = null; state.zoom = 1.0; state.panX = state.panY = 0; state.previewDays = 0;
    state._tankEpoch = (state._tankEpoch || 0) + 1;
    if (photo.proposal) { photo.proposal = null; SJ.renderProposalSheet(); SJ.renderPhotoBar?.(); }
    if (typeof syncWiringAuto === 'function') syncWiringAuto();
    SJ.recalcAndRenderAll(true);
    SJ.renderSelectionBar();
    if (!opts.skipPostCheckpoint) historyCheckpoint();
    state._presetSig = tankSig();
    document.getElementById('presetModal').classList.remove('open');
    if (quiet) return;   // the example tank of a first visit: shown without a word
    window.scrollTo({ top: 0, behavior: 'smooth' });
    addLog(L(`${p.icon} ${loc(p.level)} 추천 세팅 적용`, `${p.icon} ${loc(p.level)} setup applied`, `${p.icon} ${loc(p.level)}セットを適用`));
    showToast(L(`${p.icon} ${loc(p.level)} 세팅을 적용했어요 · ↶ 로 되돌리기`, `${p.icon} ${loc(p.level)} setup applied · ↶ to undo`, `${p.icon} ${loc(p.level)}セットを適用しました · ↶ で戻す`), 'ok');
  }

  Object.assign(SJ, {
    renderPresetResultsHTML, renderPresetModalHTML, openPresetModal, tankSig, confirmReplace, applySetupPreset
  });
})(typeof window !== 'undefined' ? (window.__SJ = window.__SJ || {}) : (globalThis.__SJ = globalThis.__SJ || {}));
