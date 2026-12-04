p='/home/user/aquaplanner/index.html'
s=open(p).read()
def rep(a,b,n=1):
    global s
    c=s.count(a); assert c==n,(c,a[:90]); s=s.replace(a,b)
start=s.index("      function updatePoops(dt, floorNy) {")
end=s.index("      // ---- mulm on the substrate")
s=s[:start]+r"""      // eating fills the gut; 30 s – 2 min later the fish passes it (more when it ate more)
      function eatFood(ent) {
        ent.gut = Math.min(4, (ent.gut || 0) + 1);
        if (!(ent.digest > 0)) ent.digest = 1800 + Math.random() * 5400;   // frames at 60 fps
      }
      function spawnPoop(ent, big) {
        const sp = ent.sp, dims = getTankDims();
        const f = Math.max(0.2, fishSizeFrac(sp, fishAgeOf(ent.key, 0)));
        const kind = poopKind(sp);
        const per = { string: 0.17, blob: 0.15, pellets: 0.1, dot: 0.06 }[kind];
        const cm = f * sp.sizeCm * per * (big ? 1.15 : 0.75) * (0.85 + Math.random() * 0.3);
        const sick = state.fishSick?.[ent.key];
        const q = { nx: ent.nx, ny: ent.ny, vy: kind === 'string' ? 0.00045 : 0.0008, kind, cm, life: 1, rot: 0, seed: Math.random() * 6,
          col: sick ? '#d6d3d1' : (POOP_COL[sp.diet] || POOP_COL.omnivore), tw: dims.w || 60, th: dims.h || 40 };
        if (kind === 'string' && !isInvert(sp)) { q.ent = ent; q.hold = 120 + Math.random() * 200; q.grow = 0; }   // trails from the vent for a few seconds
        placeAtVent(q, ent);
        state._poops.push(q);
        return q;
      }
      function placeAtVent(q, ent) {
        const f = Math.max(0.2, fishSizeFrac(ent.sp, fishAgeOf(ent.key, 0)));
        const lenN = f * ent.sp.sizeCm / q.tw;
        const face = ent.facing < 0 ? -1 : 1;
        q.face = face;
        q.nx = ent.nx + (ent.jx || 0) - face * lenN * 0.3;   // the vent sits just ahead of the anal fin
        q.ny = ent.ny + lenN * (q.tw / q.th) * 0.1;
      }
      function updatePoops(dt, floorNy) {
        if (!state._poops) state._poops = [];
        const P = state._poops;
        if (!state.previewDays && state.entities.length) {
          const lit = state.computed.isLightActuallyOn;
          state.entities.forEach(ent => {
            const sp = ent.sp;
            if (ent.ny < surfNy() + 0.02 || ent.alpha === 0) return;   // basking on the dock or hidden in a cave
            if (ent.gut > 0) {
              ent.digest -= dt * (lit ? 1 : 0.6);
              if (ent.digest <= 0 && P.length < 60) { spawnPoop(ent, true); ent.gut--; ent.digest = ent.gut ? 900 + Math.random() * 1800 : 0; }
              return;
            }
            // between meals now and then too, by size and how messy the species is
            const f = fishSizeFrac(sp, fishAgeOf(ent.key, 0));
            const rate = (1 / 10800) * wasteMult(sp) * Math.sqrt(Math.max(0.3, f * sp.sizeCm / 5));
            if (P.length < 40 && Math.random() < rate * dt * (lit ? 1 : 0.5)) spawnPoop(ent, false);
          });
        }
        P.forEach(q => {
          if (q.ent) {                       // still hanging from the fish
            if (!state.entities.includes(q.ent) || q.ent.ny < surfNy() + 0.02) q.ent = null;
            else {
              q.hold -= dt; q.grow = Math.min(1, q.grow + dt / 90);
              placeAtVent(q, q.ent);
              q.rot = q.face * (0.55 + Math.sin(q.ent.phase * 0.7 + q.seed) * 0.25);   // trails back and sways with the swimming
              if (q.hold <= 0) { q.ent = null; q.grow = 1; }
              return;
            }
          }
          if (q.ny < floorNy - 0.006) {
            const fw = flowAt(q.nx, q.ny);
            q.ny = Math.min(floorNy - 0.004, q.ny + (q.vy + fw.vy * 0.0016) * dt);
            q.nx += (Math.sin(performance.now() * 0.002 + q.seed) * 0.00012 + fw.vx * 0.0016) * dt;
            q.rot += (Math.sin(performance.now() * 0.003 + q.seed) * 0.004 - q.rot * 0.01) * dt;
            if (q.nx < 0.01 || q.nx > 0.99) { q.nx = Math.max(0.01, Math.min(0.99, q.nx)); }
          } else {                           // on the bottom: lies there a while, then works into the mulm
            q.ny = Math.min(q.ny, floorNy - 0.004); q.settled = true;
            q.rot += (Math.PI / 2 * (q.seed > 3 ? 1 : -1) - q.rot) * 0.05 * dt;   // strings lie down flat
            q.life -= 0.0011 * dt;
          }
        });
        state._poops = P.filter(q => q.life > 0 && q.ny > 0);
      }
      // shrimp & snails pick over fresh droppings on the bottom
      function nearestPoop(ent, range) {
        let best = null, bd = range;
        (state._poops || []).forEach(q => {
          if (!q.settled || (q.by && q.by !== ent.key)) return;
          const d = Math.hypot(q.nx - ent.nx, q.ny - ent.ny);
          if (d < bd) { bd = d; best = q; }
        });
        return best;
      }
      function drawPoops(ctx, tank) {
        const P = state._poops; if (!P || !P.length) return;
        P.forEach(q => {
          const r = Math.max(1.1, q.cm / q.tw * tank.w) * (q.ent ? 0.35 + 0.65 * q.grow : 1);   // real size against the tank
          const x = tank.x + q.nx * tank.w, y = tank.y + q.ny * tank.h;
          ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, q.life * 1.6)) * 0.88;
          ctx.translate(x, y); ctx.rotate(q.rot); ctx.fillStyle = q.col; ctx.strokeStyle = q.col;
          if (q.kind === 'string') {          // a thin string; anchored at the top while it still hangs from the fish
            const top = q.ent ? 0 : -r * 0.5;
            ctx.lineCap = 'round'; ctx.lineWidth = Math.max(0.9, r * 0.16);
            ctx.beginPath(); ctx.moveTo(0, top); ctx.bezierCurveTo(r * 0.18, top + r * 0.35, -r * 0.18, top + r * 0.65, r * 0.05, top + r); ctx.stroke();
          } else if (q.kind === 'blob') {
            ctx.beginPath(); ctx.ellipse(0, 0, r * 0.5, r * 0.3, 0, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.ellipse(r * 0.38, r * 0.12, r * 0.26, r * 0.18, 0.4, 0, Math.PI * 2); ctx.fill();
          } else if (q.kind === 'pellets') {
            for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse((i - 1) * r * 0.4, (i % 2) * r * 0.2, Math.max(0.7, r * 0.2), Math.max(0.5, r * 0.13), 0.5, 0, Math.PI * 2); ctx.fill(); }
          } else { ctx.beginPath(); ctx.arc(0, 0, Math.max(0.7, r * 0.3), 0, Math.PI * 2); ctx.fill(); }
          ctx.restore();
        });
      }
"""+s[end:]

