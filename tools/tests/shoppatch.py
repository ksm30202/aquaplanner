import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
def rep(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:60]); s = s.replace(a, b)

rep("""      body.compact.hdr-open .hdr-menu-btn, body.compact.tools-open .more-tools-btn { border-color: var(--accent, #38bdf8); }
""", """      body.compact.hdr-open .hdr-menu-btn, body.compact.tools-open .more-tools-btn { border-color: var(--accent, #38bdf8); }
      /* while choosing layout items the tank status line steps aside, and the two labelled head buttons shrink to their icons */
      body.compact.in-shop .tank-status { display: none; }
      body.compact #btnPhoto.tool-btn, body.compact .pinned-tank-band:not(.collapsed) #btnCollapseTank { font-size: 0; padding-left: 9px; padding-right: 9px; }
      body.compact #btnPhoto.tool-btn::before { content: '📷'; font-size: 14px; }
      body.compact .pinned-tank-band:not(.collapsed) #btnCollapseTank::before { content: '📌'; font-size: 14px; }
""")
rep("""    .ps-banner b { color: var(--teal); white-space: nowrap; }
""", """    .ps-banner b { color: var(--teal); white-space: nowrap; }
    .ps-banner.ps-slim { padding: 5px 12px; font-size: 12px; border-style: solid; border-color: rgba(45,212,191,0.28); background: transparent; }
""")
rep("""        b.hidden = state.shopMode === 'fish' || !!state.guided;
        document.getElementById('txtShopPreset').textContent = L(""", """        b.hidden = state.shopMode === 'fish' || !!state.guided;
        // once something is in the tank the invitation shrinks to one quiet line
        const started = (state.plantItems || []).length + (state.hardscapeItems || []).length > 0;
        b.classList.toggle('ps-slim', started);
        document.getElementById('txtShopPreset').textContent = started ? L('🎯 추천 세팅으로 바꾸기', '🎯 Switch to a recommended setup', '🎯 おすすめセットに変える') : L(""")
open(p, 'w', encoding='utf-8').write(s)
