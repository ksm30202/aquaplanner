p='/home/user/aquaplanner/index.html'
s=open(p).read()
def rep(a,b,n=1):
    global s
    c=s.count(a); assert c==n,(c,a[:100]); s=s.replace(a,b)
rep("ctx.fillStyle = finStyle(sp.dumbo ? 0.85 : 0.45);","ctx.fillStyle = finStyle(sp.dumbo ? 0.7 : 0.45);")
rep("if (sp.dumbo) ctx.ellipse(-0.12 * L, 0.02 * L, 0.17 * L, 0.08 * L, 0, 0, Math.PI * 2);","if (sp.dumbo) ctx.ellipse(-0.1 * L, 0.01 * L, 0.14 * L, 0.065 * L, 0, 0, Math.PI * 2);")
# orientation that shows this tank biggest
rep("""        const updateTankRot = () => {
          const phone = window.matchMedia('(pointer: coarse)').matches && Math.min(innerWidth, innerHeight) <= 600;
          const rot = document.body.classList.contains('tank-full') && phone && innerHeight > innerWidth;   // if the lock took, the screen is already landscape
          document.body.classList.toggle('tank-rot', rot);
        };""","""        // which way round shows this tank biggest on this screen: wide tanks landscape, cubes and high tanks portrait
        const bestTankOrient = () => {
          const d = getTankDims();
          const lamp = ['track', 'hanging'].includes(getLight().style) || state.hardscapeItems.some(it => it.id === 'tt_topper');
          const r = Math.max(0.75, Math.min(3.2, d.w / Math.max(10, d.h))) * (lamp ? 0.8 : 1);   // room above for a ceiling lamp / dock
          const a = Math.min(innerWidth, innerHeight), b = Math.max(innerWidth, innerHeight);
          const portraitW = Math.min(a * 0.94, b * 0.86 * r), landscapeW = Math.min(b * 0.94, a * 0.86 * r);
          return landscapeW > portraitW * 1.02 ? 'landscape' : 'portrait';
        };
        const updateTankRot = () => {
          const full = document.body.classList.contains('tank-full');
          const phone = window.matchMedia('(pointer: coarse)').matches && Math.min(innerWidth, innerHeight) <= 600;
          const want = full ? (state._fullOrient || bestTankOrient()) : null;
          const portraitScreen = innerHeight > innerWidth;
          // if the browser locked the screen, it is already the right way round and nothing turns
          document.body.classList.toggle('tank-rot', !!(full && phone && want === 'landscape' && portraitScreen));
          document.body.classList.toggle('tank-rot-ccw', !!(full && phone && want === 'portrait' && !portraitScreen));
        };""")
rep("""          document.body.classList.toggle('tank-full', on);""","""          document.body.classList.toggle('tank-full', on);
          state._fullOrient = on ? bestTankOrient() : null;""")
rep(""".then(() => screen.orientation?.lock?.('landscape'))""",""".then(() => screen.orientation?.lock?.(state._fullOrient || 'landscape'))""")
rep("""          if (document.body.classList.contains('tank-rot')) {   // tank turned +90° on an upright phone""","""          if (document.body.classList.contains('tank-rot-ccw')) {   // tank turned −90° on a sideways phone (portrait tank)
            const r = canvas.getBoundingClientRect(), w = canvas.offsetWidth, h = canvas.offsetHeight;
            const lx = r.bottom - src.clientY, ly = src.clientX - r.left;
            return { x: (lx - w / 2) / state.zoom + w / 2, y: (ly - h / 2) / state.zoom + h / 2 };
          }
          if (document.body.classList.contains('tank-rot')) {   // tank turned +90° on an upright phone""")
rep("""    body.tank-full.tank-rot #aquariumCanvas { height: 100vw !important; }""","""    body.tank-full.tank-rot #aquariumCanvas { height: 100vw !important; }
    body.tank-full.tank-rot-ccw .canvas-shell { inset: auto; top: 0; left: 0; width: 100vh; height: 100vw; transform-origin: top left; transform: translateY(100vh) rotate(-90deg); }
    body.tank-full.tank-rot-ccw #aquariumCanvas { height: 100vw !important; }""")
# tighter margins in full screen
rep("""        const padX = Math.max(20, canvas.width * 0.05) + (wiring ? 12 : 0);""","""        const full = document.body.classList.contains('tank-full');
        const padX = full ? Math.max(8, canvas.width * 0.025) : Math.max(20, canvas.width * 0.05) + (wiring ? 12 : 0);""")
rep("""        const padBot = wiring ? canvas.height * 0.36 : Math.max(18, canvas.height * 0.05); // hint row now sits below the canvas""","""        const padBot = full ? Math.max(18, canvas.height * 0.03) : (wiring ? canvas.height * 0.36 : Math.max(18, canvas.height * 0.05)); // hint row now sits below the canvas""")
rep("""        const padTop = Math.max(wiring ? 26 : 22, canvas.height * (wiring ? 0.07 : 0.09)) + (topper || ceilingLamp ? canvas.height * (topper ? 0.24 : 0.16) : 0);""","""        const padTop = (full ? Math.max(18, canvas.height * 0.045) : Math.max(wiring ? 26 : 22, canvas.height * (wiring ? 0.07 : 0.09))) + (topper || ceilingLamp ? canvas.height * (topper ? 0.24 : 0.16) : 0);""")
open(p,'w').write(s)
print('ok')
