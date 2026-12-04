const { chromium } = require('playwright');const D=process.argv[2];const tag=process.argv[3]||'a';
(async()=>{const b=await chromium.launch();const errs=[];
for(const view of ['natural','classic'])for(const real of [1]){
 const c=await b.newContext({viewport:{width:1100,height:760},deviceScaleFactor:1});await c.addInitScript((v)=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_view',v)},view);const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+D+'/site3/index.html?lang=ko'+(real?'&real=1':''));await p.waitForTimeout(600);
 const st=await p.evaluate(()=>{__apply('intermediate_guppy');const s=__S;s.lightForceOn=true;s.lightBrightness=100;
  s.hardscapeItems.push({id:'dw_branch',size:'M',nx:0.42,uid:'wood1'});
  s.plantItems.forEach(it=>{if(it.id==='pl_hornwort')it.gr=2.4;if(it.id==='pl_moss'){it.nx=it===s.plantItems.find(x=>x.id==='pl_moss')?0.36:0.47;it.ny=0.45;}});
  __R();Object.keys(s.fishAge).forEach(k=>s.fishAge[k]=99999);__R();return JSON.stringify(s.plantItems.map(x=>[x.id,x.nx,x.ny,x.gr]))+JSON.stringify(s.hardscapeItems);});
 if(!real&&view==='natural')console.log(st);
 await p.waitForTimeout(500);
 await p.evaluate(()=>document.getElementById('btnFullTank').click());await p.waitForTimeout(3000);
 await p.screenshot({path:D+`/real2/mw_${tag}_${view}_${real}.png`,clip:{x:82,y:60,width:800,height:620}});
 await c.close();}
console.log(JSON.stringify(errs));await b.close();})();
