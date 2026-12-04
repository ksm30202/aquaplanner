const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2});
await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_theme','dark')});
const p=await c.newPage();
await p.goto('file:///home/user/aquaplanner/index.html?lang=ko');await p.waitForTimeout(800);
await p.locator('[data-start="fish"]').click();await p.locator('button:visible').filter({hasText:/적용/}).nth(2).click();await p.waitForTimeout(800);
await p.locator('#btnOpenFishShop').click();await p.waitForTimeout(600);
for (const y of [200,250]){await p.evaluate(y=>window.scrollTo(0,y),y);await p.waitForTimeout(300);await p.screenshot({path:process.argv[2]+`/fs_${y}.png`});}
await b.close();})();
