const { chromium } = require('playwright');const out=process.argv[2];
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:844}});await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1')});const p=await c.newPage();
await p.goto('file://'+out+'/site3/index.html?lang=ko');await p.waitForTimeout(800);
for(const id of ['beginner','intermediate']){
const r=await p.evaluate((id)=>{__apply(id);__R();__S.stockCounts={tr_neon:12,tr_guppy:6,sh_cherry:10};__S.fishAge={};__R();Object.keys(__S.fishAge).forEach(k=>__S.fishAge[k]=200);Object.assign(__S,{breeding:false,realMode:false,fishSick:{},filterClog:0,cycleMaturity:100});__R();
 const o=[];for(let d=0;d<30;d++){__S.ammonia=1.2;__S.nitrite=0.8;__S.nitrate=90;__S.detritus=80;__run(23);const ts=__ts();if(d%6==0)o.push([__S.ammonia.toFixed(2),__S.nitrite.toFixed(2),__S.nitrate,__S.detritus.toFixed(0),ts.s.toFixed(2),ts.why.join(',')].join(' '));__run(1);}
 return {o,sick:Object.keys(__S.fishSick).length,turn:__S.computed.turnover,bio:__S.computed.bioCapacity}},id);
console.log(id,JSON.stringify(r));}
await b.close();})();
