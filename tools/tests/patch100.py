import re,sys
p='/home/user/aquaplanner/index.html'
s=open(p,encoding='utf-8').read()
def rep(old,new,cnt=1):
    global s
    n=s.count(old)
    assert n==cnt,(n,old[:80])
    s=s.replace(old,new)

# ---------- CSS
rep("""    .full-nv.active { border-color: #5eead4; box-shadow: 0 0 0 2px rgba(94, 234, 212, 0.35); opacity: 1; }
""","""    .full-nv.active { border-color: #5eead4; box-shadow: 0 0 0 2px rgba(94, 234, 212, 0.35); opacity: 1; }
    /* ⛶ full-screen HUD: status chips on top, tank info card on the right, dock + slide-up sheet at the bottom */
    .fs-hud { position: absolute; inset: 0; z-index: 4; pointer-events: none; font-size: 13px; color: #e8f3fb; --fs-chip: 36px; --fs-tab: 56px; }
    .fs-hud[hidden], .fs-hud.idle > * { display: none !important; }
    .fs-hud > * { pointer-events: auto; }
    .fs-hud button { -webkit-tap-highlight-color: transparent; }
    .fs-glass { border: 1px solid rgba(255, 255, 255, 0.22); background: rgba(4, 14, 32, 0.6); backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); box-shadow: 0 4px 14px rgba(0, 0, 0, 0.28); }
    .fs-top { position: absolute; top: calc(8px + env(safe-area-inset-top, 0px)); left: calc(8px + env(safe-area-inset-left, 0px)); right: calc(108px + env(safe-area-inset-right, 0px)); display: flex; gap: 6px; overflow-x: auto; scrollbar-width: none; padding-bottom: 2px; }
    .fs-top::-webkit-scrollbar, .fs-tabs::-webkit-scrollbar { display: none; }
    .fs-chip { flex: 0 0 auto; display: inline-flex; align-items: center; gap: 5px; height: var(--fs-chip); padding: 0 12px; border-radius: 999px; color: inherit; font: inherit; font-weight: 700; white-space: nowrap; cursor: pointer; }
    .fs-chip b { font-weight: 800; }
    .fs-chip.warn, .fs-tab.warn { border-color: #f59e0b; color: #fde68a; }
    .fs-chip.bad { border-color: #f87171; color: #fecaca; }
    .fs-chip.ok { border-color: rgba(52, 211, 153, 0.75); }
    .fs-chip.on { border-color: #7dd3fc; background: rgba(14, 116, 180, 0.7); color: #fff; }
    .fs-info { position: absolute; top: calc(var(--fs-chip) + 16px + env(safe-area-inset-top, 0px)); right: calc(8px + env(safe-area-inset-right, 0px)); width: 196px; border-radius: 14px; overflow: hidden; }
    .fs-info:not(.open) { width: auto; }
    .fs-info-head { display: flex; width: 100%; align-items: center; gap: 6px; padding: 8px 12px; background: none; border: 0; color: inherit; font: inherit; font-weight: 800; cursor: pointer; }
    .fs-info-head i { margin-left: auto; font-style: normal; opacity: 0.7; font-size: 11px; }
    .fs-info-body { padding: 0 12px 10px; display: grid; gap: 5px; }
    .fs-info:not(.open) .fs-info-body { display: none; }
    .fs-row { display: flex; justify-content: space-between; gap: 12px; white-space: nowrap; }
    .fs-row b { font-weight: 800; }
    .fs-row b.warn { color: #fde68a; } .fs-row b.bad { color: #fca5a5; }
    .fs-more { margin-top: 3px; padding: 5px 0; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.22); background: rgba(255, 255, 255, 0.08); color: inherit; font: inherit; font-size: 12px; font-weight: 700; cursor: pointer; }
    .fs-hud.sheet-open.side .fs-info { display: none; }
    .fs-dock { position: absolute; left: calc(8px + env(safe-area-inset-left, 0px)); right: calc(8px + env(safe-area-inset-right, 0px)); bottom: calc(8px + env(safe-area-inset-bottom, 0px)); display: flex; align-items: flex-end; gap: 8px; pointer-events: none; }
    .fs-dock > * { pointer-events: auto; }
    .fs-tabs { display: flex; gap: 6px; min-width: 0; overflow-x: auto; scrollbar-width: none; }
    .fs-tab { flex: 0 0 auto; min-width: 66px; height: var(--fs-tab); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px; padding: 0 8px; border-radius: 14px; color: inherit; font: inherit; font-size: 11.5px; font-weight: 700; cursor: pointer; }
    .fs-tab span { font-size: 20px; line-height: 1; }
    .fs-tab.on { background: linear-gradient(180deg, #0ea5e9, #0369a1); border-color: #7dd3fc; color: #fff; }
    .fs-sim { margin-left: auto; display: flex; gap: 6px; flex: 0 0 auto; }
    .fs-sim .fs-chip { height: calc(var(--fs-tab) - 10px); border-radius: 14px; }
    .fs-hud.compact { --fs-chip: 32px; --fs-tab: 46px; font-size: 12px; }
    .fs-hud.compact .fs-tab { min-width: 54px; font-size: 10.5px; gap: 1px; }
    .fs-hud.compact .fs-tab span { font-size: 17px; }
    .fs-hud.compact .fs-chip { padding: 0 10px; }
    .fs-hud.narrow .fs-sim em, .fs-hud.narrow .fs-hide-n { display: none; }
    .fs-hud.narrow .fs-tab { min-width: 0; flex: 1 1 0; padding: 0 2px; }
    .fs-hud.narrow .fs-tabs { flex: 1 1 auto; }
    .fs-hud.narrow .fs-sim .fs-chip { padding: 0 10px; }
    .fs-sim em { font-style: normal; }
    .fs-hud .sel-bar { position: absolute; top: calc(var(--fs-chip) + 16px + env(safe-area-inset-top, 0px)); left: 50%; transform: translateX(-50%); width: max-content; max-width: calc(100% - 16px); flex-wrap: wrap; row-gap: 4px; z-index: 2; color: var(--text); }
    .fs-sheet { position: absolute; left: calc(8px + env(safe-area-inset-left, 0px)); right: calc(8px + env(safe-area-inset-right, 0px)); bottom: calc(var(--fs-tab) + 16px + env(safe-area-inset-bottom, 0px)); height: var(--fs-sheet-h, 50%); display: flex; flex-direction: column; border-radius: 16px; border: 1px solid rgba(56, 189, 248, 0.5); background: var(--bg-elevated); color: var(--text); box-shadow: 0 -10px 30px rgba(0, 0, 0, 0.45); overflow: hidden; font-size: 14px; }
    .fs-sheet[hidden] { display: none; }
    .fs-hud.side .fs-sheet { left: auto; width: var(--fs-sheet-w, 420px); top: calc(var(--fs-chip) + 16px + env(safe-area-inset-top, 0px)); height: auto; }
    .fs-sheet-head { flex: 0 0 auto; display: flex; align-items: center; gap: 8px; padding: 7px 8px 7px 14px; border-bottom: 1px solid var(--border); font-weight: 800; font-size: 14px; }
    .fs-sheet-head button { margin-left: auto; width: 32px; height: 32px; border-radius: 50%; border: 1px solid var(--border-strong); background: transparent; color: var(--text); font-size: 15px; cursor: pointer; }
    .fs-sheet-body { position: relative; flex: 1 1 auto; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: 10px; display: flex; flex-direction: column; gap: 10px; }
    .fs-sheet-body .shop-head, .fs-sheet-body #shopTabs, .fs-sheet-body #guideSteps, .fs-sheet-body #guideNext, .fs-sheet-body .shop-back-bottom, .fs-sheet-body .ad-slot { display: none !important; }
    .fs-sheet-body #shopView { display: flex; flex-direction: column; gap: 10px; }
    .fs-sheet-body .control-panel { padding: 0; border: 0; box-shadow: none; background: none; }
    .fs-sheet-body .tank-actions { grid-template-columns: repeat(auto-fill, minmax(96px, 1fr)); margin-top: 0; }
    .fs-sheet-body .photo-bar { margin: 0; }
    body.tank-full .toast { bottom: calc(84px + env(safe-area-inset-bottom, 0px)); }
""")
rep(""":root[data-theme="light"] .full-exit { border: 1px solid rgba(76, 76, 76, 0.595); background: rgba(249, 250, 253, 0.55); color: #050505; }
""",""":root[data-theme="light"] .full-exit { border: 1px solid rgba(76, 76, 76, 0.595); background: rgba(249, 250, 253, 0.55); color: #050505; }
:root[data-theme="light"] .fs-hud { color: #0f172a; }
:root[data-theme="light"] .fs-glass { border-color: rgba(15, 23, 42, 0.16); background: rgba(255, 255, 255, 0.74); box-shadow: 0 4px 14px rgba(15, 23, 42, 0.12); }
:root[data-theme="light"] .fs-chip.warn, :root[data-theme="light"] .fs-row b.warn { color: #92400e; }
:root[data-theme="light"] .fs-chip.bad, :root[data-theme="light"] .fs-row b.bad { color: #991b1b; }
:root[data-theme="light"] .fs-chip.on, :root[data-theme="light"] .fs-tab.on { color: #fff; }
:root[data-theme="light"] .fs-more { border-color: rgba(15, 23, 42, 0.18); background: rgba(15, 23, 42, 0.05); }
:root[data-theme="light"] .fs-sheet { box-shadow: 0 -10px 30px rgba(15, 23, 42, 0.18); }
""")

