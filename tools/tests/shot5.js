const { chromium } = require('playwright');const out=process.argv[2];
(async()=>{const b=await chromium.launch();const errs=[];
for(const theme of ['dark','light']){const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,userAgent:'Mozilla/5.0 Chrome/131 Mobile'});
await c.addInitScript((t)=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_theme',t)},theme);const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+out+'/site3/index.html?lang=ko');await p.waitForTimeout(800);
await p.locator('[data-start="fish"]').click();await p.locator('#presetModal button:visible').filter({hasText:/적용/}).nth(2).click();await p.waitForTimeout(600);
await p.evaluate(()=>scrollTo(0,0));await p.locator('#lightStatusBadge').click();await p.waitForTimeout(200);
await p.locator('#lightModeSeg [data-light-mode="on"]').click();await p.waitForTimeout(300);
await p.locator('#lightBar').screenshot({path:`${out}/f_${theme}_light.png`});
await p.locator('[data-light-close]').click();
await p.locator('#btnOpenFishShop').click();await p.waitForTimeout(400);
await p.evaluate(()=>{document.getElementById('inpFishSearch').value='구피';document.getElementById('inpFishSearch').dispatchEvent(new Event('input',{bubbles:true}))});await p.waitForTimeout(300);
await p.locator('[data-fish-sex="f"]').first().click();await p.waitForTimeout(200);
await p.locator('.catalog-item').first().screenshot({path:`${out}/f_${theme}_card.png`});
await p.locator('.catalog-item .item-name').first().click();await p.waitForTimeout(400);
await p.screenshot({path:`${out}/f_${theme}_detail.png`});
await c.close();}
console.log(errs);await b.close();})();
