p='/home/user/aquaplanner/index.html'
s=open(p).read()
def rep(a,b,n=1):
    global s
    c=s.count(a); assert c==n,(c,a[:90]); s=s.replace(a,b)

rep("""          : L('어항에서 번식시키기 어려운 종이에요', 'rarely breeds in a home tank', '水槽での繁殖は難しい種です') };""","""          : L('어항에서 번식시키기 어려운 종이에요', 'rarely breeds in a home tank', '水槽での繁殖は難しい種です'), quiet: sp.cat !== 'turtle' && sp.cat !== 'native' };""")
rep("""if (cnt >= 2 && !rule.why.includes('어항에서 번식시키기 어려운') && !/rarely breeds in a home|繁殖は難しい種/.test(rule.why)) diagnostics""","""if (cnt >= 2 && !rule.quiet) diagnostics""")

# fish hits carry the individual's key
rep("fishHits.push({ id: ent.sp.id, x: px, y: py - by * lift, r: Math.max(fishLen * 0.55, 12) });",
    "fishHits.push({ id: ent.sp.id, key: ent.key, x: px, y: py - by * lift, r: Math.max(fishLen * 0.55, 12) });")
rep("""          if (state.selectedFishId === ent.sp.id) {
            ctx.save();
            ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 1.6; ctx.setLineDash([4, 3]);""","""          if (state.selectedFishId === ent.sp.id) {
            ctx.save();
            const me = state.selectedFishKey === ent.key;
            ctx.strokeStyle = me ? '#fde047' : '#fbbf24'; ctx.lineWidth = me ? 2.4 : 1.6; ctx.setLineDash(me ? [] : [4, 3]);""")
rep("""            if (d <= h.r && (!best || d < best.d)) best = { id: h.id, d };
          });
          return best ? best.id : null;
        };""","""            if (d <= h.r && (!best || d < best.d)) best = { id: h.id, key: h.key, d };
          });
          findFishAt.key = best ? best.key : null;
          return best ? best.id : null;
        };""")
rep("""            state.selectedUid = null; state.draggingUid = null; state.selectedFishId = fishId;
            renderSelectionBar(); renderHomeStock(true);""","""            state.selectedUid = null; state.draggingUid = null; state.selectedFishId = fishId; state.selectedFishKey = findFishAt.key;
            renderSelectionBar(); renderHomeStock(true);""")
rep("if (state.selectedFishId) { state.selectedFishId = null; if (!uid) renderSelectionBar(); renderHomeStock(true); }",
    "if (state.selectedFishId) { state.selectedFishId = null; state.selectedFishKey = null; if (!uid) renderSelectionBar(); renderHomeStock(true); }")
rep("            if (kind === 'fish') { state.selectedUid = null; state.selectedFishId = state.selectedFishId === id ? null : id; }",
    "            if (kind === 'fish') { state.selectedUid = null; state.selectedFishKey = null; state.selectedFishId = state.selectedFishId === id ? null : id; }")

