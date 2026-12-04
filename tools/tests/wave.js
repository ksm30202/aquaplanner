const { chromium } = require('playwright');
const out=process.argv[2];
(async()=>{const b=await chromium.launch();const errs=[];const R=[];const ok=(name,cond,info='')=>{R.push(`${cond?'PASS':'FAIL'} ${name} ${info}`);};
const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,userAgent:'Mozilla/5.0 Chrome/131 Mobile',permissions:['clipboard-read','clipboard-write']});
await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_theme','dark')});
const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://__TESTDIR__/site3/index.html?lang=ko');await p.waitForTimeout(800);
await p.locator('[data-start="fish"]').click();await p.locator('#presetModal button:visible').filter({hasText:/적용/}).nth(2).click();await p.waitForTimeout(600);
const before=await p.evaluate(()=>({w:__S.computed.totalWatts,o2:__S.computed.dissolvedO2,circ:__S.computed.circTurnover}));
// T1: choose a pump through the UI
await p.locator('#btnOpenLayoutShop').click();await p.locator('#shopTabs [data-shop-tab="gear"]').click();await p.waitForTimeout(300);
await p.locator('.gear-step[data-gear-step="flow"]').click();await p.waitForTimeout(300);
await p.locator('[data-wave-pump="koralia_nano_425"]').click();await p.waitForTimeout(300);
const after=await p.evaluate(()=>({w:__S.computed.totalWatts,o2:__S.computed.dissolvedO2,circ:__S.computed.circTurnover,lph:__S.computed.waveLph}));
ok('T1 pump raises circulation',after.circ>before.circ,JSON.stringify([before,after]));
ok('T1 pump adds watts',after.w>before.w);
await p.selectOption('#selWaveDepth','0.12');await p.selectOption('#selWaveAim','-20');await p.waitForTimeout(200);
const o2up=await p.evaluate(()=>__S.computed.dissolvedO2);ok('T1 surface aim adds O2',o2up>=after.o2,`${after.o2}→${o2up}`);
await p.screenshot({path:out+'/w_ui.png'});
ok('T7 wiring has pump cord',(await p.evaluate(()=>__dev())).includes('wave'));
await p.locator('#aquariumCanvas').screenshot({path:out+'/w_wiring.png'});
await p.locator('#btnShopBack').click();await p.waitForTimeout(300);
// T3: strong pump, fish stay in the water and inside the glass
await p.evaluate(()=>{__S.wavePumpId='jebao_sow4';__S.wavePump={side:'left',depth:0.35,aim:10,power:100};__S.stockCounts=Object.assign({},__S.stockCounts,{kr_shiri:6,tr_betta:1});__R();});
let bad=0,samples=0,shiriFacing=0,shiriInCur=0,bettaInCur=0;
for(let i=0;i<120;i++){await p.waitForTimeout(250);
 const r=await p.evaluate(()=>{const sn=1-0.92*Math.max(0.4,Math.min(1,__S.waterLevel??1));const fl=__S._floorNy;return __S.entities.filter(e=>!__H[e.sp.shape]).map(e=>{const f=__fa(e.nx,e.ny);return {id:e.sp.id,nx:e.nx,ny:e.ny,bad:e.nx<0.05||e.nx>0.95||e.ny<sn+0.05||e.ny>fl-0.03,s:f.s,face:e.facing}})});
 r.forEach(e=>{samples++;if(e.bad)bad++; if(e.id==='kr_shiri'){ if(e.s>0.1){shiriInCur++; if(e.face<0) shiriFacing++;} } if(e.id==='tr_betta'&&e.s>0.1) bettaInCur++;});}
