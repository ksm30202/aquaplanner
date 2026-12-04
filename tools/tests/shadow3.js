const { chromium } = require('playwright');const out=process.argv[2];
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2});await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_theme','dark')});const p=await c.newPage();
await p.goto('file://'+out+'/site3/index.html?lang=ko');await p.waitForTimeout(800);
await p.locator('[data-start="fish"]').click();await p.locator('[data-preset-apply="starter_live"]').click();await p.waitForTimeout(800);
await p.evaluate(()=>{__S.stockCounts={tr_neon:1};__S.fishAge={};__R();Object.keys(__S.fishAge).forEach(k=>__S.fishAge[k]=999);__S.plantItems=[];__S.hardscapeItems=[];__R();});
const pin=async(ny)=>{for(let i=0;i<10;i++){await p.evaluate((ny)=>{const e=__S.entities[0];e.nx=0.5;e.ny=ny;e.speed=0;},ny);await p.waitForTimeout(16);}
 return p.evaluate(()=>{const cv=document.getElementById('aquariumCanvas');const g=cv.getContext('2d');const tb=__tb();const sx=cv.width/cv.offsetWidth;const fx=Math.round((tb.x+tb.w*0.5)*sx),fy=Math.round((tb.y+__S._floorNy*tb.h)*sx);const H=cv.height,W=cv.width;const d=g.getImageData(Math.round(W*0.3),Math.round(H*0.78),Math.round(W*0.4),Math.round(H*0.12)).data;let s=0;for(let i=0;i<d.length;i+=4)s+=d[i]+d[i+1]+d[i+2];return s});};
const low=await pin(0.85),high=await pin(0.3);console.log(JSON.stringify({low,high,darker:low<high*0.97}));
await b.close();})();
