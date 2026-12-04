const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();
const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,userAgent:'Mozilla/5.0 Chrome/131 Mobile'});
await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_theme','dark')});
const p=await c.newPage();
await p.goto('file://__TESTDIR__/site3/index.html?lang=ko');await p.waitForTimeout(800);
await p.locator(`[data-start="turtle"]`).click();await p.waitForTimeout(300);
await p.locator('#presetModal button:visible').filter({hasText:/적용/}).nth(0).click();await p.waitForTimeout(500);
await p.locator('#btnTimeOpen').click();await p.locator('#btnRealTime').click();await p.locator('#btnStep6').click();await p.locator('#btnStep6').click();
await p.evaluate(()=>{const e=__S.entities[0];e.mode='rest';e.timer=0;e.sp.bask=1;});
// wait until on ramp / basking
for(let i=0;i<120;i++){await p.waitForTimeout(250);const m=await p.evaluate(()=>__S.entities[0].mode+(__S.entities[0].onRamp?'R':''));if(m==='basking'||m==='climbR')break;}
console.log('before swap', await p.evaluate(()=>JSON.stringify({m:__S.entities[0].mode,nx:__S.entities[0].nx,ny:__S.entities[0].ny})));
// apply another preset (90cm) via 추천 button
await p.locator('#btnPreset').click();await p.waitForTimeout(400);
const tabs=p.locator('#presetModal [data-ps-group="turtle"], #presetModal button:visible').filter({hasText:/거북/});if(await tabs.count()) await tabs.first().click();
await p.waitForTimeout(300);
await p.locator('#presetModal button:visible').filter({hasText:/적용/}).nth(2).click();await p.waitForTimeout(600);
for(let i=0;i<12;i++){await p.waitForTimeout(500);console.log(i,await p.evaluate(()=>{const e=__S.entities[0];const sn=1-0.92*Math.max(0.4,Math.min(1,__S.waterLevel??1));return JSON.stringify({sp:e.sp.id,m:e.mode,R:!!e.onRamp,nx:+e.nx.toFixed(3),ny:+e.ny.toFixed(3),tx:+(e.tx||0).toFixed(3),ty:+(e.ty||0).toFixed(3),sn:+sn.toFixed(3)})}));if(i===2)await p.locator('#aquariumCanvas').screenshot({path:process.argv[2]+'/swap.png'});}
await b.close();})();
