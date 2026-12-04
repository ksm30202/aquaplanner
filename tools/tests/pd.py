p='/home/user/aquaplanner/index.html'
s=open(p).read()
def rep(a,b,n=1):
    global s
    c=s.count(a); assert c==n,(c,a[:100]); s=s.replace(a,b)

# ---------- markup: time panel order, light panel, view tools
rep("""        <button id="btnRealTime" class="rt-toggle" type="button"></button>
        <button id="btnBreeding" class="rt-toggle" type="button"></button>
        <button id="btnRealMode" class="rt-toggle" type="button"></button>
        <label class="photo-row"><span id="txtPhotoLabel">💡 조명 타이머</span><select id="selPhoto" class="filter-select"></select></label>
        <div class="pv-steps">
          <button id="btnStep1" data-step="1" type="button">+1시간</button>
          <button id="btnStep6" data-step="6" type="button">+6시간</button>
          <button id="btnStep24" data-step="24" type="button">+24시간</button>
          <button id="btnAutoSim" type="button">▶ 빠르게</button>
          <button id="btnResetDay" type="button">📅 Day 1로</button>
        </div>
        <div id="txtTimeNote" class="pv-note"></div>
      </div>""","""        <div class="pv-steps">
          <button id="btnStep1" data-step="1" type="button">+1시간</button>
          <button id="btnStep6" data-step="6" type="button">+6시간</button>
          <button id="btnStep24" data-step="24" type="button">+24시간</button>
          <button id="btnAutoSim" type="button">▶ 빠르게</button>
          <button id="btnResetDay" type="button">📅 Day 1로</button>
        </div>
        <button id="btnRealTime" class="rt-toggle" type="button"></button>
        <button id="btnBreeding" class="rt-toggle" type="button"></button>
        <button id="btnRealMode" class="rt-toggle" type="button"></button>
        <div id="txtTimeNote" class="pv-note"></div>
      </div>
      <div id="lightBar" class="photo-bar light-bar" hidden>
        <div class="photo-bar-head"><b id="txtLightTitle">💡 조명</b><button type="button" class="sel-btn" data-light-close="1" aria-label="close">✕</button></div>
        <button id="btnLightPower" class="rt-toggle" type="button"></button>
        <label class="photo-row lb-row"><span id="txtLightBright">☀️ 밝기</span><input id="rngLightQuick" type="range" min="10" max="100" step="5"></label>
        <label class="photo-row lb-row"><span id="txtPhotoLabel">⏰ 점등 시간</span><select id="selPhoto" class="filter-select"></select></label>
        <div class="lb-foot"><span id="txtLightFixture" class="pv-note"></span><button id="btnLightGear" class="sel-btn" type="button">조명 바꾸기 ›</button></div>
      </div>""")
rep("""<span id="lightStatusBadge" class="canvas-light-badge">☀️</span></span>
        <button id="btnToggleNight" class="vt-btn" type="button">🌙</button>
        <button id="btnToggleGrid" class="vt-btn active" type="button">📐</button>""","""<button id="lightStatusBadge" class="canvas-light-badge light-btn" type="button">☀️</button></span>
        <button id="btnToggleGrid" class="vt-btn active" type="button">📐</button>""")
rep("""          vt('btnToggleNight', '🌙', state.nightMode ? L('야간 모드 끄기', 'Night mode off', '夜間モードをオフ') : L('야간 모드 켜기', 'Night mode on', '夜間モードをオン'), state.nightMode);
          vt('btnToggleGrid', '📐', """,
"""          vt('btnToggleGrid', `📐 ${L('눈금', 'Grid', '目盛り')}`, """)
rep("""        document.getElementById('btnToggleNight').addEventListener('click', (e) => {
          state.nightMode = !state.nightMode;
          e.target.classList.toggle('active', state.nightMode);
          recalcAndRenderAll(false);
        });
""","""        // ---- 💡 light quick panel: on/off, brightness and timer right under the tank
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
        document.getElementById('btnLightPower').addEventListener('click', () => {
          state.nightMode = !state.nightMode;
          recalcAndRenderAll(false);
          showToast(state.nightMode ? L('🌙 조명을 껐어요 · 다시 켤 때까지 타이머와 상관없이 꺼져 있어요', '🌙 Lights off · they stay off until you turn them back on', '🌙 照明を消しました · 点けるまでタイマーに関係なく消灯') : L(`💡 조명을 켰어요 · ${PHOTO_ON}:00–${PHOTO_OFF}:00 타이머대로 켜지고 꺼져요`, `💡 Lights on · following the ${PHOTO_ON}:00–${PHOTO_OFF}:00 timer`, `💡 照明を点けました · ${PHOTO_ON}:00–${PHOTO_OFF}:00のタイマー通りに点灯`), 'ok');
        });
        document.getElementById('rngLightQuick').addEventListener('input', (e) => {
          state.lightBrightness = Number(e.target.value);
          calculateEcosystem(); updateAllDisplays();
        });
        document.getElementById('btnLightGear').addEventListener('click', () => { openCarePanel(null); openShop('layout', 'gear'); state.gearStep = 'light'; renderControlTab(); });
""")
# generic care-panel opener; time / preview use it
rep("""        const toggleTimeBar = (open) => {
          const tb = document.getElementById('timeBar'); tb.hidden = open === undefined ? !tb.hidden : !open;
          if (!tb.hidden) { document.getElementById('previewBar').hidden = true; state.previewDays = 0; }   // one care panel at a time
          updateAllDisplays();
        };""","""        const toggleTimeBar = (open) => {
          const tb = document.getElementById('timeBar');
          openCarePanel((open === undefined ? tb.hidden : open) ? 'timeBar' : null);
        };""")
