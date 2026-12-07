const { chromium } = require('playwright');
const out=process.argv[2];
(async()=>{const b=await chromium.launch();const errs=[];const R=[];const ok=(name,cond,info='')=>{R.push(`${cond?'PASS':'FAIL'} ${name} ${info}`);};
const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,userAgent:'Mozilla/5.0 Chrome/131 Mobile'});await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_theme','dark')});
const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='warning'&&/frame skipped/.test(m.text()))errs.push(m.text())});
await p.goto('file://'+out+'/site3/index.html?lang=ko');await p.waitForTimeout(800);
await p.locator('[data-start="fish"]').click();await p.locator('[data-preset-apply="intermediate"]').click();await p.waitForTimeout(600);
// measure where body pixels sit (vertical centroid) in head / middle / tail columns over a beat
const motion=await p.evaluate(()=>{
 const meas=(id,sn)=>{const sp=SPECIES.find(s=>s.id===id);const st=__swimStyle(sp);const len=120;const cv=document.createElement('canvas');cv.width=420;cv.height=300;const x=cv.getContext('2d');
  const ent={key:'m_'+id,phase:0,_sn:sn,_bend:0};const shots=[];
  for(let k=0;k<12;k++){ent.phase=k/12*Math.PI*2;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,420,300);x.setTransform(1,0,0,1,210,150);__drawSwim(x,ent,sp,len,st,null);shots.push(x.getImageData(0,0,420,300).data);}
  // body extent from the first shot
  const d0=shots[0];let L=420,Rr=0;for(let X=0;X<420;X++)for(let Y=0;Y<300;Y++)if(d0[(Y*420+X)*4+3]>60){L=Math.min(L,X);Rr=Math.max(Rr,X);break;}
  const span=Rr-L;const band=(f0,f1)=>[Math.round(L+span*f0),Math.round(L+span*f1)];
  const cen=(d,[X0,X1])=>{let s=0,n=0;for(let X=X0;X<X1;X++)for(let Y=0;Y<300;Y++)if(d[(Y*420+X)*4+3]>60){s+=Y;n++;}return n?s/n:NaN};
  const rng=(b)=>{const v=shots.map(d=>cen(d,b)).filter(x=>!isNaN(x));return Math.max(...v)-Math.min(...v)};
  const lefts=shots.map(d=>{for(let X=0;X<420;X++)for(let Y=0;Y<300;Y++)if(d[(Y*420+X)*4+3]>60)return X;return 0;});
  return {head:+rng(band(0.82,0.95)).toFixed(2),mid:+rng(band(0.45,0.55)).toFixed(2),tail:+rng(band(0.05,0.2)).toFixed(2),len:Math.max(...lefts)-Math.min(...lefts)}};
 return {neon:meas('tr_neon',1),neonSlow:meas('tr_neon',0),loach:meas('kr_loach',1),angel:meas('tr_angelfish',1),goldfish:meas('tr_goldfish',1)};});
ok('W1 tail beat seen from the side: head steady, the tail end shortens and lengthens, with a slight rise and fall (neon)',motion.neon.head<0.5&&motion.neon.len>=3&&motion.neon.tail>0.3&&motion.neon.tail<4,JSON.stringify(motion.neon));
ok('W2 loaches wave along the body (mid moves more than a neon\'s)',motion.loach.tail>motion.neon.tail*1.5,JSON.stringify([motion.loach,motion.neon]));
ok('W3 tall angelfish glide: body bends much less than a neon\'s',motion.angel.head<0.5&&(await p.evaluate(()=>__swimStyle(SPECIES.find(s=>s.id==='tr_angelfish')).amp<__swimStyle(SPECIES.find(s=>s.id==='tr_neon')).amp*0.6)),JSON.stringify([motion.angel,motion.neon]));
ok('W4 faster swimming = bigger tail swing',motion.neon.len>=motion.neonSlow.len*1.8&&motion.neon.len>motion.neonSlow.len,JSON.stringify([motion.neonSlow,motion.neon]));
// fin motion loops: every species looks identical at phase 0 and 2π (so cached frames never pop)
const loop=await p.evaluate(()=>{const bad=[];const cv=document.createElement('canvas');cv.width=160;cv.height=120;const x=cv.getContext('2d');
 SPECIES.filter(s=>s.shape&&__swimStyle(s)).forEach(sp=>{const img=(ph)=>{x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,160,120);x.setTransform(1,0,0,1,80,60);drawFishIllustrationHook(x,sp,100,300,ph);return x.getImageData(0,0,160,120).data};
  const a=img(0.3),b2=img(0.3+Math.PI*2);let diff=0;for(let i=0;i<a.length;i+=4)if(Math.abs(a[i+3]-b2[i+3])>40)diff++;if(diff>30)bad.push(sp.id+':'+diff);});return bad;}).catch(e=>['ERR '+e.message]);
