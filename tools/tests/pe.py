p='/home/user/aquaplanner/index.html'
s=open(p).read()
def rep(a,b,n=1):
    global s
    c=s.count(a); assert c==n,(c,a[:100]); s=s.replace(a,b)

# ---------- selection bar: own row under the tool buttons, thumbnail of that very animal / plant / decor, two lines
rep("""    .sel-bar { height: 34px; box-sizing: border-box; }""","""    .sel-bar { min-height: 46px; box-sizing: border-box; }
    .pinned-tank-head .head-tools { order: 2; }
    .pinned-tank-head .sel-bar { order: 3; flex: 1 1 100%; }
    .sel-thumb { flex: 0 0 auto; width: 40px; height: 30px; border-radius: 7px; background: rgba(148, 163, 184, 0.12); }
    .sel-txt { display: grid; min-width: 0; line-height: 1.25; }
    .sel-txt .sel-l1 { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .sel-txt .sel-l2 { font-weight: 600; color: #fcd34d; opacity: 0.9; font-size: 10.5px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; white-space: normal; }""")
rep("""    .sel-name { font-weight: 800; color: #fde68a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; flex: 1 1 auto; min-width: 0; max-width: 170px; padding-right: 2px; }""",
"""    .sel-name { font-weight: 800; color: #fde68a; overflow: hidden; flex: 1 1 auto; min-width: 0; padding-right: 2px; display: flex; align-items: center; gap: 6px; }""")
# fish
rep("""            <span class="sel-name" title="${loc(fsp.name)}">${fsp.cat === 'turtle' ? '🐢' : '🐟'}${me ? (sexOf(me) === 'm' ? '<b class="sx-m">♂</b>' : '<b class="sx-f">♀</b>') : ''} ${loc(fsp.name)} <small>· ×${n}${unit} <span class="sx-m">♂${sc.m}</span> <span class="sx-f">♀${sc.f}</span>${sc.fry ? ` · 🐣${sc.fry}` : ''} · ${(() => { let sum = 0; for (let i = 0; i < n; i++) sum += fishSizeFrac(fsp, fishAgeOf(`${fsp.id}_${i}`)); const cm = Math.round(fsp.sizeCm * sum / Math.max(1, n) * 10) / 10; return cm < fsp.sizeCm - 0.2 ? `${cm}/${fsp.sizeCm}cm` : `${fsp.sizeCm}cm`; })()}${meTxt}</small></span>""",
"""            <span class="sel-name" title="${loc(fsp.name)}"><canvas class="sel-thumb" width="80" height="60" data-thumb-kind="fish" data-thumb-id="${fsp.id}" ${me ? `data-thumb-key="${me}"` : ''}></canvas><span class="sel-txt"><span class="sel-l1">${me ? (sexOf(me) === 'm' ? '<b class="sx-m">♂</b> ' : '<b class="sx-f">♀</b> ') : ''}${loc(fsp.name)}</span><small class="sel-l2">${meTxt ? meTxt.replace(/^ · /, '') + ' · ' : ''}×${n}${unit} <span class="sx-m">♂${sc.m}</span> <span class="sx-f">♀${sc.f}</span>${sc.fry ? ` · ${L('새끼', 'young', '稚魚')} ${sc.fry}` : ''}${(() => { const ev = (t) => (state.events || []).filter(e => e.type === t && e.id === fsp.id).reduce((a, e) => a + (e.n || 1), 0); const bn = ev('birth'), dd = ev('death'); return (bn ? ` · 🐣${L('태어남', 'born', '誕生')} ${bn}` : '') + (dd ? ` · 🪦${L('죽음', 'died', '死亡')} ${dd}` : ''); })()} · ${(() => { let sum = 0; for (let i = 0; i < n; i++) sum += fishSizeFrac(fsp, fishAgeOf(`${fsp.id}_${i}`)); const cm = Math.round(fsp.sizeCm * sum / Math.max(1, n) * 10) / 10; return cm < fsp.sizeCm - 0.2 ? `${cm}/${fsp.sizeCm}cm` : `${fsp.sizeCm}cm`; })()}</small></span></span>""")
# placed item
rep("""            <span class="sel-name" title="${loc(def?.name)}">${kind === 'hardscape' ? '🪨' : '🌿'} ${loc(def?.name)} <small>· ${size} ${getItemCm(it.id, size).w}×${getItemCm(it.id, size).h}cm${it.rot ? ` · ${it.rot}°` : ''}${kind !== 'hardscape' && (it.gr || 1) > 1.02 ? ` · 🌱${Math.round((it.gr || 1) * 100)}%` : ''}</small></span>""",
"""            <span class="sel-name" title="${loc(def?.name)}"><canvas class="sel-thumb" width="80" height="60" data-thumb-kind="${kind === 'hardscape' ? 'hardscape' : 'plant'}" data-thumb-id="${it.id}"></canvas><span class="sel-txt"><span class="sel-l1">${loc(def?.name)}</span><small class="sel-l2">${size} ${getItemCm(it.id, size).w}×${getItemCm(it.id, size).h}cm${it.rot ? ` · ${it.rot}°` : ''}${kind !== 'hardscape' && (it.gr || 1) > 1.02 ? ` · 🌱${Math.round((it.gr || 1) * 100)}%` : ''}</small></span></span>""")
rep("""        if (state.view === 'shop' && state.mainTab === 'layout') renderCatalogList();
      }

      function handleSelectionBarClick(e) {""","""        if (!bar.hidden) drawAllThumbnails(bar);
        if (state.view === 'shop' && state.mainTab === 'layout') renderCatalogList();
      }

      function handleSelectionBarClick(e) {""")
