const { chromium } = require('playwright');const D=process.argv[2];
(async()=>{const b=await chromium.launch();const errs=[];
const cases=[['natural','intermediate','flat',0,''],['natural','intermediate','left',8,''],['natural','intermediate','island',7,''],['natural','beginner','valley',8,''],['classic','intermediate','left',8,''],['classic','beginner','terrace_r',8,''],['natural','intermediate','right',8,'&real=1']];
for(const [view,pre,shape,cm,q] of cases){
 const c=await b.newContext({viewport:{width:1100,height:760},deviceScaleFactor:1});await c.addInitScript((v)=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_view',v)},view);const p=await c.newPage();p.on('pageerror',e=>errs.push(shape+e.message));
 await p.goto('file://'+D+'/site3/index.html?lang=ko'+q);await p.waitForTimeout(500);
 await p.evaluate(([pre,shape,cm])=>{__apply(pre);const s=__S;s.lightForceOn=true;s.substrateShape=shape;s.substrateShapeCm=cm;__R();},[pre,shape,cm]);
 await p.waitForTimeout(500);
 await p.evaluate(()=>document.getElementById('btnFullTank').click());await p.waitForTimeout(2500);
 await p.screenshot({path:D+`/terr/${view}_${pre}_${shape}${q?'_real':''}.png`,clip:{x:82,y:60,width:840,height:620}});
 await c.close();}
console.log(JSON.stringify(errs));await b.close();})();