ok('W5 all fin movements of strip-rendered fish loop every beat (no frame pop)',loop.length===0,JSON.stringify(loop.slice(0,8)));
// own-motion animals don't use the strip renderer
const own=await p.evaluate(()=>['turtle','shrimp','snail','stingray','eel','crayfish'].map(sh=>[sh,!!__swimStyle({shape:sh})]));
ok('W6 turtles, shrimp, snails, rays, eels keep their own motion',own.every(([,v])=>!v),JSON.stringify(own));
// turning: swings round through a narrow profile over several frames
const turn=await p.evaluate(async()=>{__S.stockCounts={tr_neon:1};__S.fishAge={};__R();const e=__S.entities[0];e.nx=0.5;e.ny=0.4;await new Promise(r=>setTimeout(r,300));e.facing=1;e._fv=1;
 e.facing=-1;e.angle=Math.PI;e.hT=Math.PI;e.wT=1e6;const tr=[];for(let i=0;i<30;i++){await new Promise(r=>requestAnimationFrame(r));tr.push(+e._fv.toFixed(2));e.facing=-1;}return tr});
ok('W7 turning passes through a narrow, bent profile instead of flipping',turn[0]>-0.5&&turn.some(v=>Math.abs(v)<0.5)&&turn[turn.length-1]===-1,JSON.stringify(turn.slice(0,12)));
// pitch follows rising / diving
const pitch=await p.evaluate(async()=>{const e=__S.entities[0];const go=async(a)=>{for(let i=0;i<60;i++){e.angle=a;e.turnRate=0;e.speed=0.002;e.nx=0.5;e.ny=0.45;await new Promise(r=>requestAnimationFrame(r));}return e.tilt};return {up:await go(-0.9),level:await go(0),down:await go(0.9)}});
ok('W8 nose up when rising, down when diving, level when cruising',pitch.up<-0.15&&pitch.down>0.15&&Math.abs(pitch.level)<0.12,JSON.stringify(pitch));
// a busy tank: cost, cache bound, no errors (all species, fry, sick)
const perf=await p.evaluate(async()=>{const ids=SPECIES.filter(s=>s.shape).map(s=>s.id).slice(0,60);__S.stockCounts={};ids.forEach(id=>__S.stockCounts[id]=1);__S.fishAge={};__R();Object.keys(__S.fishAge).forEach((k,i)=>{__S.fishAge[k]=i%5===0?-10:300;if(i%7===0)__S.fishSick[k]={t:['ich','fin','fungus'][i%3],sev:0.5,d:1}});__R();
 await new Promise(r=>setTimeout(r,1500));const g=document.getElementById('aquariumCanvas').getContext('2d');const time=(on)=>{__swimOn(on);for(let i=0;i<5;i++)__scene();const t0=performance.now();for(let i=0;i<40;i++){__scene();g.getImageData(0,0,1,1);}return (performance.now()-t0)/40};
 const off=time(false),on=time(true);__swimOn(true);return {off:+off.toFixed(2),on:+on.toFixed(2),cache:__swimCache(),n:__S.entities.length}});
ok('W9 60-animal tank: swimming adds little to a painted frame (at most 1.3× + 3 ms)',perf.on<perf.off*1.3+3,JSON.stringify(perf));
ok('W9 sprite cache stays bounded',perf.cache<=420,perf.cache);
await p.waitForTimeout(2500);
await p.locator('#aquariumCanvas').screenshot({path:out+'/swim_busy.png'});
ok('no page errors',errs.length===0,errs.join(' | '));
console.log(R.join('\n'));await b.close();})();
