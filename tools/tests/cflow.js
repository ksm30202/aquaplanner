const { chromium } = require('playwright');const fs=require('fs');
const src=fs.readFileSync('/home/user/aquaplanner/tools/theme/contrast.js','utf8');const AUD=src.slice(src.indexOf('const AUDIT = '),src.indexOf('(async()'));
(async()=>{const b=await chromium.launch();for(const th of ['light','dark']){const c=await b.newContext({viewport:{width:390,height:900}});
await c.addInitScript((t)=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_theme',t)},th);const p=await c.newPage();
await p.goto('file:///home/user/aquaplanner/index.html?lang=ko');await p.waitForTimeout(800);
await p.locator('[data-start="fish"]').click();await p.locator('#presetModal button:visible').filter({hasText:/적용/}).nth(2).click();await p.waitForTimeout(500);
await p.locator('#btnOpenLayoutShop').click();await p.locator('#shopTabs [data-shop-tab="gear"]').click();await p.locator('.gear-step[data-gear-step="flow"]').click();await p.locator('[data-wave-pump="koralia_nano_425"]').click();await p.waitForTimeout(400);
const r=await p.evaluate(`(${AUD.replace('const AUDIT = ','').trim().replace(/;$/,'')})()`);console.log(th,'flow step issues',r.length,JSON.stringify(r.slice(0,3)));await c.close();}await b.close();})();