ok('T3 no fish outside water/glass',bad===0,`${bad}/${samples}`);
ok('T3 stream fish face upstream in current',shiriInCur===0||shiriFacing/shiriInCur>0.6,`${shiriFacing}/${shiriInCur}`);
ok('T3 gentle fish mostly avoid current',bettaInCur<60,`betta samples in current ${bettaInCur}/120`);
await p.locator('#aquariumCanvas').screenshot({path:out+'/w_strong.png'});
// T8 compat
const bettaC=await p.evaluate(()=>__compat('tr_betta').join(' | '));ok('T8 betta warns about strong flow',/수류|flow/.test(bettaC),bettaC.slice(0,120));
await p.evaluate(()=>{__S.wavePumpId='none';__R();});
const shiriNo=await p.evaluate(()=>__compat('kr_shiri').join(' | '));
await p.evaluate(()=>{__S.wavePumpId='jebao_sow4';__R();});
const shiriYes=await p.evaluate(()=>__compat('kr_shiri').join(' | '));
ok('T8 stream fish warning cleared by pump',/수류 부족/.test(shiriNo)&&!/수류 부족/.test(shiriYes),`${/수류 부족/.test(shiriNo)} → ${/수류 부족/.test(shiriYes)}`);
// T4 heater/pump/pipes on the same wall
await p.evaluate(()=>{__S.wavePump={side:'right',depth:0.35,aim:10,power:70};__S.selectedFilterIds=['eheim_2213'];__S.filterPositions.eheim_2213={intake:'right_rear',outflow:'right_to_left'};__R();});
await p.waitForTimeout(400);
const g=await p.evaluate(()=>__busy());
const wx=g.wg.x, clearPipes=g.busy.every(([a,b2])=>wx<a-8||wx>b2+8), heaterClear=Math.abs(g.hx-wx)>14;
ok('T4 pump on its wall',Math.abs(wx-(g.tx+g.tw))<14,JSON.stringify({wx:+((wx-g.tx)/g.tw).toFixed(2),busy:g.busy.map(([a,b2])=>[+((a-g.tx)/g.tw).toFixed(2),+((b2-g.tx)/g.tw).toFixed(2)])}));
ok('T4 heater clear of pump',heaterClear,`heater ${((g.hx-g.tx)/g.tw).toFixed(2)} pump ${((wx-g.tx)/g.tw).toFixed(2)}`);
await p.locator('#aquariumCanvas').screenshot({path:out+'/w_right.png'});
// T6 tank resize: geometry follows, stays in water
await p.evaluate(()=>{__S.tankPresetId='tank90';__R();});await p.waitForTimeout(400);
const g2=await p.evaluate(()=>__busy());ok('T6 pump on wall after resize',Math.abs(g2.wg.x-(g2.tx+g2.tw))<g2.tw*0.25,`x ${((g2.wg.x-g2.tx)/g2.tw).toFixed(2)}`);
ok('T6 pump under water',g2.wg.y>g2.wg.surfY+5 && g2.wg.y<g2.wg.floorY-5);
// low water level
await p.evaluate(()=>{__S.waterLevel=0.45;__S.wavePump.depth=0.12;__R();});await p.waitForTimeout(400);
const g3=await p.evaluate(()=>__busy());ok('T6 pump follows low water',g3.wg.y>g3.wg.surfY+5,`${g3.wg.y.toFixed(0)} vs surf ${g3.wg.surfY.toFixed(0)}`);
await p.locator('#aquariumCanvas').screenshot({path:out+'/w_low.png'});
await p.evaluate(()=>{__S.waterLevel=1;__R();});
// preview mode & Day 1
await p.locator('#btnPreview').click();await p.locator('[data-pv-days="90"]').click();await p.waitForTimeout(500);await p.locator('[data-pv-close]').click();
await p.locator('#btnTimeOpen').click();await p.locator('#btnResetDay').click();await p.waitForTimeout(300);
ok('T6 pump survives Day 1',await p.evaluate(()=>__S.wavePumpId==='jebao_sow4'));
// save / reload
await p.locator('#btnSaveLocal').click();await p.reload();await p.waitForTimeout(1500);
ok('T6 pump saved & restored',await p.evaluate(()=>__S.wavePumpId==='jebao_sow4'&&__S.wavePump.side==='right'));
// share link
await p.locator('#homeStock [data-share-open]').click();await p.waitForTimeout(400);
const url=await p.locator('#shareUrl').inputValue();await p.locator('[data-share-act="close"]').click();
const c2=await b.newContext({viewport:{width:390,height:844},userAgent:'Mozilla/5.0 Chrome/131 Mobile'});const p2=await c2.newPage();
await p2.goto(url.replace('/home/user/aquaplanner/index.html','__TESTDIR__/site3/index.html'));await p2.waitForTimeout(1500);
ok('T6 pump in share link',await p2.evaluate(()=>__S.wavePumpId==='jebao_sow4'));await c2.close();
// preset apply resets the pump
await p.locator('#btnPreset').click();await p.waitForTimeout(300);await p.locator('#presetModal button:visible').filter({hasText:/적용/}).nth(0).click();await p.waitForTimeout(500);
ok('T6 preset clears pump',await p.evaluate(()=>__S.wavePumpId==='none'));
// T5 turtle + pump: turtles unaffected
await p.evaluate(()=>{});
await p.locator('#btnPreset').click();await p.waitForTimeout(300);
const tt=p.locator('#presetModal button:visible').filter({hasText:/거북/});if(await tt.count()) await tt.first().click();await p.waitForTimeout(300);
await p.locator('#presetModal button:visible').filter({hasText:/적용/}).nth(3).click();await p.waitForTimeout(500);
await p.evaluate(()=>{__S.wavePumpId='jebao_sow4';__S.wavePump={side:'left',depth:0.35,aim:0,power:100};__S.realTime=false;__S.simHour=13;__S.setupClockH=0;__R();});
let tbad=0;for(let i=0;i<60;i++){await p.waitForTimeout(250);const e=await p.evaluate(()=>{const e=__S.entities[0];const sn=1-0.92*Math.max(0.4,Math.min(1,__S.waterLevel??1));return {m:e.mode,R:!!e.onRamp,ny:e.ny,nx:e.nx,sn}});if((e.ny<e.sn-0.03&&!e.R&&!['basking','climb','descend'].includes(e.m))||e.nx<0.02||e.nx>0.98)tbad++;}
ok('T5 turtle not thrown out by pump',tbad===0,`${tbad}/60`);
await p.locator('#aquariumCanvas').screenshot({path:out+'/w_turtle.png'});
console.log(R.join('\n'));console.log('errors',errs);await b.close();})();
