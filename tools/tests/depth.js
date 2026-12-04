const { chromium } = require('playwright');const D=process.argv[2];
(async()=>{const b=await chromium.launch();const errs=[];
for(const [root,tag] of [[D+'/siteB','before'],[D,'after']])for(const view of ['natural','classic'])for(const pre of ['intermediate','beginner','advanced']){
 const c=await b.newContext({viewport:{width:1100,height:760},deviceScaleFactor:1});await c.addInitScript((v)=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_view',v)},view);const p=await c.newPage();p.on('pageerror',e=>errs.push(tag+e.message));
 await p.goto('file://'+root+'/site3/index.html?lang=ko');await p.waitForTimeout(500);
 await p.evaluate((pre)=>{__apply(pre);const s=__S;s.lightForceOn=true;Object.keys(s.stockCounts).forEach(k=>s.stockCounts[k]=0);__R();},pre);
 await p.waitForTimeout(400);
 await p.evaluate(()=>document.getElementById('btnFullTank').click());await p.waitForTimeout(1500);
 await p.screenshot({path:D+`/scape/d_${tag}_${view}_${pre}.png`,clip:{x:82,y:60,width:840,height:620}});
 await c.close();}
console.log(JSON.stringify(errs));await b.close();})();
