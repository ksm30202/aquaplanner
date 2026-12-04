// does a localStorage write survive an immediate reload? file:// vs http://, with and without a round trip first
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs');
const root = process.argv[2];
(async () => {
  const srv = http.createServer((q, r) => { r.setHeader('content-type', 'text/html'); r.end(fs.readFileSync(root + '/site3/index.html')); }).listen(0);
  const b = await chromium.launch();
  for (const [name, url] of [['file', 'file://' + root + '/site3/index.html?lang=ko'], ['http', `http://127.0.0.1:${srv.address().port}/?lang=ko`]]) for (const trip of [false, true, 2000]) {
    let lost = 0; const N = 40;
    for (let i = 0; i < N; i++) {
      const c = await b.newContext({ viewport: { width: 1300, height: 900 } });
      await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_autosave', '1'); });
      const p = await c.newPage(); await p.goto(url); await p.waitForTimeout(300);
      await p.evaluate(() => { __apply('intermediate'); __S.lightId = 'track_spot3'; __R(); __save(); });
      if (trip === true) await p.evaluate(() => localStorage.length); else if (trip) await p.waitForTimeout(trip);
      await p.reload(); await p.waitForTimeout(300);
      if (await p.evaluate(() => __S.lightId) !== 'track_spot3') lost++;
      await c.close();
    }
    console.log(name, trip === true ? 'round trip first' : trip ? 'wait 2 s first' : 'reload at once', `lost ${lost}/${N}`);
  }
  await b.close(); srv.close();
})();
