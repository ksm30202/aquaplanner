const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
const scan=async(tag)=>{const r=await p.evaluate(()=>[...document.querySelectorAll('[hidden]')].filter(e=>getComputedStyle(e).display!=='none').map(e=>(e.id?'#'+e.id:'')+'.'+[...e.classList].join('.')+' display='+getComputedStyle(e).display));if(r.length)console.log(tag,r);};
await p.goto('file:///home/user/aquaplanner/index.html?lang=ko');await p.waitForTimeout(1200);await scan('start');
await p.locator('[data-start="diy"]').click();await p.waitForTimeout(300);await scan('diy');
await p.locator('[data-guide-off]').click();await p.waitForTimeout(200);await scan('guide-off');
for(const t of ['substrate','gear','layout']){await p.locator('#shopTabs [data-shop-tab="'+t+'"]').click();await p.waitForTimeout(300);await scan('tab '+t);}
await p.locator('#btnShopBack').click();await p.waitForTimeout(300);await scan('home');
// apply a preset to get a full tank, then scan again
await p.locator('#btnHomePreset').click();await p.waitForTimeout(400);await scan('preset modal');
const first=p.locator('[data-preset-apply], [data-preset-id]').first(); if(await first.count()){await first.click();await p.waitForTimeout(600);} await scan('after preset');
console.log('errors',errs);await b.close();})();
