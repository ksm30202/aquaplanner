// look at how the reference site's fish move (screenshots only; none of its code or assets are read or kept)
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await (await b.newContext({ viewport: { width: 900, height: 600 } })).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 100)));
  await p.goto('https://sorilove.github.io/Aquaria/', { timeout: 60000 }).catch(e => errs.push(String(e).slice(0, 120)));
  await p.waitForTimeout(15000);
  for (let i = 0; i < 6; i++) { await p.screenshot({ path: process.argv[2] + '/a' + i + '.png' }); await p.waitForTimeout(700); }
  console.log('errs', errs.slice(0, 3)); await b.close(); })();
