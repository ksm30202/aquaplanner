const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2});
await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_theme','light')});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/user/aquaplanner/index.html?lang=ko');await p.waitForTimeout(800);
await p.locator('[data-start="fish"]').click();await p.locator('#presetModal button:visible').filter({hasText:/적용/}).nth(2).click();await p.waitForTimeout(800);
console.log('kpi now', await p.locator('#kpiStock').innerText());
await p.locator('#btnPreview').click();
for (const d of [0,30,180]){await p.locator(`[data-pv-days="${d}"]`).click();await p.waitForTimeout(300);
 console.log(d,(await p.locator('#previewBar .pv-sum').innerText()).replace(/\n/g,' | '));}
await p.locator('.pinned-tank-band').screenshot({path:process.argv[2]+'/fgl_180.png'});
await p.locator('[data-pv-days="0"]').click();await p.locator('.pinned-tank-band').screenshot({path:process.argv[2]+'/fgl_0.png'});
await p.locator('[data-pv-close]').click();
// add many big fish to trigger adult warning
await p.locator('#homeStock [data-hs-pick^="fish"]').first().click();
for(let i=0;i<14;i++) await p.locator('#selBar [data-sel-fish="1"]').click();
await p.waitForTimeout(300);
console.log('selbar', (await p.locator('#selBar .sel-name').innerText()));
console.log('diag', (await p.locator('#diagList').innerText()).split('\n').filter(x=>x.includes('🐟')).join(' / '));
await p.locator('#btnSaveLocal').click(); await p.reload(); await p.waitForTimeout(1200);
console.log('after reload kpi', await p.locator('#kpiStock').innerText());
console.log('errors',errs);await b.close();})();
