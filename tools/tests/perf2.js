const { chromium } = require('playwright');const out=process.argv[2];
const V={base:'',noLight:"nvLightLayer=function(){};",noCur:"nvCurrents=function(){};",noBub:"nvBubble=function(){};",noAll:"nvLightLayer=function(){};nvCurrents=function(){};nvBubble=function(){};"};
(async()=>{const b=await chromium.launch();
for(const [k,patch] of Object.entries(V)){const arr=[];
 for(const rep of [0,1]){const c=await b.newContext({viewport:{width:1300,height:900},deviceScaleFactor:2});await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_view','natural')});const p=await c.newPage();
 await p.goto('file://'+out+'/siteP/index.html?lang=ko');await p.waitForTimeout(600);
 arr.push(await p.evaluate(patch=>{window.__patch(patch);__apply('intermediate');__S.airPumpId='eheim_air200';__S.lightForceOn=true;__R();for(let i=0;i<10;i++)__scene();const t0=performance.now();for(let i=0;i<80;i++)__scene();return +((performance.now()-t0)/80).toFixed(1);},patch));await c.close();}
 console.log(k,arr);}
await b.close();})();
