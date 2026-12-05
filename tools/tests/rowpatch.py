import sys, re
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
def rep(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:70]); s = s.replace(a, b)

# drop the floating-corner prototype
i = s.index("      /* undo / redo / photo / collapse float in the corner of the tank window")
j = s.index("      body.compact.tank-full .head-tools { display: none; }\n") + len("      body.compact.tank-full .head-tools { display: none; }\n")
s = s[:i] + """      /* undo / redo / collapse sit in the row under the tank (photo goes with the folded tools), so nothing sits above or on the tank */
      body.compact .pinned-tank-head:not(.has-sel) { display: none; }
      body.compact .pinned-tank-head.has-sel { margin-bottom: 4px; }
      body.compact .view-tools > .vt-keep { font-size: 14px; padding: 3px 6px; min-width: 34px; }
      body.compact .view-tools > .vt-keep:disabled { opacity: 0.4; }
      body.compact .view-tools > #btnPhoto { font-size: 0; }
      body.compact .view-tools > #btnPhoto::before { content: '📷'; font-size: 14px; }
      body.compact .view-tools > #btnCollapseTank { font-size: 0; }
      body.compact .view-tools > #btnCollapseTank::before { content: '📌'; font-size: 14px; }
      body.compact .pinned-tank-band.collapsed .view-tools > #btnCollapseTank { border-color: var(--accent, #38bdf8); background: rgba(56, 189, 248, 0.16); }
""" + s[j:]
# the earlier icon-only rules for the head row are replaced by the ones above
a = s.index("      body.compact #btnPhoto.tool-btn, body.compact .pinned-tank-band:not(.collapsed) #btnCollapseTank { font-size: 0;")
b = s.index("      /* the tank gets a taller window")
s = s[:a] + s[b:]
rep("body.compact:not(.tools-open) .view-tools > .vt-btn:not(#btnFullTank):not(#btnMoreTools) { display: none; }",
    "body.compact:not(.tools-open) .view-tools > .vt-btn:not(#btnFullTank):not(#btnMoreTools):not(.vt-keep) { display: none; }")
rep("""        window.__syncCompact = syncCompact;
""", """        window.__syncCompact = syncCompact;
        // phones: undo / redo / collapse move into the row under the tank, photo joins the folded tools; a wide window gets them back above the tank
        if (COMPACT_HOME && window.matchMedia) {
          const mq = window.matchMedia('(max-width: 640px)');
          const place = () => {
            const vt = document.querySelector('.view-tools'), ht = document.querySelector('.head-tools'), g = (id) => document.getElementById(id);
            const keep = ['btnUndo', 'btnRedo', 'btnCollapseTank'].map(g), photo = g('btnPhoto');
            if (mq.matches) {
              keep.forEach(el => { el.classList.add('vt-btn', 'vt-keep'); vt.insertBefore(el, vt.querySelector('.canvas-hint')); });
              photo.classList.add('vt-btn'); vt.insertBefore(photo, g('btnFullTank'));
            } else {
              [g('btnUndo'), g('btnRedo'), photo, g('btnCollapseTank')].forEach(el => { el.classList.remove('vt-btn', 'vt-keep'); ht.appendChild(el); });
            }
          };
          place(); (mq.addEventListener ? mq.addEventListener('change', place) : mq.addListener(place));
        }
""")
open(p, 'w', encoding='utf-8').write(s)
