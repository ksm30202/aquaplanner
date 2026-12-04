const { chromium } = require('playwright');const out=process.argv[2];
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2});await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_theme','dark')});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+out+'/site3/index.html?lang=ko');await p.waitForTimeout(800);
await p.locator('[data-start="fish"]').click();await p.locator('[data-preset-apply="starter_live"]').click();await p.waitForTimeout(2500);
await p.locator('#aquariumCanvas').screenshot({path:out+'/shadow.png'});
// pixel test: a fish pinned just above the floor darkens the sand under it vs. none
const r=await p.evaluate(async()=>{__S.stockCounts={tr_neon:1};__S.fishAge={};__R();Object.keys(__S.fishAge).forEach(k=>__S.fishAge[k]=999);__R();const e=__S.entities[0];
 const cv=document.getElementById('aquariumCanvas');const g=cv.getContext('2d');const sample=()=>{const tb=__tb();const fx=Math.round((tb.x+tb.w*0.5)*cv.width/cv.offsetWidth),fy=Math.round((tb.y+__S._floorNy*tb.h)*cv.height/cv.offsetHeight)-2;const d=g.getImageData(fx-4,fy-3,8,6).data;let s=0;for(let i=0;i<d.length;i+=4)s+=d[i]+d[i+1]+d[i+2];return s};
 const pin=async(ny)=>{for(let i=0;i<8;i++){e.nx=0.5;e.ny=ny;e.speed=0;await new Promise(r=>requestAnimationFrame(r));}return sample()};
 const low=await pin(__S._floorNy-0.05), high=await pin(0.3);return {low,high}});
console.log(JSON.stringify(r),errs);await b.close();})();
