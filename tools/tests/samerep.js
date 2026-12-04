// repeat one preset on the current build only: is its picture the same every time? saves two differing captures
const { chromium } = require('playwright');const out=process.argv[2],pre=process.argv[3],N=+process.argv[4]||8;const fs=require('fs');
(async()=>{const b=await chromium.launch();const seen={};
for(let i=0;i<N;i++){const c=await b.newContext({viewport:{width:1000,height:600},deviceScaleFactor:1});await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_theme','dark')});const p=await c.newPage();await p.goto('file://'+out+'/site3/index.html?lang=ko');await p.waitForTimeout(700);
 await p.evaluate(pre=>{__apply(pre);__R();},pre);await p.waitForTimeout(900);await p.evaluate(()=>__R());await p.waitForTimeout(900);
 const u=await p.evaluate(pre=>{__apply(pre);__S.stockCounts={};__S.fish=[];__S.pellets=[];__S._poops=[];performance.now=()=>5000;Date.now=()=>1.7e12;Math.random=()=>0.5;__R();__scene();const cv=document.getElementById('aquariumCanvas');const d=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;let h=0;for(let i=0;i<d.length;i+=4)h=(h*31+d[i]+d[i+1]*7+d[i+2]*13)>>>0;return [h,cv.toDataURL(),JSON.stringify(__S.hardscapeItems.map(h=>[h.uid,h.id,h.nx,h.ny]))];},pre);
 if(!seen[u[0]]){seen[u[0]]={n:0,items:u[2]};fs.writeFileSync(`${out}/art3/rep_${Object.keys(seen).length}.png`,Buffer.from(u[1].split(',')[1],'base64'));}seen[u[0]].n++;await c.close();}
console.log(JSON.stringify(Object.values(seen)));await b.close();})();
