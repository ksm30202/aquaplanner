const { chromium } = require('playwright');const D=process.argv[2];
(async()=>{const b=await chromium.launch();const errs=[];
 const c=await b.newContext({viewport:{width:1100,height:900}});await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1')});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+D+'/site3/index.html?lang=ko');await p.waitForTimeout(600);
 await p.evaluate(()=>{__apply('intermediate');});await p.waitForTimeout(300);
 const has=await p.evaluate(()=>{document.querySelector('[data-shop-tab="substrate"]').click();return !!document.getElementById('selSubShape')});
 console.log('select present',has);
 await p.selectOption('#selSubShape','island');await p.waitForTimeout(400);
 console.log(await p.evaluate(()=>[__S.substrateShape,__S.substrateShapeCm,!!document.getElementById('rngSubShape'),document.querySelector('#selSubShape').value]));
 await p.evaluate(()=>{const r=document.getElementById('rngSubShape');r.value=10;r.dispatchEvent(new Event('input',{bubbles:true}));r.dispatchEvent(new Event('change',{bubbles:true}));});await p.waitForTimeout(300);
 console.log(await p.evaluate(()=>[__S.substrateShapeCm]));
 const el=await p.$('#selSubShape');await el.scrollIntoViewIfNeeded();const bb=await el.boundingBox();
 await p.screenshot({path:D+'/terr/ui.png',clip:{x:Math.max(0,bb.x-20),y:Math.max(0,bb.y-160),width:420,height:280}});
 await p.selectOption('#selSubShape','flat');await p.waitForTimeout(300);
 console.log(await p.evaluate(()=>[__S.substrateShape,!!document.getElementById('rngSubShape')]));
 for(const l of ['en','ja']){await p.goto('file://'+D+'/site3/index.html?lang='+l);await p.waitForTimeout(500);await p.evaluate(()=>document.querySelector('[data-shop-tab="substrate"]').click());console.log(l,await p.evaluate(()=>[...document.querySelectorAll('#selSubShape option')].map(o=>o.textContent).join(' | ')));}
 console.log(JSON.stringify(errs));await b.close();})();
