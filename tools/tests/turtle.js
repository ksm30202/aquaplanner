const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();
const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:3});
await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_theme','dark')});
const p=await c.newPage();
await p.goto('file:///home/user/aquaplanner/index.html?lang=ko');await p.waitForTimeout(800);
await p.locator(`[data-start="turtle"]`).click();await p.waitForTimeout(300);
await p.locator('#presetModal button:visible').filter({hasText:/적용/}).nth(0).click();
for(let i=0;i<8;i++){await p.waitForTimeout(2500);await p.locator('#aquariumCanvas').screenshot({path:`${process.argv[2]}/tt_${i}.png`});}
await b.close();})();