# selection bar: sexes, the tapped individual, add ♂/♀, remove this one
rep("""        if (fsp) {
          const n = state.stockCounts[fsp.id] || 0;
          const unit = L('마리', '', '匹');
          bar.hidden = false;
          bar.innerHTML = `
            <span class="sel-name" title="${loc(fsp.name)}">${fsp.cat === 'turtle' ? '🐢' : '🐟'} ${loc(fsp.name)} <small>· ×${n}${unit} · ${(() => { let sum = 0; for (let i = 0; i < n; i++) sum += fishSizeFrac(fsp, fishAgeOf(`${fsp.id}_${i}`)); const cm = Math.round(fsp.sizeCm * sum / Math.max(1, n) * 10) / 10; return cm < fsp.sizeCm - 0.2 ? `${cm}/${fsp.sizeCm}cm` : `${fsp.sizeCm}cm`; })()}</small></span>
            <button type="button" class="sel-btn" data-sel-fish="-1" title="${L('1마리 빼기', 'Remove one', '1匹減らす')}">−1</button>
            <button type="button" class="sel-btn" data-sel-fish="1" title="${L('1마리 더하기', 'Add one', '1匹増やす')}">+1</button>""","""        if (fsp) {
          const n = state.stockCounts[fsp.id] || 0;
          const unit = L('마리', '', '匹');
          if (state.selectedFishKey && !state.selectedFishKey.startsWith(fsp.id + '_') || state.selectedFishKey && Number(state.selectedFishKey.slice(fsp.id.length + 1)) >= n) state.selectedFishKey = null;
          const sc = sexCounts(fsp.id);
          const me = state.selectedFishKey;
          const meAge = me ? state.fishAge?.[me] : null;
          const meTxt = me ? ` · ${L('이 개체', 'this one', 'この個体')} ${sexOf(me) === 'm' ? '♂' : '♀'}${meAge != null ? (meAge < 0 ? L(' 갓 태어난 새끼', ' newborn', ' 生まれたて') : ` ${Math.floor(meAge)}${L('일째', 'd', '日目')}`) : ''}${me in (state.fishBorn || {}) ? ' 🐣' : ''}` : '';
          bar.hidden = false;
          bar.innerHTML = `
            <span class="sel-name" title="${loc(fsp.name)}">${fsp.cat === 'turtle' ? '🐢' : '🐟'} ${loc(fsp.name)} <small>· ×${n}${unit} <span class="sx-m">♂${sc.m}</span> <span class="sx-f">♀${sc.f}</span>${sc.fry ? ` · 🐣${sc.fry}` : ''} · ${(() => { let sum = 0; for (let i = 0; i < n; i++) sum += fishSizeFrac(fsp, fishAgeOf(`${fsp.id}_${i}`)); const cm = Math.round(fsp.sizeCm * sum / Math.max(1, n) * 10) / 10; return cm < fsp.sizeCm - 0.2 ? `${cm}/${fsp.sizeCm}cm` : `${fsp.sizeCm}cm`; })()}${meTxt}</small></span>
            <button type="button" class="sel-btn" data-sel-fish="-1" title="${me ? L('이 개체 빼기', 'Remove this one', 'この個体を減らす') : L('1마리 빼기', 'Remove one', '1匹減らす')}">−1</button>
            <button type="button" class="sel-btn sx-m" data-sel-sex="m" title="${L('수컷 1마리 더하기', 'Add a male', 'オスを1匹増やす')}">+♂</button>
            <button type="button" class="sel-btn sx-f" data-sel-sex="f" title="${L('암컷 1마리 더하기', 'Add a female', 'メスを1匹増やす')}">+♀</button>""")
rep("""          if (fd) {
            const delta = Number(fd.dataset.selFish);
            state.stockCounts[id] = Math.max(0, before + delta);
            if (!state.stockCounts[id]) state.selectedFishId = null;
            recalcAndRenderAll(true);
            if (state.stockCounts[id] !== before) notifyFishChange(id, delta);
          } else if""","""          const sx = e.target.closest('[data-sel-sex]')?.dataset.selSex;
          if (fd || sx) {
            const delta = sx ? 1 : Number(fd.dataset.selFish);
            if (sx) state.selectedFishKey = addIndividual(id, sx, 0);
            else if (delta < 0 && state.selectedFishKey && state.selectedFishKey.startsWith(id + '_')) { removeIndividual(state.selectedFishKey); state.selectedFishKey = null; }
            else state.stockCounts[id] = Math.max(0, before + delta);
            if (!state.stockCounts[id]) state.selectedFishId = null;
            recalcAndRenderAll(true);
            if (state.stockCounts[id] !== before) notifyFishChange(id, delta);
          } else if""")

# fry & females drawn differently
rep("""          const fishLen = Math.max(ent.sp.cat === 'turtle' ? 16 : 7, (ent.sp.sizeCm * fishSizeFrac(ent.sp, fishAgeOf(ent.key, state.previewDays || 0)) / tankDimsCm.w) * tank.w);""","""          const ageNow = fishAgeOf(ent.key, state.previewDays || 0);
          const fishLen = Math.max(ent.sp.cat === 'turtle' ? 16 : (ageNow != null && ageNow < 0 ? 3 : 7), (ent.sp.sizeCm * fishSizeFrac(ent.sp, ageNow) / tankDimsCm.w) * tank.w);""")
rep("""          drawFishIllustration(ctx, ent.sp, fishLen, fishLen * 3, ent.phase);
          ctx.restore();""","""          const fem = sexOf(ent.key) === 'f';
          if (fem && !isInvert(ent.sp) && ent.sp.cat !== 'turtle') ctx.scale(0.96, 1.1);   // females are fuller-bodied
          if (ageNow != null && ageNow < 0) ctx.globalAlpha *= 0.85;                      // fry are see-through
          drawFishIllustration(ctx, fem ? femaleLook(ent.sp) : ent.sp, fishLen, fishLen * 3, ent.phase);
          ctx.restore();""")
