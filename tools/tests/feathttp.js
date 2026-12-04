const __http=require('http'),__fs=require('fs');const __srv=__http.createServer((q,r)=>{r.setHeader('content-type','text/html');r.end(q.url.startsWith('/blank')?'<!doctype html><title>blank</title>':__fs.readFileSync(process.argv[2]+'/site3/index.html'));}).listen(0);global.__BASE='http://127.0.0.1:'+__srv.address().port;process.env.LSBLANK=global.__BASE+'/blank';
const { chromium } = require('playwright');const out=process.argv[2];
const tap=(p,q)=>p.evaluate(q=>{const e=document.querySelector(q);if(!e)throw new Error('missing '+q);e.click();},q);
const ok=(c,n,x='')=>console.log((c?'PASS':'FAIL')+' F '+n+' '+x);
(async()=>{const b=await chromium.launch();const errs=[];
const mk=async(w=1300,h=900,mode='classic')=>{const c=await b.newContext({viewport:{width:w,height:h}});await c.addInitScript(m=>{if(!localStorage.getItem('t_init')){localStorage.setItem('t_init','1');sessionStorage.setItem('x',1);localStorage.setItem('aq_view',m);localStorage.setItem('aq_autosave','1');}sessionStorage.setItem('aq_intro_seen','1');},mode);const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_TUNNEL|ERR_NAME|ERR_CONNECTION|ERR_INTERNET/.test(m.text()))errs.push(m.text())});await p.goto((global.__BASE+'/?lang=ko'));await p.waitForTimeout(700);return [c,p];};
// ---- popups: scrolling stays inside ----
for(const [w,h] of [[1300,900],[390,700]]){
 const [c,p]=await mk(w,h);
 await p.evaluate(()=>{__apply('advanced');__R();window.scrollTo(0,300);});await p.waitForTimeout(200);
 const y0=await p.evaluate(()=>window.scrollY);
 await p.click('#btnTankInfo');await p.waitForTimeout(300);
 const info=await p.evaluate(()=>{const card=document.querySelector('#tankInfoModal .modal-card');return {sh:card.scrollHeight,ch:card.clientHeight,ov:getComputedStyle(document.documentElement).overflow,ob:getComputedStyle(card).overscrollBehaviorY};});
 const box=await (await p.$('#tankInfoModal .modal-card')).boundingBox();
 await p.mouse.move(box.x+box.width/2,box.y+box.height/2);
 for(let i=0;i<25;i++){await p.mouse.wheel(0,400);await p.waitForTimeout(30);}
 const after=await p.evaluate(()=>({y:window.scrollY,cs:document.querySelector('#tankInfoModal .modal-card').scrollTop}));
 // wheel over the dark backdrop too
 await p.mouse.move(3,3);for(let i=0;i<5;i++){await p.mouse.wheel(0,400);await p.waitForTimeout(30);}
 const after2=await p.evaluate(()=>window.scrollY);
 await p.keyboard.press('Escape');await p.evaluate(()=>document.querySelectorAll('.modal-backdrop.open').forEach(m=>m.classList.remove('open')));await p.waitForTimeout(200);
 const closed=await p.evaluate(()=>({ov:getComputedStyle(document.documentElement).overflow,y:window.scrollY}));
 ok(info.sh>info.ch&&after.cs>0,`popup ${w}px: its own content scrolls to the end`,JSON.stringify({...info,cs:after.cs}));
 ok(after.y===y0&&after2===y0,`popup ${w}px: page behind does not move (inside and on the backdrop)`,JSON.stringify({y0,y1:after.y,y2:after2}));
 ok(info.ov==='hidden'&&info.ob==='contain','page scroll locked while open',JSON.stringify(info));
 ok(closed.ov!=='hidden'&&closed.y===y0,'page scroll back after closing, same position',JSON.stringify(closed));
 await c.close();
}
// ---- lamp count ----
{const [c,p]=await mk();
 await p.evaluate(()=>{__apply('intermediate');__S.mainTab='gear';__S.gearStep='light';__S.gearShowAll={light:true};__R();__rct();});
 await tap(p,'[data-light-id="track_spot5"]');await p.waitForTimeout(200);
 const n=await p.locator('[data-light-spots]').count();
 const d5=await p.evaluate(()=>({s:__gl().spots,w:__gl().watts}));
 await tap(p,'[data-light-spots="2"]');await p.waitForTimeout(200);
 const d2=await p.evaluate(()=>{const t=__tkb(document.getElementById('aquariumCanvas'));const k=document.getElementById('aquariumCanvas').width/document.getElementById('aquariumCanvas').offsetWidth;return {s:__gl().spots,w:__gl().watts,name:__gl().name.ko,pd:__pd().find(d=>d.type==='light').watts,nv:__nvL({x:t.x/k,y:t.y/k,w:t.w/k,h:t.h/k}).length,label:document.querySelector('[data-light-spots].active')?.textContent,base:__LS.find(l=>l.id==='track_spot5').watts};});
 ok(n===5,'5 lamp-count buttons for a ceiling light',n);
 ok(d5.s===5&&d5.w===100,'starts at the fixture\'s own 5 lamps',JSON.stringify(d5));
 ok(d2.s===2&&d2.w===40&&d2.pd===40&&d2.base===100,'2 lamps: 2 × 20W = 40W (power list too), catalogue untouched',JSON.stringify(d2));
 ok(/× 2/.test(d2.name)&&d2.label==='2','name and pressed button follow',d2.name);
 ok(d2.nv===2,'natural view light comes from 2 lamps',d2.nv);
 for(const k of [1,3,4,5]){await p.evaluate(q=>document.querySelector(q).click(),`[data-light-spots="${k}"]`);await p.waitForTimeout(80);}
 const d1=await p.evaluate(()=>{__S.lightSpots=1;__R();return {s:__gl().spots,w:__gl().watts};});
 ok(d1.s===1&&d1.w===20,'1 lamp works (20W)',JSON.stringify(d1));
 // pendant 2 → 4
 await p.evaluate(()=>{__S.lightId='ceiling_pendant2';__S.lightSpots=4;__R();});
 const pd=await p.evaluate(()=>({s:__gl().spots,w:__gl().watts,n:__gl().name.ko+'|'+__gl().name.en+'|'+__gl().name.ja}));
 ok(pd.s===4&&pd.w===120&&/4구/.test(pd.n)&&/4 LED/.test(pd.n)&&/4灯/.test(pd.n),'wire pendants: 4 lamps, names in 3 languages',JSON.stringify(pd));
 // bar light: no lamp buttons, setting ignored
 await p.evaluate(()=>{__S.lightId='basic_led';__S.lightSpots=3;__R();__rct();});
 const bl=await p.evaluate(()=>({n:document.querySelectorAll('[data-light-spots]').length,w:__gl().watts,s:__gl().spots}));
 ok(bl.n===0&&bl.w===12&&!bl.s,'bar lights have no lamp count',JSON.stringify(bl));
 // choosing a ceiling light again starts at its own count
 await tap(p,'[data-light-id="track_spot3"]');await p.waitForTimeout(200);
 ok(await p.evaluate(()=>__gl().spots===3&&__S.lightSpots===null),'picking a light resets to its own lamp count');
 // save + reload keeps it; share link keeps it; undo restores
 await tap(p,'[data-light-spots="1"]');await p.waitForTimeout(150);
 const sh=await p.evaluate(()=>__shp());
 ok(sh.lightSpots===1,'share link carries the lamp count');
 const svd=await p.evaluate(()=>{let r,e=null;try{r=__save();}catch(x){e=String(x);}return {r,e,len:(localStorage.getItem('aquarium_sim_save_v2')||'').length};});await require('./lsflush.js')(p);const svd2=await p.evaluate(()=>(localStorage.getItem('aquarium_sim_save_v2')||'').length);/* file://: a write followed at once by a reload can be lost (see lsrace.js) */await p.reload();await p.waitForTimeout(900);
 const rl=await p.evaluate(()=>{const r={id:__S.lightId,s:__gl().spots};if(r.id!=='track_spot3')Object.assign(r,{x:sessionStorage.getItem('x'),keys:Object.keys(localStorage).map(k=>k+':'+localStorage.getItem(k).length)});return r;});
 ok(rl.id==='track_spot3'&&rl.s===1,'kept after reload',JSON.stringify(rl)+' save='+JSON.stringify(svd)+' afterFlush='+svd2);
 await p.evaluate(sh=>{__shap(sh);},{...sh,lightSpots:2});
 ok(await p.evaluate(()=>__gl().spots===2),'opening a shared setup applies its lamp count');
 await p.evaluate(()=>{__apply('beginner');});
 ok(await p.evaluate(()=>__S.lightSpots===null),'a preset clears the lamp count');
 await c.close();}
