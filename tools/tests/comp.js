const { chromium } = require('playwright');const D=process.argv[2];
(async()=>{const b=await chromium.launch();const errs=[];
for(const [view,tpl,guide,tank] of [['natural','iwagumi','golden','tank120'],['natural','dutch','thirds','tank120'],['natural','nature','off','tank30']]){
 const c=await b.newContext({viewport:{width:1100,height:760},deviceScaleFactor:1});await c.addInitScript(([v,g])=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_view',v);localStorage.setItem('aq_comp',g)},[view,guide]);const p=await c.newPage();p.on('pageerror',e=>errs.push(tpl+e.message));
 await p.goto('file://'+D+'/site3/index.html?lang=ko');await p.waitForTimeout(500);
 await p.evaluate(([tpl,tank])=>{__apply('intermediate');const s=__S;s.lightForceOn=true;Object.keys(s.stockCounts).forEach(k=>s.stockCounts[k]=0);
   if(tank){s.tankPresetId=tank;}
   __R();__tpl(tpl);},[tpl,tank]);
 await p.waitForTimeout(400);
 const info=await p.evaluate(()=>({n:__S.plantItems.length,h:__S.hardscapeItems.map(i=>i.id+i.size).join(','),dims:JSON.stringify(__dims()),shape:__S.substrateShape+__S.substrateShapeCm}));
 console.log(view,tpl,tank,JSON.stringify(info));
 await p.evaluate(()=>document.getElementById('btnFullTank').click());await p.waitForTimeout(2500);
 await p.screenshot({path:D+`/comp/${view}_${tpl}_${guide}${tank||''}.png`,clip:{x:82,y:60,width:840,height:620}});
 await c.close();}
console.log(JSON.stringify(errs));await b.close();})();
