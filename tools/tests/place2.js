const { chromium } = require('playwright');const out=process.argv[2],pre=process.argv[3],pid=process.argv[4];
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:900,height:600},deviceScaleFactor:1});await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_theme','dark')});const p=await c.newPage();
await p.goto('file://'+out+'/site3/index.html?lang=ko');await p.waitForTimeout(800);
const xs=[0.2,0.3,0.36,0.42,0.48,0.56,0.64,0.72];
const imgs=await p.evaluate(([pre,pid,xs])=>{__apply(pre);__S.stockCounts={};const cv=document.getElementById('aquariumCanvas');const keep=__S.plantItems.slice();const it=keep.find(x=>x.id===pid);__S.plantItems=[it];const o=[];
 for(const nx of xs){it.nx=nx;it.ny=0.5;__R();__scene();const g=cv.getContext('2d');o.push(cv.toDataURL());}return o;},[pre,pid,xs]);
const fs=require('fs');imgs.forEach((u,i)=>fs.writeFileSync(out+`/pl_${i}.png`,Buffer.from(u.split(',')[1],'base64')));await b.close();})();
