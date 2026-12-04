// usage: node sheet.js out.png '[["id","shapeOverride"],...]'
const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1000,height:1000}});
await p.goto('file://__TESTDIR__/site2/index.html?lang=ko');await p.waitForTimeout(1200);
const list=JSON.parse(process.argv[3]);
const url=await p.evaluate((list)=>{const cols=4,cw=240,ch=150;const c=document.createElement('canvas');c.width=cols*cw;c.height=Math.ceil(list.length/cols)*ch;const x=c.getContext('2d');
x.fillStyle='#0b2a46';x.fillRect(0,0,c.width,c.height);
list.forEach(([id,shape],i)=>{const sp0=__d.SPECIES.find(s=>s.id===id);const sp=Object.assign({},sp0,shape?{shape}:{});const cx=(i%cols)*cw+cw/2,cy=Math.floor(i/cols)*ch+ch/2-8;
x.save();x.translate(cx,cy);__d.drawFishIllustration(x,sp,190,95,0);x.restore();x.fillStyle='#fff';x.font='12px sans-serif';x.textAlign='center';x.fillText(sp0.name.ko+' · '+sp.shape,cx,cy+62);});
return c.toDataURL();},list);
require('fs').writeFileSync(process.argv[2],Buffer.from(url.split(',')[1],'base64'));await b.close();})();
