# r186: free swimmers wander in curves, change pace (dawdle / cruise / dart) and turn away before the glass instead of bouncing off it
R = '/home/user/aquaplanner/'
s = open(R + 'index.html', encoding='utf-8').read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:80], s.count(a))
    s = s.replace(a, b)
rep("""            if (Math.random() < 0.04 * dt) ent.turnRate = (Math.random() - 0.5) * 0.065;
            ent.angle += ent.turnRate * dt;
""", """            // wandering: the heading drifts in slow curves of its own, with a real change of mind now and then; it levels out by itself
            const gt = swimGait(sp);
            if (ent.wP == null) { ent.wP = Math.random() * 50; ent.gv = 1; ent.gG = 1; ent.gT = 60 + Math.random() * 200; }
            ent.wP += 0.016 * dt;
            if (Math.random() < 0.012 * dt) ent.turnRate = (Math.random() - 0.5) * 0.07 * gt.turn;
            ent.turnRate *= Math.pow(0.985, dt);
            ent.angle += (ent.turnRate + (Math.sin(ent.wP * 1.3) * 0.02 + Math.sin(ent.wP * 0.47 + 1.7) * 0.014) * gt.turn) * dt;
            ent.angle -= Math.sin(2 * ent.angle) * 0.012 * dt;
            // pace: mostly cruising, sometimes hanging about, sometimes a short dart
            ent.gT -= dt;
            if (ent.gT <= 0) { const r = Math.random();
              if (r < gt.idle) { ent.gG = 0.22 + Math.random() * 0.2; ent.gT = 70 + Math.random() * 170; }
              else if (r < gt.idle + gt.dart) { ent.gG = 1.7 + Math.random() * 0.5; ent.gT = 18 + Math.random() * 30; }
              else { ent.gG = 0.8 + Math.random() * 0.45; ent.gT = 120 + Math.random() * 260; } }
            ent.gv += (ent.gG - ent.gv) * Math.min(1, (ent.gG > ent.gv ? 0.12 : 0.035) * dt);
            // the glass, the surface and the ground: curve away before reaching them
            { const k = 0.1 * dt, c = Math.cos(ent.angle), sn = Math.sin(ent.angle), top = surfNy() + 0.08, bot = floorNy - terrainNy(ent.nx) - 0.06;
              if (ent.nx < 0.2 && c < 0) ent.angle += (sn >= 0 ? -1 : 1) * k * Math.min(1, (0.2 - ent.nx) / 0.11);
              else if (ent.nx > 0.8 && c > 0) ent.angle += (sn >= 0 ? 1 : -1) * k * Math.min(1, (ent.nx - 0.8) / 0.11);
              if (ent.ny < top + 0.07 && sn < 0) ent.angle += (c >= 0 ? 1 : -1) * k * Math.min(1, (top + 0.07 - ent.ny) / 0.06);
              else if (ent.ny > bot - 0.07 && sn > 0) ent.angle += (c >= 0 ? -1 : 1) * k * Math.min(1, (ent.ny - bot + 0.07) / 0.06); }
""")
rep("const spd = ent.speed * (targetPellet ? 1 : nightSlow) * (sk ?", "const spd = ent.speed * (targetPellet ? 1.15 : nightSlow * (ent.gv ?? 1)) * (sk ?")
rep("      function swimStyle(sp) {", """      // how a species wanders: how sharply it turns, how often it hangs about, how often it darts
      function swimGait(sp) {
        const sh = sp.shape;
        if (sh === 'betta' || sh === 'gourami' || sh === 'angel' || sh === 'discus' || sh === 'goldfish' || sh === 'puffer' || sh === 'axolotl') return { turn: 0.8, idle: 0.4, dart: 0.03 };
        if (sp.flowPref === 'high') return { turn: 1.1, idle: 0.1, dart: 0.22 };
        if (sp.schooling) return { turn: 1, idle: 0.12, dart: 0.14 };
        return { turn: 1, idle: 0.24, dart: 0.1 };
      }
      function swimStyle(sp) {""")
open(R + 'index.html', 'w', encoding='utf-8').write(s); print('ok')
