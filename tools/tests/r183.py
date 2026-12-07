# r183: plants move with the water — a return current along the floor, each kind of plant with its own stiffness
R='/home/user/aquaplanner/'; s=open(R+'index.html',encoding='utf-8').read()
assert 'plantFlowAt' not in s
def rep(a,b,n=1):
    global s; assert s.count(a)==n,(a[:80],s.count(a)); s=s.replace(a,b)
# 1. all filter streams, for the plants
rep("        state._fj = ((state.computed.flowPat || {}).jets || []).filter(j => j.dx && !j.wave)",
    "        state._pj = ((state.computed.flowPat || {}).jets || []).filter(j => !j.wave && j.ny <= 0.5).map(j => ({ nx: j.nx, dx: j.dx, reach: Math.min(1.1, j.reach), S: Math.min(1, j.S), lift: ((FILTERS.find(f => f.id === j.fid) || {}).type === 'sponge') }));\n        state._fj = ((state.computed.flowPat || {}).jets || []).filter(j => j.dx && !j.wave)")
# 2. the water a plant stands in
rep("      function flowAt(nx, ny) {", """      // what a rooted plant feels: the streams themselves (flowAt) plus the water coming back along the floor —
      // under a surface stream it runs the other way; a waterfall spreads out from where it lands; an air lift draws water in
      function plantFlowAt(nx, ny) {
        const a = flowAt(nx, ny), J = state._pj;
        let vx = a.vx || 0, s = a.s || 0;
        if (J && J.length) {
          const depth = Math.max(0, Math.min(1, (ny - 0.35) / 0.4));   // nothing above mid-water, full near the floor
          if (depth > 0) for (const j of J) {
            if (j.dx) {
              const along = (nx - j.nx) * j.dx, span = j.reach + 0.1;
              if (along < -0.03 || along > span) continue;
              const m = j.S * 0.6 * depth * Math.sin(Math.PI * Math.max(0.08, Math.min(0.92, along / span)));
              vx -= j.dx * m; s += m;
            } else {
              const d = nx - j.nx, ad = Math.abs(d);
              if (ad > j.reach) continue;
              const m = j.S * 0.45 * depth * (1 - ad / j.reach) * Math.min(1, ad / 0.06);
              vx += (d < 0 ? -1 : 1) * (j.lift ? -1 : 1) * m; s += m;
            }
          }
        }
        return { vx, s };
      }
      // how easily a plant gives way: long ribbons and hair-fine blades stream, fine-leaved stems bend, broad stiff leaves hardly move
      const PLANT_FLEX = { pl_vallisneria: 1.6, pl_hairgrass: 1.3, pl_hornwort: 1.3, pl_rotala: 1.1, pl_ludwigia: 0.9, pl_hygrophila: 1, pl_sword: 0.55, pl_crypto: 0.5, pl_anubias: 0.18, pl_buce: 0.2, pl_bolbitis: 0.6, pl_cuba: 0.3, pl_monte: 0.3, pl_glosso: 0.3,
        pl_javafern: 0.5, pl_javafern_windelov: 0.5, pl_javafern_narrow: 0.7, pl_javafern_trident: 0.55, pl_buce_red: 0.2 };
      function plantFlex(id) {
        if (PLANT_FLEX[id] != null) return PLANT_FLEX[id];
        if (MOSS_LOOK[id]) return 0.5;
        const p = PLANT_ART[id]; if (!p) return 1;
        if (p.alias) return plantFlex(p.alias);
        if (p.form === 'grass') return p.bw < 0.015 ? 1.6 : 1.4;
        if (p.form === 'stem') return p.whorl ? 1.25 : (p.leafWid >= 0.05 ? 0.85 : 1);
        if (p.form === 'rosette') return p.wavy ? 0.8 : 0.55;
        if (p.form === 'epiphyte') return 0.2;
        if (p.form === 'carpet') return 0.35;
        if (p.form === 'lily') return 0.7;
        return 1;
      }
      function flowAt(nx, ny) {""")
rep("{ const fw = flowAt((px - tank.x) / tank.w, (centerY - itemH * 0.2 - tank.y) / tank.h); PLANT_FLOW = { s: Math.min(1, fw.s), bias: Math.max(-0.35, Math.min(0.35, fw.vx * 0.3)) * (item.flip ? -1 : 1) }; }",
    "{ const fw = plantFlowAt((px - tank.x) / tank.w, (centerY - itemH * 0.2 - tank.y) / tank.h), fx = plantFlex(def.id), gust = 1 + 0.22 * Math.sin(performance.now() / 1000 * 0.9 + px * 0.045);   // the pull comes in slow gusts\n            PLANT_FLOW = { s: Math.min(1, fw.s * 2.2 * fx), bias: Math.max(-0.55, Math.min(0.55, fw.vx * 1.5 * fx * gust)) * (item.flip ? -1 : 1), flex: fx };\n            if (window.__pfDbg) window.__pfDbg[item.uid] = { id: def.id, vx: fw.vx, s: PLANT_FLOW.s, bias: PLANT_FLOW.bias, flip: !!item.flip }; }")
