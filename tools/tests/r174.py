# r174: flow pattern — every outlet is a stream; opposing streams cancel where they meet; unreached water stands still
R = '/home/user/aquaplanner/'
s = open(R + 'index.html', encoding='utf-8').read()
assert 'function flowPattern' not in s
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:80], s.count(a))
    s = s.replace(a, b)

MODEL = r"""      // FLOW PATTERN — every outlet (filter or circulation pump) is a stream. Streams that face each other at the same height
      // cancel where they meet; water that no stream reaches stands still. An overlay of streams, not a fluid simulation.
      function flowJets(netL, clogF) {
        const jets = [], Lcm = Math.max(20, getTankDims().w), P = state.filterPositions || {};
        const add = (o) => { if (o.lph > 0) { o.mom = o.mom ?? o.lph; jets.push(o); } };
        (state.selectedFilterIds || []).forEach(fid => {
          const f = FILTERS.find(x => x.id === fid);
          if (!f) return;
          const lph = f.lph * clogF, jet = 30 + lph / 6, stir = 26 + lph / 9;   // reach in cm: a nozzle carries further than a waterfall or an air lift
          if (f.type === 'canister') {
            const pos = P[fid] || { intake: 'left_back', outflow: 'left_to_right' };
            if (pos.outflow === 'left_to_right' || pos.outflow === 'right_to_left') add({ fid, nx: pos.outflow === 'left_to_right' ? 0.03 : 0.97, ny: 0.14, dx: pos.outflow === 'left_to_right' ? 1 : -1, lph, reachCm: jet });
            else add({ fid, nx: pos.outflow === 'rear_left_front' ? 0.25 : 0.75, ny: 0.14, dx: 0, lph, reachCm: stir });   // sprays from the back glass to the front
          } else if (f.type === 'internal') {
            const l = (P.internal_pos || 'right_to_left').startsWith('left');
            add({ fid, nx: l ? 0.04 : 0.96, ny: 0.2, dx: l ? 1 : -1, lph, reachCm: jet });
          } else if (f.type === 'sump') {
            const r = P.sump_outflow !== 'left';
            add({ fid, nx: r ? 0.96 : 0.04, ny: 0.16, dx: r ? -1 : 1, lph, reachCm: jet });
          } else if (f.type === 'hob') {
            const p = P.hob_pos || 'rear_center';
            add({ fid, nx: p.includes('left') ? 0.22 : (p.includes('right') ? 0.78 : 0.5), ny: 0.1, dx: 0, lph, reachCm: stir });
          } else if (f.type === 'sponge') {
            const p = P.sponge_pos || 'left_rear';
            add({ fid, nx: p.includes('right') ? 0.92 : (p === 'center_rear' ? 0.5 : 0.08), ny: 0.3, dx: 0, lph, reachCm: 24 + lph / 7 });
          } else if (f.type === 'overhead') add({ fid, nx: P.overhead_outflow === 'left' ? 0.1 : 0.9, ny: 0.1, dx: 0, lph, reachCm: stir });
          else add({ fid, nx: 0.5, ny: 0.15, dx: 0, lph, reachCm: stir });
        });
        const wp = getWavePump();
        if (wp.id !== 'none') {
          const w = state.wavePump || {}, left = w.side !== 'right', lph = wp.lph * (w.power ?? 70) / 100;
          add({ wave: true, nx: left ? 0.02 : 0.98, ny: 0.1 + 0.8 * Math.max(0, Math.min(1, w.depth ?? 0.35)), dx: left ? 1 : -1, lph, mom: lph * 0.5, reachCm: 30 + lph / 14 });   // a wide, slow stream
        }
        jets.forEach(j => { j.reach = Math.min(1.2, j.reachCm / Lcm); j.S = Math.min(1.6, j.lph / (Math.max(10, netL) * 12)); });
        return jets;
      }
      function flowPattern(netL, clogF) {
        const jets = flowJets(netL, clogF), N = 24;
        if (!jets.length) return { jets, loop: 'none', clash: 0, dead: 0, eff: 1, meetX: null, deadCells: [] };
        const hz = jets.filter(j => j.dx), Rj = hz.filter(j => j.dx > 0), Lj = hz.filter(j => j.dx < 0);
        const sum = (a) => a.reduce((t, j) => t + j.mom, 0);
        // how far the opposing streams share a height (1 = head-on, 0 = one passes above the other)
        let hov = 0, ws = 0;
        Rj.forEach(a => Lj.forEach(b => { const w = a.mom * b.mom; hov += w * Math.max(0, 1 - Math.abs(a.ny - b.ny) / 0.3); ws += w; }));
        hov = ws ? hov / ws : 0;
        const top = Math.max(...jets.map(j => j.mom));
        const far = hz.some(j => j.reach >= 0.6) ? 0.3 : 0;   // a stream that crosses most of the tank drags a return flow through the rest
        let lost = 0, tot = 0, meetX = null, prev = 0;
        const deadCells = [];
        for (let i = 0; i < N; i++) {
          const x = (i + 0.5) / N;
          let r = 0, l = 0, st = 0;
          jets.forEach(j => {
            if (j.dx) { const d = (x - j.nx) * j.dx; if (d >= -0.03 && d < j.reach) { const a = (j.mom / top) * (1 - Math.max(0, d) / j.reach); if (j.dx > 0) r += a; else l += a; } }
            else { const d = Math.abs(x - j.nx); if (d < j.reach) st += (j.mom / top) * (1 - d / j.reach); }
          });
          lost += 2 * Math.min(r, l) * hov; tot += r + l;
          const net = r - l;
          if (i && meetX === null && prev > 0 && net <= 0 && l > 0) meetX = i / N;
          if (net) prev = net;
          if (r + l + st + far < 0.1) deadCells.push(i);
        }
        const clash = tot ? Math.min(1, lost / tot) : 0, dead = deadCells.length / N;
        const opposed = Rj.length && Lj.length && 2 * Math.min(sum(Rj), sum(Lj)) / (sum(Rj) + sum(Lj)) >= 0.3;
        const loop = clash >= 0.3 ? 'clash' : (opposed && hov < 0.35 ? 'gyre' : (hz.length ? 'one' : 'local'));
        const eff = Math.max(0.45, 1 - 0.45 * clash - 0.4 * dead);
        return { jets, loop, clash: Number(clash.toFixed(2)), dead: Number(dead.toFixed(2)), eff: Number(eff.toFixed(2)), meetX: loop === 'clash' ? (meetX ?? 0.5) : null, deadCells, hov: Number(hov.toFixed(2)) };
      }
"""
a = "      // flow vector at a normalised point: a cone spreading from the nozzle that fades with distance\n      function flowAt(nx, ny) {"
rep(a, MODEL + a)