# ---------- HTML
rep("""        <div id="startOverlay" class="start-overlay" hidden></div>
      </div>""","""        <div id="startOverlay" class="start-overlay" hidden></div>
        <div id="fsHud" class="fs-hud" hidden>
          <div id="fsTop" class="fs-top"></div>
          <aside id="fsInfo" class="fs-info fs-glass"></aside>
          <section id="fsSheet" class="fs-sheet" hidden>
            <div class="fs-sheet-head"><span id="fsSheetTitle"></span><button type="button" data-fs-act="close" id="fsSheetClose">✕</button></div>
            <div id="fsSheetBody" class="fs-sheet-body"></div>
          </section>
          <nav class="fs-dock"><div id="fsTabs" class="fs-tabs"></div><div id="fsSim" class="fs-sim"></div></nav>
        </div>
      </div>""")

# ---------- bounds
rep("""        const padBot = full ? Math.max(18, canvas.height * 0.03) : (wiring ? canvas.height * 0.36 : Math.max(18, canvas.height * 0.05)); // hint row now sits below the canvas
        const maxW = canvas.width - padX * 2;""","""        let padBot = full ? Math.max(18, canvas.height * 0.03) : (wiring ? canvas.height * 0.36 : Math.max(18, canvas.height * 0.05)); // hint row now sits below the canvas
        let padL = padX, padR = padX;
        // full-screen HUD: keep the tank clear of the status chips, the dock and an open sheet
        const fp = full && state._fsPad;
        if (fp) {
          const sc = canvas.height / Math.max(1, fp.H);
          padTop = padTop - Math.max(18, canvas.height * 0.045) + fp.top * sc + Math.max(6 * sc, canvas.height * 0.02);
          padBot = fp.bot * sc;
          padR = padX + fp.right * sc;
        }
        const maxW = canvas.width - padL - padR;""")
