const { chromium } = require('playwright');const out=process.argv[2];
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:844}});
await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1')});const p=await c.newPage();p.on('pageerror',e=>console.log(e.message));
await p.goto('file://'+out+'/site3/index.html?lang=ko');await p.waitForTimeout(800);
await p.locator('[data-start="fish"]').click();await p.locator('#presetModal button:visible').filter({hasText:/적용/}).nth(2).click();await p.waitForTimeout(600);
for(let run=0;run<6;run++){
const r=await p.evaluate(()=>{__S.stockCounts={};__R();Object.assign(__S,{fishSex:{},fishBorn:{},fishSick:{},fishPreg:{}});__S.stockCounts={tr_guppy:2};__S.fishAge={};__R();Object.keys(__S.fishAge).forEach(k=>__S.fishAge[k]=400);Object.assign(__S,{breeding:true,ammonia:0,nitrite:0,nitrate:5,detritus:0,filterClog:0});__R();
const log=[];for(let d=0;d<60;d++){__run(24);__S.ammonia=0;__S.nitrite=0;__S.nitrate=5;__S.detritus=0;__S.filterClog=0;log.push(__S.simDay+':'+JSON.stringify(__S.fishPreg)+':'+__S.stockCounts.tr_guppy);if(__S.stockCounts.tr_guppy>2)break;}return log.slice(-4).join(' ')});console.log(r);}
await b.close();})();
