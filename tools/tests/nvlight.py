p='/home/user/aquaplanner/index.html'; s=open(p).read()
def rep(old,new,cnt=1):
    global s
    assert s.count(old)==cnt, (s.count(old), old[:80])
    s=s.replace(old,new)
a=s.index("      function nvOverlay(ctx, tank, isLit, now, A = 0.3) {")
b=s.index("      // 🌊 surface agitation")
new=r'''      // where the light really comes from (natural view): one entry per lamp, with how wide its light is at the surface and at the floor.
      // lx/ly is the lamp itself, so shafts fan out from it; tank-mounted bars sit right on the rim and light almost straight down.
      function nvLights(tank) {
        const light = getLight(), out = [];
        if (light.id === 'off') return out;
        const sY = tank.y + tank.h * surfNy(), fY = tank.y + tank.h * 0.92, under = Math.max(1, fY - sY);
        if (light.style === 'track' || light.style === 'hanging') {
          const g = ceilingSpotGeom(tank, light), spread = tank.w / g.n * 0.55;
          g.xs.forEach(x => {
            const ly = g.lampY, slope = spread / Math.max(1, tank.y + tank.h * 0.55 - ly);
            const hwS = g.r * 0.7 + slope * Math.max(0, sY - ly);
            out.push({ x, lx: x, ly, hwS, hwF: hwS + slope * 0.75 * under, n: 2 });   // refraction narrows the cone under water
          });
        } else if (light.style === 'pendant') {
          const ly = tank.y - 6, hw0 = tank.w * 0.14, slope = 0.22;
          const hwS = hw0 + slope * Math.max(0, sY - ly);
          out.push({ x: tank.x + tank.w * 0.5, lx: tank.x + tank.w * 0.5, ly: ly - tank.w * 0.4, hwS, hwF: hwS + slope * 0.75 * under, n: 4 });
        } else {
          const legL = tank.x + 1, legR = tank.x + tank.w - 1, barX = legL + 2, barW = Math.max(tank.w * 0.2, legR - legL - 4);
          const hwS = (barW - 8) / 2;
          out.push({ x: barX + barW / 2, lx: barX + barW / 2, ly: tank.y - 8 - tank.w * 3, hwS, hwF: hwS + tank.w * 0.015, n: Math.max(3, Math.round(barW / (tank.w * 0.17))) });
        }
        return out;
      }
      // how much of a lamp's light reaches x (0…1); atFloor uses the wider cone at the bottom
      function nvCover(lights, x, atFloor) {
        let c = 0;
        for (const L of lights) {
          const hw = atFloor ? L.hwF : L.hwS, d = Math.abs(x - L.x) - hw;
          c = Math.max(c, d <= 0 ? 1 : Math.exp(-(d * d) / Math.pow(Math.max(8, hw * 0.35), 2)));
        }
        return c;
      }
      function nvOverlay(ctx, tank, isLit, now, A = 0.3, lights = []) {   // drawn over everything in the water: light shafts, depth, vignette, mood
        const sY = tank.y + tank.h * surfNy(), fY = tank.y + tank.h * 0.92;
        const mood = nvMood(isLit), b = isLit ? 0.35 + (state.lightBrightness / 100) * 0.65 : 0;
        ctx.save();
        if (isLit && mood.rays > 0 && lights.length && fY > sY + 4) {
          ctx.globalCompositeOperation = 'screen';
          let r = 0;
          lights.forEach(L => {
            for (let k = 0; k < L.n; k++, r++) {
              // shafts start at the water line under the lamp and fan out away from it
              const u = L.n === 1 ? 0 : (k / (L.n - 1)) * 2 - 1;
              const drift = Math.sin(now * 0.00013 + r * 1.9) * L.hwS * 0.12 + Math.sin(now * 0.0011 + r * 3.1) * tank.w * 0.006 * A;
              const x = L.x + u * L.hwS * 0.72 + drift;
              const fan = (x - L.lx) / Math.max(1, sY - L.ly) * 0.75 * (fY - sY);
              const wTop = Math.max(3, L.hwS / L.n * (0.32 + (r % 3) * 0.1)), wBot = wTop * (L.hwF / Math.max(1, L.hwS)) * 1.6;
              const a = (0.10 + 0.05 * Math.sin(now * 0.0006 + r * 2.3) + 0.025 * A * Math.sin(now * 0.004 + r * 5.7)) * b * mood.rays;
              const gr = ctx.createLinearGradient(0, sY, 0, fY);
              gr.addColorStop(0, `rgba(210, 245, 255, ${a.toFixed(3)})`); gr.addColorStop(0.6, `rgba(170, 225, 245, ${(a * 0.45).toFixed(3)})`); gr.addColorStop(1, 'rgba(170, 225, 245, 0)');
              ctx.fillStyle = gr;
              ctx.beginPath(); ctx.moveTo(x - wTop, sY); ctx.lineTo(x + wTop, sY);
              ctx.lineTo(x + fan + wBot, fY); ctx.lineTo(x + fan - wBot, fY); ctx.closePath(); ctx.fill();
            }
          });
          ctx.globalCompositeOperation = 'source-over';
          // bright band just under the surface — only below the lamps
          const bh = tank.h * 0.16;
          lights.forEach(L => {
            ctx.save();
            ctx.translate(L.x, sY); ctx.scale(1, bh / Math.max(1, L.hwS * 1.25));
            const R = L.hwS * 1.25, sg = ctx.createRadialGradient(0, 0, 0, 0, 0, R);
            sg.addColorStop(0, `rgba(190, 240, 255, ${(0.13 * b).toFixed(3)})`); sg.addColorStop(0.7, `rgba(190, 240, 255, ${(0.08 * b).toFixed(3)})`); sg.addColorStop(1, 'rgba(190, 240, 255, 0)');
            ctx.fillStyle = sg; ctx.fillRect(-R, 0, R * 2, R);
            ctx.restore();
          });
        }
        ctx.fillStyle = mood.tint; ctx.fillRect(tank.x, tank.y, tank.w, tank.h);
        const cx = tank.x + tank.w / 2, cy = tank.y + tank.h * 0.45, R = Math.hypot(tank.w, tank.h) * 0.62;
        const vg = ctx.createRadialGradient(cx, cy, R * 0.45, cx, cy, R);
        vg.addColorStop(0, 'rgba(0, 10, 24, 0)'); vg.addColorStop(1, `rgba(0, 10, 24, ${isLit ? 0.34 : 0.45})`);
        ctx.fillStyle = vg; ctx.fillRect(tank.x, tank.y, tank.w, tank.h);
        ctx.restore();
      }
      // moving light on the floor: two nets sliding past each other, drawn on their own layer and kept to where the lamps reach
      function nvCaustics(ctx, tank, y0, y1, alpha, now, A = 0.3, lights = null) {
        if (alpha <= 0.002 || y1 <= y0) return;
        const m = ctx.getTransform(), dpr = Math.min(3, Math.max(1, Math.hypot(m.a, m.b)));
        const L = NV.cl || (NV.cl = document.createElement('canvas'));
        const W = Math.max(1, Math.ceil(tank.w * dpr)), H = Math.max(1, Math.ceil((y1 - y0) * dpr));
        if (L.width !== W) L.width = W;
        if (L.height !== H) L.height = H;
        const c = L.getContext('2d');
        const pat = c.createPattern(nvCausticTile(), 'repeat');
        if (!pat || !pat.setTransform) return;
        c.setTransform(dpr, 0, 0, dpr, -tank.x * dpr, -y0 * dpr);
        c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
        c.clearRect(tank.x, y0, tank.w, y1 - y0);
        c.globalCompositeOperation = 'lighter';
        const sc = Math.max(0.45, tank.w / 900);
        [[1, 0.018, 0.011], [1.37, -0.013, 0.016]].forEach(([k, vx, vy], i) => {
          const wob = Math.sin(now * 0.0017 + i * 2) * 0.05 * A;   // a choppier surface bends the light net more
          pat.setTransform(new DOMMatrix().translateSelf(tank.x + now * vx, y0 + now * vy).skewXSelf(wob * 40).scaleSelf(sc * k * (1 + wob), sc * k * 0.55 * (1 - wob)));
          c.globalAlpha = alpha * (i ? 0.7 : 1);
          c.fillStyle = pat; c.fillRect(tank.x, y0, tank.w, y1 - y0);
        });
        if (lights) {   // fade out where no lamp shines (a little scattered light stays)
          c.globalCompositeOperation = 'destination-in'; c.globalAlpha = 1;
          const g = c.createLinearGradient(tank.x, 0, tank.x + tank.w, 0);
          for (let i = 0; i <= 32; i++) g.addColorStop(i / 32, `rgba(0, 0, 0, ${Math.max(0.06, nvCover(lights, tank.x + tank.w * i / 32, true)).toFixed(3)})`);
          c.fillStyle = g; c.fillRect(tank.x, y0, tank.w, y1 - y0);
        }
        c.globalCompositeOperation = 'source-over';
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.drawImage(L, tank.x, y0, tank.w, y1 - y0);
        ctx.restore();
      }

'''
s=s[:a]+new+s[b:]
# surface: glints only where lamps shine
rep("function nvSurface(ctx, tank, waveY, isLit, now, A, src) {", "function nvSurface(ctx, tank, waveY, isLit, now, A, src, lights = null) {")
rep("""            const w = 2 + fl * (2.5 + A * 2);
            ctx.globalAlpha = Math.min(1, (fl - 0.3) * 1.6);""",
"""            const w = 2 + fl * (2.5 + A * 2), cv = lights ? nvCover(lights, xs[i], false) : 1;
            if (cv < 0.08) continue;
            ctx.globalAlpha = Math.min(1, (fl - 0.3) * 1.6) * cv;""")
