const { chromium } = require('playwright');const out=process.argv[2];
(async()=>{const b=await chromium.launch();const R={};
for(const rep of [0,1,2]) for(const site of ['siteold','site3']) for(const mode of ['natural','classic']){
 const c=await b.newContext({viewport:{width:1300,height:900},deviceScaleFactor:2});await c.addInitScript(m=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_view',m)},mode);const p=await c.newPage();
 await p.goto('file://'+out+'/'+site+'/index.html?lang=ko');await p.waitForTimeout(600);
 const ms=await p.evaluate(()=>{__apply('intermediate');__S.airPumpId='eheim_air200';__S.lightForceOn=true;__R();for(let i=0;i<10;i++)__scene();const t0=performance.now();for(let i=0;i<120;i++)__scene();return (performance.now()-t0)/120;});
 (R[site+':'+mode]=R[site+':'+mode]||[]).push(+ms.toFixed(2));await c.close();}
for(const k in R){R[k].sort((a,b)=>a-b);console.log(k,JSON.stringify(R[k]),'median',R[k][1]);}await b.close();})();
