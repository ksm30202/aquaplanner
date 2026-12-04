const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();
for (const k of [2,3]){const c=await b.newContext({viewport:{width:390,height:844},userAgent:'Mozilla/5.0 Chrome/131 Mobile'});
await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1')});
const p=await c.newPage();
await p.goto('file://__TESTDIR__/site3/index.html?lang=ko');await p.waitForTimeout(800);
await p.locator(`[data-start="turtle"]`).click();await p.waitForTimeout(300);
await p.locator('#presetModal button:visible').filter({hasText:/적용/}).nth(k).click();await p.waitForTimeout(500);
await p.evaluate(()=>{__S.realTime=false;__S.simHour=13;__S.setupClockH=0;});
const seen=[];let prev='';
for(let i=0;i<60*5;i++){await p.waitForTimeout(200);
 const e=await p.evaluate(()=>{const e=__S.entities[0];const sn=1-0.92*Math.max(0.4,Math.min(1,__S.waterLevel??1));return {m:e.mode,onR:!!e.onRamp,nx:+e.nx.toFixed(3),ny:+e.ny.toFixed(3),tx:+(e.tx||0).toFixed(3),ty:+(e.ty||0).toFixed(3),sn:+sn.toFixed(3),path:(e.path||[]).length}});
 const tag=e.m+(e.onR?'R':'');
 if(e.ny<e.sn-0.03 && tag!==prev){seen.push(JSON.stringify(e));} prev=tag;
}
console.log(k, seen.slice(0,12).join('\n'));await c.close();}
await b.close();})();
