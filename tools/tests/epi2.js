const { chromium } = require('playwright');const D=process.argv[2];const tag=process.argv[3]||'now';
(async()=>{const b=await chromium.launch();const errs=[];
for(const view of ['natural','classic']){
 const c=await b.newContext({viewport:{width:1100,height:760},deviceScaleFactor:2});await c.addInitScript((v)=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_view',v)},view);const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+D+'/site3/index.html?lang=ko');await p.waitForTimeout(500);
 await p.evaluate(()=>{__apply('beginner');const s=__S;s.lightForceOn=true;s.stockCounts={};s.substrateShape='flat';s.substrateShapeCm=0;
   s.hardscapeItems=[{uid:'h1',id:'dw_root',size:'L',nx:0.3,ny:0.85},{uid:'h2',id:'st_seiryu',size:'L',nx:0.72,ny:0.85}];
   s.plantItems=[{uid:'p1',id:'pl_javafern',size:'M',nx:0.22,ny:0.6},{uid:'p2',id:'pl_anubias_petite',size:'S',nx:0.34,ny:0.6},{uid:'p3',id:'pl_anubias',size:'M',nx:0.7,ny:0.6},{uid:'p4',id:'pl_bolbitis',size:'M',nx:0.78,ny:0.6},{uid:'p5',id:'pl_buce',size:'S',nx:0.4,ny:0.6}];
   s.plantCounts={};__R();},);
 await p.waitForTimeout(400);
 await p.evaluate(()=>document.getElementById('btnFullTank').click());await p.waitForTimeout(1500);
 await p.screenshot({path:D+`/epi/${tag}_${view}.png`,clip:{x:82,y:200,width:840,height:480}});
 console.log(view,await p.evaluate(()=>JSON.stringify(__S.plantItems.map(i=>[i.id,+i.ny.toFixed(3)]))));
 await c.close();}
console.log(JSON.stringify(errs));await b.close();})();
