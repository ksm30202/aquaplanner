p = '/home/user/aquaplanner/index.html'
s = open(p, encoding='utf-8').read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:70])
    s = s.replace(a, b)

# --- tone classifier: one clear word for a photo, the set of words a drawing may pass for
old_start = s.index("      // body colour in three plain words;")
old_end = s.index("      function findPattern(us, vs, ls, bestN, u0, len, v0, dep) {")
s = s[:old_start] + """      // body colour in three plain words. A photo gets one word, and only when the reading is clear (light and white balance differ a lot);
      // a drawing gets every word it could pass for, so an in-between species is never counted as a miss.
      function findHsl(c) {
        const [r, g, b] = c, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = r * 0.3 + g * 0.59 + b * 0.11, sat = mx ? (mx - mn) / mx : 0;
        let h = 0; if (mx > mn) { h = (mx === r ? ((g - b) / (mx - mn)) % 6 : mx === g ? (b - r) / (mx - mn) + 2 : (r - g) / (mx - mn) + 4) * 60; if (h < 0) h += 360; }
        return { h, sat, l, warm: h >= 10 && h <= 80 };
      }
      function findTone(c) {
        if (!c) return null;
        const { sat, l, warm } = findHsl(c);
        if (sat >= 0.33 && warm && l >= 60) return 'y';
        if (l < 90) return 'k';
        if (sat < 0.13 && l >= 120) return 's';
        return null;
      }
      function findToneSet(c) {
        if (!c) return '';
        const { sat, l, warm } = findHsl(c);
        return (sat < 0.17 && l >= 130 ? 's' : '') + (sat >= 0.27 && warm ? 'y' : '') + (l < 125 ? 'k' : '');
      }
""" + s[old_end:]

# --- species tone from its own drawing, cached with the ratio
rep("""      const FIND_RATIO = {};
      function findRatioOf(id) {
        if (FIND_RATIO[id] !== undefined) return FIND_RATIO[id];
        let r = null;""",
"""      const FIND_RATIO = {}, FIND_TONES = {};
      const findTonesOf = (id) => { findRatioOf(id); return FIND_TONES[id] || ''; };
      function findRatioOf(id) {
        if (FIND_RATIO[id] !== undefined) return FIND_RATIO[id];
        let r = null;""")
rep("""const a = findAnalyze(c); if (a.ok) r = a.ratio; } catch (_) {}
        return (FIND_RATIO[id] = r);""",
"""const a = findAnalyze(c); if (a.ok) { r = a.ratio; FIND_TONES[id] = findToneSet(a.col); } } catch (_) {}
        return (FIND_RATIO[id] = r);""")

# --- question for the body colour
rep("""        { k: 'size', name: () => L('잡은 크기',""",
"""        { k: 'col', name: () => L('몸 색', 'Body colour', '体の色'), opts: [['s', () => L('은빛·흰빛', 'Silvery, pale', '銀色・白っぽい')], ['y', () => L('누런빛·갈색', 'Yellowish, brown', '黄色っぽい・茶色')], ['k', () => L('검은빛·어두운 색', 'Dark, blackish', '黒っぽい・暗い色')]] },
        { k: 'size', name: () => L('잡은 크기',""")

# --- score with reasons
a0 = s.index("      function findScore(id, q) {")
a1 = s.index("      // ---- photo analysis on the device")
s = s[:a0] + """      function findScore(id, q) {
        const t = FIND_TRAIT[id] || ['', '', '', ''], sp = SPECIES.find(x => x.id === id) || {}; let n = 0, m = 0, out = false; const why = [];
        const add = (k, ok) => { m++; if (ok) n++; why.push([k, ok]); };
        // body proportion read from the photo; the drawings show spread fins, which make them about 1.4 times deeper than the body alone
        if (q.ratio) { const r0 = findRatioOf(id); add('ratio', !!r0 && Math.abs(Math.log(q.ratio / (r0 * 1.4))) < Math.log(1.3)); }
        if (q.pat) add('pat', t[1].includes(q.pat));
        if (q.col) { const ts = findTonesOf(id); add('col', !ts || ts.includes(q.col)); }
        if (q.barb) add('barb', t[0].includes(q.barb));
        if (q.size) { const z = sp.sizeCm || 10, lo = { s: 0, m: 5.4, l: 10.8 }[q.size], hi = { s: 15, m: 30, l: 999 }[q.size]; add('size', z >= lo && z <= hi); }
        if (q.hab) add('hab', t[2].includes(q.hab));
        if (q.sys) { const ok = !t[3] || t[3].includes(q.sys); add('sys', ok); if (!ok) out = true; }
        return { n, m, out, why };
      }
      const FIND_WHY = { ratio: () => L('체형', 'Shape', '体形'), pat: () => L('무늬', 'Pattern', '模様'), col: () => L('몸 색', 'Colour', '体色'), barb: () => L('수염', 'Barbels', 'ひげ'), size: () => L('크기', 'Size', '大きさ'), hab: () => L('잡은 곳', 'Habitat', '場所'), sys: () => L('수계', 'River', '水系') };
""" + s[a1:]