rep("""        const padTop = (full ? Math.max(18, canvas.height * 0.045)""","""        let padTop = (full ? Math.max(18, canvas.height * 0.045)""")
rep("""        return {
          x: padX + (maxW - drawW) / 2,
          y: padTop + (maxH - drawH) / 2,""","""        return {
          x: padL + (maxW - drawW) / 2,
          y: padTop + (maxH - drawH) / 2,""")

# ---------- catalog plants / hard groups
rep("""            { id: 'all', label: `${L('전체', 'All', 'すべて')} (${HARDSCAPES.length + PLANTS.length})` },
""","""            { id: 'all', label: `${L('전체', 'All', 'すべて')} (${HARDSCAPES.length + PLANTS.length})` },
            { id: 'plants', label: `🌿 ${L('수초 전체', 'All plants', '水草すべて')} (${PLANTS.length})` },
            { id: 'hard', label: `🪨 ${L('유목·돌·장식 전체', 'All wood, stone & decor', '流木・石・装飾すべて')} (${HARDSCAPES.length})` },
""")
rep("""          ].filter(c => c.id === 'all' || lc(c.id) > 0);""","""          ].filter(c => ['all', 'plants', 'hard'].includes(c.id) || lc(c.id) > 0);""")
rep("""            if (state.layoutCat !== 'all' && item.catKey !== state.layoutCat) return false;""","""            if (state.layoutCat === 'plants' ? item.kind !== 'plant' : state.layoutCat === 'hard' ? item.kind !== 'hardscape' : (state.layoutCat !== 'all' && item.catKey !== state.layoutCat)) return false;""")

