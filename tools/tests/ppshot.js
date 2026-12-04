const { chromium } = require('playwright');const out=process.argv[2];
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:3});
await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1')});const p=await c.newPage();
await p.goto('file://'+out+'/site3/index.html?lang=ko');await p.waitForTimeout(800);
await p.locator('[data-start="fish"]').click();await p.locator('#presetModal button:visible').filter({hasText:/적용/}).nth(2).click();await p.waitForTimeout(600);
for(const [id,n] of [['tr_goldfish',1],['tr_neon',1],['tr_guppy',1]]){
await p.evaluate(([id,n])=>{__S.stockCounts={[id]:n};__S.fishAge={};__R();Object.keys(__S.fishAge).forEach(k=>__S.fishAge[k]=400);__S._poops=[];__R();const e=__S.entities[0];e.nx=0.5;e.ny=0.4;e.speed=0.0004;e.angle=0;const q=__sp(e,true);q.hold=99999;q.grow=0;},[id,n]);
await p.waitForTimeout(2500);
const h=await p.evaluate(()=>__S._fishHits[0]);const bx=await p.locator('#aquariumCanvas').boundingBox();
const r=Math.max(40,h.r*2.2);await p.screenshot({path:out+`/pz_${id}.png`,clip:{x:bx.x+h.x-r,y:bx.y+h.y-r*0.7,width:r*2,height:r*1.6}});}
await b.close();})();
