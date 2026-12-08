const { chromium } = require('playwright'); const fs = require('fs'); const S = process.argv[2];
(async () => { const b = await chromium.launch(); const p = await b.newPage();
  await p.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
  await p.goto('file://' + S + '/sitec/site3/index.html'); await p.waitForTimeout(1500);
  const meas = new Set(JSON.parse(fs.readFileSync(S + '/audit/depth_all.json')).map(r => r[0]));
  const cur = await p.evaluate(() => __SP.filter(sp => __FP[sp.shape]).map(sp => [sp.id, sp.shape, (Object.assign({}, __FP[sp.shape], sp.prof || {})).depth, sp.prof && sp.prof.depth != null, sp.name || sp.ko || '']));
  const by = {}; cur.filter(c => !meas.has(c[0])).forEach(c => (by[c[1]] = by[c[1]] || []).push(`${c[0]}:${c[2]}${c[3] ? '*' : ''}`));
  for (const k in by) console.log(k.padEnd(12), by[k].join(' '));
  await b.close(); })();
