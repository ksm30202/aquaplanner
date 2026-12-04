const { chromium } = require('playwright');const out=process.argv[2];
(async()=>{const b=await chromium.launch();
const c=await b.newContext({viewport:{width:1300,height:900},deviceScaleFactor:2});await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_view','natural')});const p=await c.newPage();
await p.goto('file://'+out+'/site3/index.html?lang=ko');await p.evaluate(()=>{__apply('intermediate');__R();document.getElementById('aquariumCanvas').scrollIntoView({block:'center'})});
for(let i=0;i<6;i++){await p.waitForTimeout(1500);console.log(await p.evaluate(()=>JSON.stringify({q:__NV.q,ema:+__NV.ema.toFixed(1),drops:__NV.drops||0})));}
await b.close();})();
