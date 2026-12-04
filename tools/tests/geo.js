const { chromium } = require('playwright');const D=process.argv[2];
(async()=>{const b=await chromium.launch();const p=await (await b.newContext()).newPage();
await p.addInitScript(()=>sessionStorage.setItem('aq_intro_seen','1'));
await p.goto('file://'+D+'/site3/index.html');await p.waitForTimeout(500);
const r=await p.evaluate(()=>{const out={};for(const sx of ['m','f']){const sp={...SPECIES.find(s=>s.id==='tr_guppy'),_sex:sx};const L=100;const c=document.createElement('canvas');c.width=600;c.height=600;const g=c.getContext('2d');g.translate(300,300);drawFishIllustrationHook(g,sp,L,L*3,0);
const d=g.getImageData(0,0,600,600).data;let x0=1e9,x1=-1,y0=1e9,y1=-1;for(let y=0;y<600;y++)for(let x=0;x<600;x++)if(d[(y*600+x)*4+3]>40){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
out[sx]={x0:x0-300,x1:x1-300,y0:y0-300,y1:y1-300};}return out;});
console.log(JSON.stringify(r));await b.close();})();
