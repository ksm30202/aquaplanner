const { chromium, devices } = require('playwright'); const O = process.argv[2];
(async () => { const b = await chromium.launch(); const c = await b.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1 }); const p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8766/'); await p.waitForTimeout(1200); await p.screenshot({ path: O + '/01-intro.png' });
  await p.waitForTimeout(5000); await p.screenshot({ path: O + '/02-first.png' });
  await p.evaluate(() => scrollTo(0, 700)); await p.waitForTimeout(500); await p.screenshot({ path: O + '/03-scroll.png' });
  await p.evaluate(() => scrollTo(0, 1500)); await p.waitForTimeout(500); await p.screenshot({ path: O + '/04-scroll2.png' });
  await p.evaluate(() => scrollTo(0, 99999)); await p.waitForTimeout(500); await p.screenshot({ path: O + '/05-bottom.png' });
  console.log(errs); await b.close(); })();