rep("""      // ---- Bottom-dweller behaviour: each benthic species lives the way it does in a real tank ----""","""      // females of the showy species are plainer (guppy, betta, gourami, swordtail, paradise fish, bitterling in colour)
      const DIMORPHIC = new Set(['guppy', 'betta', 'gourami', 'swordtail', 'bitterling', 'platy']);
      const _femLook = new Map();
      function mixGrey(hex, k) {
        const m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return hex;
        const v = parseInt(m[1], 16), r = v >> 16, g = (v >> 8) & 255, b = v & 255, y = Math.round(r * 0.3 + g * 0.59 + b * 0.11 * 1) * 0.9 + 18;
        const f = (c) => Math.round(c * (1 - k) + y * k).toString(16).padStart(2, '0');
        return '#' + f(r) + f(g) + f(b);
      }
      function femaleLook(sp) {
        if (!DIMORPHIC.has(sp.shape) || sp.id === 'kr_medaka') return sp;
        if (!_femLook.has(sp.id)) { const k = sp.shape === 'platy' ? 0.25 : 0.6; _femLook.set(sp.id, Object.assign({}, sp, { color: mixGrey(sp.color, k), finColor: mixGrey(sp.finColor, k * 0.8) })); }
        return _femLook.get(sp.id);
      }

      // ---- Bottom-dweller behaviour: each benthic species lives the way it does in a real tank ----""")

# home chips: ♂/♀ (and fry) counts
rep("""        const sig = JSON.stringify([state.lang, fish, plants, hard, state.selectedFishId, selItem?.id]);""","""        const sexSig = fish.map(([id]) => { const c = sexCounts(id); return `${c.m}/${c.f}/${c.fry}`; });
        const sig = JSON.stringify([state.lang, fish, sexSig, plants, hard, state.selectedFishId, selItem?.id]);""")
rep("""${name} <small>×${n}</small></button>""","""${name} <small>×${n}${kind === 'fish' ? (() => { const c = sexCounts(id); return ` ♂${c.m}♀${c.f}${c.fry ? ` 🐣${c.fry}` : ''}`; })() : ''}</small></button>""")

# breeding toggle in the time panel
rep("""        <button id="btnRealTime" class="rt-toggle" type="button"></button>
""","""        <button id="btnRealTime" class="rt-toggle" type="button"></button>
        <button id="btnBreeding" class="rt-toggle" type="button"></button>
""")
rep("""        document.getElementById('btnRealTime').classList.toggle('off', !state.realTime);
""","""        document.getElementById('btnRealTime').classList.toggle('off', !state.realTime);
        document.getElementById('btnBreeding').textContent = state.breeding !== false
          ? L('🐣 번식 켜짐 · 조건이 맞는 암수는 새끼를 낳아요', '🐣 Breeding on · pairs breed when conditions are right', '🐣 繁殖オン · 条件が合うペアは子を産みます')
          : L('🚫 번식 꺼짐 · 마릿수가 늘지 않아요', '🚫 Breeding off · numbers stay as they are', '🚫 繁殖オフ · 数は増えません');
        document.getElementById('btnBreeding').classList.toggle('off', state.breeding === false);
""")
rep("""        const reportSheet = document.getElementById('reportSheet');""","""        document.getElementById('btnBreeding').addEventListener('click', () => {
          state.breeding = state.breeding === false;
          calculateEcosystem(); updateAllDisplays();
          showToast(state.breeding ? L('🐣 번식을 켰어요. 리포트에서 종별 번식 조건을 볼 수 있어요', '🐣 Breeding on. See each species\\' conditions in the report', '🐣 繁殖をオンにしました。種ごとの条件はレポートで確認できます') : L('🚫 번식을 껐어요', '🚫 Breeding off', '🚫 繁殖をオフにしました'), 'ok');
        });
        const reportSheet = document.getElementById('reportSheet');""")

# css for sex marks
rep("""    .rt-toggle.off { border-color: var(--border); background: transparent; color: var(--muted); }""","""    .rt-toggle.off { border-color: var(--border); background: transparent; color: var(--muted); }
    .time-bar .rt-toggle + .rt-toggle { margin-top: 6px; }
    .sx-m { color: #7dd3fc; } .sx-f { color: #f9a8d4; }
    .sel-btn.sx-m, .sel-btn.sx-f { font-weight: 800; }""")
open(p,'w').write(s)
print('ok')
