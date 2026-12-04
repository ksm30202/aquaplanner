const { chromium } = require('playwright');const D=process.argv[2];
(async()=>{const b=await chromium.launch();const c=await b.newContext();await c.addInitScript(()=>sessionStorage.setItem('aq_intro_seen','1'));const p=await c.newPage();
 await p.goto('file://'+D+'/site3/index.html?lang=ko');await p.waitForTimeout(600);
 for(const id of ['intermediate','beginner','starter']){console.log(id,await p.evaluate((id)=>{__apply(id);return JSON.stringify(__S.computed.diagnostics.filter(d=>d.level!=='ok'&&d.level!=='info').map(d=>d.level+':'+d.text.slice(0,140)))},id));}
 await b.close();})();