# flowAt: the pump's cone plus the filters' streams; opposing streams cancel and the water turns down where they meet
rep("""      function flowAt(nx, ny) {
        const w = state._wave;
        if (!w || !w.S) return { vx: 0, vy: 0, s: 0 };
        const rx = nx - w.nx, ry = (ny - w.ny) * w.aspect;
        const along = rx * w.dx + ry * w.dy, side = -rx * w.dy + ry * w.dx;
        if (along < -0.02 || along > w.reach) return { vx: 0, vy: 0, s: 0 };
        const half = 0.05 + Math.max(0, along) * 0.38;
        const m = w.S * (1 - Math.max(0, along) / w.reach) * Math.exp(-(side * side) / (half * half));
        return { vx: w.dx * m, vy: w.dy * m / w.aspect, s: m };
      }""", """      const NO_FLOW = { vx: 0, vy: 0, s: 0 };
      function flowWaveAt(nx, ny) {
        const w = state._wave;
        if (!w || !w.S) return NO_FLOW;
        const rx = nx - w.nx, ry = (ny - w.ny) * w.aspect;
        const along = rx * w.dx + ry * w.dy, side = -rx * w.dy + ry * w.dx;
        if (along < -0.02 || along > w.reach) return NO_FLOW;
        const half = 0.05 + Math.max(0, along) * 0.38;
        const m = w.S * (1 - Math.max(0, along) / w.reach) * Math.exp(-(side * side) / (half * half));
        return { vx: w.dx * m, vy: w.dy * m / w.aspect, s: m, src: w };
      }
      function flowAt(nx, ny) {
        const a = flowWaveAt(nx, ny), fj = state._fj;
        if (!fj || !fj.length) return a;
        let vx = a.vx, vy = a.vy, gross = a.s, r = Math.max(0, a.vx), l = Math.max(0, -a.vx), src = a.src || null, best = a.s;
        for (const j of fj) {
          const along = (nx - j.nx) * j.dx;
          if (along < -0.02 || along > j.reach) continue;
          const side = (ny - j.ny) * j.aspect, half = 0.04 + Math.max(0, along) * 0.3;
          const m = j.S * (1 - Math.max(0, along) / j.reach) * Math.exp(-(side * side) / (half * half));
          if (m < 0.004) continue;
          vx += j.dx * m; gross += m;
          if (j.dx > 0) r += m; else l += m;
          if (m > best) { best = m; src = j; }
        }
        if (gross <= 0) return NO_FLOW;
        const cancel = 2 * Math.min(r, l);                 // what two opposing streams take from each other…
        vy += cancel * 0.45 / (fj[0].aspect || 0.5);       // …turns downward where they meet
        return { vx, vy, s: Math.max(0, gross - cancel * 0.6), src, cancel };
      }""")

