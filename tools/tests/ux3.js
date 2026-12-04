const { chromium } = require('playwright');const out=process.argv[2];
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:844},userAgent:'Mozilla/5.0 Chrome/131 Mobile'});
await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1')});const p=await c.newPage();
await p.goto('file://'+out+'/site3/index.html?lang=ko');await p.waitForTimeout(800);
await p.locator('[data-start="fish"]').click();await p.locator('#presetModal button:visible').filter({hasText:/적용/}).nth(2).click();await p.waitForTimeout(600);
await p.locator('#btnOpenLayoutShop').click();await p.locator('#shopTabs [data-shop-tab="gear"]').click();await p.waitForTimeout(300);
for(const st of ['filter','flow','air','heat','light']){await p.locator(`.gear-step[data-gear-step="${st}"]`).click();await p.waitForTimeout(250);
 const r=await p.evaluate(()=>{const nx=[...document.querySelectorAll('#shopView button')].find(b=>/다음/.test(b.textContent)&&b.offsetParent);const w=[...document.querySelectorAll('#shopView *')].find(e=>/전선·배선 보기/.test(e.textContent)&&e.children.length<3&&e.offsetParent);return {next:nx?Math.round(nx.getBoundingClientRect().top+scrollY):null,wiring:w?Math.round(w.getBoundingClientRect().top+scrollY):null,stepTop:Math.round(document.querySelector('.gear-steps').getBoundingClientRect().top+scrollY)}});console.log(st,JSON.stringify(r));}
await b.close();})();
