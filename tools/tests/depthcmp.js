const { chromium } = require('playwright'); const fs = require('fs'); const S = process.argv[2];
(async () => { const b = await chromium.launch(); const p = await b.newPage();
  await p.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
  await p.goto('file://' + S + '/sitec/site3/index.html'); await p.waitForTimeout(1500);
  const cur = await p.evaluate(() => { const o = {}; __SP.forEach(sp => { const pr = Object.assign({}, __FP[sp.shape] || {}, sp.prof || {}); o[sp.id] = [sp.shape, pr.depth ?? null, !!__FP[sp.shape]]; }); return o; });
  const fix = { tr_kribensis: 0.30, tr_neon: 0.26, tr_sparkling_gourami: 0.30, tr_gold_barb: 0.34, tr_guppy: 0.24, kr_crucian: 0.39, tr_redeye_puffer: 0.40, tr_cardinal: 0.27, tr_betta: 0.29, tr_black_molly: 0.30, kr_true_squalidus: 0.21, tr_swordtail: 0.28 };
  const rows = [];
  for (const f of ['d0', 'd1', 'd2']) for (const l of fs.readFileSync(`${S}/audit/depth_${f}.tsv`, 'utf8').split('\n').slice(1)) { const c = l.split('\t'); if (c.length < 7 || !cur[c[0]]) continue;
    const bd = fix[c[0]] ?? parseFloat(c[1]); rows.push([c[0], cur[c[0]][0], cur[c[0]][1], bd, parseFloat(c[2]), parseFloat(c[3]), parseFloat(c[4]), c[5], c[6], cur[c[0]][2]]); }
  fs.writeFileSync(S + '/audit/depth_all.json', JSON.stringify(rows));
  const by = {}; rows.forEach(r => { (by[r[1]] = by[r[1]] || []).push(r); });
  for (const k in by) { const a = by[k]; console.log(k.padEnd(13), 'n=' + a.length, 'bony=' + a[0][9], a.map(r => `${r[0].replace(/^(kr|tr|wn)_/, '')}:${r[2]}→${r[3]}`).join('  ')); }
  await b.close(); })();
