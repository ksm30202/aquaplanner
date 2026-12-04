const { chromium } = require('playwright');
const out=process.argv[2];
(async()=>{const b=await chromium.launch();const errs=[];const R=[];const ok=(name,cond,info='')=>{R.push(`${cond?'PASS':'FAIL'} ${name} ${info}`);};
const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,userAgent:'Mozilla/5.0 Chrome/131 Mobile'});
await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_theme','dark');localStorage.setItem('aq_autosave','1')});
const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+out+'/site3/index.html?lang=ko');await p.waitForTimeout(800);
await p.locator('[data-start="fish"]').click();await p.locator('#presetModal button:visible').filter({hasText:/적용/}).nth(2).click();await p.waitForTimeout(600);
const bal=await p.evaluate(()=>Object.keys(__S.stockCounts).map(id=>{const c=__sx(id);return [id,c.m,c.f]}));
ok('B1 preset sexes ~1:1',bal.every(([,m,f])=>Math.abs(m-f)<=1),JSON.stringify(bal));
// guppy pair, adult, warm water
const setup=async(stock,extra)=>p.evaluate(([st,ex])=>{__S.stockCounts={};__R();__S.fishSex={};__S.fishBorn={};__S.stockCounts=st;__S.fishAge={};__R();Object.keys(__S.fishAge).forEach(k=>__S.fishAge[k]=400);Object.assign(__S,ex||{});__R();return {temp:__S.computed.temp,sx:Object.keys(st).map(id=>__sx(id))}},[stock,extra]);
const s1=await setup({tr_guppy:2},{breeding:true});
const gT=await p.evaluate(()=>SPECIES.find(s=>s.id==='tr_guppy').temp);
ok('B2 setup guppy pair',s1.sx[0].m===1&&s1.sx[0].f===1,JSON.stringify([s1,gT]));
await p.evaluate(()=>{__S.ammonia=0;__S.nitrite=0;__S.nitrate=5;__S.cycleMaturity=100;});
for(let i=0;i<4;i++){await p.evaluate(()=>{__run(24*30);__S.nitrate=5;__S.ammonia=0;__S.nitrite=0;});}
const g=await p.evaluate(()=>({n:__S.stockCounts.tr_guppy,born:Object.keys(__S.fishBorn).length,minAge:Math.min(...Object.values(__S.fishAge)),log:__S.logs.slice(0,3)}));
ok('B2 guppies give birth in 120 days',g.n>2&&g.born===g.n-2,JSON.stringify(g));
// fry draw small & bioload small
const fz=await p.evaluate(()=>{const sp=SPECIES.find(s=>s.id==='tr_guppy');return [__fz(sp,-24),__fz(sp,-1),__fz(sp,0)]});
ok('B3 newborns smaller than shop juveniles',fz[0]<fz[1]&&fz[1]<fz[2],JSON.stringify(fz));
// breeding off
await setup({tr_guppy:2},{breeding:false});
await p.evaluate(()=>{for(let i=0;i<4;i++){__run(24*30);__S.nitrate=5;}});
ok('B4 breeding off: no births',await p.evaluate(()=>__S.stockCounts.tr_guppy)===2);
// bitterling no breed + report note
await setup({kr_bitterling:4},{breeding:true});
await p.evaluate(()=>{for(let i=0;i<3;i++){__run(24*30);__S.nitrate=5;}});
const bt=await p.evaluate(()=>({n:__S.stockCounts.kr_bitterling,d:__S.computed.diagnostics.filter(d=>d.level==='info').map(d=>d.text)}));
ok('B5 bitterling needs a mussel',bt.n===4&&bt.d.some(t=>/조개/.test(t)),JSON.stringify(bt));
// betta in a strong current: blocked
await setup({tr_betta:2},{breeding:true,wavePumpId:'jebao_sow4',wavePump:{side:'left',depth:0.35,aim:0,power:100}});await p.waitForTimeout(300);await p.evaluate(()=>__R());
const bb=await p.evaluate(()=>__S.computed.diagnostics.filter(d=>/베타/.test(d.text)).map(d=>d.text));
ok('B6 betta blocked by current',bb.some(t=>/물살/.test(t)),JSON.stringify(bb));
await p.evaluate(()=>{__S.wavePumpId='none';__R();});
// cap for shrimp
await setup({sh_cherry:6},{breeding:true});
await p.evaluate(()=>{for(let i=0;i<12;i++){__run(24*30);__S.nitrate=5;__S.ammonia=0;__S.nitrite=0;}});
const sh=await p.evaluate(()=>__S.stockCounts.sh_cherry);ok('B7 shrimp colony grows but stays capped',sh>6&&sh<=80,sh);
// Day 1 removes the born, undo restores
const d1=await p.evaluate(()=>{const before=__S.stockCounts.sh_cherry;document.getElementById('btnResetDay').click();const after=__S.stockCounts.sh_cherry;return {before,after,born:Object.keys(__S.fishBorn).length}});
ok('B8 Day 1 takes the young out',d1.after===6&&d1.born===0,JSON.stringify(d1));
await p.locator('#toast button, .toast button').filter({hasText:/되돌리기/}).first().click().catch(()=>{});await p.waitForTimeout(200);
ok('B8 undo brings them back',await p.evaluate(()=>__S.stockCounts.sh_cherry)===d1.before,await p.evaluate(()=>__S.stockCounts.sh_cherry));
// tap one fish → its sex shown; −1 removes exactly that one
await setup({tr_guppy:6},{breeding:false});await p.waitForTimeout(600);
const hit=await p.evaluate(()=>{const h=__S._fishHits.find(h=>h.id==='tr_guppy');return h});
const cv=p.locator('#aquariumCanvas');const bx=await cv.boundingBox();
const canvasW=await p.evaluate(()=>{const cv=document.getElementById('aquariumCanvas');return cv.getBoundingClientRect().width});
// fish hit coords are in css px of the canvas (zoom 1)
await p.evaluate(()=>{__S.entities.forEach(e=>{e.speed=0;});});
const hit2=await p.evaluate(()=>__S._fishHits.find(h=>h.id==='tr_guppy'));
await p.mouse.click(bx.x+hit2.x,bx.y+hit2.y);await p.waitForTimeout(300);
const selInfo=await p.evaluate(()=>({key:__S.selectedFishKey,bar:document.getElementById('selBar').textContent}));
ok('B9 tapping selects that individual',!!selInfo.key&&/이 개체/.test(selInfo.bar),JSON.stringify(selInfo).slice(0,200));
await p.locator('#selBar').screenshot({path:out+'/br_bar.png'});
const sxBefore=await p.evaluate(k=>({s:__S.fishSex[k],c:__sx('tr_guppy')}),selInfo.key);
await p.locator('#selBar [data-sel-fish="-1"]').click();await p.waitForTimeout(200);
const sxAfter=await p.evaluate(()=>__sx('tr_guppy'));
ok('B9 −1 removes that one (its sex)',(sxBefore.s==='m'?sxAfter.m===sxBefore.c.m-1&&sxAfter.f===sxBefore.c.f:sxAfter.f===sxBefore.c.f-1&&sxAfter.m===sxBefore.c.m),JSON.stringify([sxBefore,sxAfter]));
await p.locator('#selBar [data-sel-sex="f"]').click();await p.waitForTimeout(200);
const sxAdd=await p.evaluate(()=>__sx('tr_guppy'));ok('B9 +♀ adds a female',sxAdd.f===sxAfter.f+1,JSON.stringify(sxAdd));
const keysOk=await p.evaluate(()=>{const n=__S.stockCounts.tr_guppy;for(let i=0;i<n;i++){if(!__S.fishSex['tr_guppy_'+i]||__S.fishAge['tr_guppy_'+i]==null)return false}return __S.entities.filter(e=>e.sp.id==='tr_guppy').length===n});
ok('B9 maps stay consistent after removal',keysOk);
// save/load
await p.evaluate(()=>{__S.fishBorn={'tr_guppy_0':3};});await p.waitForTimeout(4500);
const snap=await p.evaluate(()=>JSON.stringify([__S.fishSex,__S.fishBorn]));
await p.reload();await p.waitForTimeout(1200);
ok('B10 save/load keeps sexes & born',await p.evaluate(()=>JSON.stringify([__S.fishSex,__S.fishBorn]))===snap);
// fry stay in the water / glass
await setup({tr_platy:2},{breeding:true});
await p.evaluate(()=>{for(let i=0;i<5;i++){__run(24*30);__S.nitrate=5;__S.ammonia=0;__S.nitrite=0;}const n=__S.stockCounts.tr_platy;for(let i=2;i<n;i++)__S.fishAge['tr_platy_'+i]=-20;});
let bad=0,smp=0;for(let i=0;i<20;i++){await p.waitForTimeout(250);const r=await p.evaluate(()=>{const sn=1-0.92*Math.max(0.4,Math.min(1,__S.waterLevel??1));return __S.entities.map(e=>e.nx<0.02||e.nx>0.98||e.ny<sn||e.ny>1)});r.forEach(x=>{smp++;if(x)bad++});}
ok('B11 fry stay in the water',bad===0,`${bad}/${smp}`);
await p.locator('#aquariumCanvas').screenshot({path:out+'/br_fry.png'});
const pl=await p.evaluate(()=>({n:__S.stockCounts.tr_platy,st:__S.computed.stockingPct}));ok('B12 fry barely add load',pl.st<200,JSON.stringify(pl));
// home chips show sexes
const home=await p.evaluate(()=>document.getElementById('homeStock').textContent);ok('B13 home list shows ♂/♀',/♂\d+♀\d+/.test(home),home.slice(0,120));
// preset reset clears sexes/born
await p.locator('#btnResetTank').click().catch(()=>{});await p.waitForTimeout(300);
ok('B14 reset clears',await p.evaluate(()=>Object.keys(__S.fishSex).length+Object.keys(__S.fishBorn).length)===0);
ok('no page errors',errs.length===0,errs.join(' | '));
console.log(R.join('\n'));await b.close();})();
