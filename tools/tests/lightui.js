const { chromium } = require('playwright');
const out=process.argv[2];
(async()=>{const b=await chromium.launch();const errs=[];const R=[];const ok=(name,cond,info='')=>{R.push(`${cond?'PASS':'FAIL'} ${name} ${info}`);};
const mk=async(w,lang='ko',theme='dark')=>{const c=await b.newContext({viewport:{width:w,height:844},deviceScaleFactor:1,userAgent:'Mozilla/5.0 Chrome/131 Mobile'});await c.addInitScript((t)=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_theme',t);localStorage.setItem('aq_autosave','1')},theme);const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto('file://'+out+'/site3/index.html?lang='+lang);await p.waitForTimeout(800);return p;};
const preset=async(p,kind='fish',n=2)=>{await p.locator(`[data-start="${kind}"]`).click();await p.locator('#presetModal button:visible').filter({hasText:/적용|Apply|適用/}).nth(n).click();await p.waitForTimeout(600);await p.evaluate(()=>scrollTo(0,0));};
const vis=(p,sel)=>p.evaluate(s=>{const e=document.querySelector(s);return !!e&&!e.hidden&&getComputedStyle(e).display!=='none'&&e.offsetParent!==null},sel);
let p=await mk(390);await preset(p);
// L1 light button on the first screen
const lb=await p.evaluate(()=>{const r=document.getElementById('lightStatusBadge').getBoundingClientRect();return {bottom:r.bottom,txt:document.getElementById('lightStatusBadge').textContent,tag:document.getElementById('lightStatusBadge').tagName}});
ok('L1 light button visible without scrolling, is a button',lb.bottom<=844&&lb.tag==='BUTTON'&&/점등|조명/.test(lb.txt),JSON.stringify(lb));
ok('L1 old night-mode icon removed',!(await p.evaluate(()=>!!document.getElementById('btnToggleNight'))));
// L2 exclusive panels
await p.locator('#lightStatusBadge').click();await p.waitForTimeout(150);
ok('L2 light panel opens, home layer hidden',await vis(p,'#lightBar')&&!(await vis(p,'#homeView')));
await p.locator('#btnTimeOpen').click();await p.waitForTimeout(150);
ok('L2 time closes light',await vis(p,'#timeBar')&&!(await vis(p,'#lightBar')));
await p.locator('#lightStatusBadge').click();await p.waitForTimeout(150);
ok('L2 light closes time',await vis(p,'#lightBar')&&!(await vis(p,'#timeBar')));
await p.locator('#btnPreview').click();await p.waitForTimeout(150);
ok('L2 preview closes light',await vis(p,'#previewBar')&&!(await vis(p,'#lightBar')));
await p.locator('#lightStatusBadge').click();await p.waitForTimeout(150);
ok('L2 light closes preview and ends it',await vis(p,'#lightBar')&&!(await vis(p,'#previewBar'))&&await p.evaluate(()=>__S.previewDays)===0);
const pr=await p.evaluate(()=>{const r=document.getElementById('lightBar').getBoundingClientRect();return {top:r.top,bottom:r.bottom}});ok('L2 light panel fully on screen',pr.bottom<=844,JSON.stringify(pr));
// L3 on/off
const off=await p.evaluate(()=>{document.querySelector('#lightModeSeg [data-light-mode="off"]').click();return {n:__S.nightMode,lit:__S.computed.isLightActuallyOn,badge:document.getElementById('lightStatusBadge').textContent,on:document.querySelector('#lightModeSeg .on')?.dataset.lightMode}});
ok('L3 switch turns the light off',off.n===true&&off.lit===false&&/꺼짐/.test(off.badge)&&off.on==='off',JSON.stringify(off));
const on=await p.evaluate(()=>{document.querySelector('#lightModeSeg [data-light-mode="on"]').click();return {n:__S.nightMode,lit:__S.computed.isLightActuallyOn,badge:document.getElementById('lightStatusBadge').textContent}});
ok('L3 and back on',on.n===false&&on.lit===true&&/점등/.test(on.badge),JSON.stringify(on));
// L4 brightness
const br=await p.evaluate(()=>{const r=document.getElementById('rngLightQuick');r.value=40;r.dispatchEvent(new Event('input',{bubbles:true}));return {b:__S.lightBrightness,badge:document.getElementById('lightStatusBadge').textContent,lbl:document.getElementById('txtLightBright').textContent}});
ok('L4 brightness slider (labelled) changes the light',br.b===40&&/40%/.test(br.badge)&&/밝기 40%/.test(br.lbl),JSON.stringify(br));
// L5 timer
const tm=await p.evaluate(()=>{document.querySelector('#lightModeSeg [data-light-mode="auto"]').click();const s=document.getElementById('selPhoto');s.value='14';s.dispatchEvent(new Event('change',{bubbles:true}));return {ps:__S.photoStart,pw:document.getElementById('txtLightMode').textContent,in:!!document.querySelector('#lightBar #selPhoto'),inTime:!!document.querySelector('#timeBar #selPhoto')}});
ok('L5 timer lives in the light panel and works',tm.ps===14&&/14:00–22:00/.test(tm.pw)&&tm.in&&!tm.inTime,JSON.stringify(tm));
await p.screenshot({path:out+'/l_panel.png'});
// L6 no fixture
const nf=await p.evaluate(()=>{__S.lightId='off';__R();return {fx:document.getElementById('txtLightFixture').textContent,pw:document.getElementById('lightModeSeg').offsetParent===null,rq:document.getElementById('rngLightQuick').offsetParent===null,btn:document.getElementById('btnLightGear').textContent,badge:document.getElementById('lightStatusBadge').textContent}});
ok('L6 no light fitted: explains and offers to choose one',/설치돼 있지/.test(nf.fx)&&nf.pw&&nf.rq&&/고르기/.test(nf.btn)&&/조명 없음/.test(nf.badge),JSON.stringify(nf));
await p.locator('#btnLightGear').click();await p.waitForTimeout(400);
const g=await p.evaluate(()=>({shop:!document.getElementById('shopView').hidden,tab:__S.mainTab,step:__S.gearStep,panel:!document.getElementById('lightBar').hidden}));
ok('L6 "choose a light" opens Gear › Light',g.shop&&g.tab==='gear'&&g.step==='light'&&!g.panel,JSON.stringify(g));
await p.locator('[data-light-id="wrgb_plant"], [data-light-id]').nth(1).click();await p.waitForTimeout(200);
// L7 in the shop the light button jumps to the light step
await p.locator('.gear-step[data-gear-step="filter"]').click();await p.waitForTimeout(150);
await p.locator('#lightStatusBadge').click();await p.waitForTimeout(300);
ok('L7 in set-up the light button jumps to the light step',await p.evaluate(()=>__S.gearStep==='light'&&document.getElementById('lightBar').hidden));
// L8 gear steps
const steps=await p.evaluate(()=>{const s=[...document.querySelectorAll('.gear-step')];return {ids:s.map(x=>x.dataset.gearStep),rows:new Set(s.map(x=>Math.round(x.getBoundingClientRect().top))).size}});
ok('L8 fish tank: 6 steps incl. separate CO₂, one row',steps.ids.join()==='filter,flow,air,heat,light,co2'&&steps.rows===1,JSON.stringify(steps));
const ls=await p.evaluate(()=>{const top=document.querySelector('.gear-steps').getBoundingClientRect().bottom;const sl=document.getElementById('rngLightBright');return {slider:sl?Math.round(sl.getBoundingClientRect().top-top):null,co2:!!document.querySelector('#tabContent [data-co2-mode]'),fert:!!document.getElementById('btnToggleFert'),cards:document.querySelectorAll('[data-light-id]').length,more:!!document.querySelector('[data-gear-more="light"]'),label:/밝기/.test(document.querySelector('.gear-slider')?.textContent||'')}});
ok('L8 light step: labelled brightness right under the steps, no CO₂ mixed in',ls.slider!=null&&ls.slider<120&&ls.label&&!ls.co2&&!ls.fert,JSON.stringify(ls));
ok('L8 light list: recommended 6 + show all',ls.cards<=6&&ls.more,JSON.stringify(ls));
const sel=await p.evaluate(()=>{const id=__S.lightId;return !!document.querySelector(`[data-light-id="${id}"]`)});ok('L8 the chosen light is always in the short list',sel);
await p.locator('[data-gear-more="light"]').click();await p.waitForTimeout(150);
ok('L8 show all lists every light',await p.evaluate(()=>document.querySelectorAll('[data-light-id]').length)===await p.evaluate(()=>LIGHTS?LIGHTS.length:0).catch(()=>11)||await p.evaluate(()=>document.querySelectorAll('[data-light-id]').length)>=11);
await p.locator('[data-gear-more="light"]').click();await p.waitForTimeout(150);
await p.locator('.gear-step[data-gear-step="co2"]').click();await p.waitForTimeout(250);
const cs=await p.evaluate(()=>({co2:document.querySelectorAll('#tabContent [data-co2-mode]').length,fert:!!document.getElementById('btnToggleFert'),lights:document.querySelectorAll('[data-light-id]').length}));
ok('L8 CO₂ step has CO₂ + fertiliser only',cs.co2===3&&cs.fert&&cs.lights===0,JSON.stringify(cs));
const bp=await p.evaluate(()=>{document.querySelector('[data-co2-mode="pressurized"]').click();return !!document.getElementById('rngCo2Bps')&&/방울/.test(document.querySelector('.gear-slider')?.textContent||'')});ok('L8 bubble-rate slider is labelled',bp);
// L10 step lengths (distance from step bar to the end of the step content / Next)
const lens={};for(const st of ['filter','flow','air','heat','light','co2']){await p.locator(`.gear-step[data-gear-step="${st}"]`).click();await p.waitForTimeout(200);
 lens[st]=await p.evaluate(()=>{const top=document.querySelector('.gear-steps').getBoundingClientRect().top;const nx=document.querySelector('.gear-next')||document.querySelector('.wiring-fold')||[...document.querySelectorAll('#tabContent > *')].pop();return Math.round(nx.getBoundingClientRect().top-top)});}
ok('L10 light step much shorter (Next within ~1.5 screens)',lens.light<800,JSON.stringify(lens));
// L11 wiring folded on the last step, remembered
const wf=await p.evaluate(()=>{const d=document.querySelector('.wiring-fold');return d?d.open:null});
ok('L11 wiring guide folded by default on the last step',wf===false,String(wf));
await p.evaluate(()=>{const d=document.querySelector('.wiring-fold');d.open=true;d.dispatchEvent(new Event('toggle'))});await p.waitForTimeout(100);
await p.locator('.gear-step[data-gear-step="light"]').click();await p.locator('.gear-step[data-gear-step="co2"]').click();await p.waitForTimeout(200);
ok('L11 unfolded state remembered',await p.evaluate(()=>document.querySelector('.wiring-fold')?.open===true));
// L14 guide "next" only on the last gear step
await p.locator('.gear-step[data-gear-step="light"]').click();await p.waitForTimeout(150);
const gm1=await vis(p,'#guideNext');await p.locator('.gear-step[data-gear-step="co2"]').click();await p.waitForTimeout(150);const gm2=await vis(p,'#guideNext');
ok('L14 "next stage" button shows on the last gear step only',!gm1&&gm2,JSON.stringify([gm1,gm2]));
await p.locator('#btnShopBack').click();await p.waitForTimeout(200);
// L12 save/load keeps light state
await p.evaluate(()=>{__S.lightBrightness=55;__S.photoStart=12;__R();});await p.waitForTimeout(4500);await p.reload();await p.waitForTimeout(1200);
ok('L12 save/load keeps brightness & timer',await p.evaluate(()=>__S.lightBrightness===55&&__S.photoStart===12));
// L9 turtle preset
await p.evaluate(()=>{document.getElementById('btnResetTank').click()});await p.waitForTimeout(300);
await preset(p,'turtle',1);
await p.locator('#btnOpenLayoutShop').click();await p.locator('#shopTabs [data-shop-tab="gear"]').click();await p.waitForTimeout(250);
const ts=await p.evaluate(()=>{const s=[...document.querySelectorAll('.gear-step')];return {ids:s.map(x=>x.dataset.gearStep),rows:new Set(s.map(x=>Math.round(x.getBoundingClientRect().top))).size}});
ok('L9 turtle tank: no CO₂ step, turtle lamp last, one row',!ts.ids.includes('co2')&&ts.ids[ts.ids.length-1]==='bask'&&ts.rows===1,JSON.stringify(ts));
await p.evaluate(()=>{__S.co2Mode='diy';__R()});await p.waitForTimeout(150);
const ts2=await p.evaluate(()=>{const s=[...document.querySelectorAll('.gear-step')];return {ids:s.map(x=>x.dataset.gearStep),rows:new Set(s.map(x=>Math.round(x.getBoundingClientRect().top))).size}});
ok('L9 …unless CO₂ is in use (7 steps still one row)',ts2.ids.includes('co2')&&ts2.rows===1,JSON.stringify(ts2));
await p.locator('#btnShopBack').click();
// L13 view-tools row never overflows (widths × languages)
for(const [w,lang] of [[390,'ko'],[360,'ko'],[360,'en'],[360,'ja'],[320,'ko']]){const q=await mk(w,lang);await preset(q);
 const o=await q.evaluate(()=>{const v=document.querySelector('.view-tools');const kids=[...v.children].map(k=>k.getBoundingClientRect());const lb=document.getElementById('lightStatusBadge').getBoundingClientRect(),gb=document.getElementById('btnToggleGrid').getBoundingClientRect();const btns=[...v.querySelectorAll('button')].map(b=>b.getBoundingClientRect());let overlap=0;for(let i=0;i<btns.length;i++)for(let j=i+1;j<btns.length;j++){const a=btns[i],c=btns[j];if(a.right>c.left+0.5&&c.right>a.left+0.5&&a.bottom>c.top&&c.bottom>a.top)overlap++;}return {sw:v.scrollWidth,cw:v.clientWidth,rightmost:Math.max(...kids.map(r=>r.right)),vw:innerWidth,docw:document.documentElement.scrollWidth,overlap,lbW:Math.round(lb.width),gap:Math.round(gb.left-lb.right)}});
 ok(`L13 tool row fits at ${w}px ${lang}, no overlapping buttons`,o.sw<=o.cw+1&&o.rightmost<=o.vw&&o.docw<=o.vw&&o.overlap===0&&o.lbW>=60,JSON.stringify(o));
 await q.locator('#lightStatusBadge').click();await q.waitForTimeout(150);
 const lo=await q.evaluate(()=>{const r=document.getElementById('lightBar').getBoundingClientRect();return {w:document.documentElement.scrollWidth,vw:innerWidth,r:r.right}});ok(`L13 light panel fits at ${w}px ${lang}`,lo.w<=lo.vw&&lo.r<=lo.vw,JSON.stringify(lo));
 if(w===320) await q.screenshot({path:out+`/l_${w}.png`});
 await q.context().close();}
// L16 desktop
const d=await b.newContext({viewport:{width:1300,height:900}});await d.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1')});const dp=await d.newPage();dp.on('pageerror',e=>errs.push(e.message));
await dp.goto('file://'+out+'/site3/index.html?lang=ko');await dp.waitForTimeout(800);await preset(dp);
await dp.locator('#lightStatusBadge').click();await dp.waitForTimeout(150);
ok('L16 desktop: light panel opens, side panel stays',await vis(dp,'#lightBar')&&await vis(dp,'#homeView'));
ok('no page errors',errs.length===0,errs.join(' | '));
console.log(R.join('\n'));await b.close();})();
