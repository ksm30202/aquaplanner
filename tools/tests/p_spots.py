p='/home/user/aquaplanner/index.html'; s=open(p).read()
def rep(old,new,cnt=1):
    global s
    assert s.count(old)==cnt, (s.count(old), old[:90])
    s=s.replace(old,new)
# --- getLight with a user spot count
rep("""      function getLight() {
        return LIGHTS.find(l => l.id === state.lightId) || LIGHTS[2];
""","""      // ceiling track / wire-hung lights: the user picks how many lamps hang (1…LIGHT_SPOTS_MAX); power and light follow the count
      const LIGHT_SPOTS_MAX = 5;
      const _lightVar = { key: '', v: null };
      function lightSpotsOf(l) { return l && l.spots ? Math.max(1, Math.min(LIGHT_SPOTS_MAX, Math.round(state.lightSpots || l.spots))) : 0; }
      function getLight() {
        const l = LIGHTS.find(l => l.id === state.lightId) || LIGHTS[2];
        const k = lightSpotsOf(l);
        if (!k || k === l.spots) return l;
        const key = l.id + ':' + k;
        if (_lightVar.key !== key) {
          const re = (t) => t.replace(new RegExp(`×\\\\s*${l.spots}`), `× ${k}`).replace(new RegExp(`${l.spots}(구|灯| LED)`), `${k}$1`);
          _lightVar.key = key;
          _lightVar.v = { ...l, spots: k, baseSpots: l.spots, watts: Math.round(l.watts / l.spots * k), name: Object.fromEntries(Object.entries(l.name).map(([lg, t]) => [lg, re(t)])) };
        }
        return _lightVar.v;
""")
# defaults
rep("        baskLampId: 'none',\n", "        baskLampId: 'none',\n        lightSpots: null,\n        airStone: 'round',\n")
# persistence lists
rep("'lightId', 'lightBrightness', 'co2Mode', 'co2Bps', 'airPumpId', 'baskLampId', 'waterLevel',\n        'liquidFert', 'tankPresetId'",
    "'lightId', 'lightBrightness', 'co2Mode', 'co2Bps', 'airPumpId', 'baskLampId', 'waterLevel',\n        'liquidFert', 'lightSpots', 'airStone', 'tankPresetId'")
rep("'lightBrightness', 'co2Mode', 'co2Bps', 'airPumpId', 'baskLampId', 'waterLevel', 'liquidFert', 'nightMode',",
    "'lightBrightness', 'lightSpots', 'airStone', 'co2Mode', 'co2Bps', 'airPumpId', 'baskLampId', 'waterLevel', 'liquidFert', 'nightMode',")
rep("airPumpId: state.airPumpId, baskLampId: state.baskLampId, waterLevel: state.waterLevel,",
    "airPumpId: state.airPumpId, airStone: state.airStone, lightSpots: state.lightSpots, baskLampId: state.baskLampId, waterLevel: state.waterLevel,")
rep("'heaterId', 'lightId', 'lightBrightness', 'co2Mode', 'co2Bps', 'airPumpId', 'baskLampId', 'waterLevel', 'liquidFert', 'stockCounts', 'wavePumpId', 'wavePump'];",
    "'heaterId', 'lightId', 'lightBrightness', 'co2Mode', 'co2Bps', 'airPumpId', 'baskLampId', 'waterLevel', 'liquidFert', 'stockCounts', 'wavePumpId', 'wavePump', 'lightSpots', 'airStone'];")
# presets / empty reset
rep("""        state.baskLampId = 'none';
        state.waterLevel = 1;
        state.wavePumpId = 'none';
        Object.assign(state, JSON.parse(JSON.stringify(p.cfg)));""","""        state.baskLampId = 'none';
        state.waterLevel = 1;
        state.wavePumpId = 'none';
        state.lightSpots = null; state.airStone = 'round';
        Object.assign(state, JSON.parse(JSON.stringify(p.cfg)));""")
