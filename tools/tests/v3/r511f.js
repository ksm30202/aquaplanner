process.env.SJ_HOME = 'simple';
// "apply recommended conditions": what the plan promises against what is left once applied, every species. node r511f.js <preset> [part parts]
const [, , PR = 'beginner', PART = 0, PARTS = 1] = process.argv;
const { chromium } = require('playwright');
const attach = require('./serve.js');
(async () => {
  const b = await chromium.launch();
  setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 114000).unref();
  const c = await b.newContext({ viewport: { width: 390, height: 780 }, serviceWorkers: 'block' });
  await attach(c);
  const p = await c.newPage();
  let bad = 0; p.on('pageerror', e => { bad++; console.log('BAD err', e.message.slice(0, 200)); });
  await p.goto('http://sj.test/'); await p.waitForTimeout(1500);
  const ids = await p.evaluate(() => __SJ.SPECIES.map(s => s.id));
  const rows = [];
  for (const id of ids.filter((x, i) => i % +PARTS === +PART)) {
    const r = await p.evaluate(([PR, id]) => {
      const S = __SJ, s = S.state, sp = S.SPECIES.find(x => x.id === id);
      document.querySelectorAll('.modal-backdrop.open').forEach(m => m.classList.remove('open'));
      S.applySetupPreset(PR, true);
      s.stockCounts[id] = (s.stockCounts[id] || 0) + 1; S.recalcAndRenderAll(true);
      const now = () => S.checkSpeciesCompat(sp, { forAdd: false }).reasons.filter(r => r.level !== 'info').map(r => r.text);
      const before = now();
      S.openDetailModal('fish', id);
      const out = [];
      const plans = [...document.querySelectorAll('#detailModal .fix-plan')];
      for (let i = 0; i < plans.length; i++) {
        // each plan is tried from the same starting tank
        if (i > 0) { S.applySetupPreset(PR, true); s.stockCounts[id] = (s.stockCounts[id] || 0) + 1; S.recalcAndRenderAll(true); S.openDetailModal('fish', id); }
        const pl = [...document.querySelectorAll('#detailModal .fix-plan')][i]; if (!pl) continue;
        const note = pl.querySelector('.fix-note').innerText.trim();
        const mode = pl.querySelector('.fix-apply').dataset.fixMode;
        const promisesClear = /모두 사라져요/.test(note);
        const promised = promisesClear ? [] : note.replace(/^적용해도 남는 문제:\s*/, '').split(' · ').map(x => x.trim()).filter(Boolean);
        pl.querySelector('.fix-apply').click();
        const after = now();
        const pj = promisesClear ? '' : note.replace(/^적용해도 남는 문제:\s*/, '').trim(), aj = after.join(' · ');
        const extra = pj === aj ? [] : after.filter(t => !pj.includes(t));
        const gone = pj === aj ? [] : (after.every(t => pj.includes(t)) && pj.length > aj.length ? [pj] : []);
        if (extra.length || gone.length) out.push({ mode, note: note.slice(0, 70), extra: extra.map(t => t.slice(0, 70)), gone: gone.map(t => t.slice(0, 60)) });
      }
      return { id, before: before.length, plans: plans.length, out };
    }, [PR, id]);
    rows.push(r);
  }
  const withPlan = rows.filter(r => r.plans).length, wrong = rows.filter(r => r.out.length);
  console.log(`${PR} part ${PART}/${PARTS}: ${rows.length} species, ${withPlan} with a plan, promise broken: ${wrong.length}`);
  const seen = new Set();
  for (const r of wrong) for (const o of r.out) { const k = (o.extra[0] || o.gone[0] || '').replace(/\d+(\.\d+)?/g, '#') + o.mode; if (seen.has(k)) continue; seen.add(k); console.log(`   ${r.id} [${o.mode}] said "${o.note}" → still: ${o.extra.join(' | ') || '-'}${o.gone.length ? '  (said would stay but gone: ' + o.gone.join(' | ') + ')' : ''}`); }
  bad += wrong.length;
  console.log('r511f', PR, bad, 'bad');
  await b.close();
})().catch(e => { console.log('STOP', e.message.slice(0, 300)); process.exit(1); });