rep("""          if (bar.hidden) { bar.hidden = false; document.getElementById('timeBar').hidden = true; renderPreviewBar(); }
          else { bar.hidden = true; state.previewDays = 0; }
          updateAllDisplays();""","""          openCarePanel(bar.hidden ? 'previewBar' : null);""")
rep("""      const isSplitLayout = () => window.matchMedia('(min-width: 1100px)').matches;""","""      // ⏱️ time, 📅 preview and 💡 light panels under the tank: one open at a time (null closes them all)
      const CARE_PANELS = ['timeBar', 'previewBar', 'lightBar'];
      function openCarePanel(id) {
        CARE_PANELS.forEach(k => { const el = document.getElementById(k); if (el) el.hidden = k !== id; });
        if (id !== 'previewBar') state.previewDays = 0;
        if (id === 'previewBar') renderPreviewBar();
        updateAllDisplays();
      }
      const isSplitLayout = () => window.matchMedia('(min-width: 1100px)').matches;""")
rep("""        ['timeBar', 'previewBar'].forEach(id => { const el = document.getElementById(id); if (el) el.hidden = true; });
        document.body.classList.remove('care-panel');""","""        CARE_PANELS.forEach(id => { const el = document.getElementById(id); if (el) el.hidden = true; });
        document.body.classList.remove('care-panel');""")
rep("""          const open = !document.getElementById('timeBar').hidden || !document.getElementById('previewBar').hidden;""","""          const open = CARE_PANELS.some(k => !document.getElementById(k).hidden);""")
rep("""    body.in-shop .tank-actions, body.in-shop .time-bar, body.in-shop .preview-bar { display: none !important; }""","""    body.in-shop .tank-actions, body.in-shop .time-bar, body.in-shop .preview-bar, body.in-shop .light-bar { display: none !important; }
    .light-btn { cursor: pointer; font: inherit; font-size: 11.5px; font-weight: 800; border: 1px solid rgba(250, 204, 21, 0.55); background: rgba(250, 204, 21, 0.1); border-radius: 9px; padding: 4px 8px; min-height: 30px; white-space: nowrap; }
    .light-btn.off { border-color: var(--border); background: transparent; }
    .light-btn.active { box-shadow: 0 0 0 2px rgba(250, 204, 21, 0.45); }
    .light-bar .lb-row { display: grid; grid-template-columns: 7.5em 1fr; align-items: center; gap: 8px; }
    .light-bar .lb-row input[type=range] { width: 100%; }
    .light-bar .lb-foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .light-bar[hidden] { display: none; }""")

