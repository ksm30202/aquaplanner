const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];
for (const k of [0,1,2,3]){
const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:3});
await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_theme','dark')});
const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/user/aquaplanner/index.html?lang=ko');await p.waitForTimeout(800);
await p.locator(`[data-start="turtle"]`).click();await p.waitForTimeout(300);
await p.locator('#presetModal button:visible').filter({hasText:/적용/}).nth(k).click();await p.waitForTimeout(500);
await p.locator('#btnTimeOpen').click();await p.locator('#btnRealTime').click();await p.locator('#btnStep6').click();await p.locator('#btnStep6').click();
await p.waitForTimeout(3000);
await p.locator('#aquariumCanvas').screenshot({path:`${process.argv[2]}/t3_${k}.png`});
console.log(k, (await p.locator('#homeStock').innerText()).replace(/\n/g,' ').slice(0,120));
await c.close();}
console.log(errs);await b.close();})();
