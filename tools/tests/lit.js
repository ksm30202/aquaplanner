// natural live view: the same tank with the lamp off / on by timer / on by hand, plus the classic view for reference
const { chromium } = require('playwright');
const root = process.argv[2];
const tag = process.argv[3] || 'a';
const sub = process.argv[4] || 'nvroot';
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 1000, height: 900 }, deviceScaleFactor: 1 });
  const p = await c.newPage();
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('file://' + root + '/' + (sub === 'nvroot' ? 'nvroot/site3' : 'site3') + '/index.html?lang=ko');
  await p.waitForTimeout(1500);
  await p.evaluate(() => { document.querySelector('[data-start="close"]')?.click(); });
  await p.evaluate(() => { __apply('intermediate'); });
  const info = await p.evaluate(() => JSON.stringify({ light: __S.lightId, br: __S.lightBrightness, plants: (__S.plantItems || []).length, hard: __S.hardscapeItems.length, hour: __S.hour ?? __S.timeHours }));
  console.log(info);
  const stat = async (name) => {
    await p.waitForTimeout(900);
    const r = await p.evaluate(() => {
      const cv = document.getElementById('aquariumCanvas'), g = cv.getContext('2d');
      const d = g.getImageData(cv.width * 0.25, cv.height * 0.25, cv.width * 0.5, cv.height * 0.55).data;
      let L = 0, Sat = 0, n = 0;
      for (let i = 0; i < d.length; i += 16) { const r = d[i] / 255, gg = d[i + 1] / 255, b = d[i + 2] / 255, mx = Math.max(r, gg, b), mn = Math.min(r, gg, b); L += (mx + mn) / 2; Sat += mx ? (mx - mn) / mx : 0; n++; }
      return { L: +(L / n).toFixed(3), S: +(Sat / n).toFixed(3) };
    });
    console.log(name, JSON.stringify(r));
    await (await p.$('#aquariumCanvas')).screenshot({ path: `${root}/land/${tag}_${sub}_${name}.png` });
  };
  const set = (on, night) => p.evaluate(([on, night]) => { __S.lightForceOn = on; __S.nightMode = night; __R(); }, [on, night]);
  await set(false, true); await stat('off');
  await set(true, false); await stat('on');
  await b.close();
})();
