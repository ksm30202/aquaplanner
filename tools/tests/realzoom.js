const { chromium } = require('playwright');const D=process.argv[2];
(async()=>{const b=await chromium.launch();const errs=[];
for(const view of ['natural'])for(const real of [1]){
 const c=await b.newContext({viewport:{width:1100,height:760},deviceScaleFactor:2});await c.addInitScript((v)=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_view',v)},view);const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await p.goto('file://'+D+'/site3/index.html?lang=ko'+(real?'&real=1':''));await p.waitForTimeout(600);
 await p.evaluate(()=>{__apply('intermediate_guppy');const s=__S;s.lightForceOn=true;__R();Object.keys(s.fishAge).forEach(k=>s.fishAge[k]=99999);__R();});
 await p.waitForTimeout(500);
 await p.evaluate(()=>document.getElementById('btnFullTank').click());await p.waitForTimeout(3000);
 for(let i=0;i<3;i++){await p.screenshot({path:D+`/real2/zoom_${i}.png`,clip:{x:82,y:440,width:560,height:250}});await p.waitForTimeout(1500);}
 await c.close();}
console.log(JSON.stringify(errs));await b.close();})();
