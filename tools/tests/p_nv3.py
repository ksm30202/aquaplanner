p='/home/user/aquaplanner/index.html'; s=open(p).read()
def rep(old,new,cnt=1):
    global s
    assert s.count(old)==cnt, (s.count(old), old[:90])
    s=s.replace(old,new)
helpers=r'''      // ---- natural view, step 3: bubbles, currents, stone shading, plant light ----
      // a bubble: see-through middle, bright rim, a highlight from above (one cached sprite, scaled)
      function nvBubbleSprite() {
        if (NV.bub) return NV.bub;
        const c = document.createElement('canvas'), S = 32; c.width = c.height = S;
        const g = c.getContext('2d'), r = S / 2 - 1;
        const body = g.createRadialGradient(S / 2, S / 2, r * 0.2, S / 2, S / 2, r);
        body.addColorStop(0, 'rgba(220, 245, 255, 0.06)'); body.addColorStop(0.75, 'rgba(220, 245, 255, 0.22)'); body.addColorStop(1, 'rgba(240, 252, 255, 0.85)');
        g.fillStyle = body; g.beginPath(); g.arc(S / 2, S / 2, r, 0, Math.PI * 2); g.fill();
        g.fillStyle = 'rgba(255, 255, 255, 0.95)'; g.beginPath(); g.ellipse(S * 0.38, S * 0.33, r * 0.28, r * 0.17, -0.6, 0, Math.PI * 2); g.fill();
        g.fillStyle = 'rgba(255, 255, 255, 0.45)'; g.beginPath(); g.arc(S * 0.64, S * 0.7, r * 0.1, 0, Math.PI * 2); g.fill();
        return (NV.bub = c);
      }
      function nvBubble(ctx, x, y, r, a = 1) {
        const R = Math.max(0.9, r * 1.15);
        ctx.globalAlpha = Math.max(0, Math.min(1, a));
        ctx.drawImage(nvBubbleSprite(), x - R, y - R, R * 2, R * 2);
        ctx.globalAlpha = 1;
      }
      // a soft speckle tile (mottling of stone and leaves)
      function nvMottleTile() {
        if (NV.mot) return NV.mot;
        const c = document.createElement('canvas'), S = 96; c.width = c.height = S;
        const g = c.getContext('2d');
        let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
        for (let i = 0; i < 240; i++) {
          const x = rnd() * S, y = rnd() * S, r = 0.6 + rnd() * 2.4, lt = rnd() < 0.5;
          for (const [dx, dy] of [[0, 0], [S, 0], [-S, 0], [0, S], [0, -S]]) {
            g.fillStyle = lt ? `rgba(255, 255, 240, ${(0.05 + rnd() * 0.12).toFixed(3)})` : `rgba(0, 12, 20, ${(0.06 + rnd() * 0.14).toFixed(3)})`;
            g.beginPath(); g.arc(x + dx, y + dy, r, 0, Math.PI * 2); g.fill();
          }
        }
        return (NV.mot = c);
      }
      // stone and wood under water: lit from above, shaded low down where light hardly reaches, a faint surface texture
      function nvShadeHardscape(cx, w, h) {
        cx.save();
        cx.globalCompositeOperation = 'source-atop';
        const vg = cx.createLinearGradient(0, -h * 0.55, 0, h * 0.5);
        vg.addColorStop(0, 'rgba(255, 246, 220, 0.22)'); vg.addColorStop(0.35, 'rgba(255, 246, 220, 0.04)'); vg.addColorStop(0.7, 'rgba(0, 14, 26, 0.12)'); vg.addColorStop(1, 'rgba(0, 10, 20, 0.42)');
        cx.fillStyle = vg; cx.fillRect(-w, -h, w * 2, h * 2);
        const hg = cx.createLinearGradient(-w * 0.5, 0, w * 0.5, 0);
        hg.addColorStop(0, 'rgba(255, 250, 235, 0.08)'); hg.addColorStop(0.55, 'rgba(0, 0, 0, 0)'); hg.addColorStop(1, 'rgba(0, 12, 24, 0.22)');
        cx.fillStyle = hg; cx.fillRect(-w, -h, w * 2, h * 2);
        const pat = cx.createPattern(nvMottleTile(), 'repeat');
        if (pat) { cx.globalAlpha = 0.8; cx.fillStyle = pat; cx.fillRect(-w, -h, w * 2, h * 2); }
        cx.restore();
      }
      // soft contact shadow where a piece meets the floor
      function nvContactShadow(ctx, x, y, w, isLit) {
        const rx = w * 0.5, ry = Math.max(3, w * 0.07);
        ctx.save();
        ctx.translate(x, y); ctx.scale(1, ry / rx);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
        g.addColorStop(0, `rgba(0, 8, 16, ${isLit ? 0.38 : 0.25})`); g.addColorStop(1, 'rgba(0, 8, 16, 0)');
        ctx.fillStyle = g; ctx.fillRect(-rx, -rx, rx * 2, rx * 2);
        ctx.restore();
      }
      // filter outlets under the surface: soft ribbons of moving water with drifting motes
      function nvCurrents(ctx, tank, src, now) {
        const t = now * 0.001;
        ctx.save();
        ctx.beginPath(); ctx.rect(tank.x, tank.y, tank.w, tank.h); ctx.clip();
        ctx.lineCap = 'round';
        src.forEach((q, qi) => {
          if (q.kind !== 'push' || q.y == null || !q.dir) return;
          const len = tank.w * (0.22 + 0.25 * Math.min(1, q.s)), x0 = q.x - q.dir * 14;
          for (let k = 0; k < 5; k++) {
            const off = (k - 2) * 4.5, amp = 3 + k * 0.8, ph = t * (1.6 + q.s) + k * 1.3 + qi;
            const g = ctx.createLinearGradient(x0, 0, x0 + q.dir * len, 0);
            g.addColorStop(0, `rgba(210, 240, 255, ${(0.13 * Math.min(1, q.s + 0.3)).toFixed(3)})`); g.addColorStop(1, 'rgba(210, 240, 255, 0)');
            ctx.strokeStyle = g; ctx.lineWidth = 2.2 + (k % 2) * 1.6;
            ctx.beginPath();
            for (let i = 0; i <= 24; i++) {
              const u = i / 24, x = x0 + q.dir * len * u, y = q.y + off * (1 + u * 2.2) + Math.sin(u * 7 - ph) * amp * u + u * u * 10;
              i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
            }
            ctx.stroke();
          }
          ctx.fillStyle = 'rgba(235, 248, 255, 0.55)';
          for (let m = 0; m < 14; m++) {
            const u = (t * (0.25 + q.s * 0.35) + m / 14 + Math.sin(m * 9.7) * 0.05) % 1;
            const x = x0 + q.dir * len * u, y = q.y + Math.sin(m * 4.1) * 9 * (1 + u * 2) + Math.sin(u * 7 - t * 2 + m) * 3 + u * u * 10;
            ctx.globalAlpha = (1 - u) * 0.9;
            ctx.beginPath(); ctx.arc(x, y, 0.7 + (m % 3) * 0.35, 0, Math.PI * 2); ctx.fill();
          }
          ctx.globalAlpha = 1;
        });
        ctx.restore();
      }
      // a lighting pass over a layer of plants: brighter near the top and under the lamps, darker low down; a fine leaf mottling
      function nvLightLayer(L2, W, H, tank, dprM, isLit, lights) {
        L2.save(); L2.setTransform(dprM); L2.globalCompositeOperation = 'source-atop';
        const vg = L2.createLinearGradient(0, tank.y, 0, tank.y + tank.h);
        if (isLit) { vg.addColorStop(0, 'rgba(255, 250, 215, 0.16)'); vg.addColorStop(0.45, 'rgba(255, 250, 215, 0.02)'); vg.addColorStop(1, 'rgba(0, 18, 28, 0.30)'); }
        else { vg.addColorStop(0, 'rgba(120, 160, 230, 0.06)'); vg.addColorStop(1, 'rgba(0, 8, 20, 0.30)'); }
        L2.fillStyle = vg; L2.fillRect(tank.x, tank.y, tank.w, tank.h);
        if (isLit && lights && lights.length) {
          const hg = L2.createLinearGradient(tank.x, 0, tank.x + tank.w, 0);
          for (let i = 0; i <= 24; i++) hg.addColorStop(i / 24, `rgba(0, 14, 26, ${(0.28 * (1 - nvCover(lights, tank.x + tank.w * i / 24, true))).toFixed(3)})`);
          L2.fillStyle = hg; L2.fillRect(tank.x, tank.y, tank.w, tank.h);
        }
        const pat = L2.createPattern(nvMottleTile(), 'repeat');
        if (pat) { L2.globalAlpha = 0.55; L2.fillStyle = pat; L2.fillRect(tank.x, tank.y, tank.w, tank.h); }
        L2.restore();
      }

'''
rep("      // 🌊 surface agitation (natural view only", helpers+"      // 🌊 surface agitation (natural view only")
# sources get a y for outlets under water
rep("            out.push({ x: above ? hitX : outX + dir * 22, s: (above ? 1.1 : 0.7) * fl, kind: above ? 'splash' : 'push', dir });",
    "            out.push({ x: above ? hitX : outX + dir * 22, y: above ? null : ny + 2, s: (above ? 1.1 : 0.7) * fl, kind: above ? 'splash' : 'push', dir });")
