p='/home/user/aquaplanner/index.html'
s=open(p).read()
def rep(a,b,n=1):
    global s
    c=s.count(a); assert c==n,(c,a[:90]); s=s.replace(a,b)

rep("""        breeding: true,     // pairs breed when conditions are right
""","""        breeding: true,     // pairs breed when conditions are right
        fishSick: {},       // key → { t: 'ich' | 'fin' | 'fungus', sev: 0–1, d: day it started }
        realMode: false,    // off: sickness never kills (it stops at "serious"); on: neglected sick fish can die
        treatUntil: 0,      // tank day the current treatment course runs to
""")

# ---- disease model
rep("""      // females of the showy species are plainer""","""      // ---- sickness: stress from water, crowding, temperature and new arrivals → white spot, fin rot, fungus.
      // a simple game model for learning care habits, not a veterinary diagnosis
      const canSicken = (sp) => !isInvert(sp) && sp.cat !== 'turtle' && sp.shape !== 'axolotl';
      const SICK_NAME = { ich: ['백점병', 'white spot (ich)', '白点病'], fin: ['지느러미 썩음병', 'fin rot', '尾ぐされ病'], fungus: ['솜털병(수생균)', 'fungus', '水カビ病'] };
      const sickName = (t) => loc({ ko: SICK_NAME[t][0], en: SICK_NAME[t][1], ja: SICK_NAME[t][2] });
      const SICK_GROW = { ich: 0.07, fin: 0.05, fungus: 0.06 }, SICK_HEAL = { ich: 0.02, fin: 0.09, fungus: 0.05 };
      function tankStress() {
        const c = state.computed || {};
        const out = []; let s = 0;
        const add = (v, why) => { if (v > 0.01) { s += v; out.push(why); } };
        add(Math.min(0.6, state.ammonia * 0.8), L('암모니아', 'ammonia', 'アンモニア'));
        add(Math.min(0.6, state.nitrite * 0.8), L('아질산', 'nitrite', '亜硝酸'));
        add(Math.max(0, (state.nitrate - 40) / 100), L('질산염', 'nitrate', '硝酸塩'));
        add(c.dissolvedO2 != null && c.dissolvedO2 < 5 ? (5 - c.dissolvedO2) * 0.15 : 0, L('산소 부족', 'low oxygen', '酸素不足'));
        add(Math.max(0, ((c.stockingPct || 0) - 110) / 150), L('과밀', 'overcrowding', '過密'));
        add(Math.max(0, ((state.detritus || 0) - 55) / 120), L('바닥 찌꺼기', 'dirty substrate', '底床の汚れ'));
        add(Math.max(0, ((state.filterClog || 0) - 0.6) * 0.5), L('여과기 막힘', 'clogged filter', 'ろ過器の詰まり'));
        return { s: Math.min(1.5, s), why: out };
      }
      function fishStress(sp, key, base) {
        let s = base.s; const why = base.why.slice();
        const T = state.computed?.temp;
        if (T != null && (T < sp.temp[0] || T > sp.temp[1])) { s += Math.min(0.5, 0.12 * Math.max(sp.temp[0] - T, T - sp.temp[1])); why.push(L('수온', 'temperature', '水温')); }
        const a = state.fishAge?.[key];
        if (a != null && a >= 0 && a < 7 && !(key in (state.fishBorn || {})) && state.simDay - a > 3) { s += 0.25; why.push(L('새로 들임(격리 안 함)', 'new arrival (not quarantined)', '新入り（隔離なし）')); }
        return { s, why };
      }
      function sickCount() { return Object.keys(state.fishSick || {}).length; }
      function diseaseDay() {
        if (state.previewDays) return;
        if (!state.fishSick || typeof state.fishSick !== 'object') state.fishSick = {};
        const base = tankStress();
        const treated = (state.treatUntil || 0) >= state.simDay;
        let fishN = 0; const ichN = Object.values(state.fishSick).filter(x => x.t === 'ich').length;
        Object.entries(state.stockCounts).forEach(([sid, cnt]) => { const sp = SPECIES.find(x => x.id === sid); if (sp && canSicken(sp)) fishN += cnt; });
        const dead = [];
        Object.entries(state.stockCounts).forEach(([sid, cnt]) => {
          const sp = SPECIES.find(x => x.id === sid); if (!sp || !canSicken(sp)) return;
          for (let i = 0; i < cnt; i++) {
            const key = `${sid}_${i}`;
            const st = fishStress(sp, key, base);
            const cur = state.fishSick[key];
            if (cur) {
              const good = st.s < 0.2 ? 0.04 : 0;
              cur.sev = cur.sev + SICK_GROW[cur.t] + st.s * 0.12 - SICK_HEAL[cur.t] - good - (treated ? 0.22 : 0);
              if (cur.sev <= 0) { delete state.fishSick[key]; (state._cured = state._cured || []).push(sid); continue; }
              if (cur.sev >= 1 && state.realMode) { dead.push([key, cur.t]); continue; }
              cur.sev = Math.min(state.realMode ? 1 : 0.85, cur.sev);
              if (cur.t === 'fin' && cur.sev > 0.5 && st.s > 0.3 && Math.random() < 0.05) cur.t = 'fungus';   // torn fins catch fungus in dirty water
              continue;
            }
            if (treated) continue;
            const newbie = st.why.some(w => /새로|new arrival|新入り/.test(w));
            const pIch = (newbie ? 0.02 : 0) * (1 + st.s) + (ichN && fishN ? 0.06 * ichN / fishN : 0) * (0.5 + st.s);
            const pFin = st.s > 0.25 ? 0.012 * st.s : 0;
            const pFun = st.s > 0.4 ? 0.006 * st.s : 0;
            const r = Math.random();
            const t = r < pIch ? 'ich' : (r < pIch + pFin ? 'fin' : (r < pIch + pFin + pFun ? 'fungus' : null));
            if (t) { state.fishSick[key] = { t, sev: 0.15, d: state.simDay }; (state._sickNew = state._sickNew || []).push(sid); }
          }
        });
        // deaths (real mode only): take them out, and the body fouls the water until it is found
        dead.forEach(([key, t]) => {
          const sid = key.slice(0, key.lastIndexOf('_')); const sp = SPECIES.find(x => x.id === sid);
          removeIndividual(key);
          state.detritus = Math.min(100, (state.detritus || 0) + 2 + (sp?.bioLoad || 1));
          state.ammonia = Math.min(8, state.ammonia + 0.05 * (sp?.bioLoad || 1) / Math.max(1, (state.computed.netL || 60) / 60));
          (state._deaths = state._deaths || []).push({ sid, t });
        });
      }
      function flushHealth(asText) {
        const parts = [];
        const D = state._deaths || [], N = state._sickNew || [], C = state._cured || [];
        state._deaths = []; state._sickNew = []; state._cured = [];
        const nm = (sid) => loc(SPECIES.find(x => x.id === sid)?.name).split(' (')[0].split('（')[0];
        const group = (arr, f) => { const m = {}; arr.forEach(x => { const k = f(x); m[k] = (m[k] || 0) + 1; }); return Object.entries(m); };
        if (D.length) parts.push('🪦 ' + group(D, d => d.sid).map(([sid, n]) => L(`${nm(sid)} ${n}마리가 죽었어요`, `${n} ${nm(sid)} died`, `${nm(sid)} ${n}匹が死にました`)).join(', ') + L(' — 병을 오래 방치했어요', ' — the sickness went untreated too long', ' — 病気を長く放置しました'));
        if (N.length) parts.push('🤒 ' + group(N, x => x).map(([sid, n]) => L(`${nm(sid)} ${n}마리가 병에 걸렸어요`, `${n} ${nm(sid)} fell sick`, `${nm(sid)} ${n}匹が病気になりました`)).join(', '));
        if (C.length) parts.push('💚 ' + L(`${C.length}마리가 나았어요`, `${C.length} recovered`, `${C.length}匹が回復しました`));
        if (!parts.length) return '';
        const txt = parts.join('\\n');
        parts.forEach(t => { state.logs.unshift(`[Day ${state.simDay}] ${t}`); }); if (state.logs.length > 40) state.logs.length = 40;
        if (D.length) { syncEntitiesWithStock(); renderSelectionBar(); renderHomeStock(true); }
        calculateEcosystem(); updateAllDisplays();
        if (!asText) showToast(txt, D.length ? 'warn' : (N.length ? 'warn' : 'ok'));
        return txt;
      }
      // a small mark per sickness, drawn over the fish in its own (facing-right) frame
      function drawSickMarks(ctx, key, len, sick) {
        let x = 0; for (let i = 0; i < key.length; i++) x = (x * 31 + key.charCodeAt(i)) >>> 0;
        const r = () => ((x = (x * 1103515245 + 12345) >>> 0) / 4294967296);
        const k = Math.max(0.25, sick.sev);
        ctx.save();
        if (sick.t === 'ich') {             // white grains of salt over body and fins
          ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
          const n = Math.round(4 + k * 14);
          for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()); ctx.beginPath(); ctx.arc(Math.cos(a) * d * len * 0.42 - len * 0.05, Math.sin(a) * d * len * 0.15, Math.max(0.6, len * 0.022), 0, Math.PI * 2); ctx.fill(); }
        } else if (sick.t === 'fin') {      // frayed, reddened tail edge
          ctx.strokeStyle = `rgba(220, 38, 38, ${0.45 + k * 0.4})`; ctx.lineWidth = Math.max(0.8, len * 0.03);
          ctx.beginPath();
          for (let i = 0; i <= 6; i++) { const yy = (-0.22 + i * 0.073) * len; const xx = -len * (0.5 + (i % 2 ? 0.02 : 0.08 * k)); if (i) ctx.lineTo(xx, yy); else ctx.moveTo(xx, yy); }
          ctx.stroke();
        } else {                            // cotton tufts
          ctx.fillStyle = 'rgba(241, 245, 249, 0.85)';
          const n = Math.round(2 + k * 3);
          for (let i = 0; i < n; i++) { const cx = (r() - 0.6) * len * 0.6, cy = -len * (0.08 + r() * 0.08); for (let j = 0; j < 4; j++) { ctx.beginPath(); ctx.arc(cx + (r() - 0.5) * len * 0.08, cy + (r() - 0.5) * len * 0.06, Math.max(0.8, len * (0.03 + k * 0.03)), 0, Math.PI * 2); ctx.fill(); } }
        }
        ctx.restore();
      }

      // females of the showy species are plainer""")

