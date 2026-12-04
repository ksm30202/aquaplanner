const { chromium } = require('playwright');const D=process.argv[2];
(async()=>{const b=await chromium.launch();const errs=[];const c=await b.newContext({viewport:{width:1000,height:700}});await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_view','natural')});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+D+'/site3/index.html?real=1');await p.waitForTimeout(600);
await p.evaluate(()=>{__apply('intermediate_guppy');Object.keys(__S.fishAge).forEach(k=>__S.fishAge[k]=99999);__R();const ks=Object.keys(__S.fishAge).slice(0,3);ks.forEach(k=>{__S.fishSick=__S.fishSick||{};__S.fishSick[k]={sev:0.7,t:'ich',d:0}});__R();});
const t0=await p.evaluate(()=>__S.entities.map(e=>e.phase));await p.waitForTimeout(2000);
const r=await p.evaluate((t0)=>{const sk=__S.fishSick;return __S.entities.map((e,i)=>({sick:!!sk[e.key],dp:+(e.phase-t0[i]).toFixed(1),id:e.sp.id}))},t0);
console.log(JSON.stringify(r.slice(0,8)),JSON.stringify(errs));await b.close();})();
