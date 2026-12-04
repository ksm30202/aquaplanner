const { chromium } = require('playwright');
const out=process.argv[2];const settle=require('./settle.js');
(async()=>{const b=await chromium.launch();const errs=[];const R=[];const ok=(name,cond,info='')=>{R.push(`${cond?'PASS':'FAIL'} ${name} ${info}`);};
const phone=(w,h)=>({viewport:{width:w,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:1,userAgent:'Mozilla/5.0 (Linux; Android 14) Chrome/131 Mobile'});
const mk=async(opt)=>{const c=await b.newContext(opt);await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_theme','dark');Element.prototype.requestFullscreen=undefined;});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto('file://'+out+'/site3/index.html?lang=ko');await p.waitForTimeout(800);await p.locator('[data-start="fish"]').click();await p.locator('#presetModal button:visible').filter({hasText:/적용/}).nth(2).click();await p.waitForTimeout(600);return p;};
const cases=[['cube45','landscape'],['cube30h','landscape'],['tank60','landscape'],['tank90','landscape'],['tank120','landscape'],['tank60w','landscape']];
for(const [scr,[w,h]] of [['upright',[390,844]],['sideways',[844,390]]]){
 const p=await mk(phone(w,h));
 for(const [tid,want] of cases){
  await p.evaluate((tid)=>{__S.tankPresetId=tid;__R();},tid);await settle(p);
  const normal=await p.evaluate(()=>__tb().w);
  await p.evaluate(()=>document.getElementById('btnFullTank').click());await settle(p);
  const r=await p.evaluate(()=>{const tb=__tb();const c=document.getElementById('aquariumCanvas');const bb=c.getBoundingClientRect();return {rot:document.body.classList.contains('tank-rot'),ccw:document.body.classList.contains('tank-rot-ccw'),tb,pad:__S._fsPad,bw:bb.width,bh:bb.height,vw:innerWidth,vh:innerHeight}});
  const shownLandscape=r.tb.cw>r.tb.ch;
  const fillW=r.tb.w/Math.max(r.tb.cw,1), fillH=r.tb.h/Math.max(r.tb.ch-(r.pad?r.pad.top+r.pad.bot:0),1);  // r100: full screen keeps the HUD rows clear
  ok(`O ${scr} ${tid}: shown ${want}`,(want==='landscape')===shownLandscape,JSON.stringify({rot:r.rot,ccw:r.ccw,cw:r.tb.cw,ch:r.tb.ch}));
  ok(`O ${scr} ${tid}: tank fills the screen (≥90% one side)`,Math.max(fillW,fillH)>=0.9&&Math.abs(r.bw-r.vw)<=2&&Math.abs(r.bh-r.vh)<=2,JSON.stringify({fillW:fillW.toFixed(2),fillH:fillH.toFixed(2)}));
  ok(`O ${scr} ${tid}: bigger than the normal view`,r.tb.w>normal*1.15,`${Math.round(normal)}→${Math.round(r.tb.w)}`);
  if(scr==='upright'&&tid==='tank90')await p.screenshot({path:out+'/o_up_90.png'});
  if(scr==='upright'&&tid==='cube45')await p.screenshot({path:out+'/o_up_cube.png'});
  if(scr==='sideways'&&tid==='cube45')await p.screenshot({path:out+'/o_side_cube.png'});
  await p.evaluate(()=>{__S.selectedFishId=null;__S.entities.forEach(e=>e.speed=0)});await p.waitForTimeout(250);
  const hit=await p.evaluate(()=>{const h=__S._fishHits.find(x=>x.r<40)||__S._fishHits[0];const c=document.getElementById('aquariumCanvas').getBoundingClientRect();const rot=document.body.classList.contains('tank-rot'),ccw=document.body.classList.contains('tank-rot-ccw');return {id:h.id,sx:rot?c.right-h.y:ccw?c.left+h.y:c.left+h.x,sy:rot?c.top+h.x:ccw?c.bottom-h.x:c.top+h.y}});
  await p.touchscreen.tap(hit.sx,hit.sy);await p.waitForTimeout(200);
  ok(`O ${scr} ${tid}: tap picks the fish`,await p.evaluate(()=>__S.selectedFishId)===hit.id);
  await p.evaluate(()=>document.getElementById('btnFullExit').click());await p.waitForTimeout(200);
 }
 ok(`O ${scr}: leaving full screen clears both turns`,await p.evaluate(()=>!document.body.classList.contains('tank-rot')&&!document.body.classList.contains('tank-rot-ccw')&&!document.body.classList.contains('tank-full')));
 await p.context().close();}
const p=await mk({viewport:{width:1300,height:800}});await p.evaluate(()=>document.getElementById('btnFullTank').click());await settle(p);
const d=await p.evaluate(()=>({pad:__S._fsPad,t:__tb(),rot:document.body.classList.contains('tank-rot')||document.body.classList.contains('tank-rot-ccw')}));
ok('O desktop: no turn, tank fills ≥90% of one side',!d.rot&&Math.max(d.t.w/d.t.cw,d.t.h/(d.t.ch-d.pad.top-d.pad.bot))>=0.9,JSON.stringify(d.t));
ok('no page errors',errs.length===0,errs.join(' | '));
console.log(R.join('\n'));await b.close();})();
