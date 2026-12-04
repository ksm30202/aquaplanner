const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:430,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.argv[2]+'/site/index.html?lang=ko');await p.waitForTimeout(1500);
const r=await p.evaluate(async()=>{
  const W=800,H=480,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#1d5a6e');g.addColorStop(1,'#0f3140');x.fillStyle=g;x.fillRect(0,0,W,H);
  x.fillStyle='#2b2118';x.fillRect(0,H*0.84,W,H*0.16);
  x.strokeStyle='#6b4a2a';x.lineCap='round';
  [[200,400,260,250,18],[260,250,330,190,10],[260,250,215,180,8],[330,190,380,170,6],[420,403,470,300,16],[470,300,520,260,8],[470,300,440,240,6]].forEach(([a,b2,c2,d2,w])=>{x.lineWidth=w;x.beginPath();x.moveTo(a,b2);x.lineTo(c2,d2);x.stroke();});
  x.fillStyle='#7a5530';x.beginPath();x.ellipse(600,395,40,18,0,0,Math.PI*2);x.fill();   // brown rock/leaf litter
  x.fillStyle='#2f8f3a';for(let i=0;i<9;i++){x.fillRect(640+i*16,180+((i*37)%80),9,224-((i*37)%80));}
  const ell=(cx,cy,rx,ry,col)=>{x.fillStyle=col;x.beginPath();x.ellipse(cx,cy,rx,ry,0,0,Math.PI*2);x.fill();};
  [[300,120],[350,140],[400,115],[450,150],[520,130],[560,160]].forEach(([a,b2])=>{ell(a,b2,16,5,'#3b9cff');ell(a-12,b2+3,8,3,'#e0303a');});
  [[330,300],[520,330]].forEach(([a,b2])=>ell(a,b2,22,13,'#ff8a1e'));
  const img=new Image(); img.src=c.toDataURL(); await img.decode();
  const ph=window.__ph; ph.photo.img=img; ph.photo._tank={w:600,h:360};
  const pr=ph.analyzePhotoLayout();
  const fish=ph.detectFishInPhoto(pr.floor, pr.items.filter(it=>it.kind==='hardscape').map(it=>it.box));
  return {cb:window.__cb,b2:window.__b2,floor:pr.floor, hard:pr.items.filter(i=>i.kind==='hardscape').map(i=>i.id), fish:fish.map(f=>f.id+'×'+f.count)};
});
console.log(JSON.stringify(r));console.log('errors',errs);await b.close();})();
