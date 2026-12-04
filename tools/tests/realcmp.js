const { chromium } = require('playwright');const D=process.argv[2];
(async()=>{const b=await chromium.launch();const errs=[];
for(const real of [0,1]){
 const c=await b.newContext({viewport:{width:1100,height:760},deviceScaleFactor:2});await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_view','natural')});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+D+'/site3/index.html?lang=ko'+(real?'&real=1':''));await p.waitForTimeout(600);
 await p.evaluate(()=>{__apply('intermediate_guppy');const s=__S;Object.keys(s.stockCounts).forEach(k=>s.stockCounts[k]=0);s.stockCounts['tr_guppy']=12;s.lightForceOn=true;__R();Object.keys(s.fishAge).forEach(k=>s.fishAge[k]=99999);__R();});
 await p.waitForTimeout(400);
 await p.evaluate(()=>document.getElementById('btnFullTank').click());await p.waitForTimeout(2500);
 await p.screenshot({path:D+`/real_${real}.png`});
 for(let i=0;i<3;i++){await p.waitForTimeout(140);await p.screenshot({path:D+`/real_${real}_f${i}.png`,clip:{x:220,y:180,width:560,height:420}});}
 await c.close();}
console.log(JSON.stringify(errs));await b.close();})();