# fish that dislike current turn away from whichever source pushes them
rep("else if (pref < 0) { const w = state._wave; ent.angle +=", "else if (pref < 0) { const w = fw.src || state._wave || ent; ent.angle +=")

# the filters' streams for the picture (normalised to the tank drawn)
rep("""        state._wave = null;
        if (getWavePump().id !== 'none') {""", """        state._fj = ((state.computed.flowPat || {}).jets || []).filter(j => j.dx && !j.wave).map(j => ({ nx: j.nx, ny: Math.max(j.ny, surfNy() + 0.04), dx: j.dx, reach: Math.min(0.95, j.reach), S: j.S * 0.55, aspect: tank.h / tank.w }));
        drawFlowClash(ctx, tank);
        state._wave = null;
        if (getWavePump().id !== 'none') {""")
rep("""      function drawFiltersIn2D(ctx, tank) {""", """      // where opposing streams meet: the water piles up, rolls and turns down
      function drawFlowClash(ctx, tank) {
        const fp = state.computed.flowPat;
        if (!fp || fp.loop !== 'clash' || fp.meetX == null) return;
        const hz = fp.jets.filter(j => j.dx), t = performance.now() * 0.003;
        const ny = Math.max(surfNy() + 0.05, hz.reduce((a, j) => a + j.ny * j.mom, 0) / Math.max(1, hz.reduce((a, j) => a + j.mom, 0)));
        const x = tank.x + tank.w * fp.meetX, y = tank.y + tank.h * ny, k = Math.min(1, fp.clash + 0.3);
        ctx.save();
        ctx.lineCap = 'round'; ctx.lineWidth = 1.2;
        for (let i = 0; i < 4; i++) {                       // streaks turning down
          const off = (t * 22 + i * 14) % 56, sx = x + (i - 1.5) * 5;
          ctx.strokeStyle = `rgba(186, 230, 253, ${(0.3 * k) * (1 - off / 56)})`;
          ctx.beginPath(); ctx.moveTo(sx, y + 4 + off); ctx.lineTo(sx + Math.sin(t + i) * 1.5, y + 13 + off); ctx.stroke();
        }
        for (const d of [-1, 1]) {                           // a roll on each side
          const a0 = t * 1.6 * d;
          ctx.strokeStyle = `rgba(186, 230, 253, ${0.26 * k})`;
          ctx.beginPath(); ctx.arc(x + d * 13, y + 6, 6, a0, a0 + Math.PI * 1.3, d < 0); ctx.stroke();
        }
        ctx.restore();
      }

      function drawFiltersIn2D(ctx, tank) {""")

