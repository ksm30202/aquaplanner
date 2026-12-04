const { chromium } = require('playwright');
const out=process.argv[2];
(async()=>{const b=await chromium.launch();const errs=[];const R=[];const ok=(name,cond,info='')=>{R.push(`${cond?'PASS':'FAIL'} ${name} ${info}`);};
const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,userAgent:'Mozilla/5.0 Chrome/131 Mobile'});
await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_theme','dark');localStorage.setItem('aq_autosave','1')});
const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+out+'/site3/index.html?lang=ko');await p.waitForTimeout(800);
await p.locator('[data-start="fish"]').click();await p.locator('#presetModal button:visible').filter({hasText:/적용/}).nth(2).click();await p.waitForTimeout(600);
const setup=async(stock,extra)=>p.evaluate(([st,ex])=>{__S.stockCounts={};__R();__S.fishSex={};__S.fishBorn={};__S.fishSick={};__S.treatUntil=0;__S.stockCounts=st;__S.fishAge={};__R();Object.keys(__S.fishAge).forEach(k=>__S.fishAge[k]=200);Object.assign(__S,{breeding:false,realMode:false,ammonia:0,nitrite:0,nitrate:5,detritus:0,filterClog:0,cycleMaturity:100},ex||{});__R();},[stock,extra]);
// H1 well-kept tank: 60 days, water change weekly
await setup({tr_neon:12,tr_guppy:6,tr_cory_panda:4});
const h1=await p.evaluate(()=>{let mx=0;for(let w=0;w<9;w++){__run(24*7);document.getElementById('btnWaterChange').click();if(w%4==3)document.getElementById('btnFilterClean').click();mx=Math.max(mx,Object.keys(__S.fishSick).length);}return {mx,amm:__S.ammonia,no3:__S.nitrate}});
ok('H1 well-kept tank stays healthy',h1.mx===0,JSON.stringify(h1));
// H2 neglect: dirty water every day
const neglect=`(days)=>{for(let d=0;d<days;d++){for(let h=0;h<24;h++){__S.ammonia=1.2;__S.nitrite=0.8;__S.nitrate=90;__S.detritus=80;__run(1);}}}`;
await p.evaluate(`window.__ng=${neglect}`);
await setup({tr_neon:12,tr_guppy:6,sh_cherry:10});
await p.evaluate(()=>__ng(30));
const h2=await p.evaluate(()=>({n:Object.keys(__S.fishSick).length,types:[...new Set(Object.values(__S.fishSick).map(x=>x.t))],inv:Object.keys(__S.fishSick).filter(k=>k.startsWith('sh_')).length,chem:document.getElementById('chemSummary').textContent,diag:__S.computed.diagnostics.filter(d=>/🤒/.test(d.text)).map(d=>d.level),btn:!document.getElementById('btnTreat').hidden}));
ok('H2 neglect makes fish sick',h2.n>0,JSON.stringify(h2));
ok('H2 shrimp never sicken',h2.inv===0);
ok('H2 status row + report + treat button',/🤒/.test(h2.chem)&&h2.diag.length>0&&h2.btn,JSON.stringify(h2));
await p.waitForTimeout(500);await p.locator('#aquariumCanvas').screenshot({path:out+'/sk_marks.png'});
// H3 real mode off: nobody dies, severity capped
const h3=await p.evaluate(()=>{const n0=__S.stockCounts.tr_neon+__S.stockCounts.tr_guppy;__ng(40);return {n0,n1:__S.stockCounts.tr_neon+__S.stockCounts.tr_guppy,max:Math.max(...Object.values(__S.fishSick).map(x=>x.sev))}});
ok('H3 real mode off: no deaths, capped',h3.n1===h3.n0&&h3.max<=0.85+1e-9,JSON.stringify(h3));
// H4 real mode on: deaths
const h4=await p.evaluate(()=>{__S.realMode=true;const n0=__S.stockCounts.tr_neon+__S.stockCounts.tr_guppy;__ng(20);return {n0,n1:(__S.stockCounts.tr_neon||0)+(__S.stockCounts.tr_guppy||0),log:__S.logs.filter(l=>/🪦/.test(l)).slice(0,2),ents:__S.entities.length,stock:Object.values(__S.stockCounts).reduce((a,b)=>a+b,0)}});
ok('H4 real mode on: neglected fish die',h4.n1<h4.n0&&h4.log.length>0,JSON.stringify(h4));
ok('H4 entities match stock after deaths',h4.ents===h4.stock,JSON.stringify([h4.ents,h4.stock]));
// H5 treatment + clean water cures
await setup({tr_neon:6,tr_guppy:4});
const h5=await p.evaluate(()=>{__S.realMode=false;__S.ammonia=0;__S.nitrite=0;__S.nitrate=10;__S.detritus=5;__S.fishSick={};const ks=Object.keys(__S.fishAge).filter(k=>k.startsWith('tr_')).slice(0,3);__S.fishSick[ks[0]]={t:'ich',sev:0.85,d:1};__S.fishSick[ks[1]]={t:'fin',sev:0.85,d:1};__S.fishSick[ks[2]]={t:'fungus',sev:0.85,d:1};__R();document.getElementById('btnFilterClean').click();document.getElementById('btnTreat').click();const t=__S.treatUntil;for(let d=0;d<12;d++){__run(24);__S.ammonia=0;__S.nitrite=0;__S.nitrate=10;}return {t,left:Object.keys(__S.fishSick).length,rec:JSON.stringify(__S.fishSick),sc:JSON.stringify(__S.stockCounts),fa:Object.keys(__S.fishAge).join(),st:JSON.stringify(__ts()),day:__S.simDay,btn:document.getElementById('btnTreat').hidden}});
ok('H5 treatment cures them',h5.t>0&&h5.left===0&&h5.btn,JSON.stringify(h5));
// H6 new arrivals in a running tank can bring white spot, and it spreads
await setup({tr_neon:6});
const h6=await p.evaluate(()=>{__S.simDay=40;let ich=0;for(let rep=0;rep<5&&!ich;rep++){__S.fishSick={};__S.stockCounts.tr_neon=6;__R();for(let i=0;i<30;i++){__S.stockCounts.tr_cardinal=(__S.stockCounts.tr_cardinal||0)+1;} __S.fishAge={};__R();Object.keys(__S.fishAge).forEach(k=>{__S.fishAge[k]=k.startsWith('tr_neon')?200:0});__S.nitrate=30;for(let d=0;d<7;d++){__run(24);}ich=Object.values(__S.fishSick).filter(x=>x.t==='ich').length;__S.stockCounts.tr_cardinal=0;}return ich});
ok('H6 unquarantined arrivals can bring white spot',h6>0,h6);
// H7 sick fish don't breed
await setup({tr_guppy:2},{breeding:true});
const h7=await p.evaluate(()=>{__S.fishSick={'tr_guppy_1':{t:'fin',sev:0.5,d:1}};__R();return __S.computed.diagnostics.filter(d=>/구피/.test(d.text)&&/병든/.test(d.text)).length});
ok('H7 sick fish block breeding',h7>0);
// H8 save/load
await p.evaluate(()=>{__S.realMode=true;__S.fishSick={'tr_guppy_0':{t:'ich',sev:0.4,d:3}};__R();});await p.waitForTimeout(4500);
await p.reload();await p.waitForTimeout(1200);await p.evaluate(`window.__ng=${neglect}`);
const h8=await p.evaluate(()=>({rm:__S.realMode,s:__S.fishSick}));ok('H8 save/load keeps sickness & real mode',h8.rm===true&&h8.s.tr_guppy_0?.t==='ich',JSON.stringify(h8));
// H9 Day 1 clears sickness
const h9=await p.evaluate(()=>{document.getElementById('btnResetDay').click();return Object.keys(__S.fishSick).length});ok('H9 Day 1 clears sickness',h9===0);
// H10 removing a sick individual drops its record, keys stay consistent
await setup({tr_guppy:4});
const h10=await p.evaluate(()=>{__S.fishSick={'tr_guppy_1':{t:'ich',sev:0.3,d:1},'tr_guppy_3':{t:'fin',sev:0.3,d:1}};__S.selectedFishId='tr_guppy';__S.selectedFishKey='tr_guppy_1';__R();document.querySelector('#selBar [data-sel-fish="-1"]').click();return __S.fishSick});
ok('H10 removing the sick one moves the records',JSON.stringify(h10)==='{"tr_guppy_2":{"t":"fin","sev":0.3,"d":1}}',JSON.stringify(h10));
// H11 turtles never sicken
await p.evaluate(()=>{__S.stockCounts={};__R();});
const tur=await p.evaluate(()=>{const id=SPECIES.find(s=>s.cat==='turtle').id;__S.stockCounts={[id]:2};__S.fishAge={};__R();__ng(20);return Object.keys(__S.fishSick).length});ok('H11 turtles never sicken',tur===0);
// UI toggles
await p.evaluate(()=>{document.getElementById('btnTimeOpen').click()});await p.waitForTimeout(300);
await p.locator('#timeBar').screenshot({path:out+'/sk_time.png'}).catch(()=>{});
ok('no page errors',errs.length===0,errs.join(' | '));
console.log(R.join('\n'));await b.close();})();
