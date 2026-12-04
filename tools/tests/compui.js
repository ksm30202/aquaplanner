const { chromium } = require('playwright');const D=process.argv[2];
(async()=>{const b=await chromium.launch();const errs=[];const R=[];const ok=(n,c,i='')=>R.push(`${c?'PASS':'FAIL'} ${n} ${i}`);
for(const lang of ['ko','en','ja']){
 const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,userAgent:'Mozilla/5.0 Chrome/131 Mobile'});await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.removeItem('aq_comp')});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+D+'/site3/index.html?lang='+lang);await p.waitForTimeout(800);
 await p.locator('[data-start="diy"]').click();await p.waitForTimeout(300);
 await p.evaluate(()=>{__apply('intermediate');});await p.waitForTimeout(300);
 await p.evaluate(()=>{__S.mainTab='layout';__rct();});await p.waitForTimeout(300);
 const fold=p.locator('.comp-fold summary');ok(lang+' fold present',await fold.count()===1);
 await fold.click();await p.waitForTimeout(200);
 await p.locator('[data-comp="golden"]').click();await p.waitForTimeout(300);
 ok(lang+' guide on',await p.evaluate(()=>localStorage.getItem('aq_comp')==='golden'&&document.querySelector('[data-comp="golden"]').classList.contains('active')));
 ok(lang+' fold stays open after rerender',await p.evaluate(()=>document.querySelector('.comp-fold').open));
 const adv=await p.evaluate(()=>document.querySelector('.comp-fold .compat-reason').textContent);ok(lang+' advice text',adv.length>10,adv.slice(0,90));
 if(lang==='ko'){
  // put the subject in the centre → warning + snap
  await p.evaluate(()=>{const it=__S.hardscapeItems.find(i=>i.id==='dw_bonsai');it.nx=0.5;__R();__rct();});await p.waitForTimeout(200);
  ok('centre warning',await p.evaluate(()=>!!document.querySelector('.comp-fold .compat-reason.warn')));
  await p.locator('[data-comp-snap]').click();await p.waitForTimeout(300);
  const nx=await p.evaluate(()=>__S.hardscapeItems.find(i=>i.id==='dw_bonsai').nx);ok('snapped to golden line',Math.abs(nx-0.382)<1e-6||Math.abs(nx-0.618)<1e-6,nx);
  ok('ok advice after snap',await p.evaluate(()=>!!document.querySelector('.comp-fold .compat-reason.ok')));
  const fishBefore=await p.evaluate(()=>JSON.stringify(__S.stockCounts));
  const before=await p.evaluate(()=>JSON.stringify([__S.hardscapeItems.map(i=>i.id),__S.plantItems.length,__S.substrateShape]));
  await p.locator('[data-scape-tpl="iwagumi"]').click();await p.waitForTimeout(400);
  ok('template applied',await p.evaluate(()=>__S.hardscapeItems.every(i=>i.id==='st_seiryu')&&__S.substrateShape==='left'));
  ok('fish kept',await p.evaluate(()=>JSON.stringify(__S.stockCounts))===fishBefore);
  ok('plantCounts consistent',await p.evaluate(()=>Object.values(__S.plantCounts).reduce((a,b)=>a+b,0)===__S.plantItems.length));
  await p.evaluate(()=>document.querySelector('.comp-fold').scrollIntoView({block:'start'}));await p.waitForTimeout(200);
  await p.screenshot({path:D+'/comp/ui.png'});
  await p.evaluate(()=>window.__undo());await p.waitForTimeout(400);
  const after=await p.evaluate(()=>JSON.stringify([__S.hardscapeItems.map(i=>i.id),__S.plantItems.length,__S.substrateShape]));
  ok('undo restores layout',after===before,after);
  await p.locator('[data-comp="off"]').click();await p.waitForTimeout(200);
  ok('guide off',await p.evaluate(()=>localStorage.getItem('aq_comp')==='off'));
 }
 await c.close();}
console.log(R.join('\n'));console.log(JSON.stringify(errs));await b.close();})();
