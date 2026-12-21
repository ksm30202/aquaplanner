const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); await attach(ctx);
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 150)));
  for (const lang of ['ko', 'en', 'ja']) {
    await p.goto(`http://sj.test/${lang === 'ko' ? '' : lang + '/'}`); await p.waitForTimeout(2000);
    const groups = await p.evaluate(() => window.__SJ.PRESET_GROUPS.map(g => g.id));
    const out = []; let total = 0;
    for (const g of groups) {
      const ids = await p.evaluate((g) => window.__SJ.SETUP_PRESETS.filter(x => (x.group || 'fish') === g).map(x => x.id), g);
      for (const id of ids) { total++;
        const e0 = errs.length;
        // through the UI: open the modal on this group and press the apply button
        const r = await p.evaluate(async ([g, id]) => {
          const SJ = window.__SJ; SJ.presetGroup = g; SJ.presetLevel = 0; SJ.presetSize = ''; SJ.presetQuery = '';
          document.querySelectorAll('.modal-backdrop.open').forEach(m => m.classList.remove('open'));
          SJ.openPresetModal(); await new Promise(r => setTimeout(r, 60));
          const btn = document.querySelector(`#presetModal [data-preset-apply="${id}"]`);
          if (!btn) return { id, err: 'no apply button in modal' };
          btn.click(); await new Promise(r => setTimeout(r, 150));
          const s = SJ.state, c = s.computed || {};
          const fish = Object.values(s.stockCounts).reduce((a, n) => a + n, 0);
          const d = (c.diagnostics || []).filter(x => x.level === 'bad').map(x => x.text.slice(0, 80));
          return { id, fish, bad: d, modalOpen: document.getElementById('presetModal').classList.contains('open'), stockPct: c.stockingPct };
        }, [g, id]);
        if (errs.length > e0) r.err = errs.slice(e0).join(' | ');
        if (r.err || r.bad?.length || !r.fish || r.stockPct > 100) out.push(JSON.stringify(r));
      }
    }
    console.log(lang, 'presets', total, 'problems', out.length); out.slice(0, 15).forEach(x => console.log('  ', x));
  }
  console.log('pageerrors', errs.length, errs.slice(0, 5)); await b.close(); })();
