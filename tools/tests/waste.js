const { chromium } = require('playwright');
const out=process.argv[2];
(async()=>{const b=await chromium.launch();const errs=[];const R=[];const ok=(name,cond,info='')=>{R.push(`${cond?'PASS':'FAIL'} ${name} ${info}`);};
const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,userAgent:'Mozilla/5.0 Chrome/131 Mobile'});
await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_theme','dark');localStorage.setItem('aq_autosave','1')});
const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+out+'/site3/index.html?lang=ko');await p.waitForTimeout(800);
await p.locator('[data-start="fish"]').click();await p.locator('#presetModal button:visible').filter({hasText:/적용/}).nth(2).click();await p.waitForTimeout(600);
ok('W0 preset starts clean',await p.evaluate(()=>__S.detritus)===0);
const d14=await p.evaluate(()=>{__run(24*14);return __S.detritus});
ok('W1 2 weeks builds mulm',d14>3&&d14<70,d14);
// water change siphons
await p.evaluate(()=>{const b=document.getElementById('btnWaterChange');b.click();});await p.waitForTimeout(300);
const dwc=await p.evaluate(()=>__S.detritus);ok('W2 water change siphons 60%',Math.abs(dwc-d14*0.4)<0.2,`${d14}→${dwc}`);
// messy species: same bioload-ish, goldfish vs tetra
const grow=async(stock)=>p.evaluate((st)=>{__S.stockCounts=st;__S.fishAge={};__S._legacyAdult=true;__R();__S.detritus=0;__S.pellets=[];__run(24*7);return __S.detritus},stock);
const gold=await grow({tr_ryukin:2}); const tet=await grow({tr_neon:10});
const gs=await p.evaluate(()=>{const a=__S;return 0});
ok('W3 goldfish make mulm',gold>0,`gold ${gold} neon ${tet}`);
const noCrew=await grow({tr_neon:10,tr_platy:4}); const crew=await grow({tr_neon:10,tr_platy:4,sh_cherry:10,sh_nerite:3});
ok('W4 shrimp/snail crew reduces mulm',crew<noCrew,`${noCrew}→${crew}`);
// diagnostics
const dg=await p.evaluate(()=>{__S.detritus=60;__R();return (__S.computed.diagnostics||[]).some(d=>/찌꺼기|배설물/.test(d.text))});ok('W5 report warns at 60',dg);
const chem=await p.evaluate(()=>document.getElementById('chemSummary').textContent);ok('W5 status row shows waste',/찌꺼기/.test(chem),chem);
await p.waitForTimeout(400);await p.locator('#aquariumCanvas').screenshot({path:out+'/ws_60.png'});
// poops spawn, sink, stay in glass
await p.evaluate(()=>{__S.stockCounts={tr_ryukin:3,tr_neon:12,sh_cherry:6,sh_nerite:2};__R();});await p.waitForTimeout(300);await p.evaluate(()=>{__S.entities.forEach(e=>{e.gut=1;e.digest=Math.random()*900;})});
let maxN=0,bad=0,settled=0;
for(let i=0;i<60;i++){await p.waitForTimeout(500);const r=await p.evaluate(()=>{const fl=__S._floorNy;return (__S._poops||[]).map(q=>({b:q.nx<0||q.nx>1||q.ny>fl+0.01,s:!!q.settled||q.ny>=fl-0.007}))});maxN=Math.max(maxN,r.length);r.forEach(q=>{if(q.b)bad++;if(q.s)settled++;});}
ok('W6 droppings appear',maxN>0,maxN);ok('W6 none below floor/outside',bad===0,bad);ok('W6 they settle',settled>0,settled);
await p.locator('#aquariumCanvas').screenshot({path:out+'/ws_poop.png'});
// save/load
await p.evaluate(()=>{__S.detritus=33.3;__R();});await p.waitForTimeout(2500);
await p.reload();await p.waitForTimeout(1200);
ok('W7 save/load keeps mulm',Math.abs(await p.evaluate(()=>__S.detritus)-33.3)<0.5,await p.evaluate(()=>__S.detritus));
// Day 1
const d1=await p.evaluate(()=>{const b=document.getElementById('btnResetDay');if(!b)return 'nobtn';b.click();return __S.detritus});ok('W8 Day 1 clears mulm',d1===0,d1);
// wave pump moves droppings + increases filter removal
const wp=await p.evaluate(async()=>{__S.stockCounts={tr_neon:10,tr_platy:4};__R();__S.detritus=40;__S.wavePumpId='none';__R();__run(24);const a=__S.detritus;__S.detritus=40;__S.wavePumpId='jebao_sow4';__S.wavePump={side:'left',depth:0.7,aim:30,power:100};__R();await new Promise(r=>setTimeout(r,300));__run(24);return [a,__S.detritus]});
ok('W9 wave pump carries mulm to filter',wp[1]<wp[0],JSON.stringify(wp));
// turtle preset
await p.evaluate(()=>{__S.wavePumpId='none';__R();});
await p.locator('#btnResetTank').click().catch(()=>{});await p.waitForTimeout(300);
ok('W10 reset tank clears',await p.evaluate(()=>__S.detritus)===0);
ok('no page errors',errs.length===0,errs.join(' | '));
console.log(R.join('\n'));await b.close();})();
