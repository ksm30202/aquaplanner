const { chromium } = require('playwright');
const out=process.argv[2];
(async()=>{const b=await chromium.launch();const errs=[];const R=[];const ok=(name,cond,info='')=>{R.push(`${cond?'PASS':'FAIL'} ${name} ${info}`);};
const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,userAgent:'Mozilla/5.0 Chrome/131 Mobile'});
await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_theme','dark');localStorage.setItem('aq_autosave','1')});
const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+out+'/site3/index.html?lang=ko');await p.waitForTimeout(800);
await p.locator('[data-start="fish"]').click();await p.locator('#presetModal button:visible').filter({hasText:/적용/}).nth(2).click();await p.waitForTimeout(600);
const vis=(sel)=>p.evaluate(s=>{const e=document.querySelector(s);return !!e&&!e.hidden&&getComputedStyle(e).display!=='none'&&e.offsetParent!==null},sel);
// E1 exclusive panels
await p.locator('#btnTimeOpen').click();await p.waitForTimeout(150);
ok('E1 time opens',await vis('#timeBar'));
await p.locator('#btnPreview').click();await p.waitForTimeout(150);
ok('E1 opening preview closes time',await vis('#previewBar')&&!(await vis('#timeBar')));
await p.locator('#previewBar [data-pv-days="30"]').click();await p.waitForTimeout(150);
ok('E1 preview set',await p.evaluate(()=>__S.previewDays)===30);
await p.locator('#btnTimeOpen').click();await p.waitForTimeout(150);
ok('E1 opening time closes preview and ends the preview',await vis('#timeBar')&&!(await vis('#previewBar'))&&await p.evaluate(()=>__S.previewDays)===0);
// E2 home layer hidden behind an open panel; scrolling stays on the panel
ok('E2 home layer hidden while panel open',!(await vis('#homeView'))&&await p.evaluate(()=>document.body.classList.contains('care-panel')));
await p.mouse.move(195,700);await p.mouse.wheel(0,1500);await p.waitForTimeout(300);
const sc=await p.evaluate(()=>{const r=document.getElementById('timeBar').getBoundingClientRect();return {y:scrollY,top:r.top,bottom:r.bottom,h:innerHeight,doc:document.documentElement.scrollHeight}});
ok('E2 panel stays on screen after scrolling',sc.bottom<=sc.h+2&&sc.top>=-2,JSON.stringify(sc));
await p.screenshot({path:out+'/ev_time.png'});
await p.locator('#timeBar [data-time-close]').click();await p.waitForTimeout(150);
ok('E2 closing brings the home layer back',await vis('#homeView')&&!(await p.evaluate(()=>document.body.classList.contains('care-panel'))));
await p.locator('#btnPreview').click();await p.waitForTimeout(150);
ok('E2 same for preview',!(await vis('#homeView')));
await p.screenshot({path:out+'/ev_prev.png'});
// E4 going to the shop clears it
await p.evaluate(()=>{document.getElementById('btnPreview').click()});await p.waitForTimeout(100);
await p.locator('#btnTimeOpen').click();await p.locator('#btnShopBack').click().catch(()=>{});
await p.evaluate(()=>document.getElementById('btnOpenFishShop')?.click());await p.waitForTimeout(300);
const inShop=await p.evaluate(()=>({cp:document.body.classList.contains('care-panel'),shop:!document.getElementById('shopView').hidden}));
ok('E4 opening the shop drops the panel state',!inShop.cp&&inShop.shop,JSON.stringify(inShop));
await p.locator('#btnShopBack').click();await p.waitForTimeout(300);
// E5 growth record
const ev0=await p.evaluate(()=>__S.events.map(e=>e.type+':'+(e.id||'')+':'+e.n));
ok('E5 preset: set-up + livestock added',ev0.includes('setup::1')&&ev0.some(x=>x.startsWith('add:')),JSON.stringify(ev0));
await p.evaluate(()=>{__S.stockCounts={tr_guppy:2};__S.fishAge={};__R();Object.keys(__S.fishAge).forEach(k=>__S.fishAge[k]=50);__S.fishPreg={};__S.breeding=true;__R();});
await p.evaluate(()=>{__S.selectedFishId='tr_guppy';__S.selectedFishKey=null;__R();document.querySelector('#selBar [data-sel-sex="f"]').click();document.querySelector('#selBar [data-sel-fish="-1"]').click();});
const ev1=await p.evaluate(()=>__S.events.slice(0,4).map(e=>e.type+':'+e.id+':'+e.n));
ok('E5 hand add / remove recorded',ev1.some(x=>x.startsWith('add:tr_guppy'))&&ev1.some(x=>x.startsWith('remove:')),JSON.stringify(ev1));
const ev2=await p.evaluate(()=>{for(let i=0;i<150;i++){__run(24);__S.ammonia=0;__S.nitrite=0;__S.nitrate=5;__S.detritus=0;__S.filterClog=0;if(__S.events.some(e=>e.type==='birth')&&__S.events.some(e=>e.type==='mature'))break;}return __S.events.slice(0,12).map(e=>e.d+':'+e.type+':'+e.id+':'+e.n)});
ok('E5 births & reaching full size recorded',ev2.some(x=>x.includes(':birth:tr_guppy'))&&ev2.some(x=>x.includes(':mature:tr_guppy')),JSON.stringify(ev2));
// no spurious "added" for the babies
ok('E5 babies are not logged as "added"',!(await p.evaluate(()=>__S.events.some(e=>e.type==='add'&&e.d>1&&e.id==='tr_guppy'&&e.n>3))));
const ev3=await p.evaluate(()=>{__S.realMode=true;__S.breeding=false;for(let d=0;d<70;d++){for(let h=0;h<24;h++){__S.ammonia=1.2;__S.nitrite=0.8;__S.nitrate=90;__S.detritus=80;__run(1);}}return __S.events.slice(0,30).map(e=>e.type)});
ok('E5 sickness & deaths recorded',ev3.includes('sick')&&ev3.includes('death'),JSON.stringify([...new Set(ev3)]));
const ev4=await p.evaluate(()=>{__S.realMode=false;__S.stockCounts={tr_neon:6};__S.fishAge={};__R();const k=Object.keys(__S.fishAge);__S.fishSick={[k[0]]:{t:'ich',sev:0.5,d:1}};__R();document.getElementById('btnTreat').click();for(let d=0;d<8;d++){__S.ammonia=0;__S.nitrite=0;__S.nitrate=5;__S.detritus=0;__S.filterClog=0;__run(24);}return __S.events.slice(0,12).map(e=>e.type)});
ok('E5 treatment & recovery recorded',ev4.includes('treat')&&ev4.includes('cured'),JSON.stringify(ev4));
// report UI
await p.evaluate(()=>document.getElementById('btnReport').click());await p.waitForTimeout(200);
const rep=await p.evaluate(()=>document.getElementById('eventBox').innerText);
ok('E5 report shows the growth record by day',/성장 기록/.test(rep)&&/Day \d+/.test(rep)&&/회복|💚/.test(rep),rep.slice(0,200));
await p.locator('#reportSheet').screenshot({path:out+'/ev_report.png'});
const more=await p.evaluate(()=>{const n0=document.querySelectorAll('#eventBox .ev-item').length;const b=document.querySelector('[data-ev-more]');if(!b)return [n0,n0,__S.events.length];b.click();return [n0,document.querySelectorAll('#eventBox .ev-item').length,__S.events.length]});
ok('E9 "show older" works',more[2]<=30||more[1]>more[0],JSON.stringify(more));
// language
await p.evaluate(()=>{__S.lang='en';__R();});const en=await p.evaluate(()=>document.getElementById('eventBox').innerText);ok('E5 record follows the language',/Growth record/.test(en)&&/recovered|died|sick|white spot|fin rot|fungus/i.test(en),en.slice(0,120));
await p.evaluate(()=>{__S.lang='ko';__R();document.querySelector('[data-report-close]').click()});
// E6 save/load
await p.waitForTimeout(4500);const snap=await p.evaluate(()=>JSON.stringify(__S.events));
await p.reload();await p.waitForTimeout(1300);
ok('E6 save/load keeps the record, no extra entries',await p.evaluate(()=>JSON.stringify(__S.events))===snap,await p.evaluate(()=>__S.events.length)+' vs '+JSON.parse(snap).length);
// E7 Day 1
const d1=await p.evaluate(()=>{const n=__S.events.length;document.getElementById('btnResetDay').click();return {n,after:__S.events.map(e=>e.type)}});
ok('E7 Day 1 starts the record over',d1.after[d1.after.length-1]==='setup'&&d1.after.length<=6,JSON.stringify(d1));
await p.locator('.toast button, #toast button').filter({hasText:/되돌리기/}).first().click().catch(()=>{});await p.waitForTimeout(200);
ok('E7 undo brings the record back',await p.evaluate(()=>JSON.stringify(__S.events))===snap);
// E8 reset tank + undo
await p.locator('#btnResetTank').click();await p.waitForTimeout(200);
const rs=await p.evaluate(()=>__S.events.length);
await p.locator('.toast button, #toast button').filter({hasText:/되돌리기/}).first().click().catch(()=>{});await p.waitForTimeout(200);
const e8=await p.evaluate(()=>JSON.stringify(__S.events));ok('E8 reset clears; undo restores without extra entries',rs===0&&e8===snap,`${rs} ${e8.slice(0,200)} || ${snap.slice(0,200)}`);
// E3 desktop keeps the side panel visible
const c2=await b.newContext({viewport:{width:1300,height:900}});await c2.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1')});const p2=await c2.newPage();p2.on('pageerror',e=>errs.push(e.message));
await p2.goto('file://'+out+'/site3/index.html?lang=ko');await p2.waitForTimeout(800);
await p2.locator('[data-start="fish"]').click();await p2.locator('#presetModal button:visible').filter({hasText:/적용/}).nth(2).click();await p2.waitForTimeout(500);
await p2.locator('#btnTimeOpen').click();await p2.waitForTimeout(150);
ok('E3 desktop: home panel stays beside the tank',await p2.evaluate(()=>getComputedStyle(document.getElementById('homeView')).display!=='none'));
ok('no page errors',errs.length===0,errs.join(' | '));
console.log(R.join('\n'));await b.close();})();
