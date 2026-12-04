const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:900}});
await c.addInitScript(()=>sessionStorage.setItem('aq_intro_seen','1'));
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/user/aquaplanner/index.html?lang=ko');await p.waitForTimeout(1000);
await p.locator('[data-start="fish"]').click();await p.locator('button:visible').filter({hasText:/적용/}).first().click();await p.waitForTimeout(1200);
console.log('homeStock visible', await p.locator('#homeStock').isVisible(), (await p.locator('#homeStock .hs-pick').count()),'chips');
// tap a fish: read a hit and click there
const h=await p.evaluate(()=>{const cv=document.getElementById('aquariumCanvas');const r=cv.getBoundingClientRect();window.__dbg=1;return null;});
let ok=false;
for(let k=0;k<10&&!ok;k++){
  const pt=await p.evaluate(()=>{const s=window.__aqState;return null;});
  // compute via dispatch of fish hit list exposed? use evaluate on canvas pixels: we probe by clicking hits list through a hook
  const hit=await p.evaluate(()=>{try{return (window.__fishHits&&window.__fishHits())||null}catch(e){return null}});
  if(!hit) break;
}
await p.screenshot({path:process.argv[2]+'/home-stock.png'});
// pick fish via chip
await p.locator('#homeStock [data-hs-pick^="fish"]').first().click();await p.waitForTimeout(300);
console.log('selBar after chip:', (await p.locator('#selBar').innerText()).replace(/\s+/g,' '));
await p.locator('#selBar [data-sel-fish="-1"]').click();await p.waitForTimeout(300);
console.log('after -1:', (await p.locator('#selBar').innerText()).replace(/\s+/g,' '));
await p.screenshot({path:process.argv[2]+'/fish-sel.png'});
await p.locator('#homeStock [data-hs-pick^="plant"]').first().click();await p.waitForTimeout(300);
console.log('plant sel:', (await p.locator('#selBar .sel-name').innerText()));
await p.locator('#homeStock [data-layout-delta="1"]').first().click();await p.waitForTimeout(300);
console.log('chip text:', (await p.locator('#homeStock').innerText()).replace(/\s+/g,' ').slice(0,200));
await p.locator('#selBar [data-sel-act="close"]').click();
console.log('errors',errs);await b.close();})();
