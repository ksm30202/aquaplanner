s = open('index.html').read()
def rep(old, new, n=1):
    global s
    assert s.count(old) == n, (old[:60], s.count(old)); s = s.replace(old, new)
rep('        <div id="selBar" class="sel-bar" hidden></div>\n', '')
rep('  <div id="toast" class="toast"></div>', '  <!-- selection card: floats over the page (bottom, or top when it would cover the picked thing), so picking never moves the tank -->\n  <div id="selDock" class="sel-dock"><div id="selBar" class="sel-bar" hidden></div></div>\n  <div id="toast" class="toast"></div>')
n = s.count('.pinned-tank-head .sel-bar'); assert n >= 8, n
s = s.replace('.pinned-tank-head .sel-bar', '.sel-dock .sel-bar')
rep('    .sel-bar:has(.sel-multi) { border-color: rgba(94, 234, 212, 0.7); }\n',
    '''    .sel-bar:has(.sel-multi) { border-color: rgba(94, 234, 212, 0.7); }
    .sel-dock { position: fixed; z-index: 50; left: var(--sel-l, 8px); width: var(--sel-w, calc(100vw - 16px)); bottom: calc(10px + env(safe-area-inset-bottom, 0px)); display: none; }
    .sel-dock.top { bottom: auto; top: calc(8px + env(safe-area-inset-top, 0px)); }
    body.sel-docked .sel-dock { display: block; }
    .sel-dock .sel-bar { width: 100%; box-shadow: 0 10px 28px rgba(2, 6, 23, 0.38); }
    :root[data-theme="light"] .sel-dock .sel-bar { background: rgba(249, 250, 253, 0.97); box-shadow: 0 10px 28px rgba(15, 23, 42, 0.18); }
    body.sel-docked { padding-bottom: calc(var(--sel-h, 90px) + 18px); }
    body.sel-docked .sel-dock:not(.top) ~ .toast { bottom: calc(var(--sel-h, 90px) + 24px + env(safe-area-inset-bottom, 0px)); }
''')
rep('      function renderSelectionBar() {\n', '''      function renderSelectionBar() { renderSelectionBarBody(); placeSelDock(); }
      // the card floats over the page: across the tank's column, at the bottom of the screen — or at the top when the tank
      // reaches down that far and the picked thing would sit under the card
      function placeSelDock() {
        const dock = document.getElementById('selDock'), bar = document.getElementById('selBar');
        if (!dock || !bar) return;
        const on = !bar.hidden && bar.parentElement === dock;
        document.body.classList.toggle('sel-docked', on);
        if (!on) { dock.classList.remove('top'); return; }
        const vw = document.documentElement.clientWidth, vh = window.innerHeight;
        const br = document.getElementById('pinnedTankBand')?.getBoundingClientRect();
        const w = Math.max(200, Math.min(br && br.width > 0 ? br.width : vw - 16, 720, vw - 16));
        let l = br && br.width > 0 ? br.left + (br.width - w) / 2 : (vw - w) / 2;
        l = Math.max(8, Math.min(l, vw - 8 - w));
        dock.style.setProperty('--sel-l', Math.round(l) + 'px'); dock.style.setProperty('--sel-w', Math.round(w) + 'px');
        const h = bar.offsetHeight || 90; document.body.style.setProperty('--sel-h', h + 'px');
        let top = false;
        const cv = document.getElementById('aquariumCanvas'), r = cv?.getBoundingClientRect();
        const cardTop = vh - h - 10;
        if (r && r.height > 0 && r.bottom > cardTop) {
          const W = cv.offsetWidth, H = cv.offsetHeight, z = state.zoom || 1, pn = stagePan(W, H), k = r.height / (H || 1);
          const sy = (y) => r.top + (H / 2 + pn.y + (y - H / 2) * z) * k;
          let y0 = null, y1 = null;
          if (state.selectedUid) {
            const b = (state._itemBounds || []).find(x => x.uid === state.selectedUid);
            if (b) { y0 = sy(b.y); y1 = sy(b.y + b.h); }
          }
          if (y1 == null) { y0 = r.top; y1 = r.bottom; }   // a fish swims about: keep the whole tank in view where that helps
          if (y1 > cardTop - 6 && y0 > h + 24) top = true;
        }
        dock.classList.toggle('top', top);
      }
      let _selDockRaf = 0;
      const selDockLater = () => { if (!document.body.classList.contains('sel-docked') || _selDockRaf) return; _selDockRaf = requestAnimationFrame(() => { _selDockRaf = 0; placeSelDock(); }); };
      window.addEventListener('resize', selDockLater); window.addEventListener('scroll', selDockLater, { passive: true });
      function renderSelectionBarBody() {
''')
open('index.html', 'w').write(s); print('ok', n)
