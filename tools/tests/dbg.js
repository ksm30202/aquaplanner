const { chromium } = require('playwright');const root=process.argv[2];
(async()=>{const b=await chromium.launch();
 const c=await b.newContext({viewport:{width:1100,height:760},deviceScaleFactor:1});await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_view','natural')});const p=await c.newPage();
 await p.goto('file://'+root+'/site3/index.html?lang=ko');await p.waitForTimeout(600);
 await p.evaluate(()=>document.getElementById('btnFullTank').click());await p.waitForTimeout(600);
 await p.evaluate(()=>{__apply('starter_live');__S.lightForceOn=true;__R();});await p.waitForTimeout(1200);
 const r=await p.evaluate(async()=>{window.__dbgAttach=[];await new Promise(r=>setTimeout(r,300));const a=window.__dbgAttach.slice(0,4);window.__dbgAttach=null;return JSON.stringify(a.map(o=>({id:o.id,px:Math.round(o.px),rootY:Math.round(o.rootY),lo:Math.round(o.lo),hi:Math.round(o.hi),n:o.prof&&o.prof.length})))});
 console.log(r);await b.close();})();
