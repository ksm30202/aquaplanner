const { chromium } = require('playwright');const out=process.argv[2];
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:844},userAgent:'Mozilla/5.0 Chrome/131 Mobile'});
await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1')});const p=await c.newPage();
await p.goto('file://'+out+'/site3/index.html?lang=ko');await p.waitForTimeout(800);
await p.locator('[data-start="fish"]').click();await p.locator('#presetModal button:visible').filter({hasText:/적용/}).nth(2).click();await p.waitForTimeout(600);
await p.locator('#btnOpenLayoutShop').click();await p.waitForTimeout(300);
const r=await p.evaluate(()=>{const sh=document.querySelector('.top-pinned-shell');return [...sh.querySelectorAll(':scope > *, :scope > * > *')].map(e=>{const r=e.getBoundingClientRect();return [e.tagName,e.id,e.className.toString().slice(0,40),Math.round(r.top),Math.round(r.height),e.hidden]}).filter(x=>x[4]>0)});
r.forEach(x=>console.log(JSON.stringify(x)));
// fish shop flow
await p.locator('#btnShopBack').click();await p.waitForTimeout(200);await p.locator('#btnOpenFishShop').click();await p.waitForTimeout(400);
console.log('fish shop first card top',await p.evaluate(()=>{const e=document.querySelector('#shopView .choice-card, #shopView [data-fish-id]');return e?Math.round(e.getBoundingClientRect().top+scrollY):null}),'scrollY',await p.evaluate(()=>scrollY));
await b.close();})();
