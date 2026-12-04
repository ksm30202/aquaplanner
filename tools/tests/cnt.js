const { chromium } = require('playwright');const out=process.argv[2];
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:844},userAgent:'Mozilla/5.0 Chrome/131 Mobile'});
await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_autosave','1')});const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+out+'/site3/index.html?lang=ko');await p.waitForTimeout(800);
await p.locator('[data-start="fish"]').click();await p.locator('#presetModal button:visible').filter({hasText:/적용/}).nth(2).click();await p.waitForTimeout(600);
await p.evaluate(()=>{__S.stockCounts.tr_guppy=4;__R();Object.keys(__S.fishAge).forEach(k=>__S.fishAge[k]=300);__S.breeding=true;__R();__S.selectedFishId='tr_guppy';__R();});
const snap=async(tag)=>console.log(tag,JSON.stringify(await p.evaluate(()=>({stock:__S.stockCounts.tr_guppy,ents:__S.entities.filter(e=>e.sp.id==='tr_guppy').length,bar:(document.getElementById('selBar').textContent.match(/×(\d+)/)||[])[1],home:(document.getElementById('homeStock').textContent.match(/생물 (\d+)마리/)||[])[1],total:Object.values(__S.stockCounts).reduce((a,b)=>a+b,0),kpi:__S.computed.totalAnimals,homeChip:([...document.querySelectorAll('#homeStock .pa-chip')].map(x=>x.textContent).find(t=>/구피/.test(t))||'').replace(/\s+/g,' ')}))));
await snap('start');
for(let i=0;i<60;i++){await p.locator('#btnTimeOpen').click().catch(()=>{});await p.evaluate(()=>document.getElementById('btnStep24').click());if(await p.evaluate(()=>__S.stockCounts.tr_guppy>4))break;}
await p.waitForTimeout(300);await snap('after births (+1일 button)');
// real time catch-up path
await p.evaluate(()=>{__S.realTime=true;__S.lastRealTs=Date.now()-86400000*12;});await p.waitForTimeout(4500);await p.reload();await p.waitForTimeout(1500);
await p.evaluate(()=>{__S.selectedFishId='tr_guppy';__R()});await snap('after reload catch-up');
// deaths in real mode via +1일
await p.evaluate(()=>{__S.realMode=true;__S.fishSick={};Object.keys(__S.fishAge).filter(k=>k.startsWith('tr_guppy_')).slice(0,3).forEach(k=>__S.fishSick[k]={t:'fin',sev:0.99,d:1});__R()});
await p.evaluate(()=>document.getElementById('btnStep24').click());await p.waitForTimeout(300);await snap('after deaths');
console.log(JSON.stringify(await p.evaluate(()=>__S.events.slice(0,6))));
await b.close();})();
