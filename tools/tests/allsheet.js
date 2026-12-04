const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();
await p.goto('file://__TESTDIR__/site2/index.html?lang=ko');await p.waitForTimeout(1200);
const ids=await p.evaluate(()=>__d.SPECIES.filter(s=>s.cat!=='turtle').map(s=>s.id));
const per=36;
for(let k=0;k*per<ids.length;k++){const list=ids.slice(k*per,(k+1)*per);
const url=await p.evaluate((list)=>{const cols=6,cw=200,ch=120;const c=document.createElement('canvas');c.width=cols*cw;c.height=Math.ceil(list.length/cols)*ch;const x=c.getContext('2d');
x.fillStyle='#0b2a46';x.fillRect(0,0,c.width,c.height);
list.forEach((id,i)=>{const sp=__d.SPECIES.find(s=>s.id===id);const cx=(i%cols)*cw+cw/2,cy=Math.floor(i/cols)*ch+ch/2-10;
x.save();x.translate(cx,cy);__d.drawFishIllustration(x,sp,160,75,0);x.restore();x.fillStyle='#fff';x.font='11px sans-serif';x.textAlign='center';x.fillText(sp.name.ko.slice(0,14)+' · '+sp.shape,cx,cy+50);});
return c.toDataURL();},list);
require('fs').writeFileSync(process.argv[2]+'/all'+k+'.png',Buffer.from(url.split(',')[1],'base64'));}
await b.close();})();