# ---- daily hook & flushes
rep("""        for (let d = 0; d < extraDays; d++) breedDay();
""","""        for (let d = 0; d < extraDays; d++) { breedDay(); diseaseDay(); }
""")
rep("""        updateAllDisplays();
        flushBirths();
      }""","""        updateAllDisplays();
        flushBirths(); flushHealth();
      }""",2)
rep("""        { const bt = flushBirths(true); if (bt) parts.push(bt); }""","""        { const bt = flushBirths(true); if (bt) parts.push(bt); const ht = flushHealth(true); if (ht) parts.push(ht); }""")

# ---- breeding: sick fish don't spawn
rep("""        if ((env.stockingPct || 0) >= 130) out.push(L('수조가 과밀해요', 'the tank is overstocked', '過密です'));""","""        if ((env.stockingPct || 0) >= 130) out.push(L('수조가 과밀해요', 'the tank is overstocked', '過密です'));
        if (Object.keys(state.fishSick || {}).some(k => k.startsWith(sp.id + '_'))) out.push(L('병든 개체가 있어요', 'some are sick', '病気の個体がいます'));""")

# ---- drawing
rep("""          drawFishIllustration(ctx, fem ? femaleLook(ent.sp) : ent.sp, fishLen, fishLen * 3, ent.phase);
          ctx.restore();""","""          drawFishIllustration(ctx, fem ? femaleLook(ent.sp) : ent.sp, fishLen, fishLen * 3, ent.phase);
          { const sk = state.fishSick?.[ent.key]; if (sk) drawSickMarks(ctx, ent.key, fishLen, sk); }
          ctx.restore();""")
