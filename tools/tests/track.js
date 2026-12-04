const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();
const run=async(grp,k,secs,filter)=>{const c=await b.newContext({viewport:{width:390,height:844},userAgent:'Mozilla/5.0 Chrome/131 Mobile'});
await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1')});
const p=await c.newPage();
await p.goto('file://__TESTDIR__/site3/index.html?lang=ko');await p.waitForTimeout(800);
await p.locator(`[data-start="${grp}"]`).click();await p.waitForTimeout(300);
await p.locator('#presetModal button:visible').filter({hasText:/적용/}).nth(k).click();await p.waitForTimeout(500);
await p.evaluate(()=>{__S.realTime=false;__S.simHour=13;__S.setupClockH=0;});
const odd={};
for(let i=0;i<secs*4;i++){await p.waitForTimeout(250);
 const r=await p.evaluate((f)=>{const fl=__S._floorNy, sn=1-0.92*Math.max(0.4,Math.min(1,__S.waterLevel??1));return __S.entities.filter(e=>new RegExp(f).test(e.sp.shape)).map(e=>({k:e.key,sh:e.sp.shape,m:e.mode,s:e.surface,nx:+e.nx.toFixed(3),ny:+e.ny.toFixed(3),fl:+fl.toFixed(3),sn:+sn.toFixed(3),onR:!!e.onRamp}))},filter);
 r.forEach(e=>{const key=e.sh+':'+e.m+':'+e.s;
   const gap=e.fl-e.ny; 
   if(e.sh==='turtle'){ if(e.ny<e.sn-0.02 && !e.onR && e.m!=='basking' && e.m!=='climb' && e.m!=='descend'){odd[key]=(odd[key]||0)+1; if(!odd['_ex'+key]) odd['_ex'+key]=e;} }
   else if(gap>0.012 && ['floor','rock'].includes(e.s)){odd[key]=(odd[key]||0)+1; if(!odd['_ex'+key]) odd['_ex'+key]=e;}
 });}
console.log(grp,k,JSON.stringify(odd));await c.close();};
await run('turtle',3,40,'turtle');
await run('turtle',0,30,'turtle');
await run('fish',0,25,'cory|snail|shrimp');
await b.close();})();
