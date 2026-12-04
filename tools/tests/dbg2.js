const { chromium } = require('playwright');const out=process.argv[2];
(async()=>{const b=await chromium.launch();
const c=await b.newContext({viewport:{width:1100,height:800},deviceScaleFactor:1});await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_theme','dark')});const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+out+'/site3/index.html?lang=ko');await p.waitForTimeout(800);
const pre='advanced_wildbetta',pid='pl_javafern';
await p.evaluate(pre=>{__apply(pre);__S.stockCounts={};__S.fish=[];__R();document.getElementById('aquariumCanvas').scrollIntoView({block:'center'});},pre);await p.waitForTimeout(400);
const info=async()=>p.evaluate(pid=>{const cv=document.getElementById('aquariumCanvas');const r=cv.getBoundingClientRect();const it=__S.plantItems.find(x=>x.id===pid);const bd=__S._itemBounds.find(x=>x.uid===it.uid);return {r:[r.x,r.y],bd,ny:it.ny,nx:it.nx,fall:it.fall};},pid);
const tank=await p.evaluate(()=>{const cv=document.getElementById('aquariumCanvas');return __tkb({width:cv.offsetWidth,height:cv.offsetHeight});});
const lv=await p.evaluate(()=>{const o=[];(__S._hardNorm||[]).forEach(h=>{if(!h.tops?.lv)return;h.tops.lv.forEach((L,i)=>{const x=h.tops.x0+i*h.tops.bw;const U=[...new Set(L.map(y=>+y.toFixed(3)))].filter(y=>y<(__S._floorNy??0.9)-0.02);if(U.length)o.push({x,U});});});return o;});
const multi=lv.filter(o=>o.U.length>=2&&o.U[o.U.length-1]-o.U[0]>0.08&&o.x>0.12&&o.x<0.88);
const m=multi[Math.floor(multi.length/2)];console.log(JSON.stringify(m));
const drop=async(nx,nyBase)=>{const I=await info();const gx=I.r[0]+I.bd.x+I.bd.w/2, gy=I.r[1]+I.bd.y+I.bd.h*0.4;const tx=I.r[0]+tank.x+nx*tank.w+(gx-(I.r[0]+I.bd.baseX)), ty=I.r[1]+tank.y+nyBase*tank.h+(gy-(I.r[1]+I.bd.baseY));
  await p.mouse.move(gx,gy);await p.mouse.down();console.log('grab',gx.toFixed(1),gy.toFixed(1),'target',tx.toFixed(1),ty.toFixed(1),await p.evaluate(()=>JSON.stringify({drag:__S.draggingUid,off:__S.dragOffset,ny:(__S.plantItems.find(x=>x.id==='pl_javafern')||{}).ny,sy:scrollY})));await p.mouse.move(tx,ty,{steps:8});console.log('moved',await p.evaluate(()=>JSON.stringify({ny:(__S.plantItems.find(x=>x.id==='pl_javafern')||{}).ny,sy:scrollY})));await p.mouse.up();await p.waitForTimeout(150);const J=await info();console.log('drop to',nx.toFixed(3),nyBase.toFixed(3),'→ nx',J.nx.toFixed(3),'ny',J.ny.toFixed(3),'bd',JSON.stringify(J.bd));return J;};
const hi=m.U[0],lo2=m.U.find(y=>y>hi+0.08);
{const I=await info();console.log('init ny',I.ny,'nx',I.nx,'baseN',(I.bd.baseY-tank.y)/tank.h,'tank',JSON.stringify(tank));}
await drop(m.x,hi-0.05);await p.screenshot({path:out+'/art/dbg_drop1.png'});
await drop(m.x,(hi+lo2)/2+0.01);await drop(0.9,0.95);
await b.close();})();