# ---- sick fish swim slowly
rep("""          const spd = ent.speed * (targetPellet ? 1 : nightSlow);""","""          const sk = state.fishSick?.[ent.key];
          const spd = ent.speed * (targetPellet ? 1 : nightSlow) * (sk ? 1 - 0.55 * Math.min(1, sk.sev) : 1);   // sick fish hang about and swim slowly""")

# ---- diagnostics: who is sick, how to treat; stress warning
rep("""        // breeding: which pairs can breed now, and what is stopping the others""","""        // sickness
        {
          const S = state.fishSick || {}, keys = Object.keys(S);
          if (keys.length) {
            const byT = {}; keys.forEach(k => { const x = S[k]; (byT[x.t] = byT[x.t] || []).push(x.sev); });
            const treated = (state.treatUntil || 0) >= state.simDay;
            Object.entries(byT).forEach(([tp, arr]) => {
              const worst = Math.max(...arr);
              const how = { ich: L('수온을 하루 1°C씩 28–30°C까지 올리고 백점병 약을 규정량 넣으세요(새우·달팽이는 약에 약하니 따로 옮기기)', 'raise the heat 1°C a day to 28–30°C and dose a white-spot remedy (move shrimp and snails out first)', '水温を1日1°Cずつ28–30°Cに上げ、白点病の薬を規定量（エビ・貝は別の容器へ）'),
                fin: L('환수로 수질을 먼저 잡고, 낫지 않으면 항균제로 약욕하세요', 'fix the water with water changes first; if it doesn\\'t heal, use an antibacterial bath', '換水で水質を整え、治らなければ抗菌剤で薬浴'),
                fungus: L('아픈 개체를 격리해 수생균 약으로 약욕하고 바닥을 청소하세요', 'move the sick fish to a hospital tank, treat for fungus, and clean the substrate', '病魚を隔離して水カビ用の薬で薬浴し、底床を掃除') }[tp];
              diagnostics.push({ level: worst >= 0.6 && !treated ? 'bad' : 'warn', text: L(`🤒 ${sickName(tp)} ${arr.length}마리${treated ? ' · 치료 중' : ''}. ${how}. 💊 치료 버튼으로 진행할 수 있어요.`, `🤒 ${sickName(tp)}: ${arr.length}${treated ? ' · being treated' : ''}. ${how}. Use 💊 Treat to do it.`, `🤒 ${sickName(tp)} ${arr.length}匹${treated ? ' · 治療中' : ''}。${how}。💊 治療ボタンで行えます。`) });
            });
            if (state.realMode && Math.max(...keys.map(k => S[k].sev)) >= 0.7) diagnostics.push({ level: 'bad', text: L('☠️ 현실 모드: 병이 깊은 개체가 있어요. 치료하지 않으면 며칠 안에 죽을 수 있어요.', '☠️ Real mode: some fish are seriously ill and may die within days without treatment.', '☠️ リアルモード：重い病気の個体がいます。治療しないと数日で死ぬことがあります。') });
          } else if (!isTankEmpty()) {
            const ts = tankStress();
            if (ts.s >= 0.35) diagnostics.push({ level: 'warn', text: L(`😰 물고기 스트레스가 높아 병에 걸리기 쉬워요(${ts.why.join('·')}). 원인을 먼저 해결하세요.`, `😰 Fish are stressed and likely to fall sick (${ts.why.join(', ')}). Fix the cause first.`, `😰 魚のストレスが高く病気になりやすい状態です（${ts.why.join('・')}）。原因を先に解決してください。`) });
          }
        }
        // breeding: which pairs can breed now, and what is stopping the others""")

