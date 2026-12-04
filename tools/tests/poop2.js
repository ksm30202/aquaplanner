const { chromium } = require('playwright');
const out=process.argv[2];
(async()=>{const b=await chromium.launch();const errs=[];const R=[];const ok=(name,cond,info='')=>{R.push(`${cond?'PASS':'FAIL'} ${name} ${info}`);};
const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,userAgent:'Mozilla/5.0 Chrome/131 Mobile'});
await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_theme','dark')});
const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+out+'/site3/index.html?lang=ko');await p.waitForTimeout(800);
await p.locator('[data-start="fish"]').click();await p.locator('#presetModal button:visible').filter({hasText:/적용/}).nth(2).click();await p.waitForTimeout(600);
await p.evaluate(()=>{__S.stockCounts={tr_ryukin:3,tr_neon:10};__S.fishAge={};__R();Object.keys(__S.fishAge).forEach(k=>__S.fishAge[k]=400);__S._poops=[];__R();});
await p.waitForTimeout(300);
// P1 feeding fills guts
await p.locator('#btnFeed').click();const tFeed=Date.now();
let fed=0;for(let i=0;i<40&&fed<5;i++){await p.waitForTimeout(250);fed=await p.evaluate(()=>__S.entities.filter(e=>e.gut>0).length);}
ok('P1 eating fills the gut',fed>=3,fed);
const dg=await p.evaluate(()=>__S.entities.filter(e=>e.gut>0).map(e=>Math.round(e.digest)));
const ran=(Date.now()-tFeed)*0.06*1.15+30;   // the timer starts when a fish first eats: by now it has run for up to the time since feeding (60 per second)
ok('P1 digestion takes 30 s–2 min',dg.every(d=>d>=1800-ran&&d<=7200),JSON.stringify([dg,Math.round(ran)]));
// speed digestion up for the test
const n0=await p.evaluate(()=>{__S._poops=[];__S.entities.forEach(e=>{if(e.gut>0)e.digest=30});return __S.entities.filter(e=>e.gut>0).length});
await p.waitForTimeout(1500);
const after=await p.evaluate(()=>({n:__S._poops.length,att:__S._poops.filter(q=>q.ent).length}));
ok('P1 fed fish pass waste afterwards',after.n>=n0,JSON.stringify([n0,after]));
// P2 goldfish string trails from the vent
const gold=await p.evaluate(()=>{const e=__S.entities.find(e=>e.sp.id==='tr_ryukin');e.ny=0.4;const q=__sp(e,true);q.hold=600;return __S._poops.indexOf(q)});
const tr=[];for(let i=0;i<8;i++){await p.waitForTimeout(150);tr.push(await p.evaluate((i)=>{const q=__S._poops[i];const e=q.ent;if(!e)return {det:true};const lenN=e.sp.sizeCm/__dims().w;return {dx:Math.abs(q.nx-(e.nx+(e.jx||0)))/lenN,dy:Math.abs(q.ny-e.ny),face:q.face===(e.facing<0?-1:1)}},gold));}
ok('P2 string hangs at the vent while swimming',tr.every(t=>!t.det&&t.dx<0.45&&t.face),JSON.stringify(tr.slice(0,3)));
await p.locator('#aquariumCanvas').screenshot({path:out+'/pp_trail.png'});
await p.evaluate((i)=>{__S._poops[i].hold=0},gold);await p.waitForTimeout(400);
const det=await p.evaluate((i)=>{const q=__S._poops[i];return {e:!!q.ent,ny:q.ny}},gold);await p.waitForTimeout(1500);
const det2=await p.evaluate((i)=>__S._poops[i]?.ny,gold);
ok('P2 then breaks off and sinks',!det.e&&det2>det.ny,JSON.stringify([det,det2]));
// P3 sizes by species
const sz=await p.evaluate(()=>{const g=__S.entities.find(e=>e.sp.id==='tr_ryukin'),n=__S.entities.find(e=>e.sp.id==='tr_neon');return [__sp(g,true).cm,__sp(n,true).cm]});
ok('P3 goldfish droppings bigger than neon',sz[0]>sz[1]*2,JSON.stringify(sz));
// P4 bounds over time with lots of droppings
await p.evaluate(()=>{__S.entities.forEach(e=>{e.gut=3;e.digest=Math.random()*600})});
let bad=0,smp=0,maxN=0;for(let i=0;i<40;i++){await p.waitForTimeout(250);const r=await p.evaluate(()=>{const fl=__S._floorNy,sn=1-0.92*Math.max(0.4,Math.min(1,__S.waterLevel??1));return __S._poops.map(q=>q.nx<0||q.nx>1||q.ny>fl+0.002||q.ny<sn-0.01)});maxN=Math.max(maxN,r.length);r.forEach(x=>{smp++;if(x)bad++});}
ok('P4 droppings stay in the water, above the floor',bad===0,`${bad}/${smp} max ${maxN}`);
ok('P4 count capped',maxN<=62,maxN);
await p.locator('#aquariumCanvas').screenshot({path:out+'/pp_many.png'});
// P5 shrimp & snails pick over droppings
const clean=async(stock)=>p.evaluate(async(st)=>{__S.stockCounts=st;__S.fishAge={};__R();Object.keys(__S.fishAge).forEach(k=>__S.fishAge[k]=400);__R();__S._poops=[];
 const fl=__S._floorNy;for(let i=0;i<12;i++)__S._poops.push({nx:0.1+i*0.07,ny:fl-0.004,vy:0,kind:'string',cm:0.6,life:1,rot:1.5,seed:1,col:'#4b3a26',tw:60,th:45,settled:true});
 __S.entities.forEach(e=>{e.poopLook=0});await new Promise(r=>setTimeout(r,8000));return {left:__S._poops.filter(q=>q.cm===0.6).reduce((a,q)=>a+q.life,0),eaters:__S.entities.filter(e=>e.poop).length}},stock);
