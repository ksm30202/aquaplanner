const { chromium } = require('playwright');const out=process.argv[2];
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2});await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_theme','light')});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+out+'/site3/index.html?lang=ko');await p.waitForTimeout(700);
await p.locator('[data-start="fish"]').click();await p.locator('#presetModal button:visible').filter({hasText:/적용|Apply|適用/}).nth(2).click();await p.waitForTimeout(600);
for(const [step,src,sel] of [['light',"s.lightId='track_spot5';s.lightSpots=3",'[data-light-spots]'],['air',"s.airPumpId='gex_eair1500sb';s.airStone='bar'",'[data-air-stone]']]){
 await p.evaluate(([step,src])=>{const s=__S;eval(src);__R();},[step,src]);
 const tabs=await p.$$eval('[data-shop-tab]',e=>e.map(x=>x.dataset.shopTab+':'+(x.offsetParent?1:0)));console.log(tabs.join(' '));
 await p.evaluate(()=>document.getElementById('btnLightGear').click());await p.waitForTimeout(300);await p.waitForTimeout(300);
 await p.locator(`[data-gear-step="${step}"].gear-step`).first().click();await p.waitForTimeout(300);
 const el=await p.$(sel);await el.scrollIntoViewIfNeeded();const bb=await el.boundingBox();
 await p.screenshot({path:out+`/ui_${step}.png`,clip:{x:0,y:Math.max(0,bb.y-90),width:390,height:200}});}
console.log(JSON.stringify(errs));await b.close();})();
