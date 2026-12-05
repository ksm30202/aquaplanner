import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
def rep(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:70]); s = s.replace(a, b)

# header becomes a toggle on phones: title + counts + caret; the list opens on tap
rep("""        box.innerHTML = `<div class="hs-head"><b>🗂️ ${L('내 어항 구성', 'In my tank', 'わたしの水槽')}</b><button type="button" class="hs-share" data-share-open="1">""",
    """        const sum = [fish.length ? `🐟 ${nFish}` : '', plants.length ? `🌿 ${state.plantItems.length}` : '', hard.length ? `🪨 ${state.hardscapeItems.length}` : ''].filter(Boolean).join(' · ');
        const open = document.body.classList.contains('stock-open');
        box.innerHTML = `<div class="hs-head hs-top"><button type="button" class="hs-toggle" data-hs-toggle="1" aria-expanded="${open}"><b>🗂️ ${L('내 어항 구성', 'In my tank', 'わたしの水槽')}</b><span class="hs-sum">${sum}</span><span class="hs-caret" aria-hidden="true">${open ? '▴' : '▾'}</span></button><button type="button" class="hs-share" data-share-open="1">""")
rep("""        document.getElementById('homeStock').addEventListener('click', (e) => {
""", """        document.getElementById('homeStock').addEventListener('click', (e) => {
          if (e.target.closest('[data-hs-toggle]')) {   // phones: the list of what is in the tank opens and closes on tap (remembered)
            const o = document.body.classList.toggle('stock-open');
            try { localStorage.setItem('aq_stock_open', o ? '1' : '0'); } catch (err) {}
            renderHomeStock(true); return;
          }
""")
rep("""          try { if (localStorage.getItem('aq_tools_open') === '1') document.body.classList.add('tools-open'); } catch (err) {}
""", """          try { if (localStorage.getItem('aq_tools_open') === '1') document.body.classList.add('tools-open'); } catch (err) {}
          try { if (localStorage.getItem('aq_stock_open') === '1') document.body.classList.add('stock-open'); } catch (err) {}
""")
rep("""    .hs-sec { font-size: 11.5px;""", """    .hs-toggle { appearance: none; border: 0; background: none; padding: 0; margin: 0; font: inherit; color: inherit; text-align: left; display: inline-flex; align-items: baseline; gap: 8px; min-width: 0; cursor: default; }
    .hs-toggle .hs-sum, .hs-toggle .hs-caret { display: none; }
    .hs-sec { font-size: 11.5px;""")
rep("""      /* the tank gets a taller window so it fills the width of the phone */
""", """      /* what is in the tank: one line with counts; the chips open on tap */
      body.compact .hs-toggle { flex: 1 1 auto; cursor: pointer; min-height: 30px; align-items: center; }
      body.compact .hs-toggle .hs-caret { display: inline; color: var(--muted); font-size: 12px; }
      body.compact:not(.stock-open) .hs-toggle .hs-sum { display: inline; font-size: 12px; color: var(--muted); white-space: nowrap; }
      body.compact:not(.stock-open) .home-stock > :not(.hs-top) { display: none; }
      body.compact .home-stock .hs-top { flex-wrap: nowrap; align-items: center; }
      /* the tank gets a taller window so it fills the width of the phone */
""")
open(p, 'w', encoding='utf-8').write(s)
