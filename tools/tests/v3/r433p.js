const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => { const b = await chromium.launch(); const c = await b.newContext({ serviceWorkers: 'block' }); await attach(c); const p = await c.newPage(); await p.goto('http://sj.test/'); await p.waitForTimeout(1200);
 console.log(JSON.stringify(await p.evaluate(() => { const J = __SJ; return { presets: Object.keys(J.SETUP_PRESETS || J.setupPresets || {}), state: Object.keys(J.state), fn: Object.keys(J).filter(k => /preset|catalog|EQUIP|DATA|DB/i.test(k)) }; })).slice(0, 5000)); await b.close(); })();
