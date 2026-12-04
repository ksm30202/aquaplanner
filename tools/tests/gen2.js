const { chromium } = require('playwright'); const fs=require('fs');
const ids=JSON.parse(process.argv[3]); const out=process.argv[4]; const P=JSON.parse(process.argv[5]||'{}');
(async()=>{const b=await chromium.launch();const p=await b.newPage();
await p.goto('file://'+process.argv[2]+'/site2/index.html?lang=ko');await p.waitForTimeout(1200);
for (const id of ids){
 const url=await p.evaluate(([id,P])=>{const c=document.createElement('canvas');c.width=480;c.height=300;const x=c.getContext('2d');
  const g=x.createLinearGradient(0,0,0,300);g.addColorStop(0,'rgb(17,57,92)');g.addColorStop(0.5,'rgb(11,42,70)');g.addColorStop(1,'rgb(5,26,45)');x.fillStyle=g;x.fillRect(0,0,480,300);
  const sp=__d.SPECIES.find(s=>s.id===id);
  if(sp){ x.save();x.translate(240,P.fy||150); __d.drawFishIllustration(x,sp,P.fw||380,P.fh||190,0); x.restore(); }
  else { const pl=__d.PLANTS.find(s=>s.id===id); const isFl=pl.zone==='fl';
   x.fillStyle='rgb(59,43,30)'; x.fillRect(0,270,480,30);
   const w=P.pw||300,h=P.ph||266; x.save(); x.translate(240, 270-0.46*h); __d.drawPlantIllustration(x,id,w,h,id,0); x.restore(); }
  return c.toDataURL('image/jpeg',0.86);},[id,P]);
 fs.writeFileSync(out+'/'+id+'.jpg',Buffer.from(url.split(',')[1],'base64'));
}
await b.close();})();
