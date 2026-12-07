const { chromium } = require('playwright'); const S = process.argv[2]; const fs = require('fs');
(async () => { const b = await chromium.launch(); const p = await b.newPage(); await p.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
  await p.goto('file://' + S + '/sitec/site3/index.html'); await p.waitForTimeout(1500);
  const dir0 = process.argv[3] || (S + '/fishref/ph'); const files = fs.readdirSync(dir0).filter(f => /_0\.jpg$|\.png$/.test(f)).slice(0, 60); const out = [];
  for (const f of files) { const d = 'data:image/' + (/png$/.test(f) ? 'png' : 'jpeg') + ';base64,' + fs.readFileSync(dir0 + '/' + f).toString('base64');
    const r = await p.evaluate(async (d) => { const im = new Image(); im.src = d; await im.decode(); const a = __fa(im); return a.ok ? a.ratio.toFixed(1) + (a.pat || '-') + '[' + [a.sB, a.sS, a.sD, a.flips].join(',') + ']' : 'X' + (a.why ? '(' + a.ratio.toFixed(1) + ',' + a.fill + ',' + a.onEdge + ')' : ''); }, d); out.push(f.replace('_0.jpg', '').replace('tr_', '') + ':' + r); }
  console.log(out.join(' ')); console.log('ok', out.filter(x => !/:X$/.test(x)).length, '/', out.length); await b.close(); })();
