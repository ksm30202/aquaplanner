import sys
p='/home/user/aquaplanner/index.html';s=open(p,encoding='utf-8').read()
def rep(a,b):
    global s
    if s.count(a)!=1: sys.exit(f'{s.count(a)}: {a[:70]}')
    s=s.replace(a,b)
# buttons
rep('            <button id="btnTheme" class="theme-icon-btn" type="button">☀️</button>\n',
    '            <button id="btnTheme" class="theme-icon-btn" type="button">☀️</button>\n            <button id="btnHdrMenu" class="theme-icon-btn hdr-menu-btn" type="button" aria-expanded="false">☰</button>\n')
rep('        <button id="btnFullTank" class="vt-btn" type="button">⛶</button>\n',
    '        <button id="btnFullTank" class="vt-btn" type="button">⛶</button>\n        <button id="btnMoreTools" class="vt-btn more-tools-btn" type="button" aria-expanded="false">🧪 시뮬레이션 ▾</button>\n')
# css
rep("    .view-tools { display: flex; align-items: center; gap: 5px; margin-top: 6px; min-width: 0; }\n",
"""    .view-tools { display: flex; align-items: center; gap: 5px; margin-top: 6px; min-width: 0; }
    /* phones: the first screen shows the tank and the two main buttons; save / load and the care and view tools open on request */
    .hdr-menu-btn, .more-tools-btn { display: none; }
    @media (max-width: 640px) {
      body.compact .hdr-menu-btn { display: inline-flex; align-items: center; justify-content: center; }
      body.compact .more-tools-btn { display: inline-flex; flex: 0 0 auto; white-space: nowrap; font-weight: 800; padding: 3px 10px; }
      body.compact:not(.hdr-open) .header-actions { display: none; }
      body.compact:not(.tools-open) .tank-actions { display: none; }
      body.compact:not(.tools-open) .view-tools > .vt-btn:not(#btnFullTank):not(#btnMoreTools) { display: none; }
      body.compact.hdr-open .hdr-menu-btn, body.compact.tools-open .more-tools-btn { border-color: var(--accent, #38bdf8); }
    }
""")
# js
rep("        document.getElementById('btnTheme').addEventListener('click', () => setTheme(currentTheme() === 'light' ? 'dark' : 'light', true));\n",
"""        document.getElementById('btnTheme').addEventListener('click', () => setTheme(currentTheme() === 'light' ? 'dark' : 'light', true));
        // phones: save / load sit behind ☰, care and view tools behind "시뮬레이션" (the tools choice is remembered)
        if (COMPACT_HOME) {
          document.body.classList.add('compact');
          try { if (localStorage.getItem('aq_tools_open') === '1') document.body.classList.add('tools-open'); } catch (err) {}
        }
        const syncCompact = () => {
          const h = document.body.classList.contains('hdr-open'), o = document.body.classList.contains('tools-open');
          const bh = document.getElementById('btnHdrMenu'), bt = document.getElementById('btnMoreTools');
          bh.textContent = h ? '✕' : '☰'; bh.setAttribute('aria-expanded', h); bh.title = L('저장 · 불러오기 · 초기화', 'Save · Load · Reset', '保存・読み込み・リセット'); bh.setAttribute('aria-label', bh.title);
          bt.textContent = `🧰 ${L('시뮬레이션', 'Simulate', 'シミュ')} ${o ? '▴' : '▾'}`; bt.setAttribute('aria-expanded', o); bt.title = L('먹이 · 환수 · 시간 · 보기 도구', 'Feed · water change · time · view tools', '餌・換水・時間・表示ツール');
        };
        window.__syncCompact = syncCompact;
        document.getElementById('btnHdrMenu').addEventListener('click', () => { document.body.classList.toggle('hdr-open'); syncCompact(); });
        document.getElementById('btnMoreTools').addEventListener('click', () => {
          const o = document.body.classList.toggle('tools-open');
          try { localStorage.setItem('aq_tools_open', o ? '1' : '0'); } catch (err) {}
          syncCompact(); window.dispatchEvent(new Event('resize'));
        });
        syncCompact();
""")
rep("        document.getElementById('txtCanvasHint').textContent = t('canvasHint');\n","        document.getElementById('txtCanvasHint').textContent = t('canvasHint');\n        window.__syncCompact?.();\n")
rep("      function getItemCm(id, size) {","      const COMPACT_HOME = true;   // phones start with the tools folded away\n\n      function getItemCm(id, size) {")
open(p,'w',encoding='utf-8').write(s); print('ok')
