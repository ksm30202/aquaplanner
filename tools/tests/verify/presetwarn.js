const { chromium } = require('playwright'); const root = process.argv[2];
(async () => { const b = await chromium.launch(); const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_autosave', '0'); });
  await p.goto('file://' + root + '/sitev/site3/index.html?lang=ko'); await p.waitForTimeout(900);
  const r = await p.evaluate(() => { const out = []; document.querySelector('[data-start="close"]')?.click();
    const list = ['starter', 'starter_live', 'beginner', 'beginner_betta', 'intermediate', 'intermediate_angel', 'intermediate_guppy', 'advanced', 'advanced_apisto', 'advanced_wildbetta', 'advanced_monster', 'n_pond', 'n_bitterling', 'n_stream', 'n_mandarin', 'b_amazon', 'b_peat', 'b_wafrica', 'b_malawi', 'b_rapids', 't_starter', 't_beginner', 't_intermediate', 't_advanced', 'filter', 'flow', 'air', 'heat', 'light', 'all', 'plants', 'hard', 'wood', 'stone', 'decor', 'bio', 'fg', 'mg', 'bg', 'fl', 'turtle', 'native', 'world_native', 'tropical', 'axolotl', 'shrimp'];
    for (const id of [...new Set(list)]) { try { __apply(id, true); __R(); } catch (e) { out.push(id + ' ERR ' + e.message); continue; }
      const w = (__TP.find(x => x.id === __S.tankPresetId) || {}).w; const hits = [];
      for (const k of Object.keys(__S.stockCounts || {})) { if (!__S.stockCounts[k]) continue; const sp = __SP.find(x => x.id === k); if (!sp) continue; const c = __compat(sp); c.reasons.filter(x => /수조가 작음/.test(x.text)).forEach(x => hits.push(k + ':' + x.level + ':' + x.text)); }
      out.push(id + ' w=' + w + ' ' + (hits.join(' ; ') || '-')); }
    return out; });
  console.log(r.join('\n')); console.log('errs', errs.length, errs.slice(0, 2).join('|')); await b.close(); })();
