const { chromium } = require('playwright');const D=process.argv[2];
(async()=>{const b=await chromium.launch();
 for(const root of [D+'/siteB',D]){const c=await b.newContext({viewport:{width:1100,height:760}});await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_view','natural')});const p=await c.newPage();
 await p.goto('file://'+root+'/site3/index.html?lang=ko');await p.waitForTimeout(600);
 for(const flat of [false,true]){
 const r=await p.evaluate((flat)=>{__apply('beginner');if(flat){__S.substrateShape='flat';__S.substrateShapeCm=0;}__R();__scene();const it=__S.plantItems.find(i=>i.id==='pl_anubias_barteri');const w=__S.hardscapeItems.find(i=>i.id==='dw_branch');const bd=(__S._itemBounds||[]).find(x=>x.uid===it.uid);return JSON.stringify({pl:[it.nx,it.ny,it.rest,it.on],wood:[w.nx,w.ny],bd})},flat);
 console.log(root.endsWith('siteB')?'before':'after',flat,r);}
 await c.close();}
 await b.close();})();
