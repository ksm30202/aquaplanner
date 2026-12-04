import re,sys
p='/home/user/aquaplanner/index.html'
s=open(p,encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: sys.exit(f'count {c} != {n}: {a[:70]}')
    s=s.replace(a,b)

rep("name: { ko: '히터 없음 (실온 21°C)', en: 'No Heater (Room 21°C)', ja: 'ヒーターなし（室温21°C）' }",
    "name: { ko: '히터 없음 (실내 온도 그대로)', en: 'No Heater (room temperature)', ja: 'ヒーターなし（室温のまま）' }")
rep("        waterLevel: 1,\n        co2Bps: 1.5,", "        waterLevel: 1,\n        roomTemp: 21,   // °C of the room the tank stands in\n        co2Bps: 1.5,")

rep("""      function getHeater() {
        return HEATERS.find(h => h.id === state.heaterId) || HEATERS[1];
""", """      function getHeater() {
        return HEATERS.find(h => h.id === state.heaterId) || HEATERS[1];
      }
      // ---- heat balance: the tank loses heat through its glass and surface in proportion to (water − room).
      // A rough estimate (about ±30%): a lid, draughts, the stand and day/night swings all matter.
      const HEATER_SIZES = [25, 50, 75, 100, 150, 200, 300, 400, 500, 600, 800, 1000, 1500, 2000];
      const sizeUp = (w) => HEATER_SIZES.find(x => x >= w) || HEATER_SIZES[HEATER_SIZES.length - 1];
      function roomTempC() { const r = Number(state.roomTemp); return Number.isFinite(r) ? Math.max(5, Math.min(35, Math.round(r))) : 21; }
      function tankUA() {   // watts lost per °C of difference
        const d = getTankDims();
        const waterM = d.h * 0.92 * Math.max(0.4, Math.min(1, state.waterLevel ?? 1)) / 100;
        const side = 2 * (d.w + d.d) / 100 * waterM, floor = d.w * d.d / 10000;
        return side * 9 + floor * 2.5 + floor * 12;   // glass walls, bottom on its stand, water surface (some evaporation)
      }
      // what the chosen temperature gear does in this room: resulting water temperature, the size it needs, and its average draw
      function heatCalc(h = getHeater()) {
        const room = roomTempC(), ua = tankUA();
        if (!h.watts) return { room, ua, temp: room, watts: 0, need: 0, avgW: 0, duty: 0 };
        if (h.cooling) {
          const q = Math.max(0, ua * (room - h.target));                       // heat to pull out
          const want = ua * (Math.max(room, 30) - h.target) / 2 / 0.8;         // sized for a 30°C summer room, COP ≈ 2
          const watts = want <= h.watts ? h.watts : sizeUp(want);
          const avgW = Math.min(watts, q / 2);
          return { room, ua, temp: Math.min(h.target, room), watts, need: q, avgW, duty: avgW / watts };
        }
        const need = Math.max(0, ua * (h.target - room));
        const watts = sizeUp(ua * (h.target - Math.min(room, 18)) / 0.7);      // sized for an 18°C room (or colder, if yours is) at ≤70% duty
        const avgW = Math.min(watts, need);
        return { room, ua, temp: Math.max(h.target, room), watts, need, avgW, duty: avgW / watts };
      }
      // water temperature some hours after the heater stops (power cut, broken heater)
      function coolAfter(hours, hc = heatCalc()) {
        const C = Math.max(5, state.computed?.netL || 5) * 4186;
        return hc.room + (hc.temp - hc.room) * Math.exp(-hours * 3600 * hc.ua / C);
      }
      function heaterDutyLabel() {
        const hc = heatCalc();
        return L(`실내 ${hc.room}°C 기준 평균 ${Math.round(hc.avgW)}W`, `avg ${Math.round(hc.avgW)}W in a ${hc.room}°C room`, `室温${hc.room}°Cで平均 ${Math.round(hc.avgW)}W`);
      }
      function heaterHours() { const hc = heatCalc(); return hc.watts ? 24 * hc.avgW / hc.watts : 0; }
      function renderHeatHTML() {
        const h = getHeater(), hc = heatCalc(h), RATE = 155;
        const won = (n) => `${Math.round(n).toLocaleString()}${L('원', ' KRW', 'ウォン')}`;
        const head = `🌡️ ${L(`실내 ${hc.room}°C → 수온 약 ${hc.temp}°C`, `Room ${hc.room}°C → water about ${hc.temp}°C`, `室温 ${hc.room}°C → 水温 約${hc.temp}°C`)}`;
        const note = `<div class="item-spec">※ ${L('유리 면적과 온도 차로 어림한 값이에요. 뚜껑 유무·외풍·밤낮 온도 차에 따라 ±30% 정도 달라질 수 있어요.', 'Estimated from glass area and the temperature gap. A lid, draughts and day/night swings can shift it by about ±30%.', 'ガラス面積と温度差からの目安です。フタの有無・すきま風・昼夜の温度差で±30%ほど変わります。')}</div>`;
        if (!h.watts) return `<div class="sub-calc heat-calc"><div class="sub-calc-head">${head}</div>
          <div class="item-spec">${L('히터가 없으면 수온이 실내 온도를 거의 그대로 따라가요. 겨울밤에 방이 식으면 수온도 같이 내려가요.', 'Without a heater the water follows the room. When the room cools on winter nights, so does the tank.', 'ヒーターがないと水温はほぼ室温どおりになります。冬の夜に部屋が冷えると水温も下がります。')}</div></div>`;
        const idle = hc.need <= 0;
        const idleTxt = h.cooling
          ? L('실내가 설정 온도보다 서늘해서 냉각 장비가 쉬어요. 수온은 실내 온도를 따라가요.', 'The room is cooler than the setting, so the chiller rests and the water follows the room.', '室温が設定より低いので冷却機器は休み、水温は室温どおりになります。')
          : L('실내가 설정 온도보다 따뜻해서 히터가 쉬어요. 수온은 실내 온도까지 올라가요.', 'The room is warmer than the setting, so the heater rests and the water rises to room temperature.', '室温が設定より高いのでヒーターは休み、水温は室温まで上がります。');
        const c6 = coolAfter(6, hc);
        return `<div class="sub-calc heat-calc"><div class="sub-calc-head">${head}</div>
          <div class="sub-calc-grid">
            <div><span>${h.cooling ? L('권장 냉각 용량', 'Suggested chiller size', '推奨クーラー容量') : L('권장 히터 용량', 'Suggested heater size', '推奨ヒーター容量')}</span><b>${hc.watts}W</b></div>
            <div><span>${L('평균 소비전력', 'Average draw', '平均消費電力')}</span><b>${Math.round(hc.avgW)}W · ${L('가동률', 'duty', '稼働率')} ${Math.round(hc.duty * 100)}%</b></div>
            <div><span>${h.cooling ? L('냉각 월 전기세', 'Cooling per month', '冷却の月額電気代') : L('히터 월 전기세', 'Heating per month', 'ヒーターの月額電気代')}</span><b>${L('약 ', '≈ ', '約')}${won(hc.avgW * 24 * 30 / 1000 * RATE)}</b></div>
            <div><span>${h.cooling ? L('냉각이 멈추면 6시간 뒤', '6 h after cooling stops', '冷却停止の6時間後') : L('히터가 꺼지면 6시간 뒤', '6 h after the heater stops', 'ヒーター停止の6時間後')}</span><b>${L('약 ', '≈ ', '約')}${c6.toFixed(1)}°C</b></div>
          </div>
          ${idle ? `<div class="item-spec">${idleTxt}</div>` : ''}${note}</div>`;
      }
      function renderHeaterCardsHTML() {
        return HEATERS.map(h => `
                  <button type="button" class="choice-card ${state.heaterId === h.id ? 'active' : ''}" data-heater-id="${h.id}">
                    <span class="choice-title">${loc(h.name)}</span>
                    <span class="choice-meta">${heatCalc(h).watts}W</span>
                    ${heaterHintHTML(h)}
                  </button>
                `).join('');
""")

rep("        const temp = heater.target;\n", "        const heat = heatCalc(heater);\n        const temp = heat.temp;\n")
rep("waveWatts + heater.watts * 0.45 + lightEffectiveWatts", "waveWatts + heat.avgW + lightEffectiveWatts")
rep("* 24 + heater.watts * 10 + light.watts", "* 24 + heat.avgW * 24 + light.watts")
rep("          monthlyCostWon,\n          monthlyKwh: Number(monthlyKwh.toFixed(1)),", "          monthlyCostWon,\n          heat,\n          monthlyKwh: Number(monthlyKwh.toFixed(1)),")
rep("const fits = (h, r) => h.target >= r[0] && h.target <= r[1];", "const fits = (h, r) => { const T = heatCalc(h).temp; return T >= r[0] && T <= r[1]; };")
rep("        return h.target >= r[0] && h.target <= r[1]\n", "        const T = heatCalc(h).temp;\n        return T >= r[0] && T <= r[1]\n")
rep("name: loc(heater.name), watts: heater.watts });", "name: loc(heater.name), watts: heatCalc(heater).watts });")

# power rows
old_h = "const hoursOf = (d) => d.type === 'heater' || d.type === 'chiller' || d.type === 'bask' ? 10 :"
rep(old_h, "const hoursOf = (d) => d.type === 'heater' || d.type === 'chiller' ? heaterHours() : d.type === 'bask' ? 10 :", 2)
rep("const hoursLabel = (d) => d.type === 'heater' || d.type === 'chiller' || d.type === 'bask' ? L('하루 약 10시간', '~10 h/day', '1日約10時間')",
    "const hoursLabel = (d) => d.type === 'heater' || d.type === 'chiller' ? heaterDutyLabel() : d.type === 'bask' ? L('하루 약 10시간', '~10 h/day', '1日約10時間')")
rep("const hoursLabel = (d) => d.type === 'heater' || d.type === 'chiller' || d.type === 'bask' ? L('하루 약 10시간 가동', '~10 h/day', '1日約10時間')",
    "const hoursLabel = (d) => d.type === 'heater' || d.type === 'chiller' ? heaterDutyLabel() : d.type === 'bask' ? L('하루 약 10시간 가동', '~10 h/day', '1日約10時間')")
rep("`${L('히터', 'Heater', 'ヒーター')}: ${loc(getHeater().name)}`,", "`${L('히터', 'Heater', 'ヒーター')}: ${loc(getHeater().name)}${getHeater().watts ? ` · ${heatCalc().watts}W` : ''} (${L('실내', 'room', '室温')} ${roomTempC()}°C)`,")

# UI
rep("""                <span>${state.computed.temp}°C</span>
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
""", """                <span id="txtHeatTemp">${state.computed.temp}°C</span>
              </div>
              <div class="grid-2" id="heaterGrid">
                ${renderHeaterCardsHTML()}
              </div>
            </div>
            <div class="section-block">
              <div class="section-label"><span>🏠 ${L('실내 온도', 'Room temperature', '室温')}</span><span id="txtRoomTemp">${roomTempC()}°C</span></div>
              <input id="rngRoomTemp" type="range" min="5" max="35" step="1" value="${roomTempC()}" aria-label="${L('실내 온도', 'Room temperature', '室温')}">
              <div class="room-chips">
                ${[[18, L('겨울', 'Winter', '冬')], [22, L('봄·가을', 'Spring/autumn', '春・秋')], [28, L('여름', 'Summer', '夏')]].map(([v, n]) => `<button type="button" class="room-chip ${roomTempC() === v ? 'active' : ''}" data-room-temp="${v}">${n} ${v}°C</button>`).join('')}
              </div>
              <div id="heatBox">${renderHeatHTML()}</div>
            </div>
""")
rep("          if (e.target.id === 'rngLightBright') { state.lightBrightness = Number(e.target.value); recalcAndRenderAll(false); }\n          if (e.target.id === 'rngCo2Bps')",
    """          if (e.target.id === 'rngRoomTemp') {
            state.roomTemp = Number(e.target.value);
            recalcAndRenderAll(false);
            const set = (id, html) => { const el = document.getElementById(id); if (el) el.innerHTML = html; };
            set('txtRoomTemp', `${roomTempC()}°C`); set('txtHeatTemp', `${state.computed.temp}°C`);
            set('heaterGrid', renderHeaterCardsHTML()); set('heatBox', renderHeatHTML());
            document.querySelectorAll('.room-chip').forEach(b => b.classList.toggle('active', Number(b.dataset.roomTemp) === roomTempC()));
          }
          if (e.target.id === 'rngLightBright') { state.lightBrightness = Number(e.target.value); recalcAndRenderAll(false); }
          if (e.target.id === 'rngCo2Bps')""")
rep("if (['rngSubDepth', 'rngSubSlope', 'rngSubShape', 'rngLightBright', 'rngCo2Bps'].includes(e.target.id)) renderControlTab();",
    "if (['rngSubDepth', 'rngSubSlope', 'rngSubShape', 'rngLightBright', 'rngCo2Bps', 'rngRoomTemp'].includes(e.target.id)) renderControlTab();")
rep("          const heaterBtn = e.target.closest('[data-heater-id]');",
    "          const roomBtn = e.target.closest('[data-room-temp]');\n          if (roomBtn) { state.roomTemp = Number(roomBtn.dataset.roomTemp); recalcAndRenderAll(true); return; }\n          const heaterBtn = e.target.closest('[data-heater-id]');")
# keys
rep("'airPumpId', 'baskLampId', 'waterLevel',\n        'liquidFert', 'lightSpots', 'airStone', 'tankPresetId'", "'airPumpId', 'baskLampId', 'waterLevel', 'roomTemp',\n        'liquidFert', 'lightSpots', 'airStone', 'tankPresetId'")
rep("'baskLampId', 'waterLevel', 'liquidFert', 'nightMode', 'lightForceOn', 'zoom', 'wavePumpId', 'wavePump'];", "'baskLampId', 'waterLevel', 'roomTemp', 'liquidFert', 'nightMode', 'lightForceOn', 'zoom', 'wavePumpId', 'wavePump'];")
rep("'baskLampId', 'waterLevel', 'liquidFert', 'stockCounts', 'wavePumpId', 'wavePump', 'lightSpots', 'airStone'];", "'baskLampId', 'waterLevel', 'roomTemp', 'liquidFert', 'stockCounts', 'wavePumpId', 'wavePump', 'lightSpots', 'airStone'];")
rep("baskLampId: state.baskLampId, waterLevel: state.waterLevel, liquidFert: state.liquidFert, hardscapeItems", "baskLampId: state.baskLampId, waterLevel: state.waterLevel, roomTemp: state.roomTemp, liquidFert: state.liquidFert, hardscapeItems")
rep("        state.waterLevel = 1;\n        state.liquidFert = false;", "        state.waterLevel = 1;\n        state.roomTemp = 21;\n        state.liquidFert = false;")
# css
rep(".sub-calc { margin-top: 10px;", """.room-chips { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
    .room-chip { padding: 6px 10px; border-radius: 999px; border: 1px solid var(--line, rgba(148, 163, 184, 0.35)); background: transparent; color: inherit; font-size: 12.5px; cursor: pointer; }
    .room-chip.active { border-color: #38bdf8; background: rgba(56, 189, 248, 0.16); font-weight: 700; }
.sub-calc { margin-top: 10px;""")
open(p,'w',encoding='utf-8').write(s)
print('ok')
