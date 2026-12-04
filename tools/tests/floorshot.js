const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();
const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:4,userAgent:'Mozilla/5.0 Chrome/131 Mobile'});
await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_theme','dark')});
const p=await c.newPage();
await p.goto('file://__TESTDIR__/site3/index.html?lang=ko');await p.waitForTimeout(800);
await p.locator(`[data-start="fish"]`).click();await p.waitForTimeout(300);
await p.locator('#presetModal button:visible').filter({hasText:/적용/}).nth(0).click();await p.waitForTimeout(3000);
for(let i=0;i<3;i++){await p.waitForTimeout(1500);await p.locator('#aquariumCanvas').screenshot({path:`${process.argv[2]}/fl_${i}.png`});}
await b.close();})();
