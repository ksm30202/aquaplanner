const { chromium } = require('playwright');const D=process.argv[2];
(async()=>{const b=await chromium.launch();const errs=[];const c=await b.newContext({viewport:{width:900,height:700}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+D+'/site3/index.html?real=1');await p.waitForTimeout(5600);
const toast=await p.evaluate(()=>document.querySelector('.toast')?.textContent);
await p.evaluate(()=>{__apply('intermediate_guppy');Object.keys(__S.fishAge).forEach(k=>__S.fishAge[k]=99999);__S.lightForceOn=true;__R();});await p.waitForTimeout(1500);
const keys=await p.evaluate(()=>[...Array.from({length:1})].length&&__swimCache());
await (await p.$('#aquariumCanvas')).screenshot({path:D+'/rq2.png'});
console.log(toast, JSON.stringify(errs));await b.close();})();
