const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();
const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,userAgent:'Mozilla/5.0 Chrome/131 Mobile'});
await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_theme','dark')});
const p=await c.newPage();
await p.goto('file://__TESTDIR__/site3/index.html?lang=ko');await p.waitForTimeout(800);
await p.locator(`[data-start="turtle"]`).click();await p.waitForTimeout(300);
await p.locator('#presetModal button:visible').filter({hasText:/적용/}).nth(2).click();await p.waitForTimeout(500);
await p.evaluate(()=>{__S.realTime=false;__S.simHour=13;__S.setupClockH=0;});
// force a climb now
await p.locator('#btnTimeOpen').click();await p.locator('#btnStep1').click();await p.evaluate(()=>{__S.computed.isLightActuallyOn=true;const e=__S.entities[0];e.mode='rest';e.timer=0;e.sp.bask=1;});
let n=0;
for(let i=0;i<500&&n<30;i++){await p.waitForTimeout(250);
 const e=await p.evaluate(()=>{const e=__S.entities[0];return {m:e.mode,onR:!!e.onRamp,nx:+e.nx.toFixed(3),ny:+e.ny.toFixed(3),tx:+(e.tx||0).toFixed(3),ty:+(e.ty||0).toFixed(3),bp:JSON.stringify((e.baskPath||[]).map(q=>q.map(v=>+v.toFixed(3))))}});
 if(['climb','descend','basking'].includes(e.m) && i%4===0){console.log(i,JSON.stringify(e));await p.locator('#aquariumCanvas').screenshot({path:`${process.argv[2]}/cl_${n}.png`});n++;}
}
await b.close();})();
