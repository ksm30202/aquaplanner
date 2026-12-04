const { chromium } = require('playwright');const out=process.argv[2];
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1000,height:700}});await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1')});const p=await c.newPage();
await p.goto('file://'+out+'/site3/index.html?lang=ko');await p.waitForTimeout(800);
const sim=(nat)=>p.evaluate(nat=>{localStorage.setItem('aq_view',nat?'natural':'classic');if((document.getElementById('btnNatural').classList.contains('active'))!==nat)document.getElementById('btnNatural').click();__apply('intermediate');__S.realTime=false;let s=7;Math.random=()=>(s=(s*16807)%2147483647)/2147483647;Date.now=()=>1.7e12;__run(48);return JSON.stringify([__S.algaeLevel,__S.detritus,JSON.stringify(__S.stockCounts),__S.plantItems.map(x=>(x.gr||1).toFixed(3)).join(',')]);},nat);
for(const n of [false,false,true,true,false])console.log(n,await sim(n));await b.close();})();