# 3. the sway: still water barely stirs a plant, a current shakes and bends it
rep("const sway = (k, f = 1) => Math.sin(time * (1.3 + PLANT_FLOW.s) + k * 1.7) * 0.08 * f * (1 + 2.2 * PLANT_FLOW.s) + PLANT_FLOW.bias * f;",
    "const sway = (k, f = 1) => Math.sin(time * (1.3 + PLANT_FLOW.s) + k * 1.7) * (0.035 * Math.min(1.3, PLANT_FLOW.flex ?? 1) + 0.17 * PLANT_FLOW.s) * f + PLANT_FLOW.bias * f;")
rep("* f * f * w * 0.07 * (1 + 2 * PLANT_FLOW.s) + PLANT_FLOW.bias * f * f * hh * 0.45, y: base - f * hh });", "* f * f * w * (0.04 * Math.min(1.3, PLANT_FLOW.flex ?? 1) + 0.16 * PLANT_FLOW.s) + PLANT_FLOW.bias * f * f * hh * 0.5, y: base - f * hh });")
rep("const sw = Math.sin(time * (1.2 + PLANT_FLOW.s) + ph[0]) * 0.06 * (1 + 2 * PLANT_FLOW.s) + PLANT_FLOW.bias * 0.5;", "const sw = Math.sin(time * (1.2 + PLANT_FLOW.s) + ph[0]) * (0.03 + 0.14 * PLANT_FLOW.s) + PLANT_FLOW.bias * 0.6;")
# vallisneria: long ribbons stream with the current
rep("const x = x0 + Math.sin(f * 2.5 + i) * w * 0.07 * f + Math.sin(time * 1.1 + i + f * 3) * f * w * 0.12;", "const x = x0 + Math.sin(f * 2.5 + i) * w * 0.07 * f + Math.sin(time * (1.1 + PLANT_FLOW.s) + i + f * 3) * f * w * (0.07 + 0.2 * PLANT_FLOW.s) + PLANT_FLOW.bias * f * f * hh * 0.7;")
# wavy grass (crinum, balansae): same
rep("ctx.lineTo(x0 + tilt * hh * f * 0.8 + Math.sin(f * 14 + i) * w * 0.025 * f, base - hh * f);", "ctx.lineTo(x0 + tilt * hh * f * 0.8 + PLANT_FLOW.bias * f * f * hh * 0.35 + Math.sin(f * 14 + i + time * PLANT_FLOW.s * 2) * w * 0.025 * f, base - hh * f);")
# straight grass: the blade curves over further toward its tip
rep("ctx.bezierCurveTo(x0, base - hh * 0.4, x0 + tilt * hh * 0.5, base - hh * 0.75, x0 + tilt * hh, base - hh);\n            }\n            ctx.stroke();\n            if (p.twist)", "ctx.bezierCurveTo(x0, base - hh * 0.4, x0 + tilt * hh * 0.5, base - hh * 0.75, x0 + tilt * hh + PLANT_FLOW.bias * hh * 0.3, base - hh * (1 - Math.abs(PLANT_FLOW.bias) * 0.18));\n            }\n            ctx.stroke();\n            if (p.twist)")
# floating plants: the roots trail downstream
rep("ctx.quadraticCurveTo(x + Math.sin(time + r) * w * 0.04, padY + len * 0.5, x + Math.sin(time * 0.8 + r) * w * 0.06, padY + len);", "ctx.quadraticCurveTo(x + Math.sin(time + r) * w * 0.04 + PLANT_FLOW.bias * len * 0.25, padY + len * 0.5, x + Math.sin(time * 0.8 + r) * w * 0.06 + PLANT_FLOW.bias * len * 1.1, padY + len * (1 - Math.abs(PLANT_FLOW.bias) * 0.3));")
rep("ctx.quadraticCurveTo(x + Math.sin(time + r) * w * 0.03, padY + len * 0.5, x + Math.sin(time * 0.8 + r) * w * 0.05 + (r - 5.5) * w * 0.012, padY + len); ctx.stroke();", "ctx.quadraticCurveTo(x + Math.sin(time + r) * w * 0.03 + PLANT_FLOW.bias * len * 0.25, padY + len * 0.5, x + Math.sin(time * 0.8 + r) * w * 0.05 + (r - 5.5) * w * 0.012 + PLANT_FLOW.bias * len * 1.1, padY + len * (1 - Math.abs(PLANT_FLOW.bias) * 0.3)); ctx.stroke();")
rep("ctx.lineTo(x + Math.sin(time + r) * w * 0.04, padY + h * 0.5 * (0.6 + rnd() * 0.4)); ctx.stroke(); }", "{ const rl = h * 0.5 * (0.6 + rnd() * 0.4); ctx.lineTo(x + Math.sin(time + r) * w * 0.04 + PLANT_FLOW.bias * rl * 1.1, padY + rl * (1 - Math.abs(PLANT_FLOW.bias) * 0.3)); } ctx.stroke(); }")
open(R+'index.html','w',encoding='utf-8').write(s); print('ok')