const noCrew=await clean({tr_neon:6});const crew=await clean({tr_neon:6,sh_cherry:10,sh_nerite:3});
ok('P5 shrimp & snails eat droppings',crew.left<noCrew.left-0.5,JSON.stringify([noCrew,crew]));
const shFloor=await p.evaluate(()=>{const fl=__S._floorNy;return __S.entities.filter(e=>e.sp.shape==='shrimp'&&e.mode==='feed').every(e=>e.ny>fl-0.2)});ok('P5 grazing shrimp stay near the bottom',shFloor);
// P6 removing a fish while its string hangs
const p6=await p.evaluate(async()=>{__S.stockCounts={tr_ryukin:2};__S.fishAge={};__R();const e=__S.entities[1];const q=__sp(e,true);q.hold=999;__S.stockCounts={tr_ryukin:1};__R();await new Promise(r=>setTimeout(r,300));return {ent:!!q.ent,alive:__S._poops.includes(q)}});
ok('P6 removed fish drops its string',!p6.ent&&p6.alive,JSON.stringify(p6));
// P7 sick fish: pale
const p7=await p.evaluate(()=>{const e=__S.entities[0];__S.fishSick={[e.key]:{t:'fin',sev:0.5,d:1}};const q=__sp(e,true);__S.fishSick={};return q.col});ok('P7 sick fish pass pale waste',p7==='#d6d3d1');
// P8 preview: none new
const p8=await p.evaluate(async()=>{__S._poops=[];__S.previewDays=30;__S.entities.forEach(e=>{e.gut=2;e.digest=1});await new Promise(r=>setTimeout(r,800));const n=__S._poops.length;__S.previewDays=0;return n});ok('P8 no droppings in preview',p8===0,p8);
// P9 turtle: basking no waste, eating → blob
await p.evaluate(()=>{__S._poops=[];const id=SPECIES.find(s=>s.cat==='turtle').id;__S.stockCounts={[id]:1};__S.fishAge={};__R();});
const p9=await p.evaluate(async()=>{const e=__S.entities[0];const q=__sp(e,true);return q.kind});ok('P9 turtle droppings are lumps',p9==='blob');
ok('no page errors',errs.length===0,errs.join(' | '));
console.log(R.join('\n'));await b.close();})();