rep("            out.push({ x: (dir > 0 ? ix + 40 : ix - 26), s: 0.4 * fl, kind: 'push', dir });",
    "            out.push({ x: (dir > 0 ? ix + 40 : ix - 26), y: Math.max(tank.y + tank.h * 0.16, wY + 6) + 6, s: 0.4 * fl, kind: 'push', dir });")
rep("            out.push({ x: outR ? tank.x + tank.w - bw - 40 : tank.x + bw + 40, s: 0.6 * fl, kind: 'push', dir: outR ? -1 : 1 });",
    "            out.push({ x: outR ? tank.x + tank.w - bw - 40 : tank.x + bw + 40, y: Math.max(Math.max(tank.y + 6, wY + 2) + 8, wY + Math.max(8, tank.h * 0.05)), s: 0.6 * fl, kind: 'push', dir: outR ? -1 : 1 });")
# currents after filters
rep("        drawFiltersIn2D(ctx, tank);\n", "        drawFiltersIn2D(ctx, tank);\n        if (NATURAL) nvCurrents(ctx, tank, nvSurfSources(tank), nvNow);\n")
# hardscape sprite shading + key
rep("      function drawHardscapeCached(ctx, id, w, h, seed) {\n        const scale = Math.min(3, window.devicePixelRatio || 1) * state.zoom;\n        const key = `${id}|${seed}|${Math.round(w)}|${Math.round(h)}|${scale.toFixed(2)}`;",
    "      function drawHardscapeCached(ctx, id, w, h, seed) {\n        const scale = Math.min(3, window.devicePixelRatio || 1) * state.zoom;\n        const key = `${id}|${seed}|${Math.round(w)}|${Math.round(h)}|${scale.toFixed(2)}${NATURAL ? '|nv' : ''}`;")
