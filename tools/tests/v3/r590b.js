// the header menu on the visitor home, and the light sign in each state. node r590b.js <w>
process.env.SJ_HOME='simple';const {chromium}=require('playwright');const attach=require('./serve.js');const W=+(process.argv[2]||390);
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:W,height:844},locale:'ko-KR',serviceWorkers:'block'});await attach(c);const p=await c.newPage();
await p.goto('http://sj.test/');await p.waitForTimeout(1200);await p.evaluate(()=>__SJ.applySetupPreset('beginner',true));await p.goto('http://sj.test/');await p.waitForTimeout(1200);
await p.evaluate(()=>{const e=[...document.querySelectorAll('button')].find(e=>e.checkVisibility()&&/메뉴/.test(e.title+(e.getAttribute('aria-label')||'')+e.innerText));e&&e.click()});await p.waitForTimeout(500);
console.log(W,'menu',await p.evaluate(()=>[...document.querySelectorAll('header button,header a,.topbar button,.topbar a')].filter(e=>e.checkVisibility({visibilityProperty:true})).map(e=>e.innerText.trim().replace(/\s+/g,' ')).join(' | ')));
await p.goto('http://sj.test/');await p.waitForTimeout(1200);await p.locator('[data-sh="layout"]').click();await p.waitForTimeout(500);await p.locator('#lightStatusBadge').click();await p.waitForTimeout(600);
console.log('light panel',await p.evaluate(()=>[...document.querySelectorAll('.show,.open,[id*=ight]')].filter(e=>e.checkVisibility()&&/조명/.test(e.innerText)).map(e=>e.id+':'+e.innerText.replace(/\s+/g,' ').slice(0,120)).slice(0,3).join(' || ')));const r=await p.evaluate(()=>{const a=document.querySelector('#lightStatusBadge').getBoundingClientRect(),t=document.querySelector('#aquariumCanvas').getBoundingClientRect();return [a.top,t.top,t.bottom].map(Math.round)});console.log('sign y, tank top, bottom',r);
await b.close()})();
