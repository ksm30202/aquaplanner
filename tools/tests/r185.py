R = '/home/user/aquaplanner/'
s = open(R + 'index.html', encoding='utf-8').read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:80], s.count(a))
    s = s.replace(a, b)
rep("return { x: left ? 0.012 : 0.988, y: 0.2 + Math.random() * Math.max(0.05, env.floor - 0.3), surface: left ? 'wallL' : 'wallR' };",
    "{ const top = surfNy() + 0.1; return { x: left ? 0.012 : 0.988, y: Math.min(env.floor - 0.04, top + Math.random() * Math.max(0.05, env.floor - 0.1 - top)), surface: left ? 'wallL' : 'wallR' }; }   // on the glass, always under the water line")
rep("return { x: hd.cx + (Math.random() - 0.5) * hd.half, y: hd.top, surface: 'rock' };",
    "return { x: hd.cx + (Math.random() - 0.5) * hd.half, y: Math.max(hd.top, surfNy() + 0.06), surface: 'rock' };   // a rock or branch that rises out of the water: no higher than the water line")
rep("""            updateBenthic(ent, env, dt);
""", """            updateBenthic(ent, env, dt);
            if (sp.cat !== 'turtle' && sp.shape !== 'turtle') {   // only turtles leave the water (to bask): everything else stays under the water line
              const wTop = surfNy() + 0.015;
              if (ent.ny < wTop) ent.ny = wTop;
              if (ent.ty < wTop) ent.ty = wTop;
            }
""")
open(R + 'index.html', 'w', encoding='utf-8').write(s); print('ok')