# light panel contents, refreshed with everything else
rep("""        document.getElementById('btnTimeOpen').classList.toggle('active', !document.getElementById('timeBar').hidden);""","""        document.getElementById('btnTimeOpen').classList.toggle('active', !document.getElementById('timeBar').hidden);
        {
          const lb = document.getElementById('lightBar'), lt = getLight(), none = lt.id === 'off';
          const badge = document.getElementById('lightStatusBadge');
          badge.classList.toggle('off', none || state.nightMode || !state.computed.isLightActuallyOn);
          badge.classList.toggle('active', !lb.hidden);
          badge.title = L('조명 켜기·끄기, 밝기, 점등 시간', 'Lights on/off, brightness, timer', '照明のオン・オフ、明るさ、点灯時間');
          document.getElementById('txtLightTitle').textContent = L('💡 조명', '💡 Lights', '💡 照明');
          ['btnLightPower', 'rngLightQuick'].forEach(id => { document.getElementById(id).hidden = none; });
          document.querySelectorAll('#lightBar .lb-row').forEach(r => { r.hidden = none; });
          const pw = document.getElementById('btnLightPower');
          pw.textContent = state.nightMode
            ? L('🌙 꺼짐 · 누르면 다시 켜져요', '🌙 Off · tap to turn back on', '🌙 消灯中 · タップで点灯')
            : L(`💡 켜짐 · ${PHOTO_ON}:00–${PHOTO_OFF}:00 타이머대로 켜지고 꺼져요 (누르면 끔)`, `💡 On · follows the ${PHOTO_ON}:00–${PHOTO_OFF}:00 timer (tap to turn off)`, `💡 点灯 · ${PHOTO_ON}:00–${PHOTO_OFF}:00のタイマー通り（タップで消灯）`);
          pw.classList.toggle('off', state.nightMode);
          const rq = document.getElementById('rngLightQuick'); if (document.activeElement !== rq) rq.value = state.lightBrightness;
          document.getElementById('txtLightBright').innerHTML = `☀️ ${L('밝기', 'Brightness', '明るさ')} <b>${state.lightBrightness}%</b>`;
          document.getElementById('txtLightFixture').textContent = none ? L('조명이 설치돼 있지 않아요', 'No light fitted', '照明がありません') : `${loc(lt.name).split(' (')[0].split('（')[0]} · ${lt.watts}W`;
          document.getElementById('btnLightGear').textContent = none ? L('조명 고르기 ›', 'Choose a light ›', '照明を選ぶ ›') : L('조명 바꾸기 ›', 'Change light ›', '照明を変える ›');
        }""")
rep("""          : (state.realTime && !state.nightMode && getLight().id !== 'off' && !isTankEmpty() ? L(`🌙 소등 시간 · ${PHOTO_ON}:00 점등`, `🌙 Lights off · on at ${PHOTO_ON}:00`, `🌙 消灯中 · ${PHOTO_ON}:00 点灯`) : t('lightOff'));""","""          : (getLight().id === 'off' ? L('💡 조명 없음', '💡 No light', '💡 照明なし') : state.nightMode ? L('🌙 조명 꺼짐', '🌙 Lights off', '🌙 消灯中') : (state.realTime && !isTankEmpty() ? L(`🌙 소등 시간 · ${PHOTO_ON}:00 점등`, `🌙 Lights off · on at ${PHOTO_ON}:00`, `🌙 消灯中 · ${PHOTO_ON}:00 点灯`) : t('lightOff')));""")

# ---------- gear: light step (summary + labelled slider on top, recommended lights) and a separate CO₂ · fertiliser step
rep("""        const isOn = (x) => key === 'filter' ? state.selectedFilterIds.includes(x.id) : (key === 'air' ? state.airPumpId === x.id : (key === 'wave' ? state.wavePumpId === x.id : false));""","""        const isOn = (x) => key === 'filter' ? state.selectedFilterIds.includes(x.id) : (key === 'air' ? state.airPumpId === x.id : (key === 'wave' ? state.wavePumpId === x.id : (key === 'light' ? state.lightId === x.id : false)));""")
rep("""          { id: 'light', label: () => L('💡 조명', '💡 Light', '💡 照明'), sum: () => state.lightId === 'off' ? L('없음', 'none', 'なし') : `${state.lightBrightness}%` }
        ];""","""          { id: 'light', label: () => L('💡 조명', '💡 Light', '💡 照明'), sum: () => state.lightId === 'off' ? L('없음', 'none', 'なし') : `${state.lightBrightness}%` }
        ];
        // CO₂ & fertiliser are for planted tanks: hidden in a turtle set-up unless already in use
        if (!showBask || state.co2Mode !== 'none' || state.liquidFert) steps.push({ id: 'co2', label: () => L('🌿 CO₂·비료', '🌿 CO₂·Fert', '🌿 CO₂・肥料'), sum: () => state.co2Mode === 'none' ? (state.liquidFert ? L('비료만', 'fert only', '肥料のみ') : L('없음', 'none', 'なし')) : `${state.co2Bps}bps` });""")
