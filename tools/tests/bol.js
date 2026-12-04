const { chromium } = require('playwright');const D=process.argv[2];
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1100,height:760}});await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_view','natural')});const p=await c.newPage();
 await p.goto('file://'+D+'/site3/index.html?lang=ko');await p.waitForTimeout(500);
 console.log(await p.evaluate(()=>{__apply('advanced_wildbetta');__R();__scene();const it=__S.plantItems.find(i=>i.id==='pl_bolbitis');const bd=__S._itemBounds.find(x=>x.uid===it.uid);return JSON.stringify({it,bd,hard:__S.hardscapeItems.map(h=>[h.id,h.nx])})}));
 await b.close();})();
