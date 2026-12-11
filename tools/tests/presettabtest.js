// r235: setups list — a level picked on the fish tab must not empty the other tabs (they have no level buttons)
const { chromium, devices } = require('playwright'); const path = require('path');
const S = process.argv[2], ROOT = /site/.test(process.argv[3] || '') ? process.argv[3] : path.join(S, 'sitec', 'site3'); // the repo copy has no test hooks
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };
(async () => { const b = await chromium.launch();
  for (const lang of ['ko', 'en', 'ja']) {
    const c = await b.newContext({ ...devices['Pixel 5'] }); await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
    const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('file://' + path.join(ROOT, 'index.html') + '?lang=' + lang); await p.waitForTimeout(1300);
    await p.click('[data-ex="presets"]'); await p.waitForTimeout(500);
    // categories are picked the way a person does: open the dropdown, then tap an option; the list closes and the button shows the pick
    const pick = async (g) => { await p.click('[data-ps-combo]'); await p.waitForTimeout(150); await p.click(`.ps-combo-opt[data-preset-group="${g}"]`); await p.waitForTimeout(250);
      const st = await p.evaluate((g) => ({ open: document.querySelector('.ps-groups').classList.contains('open'), label: document.querySelector('[data-ps-combo]').textContent, act: document.querySelector('.ps-combo-opt.active')?.dataset.presetGroup }), g);
      ok(!st.open && st.act === g, `${lang}: picking ${g} in the dropdown closes it and marks ${g} (${JSON.stringify(st)})`); };
    const totals = await p.evaluate(() => { const o = {}; window.__PRE.forEach(x => { const g = x.group || 'fish'; o[g] = (o[g] || 0) + 1; }); return o; });
    const cards = () => p.evaluate(() => [...document.querySelectorAll('#presetBody [data-preset-apply]')].map(b => b.dataset.presetApply));
    const stars = () => p.evaluate(() => [...document.querySelectorAll('#presetBody [data-preset-apply]')].map(b => window.__PRE.find(x => x.id === b.dataset.presetApply).stars));
    ok((await cards()).length === totals.fish, `${lang}: fish tab lists all ${totals.fish}`);
    for (const lv of [1, 2, 3, 4, 0]) {
      await p.click(`[data-preset-level="${lv}"]`); await p.waitForTimeout(250);
      const st = await stars(); ok(st.length > 0 && st.every(s => !lv || s === lv), `${lang}: level ${lv} shows only that level (${st.join('')})`);
      for (const g of ['native', 'world', 'biotope', 'turtle']) {
        await pick(g);
        const n = (await cards()).length;
        ok(n === totals[g] && n > 0, `${lang}: after level ${lv}, the ${g} tab lists all its ${totals[g]} setups (got ${n})`);
        ok(await p.evaluate(() => !document.querySelector('#presetBody .ps-levels')), `${lang}: the ${g} tab has no level buttons`);
      }
      await pick('fish');
      const back = await stars(); const active = await p.evaluate(() => document.querySelector('#presetBody [data-preset-level].active, #presetBody [data-preset-level].btn-teal')?.dataset.presetLevel);
      ok(back.every(s => !lv || s === lv) && String(active) === String(lv), `${lang}: back on the fish tab the level ${lv} is still picked (${active})`);
    }
    // the turtle tab, opened straight from the start card after a level was picked
    await p.click('[data-preset-level="3"]'); await p.waitForTimeout(200);
    await p.click('[data-preset-close]'); await p.waitForTimeout(300);
    await p.evaluate(() => { const b = document.querySelector('[data-start="turtle"], [data-act="turtle"]'); if (b) b.click(); }); await p.waitForTimeout(400);
    const open = await p.evaluate(() => document.getElementById('presetModal').classList.contains('open'));
    if (open) { const n = (await cards()).length; ok(n === totals.turtle, `${lang}: turtle setups opened from the start card list all ${totals.turtle} (got ${n})`); }
    ok(errs.length === 0, `${lang}: no page errors ` + errs.join(';'));
    await c.close();
  }
  console.log(`presettabtest pass=${pass} fail=${fail}`); await b.close(); process.exit(fail ? 1 : 0);
})();
