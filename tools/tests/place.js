const { chromium } = require('playwright');const out=process.argv[2];
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1000,height:470},deviceScaleFactor:1});await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_theme','dark')});const p=await c.newPage();
await p.goto('file://'+out+'/site3/index.html?lang=ko');await p.waitForTimeout(800);
const r=await p.evaluate(()=>{__apply('beginner_betta');__S.stockCounts={};__R();__scene();const it=__S.plantItems.find(x=>x.id==='pl_anubias');const H=__S._hardNorm;const res=[];
 for(const nx of [0.25,0.3,0.35,0.4,0.45]){const row=[];for(const ny of [0.2,0.3,0.4,0.5,0.6,0.7,0.8,0.9]){it.nx=nx;it.ny=ny;__R();__scene();const ib=__S._itemBounds.find(b=>b.uid===it.uid);row.push(ny+'→'+(ib?((ib.baseY)).toFixed(0):'?'));}res.push(nx+': '+row.join(' '));}
 const tops=H.filter(h=>h.tops).map(h=>[0.25,0.3,0.35,0.4,0.45].map(x=>{const f=(x-h.tops.x0)/h.tops.bw;const v=h.tops.col[Math.round(f)];return v==null?'-':v.toFixed(2)}).join(','));return res.concat(tops);});
console.log(r.join('\n'));await b.close();})();
