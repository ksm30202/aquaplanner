// r199: plakat betta + two puffers; the male-betta rule covers every male betta.  node r199test.js $S $R
const { chromium } = require('playwright'); const [S, R] = process.argv.slice(2); const fs = require('fs');
(async () => { const b = await chromium.launch(); const Rs = []; const ok = (n, c, i = '') => Rs.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  const c = await b.newContext({ viewport: { width: 390, height: 820 } }); await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto('file://' + S + '/sitec/site3/index.html?lang=ko'); await p.waitForTimeout(1500);
  const comp = (stock, id) => p.evaluate(([stock, id]) => { for (const k of Object.keys(__S.stockCounts)) __S.stockCounts[k] = 0; Object.assign(__S.stockCounts, stock); __R(); return (__compat(SPECIES.find(s => s.id === id)).reasons || []).map(x => x.level + ':' + x.text); }, [stock, id]);
  let r = await comp({ tr_betta: 1 }, 'tr_betta_plakat');
  ok('adding a plakat male to a tank with a halfmoon male is flagged: male bettas fight', r.some(x => /^bad:.*수컷 베타끼리/.test(x)), JSON.stringify(r));
  r = await comp({ tr_betta_plakat: 1 }, 'tr_betta');
  ok('…and the other way round', r.some(x => /^bad:.*수컷 베타끼리/.test(x)), JSON.stringify(r));
  r = await comp({ tr_betta_plakat: 1 }, 'tr_betta_plakat');
  ok('a second plakat male is flagged', r.some(x => /^bad:.*수컷 베타끼리/.test(x)), JSON.stringify(r));
  r = await comp({ tr_neon: 8 }, 'tr_betta_plakat');
  ok('a plakat alone with neon tetras gets no male-betta warning', !r.some(x => /수컷 베타끼리|경쟁자/.test(x)), JSON.stringify(r));
  r = await comp({ tr_guppy: 4 }, 'tr_betta_plakat'); const r2 = await comp({ tr_betta_plakat: 1 }, 'tr_guppy');
  ok('plakat and guppies: rival warning both ways', r.some(x => /^warn:.*경쟁자/.test(x)) && r2.some(x => /^warn:.*경쟁자/.test(x)), JSON.stringify([r, r2]));
  r = await comp({ tr_betta: 1 }, 'tr_neon');
  ok('the halfmoon rule is unchanged: a lone halfmoon does not flag neon tetras as rivals', !r.some(x => /경쟁자/.test(x)), JSON.stringify(r));
  for (const id of ['tr_redeye_puffer', 'tr_amazon_puffer']) { r = await comp({ sh_cherry: 6 }, id); const r3 = await comp({ [id]: 1 }, 'sh_cherry'); const r4 = await comp({ [id]: 1 }, 'tr_guppy');
    ok(`${id}: eats shrimp (both ways) and nips the fins of guppies`, r.some(x => /^bad/.test(x)) && r3.some(x => /^bad:.*복어/.test(x)) && r4.some(x => /^(warn|bad)/.test(x)), JSON.stringify([r, r3, r4]).slice(0, 400)); }
  const d = await p.evaluate(() => ['tr_betta_plakat', 'tr_redeye_puffer', 'tr_amazon_puffer'].map(id => { const sp = SPECIES.find(s => s.id === id); const c = document.createElement('canvas'); c.width = 300; c.height = 190; const x = c.getContext('2d'); x.save(); x.translate(150, 95); __dfi(x, sp, 250, 150, 0); x.restore(); const im = x.getImageData(0, 0, 300, 190).data; let n = 0; for (let i = 3; i < im.length; i += 4) if (im[i] > 40) n++; return [id, n, sp.name.en]; }));
  ok('all three draw (a few thousand painted pixels each)', d.every(x => x[1] > 3000), JSON.stringify(d));
  const pl = await p.evaluate(() => { const m = (id) => { const sp = SPECIES.find(s => s.id === id); const c = document.createElement('canvas'); c.width = 400; c.height = 260; const x = c.getContext('2d'); x.save(); x.translate(200, 130); __dfi(x, sp, 340, 200, 0); x.restore(); const im = x.getImageData(0, 0, 400, 260).data; let n = 0; for (let i = 3; i < im.length; i += 4) if (im[i] > 40) n++; return n; }; return [m('tr_betta'), m('tr_betta_plakat')]; });
  ok('the plakat has clearly less finnage than the halfmoon', pl[1] < pl[0] * 0.8, JSON.stringify(pl));
  for (const [lang, f] of [['ko', 'guide.html'], ['en', 'en/guide.html'], ['ja', 'ja/guide.html']]) { const g = fs.readFileSync(R + '/' + f, 'utf8');
    ok(`${lang} guide: three new cards, 113 tropical, 316 in all, 213 animals stated`, ['tr_betta_plakat', 'tr_redeye_puffer', 'tr_amazon_puffer'].every(id => g.includes(`id="${id}"`) && fs.existsSync(`${R}/img/${id}.jpg`)) && /data-cat="tropical">[^<]*<small>113</.test(g) && /data-cat="all">[^<]*<small>316</.test(g) && /213(종|種| animals)/.test(g) && !/210(종|種| animals)/.test(g) && (g.match(/class="card g"/g) || []).length === 316); }
  await p.evaluate(() => { __apply('beginner_betta', true); __R(); }); await p.waitForTimeout(400); const pr = await p.evaluate(() => (__S.computed.diagnostics || []).filter(x => x.level === 'bad').map(x => x.text));
  ok('the beginner betta setup still has no "bad" diagnosis', pr.length === 0, JSON.stringify(pr));
  ok('no page errors', errs.length === 0, errs.join('|').slice(0, 300));
  console.log(Rs.filter(x => x.startsWith('FAIL')).join('\n')); console.log(`r199test pass=${Rs.filter(x => x.startsWith('PASS')).length} fail=${Rs.filter(x => x.startsWith('FAIL')).length}`); await b.close(); })();
