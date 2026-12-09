const { chromium, devices } = require('playwright'); const O = process.argv[2];
(async () => { const b = await chromium.launch(); const c = await b.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 2, locale: 'ko-KR' }); const p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  const shot = async (n) => { await p.waitForTimeout(700); await p.screenshot({ path: `${O}/${n}.png`, scale: 'css' }); };
  await p.goto('http://localhost:8766/'); await p.waitForTimeout(6500); await shot('k01-first');
  await p.screenshot({ path: `${O}/k01-tank-zoom.png`, clip: { x: 10, y: 70, width: 370, height: 230 } });
  // tap on a fish / plant in the tank
  await p.mouse.click(250, 200); await shot('k02-tap-tank');
  await p.locator('text=추천 세팅').first().click().catch(() => {}); await shot('k03-setups');
  await p.keyboard.press('Escape'); await p.waitForTimeout(400);
  await p.locator('.modal-backdrop.show .close, .modal-backdrop.open .close, [data-close]').first().click().catch(() => {}); await shot('k04-after-close');
  await p.locator('text=생물 추가').first().click().catch(() => {}); await shot('k05-livestock');
  await p.evaluate(() => scrollTo(0, 500)); await shot('k06-livestock-scroll');
  console.log(errs); await b.close(); })();