# --- card: reasons row
rep("""                <div class="fc-key">${k[li] || ''}</div><div class="fc-meta">""",
"""                ${r.m ? `<div class="fc-why" aria-label="${L('맞는 항목과 다른 항목', 'What fits and what does not', '合う項目と違う項目')}">${r.why.map(([wk, ok]) => `<span class="${ok ? 'ok' : 'no'}" data-why="${wk}">${ok ? '✓' : '✗'} ${FIND_WHY[wk]()}</span>`).join('')}</div>` : ''}
                <div class="fc-key">${k[li] || ''}</div><div class="fc-meta">""")

# --- analysis line: show the colour read
rep("""${an.pat ? ` · ${L('무늬', 'pattern', '模様')}: ${FIND_QS[1].opts.find(o => o[0] === an.pat)[1]()}` : ''}.""",
"""${an.pat ? ` · ${L('무늬', 'pattern', '模様')}: ${FIND_QS.find(x => x.k === 'pat').opts.find(o => o[0] === an.pat)[1]()}` : ''}${an.tone ? ` · ${L('몸 색', 'colour', '体色')}: ${FIND_QS.find(x => x.k === 'col').opts.find(o => o[0] === an.tone)[1]()}` : ''}.""")

# --- auto-fill and clearing
rep("""            if (findState.autoPat) { delete findState.q.pat; findState.autoPat = false; }   // what an earlier reading filled in does not outlive it
            if (a.ok) { findState.q.ratio = a.ratio; if (a.pat && (!findState.q.pat || findState.autoPat)) { findState.q.pat = a.pat; findState.autoPat = true; } } else delete findState.q.ratio;""",
"""            if (findState.autoPat) { delete findState.q.pat; findState.autoPat = false; }   // what an earlier reading filled in does not outlive it
            if (findState.autoCol) { delete findState.q.col; findState.autoCol = false; }
            if (a.ok) { findState.q.ratio = a.ratio; if (a.pat && !findState.q.pat) { findState.q.pat = a.pat; findState.autoPat = true; } if (a.tone && !findState.q.col) { findState.q.col = a.tone; findState.autoCol = true; } } else delete findState.q.ratio;""")
rep("""delete findState.q.ratio; if (findState.autoPat) { delete findState.q.pat; findState.autoPat = false; } renderFind(); return; }""",
"""delete findState.q.ratio; if (findState.autoPat) { delete findState.q.pat; findState.autoPat = false; } if (findState.autoCol) { delete findState.q.col; findState.autoCol = false; } renderFind(); return; }""")
rep("""if (k === 'pat') findState.autoPat = false; if (findState.q[k] === v)""",
"""if (k === 'pat') findState.autoPat = false; if (k === 'col') findState.autoCol = false; if (findState.q[k] === v)""")

# --- styles
rep("""    .find-tag { display: inline-block;""",
"""    .fc-why { display: flex; flex-wrap: wrap; gap: 4px; margin: 4px 0 2px; }
    .fc-why span { padding: 1px 6px; border-radius: 6px; font-size: 11px; font-weight: 600; white-space: nowrap; }
    .fc-why .ok { background: rgba(45, 212, 191, 0.16); color: #5eead4; }
    .fc-why .no { background: rgba(148, 163, 184, 0.16); color: #94a3b8; text-decoration: line-through; text-decoration-color: rgba(148, 163, 184, 0.6); }
    :root[data-theme="light"] .fc-why .ok { color: #115e59; }
    :root[data-theme="light"] .fc-why .no { color: #64748b; }
    .find-tag { display: inline-block;""")
open(p, 'w', encoding='utf-8').write(s)
print('ok')