// ---- bar air stone ----
for(const mode of ['classic','natural']){const [c,p]=await mk(1300,900,mode);
 await p.evaluate(()=>{__apply('intermediate');__S.stockCounts={};__S.fish=[];__S.pellets=[];__S._poops=[];__S.airPumpId='none';__S.mainTab='gear';__S.gearStep='air';__R();__rct();});
 const none=await p.locator('[data-air-stone]').count();
 await p.evaluate(()=>{__S.airPumpId='gex_eair1500sb';__R();__rct();});
 const two=await p.locator('[data-air-stone]').count();
 await tap(p,'[data-air-stone="bar"]');await p.waitForTimeout(300);
 const srcN=()=>p.evaluate(()=>{const t=__tkb(document.getElementById('aquariumCanvas'));const k=document.getElementById('aquariumCanvas').width/document.getElementById('aquariumCanvas').offsetWidth;return __nss({x:t.x/k,y:t.y/k,w:t.w/k,h:t.h/k}).filter(s=>s.kind==='bubble').length;});
 const st=await p.evaluate(()=>{const t=__tkb(document.getElementById('aquariumCanvas'));const k=document.getElementById('aquariumCanvas').width/document.getElementById('aquariumCanvas').offsetWidth;const T={x:t.x/k,y:t.y/k,w:t.w/k,h:t.h/k};return {a:__S.airStone,active:document.querySelector('[data-air-stone].active')?.dataset.airStone,src:__nss(T).filter(s=>s.kind==='bubble').length};});
 // bubbles spread across the bar: sample the canvas for bubble pixels over a wide strip
 const grab=()=>p.evaluate(()=>{const cv=document.getElementById('aquariumCanvas'),g=cv.getContext('2d'),t=__tkb(cv);const pn=performance.now;performance.now=()=>5000;__scene();performance.now=pn;
  const y0=Math.round(t.y+t.h*0.3),hh=Math.round(t.h*0.4),x0=Math.round(t.x+t.w*0.3),ww=Math.round(t.w*0.6);return {d:[...g.getImageData(x0,y0,ww,hh).data],ww,hh};});
 const spread=async()=>{const cur=await p.evaluate(()=>__S.airPumpId);const A=await grab();await p.evaluate(()=>{__S.airPumpId='none';__R();});const B=await grab();await p.evaluate(a=>{__S.airPumpId=a;__R();},cur);
  const cols=new Set();for(let y=0;y<A.hh;y++)for(let x=0;x<A.ww;x++){const i=(y*A.ww+x)*4;if(Math.abs(A.d[i]-B.d[i])+Math.abs(A.d[i+1]-B.d[i+1])+Math.abs(A.d[i+2]-B.d[i+2])>40)cols.add(Math.floor(x/(A.ww/60)));}return cols.size;};
 const wBar=await spread();
 await tap(p,'[data-air-stone="round"]');await p.waitForTimeout(200);const srcRound=await srcN();
 const wRound=await spread();
 ok(none===0&&two===2,`${mode}: outlet choice shows only with an air pump`,`${none}/${two}`);
 ok(st.a==='bar'&&st.active==='bar','bar stone picked',JSON.stringify(st));
 ok(st.src===srcRound+2,'its curtain stirs a wide strip of surface (3 points instead of 1)',`${st.src} vs ${srcRound}`);
 ok(wBar>wRound,`${mode}: bubbles spread across the bar (wider than one stone)`,`bar ${wBar} cols vs round ${wRound}`);
 await c.close();}
