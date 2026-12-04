const { chromium } = require('playwright');const out=process.argv[2];
(async()=>{const b=await chromium.launch();
const c=await b.newContext({viewport:{width:1100,height:800},deviceScaleFactor:1});await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_theme','dark')});const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+out+'/site3/index.html?lang=ko');await p.waitForTimeout(800);
await p.evaluate(()=>{__apply('advanced_wildbetta');__S.stockCounts={};__S.fish=[];__R();});await p.waitForTimeout(400);
for(const ny of [0.15,0.2,0.25,0.3,0.36,0.4,0.45,0.5,0.6]){
 const r=await p.evaluate(async(ny)=>{const it=__S.plantItems.find(x=>x.id==='pl_javafern');it.nx=0.587;it.ny=ny;it.fall=true;__R();await new Promise(r=>setTimeout(r,250));const cv=document.getElementById('aquariumCanvas');const tk=__tkb({width:cv.offsetWidth,height:cv.offsetHeight});const bd=__S._itemBounds.find(x=>x.uid===it.uid);const h=(__S._hardNorm||[]).map(h=>{if(!h.tops)return null;const i=Math.round((0.587-h.tops.x0)/h.tops.bw);return (h.tops.lv[i]||[]).map(y=>+y.toFixed(3))});return JSON.stringify({ny,baseN:+((bd.baseY-tk.y)/tk.h).toFixed(3),lv:h})},ny);
 console.log(r);}
await b.close();})();
