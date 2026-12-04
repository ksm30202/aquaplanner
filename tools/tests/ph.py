p='/home/user/aquaplanner/index.html'
s=open(p).read()
def rep(a,b,n=1):
    global s
    c=s.count(a); assert c==n,(c,a[:100]); s=s.replace(a,b)
rep("""      const lightHourAt = (e) => (((state.setupClockH || 0) + e) % 24 + 24) % 24;""","""      const lightHourAt = (e) => (((state.setupClockH || 0) + e) % 24 + 24) % 24;
      // the tank's clock in the visitor's own local time (their device's time zone): Day 1 is the set-up date,
      // a new day starts at local midnight, and the time of day is the real local time while real time runs
      const tankClock = (extraH = 0) => { const abs = (state.setupClockH || 0) + tankHours() + extraH; const h = ((abs % 24) + 24) % 24; return { day: Math.floor(abs / 24) + 1, h, hh: Math.floor(h), mm: Math.floor((h - Math.floor(h)) * 60) }; };
      const localTZ = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (_) { return ''; } };""")
rep("""          const hh = Math.floor(state.simHour), mm = Math.floor((state.simHour - hh) * 60);
          document.getElementById('simClock').innerHTML = `<span class="rt-dot ${state.realTime && !isTankEmpty() ? '' : 'off'}"></span>Day ${state.simDay} · ${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
          document.getElementById('simClock').title = L(`세팅 후 ${state.simDay - 1}일 ${hh}시간 ${mm}분`, `${state.simDay - 1} d ${hh} h ${mm} min since set-up`, `セットしてから${state.simDay - 1}日${hh}時間${mm}分`)""","""          const hh = Math.floor(state.simHour), mm = Math.floor((state.simHour - hh) * 60);
          const tc = tankClock();
          document.getElementById('simClock').innerHTML = `<span class="rt-dot ${state.realTime && !isTankEmpty() ? '' : 'off'}"></span>Day ${tc.day} · ${String(tc.hh).padStart(2, '0')}:${String(tc.mm).padStart(2, '0')}`;
          document.getElementById('simClock').title = L(`현지 시각 기준${localTZ() ? ` (${localTZ()})` : ''} · 세팅 후 ${state.simDay - 1}일 ${hh}시간 ${mm}분`, `Your local time${localTZ() ? ` (${localTZ()})` : ''} · ${state.simDay - 1} d ${hh} h ${mm} min since set-up`, `現地時刻${localTZ() ? `（${localTZ()}）` : ''} · セットしてから${state.simDay - 1}日${hh}時間${mm}分`)""")
rep("""        const dayStr = `D${state.simDay} ${String(Math.floor(state.simHour)).padStart(2, '0')}h`;""","""        const tc = tankClock();
        const dayStr = `D${tc.day} ${String(tc.hh).padStart(2, '0')}h`;""")
rep("""        state.logs.unshift(`[Day ${state.simDay}] ${txt}`); if (state.logs.length > 40) state.logs.length = 40;""","""        state.logs.unshift(`[Day ${tankClock().day}] ${txt}`); if (state.logs.length > 40) state.logs.length = 40;""")
rep("""        parts.forEach(t => { state.logs.unshift(`[Day ${state.simDay}] ${t}`); });""","""        parts.forEach(t => { state.logs.unshift(`[Day ${tankClock().day}] ${t}`); });""")
rep("""        const same = state.events.slice(0, 8).find(e => e.d === state.simDay && e.type === type && e.id === o.id && e.t === o.t);
        if (same && type !== 'setup') { same.n = (same.n || 1) + n; return; }
        if (same) return;
        state.events.unshift({ d: state.simDay, h: Math.floor(state.simHour || 0), type, id: o.id, t: o.t, n });""","""        const tc = tankClock();
        const same = state.events.slice(0, 8).find(e => e.d === tc.day && e.type === type && e.id === o.id && e.t === o.t);
        if (same && type !== 'setup') { same.n = (same.n || 1) + n; return; }
        if (same) return;
        state.events.unshift({ d: tc.day, h: tc.hh, type, id: o.id, t: o.t, n });""")
# time panel note mentions the local time zone
rep("""        document.getElementById('txtTimeNote').textContent = L('실시간이 켜져 있으면""","""        document.getElementById('txtTimeNote').textContent = L(`🌏 시각은 접속한 기기의 현지 시간${localTZ() ? `(${localTZ()})` : ''} 기준이에요. `, `🌏 Times follow your device's local time${localTZ() ? ` (${localTZ()})` : ''}. `, `🌏 時刻は端末の現地時間${localTZ() ? `（${localTZ()}）` : ''}基準です。`) + L('실시간이 켜져 있으면""")

# full screen: landscape (wide)
rep(""".then(() => screen.orientation?.lock?.('portrait'))""",""".then(() => screen.orientation?.lock?.('landscape'))""")
rep("""        // full screen is viewed in portrait: lock the screen where the browser allows it, otherwise a phone held
        // sideways shows the tank turned back upright (taps are mapped through the turn)""","""        // full screen is viewed wide (landscape): lock the screen where the browser allows it, otherwise a phone held
        // upright shows the tank turned sideways to fill the tall screen (taps are mapped through the turn)""")
rep("""const rot = document.body.classList.contains('tank-full') && phone && innerWidth > innerHeight;   // if the lock took, the screen is already portrait""","""const rot = document.body.classList.contains('tank-full') && phone && innerHeight > innerWidth;   // if the lock took, the screen is already landscape""")
rep("""          if (document.body.classList.contains('tank-rot')) {   // tank turned −90° on a sideways phone
            const r = canvas.getBoundingClientRect(), w = canvas.offsetWidth, h = canvas.offsetHeight;
            const lx = r.bottom - src.clientY, ly = src.clientX - r.left;""","""          if (document.body.classList.contains('tank-rot')) {   // tank turned +90° on an upright phone
            const r = canvas.getBoundingClientRect(), w = canvas.offsetWidth, h = canvas.offsetHeight;
            const lx = src.clientY - r.top, ly = r.right - src.clientX;""")
rep("""    body.tank-full.tank-rot .canvas-shell { inset: auto; top: 0; left: 0; width: 100vh; height: 100vw; transform-origin: top left; transform: translateY(100vh) rotate(-90deg); }""","""    body.tank-full.tank-rot .canvas-shell { inset: auto; top: 0; left: 0; width: 100vh; height: 100vw; transform-origin: top left; transform: translateX(100vw) rotate(90deg); }""")
open(p,'w').write(s)
print('ok')
