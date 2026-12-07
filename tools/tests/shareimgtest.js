// r201: the tank as one picture to save.  node shareimgtest.js $S
const { chromium } = require('playwright'); const S = process.argv[2]; const fs = require('fs');
(async () => { const b = await chromium.launch(); const R = []; const ok = (n, c, i = '') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  for (const [lang, vw] of [['ko', 390], ['en', 1280], ['ja', 360]]) { const c = await b.newContext({ viewport: { width: vw, height: 820 }, acceptDownloads: true });
    await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
    const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); const reqs = []; p.on('request', r => { if (!/^file:|^data:|^blob:/.test(r.url())) reqs.push(r.url()); });
    await p.goto('file://' + S + '/sitec/site3/index.html?lang=' + lang); await p.waitForTimeout(1500);
    await p.evaluate(() => { __apply('b_amazon', true); __R(); }); await p.waitForTimeout(1500); const before = reqs.length;
    await p.evaluate(() => document.querySelector('[data-share-open]') ? document.querySelector('[data-share-open]').click() : document.dispatchEvent(new Event('x'))); await p.waitForTimeout(300);
    let open = await p.evaluate(() => document.getElementById('shareModal').classList.contains('open'));
    if (!open) { await p.evaluate(() => { const d = document.createElement('button'); d.dataset.shareOpen = '1'; document.body.appendChild(d); d.click(); d.remove(); }); await p.waitForTimeout(400); }
    const a = await p.evaluate(async () => { const m = document.getElementById('shareModal'), im = document.getElementById('shareImg'); if (im && !im.complete) await new Promise(r => im.onload = r);
      const r = im ? im.getBoundingClientRect() : null; return { open: m.classList.contains('open'), img: !!im, nw: im ? im.naturalWidth : 0, nh: im ? im.naturalHeight : 0, fits: r ? r.left >= 0 && r.right <= innerWidth + 0.5 && r.height <= 301 : false, btn: !!m.querySelector('[data-share-act="image"]'), copy: !!m.querySelector('[data-share-act="copy"]'), url: (document.getElementById('shareUrl') || {}).value || '', txt: m.textContent, sw: document.documentElement.scrollWidth <= innerWidth }; });
    ok(`${lang}: the share dialog shows a picture of the tank (1080 wide) above the link, with a "save picture" button beside "copy link"`, a.open && a.img && a.nw === 1080 && a.nh > 600 && a.fits && a.btn && a.copy && /#s=/.test(a.url) && a.sw && !/undefined/.test(a.txt), JSON.stringify({ ...a, url: a.url.length, txt: 0 }));
    // the picture itself: the tank view is in it, and the words are drawn
    const px = await p.evaluate((lang) => { const im = document.getElementById('shareImg'), c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const x = c.getContext('2d'); x.drawImage(im, 0, 0); const W = c.width, H = c.height;
      const reg = (x0, y0, w, h) => { const d = x.getImageData(x0, y0, w, h).data; let lum = 0, n = 0, bright = 0; const seen = new Set(); for (let i = 0; i < d.length; i += 16) { const l = d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11; lum += l; n++; if (l > 150) bright++; seen.add((d[i] >> 4) + ',' + (d[i + 1] >> 4) + ',' + (d[i + 2] >> 4)); } return { lum: Math.round(lum / n), bright, cols: seen.size }; };
      return { W, H, title: reg(44, 44, 500, 60), tank: reg(60, 160, 960, 300), list: reg(44, H - 400, 990, 300), foot: reg(W - 300, H - 90, 256, 46) }; }, lang).catch(e => ({ err: String(e) }));
    ok(`${lang}: in the picture the title, the tank view (many colours), the list and the site name are all drawn`, !px.err && px.W === 1080 && px.title.bright > 20 && px.tank.cols > 40 && px.list.bright > 40 && px.foot.cols > 3, JSON.stringify(px));
    // save: a download named sujoda-aquarium.png, a real PNG
    const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 8000 }).catch(() => null), p.evaluate(() => document.querySelector('#shareModal [data-share-act="image"]').click())]);
    let size = 0, sig = '', name = ''; if (dl) { name = dl.suggestedFilename(); const f = S + '/plants/share_' + lang + '.png'; await dl.saveAs(f); const buf = fs.readFileSync(f); size = buf.length; sig = buf.slice(1, 4).toString(); }
    ok(`${lang}: "save picture" downloads a PNG named sujoda-aquarium.png`, !!dl && name === 'sujoda-aquarium.png' && sig === 'PNG' && size > 30000, JSON.stringify([name, sig, size]));
    ok(`${lang}: nothing is sent anywhere and there are no page errors`, reqs.length === before && errs.length === 0, JSON.stringify([reqs.slice(before), errs]).slice(0, 300));
    // an empty tank still refuses to share
    await p.evaluate(() => { document.getElementById('shareModal').classList.remove('open'); for (const k of Object.keys(__S.stockCounts)) __S.stockCounts[k] = 0; __S.plantItems = []; __S.hardscapeItems = []; __R(); const d = document.createElement('button'); d.dataset.shareOpen = '1'; document.body.appendChild(d); d.click(); d.remove(); }); await p.waitForTimeout(300);
    ok(`${lang}: an empty tank is not shared`, !(await p.evaluate(() => document.getElementById('shareModal').classList.contains('open'))));
    await c.close(); }
  console.log(R.filter(x => x.startsWith('FAIL')).join('\n')); console.log(`shareimgtest pass=${R.filter(x => x.startsWith('PASS')).length} fail=${R.filter(x => x.startsWith('FAIL')).length}`); await b.close(); })();
