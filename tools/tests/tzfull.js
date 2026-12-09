const { chromium } = require('playwright');
const out=process.argv[2];
(async()=>{const b=await chromium.launch();const errs=[];const R=[];const ok=(name,cond,info='')=>{R.push(`${cond?'PASS':'FAIL'} ${name} ${info}`);};
const mk=async(opt,stub)=>{const c=await b.newContext(opt);await c.addInitScript((stub)=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_theme','dark');if(stub)Element.prototype.requestFullscreen=undefined;},!!stub);const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto('file://'+out+'/site3/index.html?lang=ko');await p.waitForTimeout(800);await p.locator('[data-start="fish"]').click();await p.locator('#presetModal button:visible').filter({hasText:/적용/}).nth(2).click();await p.waitForTimeout(600);return p;};
// ---- time zones: the clock shows each visitor's local time
const seen={};
for(const tz of ['Asia/Seoul','America/New_York','Europe/London','Asia/Tokyo']){
 const p=await mk({viewport:{width:390,height:844},timezoneId:tz});
 const r=await p.evaluate(()=>{const d=new Date();return {clock:document.getElementById('simClock').textContent.trim(),local:`${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`,tz:Intl.DateTimeFormat().resolvedOptions().timeZone,title:document.getElementById('simClock').title}});
 const m=r.clock.match(/Day (\d+) · (\d\d):(\d\d)/);const diff=m?Math.abs((+m[2]*60+ +m[3])-(+r.local.slice(0,2)*60+ +r.local.slice(3))):999;
 ok(`Z1 ${tz}: tank clock = local time, Day 1 at set-up`,m&&m[1]==='1'&&(diff<=3||diff>=1437),JSON.stringify(r));
 ok(`Z1 ${tz}: time zone named in the clock tooltip`,r.title.includes(tz),r.title.slice(0,60));
 seen[tz]=r.local;
 if(tz==='Asia/Seoul'){
  const lt=await p.evaluate(()=>{__S.realTime=false;__R();__S.setupClockH=23;__S.simDay=1;__S.simHour=0;__R();const a=document.getElementById('simClock').textContent.trim();__run(2);const b=document.getElementById('simClock').textContent.trim();__S.events=[];__S.stockCounts.tr_guppy=2;__R();return {a,b,ev:__S.events[0]}});
  ok('Z2 a new day starts at local midnight (23:00 + 2h → Day 2 · 01:00)',/Day 1 · 23:00/.test(lt.a)&&/Day 2 · 01:00/.test(lt.b),JSON.stringify(lt));
  ok('Z2 growth record uses the same local day and hour',lt.ev&&lt.ev.d===2&&lt.ev.h===1,JSON.stringify(lt.ev));
  // lights follow the local clock: 10–18 timer, local 12:00 lit, 21:00 dark
  const li=await p.evaluate(()=>{__S.realTime=true;__S.lightForceOn=false;__S.nightMode=false;const set=(lh)=>{__S.setupClockH=((lh-(((__S.simDay-1)*24+__S.simHour)%24))%24+24)%24;__R();return [document.getElementById('simClock').textContent.trim(),__S.computed.isLightActuallyOn]};return [set(12),set(21)]});
  ok('Z3 the light timer follows the local clock',li[0][1]===true&&/12:00/.test(li[0][0])&&li[1][1]===false&&/21:00/.test(li[1][0]),JSON.stringify(li));
  const note=await p.evaluate(()=>{document.getElementById('btnTimeOpen').click();return document.getElementById('txtTimeNote').textContent});ok('Z4 time panel says times follow the local time zone',/현지 시간\(Asia\/Seoul\)/.test(note),note.slice(0,50));
 }
 await p.context().close();}
ok('Z1 different countries see different clock hours at the same moment',new Set(Object.values(seen).map(x=>x.slice(0,2))).size>=3,JSON.stringify(seen));
// ---- full screen is wide (landscape)
let p=await mk({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2,userAgent:'Mozilla/5.0 (Linux; Android 14) Chrome/131 Mobile'});
await p.evaluate(()=>document.getElementById('btnFullTank').click());await p.waitForTimeout(500);
const r=await p.evaluate(()=>{const c=document.getElementById('aquariumCanvas');const b=c.getBoundingClientRect();return {rot:document.body.classList.contains('tank-rot'),ow:c.offsetWidth,oh:c.offsetHeight,bw:Math.round(b.width),bh:Math.round(b.height),bx:Math.round(b.x),by:Math.round(b.y),vw:innerWidth,vh:innerHeight}});
ok('F1 upright phone: tank shown wide (landscape), filling the screen',r.rot&&r.ow===r.vh&&r.oh===r.vw&&r.ow>r.oh&&Math.abs(r.bw-r.vw)<=2&&Math.abs(r.bh-r.vh)<=2&&r.bx===0&&r.by===0,JSON.stringify(r));
await p.screenshot({path:out+'/fl_rot.png'});
await p.evaluate(()=>{__S.entities.forEach(e=>e.speed=0)});await p.waitForTimeout(300);
const hit=await p.evaluate(()=>{const h=__S._fishHits.find(x=>x.r<40)||__S._fishHits[0];const c=document.getElementById('aquariumCanvas').getBoundingClientRect();return {id:h.id,sx:c.right-h.y,sy:c.top+h.x}});
await p.touchscreen.tap(hit.sx,hit.sy);await p.waitForTimeout(300);
ok('F1 tapping a fish still picks that fish',await p.evaluate(()=>__S.selectedFishId)===hit.id,JSON.stringify(hit));
const ex=await p.evaluate(()=>{const x=document.getElementById('btnFullExit').getBoundingClientRect();return x.width>0&&x.left>=0&&x.top>=0&&x.right<=innerWidth&&x.bottom<=innerHeight});ok('F1 close button reachable',ex);
await p.evaluate(()=>document.getElementById('btnFullExit').click());await p.waitForTimeout(300);
ok('F1 closing returns to the normal page',await p.evaluate(()=>!document.body.classList.contains('tank-rot')&&!document.body.classList.contains('tank-full')));
await p.context().close();
p=await mk({viewport:{width:844,height:390},hasTouch:true,isMobile:true,userAgent:'Mozilla/5.0 (Linux; Android 14) Chrome/131 Mobile'},true);
await p.evaluate(()=>document.getElementById('btnFullTank').click());await p.waitForTimeout(400);
await p.waitForFunction(()=>document.getElementById('aquariumCanvas').offsetHeight===390,null,{timeout:3000}).catch(()=>{});   // the canvas settles a frame or two after the resize on a busy machine
const sw=await p.evaluate(()=>({rot:document.body.classList.contains('tank-rot'),w:document.getElementById('aquariumCanvas').offsetWidth,h:document.getElementById('aquariumCanvas').offsetHeight}));
ok('F2 phone held sideways: plain wide full screen, no turn',!sw.rot&&sw.w===844&&sw.h===390,JSON.stringify(sw));
await p.setViewportSize({width:390,height:844});await p.evaluate(()=>window.dispatchEvent(new Event('resize')));await p.waitForTimeout(300);
ok('F2 standing the phone up keeps it wide',await p.evaluate(()=>document.body.classList.contains('tank-rot')&&document.getElementById('aquariumCanvas').offsetWidth>document.getElementById('aquariumCanvas').offsetHeight));
await p.context().close();
p=await mk({viewport:{width:1300,height:800}});await p.evaluate(()=>document.getElementById('btnFullTank').click());await p.waitForTimeout(300);
ok('F3 desktop: wide full screen, never turned',await p.evaluate(()=>!document.body.classList.contains('tank-rot')&&document.body.classList.contains('tank-full')));
ok('no page errors',errs.length===0,errs.join(' | '));
console.log(R.join('\n'));await b.close();})();
