const { chromium } = require('playwright');const out=process.argv[2],pre=process.argv[3]||'beginner',g=+(process.argv[4]||2.5);
(async()=>{const b=await chromium.launch();const errs=[];const c=await b.newContext({viewport:{width:1000,height:700},deviceScaleFactor:2});await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_theme','dark')});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('file://'+out+'/site3/index.html?lang=ko');await p.waitForTimeout(800);
await p.evaluate(([pre,g])=>{__apply(pre);__S.stockCounts={};__S.plantItems.forEach(it=>it.gr=g);__R();document.getElementById('aquariumCanvas').scrollIntoView({block:'center'});},[pre,g]);await p.waitForTimeout(600);
await (await p.$('#aquariumCanvas')).screenshot({path:out+`/grow_${pre}.png`});console.log(JSON.stringify(errs));await b.close();})();