rep("""      function drawAllThumbnails() {
        document.querySelectorAll('canvas[data-thumb-id]').forEach(cvs => {""","""      function drawAllThumbnails(root = document) {
        root.querySelectorAll('canvas[data-thumb-id]').forEach(cvs => {""")
rep("""            const sp = SPECIES.find(s => s.id === id);
            if (sp) drawFishIllustration(ctx, sp, cvs.width * 0.78, cvs.height * 0.76);""","""            const sp = SPECIES.find(s => s.id === id);
            const key = cvs.dataset.thumbKey;   // one particular animal: draw it as it looks (sex, age, pregnancy)
            if (sp) drawFishIllustration(ctx, key ? sexLook({ sp, key }, fishAgeOf(key, 0)).sp : sp, cvs.width * 0.78, cvs.height * 0.76);""")

# ---------- details icon no longer the same as the grid
rep("""<button id="btnTankInfo" class="canvas-detail-btn" type="button">📐 상세</button>""","""<button id="btnTankInfo" class="canvas-detail-btn" type="button">📋 상세</button>""")
rep("""document.getElementById('btnTankInfo').textContent = L('📐 상세', '📐 Details', '📐 詳細');""","""document.getElementById('btnTankInfo').textContent = L('📋 상세', '📋 Details', '📋 詳細');""")

# ---------- full-screen tank view
rep("""        <button id="btnZoomIn" class="vt-btn" type="button">➕</button>""","""        <button id="btnZoomIn" class="vt-btn" type="button">➕</button>
        <button id="btnFullTank" class="vt-btn" type="button">⛶</button>""")
rep("""      <div class="canvas-shell">""","""      <div class="canvas-shell">
        <button id="btnFullExit" class="full-exit" type="button" hidden>✕</button>""")
rep("""          vt('btnZoomIn', '➕', L('확대', 'Zoom in', '拡大'));""","""          vt('btnZoomIn', '➕', L('확대', 'Zoom in', '拡大'));
          vt('btnFullTank', '⛶', L('수조 전체 화면으로 보기', 'View the tank full screen', '水槽を全画面で見る'));
          { const fx = document.getElementById('btnFullExit'); fx.title = L('전체 화면 닫기', 'Exit full screen', '全画面を閉じる'); fx.setAttribute('aria-label', fx.title); }""")
rep("""    .light-bar[hidden], .light-bar [hidden] { display: none !important; }""","""    .light-bar[hidden], .light-bar [hidden] { display: none !important; }
    /* full-screen tank: just the aquarium, sized to the screen it is on (portrait or landscape) */
    body.tank-full { overflow: hidden; }
    body.tank-full .canvas-shell { position: fixed !important; inset: 0; z-index: 400; border-radius: 0; border: 0; background: #02060f; }
    body.tank-full #aquariumCanvas { height: 100vh !important; height: 100dvh !important; }
    body.tank-full .canvas-detail-btn { display: none !important; }
    .full-exit { position: absolute; top: calc(10px + env(safe-area-inset-top, 0px)); right: calc(10px + env(safe-area-inset-right, 0px)); z-index: 5; width: 40px; height: 40px; border-radius: 50%; border: 1px solid rgba(255, 255, 255, 0.35); background: rgba(2, 6, 23, 0.55); color: #fff; font-size: 18px; cursor: pointer; opacity: 0.75; }
    .full-exit[hidden] { display: none; }""")
rep("""        // ---- 💡 light quick panel: on/off, brightness and timer right under the tank""","""        // ---- ⛶ full-screen tank view (real full screen where the browser allows it, otherwise a fixed overlay)
        const setTankFull = (on) => {
          if (document.body.classList.contains('tank-full') === on) return;
          document.body.classList.toggle('tank-full', on);
          document.getElementById('btnFullExit').hidden = !on;
          state.selectedUid = null; state.selectedFishId = null; state.selectedFishKey = null; renderSelectionBar();
          try {
            if (on && document.documentElement.requestFullscreen && !document.fullscreenElement) document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => {});
            if (!on && document.fullscreenElement) document.exitFullscreen().catch(() => {});
          } catch (_) {}
        };
        document.getElementById('btnFullTank').addEventListener('click', () => setTankFull(true));
        document.getElementById('btnFullExit').addEventListener('click', () => setTankFull(false));
        document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) setTankFull(false); });
        document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.body.classList.contains('tank-full')) setTankFull(false); });

        // ---- 💡 light quick panel: on/off, brightness and timer right under the tank""")

# ---------- a dropping trailing from a fish near the surface stays in the water
rep("""              placeAtVent(q, q.ent);
              q.rot =""","""              placeAtVent(q, q.ent);
              q.ny = Math.max(surfNy() + 0.01, Math.min(floorNy - 0.004, q.ny));
              q.rot =""")
open(p,'w').write(s)
print('ok')
