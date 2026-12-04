const { chromium } = require('playwright');const out=process.argv[2]||'.';const root=process.argv[3]||out;
let pass=0,fail=0;const ok=(c,m)=>{if(c)pass++;else{fail++;console.log('FAIL',m)}};
(async()=>{const b=await chromium.launch();const errs=[];
async function page(vp,opts={},theme='dark',lang='ko'){const c=await b.newContext({viewport:vp,deviceScaleFactor:1,...opts});await c.addInitScript((t)=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_theme',t)},theme);const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});await p.goto('file://'+root+'/site3/index.html?lang='+lang);await p.waitForTimeout(600);return p;}
const tap=(p,sel)=>p.evaluate(s=>{const e=document.querySelector(s);if(!e)throw new Error('no '+s);e.click()},sel);
const info=p=>p.evaluate(()=>{const h=document.getElementById('fsHud');const r=e=>{const x=e.getBoundingClientRect();return{t:x.top,b:x.bottom,l:x.left,r:x.right,w:x.width,h:x.height}};return{hid:h.hidden,cls:h.className,chips:document.querySelectorAll('#fsTop .fs-chip').length,tabs:document.querySelectorAll('#fsTabs .fs-tab').length,infoOpen:document.getElementById('fsInfo').classList.contains('open'),sheet:!document.getElementById('fsSheet').hidden,tb:__tb(),pad:__S._fsPad,hudW:h.offsetWidth,hudH:h.offsetHeight,sheetR:r(document.getElementById('fsSheet')),text:h.innerText}});
// A desktop
let p=await page({width:1300,height:820});
await p.evaluate(()=>{__apply('intermediate');__R();});await p.waitForTimeout(200);
const tb0=await p.evaluate(()=>__tb());
await tap(p,'#btnFullTank');await p.waitForTimeout(400);
let I=await info(p);
ok(!I.hid&&I.chips===7&&I.tabs===6,'A hud '+JSON.stringify([I.hid,I.chips,I.tabs]));
ok(I.infoOpen,'A info open on desktop');
ok(I.tb.y>=I.pad.top&&I.tb.y+I.tb.h<=I.hudH-I.pad.bot+1,'A tank clear of hud '+JSON.stringify([I.tb,I.pad]));
ok(I.cls.includes('side'),'A side layout');
await p.screenshot({path:out+'/fs_a.png'});
// B fish sheet
await tap(p,'[data-fs-tab="fish"]');await p.waitForTimeout(300);I=await info(p);
ok(I.sheet&&await p.evaluate(()=>document.getElementById('fsSheetBody').contains(document.getElementById('shopView'))&&__S.mainTab==='fish'&&!document.getElementById('shopView').hidden),'B fish sheet');
ok(I.tb.x+I.tb.w<=I.sheetR.l+2,'B tank left of side sheet '+JSON.stringify([I.tb,I.sheetR.l]));
ok(await p.evaluate(()=>document.querySelectorAll('#fsSheetBody .catalog-item, #fsSheetBody .species-card, #fsSheetBody [data-detail-id]').length>0),'B fish list shown');
await p.screenshot({path:out+'/fs_b.png'});
// C plants & decor filters
await tap(p,'[data-fs-tab="plants"]');await p.waitForTimeout(300);
let kinds=await p.evaluate(()=>[...document.querySelectorAll('#fsSheetBody .catalog-item')].map(e=>e.dataset.detailKind));
ok(kinds.length&&kinds.every(k=>k==='plant'),'C plants only '+kinds.join(','));
ok(await p.evaluate(()=>document.getElementById('selLayoutCat').value==='plants'),'C select shows plants');
const pc0=await p.evaluate(()=>__S.plantItems.length);
await p.evaluate(()=>{const it=document.querySelector('#fsSheetBody .catalog-item');const btn=[...it.querySelectorAll('button')].find(b=>/[+＋]/.test(b.textContent));btn&&btn.click();});await p.waitForTimeout(300);
const pc1=await p.evaluate(()=>__S.plantItems.length);ok(pc1>pc0,'C add plant from sheet '+pc0+'→'+pc1);
await tap(p,'[data-fs-tab="decor"]');await p.waitForTimeout(300);
kinds=await p.evaluate(()=>[...document.querySelectorAll('#fsSheetBody .catalog-item')].map(e=>e.dataset.detailKind));
ok(kinds.length&&kinds.every(k=>k==='hardscape'),'C decor only');
await tap(p,'[data-fs-tab="substrate"]');await p.waitForTimeout(200);ok(await p.evaluate(()=>__S.mainTab==='substrate'),'C substrate');
await tap(p,'[data-fs-tab="gear"]');await p.waitForTimeout(200);ok(await p.evaluate(()=>__S.mainTab==='gear'&&!!document.querySelector('#fsSheetBody .gear-steps')),'C gear');
// D care
await tap(p,'[data-fs-tab="care"]');await p.waitForTimeout(300);
ok(await p.evaluate(()=>{const ta=document.querySelector('.tank-actions');return document.getElementById('fsSheetBody').contains(ta)&&getComputedStyle(ta).display!=='none'&&!document.getElementById('fsSheetBody').contains(document.getElementById('shopView'))&&!document.getElementById('shopView').parentNode.closest('#fsHud')}),'D care actions + shop restored');
await tap(p,'[data-fs-act="time"]');await p.waitForTimeout(200);
ok(await p.evaluate(()=>!document.getElementById('timeBar').hidden&&getComputedStyle(document.getElementById('timeBar')).display!=='none'&&document.getElementById('fsSheetBody').contains(document.getElementById('timeBar'))),'D time bar in sheet');
await tap(p,'[data-fs-act="light"]');await p.waitForTimeout(200);
ok(await p.evaluate(()=>!document.getElementById('lightBar').hidden&&document.getElementById('timeBar').hidden),'D light bar');
await tap(p,'#btnFeed');await p.waitForTimeout(200);
await p.screenshot({path:out+'/fs_d.png'});
// F pause / fast
let rt=await p.evaluate(()=>__S.realTime);await tap(p,'[data-fs-act="pause"]');await p.waitForTimeout(100);
ok(await p.evaluate(()=>__S.realTime)!==rt,'F pause toggles realTime');
await tap(p,'[data-fs-act="pause"]');await p.waitForTimeout(100);ok(await p.evaluate(()=>__S.realTime)===rt,'F play back');
await tap(p,'[data-fs-act="fast"]');await p.waitForTimeout(100);ok(await p.evaluate(()=>__S.autoSim&&document.querySelector('[data-fs-act="fast"]').classList.contains('on')),'F fast on');
await tap(p,'[data-fs-act="pause"]');await p.waitForTimeout(100);ok(await p.evaluate(()=>!__S.autoSim),'F pause stops fast');
if(!rt) {} else { if(!(await p.evaluate(()=>__S.realTime))) await tap(p,'[data-fs-act="pause"]'); }
// report chip
await tap(p,'#fsTop [data-fs-act="report"]');await p.waitForTimeout(300);
ok(await p.evaluate(()=>!!document.querySelector('.report-sheet:not([hidden]), .modal-backdrop.open')),'report opens');
await p.keyboard.press('Escape');await p.evaluate(()=>{document.querySelectorAll('.modal-backdrop.open').forEach(m=>m.classList.remove('open'));const r=document.querySelector('.report-sheet');r&&r.remove&&0;});
// info toggle + detail
await tap(p,'[data-fs-act="info"]');ok(!(await info(p)).infoOpen,'info collapses');await tap(p,'[data-fs-act="info"]');
await tap(p,'[data-fs-act="detail"]');await p.waitForTimeout(200);ok(await p.evaluate(()=>document.getElementById('tankInfoModal').classList.contains('open')),'detail modal');
await p.evaluate(()=>document.getElementById('tankInfoModal').classList.remove('open'));
// G escape
await p.evaluate(()=>document.querySelectorAll('.modal-backdrop.open').forEach(m=>m.classList.remove('open')));
await p.keyboard.press('Escape');await p.waitForTimeout(150);I=await info(p);ok(!I.sheet&&await p.evaluate(()=>document.body.classList.contains('tank-full')),'G esc closes sheet');
ok(await p.evaluate(()=>!document.getElementById('fsSheetBody').children.length),'G sheet emptied');
await p.keyboard.press('Escape');await p.waitForTimeout(250);
ok(await p.evaluate(()=>!document.body.classList.contains('tank-full')&&document.getElementById('fsHud').hidden&&__S._fsPad===null&&document.querySelector('.pinned-tank-head').contains(document.getElementById('selBar'))&&document.querySelector('.pinned-tank-band').contains(document.querySelector('.tank-actions'))&&document.querySelector('main.container').contains(document.getElementById('shopView'))),'G exit restores');
const tb1=await p.evaluate(()=>__tb());ok(JSON.stringify(tb1)===JSON.stringify(await p.evaluate(()=>__tb())),'G stable');
// K selection in full
await tap(p,'#btnFullTank');await p.waitForTimeout(300);
const hit=await p.evaluate(()=>{const it=__S.hardscapeItems[0];return it?true:false});
if(hit){await p.evaluate(()=>{__S.selectedUid=__S.hardscapeItems[0].uid;});await p.evaluate(()=>document.getElementById('btnUndo')&&0);
 await p.evaluate(()=>{ /* re-render selection bar via any update */ }); }
await p.evaluate(()=>document.getElementById('btnFullExit').click());await p.waitForTimeout(200);
await p.context().close();
// H phone portrait, mobile -> rotated
p=await page({width:390,height:844},{isMobile:true,hasTouch:true,deviceScaleFactor:2});
await p.evaluate(()=>{__apply('intermediate');__R();});await tap(p,'#btnFullTank');await p.waitForTimeout(500);
I=await info(p);ok(I.cls.includes('compact'),'H compact '+I.cls+' '+I.hudW+'x'+I.hudH);
ok(await p.evaluate(()=>document.body.classList.contains('tank-rot')),'H rotated');
ok(I.tb.y>=I.pad.top&&I.tb.y+I.tb.h<=I.hudH-I.pad.bot+1,'H tank clear '+JSON.stringify([I.tb,I.pad]));
await p.screenshot({path:out+'/fs_h.png'});
await tap(p,'[data-fs-tab="fish"]');await p.waitForTimeout(400);I=await info(p);ok(I.cls.includes('side')&&I.tb.w>100,'H side sheet, tank '+JSON.stringify(I.tb));
await p.screenshot({path:out+'/fs_h2.png'});
await p.context().close();
// I narrow portrait non-rotated (desktop pointer), light theme
p=await page({width:390,height:844},{},'light');
await p.evaluate(()=>{__apply('beginner');__R();});await tap(p,'#btnFullTank');await p.waitForTimeout(400);
I=await info(p);ok(I.cls.includes('narrow')&&!I.cls.includes('side'),'I narrow '+I.cls);
ok(!I.infoOpen,'I info collapsed on phone');
ok(await p.evaluate(()=>{const t=document.getElementById('fsTabs');return t.scrollWidth<=t.clientWidth+1}),'I tabs fit');
const ovf=await p.evaluate(()=>{const d=document.querySelector('.fs-dock').getBoundingClientRect();return d.right<=innerWidth+0.5});ok(ovf,'I dock fits');
await p.screenshot({path:out+'/fs_i.png'});
await tap(p,'[data-fs-tab="care"]');await p.waitForTimeout(300);I=await info(p);
ok(I.tb.y+I.tb.h<=I.sheetR.t+2&&I.tb.h>60,'I tank above bottom sheet '+JSON.stringify([I.tb,I.sheetR]));
await p.screenshot({path:out+'/fs_i2.png'});
await p.context().close();
// L languages
for(const lang of ['en','ja']){p=await page({width:1000,height:700},{},'dark',lang);await p.evaluate(()=>{__apply('intermediate');__R();});await tap(p,'#btnFullTank');await p.waitForTimeout(300);
 await tap(p,'[data-fs-tab="fish"]');await p.waitForTimeout(200);
 const txt=await p.evaluate(()=>[...document.querySelectorAll('#fsTop,#fsInfo,#fsTabs,#fsSim,#fsSheetTitle')].map(e=>e.innerText).join(' '));
 ok(!/[가-힣]/.test(txt),lang+' no korean: '+txt.match(/[가-힣]+/g));
 if(lang==='en') await p.screenshot({path:out+'/fs_en.png'});
 await p.context().close();}
console.log('errors',JSON.stringify(errs.slice(0,5)));
console.log('fstest pass='+pass+' fail='+fail);await b.close();})();
