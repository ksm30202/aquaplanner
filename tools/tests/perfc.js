const { chromium } = require('playwright');const D=process.argv[2];
(async()=>{const b=await chromium.launch();
for(const view of ['natural','classic'])for(const [root,tag] of [[D+'/siteB','before'],[D,'after'],[D+'/siteB','before'],[D,'after']]){
 const c=await b.newContext({viewport:{width:1300,height:900},deviceScaleFactor:2});await c.addInitScript((v)=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_view',v)},view);const p=await c.newPage();
 await p.goto('file://'+root+'/site3/index.html?lang=ko');await p.waitForTimeout(600);
 const r=await p.evaluate(()=>{const o={};for(const pre of ['intermediate','beginner']){__apply(pre);__S.lightForceOn=true;__R();for(let i=0;i<10;i++)__scene();const t0=performance.now();for(let i=0;i<60;i++)__scene();o[pre]=+((performance.now()-t0)/60).toFixed(1);}return o;});
 console.log(view,tag,JSON.stringify(r));await c.close();}
await b.close();})();
