const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
p.on('dialog',d=>{console.log('dialog:',d.message().slice(0,60));d.accept();});
await p.goto('file://'+process.argv[2]+'/site/index.html?lang=ko');await p.waitForTimeout(1200);
await p.locator('[data-start="fish"]').click();await p.waitForTimeout(500);
await p.locator('button:visible').filter({hasText:/적용/}).first().click();await p.waitForTimeout(900);
await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(300);
const tapItem=async()=>{const pt=await p.evaluate(()=>{const b=__st._itemBounds.find(x=>__st.hardscapeItems.some(h=>h.uid===x.uid));const c=document.getElementById('aquariumCanvas').getBoundingClientRect();return {x:c.left+b.x+b.w/2,y:c.top+b.y+b.h*0.6,uid:b.uid};}); await p.mouse.click(pt.x,pt.y); await p.waitForTimeout(300); return pt.uid;};
const uid=await tapItem(); console.log('selected', await p.evaluate(()=>__st.selectedUid), 'bar visible', await p.evaluate(()=>{const e=document.querySelector('.sel-bar');return e&&!e.hidden&&getComputedStyle(e).display!=='none'}));
const acts=await p.evaluate(()=>[...document.querySelectorAll('.sel-bar [data-sel-act], .sel-bar [data-sel-size], .sel-bar button')].map(e=>e.dataset.selAct||e.dataset.selSize||e.textContent.trim()));
console.log('acts',acts.join(','));
const it=()=>p.evaluate(u=>JSON.stringify(__st.hardscapeItems.find(h=>h.uid===u)||'GONE')+'|'+__st.selectedUid+'|'+document.querySelectorAll('.modal-backdrop.open').length,uid);
const btns=p.locator('.sel-bar button');const n=await btns.count();
for(let i=0;i<n;i++){const b=btns.nth(i);const lab=(await b.innerText()).trim()||await b.getAttribute('data-sel-act')||await b.getAttribute('aria-label')||await b.getAttribute('title');
 if(/🗑|삭제|delete/i.test(lab+(await b.getAttribute('data-sel-act')||'')))continue;
 const a=await it(); await b.click().catch(e=>console.log('fail',lab)); await p.waitForTimeout(300); const c=await it(); console.log(a===c?'NO CHANGE:':'ok:',lab, a===c?'':c.slice(0,120));
 await p.keyboard.press('Escape'); await p.waitForTimeout(150);
 if(!(await p.evaluate(()=>__st.selectedUid))) await tapItem();
}
// delete last
const del=p.locator('.sel-bar [data-sel-act="delete"], .sel-bar button:has-text("🗑")').first(); if(await del.count()){const a=await it(); await del.click(); await p.waitForTimeout(300); console.log('delete ->', (await it()).slice(0,40));}
console.log('errors',errs);await b.close();})();
