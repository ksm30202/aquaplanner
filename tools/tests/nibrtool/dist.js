const { chromium } = require('playwright'); const fs = require('fs'); const out = process.argv[2]; const names = process.argv.slice(3);
(async () => { const px = process.env.HTTPS_PROXY || process.env.https_proxy; const idx = JSON.parse(fs.readFileSync(out + '/index.json', 'utf8'));
  const b = await chromium.launch(px ? { proxy: { server: px } } : {}); const c = await b.newContext({ locale: 'ko-KR' }); const p = await c.newPage();
  for (const name of names) { const href = idx[name] && idx[name].href; if (!href) { console.log('##', name, 'no href'); continue; }
    try { const api = []; const h = async (r) => { const u = r.url(); if (/gwsvc/.test(u) && !/images|menus|vst-stats|likes|counts|scores|rprs-img/.test(u)) { try { const t = await r.text(); if (/강|수계|도/.test(t)) api.push(u.slice(40, 140) + ' => ' + t.slice(0, 600)); } catch (_) {} } }; p.on('response', h);
      await p.goto(href, { timeout: 40000, waitUntil: 'domcontentloaded' }); await p.waitForTimeout(4000);
      const before = await p.evaluate(() => document.body.innerText.length);
      await p.evaluate(() => { const els = [...document.querySelectorAll('button, a, h3, h4, div, span')].filter(e => e.children.length <= 2 && /^분포\s*(expand_circle_down)?$/.test(e.textContent.trim())); els.slice(0, 3).forEach(e => e.click()); });
      await p.waitForTimeout(3000); p.off('response', h);
      const txt = await p.evaluate(() => document.body.innerText.replace(/\s+/g, ' ')); const i = txt.indexOf('분포 expand'); const j = txt.indexOf('생태 expand');
      console.log('##', name, before, txt.length, '|', txt.slice(i, Math.max(i + 60, Math.min(j, i + 500)))); fs.writeFileSync(out + '/dist_' + name + '.txt', txt + '\n\nAPI\n' + api.join('\n'));
      if (name === names[0]) console.log(api.map(x => x.slice(0, 400)).join('\n'));
    } catch (e) { console.log('##', name, 'ERR', e.message.slice(0, 100)); }
    await p.waitForTimeout(1200); }
  console.log('DIST-DONE'); await b.close(); })();
