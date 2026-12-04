const { chromium } = require('playwright');const out=process.argv[2];
(async()=>{const b=await chromium.launch();const errs=[];const R=[];const ok=(n,c,i='')=>R.push(`${c?'PASS':'FAIL'} ${n} ${i}`);
const c=await b.newContext({viewport:{width:1100,height:800},deviceScaleFactor:1});await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_theme','dark')});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+out+'/site3/index.html?lang=ko');await p.waitForTimeout(800);
for(const [pre,pid] of [['beginner_betta','pl_anubias'],['advanced_wildbetta','pl_javafern'],['starter','pl_javafern']]){
 await p.evaluate(pre=>{__apply(pre);__S.stockCounts={};__S.fish=[];__R();document.getElementById('aquariumCanvas').scrollIntoView({block:'center'});},pre);await p.waitForTimeout(400);
 const info=async()=>p.evaluate(pid=>{const cv=document.getElementById('aquariumCanvas');const r=cv.getBoundingClientRect();const it=__S.plantItems.find(x=>x.id===pid);const bd=__S._itemBounds.find(x=>x.uid===it.uid);const tk={x:0,y:0};return {r:[r.x,r.y],bd,ny:it.ny,nx:it.nx,fall:it.fall};},pid);
 const tank=await p.evaluate(()=>{const cv=document.getElementById('aquariumCanvas');return __tkb({width:cv.offsetWidth,height:cv.offsetHeight});});
 const I0=await info();
 // 1) grab and wiggle in place → stays on the same surface
 const gx=I0.r[0]+I0.bd.x+I0.bd.w/2, gy=I0.r[1]+I0.bd.y+I0.bd.h*0.4;
 await p.mouse.move(gx,gy);await p.mouse.down();await p.mouse.move(gx+3,gy+2,{steps:3});await p.mouse.move(gx,gy,{steps:3});await p.mouse.up();await p.waitForTimeout(150);
 const I1=await info();ok(`D ${pre} ${pid}: grabbing and letting go keeps it on its perch`,Math.abs(I1.bd.baseY-I0.bd.baseY)<4,`${I0.bd.baseY.toFixed(1)}→${I1.bd.baseY.toFixed(1)}`);
 // find columns with 2+ levels on the wood, and the topmost
 const lv=await p.evaluate(()=>{const o=[];(__S._hardNorm||[]).forEach(h=>{if(!h.tops?.lv)return;h.tops.lv.forEach((L,i)=>{const x=h.tops.x0+i*h.tops.bw;const U=[...new Set(L.map(y=>+y.toFixed(3)))].filter(y=>y<(__S._floorNy??0.9)-0.02);if(U.length)o.push({x,U});});});return o;});
 console.log(pre,'cols',JSON.stringify(lv.filter(o=>o.U.length>=2).map(o=>[+o.x.toFixed(3),...o.U])));const multi0=lv.filter(o=>o.U.length>=2&&o.U[1]-o.U[0]>0.07&&o.x>0.12&&o.x<0.88);const mlow=multi0.filter(o=>o.U[0]>0.4);const multi=mlow.length?mlow:multi0;
 const drop=async(nx,nyBase)=>{const I=await info();const gx=I.r[0]+I.bd.x+I.bd.w/2, gy=I.r[1]+I.bd.y+I.bd.h*0.4;const tx=I.r[0]+tank.x+nx*tank.w+(gx-(I.r[0]+I.bd.baseX)), ty=I.r[1]+tank.y+nyBase*tank.h+(gy-(I.r[1]+I.bd.baseY));
   await p.mouse.move(gx,gy);await p.mouse.down();await p.mouse.move(tx,ty,{steps:8});await p.mouse.up();await p.waitForTimeout(150);const J=await info();return {J,baseN:(J.bd.baseY-tank.y)/tank.h};};
 if(multi.length&&pre!=='starter'){const m=multi[Math.floor(multi.length/2)];const hi=m.U[0],lo2=m.U[1];   // the very next surface down (thin roots can have several close together)

  console.log('pick',m.x.toFixed(3),hi,lo2);let d=await drop(m.x,hi-0.05);ok(`D ${pre}: dropped above the wood → lands on its top limb`,Math.abs(d.baseN-hi)<0.05,`want≈${hi.toFixed(3)} got ${d.baseN.toFixed(3)}`);
  d=await drop(m.x,(hi+lo2)/2+0.01);ok(`D ${pre}: dropped under that limb → lands on the lower arm, not the top`,Math.abs(d.baseN-lo2)<0.05,`want≈${lo2.toFixed(3)} got ${d.baseN.toFixed(3)}`);
  d=await drop(m.x,hi-0.05);ok(`D ${pre}: and back up onto the top limb`,Math.abs(d.baseN-hi)<0.05,`got ${d.baseN.toFixed(3)}`);
 } else ok(`D ${pre}: (stones only — no stacked surfaces, top/floor checks only)`,pre==='starter');
 // dropped down on the substrate → stays on the floor
 const fl=await p.evaluate(()=>(__S._floorNy??0.9)-(window.__tny?__tny(0.9):0));const d=await drop(0.9,0.95);ok(`D ${pre}: dropped on the substrate → planted on the floor (mounds included)`,d.baseN>fl-0.04,d.baseN.toFixed(3)+' floor '+fl.toFixed(3));
}
ok('no page errors',errs.length===0,errs.join('|'));console.log(R.join('\n'));await b.close();})();