# ---- status row
rep("""          if ((state.detritus || 0) >= 15) chem.push(""","""          { const nS = sickCount(); if (nS) chem.push(`🤒 <b class="${Object.values(state.fishSick).some(x => x.sev >= 0.6) ? 'bad' : 'warn'}">${nS}</b>`); }
          if ((state.detritus || 0) >= 15) chem.push(""")

# ---- treat button
rep("""        <button id="btnBacteria" class="ta-btn" type="button">🧪 박테리아</button>""","""        <button id="btnBacteria" class="ta-btn" type="button">🧪 박테리아</button>
        <button id="btnTreat" class="ta-btn has-trim" type="button" hidden>💊 치료</button>""")
rep("""        document.getElementById('btnBacteria').textContent = L('🧪 박테리아', '🧪 Bacteria', '🧪 バクテリア');""","""        document.getElementById('btnBacteria').textContent = L('🧪 박테리아', '🧪 Bacteria', '🧪 バクテリア');
        {
          const bt = document.getElementById('btnTreat'); const n = sickCount();
          bt.hidden = !n;
          bt.textContent = (state.treatUntil || 0) >= state.simDay ? L(`💊 치료 중`, '💊 Treating', '💊 治療中') : L(`💊 치료 ${n}`, `💊 Treat ${n}`, `💊 治療 ${n}`);
          bt.title = L('아픈 물고기 치료하기', 'Treat the sick fish', '病魚を治療する');
        }""")
rep("""        document.getElementById('btnFilterClean').addEventListener('click', () => {""","""        document.getElementById('btnTreat').addEventListener('click', () => {
          const S = state.fishSick || {}; const types = [...new Set(Object.values(S).map(x => x.t))];
          if (!types.length) return;
          const prev = { treatUntil: state.treatUntil };
          state.treatUntil = state.simDay + 5;
          calculateEcosystem(); updateAllDisplays();
          const steps = types.map(tp => ({ ich: L('백점병: 수온을 천천히 28–30°C로 올리고 약을 넣음', 'white spot: heat raised slowly to 28–30°C plus remedy', '白点病：水温をゆっくり28–30°Cに上げて投薬'), fin: L('지느러미 썩음병: 환수 후 항균제 약욕', 'fin rot: water change, then antibacterial bath', '尾ぐされ病：換水後に抗菌剤で薬浴'), fungus: L('솜털병: 격리 후 수생균 약욕', 'fungus: isolated and treated for fungus', '水カビ病：隔離して薬浴') }[tp]));
          showToast(L(`💊 5일 동안 치료해요 · ${steps.join(' / ')}. 실제로는 약 설명서를 따르고, 새우·달팽이·수초가 있으면 격리 수조에서 하세요. (게임용 단순 모델이며 진단이 아니에요)`,
            `💊 Treating for 5 days · ${steps.join(' / ')}. In a real tank follow the label, and treat in a hospital tank if you keep shrimp, snails or plants. (A simple game model, not a diagnosis)`,
            `💊 5日間治療します · ${steps.join(' / ')}。実際は薬の説明書に従い、エビ・貝・水草がいる場合は隔離水槽で。（ゲーム用の簡易モデルで診断ではありません）`), 'ok', { label: L('되돌리기', 'Undo', '元に戻す'), fn: () => { Object.assign(state, prev); calculateEcosystem(); updateAllDisplays(); } });
        });
        document.getElementById('btnFilterClean').addEventListener('click', () => {""")