# ---------- scroll helpers
rep("""      function scrollUnderPinned(el, smooth = true) {
        if (!el) return;""","""      function scrollUnderPinned(el, smooth = true) {
        if (!el) return;
        if (fsScrollTo(el, smooth)) return;""")
rep("""      function scrollToShopTop() {
        const pinned""","""      function scrollToShopTop() {
        if (fsScrollTo(document.getElementById('shopView'), true)) return;
        const pinned""")
old_pg="""          const list = document.getElementById('catalogList');
          const pinned = document.querySelector('.top-pinned-shell');
          if (list) window.scrollTo("""
rep(old_pg,"""          const list = document.getElementById('catalogList');
          const pinned = document.querySelector('.top-pinned-shell');
          if (list && !fsScrollTo(list, true)) window.scrollTo(""")

# ---------- HUD module (top level, before openShop)
rep("""      function openShop(mode, tab) {""","""      // ---- ⛶ full-screen HUD: chips (time, water, health, light) · tank info card · dock tabs that open a sheet
      // The sheet borrows the real shop / care panels (moved in while open, put back on close), so nothing is duplicated.
      const FS_TABS = [
        { id: 'fish', ic: '🐟', label: () => L('생물', 'Livestock', '生体') },
        { id: 'plants', ic: '🌿', label: () => L('수초', 'Plants', '水草') },
        { id: 'decor', ic: '🪨', label: () => L('장식품', 'Decor', '装飾') },
        { id: 'substrate', ic: '🟫', label: () => L('바닥재', 'Substrate', '底床') },
        { id: 'gear', ic: '⚙️', label: () => L('장비', 'Gear', '機器') },
        { id: 'care', ic: '🧰', label: () => L('관리', 'Care', 'お世話') }
      ];
      let fsTab = null;
      const fsMovedSheet = [], fsMovedHud = [];
      function fsMove(el, into, list) {
        if (!el || !into || el.parentNode === into) return;
        const ph = document.createComment('fs');
        el.parentNode.insertBefore(ph, el);
        into.appendChild(el);
        list.push([el, ph]);
      }
      function fsRestore(list) { list.splice(0).reverse().forEach(([el, ph]) => { if (ph.parentNode) { ph.parentNode.insertBefore(el, ph); ph.remove(); } }); }
      function fsOn() { const h = document.getElementById('fsHud'); return !!h && !h.hidden; }
      // scroll inside the sheet instead of the page (returns false when `el` is not in the open sheet)
      function fsScrollTo(el, smooth) {
        const sb = document.getElementById('fsSheetBody');
        if (!fsTab || !sb || !el || !sb.contains(el)) return false;
        let y = 0;
        for (let n = el; n && n !== sb; n = n.offsetParent) y += n.offsetTop;
        sb.scrollTo({ top: Math.max(0, y - 10), behavior: smooth ? 'smooth' : 'auto' });
        return true;
      }
      // sizes in CSS px of the turned-or-not shell; the tank is laid out in what is left (see get2DTankBounds)
      function fsLayout() {
        const hud = document.getElementById('fsHud');
        if (!fsOn()) { state._fsPad = null; return; }
        const W = hud.offsetWidth, H = hud.offsetHeight;
        if (!W || !H) return;
        const compact = H < 520 || W < 400;
        hud.classList.toggle('compact', compact);
        hud.classList.toggle('narrow', W < 600);
        const side = W >= 640 && W >= H * 1.25;
        hud.classList.toggle('side', side);
        const chip = compact ? 32 : 36, tab = compact ? 46 : 56;
        const sheetW = Math.round(Math.min(440, Math.max(300, W * 0.44))), sheetH = Math.round(Math.min(560, H * 0.5));
        hud.style.setProperty('--fs-sheet-w', sheetW + 'px');
        hud.style.setProperty('--fs-sheet-h', sheetH + 'px');
        const idle = !document.getElementById('startOverlay').hidden;
        state._fsPad = idle ? null : { H, top: chip + 8, bot: tab + 14 + (fsTab && !side ? sheetH + 8 : 0), right: fsTab && side ? sheetW + 12 : 0 };
      }
      function fsInfoOpen() {
        if (state._fsInfo != null) return state._fsInfo;
        const h = document.getElementById('fsHud');
        return h.offsetWidth >= 900 && h.offsetHeight >= 560;
      }
      function renderFsHud() {
        if (!fsOn()) return;
        const hud = document.getElementById('fsHud');
        const idle = !document.getElementById('startOverlay').hidden;
        if (hud.classList.contains('idle') !== idle) { hud.classList.toggle('idle', idle); fsLayout(); }
        const set = (id, html) => { const el = document.getElementById(id); if (el._h !== html) { el._h = html; el.innerHTML = html; } };
        const c = state.computed || {};
        const tc = tankClock();
        const lv = (v, w, b) => v >= b ? 'bad' : (v >= w ? 'warn' : '');
        const dg = c.diagnostics || [];
        const nb = dg.filter(d => d.level === 'bad').length, nw = dg.filter(d => d.level === 'warn').length;
        const chem = state.ammonia >= 0.05 ? ['NH₃', state.ammonia.toFixed(2), lv(state.ammonia, 0.25, 1)]
          : (state.nitrite >= 0.05 ? ['NO₂', state.nitrite.toFixed(2), lv(state.nitrite, 0.25, 1)] : ['NO₃', Math.round(state.nitrate), lv(state.nitrate, 40, 80)]);
        const o2 = Number(c.dissolvedO2) || 0;
        const live = state.realTime && !isTankEmpty();
        const lightTxt = document.getElementById('lightStatusBadge').textContent || '💡';
        set('fsTop', `
          <button type="button" class="fs-chip fs-glass" data-fs-act="time" title="${L('시간', 'Time', '時間')}"><span class="rt-dot ${live ? '' : 'off'}"></span>Day ${tc.day} · ${String(tc.hh).padStart(2, '0')}:${String(tc.mm).padStart(2, '0')}</button>
          <button type="button" class="fs-chip fs-glass" data-fs-act="report">🌡️ <b>${c.temp}°C</b></button>
          <button type="button" class="fs-chip fs-glass" data-fs-act="report">pH <b>${c.ph}</b></button>
          <button type="button" class="fs-chip fs-glass ${o2 && o2 < 5.5 ? 'warn' : ''}" data-fs-act="report">💧 O₂ <b>${o2}</b><span class="fs-hide-n">mg/L</span></button>
          <button type="button" class="fs-chip fs-glass ${chem[2]}" data-fs-act="report">${chem[0]} <b>${chem[1]}</b></button>
          <button type="button" class="fs-chip fs-glass ${nb ? 'bad' : (nw ? 'warn' : 'ok')}" data-fs-act="report">${nb ? `🚨 ${L('위험', 'Alert', '危険')} ${nb}` : (nw ? `⚠️ ${L('주의', 'Check', '注意')} ${nw}` : `💚 ${L('건강함', 'Healthy', '良好')}`)}</button>
          <button type="button" class="fs-chip fs-glass" data-fs-act="light" title="${L('조명', 'Light', '照明')}">${lightTxt}</button>`);
        // tank info card: counts by kind
        const g = { fish: 0, shrimp: 0, snail: 0, turtle: 0, axo: 0 };
        Object.entries(state.stockCounts || {}).forEach(([sid, n]) => {
          if (!(n > 0)) return;
          const sp = SPECIES.find(x => x.id === sid);
          const k = !sp ? 'fish' : sp.cat === 'turtle' ? 'turtle' : sp.cat === 'axolotl' ? 'axo' : sp.cat === 'shrimp' ? (sp.shape === 'snail' ? 'snail' : 'shrimp') : 'fish';
          g[k] += n;
        });
        const unit = L('마리', '', '匹');
        const rows = [
          ['🐟 ' + L('물고기', 'Fish', '魚'), g.fish], ['🦐 ' + L('새우·가재', 'Shrimp', 'エビ'), g.shrimp], ['🐌 ' + L('달팽이', 'Snails', '貝'), g.snail],
          ['🐢 ' + L('거북이', 'Turtles', 'カメ'), g.turtle], ['🦎 ' + L('우파루파', 'Axolotls', 'ウパ'), g.axo]
        ].filter(r => r[1] > 0).map(r => `<div class="fs-row"><span>${r[0]}</span><b>${r[1]}${unit}</b></div>`).join('');
        const d = getTankDims();
        const sp = Number(c.stockingPct) || 0;
        const open = fsInfoOpen();
        document.getElementById('fsInfo').classList.toggle('open', open);
        set('fsInfo', `
          <button type="button" class="fs-info-head" data-fs-act="info" aria-expanded="${open}">📋 ${L('수조 정보', 'Tank info', '水槽情報')}<i>${open ? '▾' : '▸'}</i></button>
          <div class="fs-info-body">
            <div class="fs-row"><span>📐 ${d.w}×${d.d}×${d.h}cm</span><b>${c.grossL}L</b></div>
            ${rows || `<div class="fs-row"><span>🐟 ${L('생물', 'Livestock', '生体')}</span><b>0</b></div>`}
            <div class="fs-row"><span>🌿 ${L('수초', 'Plants', '水草')}</span><b>${(state.plantItems || []).length}</b></div>
            <div class="fs-row"><span>📊 ${L('수용률', 'Stocking', '収容率')}</span><b class="${sp > 100 ? 'bad' : (sp > 75 ? 'warn' : '')}">${sp}%</b></div>
            <div class="fs-row"><span>⚡ ${L('전력', 'Power', '電力')}</span><b>${c.totalWatts}W</b></div>
            <button type="button" class="fs-more" data-fs-act="detail">${L('상세 보기 ›', 'Details ›', '詳細 ›')}</button>
          </div>`);
        set('fsTabs', FS_TABS.map(tb => `<button type="button" class="fs-tab fs-glass ${fsTab === tb.id ? 'on' : ''}" data-fs-tab="${tb.id}" aria-pressed="${fsTab === tb.id}"><span>${tb.ic}</span>${tb.label()}</button>`).join(''));
        const playing = live || state.autoSim;
        set('fsSim', `
          <button type="button" class="fs-chip fs-glass" data-fs-act="pause" title="${playing ? L('시간 멈추기', 'Pause time', '時間を止める') : L('실시간으로 흐르기', 'Run in real time', 'リアルタイムで進める')}">${playing ? '⏸' : '▶'} <em>${playing ? L('일시정지', 'Pause', '一時停止') : L('재생', 'Play', '再生')}</em></button>
          <button type="button" class="fs-chip fs-glass ${state.autoSim ? 'on' : ''}" data-fs-act="fast" title="${L('1초에 1시간씩 빠르게 진행', 'Run 1 hour per second', '1秒に1時間ずつ進める')}">⏩ <em>${L('빠르게', 'Fast', '早送り')}</em></button>`);
        const t = FS_TABS.find(x => x.id === fsTab);
        set('fsSheetTitle', t ? `${t.ic} ${t.label()}` : '');
        document.getElementById('fsSheetClose').setAttribute('aria-label', L('닫기', 'Close', '閉じる'));
      }
      function fsOpen(id) {
        if (fsTab === id) { fsClose(); return; }
        fsRestore(fsMovedSheet);
        fsTab = id;
        const body = document.getElementById('fsSheetBody');
        if (id === 'care') {
          if (state.view === 'shop') goHome();
          fsMove(document.querySelector('.tank-actions'), body, fsMovedSheet);
          ['lightBar', 'timeBar', 'previewBar'].forEach(k => fsMove(document.getElementById(k), body, fsMovedSheet));
        } else {
          if (id === 'plants' || id === 'decor') state.layoutCat = id === 'plants' ? 'plants' : 'hard';
          if (id === 'fish') openShop('fish', 'fish');
          else openShop('layout', (id === 'plants' || id === 'decor') ? 'layout' : id);
          fsMove(document.getElementById('shopView'), body, fsMovedSheet);
        }
        document.getElementById('fsSheet').hidden = false;
        document.getElementById('fsHud').classList.add('sheet-open');
        body.scrollTop = 0;
        fsLayout(); renderFsHud();
      }
      function fsClose() {
        fsRestore(fsMovedSheet);
        fsTab = null;
        const sh = document.getElementById('fsSheet'); if (sh) sh.hidden = true;
        const hud = document.getElementById('fsHud'); if (hud) hud.classList.remove('sheet-open');
        fsLayout(); renderFsHud();
      }
      function fsEnter() {
        const hud = document.getElementById('fsHud');
        hud.hidden = false;
        fsMove(document.getElementById('selBar'), hud, fsMovedHud);
        fsLayout(); renderFsHud();
      }
      function fsExit() {
        fsClose();
        fsRestore(fsMovedHud);
        document.getElementById('fsHud').hidden = true;
        state._fsPad = null;
      }

      function openShop(mode, tab) {""")

