const { chromium } = require('playwright');const out=process.argv[2];
(async()=>{const b=await chromium.launch();const errs=[];
for(const theme of ['dark','light']){const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,userAgent:'Mozilla/5.0 Chrome/131 Mobile'});
await c.addInitScript((t)=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_theme',t)},theme);const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+out+'/site3/index.html?lang=ko');await p.waitForTimeout(800);
await p.locator('[data-start="fish"]').click();await p.locator('#presetModal button:visible').filter({hasText:/적용/}).nth(2).click();await p.waitForTimeout(600);
await p.evaluate(()=>scrollTo(0,0));
await p.locator('#lightStatusBadge').click();await p.waitForTimeout(300);
await p.screenshot({path:`${out}/u_${theme}_light.png`});
await p.locator('#btnTimeOpen').click();await p.waitForTimeout(300);await p.screenshot({path:`${out}/u_${theme}_time.png`});
await p.locator('#timeBar [data-time-close]').click();
await p.locator('#btnOpenLayoutShop').click();await p.locator('#shopTabs [data-shop-tab="gear"]').click();await p.waitForTimeout(200);
await p.locator('.gear-step[data-gear-step="light"]').click();await p.waitForTimeout(500);await p.screenshot({path:`${out}/u_${theme}_glight.png`});
await p.locator('.gear-step[data-gear-step="co2"]').click();await p.waitForTimeout(500);await p.screenshot({path:`${out}/u_${theme}_gco2.png`});
await c.close();}
console.log(errs);await b.close();})();