# eating hooks
rep("""            const idx = state.pellets.indexOf(pellet);
            if (idx >= 0) state.pellets.splice(idx, 1);
            ent.mode = 'pause';
            ent.timer = 0.5;
          }
        } else switch (h) {""","""            const idx = state.pellets.indexOf(pellet);
            if (idx >= 0) { state.pellets.splice(idx, 1); eatFood(ent); }
            ent.mode = 'pause';
            ent.timer = 0.5;
          }
        } else if ((h === 'shrimp' || h === 'snail') && ent.mode !== 'gulp' && (ent.poop || (ent.poopLook = (ent.poopLook ?? 0) - dt) < 0 && (ent.poop = nearestPoop(ent, h === 'snail' ? 0.12 : 0.25)))) {
          // picking over a fresh dropping
          const q = ent.poop;
          if (!state._poops.includes(q) || q.life <= 0) { ent.poop = null; ent.poopLook = 120; }
          else {
            q.by = ent.key;
            ent.mode = 'feed'; ent.surface = 'floor'; ent.tx = q.nx; ent.ty = floor;
            fadeIn();
            stepToward(ent, (h === 'snail' ? 0.0005 : 0.0018) * Math.max(0.6, act), dt);
            if (Math.hypot(q.nx - ent.nx, q.ny - ent.ny) < 0.03) {
              q.life -= (h === 'snail' ? 0.004 : 0.008) * dt;                 // nibbled away bit by bit
              if (q.life <= 0) { ent.poop = null; ent.poopLook = 300 + Math.random() * 600; state.detritus = Math.max(0, (state.detritus || 0) - 0.03); ent.mode = 'pause'; ent.timer = 0.5; }
            }
          }
          if (!ent.poop && ent.poopLook < 0) ent.poopLook = 240 + Math.random() * 480;
        } else switch (h) {""")
rep("""              const idx = state.pellets.indexOf(targetPellet);
              if (idx >= 0) state.pellets.splice(idx, 1);""","""              const idx = state.pellets.indexOf(targetPellet);
              if (idx >= 0) { state.pellets.splice(idx, 1); eatFood(ent); }""")
open(p,'w').write(s)
print('ok')
