const { chromium } = require('playwright');const out=process.argv[2];
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1000,height:600}});await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1')});const p=await c.newPage();await p.goto('file://'+out+'/site3/index.html?lang=ko');await p.waitForTimeout(700);
for(const id of ['starter','beginner']){const r=await p.evaluate(id=>{__apply(id);__R();const o=[];const orig=window.surfTrail;return __S.plantItems.map(it=>it.id+':'+(it.gr||1)).join(' ')+' | water '+JSON.stringify(__S.tankDims||'');},id);console.log(id,r);}
await b.close();})();