rep("const sf = nvSurface(ctx, tank, waveY, isLit, nvNow, nvAg, nvSurfSources(tank));",
    "const sf = nvSurface(ctx, tank, waveY, isLit, nvNow, nvAg, nvSurfSources(tank), nvL);")
rep("        let nvAg = 0.3, nvT = nvNow;\n", "        let nvAg = 0.3, nvT = nvNow, nvL = [];\n")
rep("          nvAg = nvAgitation();\n", "          nvAg = nvAgitation(); nvL = isLit ? nvLights(tank) : [];\n")
rep("0.12 + (state.lightBrightness / 100) * 0.16, nvT, nvAg);", "0.12 + (state.lightBrightness / 100) * 0.16, nvT, nvAg, nvL);")
rep("if (NATURAL) nvOverlay(ctx, tank, isLit, nvT, nvAg);", "if (NATURAL) nvOverlay(ctx, tank, isLit, nvT, nvAg, nvL);")
# shared ceiling spot geometry
rep("""      function drawCeilingLights(ctx, tank, light, isLit) {
        const n = light.spots || 3;
        const head = tank.y;                                   // free space above the tank
        const railY = Math.max(6, head * 0.16);
        // spots spread over the water part; a basking topper has its own lamp, so they leave that end free
        let a0 = tank.x, a1 = tank.x + tank.w;
        state.hardscapeItems.filter(it => it.id === 'tt_topper').forEach(it => {
          const tw = (getItemCm(it.id, it.size).w / getTankDims().w) * tank.w * 0.72;
          if (it.nx < 0.5) a0 = Math.max(a0, tank.x + tw); else a1 = Math.min(a1, tank.x + tank.w - tw);
        });
        const xs = Array.from({ length: n }, (_, i) => a0 + (a1 - a0) * ((i + 0.5) / n));
        const r = Math.max(6, Math.min(16, tank.w * 0.028));
""","""      // ceiling spots: rail height, lamp x positions and size (shared by the fixture drawing and the natural view's light)
      function ceilingSpotGeom(tank, light) {
        const n = light.spots || 3;
        const head = tank.y;                                   // free space above the tank
        const railY = Math.max(6, head * 0.16);
        // spots spread over the water part; a basking topper has its own lamp, so they leave that end free
        let a0 = tank.x, a1 = tank.x + tank.w;
        state.hardscapeItems.filter(it => it.id === 'tt_topper').forEach(it => {
          const tw = (getItemCm(it.id, it.size).w / getTankDims().w) * tank.w * 0.72;
          if (it.nx < 0.5) a0 = Math.max(a0, tank.x + tw); else a1 = Math.min(a1, tank.x + tank.w - tw);
        });
        const xs = Array.from({ length: n }, (_, i) => a0 + (a1 - a0) * ((i + 0.5) / n));
        const r = Math.max(6, Math.min(16, tank.w * 0.028));
        return { n, head, railY, xs, r, lampY: light.style === 'track' ? railY + r * 2.6 : head * 0.62 };
      }
      function drawCeilingLights(ctx, tank, light, isLit) {
        const { n, head, railY, xs, r } = ceilingSpotGeom(tank, light);
""")
open(p,'w').write(s)
print('ok')