# ---- real-mode toggle
rep("""        <button id="btnBreeding" class="rt-toggle" type="button"></button>
""","""        <button id="btnBreeding" class="rt-toggle" type="button"></button>
        <button id="btnRealMode" class="rt-toggle" type="button"></button>
""")
rep("""        document.getElementById('btnBreeding').classList.toggle('off', state.breeding === false);
""","""        document.getElementById('btnBreeding').classList.toggle('off', state.breeding === false);
        document.getElementById('btnRealMode').textContent = state.realMode
          ? L('☠️ 현실 모드 켜짐 · 병을 오래 방치하면 죽을 수 있어요', '☠️ Real mode on · fish left sick too long can die', '☠️ リアルモード オン · 病気を放置すると死ぬことがあります')
          : L('🛡️ 현실 모드 꺼짐 · 병이 깊어져도 죽지 않아요', '🛡️ Real mode off · sick fish never die', '🛡️ リアルモード オフ · 病気が重くても死にません');
        document.getElementById('btnRealMode').classList.toggle('off', !state.realMode);
""")
rep("""        document.getElementById('btnBreeding').addEventListener('click', () => {""","""        document.getElementById('btnRealMode').addEventListener('click', () => {
          state.realMode = !state.realMode;
          calculateEcosystem(); updateAllDisplays();
          showToast(state.realMode ? L('☠️ 현실 모드를 켰어요. 아픈 물고기를 오래 두면 죽을 수 있어요 (꺼 두면 죽지 않아요)', '☠️ Real mode on. Sick fish left untreated can die (turn it off and they never do)', '☠️ リアルモードをオンにしました。病気を放置すると死ぬことがあります') : L('🛡️ 현실 모드를 껐어요. 병이 깊어져도 죽지 않아요', '🛡️ Real mode off. Sick fish won\\'t die', '🛡️ リアルモードをオフにしました。死ぬことはありません'), state.realMode ? 'warn' : 'ok');
        });
        document.getElementById('btnBreeding').addEventListener('click', () => {""")

# ---- save / Day 1 / resets
rep("fishSex: state.fishSex, fishBorn: state.fishBorn, breeding: state.breeding, realTime:","fishSex: state.fishSex, fishBorn: state.fishBorn, breeding: state.breeding, fishSick: state.fishSick, realMode: state.realMode, treatUntil: state.treatUntil, realTime:")
rep("""'detritus', 'stockCounts', 'fishSex', 'fishBorn'];""","""'detritus', 'stockCounts', 'fishSex', 'fishBorn', 'fishSick', 'treatUntil'];""")
rep("""          state.fishBorn = {};
          Object.keys(state.fishAge || {}).forEach(k => { state.fishAge[k] = 0; });""","""          state.fishBorn = {}; state.fishSick = {}; state.treatUntil = 0;
          Object.keys(state.fishAge || {}).forEach(k => { state.fishAge[k] = 0; });""")
rep("""        state.fishAge = {}; state.fishSex = {}; state.fishBorn = {};
        state.filterClog = 0;""","""        state.fishAge = {}; state.fishSex = {}; state.fishBorn = {}; state.fishSick = {}; state.treatUntil = 0;
        state.filterClog = 0;""")
rep("""        state.fishSex = {}; state.fishBorn = {};
""","""        state.fishSex = {}; state.fishBorn = {}; state.fishSick = {}; state.treatUntil = 0;
""")
rep("""'stockCounts', 'fishAge', 'fishSex', 'fishBorn',""","""'stockCounts', 'fishAge', 'fishSex', 'fishBorn', 'fishSick', 'treatUntil',""")
open(p,'w').write(s)
print('ok')