rep("          drawHardscapeIllustration(cx, id, w, h, seed);\n          c._w = cw;\n          c._h = ch;\n          HARDSCAPE_CACHE.set(key, c);\n        }\n        ctx.drawImage(",
    "          drawHardscapeIllustration(cx, id, w, h, seed);\n          if (NATURAL && !TOP_IDS.has(id)) nvShadeHardscape(cx, w, h);\n          c._w = cw;\n          c._h = ch;\n          HARDSCAPE_CACHE.set(key, c);\n        }\n        ctx.drawImage(")
# contact shadow
rep("""          drawHardscapeCached(ctx, def.id, itemW, itemH, item.uid);
          ctx.restore();""","""          ctx.restore();
          if (NATURAL && !TOP_IDS.has(def.id) && !FLOAT_IDS.has(def.id)) nvContactShadow(ctx, px, baseY - 1, itemW * 0.8, isLit);
          ctx.save();
          if (TOP_IDS.has(def.id)) ctx.globalAlpha = 0;
          if (rot) { ctx.beginPath(); ctx.rect(tank.x, tank.y, tank.w, tank.h); ctx.clip(); }
          ctx.translate(px, baseY);
          if (rot) ctx.rotate(rot);
          ctx.scale(fx, 1);
          ctx.translate(0, centerY - baseY);
          drawHardscapeCached(ctx, def.id, itemW, itemH, item.uid);
          ctx.restore();""")
# plants: layer for all rooted zones, with a lighting pass per zone group
rep("""        const nvFlush = () => {   // background plants, seen through more water: a veil of the water's colour over them
          if (!nvLayer) return;
          const L2 = nvLayer.getContext('2d');
          L2.save(); L2.setTransform(1, 0, 0, 1, 0, 0); L2.globalCompositeOperation = 'source-atop';
          L2.fillStyle = isLit ? 'rgba(30, 120, 180, 0.30)' : 'rgba(4, 14, 32, 0.38)'; L2.fillRect(0, 0, nvLayer.width, nvLayer.height); L2.restore();
          mainCtx.save(); mainCtx.setTransform(1, 0, 0, 1, 0, 0); mainCtx.drawImage(nvLayer, 0, 0); mainCtx.restore();
          nvLayer = null;
        };""","""        let nvZone = null;
        const nvFlush = () => {   // light the layer, then lay it down; background plants also get a veil of the water's colour (seen through more water)
          if (!nvLayer) return;
          const L2 = nvLayer.getContext('2d');
          nvLightLayer(L2, nvLayer.width, nvLayer.height, tank, mainCtx.getTransform(), isLit, nvL);
          if (nvZone === 'bg') {
            L2.save(); L2.setTransform(1, 0, 0, 1, 0, 0); L2.globalCompositeOperation = 'source-atop';
            L2.fillStyle = isLit ? 'rgba(30, 120, 180, 0.30)' : 'rgba(4, 14, 32, 0.38)'; L2.fillRect(0, 0, nvLayer.width, nvLayer.height); L2.restore();
          }
          mainCtx.save(); mainCtx.setTransform(1, 0, 0, 1, 0, 0); mainCtx.drawImage(nvLayer, 0, 0); mainCtx.restore();
          nvLayer = null; nvZone = null;
        };
        const nvOpen = (zone) => {
          const cv = mainCtx.canvas;
          if (!NV.layer || NV.layer.width !== cv.width || NV.layer.height !== cv.height) { NV.layer = document.createElement('canvas'); NV.layer.width = cv.width; NV.layer.height = cv.height; }
          nvLayer = NV.layer; nvZone = zone;
          const L2 = nvLayer.getContext('2d');
          L2.setTransform(1, 0, 0, 1, 0, 0); L2.clearRect(0, 0, nvLayer.width, nvLayer.height);
          L2.setTransform(mainCtx.getTransform());
        };""")