rep("""            light: () => `
            <div class="section-block">
              <div class="section-label">
                <span>${isEn ? 'Lighting & CO₂ · Fertilizer' : (isJa ? '照明・CO₂・液肥' : 'LED 조명 & 이탄(CO₂) · 비료')}</span>
                <span>${state.lightBrightness}%</span>
              </div>
              <div class="grid-2">
                ${LIGHTS.map(l => `
                  <button type="button" class="choice-card ${state.lightId === l.id ? 'active' : ''}" data-light-id="${l.id}">
                    <span class="choice-title">${loc(l.name)}</span>
                    <span class="choice-meta">${l.watts}W</span>
                    ${lightHintHTML(l)}
                  </button>
                `).join('')}
              </div>
              <input id="rngLightBright" type="range" min="10" max="100" step="5" value="${state.lightBrightness}">

              <div class="grid-3" style="margin-top:4px;">""","""            light: () => `
            <div class="section-block">
              <div class="section-label">
                <span>💡 ${L('조명', 'Lighting', '照明')}</span>
                <span>${getLight().id === 'off' ? L('없음', 'none', 'なし') : `${getLight().watts}W`}</span>
              </div>
              ${getLight().id !== 'off' ? `
              <label class="gear-slider"><span>☀️ ${L('밝기', 'Brightness', '明るさ')} <b>${state.lightBrightness}%</b></span>
                <input id="rngLightBright" type="range" min="10" max="100" step="5" value="${state.lightBrightness}"></label>` : ''}
              <div class="item-spec">${L('켜기·끄기와 점등 시간은 수조 아래 💡 버튼에서 바로 바꿀 수 있어요.', 'Turn the lights on/off and set the timer from the 💡 button under the tank.', '点灯・消灯と点灯時間は水槽下の💡ボタンからすぐ変えられます。')}</div>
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
              <div class="item-spec">${L('수초가 빛을 쓰려면 CO₂가 필요해요. 고광량 조명·까다로운 수초일수록 이탄이 효과적이고, 물고기만 기르면 없어도 돼요.', 'Plants need CO₂ to use the light. It matters most with strong light and demanding plants; a fish-only tank can skip it.', '水草が光を使うにはCO₂が必要です。強い照明や難しい水草ほど効果的で、魚だけなら不要です。')}</div>
              <div class="grid-3" style="margin-top:4px;">""")
rep("""              ${state.co2Mode !== 'none' ? `
                <div class="section-label" style="font-size:11.5px;">
                  <span>${isEn ? 'CO₂ Bubble Rate' : (isJa ? 'CO₂滴下速度' : '초당 이탄 방울 수')}</span>
                  <span>${state.co2Bps} bps</span>
                </div>
                <input id="rngCo2Bps" type="range" min="0.5" max="5.0" step="0.5" value="${state.co2Bps}">
              ` : ''}
              <button id="btnToggleFert" type="button\"""","""              ${state.co2Mode !== 'none' ? `
                <label class="gear-slider"><span>🫧 ${L('초당 이탄 방울 수', 'CO₂ bubbles per second', 'CO₂ 1秒あたりの泡数')} <b>${state.co2Bps} bps</b></span>
                  <input id="rngCo2Bps" type="range" min="0.5" max="5.0" step="0.5" value="${state.co2Bps}"></label>
              ` : ''}
            </div>
            <div class="section-block">
              <div class="section-label"><span>🧪 ${L('액체비료', 'Liquid fertiliser', '液体肥料')}</span><span>${state.liquidFert ? 'ON' : 'OFF'}</span></div>
              <button id="btnToggleFert" type="button\"""".replace('\\"','"'))
rep("""    .report-sheet[hidden] { display: none; }""","""    .report-sheet[hidden] { display: none; }
    .gear-slider { display: grid; gap: 4px; margin: 4px 0 6px; font-size: 12.5px; }
    .gear-slider input[type=range] { width: 100%; }
    .wiring-fold { margin-top: 6px; border: 1px solid var(--border); border-radius: 12px; padding: 6px 10px; }
    .wiring-fold > summary { cursor: pointer; font-weight: 800; font-size: 12.5px; padding: 4px 0; }""")

# ---------- wiring guide folded
rep("""            ${gi === gSteps.length - 1 ? `${renderWiringGuideHTML()}` : ''}""","""            ${gi === gSteps.length - 1 ? `<details class="wiring-fold" ${state.wiringOpen || state.wiringMode !== 'off' ? 'open' : ''}><summary>${L('🔌 배선 보기 (콘센트·전기 정리)', '🔌 Wiring (outlets & power)', '🔌 配線（コンセント・電源）')}</summary>${renderWiringGuideHTML()}</details>` : ''}""")
open(p,'w').write(s)
print('ok')
