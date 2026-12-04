const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();
for (const lang of ['ko','en','ja']){const c=await b.newContext({viewport:{width:390,height:844}});
await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1')});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/user/aquaplanner/index.html?lang='+lang);await p.waitForTimeout(800);
await p.locator('[data-start="fish"]').click();await p.locator('#presetModal button:visible').filter({hasText:/적용|Apply|適用/}).first().click();await p.waitForTimeout(16000);
const before=await p.locator('#lightStatusBadge').innerText();
await p.locator('#btnTimeOpen').click();
const h=new Date().getHours(); const opt=[8,10,12,14].find(x=>h>=x&&h<x+8);
await p.selectOption('#selPhoto','14');
await p.waitForTimeout(300);
console.log(lang,'hour',h,'|',before,'->',await p.locator('#lightStatusBadge').innerText(),'| actions:',(await p.locator('.tank-actions').innerText()).replace(/\n/g,' '),errs);
await c.close();}
await b.close();})();
