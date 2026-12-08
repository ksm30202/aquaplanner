const { chromium } = require('playwright'); const fs = require('fs'); const out = process.argv[2]; const names = process.argv.slice(3);
(async () => { const px = process.env.HTTPS_PROXY || process.env.https_proxy;
  const b = await chromium.launch(px ? { proxy: { server: px } } : {}); const c = await b.newContext({ locale: 'ko-KR' }); const p = await c.newPage(); const res = {};
  for (const name of names) { try {
      let id = null; const h = async (r) => { if (/elk\/search/.test(r.url())) { try { const j = await r.json(); fs.writeFileSync(out + '/search_' + name + '.json', JSON.stringify(j)); } catch (_) {} } }; p.on('response', h);
      await p.goto('https://species.nibr.go.kr/', { timeout: 40000, waitUntil: 'domcontentloaded' }); await p.waitForSelector('#searchTxt', { timeout: 20000 });
      await p.fill('#searchTxt', name); await p.press('#searchTxt', 'Enter'); await p.waitForTimeout(4500); p.off('response', h);
      const href = await p.evaluate((n) => { const a = [...document.querySelectorAll('a[href*="species-detail"]')].find(a => a.textContent.trim().startsWith(n + ' ') || a.textContent.trim().split(/\s+/)[0] === n) || null; return a ? a.href : null; }, name);
      if (!href) { res[name] = { err: 'no exact hit' }; console.log(name, 'no hit'); continue; }
      await p.goto(href, { timeout: 40000, waitUntil: 'domcontentloaded' }); await p.waitForTimeout(5000);
      const txt = await p.evaluate(() => document.body.innerText.replace(/[ \t]+/g, ' '));
      fs.writeFileSync(out + '/detail_' + name + '.txt', txt); res[name] = { href, len: txt.length }; console.log(name, href, txt.length);
    } catch (e) { res[name] = { err: e.message.slice(0, 120) }; console.log(name, 'ERR', e.message.slice(0, 120)); }
    await p.waitForTimeout(1500); }
  fs.writeFileSync(out + '/index.json', JSON.stringify(res, null, 1)); console.log('NIBR-DONE'); await b.close(); })();
