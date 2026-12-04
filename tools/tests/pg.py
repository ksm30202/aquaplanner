p='/home/user/aquaplanner/index.html'
s=open(p).read()
def rep(a,b,n=1):
    global s
    c=s.count(a); assert c==n,(c,a[:100]); s=s.replace(a,b)

# 1. tank details: ♂/♀ per species
rep("""        const chip = (kind, id, name, n) => `<span class="ov-chip"><canvas class="pa-thumb" width="102" height="81" data-thumb-kind="${kind}" data-thumb-id="${id}"></canvas>${name}${n > 1 || kind === 'fish' ? ` <small>×${n}</small>` : ''}</span>`;""",
"""        const chip = (kind, id, name, n) => `<span class="ov-chip"><canvas class="pa-thumb" width="102" height="81" data-thumb-kind="${kind}" data-thumb-id="${id}"></canvas>${name}${n > 1 || kind === 'fish' ? ` <small>×${n}</small>` : ''}${kind === 'fish' ? (() => { const c = sexCounts(id); return ` <small class="ov-sex"><span class="sx-m">♂${c.m}</span> <span class="sx-f">♀${c.f}</span>${c.fry ? ` · 🐣${c.fry}` : ''}</small>`; })() : ''}</span>`;""")

# 2. tail markings stay inside the tail
s_tail_start = s.index("        // ---- tail (behind body) ----")
i_fill = s.index("        ctx.closePath();\n        ctx.fill();\n        if (prof.tail === 'sword') {", s_tail_start)
i_sword = s.index("        if (prof.tail === 'sword') {", i_fill)
i_rummy = s.index("        if (pattern === 'rummy') {", i_sword)
sword = s[i_sword:i_rummy]
i_end = s.index("        ctx.restore();\n\n        // ---- dorsal / anal / pelvic fins ----", i_rummy)
s = s[:i_sword] + "        ctx.save();\n        ctx.clip();   // spots and fin rays stay inside the tail outline (females and young have a shorter, rounder tail)\n" + s[i_rummy:i_end] + "        ctx.restore();\n" + sword + s[i_end:]

# 3. full screen stays portrait
rep("""          try {
            if (on && document.documentElement.requestFullscreen && !document.fullscreenElement) document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => {});
            if (!on && document.fullscreenElement) document.exitFullscreen().catch(() => {});
          } catch (_) {}
        };""","""          try {
            if (on && document.documentElement.requestFullscreen && !document.fullscreenElement) document.documentElement.requestFullscreen({ navigationUI: 'hide' })
              .then(() => screen.orientation?.lock?.('portrait')).then(() => { state._portraitLocked = true; updateTankRot(); }).catch(() => {});
            if (!on) { state._portraitLocked = false; try { screen.orientation?.unlock?.(); } catch (_) {} }
            if (!on && document.fullscreenElement) document.exitFullscreen().catch(() => {});
          } catch (_) {}
          updateTankRot();
        };
        // full screen is viewed in portrait: lock the screen where the browser allows it, otherwise a phone held
        // sideways shows the tank turned back upright (taps are mapped through the turn)
        const updateTankRot = () => {
          const phone = window.matchMedia('(pointer: coarse)').matches && Math.min(innerWidth, innerHeight) <= 600;
          const rot = document.body.classList.contains('tank-full') && phone && innerWidth > innerHeight && !state._portraitLocked;
          document.body.classList.toggle('tank-rot', rot);
        };
        window.addEventListener('resize', updateTankRot);
        window.addEventListener('orientationchange', () => setTimeout(updateTankRot, 150));""")
rep("""        const getCanvasXY = (e) => {
          const rect = canvas.getBoundingClientRect();
          const src = e.touches ? e.touches[0] : e;""","""        const getCanvasXY = (e) => {
          const src = e.touches ? e.touches[0] : e;
          if (document.body.classList.contains('tank-rot')) {   // tank turned −90° on a sideways phone
            const r = canvas.getBoundingClientRect(), w = canvas.offsetWidth, h = canvas.offsetHeight;
            const lx = r.bottom - src.clientY, ly = src.clientX - r.left;
            return { x: (lx - w / 2) / state.zoom + w / 2, y: (ly - h / 2) / state.zoom + h / 2 };
          }
          const rect = canvas.getBoundingClientRect();""")
rep("""      function fitCanvasToDisplay(canvas) {
        const rect = canvas.getBoundingClientRect();
        const W = Math.round(rect.width);
        const H = Math.round(rect.height);""","""      function fitCanvasToDisplay(canvas) {
        const W = Math.round(canvas.offsetWidth || canvas.getBoundingClientRect().width);   // layout size (unaffected by the full-screen turn)
        const H = Math.round(canvas.offsetHeight || canvas.getBoundingClientRect().height);""")
rep("""    body.tank-full .canvas-detail-btn { display: none !important; }""","""    body.tank-full .canvas-detail-btn { display: none !important; }
    body.tank-full.tank-rot .canvas-shell { inset: auto; top: 0; left: 0; width: 100vh; height: 100vw; transform-origin: top left; transform: translateY(100vh) rotate(-90deg); }
    body.tank-full.tank-rot #aquariumCanvas { height: 100vw !important; }
    .ov-sex { margin-left: 2px; font-weight: 800; }""")
open(p,'w').write(s)
print('ok')
