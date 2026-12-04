const { chromium } = require('playwright');const out=process.argv[2];const site=process.argv[3]||'site3';
(async()=>{const b=await chromium.launch();
for(const mode of ['classic','natural']) for(const pre of ['intermediate','advanced']){
 const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:3,isMobile:true,hasTouch:true});await c.addInitScript(m=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_view',m)},mode);
 const p=await c.newPage();const cdp=await c.newCDPSession(p);await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
 await p.goto('file://'+out+'/'+site+'/index.html?lang=ko');await p.waitForTimeout(1500);
 await p.evaluate(pre=>{__apply(pre);__S.lightForceOn=true;__R();document.getElementById('aquariumCanvas').scrollIntoView({block:'center'});},pre);await p.waitForTimeout(2500);
 const r=await p.evaluate(()=>new Promise(res=>{let n=0;const t0=performance.now();const f=()=>{n++;if(performance.now()-t0<4000)requestAnimationFrame(f);else res({fps:+(n/4).toFixed(1),q:window.__NV?__NV.q:'-',ema:window.__NV?+__NV.ema.toFixed(1):'-'});};requestAnimationFrame(f);}));
 console.log(site,mode,pre,JSON.stringify(r));await c.close();}
await b.close();})();