rep("""          plantList = plantList.map((it, i) => [it, i]).sort((a, b) => ((ZR[PLANTS.find(p => p.id === a[0].id)?.zone] ?? 1) - (ZR[PLANTS.find(p => p.id === b[0].id)?.zone] ?? 1)) || a[1] - b[1]).map(([it]) => it);
          if (plantList.some(it => PLANTS.find(p => p.id === it.id)?.zone === 'bg')) {
            const cv = mainCtx.canvas;
            if (!NV.layer || NV.layer.width !== cv.width || NV.layer.height !== cv.height) { NV.layer = document.createElement('canvas'); NV.layer.width = cv.width; NV.layer.height = cv.height; }
            nvLayer = NV.layer;
            const L2 = nvLayer.getContext('2d');
            L2.setTransform(1, 0, 0, 1, 0, 0); L2.clearRect(0, 0, nvLayer.width, nvLayer.height);
            L2.setTransform(mainCtx.getTransform());
          }
        }""","""          plantList = plantList.map((it, i) => [it, i]).sort((a, b) => ((ZR[PLANTS.find(p => p.id === a[0].id)?.zone] ?? 1) - (ZR[PLANTS.find(p => p.id === b[0].id)?.zone] ?? 1)) || a[1] - b[1]).map(([it]) => it);
        }""")
rep("""          if (nvLayer && def.zone !== 'bg') nvFlush();
          const ctx = nvLayer && def.zone === 'bg' ? nvLayer.getContext('2d') : mainCtx;""","""          if (NATURAL) {   // one layer per depth zone (floating plants are drawn straight on top)
            const z = def.zone === 'fl' ? null : (def.zone || 'mg');
            if (nvZone !== z) { nvFlush(); if (z) nvOpen(z); }
          }
          const ctx = nvLayer ? nvLayer.getContext('2d') : mainCtx;""")
# bubbles: natural highlights
rep("""                ctx.beginPath();
                ctx.arc(bxx, by, 0.7 + prog * 1.3, 0, Math.PI * 2);""","""                if (NATURAL) { nvBubble(ctx, bxx, by, 0.7 + prog * 1.3, 0.95 - prog * 0.3); continue; }
                ctx.beginPath();
                ctx.arc(bxx, by, 0.7 + prog * 1.3, 0, Math.PI * 2);""")
rep("""              ctx.beginPath();
              ctx.arc(bxx, by, 0.9 + prog * 1.8, 0, Math.PI * 2);""","""              if (NATURAL) { nvBubble(ctx, bxx, by, 0.9 + prog * 1.8, 1 - prog * 0.3); continue; }
              ctx.beginPath();
              ctx.arc(bxx, by, 0.9 + prog * 1.8, 0, Math.PI * 2);""")
rep("""              ctx.beginPath();
              ctx.arc(sx + Math.sin(t + b) * 2.5, by, 2, 0, Math.PI * 2);
              ctx.fill();""","""              if (NATURAL) { nvBubble(ctx, sx + Math.sin(t + b) * 2.5, by, 2.2, 1); continue; }
              ctx.beginPath();
              ctx.arc(sx + Math.sin(t + b) * 2.5, by, 2, 0, Math.PI * 2);
              ctx.fill();""")
rep("""            ctx.beginPath();
            ctx.arc(cx + Math.sin(t * 2 + i) * 2.5, by, 1.3, 0, Math.PI * 2);
            ctx.fill();""","""            if (NATURAL) { nvBubble(ctx, cx + Math.sin(t * 2 + i) * 2.5, by, 1.5, 1); continue; }
            ctx.beginPath();
            ctx.arc(cx + Math.sin(t * 2 + i) * 2.5, by, 1.3, 0, Math.PI * 2);
            ctx.fill();""")
open(p,'w').write(s); print('ok')
