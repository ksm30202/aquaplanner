// plants as data: need, light, zone, description; and what the simulator says of each in a low-light tank without CO2. node r609b.js
const {chromium}=require('playwright');const attach=require('./serve.js');(async()=>{const b=await chromium.launch();const c=await b.newContext({serviceWorkers:'block',locale:'ko-KR'});await attach(c);const p=await c.newPage();await p.goto('http://sj.test/');await p.waitForTimeout(1300);
console.log(await p.evaluate(()=>__SJ.PLANTS.map(q=>[q.id,q.name.ko,q.zone,q.co2Need.ko,q.lightNeed.ko,q.desc.ko,'EN',q.desc.en].join(' | ')).join('\n')));await b.close()})();
