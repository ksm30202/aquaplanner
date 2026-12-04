const { chromium } = require('playwright');const D=process.argv[2];
(async()=>{const b=await chromium.launch();const errs=[];
for(const [root,tag] of [[D+'/siteB','before'],[D,'after']])for(const view of ['natural','classic']){
 const c=await b.newContext({viewport:{width:1100,height:760},deviceScaleFactor:1});await c.addInitScript((v)=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_view',v)},view);const p=await c.newPage();p.on('pageerror',e=>errs.push(tag+e.message));
 await p.goto('file://'+root+'/site3/index.html?lang=ko');await p.waitForTimeout(500);
 const info=await p.evaluate(()=>{__apply('intermediate');const s=__S;s.lightForceOn=true;Object.keys(s.stockCounts).forEach(k=>s.stockCounts[k]=0);
  const H=s.hardscapeItems.map(h=>[h.id,h.nx]);
  const bg=s.plantItems.filter(it=>PLANTS_ZONE(it.id)==='bg');return JSON.stringify(H)+JSON.stringify(s.plantItems.map(x=>[x.id,x.nx]));}).catch(e=>'');
 await p.evaluate(()=>{const s=__S;const st=s.hardscapeItems.filter(h=>h.id==='st_seiryu');let k=0;
  s.plantItems.forEach(it=>{if(it.id==='pl_rotala'||it.id==='pl_ludwigia'){it.nx=[0.26,0.33,0.58][k%3];k++;}});__R();});
 await p.waitForTimeout(400);
 await p.evaluate(()=>document.getElementById('btnFullTank').click());await p.waitForTimeout(1500);
 await p.screenshot({path:D+`/scape/e_${tag}_${view}.png`,clip:{x:82,y:60,width:840,height:620}});
 await c.close();}
console.log(JSON.stringify(errs));await b.close();})();
