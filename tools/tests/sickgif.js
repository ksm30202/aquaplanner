const { chromium } = require('playwright');const D=process.argv[2];
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1000,height:420}})).newPage();
await p.addInitScript(()=>sessionStorage.setItem('aq_intro_seen','1'));
await p.goto('file://'+D+'/site3/index.html?real=1');await p.waitForTimeout(400);
await p.evaluate(()=>{__rs({id:'tr_guppy',_sex:'m'});__rs({id:'tr_guppy',_sex:'f'});});await p.waitForTimeout(800);
for(let k=0;k<12;k++){
 await p.evaluate((k)=>{let c=document.getElementById('fg');if(!c){c=document.createElement('canvas');c.id='fg';c.width=1000;c.height=420;c.style.cssText='position:fixed;left:0;top:0;z-index:99999';document.body.appendChild(c);}
  const g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.fillStyle='#0e3c5a';g.fillRect(0,0,1000,420);
  [['m',250],['f',750]].forEach(([sx,cx])=>{const r=__rs({id:'tr_guppy',_sex:'m'});g.save();g.translate(cx,210);
   // same body wave as the tank uses (strips), on top of the fin motion
   const o=document.createElement('canvas');o.width=520;o.height=420;const og=o.getContext('2d');og.translate(260,210);__drf(og,r,420,(sx==='f'?k*0.5:k)/12*Math.PI*2,sx==='f'?{sev:0.7}:null);
   const N=40,len=420/1.08,ph=k/12*Math.PI*2;for(let i=0;i<N;i++){const sx0=i*520/N,xl=-260+sx0+6.5;const t=Math.max(0,Math.min(1,(0.5*len-xl)/(len*1.25)));const e=Math.pow(Math.max(0,(t-0.28)/0.72),2.2);const dy=0.055*len*e*Math.sin(Math.PI*2*0.85*t-ph);g.drawImage(o,sx0,0,520/N+1,420,-260+sx0,-210+dy,520/N+1,420);}
   g.restore();});},k);
 await (await p.$('#fg')).screenshot({path:D+`/gs_${k}.png`});}
await b.close();})();
