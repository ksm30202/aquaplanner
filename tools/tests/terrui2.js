const { chromium } = require('playwright');const D=process.argv[2];
(async()=>{const b=await chromium.launch();const errs=[];
 const c=await b.newContext({viewport:{width:1100,height:900}});await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1')});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+D+'/site3/index.html?lang=ko');await p.waitForTimeout(600);
 await p.evaluate(()=>{__apply('intermediate');});await p.waitForTimeout(300);
 await p.evaluate(()=>document.querySelector('[data-shop-tab="substrate"]').click());await p.waitForTimeout(300);
 console.log(await p.evaluate(()=>['rngSubDepth','selSubShape'].map(id=>{const e=document.getElementById(id);const r=e.getBoundingClientRect();return id+' '+[r.x,r.y,r.width,r.height].map(Math.round)+' '+getComputedStyle(e).display})));
 const set=async(v)=>p.evaluate((v)=>{const e=document.getElementById('selSubShape');e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));},v);
 await set('island');await p.waitForTimeout(400);
 console.log(await p.evaluate(()=>[__S.substrateShape,__S.substrateShapeCm,!!document.getElementById('rngSubShape'),document.querySelector('#selSubShape').value,document.querySelector('.sub-calc')?.textContent.replace(/\s+/g,' ').slice(0,160)]));
 await p.evaluate(()=>{const r=document.getElementById('rngSubShape');r.value=10;r.dispatchEvent(new Event('input',{bubbles:true}));r.dispatchEvent(new Event('change',{bubbles:true}));});await p.waitForTimeout(300);
 console.log(await p.evaluate(()=>[__S.substrateShapeCm,document.querySelector('.sub-calc')?.textContent.replace(/\s+/g,' ').slice(0,160)]));
 await p.evaluate(()=>document.getElementById('selSubShape').scrollIntoView({block:'center'}));await p.waitForTimeout(200);
 await p.screenshot({path:D+'/terr/ui.png'});
 await set('flat');await p.waitForTimeout(300);
 console.log(await p.evaluate(()=>[__S.substrateShape,!!document.getElementById('rngSubShape')]));
 for(const l of ['en','ja']){await p.goto('file://'+D+'/site3/index.html?lang='+l);await p.waitForTimeout(500);await p.evaluate(()=>{__apply('intermediate');document.querySelector('[data-shop-tab="substrate"]').click()});console.log(l,await p.evaluate(()=>[...document.querySelectorAll('#selSubShape option')].map(o=>o.textContent).join(' | ')));}
 console.log(JSON.stringify(errs));await b.close();})();
