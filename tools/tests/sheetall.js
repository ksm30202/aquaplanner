const { chromium } = require('playwright');const out=process.argv[2];
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+out+'/site3/index.html?lang=ko');await p.waitForTimeout(1000);
const ids=await p.evaluate(()=>SPECIES.filter(s=>s.shape).map(s=>s.id));
const per=24;for(let k=0;k*per<ids.length;k++){const chunk=ids.slice(k*per,(k+1)*per);
 const url=await p.evaluate((ch)=>{const cols=4,cw=300,chh=170;const c=document.createElement('canvas');c.width=cw*cols;c.height=chh*Math.ceil(ch.length/cols);const x=c.getContext('2d');x.fillStyle='#0b1a2e';x.fillRect(0,0,c.width,c.height);
  ch.forEach((id,i)=>{const sp=SPECIES.find(s=>s.id===id);const cx=(i%cols)*cw,cy=Math.floor(i/cols)*chh;x.save();x.translate(cx+cw/2,cy+chh/2+8);const big=sp.cat==='turtle'?170:(sp.shape==='shrimp'||sp.shape==='snail'?150:230);__dfi(x,sp,big,big*0.55,0.6);x.restore();x.fillStyle='#e2e8f0';x.font='13px sans-serif';x.fillText(sp.name.ko.slice(0,22),cx+6,cy+16);x.fillStyle='#64748b';x.font='10px sans-serif';x.fillText(sp.id+' · '+sp.shape,cx+6,cy+30);});
  return c.toDataURL('image/png');},chunk);
 require('fs').writeFileSync(`${out}/all_${k}.png`,Buffer.from(url.split(',')[1],'base64'));}
console.log(ids.length,errs);await b.close();})();