rep("""        state.wavePumpId = 'none';
        state.baskLampId = 'none';
        state.waterLevel = 1;""","""        state.wavePumpId = 'none';
        state.baskLampId = 'none';
        state.lightSpots = null; state.airStone = 'round';
        state.waterLevel = 1;""")
# picking a light starts from its own lamp count
rep("if (lightBtn) { state.lightId = lightBtn.dataset.lightId; recalcAndRenderAll(true); return; }",
    """if (lightBtn) { state.lightId = lightBtn.dataset.lightId; state.lightSpots = null; recalcAndRenderAll(true); return; }
          const spotBtn = e.target.closest('[data-light-spots]');
          if (spotBtn) { state.lightSpots = Number(spotBtn.dataset.lightSpots); recalcAndRenderAll(true); return; }
          const stoneBtn = e.target.closest('[data-air-stone]');
          if (stoneBtn) { state.airStone = stoneBtn.dataset.airStone === 'bar' ? 'bar' : 'round'; recalcAndRenderAll(true); return; }""")
# light UI: lamp count stepper
rep("""                <input id="rngLightBright" type="range" min="10" max="100" step="5" value="${state.lightBrightness}"></label>` : ''}""",
"""                <input id="rngLightBright" type="range" min="10" max="100" step="5" value="${state.lightBrightness}"></label>` : ''}
              ${getLight().spots ? `
              <div class="gear-slider"><span>💡 ${L('등 개수', 'Number of lamps', '灯数')} <b>${getLight().spots}${L('개', '', '灯')}</b> <span class="gauge-hint">${L(`등 1개 ${Math.round(LIGHTS.find(l => l.id === state.lightId).watts / LIGHTS.find(l => l.id === state.lightId).spots)}W`, `${Math.round(LIGHTS.find(l => l.id === state.lightId).watts / LIGHTS.find(l => l.id === state.lightId).spots)}W each`, `1灯 ${Math.round(LIGHTS.find(l => l.id === state.lightId).watts / LIGHTS.find(l => l.id === state.lightId).spots)}W`)}</span></span>
                <div class="grid-5 spot-count">${Array.from({ length: LIGHT_SPOTS_MAX }, (_, i) => i + 1).map(k => `<button type="button" class="btn btn-sm ${getLight().spots === k ? 'active' : ''}" data-light-spots="${k}">${k}</button>`).join('')}</div></div>` : ''}""")
# air UI: stone shape
rep("""            <div class="grid-2">${gearVisible('air', AIR_PUMPS.filter(p => p.kind !== 'blower'),""",
"""            ${cur.id !== 'none' ? `<div class="gear-slider"><span>🫧 ${L('수조 속 기포 출수구', 'Air outlet in the tank', '水槽内のエア吐出口')}</span>
              <div class="grid-2">
                <button type="button" class="btn btn-sm ${state.airStone !== 'bar' ? 'active' : ''}" data-air-stone="round">⚪ ${L('둥근 기포석', 'Round air stone', '丸型エアストーン')}</button>
                <button type="button" class="btn btn-sm ${state.airStone === 'bar' ? 'active' : ''}" data-air-stone="bar">▬ ${L('바형 기포석 (에어커튼)', 'Bar air stone (air curtain)', 'バー型エアストーン（エアカーテン）')}</button>
              </div></div>` : ''}
            <div class="grid-2">${gearVisible('air', AIR_PUMPS.filter(p => p.kind !== 'blower'),""")
# drawing: bar stone
rep("      const airStoneXs = (tank, ap) => (ap.outlets > 1 ? [tank.x + tank.w * 0.4, tank.x + tank.w * 0.64] : [tank.x + tank.w * 0.6]);",
"""      const airStoneXs = (tank, ap) => (ap.outlets > 1 ? [tank.x + tank.w * 0.4, tank.x + tank.w * 0.64] : [tank.x + tank.w * 0.6]);
      // a bar stone (air curtain) lies along the floor; the airline plugs into its left end
      const airBarLen = (tank, ap) => (state.airStone === 'bar' ? Math.max(34, tank.w * (ap.outlets > 1 ? 0.16 : 0.24)) : 0);
      const airTubeX = (tank, ap, sx) => (state.airStone === 'bar' ? sx - airBarLen(tank, ap) / 2 + 3 : sx);""")