# ---------- hooks
rep("""          document.getElementById('btnFullExit').hidden = !on;
          document.getElementById('btnNvFull').hidden = !on;""","""          document.getElementById('btnFullExit').hidden = !on;
          document.getElementById('btnNvFull').hidden = !on;
          if (on) fsEnter(); else fsExit();""")
rep("""          document.body.classList.toggle('tank-rot-ccw', !!(full && phone && want === 'portrait' && !portraitScreen));
        };""","""          document.body.classList.toggle('tank-rot-ccw', !!(full && phone && want === 'portrait' && !portraitScreen));
          fsLayout(); renderFsHud();
        };""")
rep("""        document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.body.classList.contains('tank-full')) setTankFull(false); });""","""        document.addEventListener('keydown', (e) => {
          if (e.key !== 'Escape' || !document.body.classList.contains('tank-full') || document.querySelector('.modal-backdrop.open')) return;
          if (fsTab) fsClose(); else setTankFull(false);
        });
        document.getElementById('fsHud').addEventListener('click', (e) => {
          const tb = e.target.closest('[data-fs-tab]');
          if (tb) { fsOpen(tb.dataset.fsTab); return; }
          const a = e.target.closest('[data-fs-act]');
          if (!a) return;
          const k = a.dataset.fsAct;
          if (k === 'close') fsClose();
          else if (k === 'report') document.getElementById('btnReport').click();
          else if (k === 'time' || k === 'light') { if (fsTab !== 'care') fsOpen('care'); openCarePanel(k === 'time' ? 'timeBar' : 'lightBar'); }
          else if (k === 'info') { state._fsInfo = !fsInfoOpen(); renderFsHud(); }
          else if (k === 'detail') document.getElementById('btnTankInfo').click();
          else if (k === 'fast') document.getElementById('btnAutoSim').click();
          else if (k === 'pause') {
            if (state.autoSim || (state.realTime && !isTankEmpty())) {
              if (state.autoSim) state.autoSim = false;
              if (state.realTime) document.getElementById('btnRealTime').click(); else updateAllDisplays();
            } else document.getElementById('btnRealTime').click();
          }
        });""")
# render hook in updateAllDisplays after report button
rep("""          rb.title = L('진단 리포트 열기', 'Open the tank report', '診断レポートを開く');
        }""","""          rb.title = L('진단 리포트 열기', 'Open the tank report', '診断レポートを開く');
        }
        renderFsHud();""")
open(p,'w',encoding='utf-8').write(s)
print('ok')
