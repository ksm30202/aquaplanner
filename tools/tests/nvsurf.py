p='/home/user/aquaplanner/index.html'
s=open(p).read()
anchor="      function drawAquarium2DScene() {\n"
helpers=r'''      // 🌊 surface agitation (natural view only — reads the setup, never changes it)
      // sources: where equipment stirs the surface (x in px, s ≈ 0…1.5, kind)
      function nvSurfSources(tank) {
        const out = [], fl = Math.max(0.25, state.computed.clogF ?? 1), wY = tank.y + tank.h * surfNy();
        state.selectedFilterIds.forEach(fid => {
          const f = FILTERS.find(x => x.id === fid);
          if (!f) return;
          if (f.type === 'canister') {
            const { outX } = canisterPipeX(tank, state.filterPositions[fid + '_pos'] || state.filterPositions.canister_pos || 'left');
            const dir = outX < tank.x + tank.w / 2 ? 1 : -1, ny = tank.y + tank.h * 0.14;
            out.push({ x: outX + dir * (ny < wY - 4 ? 30 : 22), s: (ny < wY - 4 ? 1.1 : 0.7) * fl, kind: ny < wY - 4 ? 'splash' : 'push', dir });
          } else if (f.type === 'hob') out.push({ x: hobXOf(tank) - 6, s: 0.9 * fl, kind: 'splash', dir: 0 });
          else if (f.type === 'sponge') out.push({ x: spongeXOf(tank), s: 0.45, kind: 'bubble', dir: 0 });
          else if (f.type === 'internal') {
            const ix = internalXOf(tank), dir = (state.filterPositions.internal_pos || 'right_to_left').startsWith('left') ? 1 : -1;
            out.push({ x: (dir > 0 ? ix + 40 : ix - 26), s: 0.4 * fl, kind: 'push', dir });
          } else if (f.type === 'overhead') out.push({ x: (state.filterPositions.overhead_outflow === 'left' ? tank.x + tank.w * 0.2 : tank.x + tank.w * 0.6) + 18, s: 0.8 * fl, kind: 'splash', dir: 0 });
          else if (f.type === 'sump') {
            const inR = state.filterPositions.sump_intake === 'right', outR = state.filterPositions.sump_outflow !== 'left';
            const bw = Math.max(14, Math.min(26, tank.w * 0.05));
            out.push({ x: inR ? tank.x + tank.w - bw - 14 : tank.x + bw + 14, s: 0.35, kind: 'skim', dir: inR ? 1 : -1 });
            out.push({ x: outR ? tank.x + tank.w - bw - 40 : tank.x + bw + 40, s: 0.6 * fl, kind: 'push', dir: outR ? -1 : 1 });
          }
        });
        const ap = getAirPump();
        if (ap.id !== 'none') {
          const st = Math.max(0.3, Math.min(2, ap.ratedL / Math.max(5, state.computed.netL)));
          airStoneXs(tank, ap).forEach(x => out.push({ x, s: Math.min(1.3, 0.35 + st * 0.4), kind: 'bubble', dir: 0 }));
        }
        if (state.co2Mode !== 'none') out.push({ x: tank.x + tank.w - 16, s: 0.08, kind: 'bubble', dir: 0 });
        return out;
      }
      // overall agitation 0…~1.5: turnover, circulation pump and air
      function nvAgitation() {
        const to = state.computed.turnover || 0;
        const wv = getWavePump().id !== 'none' ? waveStrength() : 0;
        const air = getAirPump().id !== 'none' ? 0.12 : 0;
        return Math.max(0.05, Math.min(1.5, Math.min(0.75, to / 16) + wv * 0.55 + air));
      }
      // the surface line itself: layered swell + local chop over each source, under-surface reflection, glints and foam
      function nvSurface(ctx, tank, waveY, isLit, now, A, src) {
        const t = now * 0.001, step = 4, xs = [], ys = [];
        const wv = state._wave;
        const amp = 1.1 + A * 2.6, sp = 1 + A * 0.9;
        for (let x = tank.x; x <= tank.x + tank.w + 0.1; x += step) {
          let y = Math.sin(x * 0.031 + t * 1.9 * sp) * amp * 0.55 + Math.sin(x * 0.083 - t * 2.7 * sp) * amp * 0.3 + Math.sin(x * 0.17 + t * 4.3 * sp) * amp * 0.15 * A;
          for (const q of src) {
            const d = (x - q.x) / (tank.w * (q.kind === 'push' ? 0.12 : 0.06));
            if (d * d > 9) continue;
            const g = Math.exp(-d * d), k = q.kind === 'splash' ? 1 : q.kind === 'bubble' ? 0.8 : 0.55;
            y += g * q.s * k * (Math.sin(x * 0.35 + t * 11) * 2.2 + Math.sin(x * 0.61 - t * 15 + q.x) * 1.4) - g * q.s * (q.kind === 'bubble' ? 2.2 : 0.8);
          }
          if (wv && wv.S) {     // a circulation pump aimed at the surface heaves it
            const f = flowAt((x - tank.x) / tank.w, surfNy() + 0.03);
            if (f.s > 0.01) y += f.s * (Math.sin(x * 0.12 - t * 7) * 3.2 + Math.sin(x * 0.27 + t * 9) * 1.6);
          }
          xs.push(x); ys.push(waveY + y);
        }
        const n = xs.length, b = isLit ? 0.35 + (state.lightBrightness / 100) * 0.65 : 0.18;
        ctx.save();
        // under-surface reflection: a bright skin that follows the waves and fades a little way down
        const dep = 9 + A * 6;
        const rg = ctx.createLinearGradient(0, waveY - 4, 0, waveY + dep);
        rg.addColorStop(0, `rgba(210, 244, 255, ${(0.30 * b).toFixed(3)})`); rg.addColorStop(1, 'rgba(210, 244, 255, 0)');
        ctx.fillStyle = rg;
        ctx.beginPath(); ctx.moveTo(xs[0], ys[0]);
        for (let i = 1; i < n; i++) ctx.lineTo(xs[i], ys[i]);
        for (let i = n - 1; i >= 0; i--) ctx.lineTo(xs[i], ys[i] + dep + Math.sin(xs[i] * 0.05 + t * 2) * 2);
        ctx.closePath(); ctx.fill();
        // ripple bands mirrored just under the skin (moving light stripes)
        ctx.strokeStyle = `rgba(225, 248, 255, ${(0.10 + 0.08 * A) * b})`; ctx.lineWidth = 1;
        for (let r = 1; r <= 2; r++) {
          ctx.beginPath();
          for (let i = 0; i < n; i++) { const yy = ys[i] + r * (3.5 + A * 1.5) + Math.sin(xs[i] * (0.06 + r * 0.03) - t * (2 + r) * sp) * (1 + A); i ? ctx.lineTo(xs[i], yy) : ctx.moveTo(xs[i], yy); }
          ctx.stroke();
        }
        // the water line: a soft dark edge with a bright lip on top
        ctx.lineJoin = 'round';
        ctx.strokeStyle = 'rgba(8, 60, 100, 0.35)'; ctx.lineWidth = 2.6;
        ctx.beginPath(); for (let i = 0; i < n; i++) i ? ctx.lineTo(xs[i], ys[i] + 1) : ctx.moveTo(xs[i], ys[i] + 1); ctx.stroke();
        ctx.strokeStyle = `rgba(200, 240, 255, ${0.55 + 0.3 * b})`; ctx.lineWidth = 1.3;
        ctx.beginPath(); for (let i = 0; i < n; i++) i ? ctx.lineTo(xs[i], ys[i]) : ctx.moveTo(xs[i], ys[i]); ctx.stroke();
        // glints on the crests: more and livelier with more agitation
        if (b > 0.2) {
          ctx.fillStyle = `rgba(255, 255, 255, ${(0.35 + 0.4 * b).toFixed(3)})`;
          for (let i = 2; i < n - 2; i++) {
            if (!(ys[i] <= ys[i - 1] && ys[i] <= ys[i + 1])) continue;
            const fl = Math.sin(t * (3 + A * 4) + i * 2.17);
            if (fl < 0.55 - A * 0.25) continue;
            const w = 2 + fl * (2.5 + A * 2);
            ctx.globalAlpha = Math.min(1, (fl - 0.3) * 1.6);
            ctx.fillRect(xs[i] - w / 2, ys[i] - 0.6, w, 1.2);
          }
          ctx.globalAlpha = 1;
        }
        // foam and micro bubbles where the surface is broken
        for (const q of src) {
          if (q.s < 0.2 || q.kind === 'skim') continue;
          const N = Math.round(3 + q.s * (q.kind === 'push' ? 4 : 8)), spread = tank.w * (q.kind === 'push' ? 0.08 : 0.04);
          for (let k = 0; k < N; k++) {
            const ph = (t * (0.35 + q.s * 0.3) + k / N) % 1;
            const ox = (Math.sin(k * 12.99 + q.x) * 0.5 + (q.dir ? q.dir * ph * 0.8 : 0)) * spread;
            const i = Math.max(0, Math.min(n - 1, Math.round((q.x + ox - tank.x) / step)));
            const r = (0.7 + (1 - ph) * 1.3) * (0.7 + q.s * 0.4);
            ctx.fillStyle = `rgba(240, 250, 255, ${((1 - ph) * (0.35 + 0.3 * b)).toFixed(3)})`;
            ctx.beginPath(); ctx.ellipse(q.x + ox, ys[i] + 1 + Math.sin(k + t * 3) * 0.8, r * 1.5, r * 0.7, 0, 0, Math.PI * 2); ctx.fill();
          }
        }
        ctx.restore();
        return { xs, ys };
      }

'''
assert s.count(anchor)==1
s=s.replace(anchor,helpers+anchor)
old='''        ctx.strokeStyle = 'rgba(125, 211, 252, 0.65)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let x = tank.x; x <= tank.x + tank.w; x += 10) {
          const wy = waveY + Math.sin(x * 0.045 + performance.now() * 0.0032) * 2;
          if (x === tank.x) ctx.moveTo(x, wy);
          else ctx.lineTo(x, wy);
        }
        ctx.stroke();
'''
new='''        if (NATURAL) {
          nvAg = nvAgitation();
          const sf = nvSurface(ctx, tank, waveY, isLit, nvNow, nvAg, nvSurfSources(tank));
          if (window.__dbgSurf) window.__dbgSurf.push({ A: nvAg, ys: sf.ys.slice() });
        } else {
        ctx.strokeStyle = 'rgba(125, 211, 252, 0.65)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let x = tank.x; x <= tank.x + tank.w; x += 10) {
          const wy = waveY + Math.sin(x * 0.045 + performance.now() * 0.0032) * 2;
          if (x === tank.x) ctx.moveTo(x, wy);
          else ctx.lineTo(x, wy);
        }
        ctx.stroke();
        }
'''
assert s.count(old)==1
s=s.replace(old,new)
old='        const nvNow = performance.now();\n'
assert s.count(old)==1
s=s.replace(old,old+'        let nvAg = 0.3;\n')
open(p,'w').write(s)
