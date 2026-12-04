p='/home/user/aquaplanner/index.html'
s=open(p).read()
def rep(a,b,n=1):
    global s
    c=s.count(a); assert c==n,(c,a[:80]); s=s.replace(a,b)

rep("""        state.particles = state.particles.filter(pt => pt.life > 0 && pt.ny < floorNy + 0.01);
""","""        state.particles = state.particles.filter(pt => pt.life > 0 && pt.ny < floorNy + 0.01);
        updatePoops(dt, floorNy);
""")

rep("""      function updateEntities(dt) {""","""      // ---- droppings: every animal poops now and then, by size and species; they sink, drift in the current, then settle into the mulm
      const POOP_COL = { herbivore: '#55622c', carnivore: '#3a2a1f', omnivore: '#4b3a26' };
      function poopKind(sp) {
        if (sp.cat === 'turtle' || sp.shape === 'turtle' || sp.shape === 'axolotl') return 'blob';
        if (sp.shape === 'shrimp') return 'dot';
        if (sp.shape === 'snail') return 'pellets';
        return 'string';
      }
      function updatePoops(dt, floorNy) {
        if (!state._poops) state._poops = [];
        const P = state._poops;
        if (!state.previewDays && state.entities.length && P.length < 40) {
          const tw = getTankDims().w || 60;
          state.entities.forEach(ent => {
            const sp = ent.sp;
            const f = fishSizeFrac(sp, fishAgeOf(ent.key, 0));
            const rate = (1 / 3600) * wasteMult(sp) * Math.sqrt(Math.max(0.3, f * sp.sizeCm / 5));   // ~once a minute for a 5 cm fish
            if (Math.random() >= rate * dt * (state.computed.isLightActuallyOn ? 1 : 0.5)) return;
            const lenN = Math.max(0.006, f * sp.sizeCm / tw);
            const face = ent.facing < 0 ? -1 : 1;
            const kind = poopKind(sp);
            P.push({ nx: ent.nx - face * lenN * 0.42, ny: ent.ny + lenN * 0.05, vy: kind === 'string' ? 0.0005 : 0.0008, kind,
              size: Math.max(1, Math.min(9, f * sp.sizeCm * 0.22)), col: POOP_COL[sp.diet] || POOP_COL.omnivore, life: 1, rot: (Math.random() - 0.5) * 0.6, seed: Math.random() * 6 });
          });
        }
        P.forEach(q => {
          if (q.ny < floorNy - 0.006) {
            const fw = flowAt(q.nx, q.ny);
            q.ny = Math.min(floorNy - 0.004, q.ny + (q.vy + fw.vy * 0.0016) * dt);
            q.nx += (Math.sin(performance.now() * 0.002 + q.seed) * 0.00012 + fw.vx * 0.0016) * dt;
            q.rot += Math.sin(performance.now() * 0.003 + q.seed) * 0.004 * dt;
            if (q.nx < 0.01 || q.nx > 0.99) { q.nx = Math.max(0.01, Math.min(0.99, q.nx)); }
          } else q.life -= 0.0022 * dt;   // settled: fades into the mulm layer
        });
        state._poops = P.filter(q => q.life > 0 && q.ny > 0);
      }
      function drawPoops(ctx, tank) {
        const P = state._poops; if (!P || !P.length) return;
        const sc = Math.max(0.8, tank.w / 600);
        P.forEach(q => {
          const x = tank.x + q.nx * tank.w, y = tank.y + q.ny * tank.h, r = q.size * sc;
          ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, q.life * 1.4)) * 0.85;
          ctx.translate(x, y); ctx.rotate(q.rot); ctx.fillStyle = q.col; ctx.strokeStyle = q.col;
          if (q.kind === 'string') {          // a short trailing string, thicker in the middle
            ctx.lineCap = 'round'; ctx.lineWidth = Math.max(1, r * 0.32);
            ctx.beginPath(); ctx.moveTo(-r * 0.2, -r * 0.9); ctx.quadraticCurveTo(r * 0.35, 0, -r * 0.05, r * 0.9); ctx.stroke();
          } else if (q.kind === 'blob') {
            ctx.beginPath(); ctx.ellipse(0, 0, r * 0.6, r * 0.38, 0, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.ellipse(r * 0.45, r * 0.15, r * 0.32, r * 0.22, 0.4, 0, Math.PI * 2); ctx.fill();
          } else if (q.kind === 'pellets') {
            for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse((i - 1) * r * 0.45, (i % 2) * r * 0.25, Math.max(0.7, r * 0.22), Math.max(0.5, r * 0.15), 0.5, 0, Math.PI * 2); ctx.fill(); }
          } else { ctx.beginPath(); ctx.arc(0, 0, Math.max(0.7, r * 0.3), 0, Math.PI * 2); ctx.fill(); }
          ctx.restore();
        });
      }
      // ---- mulm on the substrate: drawn from the detritus level, collecting toward the corners and behind the hardscape
      const DET_SEED = (() => { let x = 7654321; const r = () => ((x = (x * 16807) % 2147483647) / 2147483647); return Array.from({ length: 180 }, () => [r(), r(), r(), r()]); })();
      function drawDetritus(ctx, tank) {
        const D = state.detritus || 0;
        if (D < 2) return;
        const k = Math.min(1, D / 100);
        const bare = getSubstrate().id === 'bare';
        const top = bare ? tank.y + tank.h - 3 : tank.y + ((state._floorNy ?? 0.9) - 0.008) * tank.h;
        const band = bare ? 3 : Math.min(7, tank.h * 0.02);
        const sc = Math.max(0.8, tank.w / 600);
        ctx.save();
        if (D > 25) {   // a brown film over the substrate once it gets dirty
          ctx.fillStyle = `rgba(78, 58, 34, ${Math.min(0.4, (D - 25) / 140)})`;
          ctx.fillRect(tank.x, top - 1, tank.w, band + 1);
        }
        const n = Math.round(DET_SEED.length * Math.min(1, k * 1.6));
        for (let i = 0; i < n; i++) {
          const [rx, ry, rs, rc] = DET_SEED[i];
          const u = rc < 0.4 ? rx : (rx < 0.5 ? Math.pow(rx * 2, 1.9) * 0.5 : 1 - Math.pow((1 - rx) * 2, 1.9) * 0.5);   // most of it ends up along the walls
          const x = tank.x + 2 + u * (tank.w - 4);
          const y = top + ry * band;
          const r = (0.9 + rs * 1.8) * sc * (0.7 + k * 0.6);
          ctx.fillStyle = rc > 0.75 ? 'rgba(85, 98, 44, 0.75)' : `rgba(${58 + Math.round(rs * 24)}, ${42 + Math.round(rs * 16)}, 28, 0.8)`;
          ctx.beginPath(); ctx.ellipse(x, y, r * 1.3, r * 0.6, 0, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }

      function updateEntities(dt) {""")

rep("""        if (sub.id === 'bare') state._floorNy = 0.985;
""","""        if (sub.id === 'bare') state._floorNy = 0.985;
        drawDetritus(ctx, tank);
""")

rep("""        if (state.particles.length) {
          ctx.fillStyle = sub.grain || '#a8a29e';""","""        drawPoops(ctx, tank);

        if (state.particles.length) {
          ctx.fillStyle = sub.grain || '#a8a29e';""")
open(p,'w').write(s)
