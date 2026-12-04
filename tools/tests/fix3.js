const { chromium, devices } = require('playwright');
const out=process.argv[2];
(async()=>{const b=await chromium.launch();const errs=[];const R=[];const ok=(name,cond,info='')=>{R.push(`${cond?'PASS':'FAIL'} ${name} ${info}`);};
const mk=async(opt,stub)=>{const c=await b.newContext(opt);await c.addInitScript((stub)=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_theme','dark');if(stub)Element.prototype.requestFullscreen=undefined;},!!stub);const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto('file://'+out+'/site3/index.html?lang=ko');await p.waitForTimeout(800);await p.locator('[data-start="fish"]').click();await p.locator('#presetModal button:visible').filter({hasText:/적용/}).nth(2).click();await p.waitForTimeout(600);return p;};
let p=await mk({viewport:{width:390,height:844},userAgent:'Mozilla/5.0 Chrome/131 Mobile'});
// D1 tank details chips
await p.evaluate(()=>{__S.stockCounts.tr_guppy=0;__R();});
await p.locator('#btnTankInfo').click();await p.waitForTimeout(300);
const chips=await p.evaluate(()=>[...document.querySelectorAll('.ov-chip')].filter(c=>c.querySelector('canvas[data-thumb-kind="fish"]')).map(c=>c.textContent.replace(/\s+/g,' ').trim()));
ok('D1 📋 details: every livestock chip shows ♂/♀',chips.length>0&&chips.every(t=>/♂\d+ ♀\d+/.test(t)),JSON.stringify(chips));
const sums=await p.evaluate(()=>Object.entries(__S.stockCounts).filter(([,n])=>n>0).every(([id,n])=>{const c=__sx(id);return c.m+c.f===n}));ok('D1 ♂+♀ equals the count for every species',sums);
await p.screenshot({path:out+'/d1.png'});
await p.context().close();
// D2 full screen on a phone held sideways stays upright (portrait)
const phone={viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:2,userAgent:'Mozilla/5.0 (Linux; Android 14) Chrome/131 Mobile'};
p=await mk(phone);
await p.evaluate(()=>document.getElementById('btnFullTank').click());await p.waitForTimeout(500);
const r=await p.evaluate(()=>{const c=document.getElementById('aquariumCanvas');const b=c.getBoundingClientRect();return {rot:document.body.classList.contains('tank-rot'),ow:c.offsetWidth,oh:c.offsetHeight,bw:Math.round(b.width),bh:Math.round(b.height),bx:Math.round(b.x),by:Math.round(b.y),vw:innerWidth,vh:innerHeight,cw:c.width,ch:c.height}});
ok('D2 sideways phone: tank shown upright in portrait, filling the screen',r.rot&&r.ow===r.vh&&r.oh===r.vw&&Math.abs(r.bw-r.vw)<=2&&Math.abs(r.bh-r.vh)<=2&&r.bx===0&&r.by===0&&r.ch>r.cw,JSON.stringify(r));
await p.screenshot({path:out+'/d2_rot.png'});
// tap mapping through the turn
await p.evaluate(()=>{__S.entities.forEach(e=>e.speed=0)});await p.waitForTimeout(300);
const hit=await p.evaluate(()=>{const h=__S._fishHits.find(x=>x.r<40)||__S._fishHits[0];const c=document.getElementById('aquariumCanvas').getBoundingClientRect();return {id:h.id,key:h.key,sx:c.left+h.y,sy:c.bottom-h.x}});
await p.touchscreen.tap(hit.sx,hit.sy);await p.waitForTimeout(300);
const sel=await p.evaluate(()=>({id:__S.selectedFishId,key:__S.selectedFishKey}));
ok('D2 tapping a fish still picks that fish',sel.id===hit.id,JSON.stringify([hit,sel]));
const ex=await p.evaluate(()=>{const x=document.getElementById('btnFullExit').getBoundingClientRect();return {vis:x.width>0&&x.left>=0&&x.top>=0&&x.right<=innerWidth&&x.bottom<=innerHeight}});ok('D2 close button reachable',ex.vis,JSON.stringify(ex));
await p.evaluate(()=>document.getElementById('btnFullExit').click());await p.waitForTimeout(300);
const back=await p.evaluate(()=>({rot:document.body.classList.contains('tank-rot'),full:document.body.classList.contains('tank-full'),h:document.getElementById('aquariumCanvas').getBoundingClientRect().height}));
ok('D2 closing returns to the normal page',!back.rot&&!back.full&&back.h<300,JSON.stringify(back));
await p.context().close();
// D3 phone upright: normal portrait full screen, no turn; desktop never turns
p=await mk({viewport:{width:390,height:844},hasTouch:true,isMobile:true,userAgent:'Mozilla/5.0 (Linux; Android 14) Chrome/131 Mobile'},true);
await p.evaluate(()=>document.getElementById('btnFullTank').click());await p.waitForTimeout(400);
const up=await p.evaluate(()=>({rot:document.body.classList.contains('tank-rot'),w:document.getElementById('aquariumCanvas').offsetWidth,h:document.getElementById('aquariumCanvas').offsetHeight}));
ok('D3 upright phone: plain portrait full screen',!up.rot&&up.w===390&&up.h===844,JSON.stringify(up));
// rotate while in full screen
await p.setViewportSize({width:844,height:390});await p.evaluate(()=>window.dispatchEvent(new Event('resize')));await p.waitForTimeout(300);
ok('D3 turning the phone sideways keeps it upright',await p.evaluate(()=>document.body.classList.contains('tank-rot')));
await p.setViewportSize({width:390,height:844});await p.evaluate(()=>window.dispatchEvent(new Event('resize')));await p.waitForTimeout(300);
ok('D3 and back upright',await p.evaluate(()=>!document.body.classList.contains('tank-rot')));
await p.context().close();
p=await mk({viewport:{width:1300,height:800}});await p.evaluate(()=>document.getElementById('btnFullTank').click());await p.waitForTimeout(300);
ok('D3 desktop never turns',await p.evaluate(()=>!document.body.classList.contains('tank-rot')&&document.body.classList.contains('tank-full')));
ok('no page errors',errs.length===0,errs.join(' | '));
console.log(R.join('\n'));await b.close();})();