# model → computed
rep("""        const circTurnover = (totalFlowLph + waveLph) / netL;      // filter + circulation pump: what the fish feel
""", """        const circTurnover = (totalFlowLph + waveLph) / netL;      // filter + circulation pump: what the fish feel
        const flowPat = flowPattern(netL, clogF);                   // do the streams work together, collide, or leave water standing?
""")
rep("""          circTurnover: Number(circTurnover.toFixed(1)),
""", """          circTurnover: Number(circTurnover.toFixed(1)),
          flowPat,
          effTurnover: Number((circTurnover * flowPat.eff).toFixed(1)),
""")
# debris settles where the circulation is lost
rep("const flowF = Math.min(1.5, (state.computed.turnover || 0) / 6) *", "const flowF = Math.min(1.5, (state.computed.turnover || 0) / 6) * (state.computed.flowPat?.eff ?? 1) *")

# equipment check
rep("""          } else add('ok', L(`순환 ${c.turnover}회/h · 적정`, `Turnover ${c.turnover}x/h · good`, `循環 ${c.turnover}回/h · 適正`));
""", """          } else add('ok', L(`순환 ${c.turnover}회/h · 적정`, `Turnover ${c.turnover}x/h · good`, `循環 ${c.turnover}回/h · 適正`));
          const fp = c.flowPat;
          if (fp && fp.loop === 'clash') add('warn', L(`마주 보는 물줄기가 수조 가운데에서 부딪혀 서로 약해져요 (체감 순환 약 ${c.effTurnover}회/h) → 출수 방향을 한쪽으로 맞추거나 높이를 다르게`, `Opposing streams collide mid-tank and weaken each other (felt turnover ≈ ${c.effTurnover}x/h) → aim the outlets the same way round, or at different heights`, `向かい合う水流が水槽の中央でぶつかり弱め合います（体感の循環 約${c.effTurnover}回/h）→ 吐出の向きをそろえるか、高さを変える`));
          else if (fp && fp.dead >= 0.35) add('warn', L(`물줄기가 수조 길이의 약 ${Math.round(fp.dead * 100)}%에 닿지 않아요 (정체 구역에 찌꺼기가 쌓임) → 출수구를 긴 쪽으로 향하게 하거나 수류 모터 추가`, `The streams do not reach about ${Math.round(fp.dead * 100)}% of the tank's length (debris settles in the still water) → aim the outlet along the tank or add a circulation pump`, `水流が水槽の長さの約${Math.round(fp.dead * 100)}%に届きません（よどみにゴミがたまる）→ 吐出を長辺方向へ向けるか水流ポンプを追加`));
          else if (fp && fp.loop === 'gyre') add('ok', L('위·아래 물줄기가 서로 반대로 흘러 크게 한 바퀴 도는 순환', 'Upper and lower streams run opposite ways: one large loop', '上下の水流が逆向きに流れ、大きく一周する循環'));
          else if (fp && fp.loop === 'one') add('ok', L('물줄기가 한 방향으로 도는 순환', 'The streams circulate one way round', '水流が一方向に回る循環'));
""")

# top-view diagram: arrows stop where the streams meet; the meeting point and still zones are marked; the pump is shown
rep("""        const notes = [];
        function drawArrow(x1, y1, x2, y2, color, dashed = false) {""", """        const notes = [];
        const fpat = state.computed.flowPat || {};
        const meetPx = fpat.loop === 'clash' && fpat.meetX != null ? bx + bw * fpat.meetX : null;
        const stopR = (x) => (meetPx == null ? x : Math.min(x, meetPx - 10)), stopL = (x) => (meetPx == null ? x : Math.max(x, meetPx + 10));   // a stream ends where it meets the opposing one
        (fpat.deadCells || []).forEach(i => { ctx.fillStyle = 'rgba(248, 113, 113, 0.13)'; ctx.fillRect(bx + bw * i / 24, by + 1, bw / 24 + 0.5, bh - 2); });
        function drawArrow(x1, y1, x2, y2, color, dashed = false) {""")