rep("""          airStoneXs(tank, ap).forEach((sx, si) => {
            ctx.strokeStyle = 'rgba(226, 232, 240, 0.5)';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(sx, tank.y - 4);""","""          const barL = airBarLen(tank, ap);
          airStoneXs(tank, ap).forEach((sx, si) => {
            if (barL) {
              // bar stone: airline down to its end, a long porous bar, and a wide curtain of fine bubbles
              const tx = airTubeX(tank, ap, sx), x0 = sx - barL / 2;
              ctx.strokeStyle = 'rgba(226, 232, 240, 0.5)'; ctx.lineWidth = 1.2;
              ctx.beginPath(); ctx.moveTo(tx, tank.y - 4); ctx.quadraticCurveTo(tx + 6, tank.y + tank.h * 0.4, tx - 4, floorY - 5); ctx.lineTo(x0 + 1, floorY - 5); ctx.stroke();
              const bg = ctx.createLinearGradient(0, floorY - 8, 0, floorY - 1);
              bg.addColorStop(0, '#a8b0bb'); bg.addColorStop(1, '#4b5563');
              ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(x0, floorY - 8, barL, 6, 3); ctx.fill();
              ctx.fillStyle = 'rgba(30, 41, 59, 0.45)';
              for (let k = 6; k < barL - 4; k += 5) ctx.fillRect(x0 + k, floorY - 6, 1.2, 1.2);   // pores
              ctx.fillStyle = '#334155'; ctx.fillRect(x0 - 1, floorY - 8, 3, 6); ctx.fillRect(x0 + barL - 2, floorY - 8, 3, 6);   // end caps
              const n = Math.round((10 + strength * 12) * Math.max(1, barL / 45));
              const rise = floorY - 10 - (tank.y + tank.h * 0.08);
              for (let i = 0; i < n; i++) {
                const prog = ((t * (0.2 + strength * 0.07) + (i * 0.618) % 1 + si * 0.37) % 1);
                const by = floorY - 9 - prog * rise;
                const bxx = x0 + 3 + ((i * 0.381966) % 1) * (barL - 6) + Math.sin(t * 2.3 + i * 1.7) * (1 + prog * 5);
                ctx.beginPath();
                ctx.arc(bxx, by, 0.7 + prog * 1.3, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(224, 242, 254, ${0.7 - prog * 0.35})`;
                ctx.fill();
              }
              return;
            }
            ctx.strokeStyle = 'rgba(226, 232, 240, 0.5)';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(sx, tank.y - 4);""")
rep("airStoneXs(tank, ap).forEach(sx => dashed([[slotX + 14, py], [slotX + 14, cabY - 2], [sx, rimY - 4]], 'rgba(226, 232, 240, 0.45)', 1.4));",
    "airStoneXs(tank, ap).forEach(sx => dashed([[slotX + 14, py], [slotX + 14, cabY - 2], [airTubeX(tank, ap, sx), rimY - 4]], 'rgba(226, 232, 240, 0.45)', 1.4));")
# natural surface: a bar stone breaks a wider strip of surface
rep("          airStoneXs(tank, ap).forEach(x => out.push({ x, s: Math.min(1.3, 0.35 + st * 0.4), kind: 'bubble', dir: 0 }));",
"""          const bl = airBarLen(tank, ap);
          airStoneXs(tank, ap).forEach(x => {
            if (!bl) { out.push({ x, s: Math.min(1.3, 0.35 + st * 0.4), kind: 'bubble', dir: 0 }); return; }
            for (let k = -1; k <= 1; k++) out.push({ x: x + k * bl * 0.33, s: Math.min(1, 0.25 + st * 0.3), kind: 'bubble', dir: 0 });
          });""")
open(p,'w').write(s); print('ok')
