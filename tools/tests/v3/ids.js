const { chromium } = require('playwright'); const attach = require('./serve.js');
(async()=>{const b=await chromium.launch();const c=await b.newContext();await attach(c);const p=await c.newPage();await p.goto('http://sj.test/');await p.waitForTimeout(1500);
console.log(await p.evaluate(()=>JSON.stringify(__SJ.PRESET_GROUPS.map(g=>[g.id,Object.keys(g)]))), await p.evaluate(()=>JSON.stringify(Object.values(__SJ.SETUP_PRESETS).slice(0,40).map(x=>[x.id,x.group]))));await b.close();})();