rep("drawArrow(bx + 16, by + bh * 0.35, bx + bw - 20, by + bh * 0.35, '#38bdf8');", "drawArrow(bx + 16, by + bh * 0.35, stopR(bx + bw - 20), by + bh * 0.35, '#38bdf8');")
rep("drawArrow(bx + bw - 16, by + bh * 0.35, bx + 20, by + bh * 0.35, '#38bdf8');", "drawArrow(bx + bw - 16, by + bh * 0.35, stopL(bx + 20), by + bh * 0.35, '#38bdf8');")
rep("if (iPos === 'left_to_right') drawArrow(bx + 16, by + bh * 0.5, bx + bw - 18, by + bh * 0.5, '#38bdf8');", "if (iPos === 'left_to_right') drawArrow(bx + 16, by + bh * 0.5, stopR(bx + bw - 18), by + bh * 0.5, '#38bdf8');")
rep("else drawArrow(bx + bw - 16, by + bh * 0.5, bx + 18, by + bh * 0.5, '#38bdf8');", "else drawArrow(bx + bw - 16, by + bh * 0.5, stopL(bx + 18), by + bh * 0.5, '#38bdf8');")
rep("""        summaryEl.innerHTML = notes.join('<br>');
      }""", """        if (getWavePump().id !== 'none') {   // circulation pump: a wide stream from its side glass
          const left = (state.wavePump || {}).side !== 'right', y = by + bh * 0.62;
          if (left) drawArrow(bx + 14, y, stopR(bx + bw * 0.8), y, '#a78bfa'); else drawArrow(bx + bw - 14, y, stopL(bx + bw * 0.2), y, '#a78bfa');
          notes.push(`• ${loc(getWavePump().name)}: ${state.computed.waveLph} L/h`);
        }
        if (meetPx != null) {                // where the streams collide: a burst, and the water rolling away to both sides
          ctx.save();
          ctx.strokeStyle = '#f87171'; ctx.lineWidth = 2; ctx.lineCap = 'round';
          for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + 0.3; ctx.beginPath(); ctx.moveTo(meetPx + Math.cos(a) * 4, by + bh * 0.4 + Math.sin(a) * 4); ctx.lineTo(meetPx + Math.cos(a) * 10, by + bh * 0.4 + Math.sin(a) * 10); ctx.stroke(); }
          ctx.restore();
          drawArrow(meetPx - 6, by + bh * 0.52, meetPx - 34, by + bh * 0.8, '#f87171', true);
          drawArrow(meetPx + 6, by + bh * 0.52, meetPx + 34, by + bh * 0.8, '#f87171', true);
          notes.push(L(`⚠️ 마주 보는 물줄기가 부딪혀 약해져요 · 체감 순환 약 ${state.computed.effTurnover}회/h (합계 ${state.computed.circTurnover}회/h)`, `⚠️ Opposing streams collide and weaken · felt turnover ≈ ${state.computed.effTurnover}x/h (total ${state.computed.circTurnover}x/h)`, `⚠️ 向かい合う水流がぶつかって弱まります · 体感の循環 約${state.computed.effTurnover}回/h（合計 ${state.computed.circTurnover}回/h）`));
        } else if (fpat.loop === 'gyre') notes.push(L('✅ 위·아래 물줄기가 반대로 흘러 크게 한 바퀴 돌아요', '✅ Upper and lower streams run opposite ways: one large loop', '✅ 上下の水流が逆向きで、大きく一周します'));
        if ((fpat.dead || 0) >= 0.35) notes.push(L(`⚠️ 붉게 칠한 곳(약 ${Math.round(fpat.dead * 100)}%)은 물줄기가 닿지 않는 정체 구역`, `⚠️ The red areas (about ${Math.round(fpat.dead * 100)}%) are still water no stream reaches`, `⚠️ 赤い部分（約${Math.round(fpat.dead * 100)}%）は水流が届かないよどみ`));

        summaryEl.innerHTML = notes.join('<br>');
      }""")
open(R + 'index.html', 'w', encoding='utf-8').write(s); print('ok')
