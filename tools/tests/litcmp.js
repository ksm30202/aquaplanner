const { chromium } = require('playwright');const D=process.argv[2];const tag=process.argv[3]||'a';
(async()=>{const b=await chromium.launch();const errs=[];
for(const view of ['natural','classic'])for(const lit of [1,0]){
 const c=await b.newContext({viewport:{width:1100,height:760},deviceScaleFactor:1});await c.addInitScript((v)=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_view',v)},view);const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+D+'/site3/index.html?lang=ko&real=1');await p.waitForTimeout(600);
 await p.evaluate((lit)=>{__apply('intermediate_guppy');const s=__S;s.lightBrightness=100;if(lit)s.lightForceOn=true;else{s.lightForceOn=false;s.lightForceOff=true;}__R();Object.keys(s.fishAge).forEach(k=>s.fishAge[k]=99999);__R();},lit);
 await p.waitForTimeout(500);
 await p.evaluate(()=>document.getElementById('btnFullTank').click());await p.waitForTimeout(3000);
 const info=await p.evaluate(()=>__S.computed.isLightActuallyOn);
 await p.screenshot({path:D+`/real2/lit_${tag}_${view}_${lit}.png`,clip:{x:82,y:60,width:800,height:620}});console.log(view,lit,info);
 await c.close();}
console.log(JSON.stringify(errs));await b.close();})();