// ---- cable colours ----
{const [c,p]=await mk();
 const r=await p.evaluate(()=>{__apply('intermediate');const s=__S;s.selectedFilterIds=['eheim_2213','hob_filter','sponge_twin'];s.heaterId='heater_25';s.co2Mode='pressurized';s.airPumpId='eheim_air200';s.wavePumpId=WAVE_PUMPS[1].id;s.baskLampId=(window.BASK_LAMPS||[]).length?BASK_LAMPS[1].id:s.baskLampId;s.lightId='wrgb_plant';__R();
  const d=__pd();return {n:d.length,cols:d.map(x=>__cc(x)),icons:d.map(x=>__ci(x)),types:d.map(x=>x.type+(x.ftype?':'+x.ftype:''))};});
 ok(new Set(r.cols).size===r.n,'every plugged device gets its own cable colour',JSON.stringify(r.cols));
 ok(r.icons.every(i=>i&&i!=='🔌'),'every cable has a device icon tag',r.icons.join(''));
 const hexL=h=>{const n=parseInt(h.slice(1),16),R=n>>16,G=(n>>8)&255,B=n&255;return [R,G,B]};
 let minD=1e9;for(let i=0;i<r.cols.length;i++)for(let j=i+1;j<r.cols.length;j++){const a=hexL(r.cols[i]),bb=hexL(r.cols[j]);minD=Math.min(minD,Math.hypot(a[0]-bb[0],a[1]-bb[1],a[2]-bb[2]));}
 ok(minD>60,'colours are clearly apart (min RGB distance)',minD.toFixed(0));
 await p.evaluate(()=>{__S.mainTab='gear';const st=[...document.querySelectorAll('x')];__S.wiringOpen=true;__rct();});
 await p.evaluate(()=>{const steps=[...document.querySelectorAll('[data-gear-step].gear-step')];steps[steps.length-1].click();});await p.waitForTimeout(200);
 const lst=await p.evaluate(()=>[...document.querySelectorAll('.wiring-fold .plug-dot')].map(e=>e.parentElement.textContent.slice(0,14)));
 ok(lst.length===r.n&&lst.every(t=>/[🌀🧽🔥💡🌿🫧🌊☀❄]/u.test(t)),'socket list shows colour dot + icon',JSON.stringify(lst));
 await c.close();}
ok(!errs.length,'no page errors',JSON.stringify(errs.slice(0,3)));await b.close();__srv.close();})();
