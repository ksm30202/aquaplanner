const { chromium } = require('playwright');
const out=process.argv[2];
(async()=>{const b=await chromium.launch();const errs=[];const R=[];const ok=(name,cond,info='')=>{R.push(`${cond?'PASS':'FAIL'} ${name} ${info}`);};
const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,userAgent:'Mozilla/5.0 Chrome/131 Mobile'});await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_theme','dark');localStorage.setItem('aq_autosave','1')});
const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto('file://'+out+'/site3/index.html?lang=ko');await p.waitForTimeout(800);
await p.locator('[data-start="fish"]').click();await p.locator('#presetModal button:visible').filter({hasText:/적용/}).nth(2).click();await p.waitForTimeout(600);await p.evaluate(()=>scrollTo(0,0));
// ---- lights outside the timer
const setClock=`(lh)=>{__S.realTime=true;__S.setupClockH=((lh-(((__S.simDay-1)*24+__S.simHour)%24))%24+24)%24;__S.lightForceOn=false;__S.nightMode=false;__R();}`;
await p.evaluate(`window.__clk=${setClock}`);
const night=await p.evaluate(()=>{__clk(22);return {lit:__S.computed.isLightActuallyOn,badge:document.getElementById('lightStatusBadge').textContent}});
ok('T1 at 22:00 the timer keeps the lights off',night.lit===false&&/소등/.test(night.badge),JSON.stringify(night));
await p.locator('#lightStatusBadge').click();await p.waitForTimeout(150);
await p.locator('#lightModeSeg [data-light-mode="on"]').click();await p.waitForTimeout(150);
const fon=await p.evaluate(()=>({lit:__S.computed.isLightActuallyOn,badge:document.getElementById('lightStatusBadge').textContent,note:document.getElementById('txtLightMode').textContent,sel:document.querySelector('#lightModeSeg .on').dataset.lightMode}));
ok('T1 "켜기" turns them on outside the timer',fon.lit===true&&/수동 점등/.test(fon.badge)&&fon.sel==='on'&&/타이머로 돌려/.test(fon.note),JSON.stringify(fon));
// the simulation sees the light too: night hours with lights forced on grow more algae than with the timer
const alg=await p.evaluate(()=>{const base={algaeLevel:10,nitrate:20,ammonia:0,nitrite:0};const run=(force)=>{Object.assign(__S,base);__S.lightForceOn=force;__S.nightMode=false;__clk(19);__S.lightForceOn=force;__R();__run(12);return __S.algaeLevel};return {timer:run(false),forced:run(true)}});
ok('T2 the simulation counts hand-switched light (night algae grows more)',alg.forced>alg.timer,JSON.stringify(alg));
const dayOff=await p.evaluate(()=>{__clk(12);document.querySelector('#lightModeSeg [data-light-mode="off"]').click();return {lit:__S.computed.isLightActuallyOn,badge:document.getElementById('lightStatusBadge').textContent}});
ok('T3 "끄기" turns them off inside the timer',dayOff.lit===false&&/꺼짐/.test(dayOff.badge),JSON.stringify(dayOff));
const back=await p.evaluate(()=>{document.querySelector('#lightModeSeg [data-light-mode="auto"]').click();const a=__S.computed.isLightActuallyOn;__clk(23);return [a,__S.computed.isLightActuallyOn]});
ok('T4 "타이머" follows the schedule again',back[0]===true&&back[1]===false,JSON.stringify(back));
await p.evaluate(()=>{document.querySelector('#lightModeSeg [data-light-mode="on"]').click()});await p.waitForTimeout(4500);await p.reload();await p.waitForTimeout(1300);
ok('T5 the hand switch is saved',await p.evaluate(()=>__S.lightForceOn===true&&__S.nightMode===false));
await p.evaluate(()=>{document.getElementById('btnResetTank').click()});await p.waitForTimeout(200);
ok('T5 reset clears it',await p.evaluate(()=>__S.lightForceOn===false&&__S.nightMode===false));
await p.locator('.toast button, #toast button').filter({hasText:/되돌리기/}).first().click().catch(()=>{});await p.waitForTimeout(200);
ok('T5 undo of reset brings it back',await p.evaluate(()=>__S.lightForceOn===true));
// ---- livestock list: +♂ / +♀
await p.evaluate(()=>{document.querySelector('#lightModeSeg [data-light-mode="auto"]').click();if(!document.getElementById('lightBar').hidden)document.querySelector('[data-light-close]').click()});
try{await p.locator('#btnOpenFishShop').click({timeout:4000});}catch(e){console.log('DBG',await p.evaluate(()=>JSON.stringify({home:document.getElementById('homeView').hidden,shop:document.getElementById('shopView').hidden,start:document.getElementById('startOverlay').hidden,body:document.body.className,modal:[...document.querySelectorAll('.modal-backdrop.open')].map(m=>m.id),toast:document.querySelector('.toast')?.textContent,lightBar:document.getElementById('lightBar').hidden,care:[...document.querySelectorAll('.care-panel,[id$=Bar]')].filter(x=>!x.hidden).map(x=>x.id)})));await p.screenshot({path:process.argv[2]+'/land/sex2_dbg_'+Date.now()+'.png'});throw e;}await p.waitForTimeout(300);
await p.evaluate(()=>{const i=document.getElementById('inpFishSearch');i.value='구피';i.dispatchEvent(new Event('input',{bubbles:true}))});await p.waitForTimeout(200);
const id=await p.evaluate(()=>document.querySelector('.catalog-item [data-fish-sex]').dataset.fishId);
const s0=await p.evaluate((id)=>({...__sx(id)}),id);
await p.locator(`.catalog-item [data-fish-sex="m"][data-fish-id="${id}"]`).click();await p.waitForTimeout(150);
await p.locator(`.catalog-item [data-fish-sex="f"][data-fish-id="${id}"]`).click();await p.waitForTimeout(150);
await p.locator(`.catalog-item [data-fish-sex="f"][data-fish-id="${id}"]`).click();await p.waitForTimeout(150);
const s1=await p.evaluate((id)=>({...__sx(id),modal:document.getElementById('detailModal').classList.contains('open'),card:document.querySelector(`.catalog-item [data-fish-id="${id}"]`).closest('.catalog-item').querySelector('.counter-sexn')?.textContent,val:document.querySelector(`.catalog-item [data-fish-id="${id}"]`).closest('.catalog-item').querySelector('.cnt-val').textContent}),id);
ok('U1 +♂ / +♀ in the livestock list add that sex',s1.m===s0.m+1&&s1.f===s0.f+2,JSON.stringify([s0,s1]));
ok('U1 card shows the new count and ♂/♀, details not opened by mistake',!s1.modal&&s1.val===String(s1.m+s1.f)&&/♂1/.test(s1.card)&&/♀2/.test(s1.card),JSON.stringify(s1));
const ev=await p.evaluate(()=>__S.events.find(e=>e.type==='add'));ok('U1 recorded in the growth record',!!ev&&ev.n>=1,JSON.stringify(ev));
// ---- details: sexes and how to tell them apart
await p.locator(`.catalog-item:has([data-fish-id="${id}"]) .item-name`).click();await p.waitForTimeout(300);
const d=await p.evaluate(()=>{const px=(cid)=>{const c=document.getElementById(cid);if(!c)return 0;const a=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<a.length;i+=4)if(a[i])n++;return n};return {t:document.getElementById('detailModalBody').innerText,m:px('detailSexM'),f:px('detailSexF')}});
ok('U2 details show ♂/♀ counts in the tank',/♂1/.test(d.t)&&/♀2/.test(d.t),d.t.slice(0,80));
ok('U2 details draw a male and a female and explain the difference',d.m>200&&d.f>200&&/생식지느러미/.test(d.t),JSON.stringify([d.m,d.f]));
await p.locator('[data-modal-fish-sex="m"]').click();await p.waitForTimeout(200);
const d2=await p.evaluate((id)=>({...__sx(id),open:document.getElementById('detailModal').classList.contains('open'),t:document.getElementById('detailModalBody').innerText.slice(0,120)}),id);
ok('U3 + ♂ in details adds a male and refreshes the counts',d2.m===s1.m+1&&d2.open&&/♂2/.test(d2.t),JSON.stringify(d2));
await p.evaluate(()=>document.getElementById('btnCloseDetailModal').click());
// snails: no picture pair, text says hard to tell
const sn=await p.evaluate(()=>{openDetailModal&&0;return 1}).catch(()=>1);
await p.evaluate(()=>{const i=document.getElementById('inpFishSearch');i.value='네리';i.dispatchEvent(new Event('input',{bubbles:true}))});await p.waitForTimeout(200);
await p.evaluate(()=>openDetailModal('fish','sh_nerite'));await p.waitForTimeout(300);
const ns=await p.evaluate(()=>({pics:!!document.getElementById('detailSexM'),t:document.querySelector('.detail-sex-text')?.textContent||''}));
ok('U4 species that look alike: no picture pair, says so',!ns.pics&&/구별하기 어려워요/.test(ns.t),JSON.stringify(ns));
// every species detail opens without errors
const all=await p.evaluate(()=>SPECIES.filter(s=>s.shape).map(s=>s.id));
const derr=await p.evaluate((all)=>{const bad=[];all.forEach(id=>{try{openDetailModal('fish',id);if(!document.querySelector('.detail-sex-text'))bad.push(id)}catch(e){bad.push(id+':'+e.message)}});return bad},all).catch(e=>['eval:'+e.message]);
ok('U5 details of all species open with the sex section',derr.length===0,`${all.length} · ${derr.slice(0,3)}`);
ok('no page errors',errs.length===0,errs.join(' | '));
console.log(R.join('\n'));await b.close();})();
