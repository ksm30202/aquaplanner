// follow the guides' instructions from the visitor home: which labels are on screen after each step. node r589b.js <w> <lang>
process.env.SJ_HOME='simple';const {chromium}=require('playwright');const attach=require('./serve.js');const W=+(process.argv[2]||390),G=process.argv[3]||'ko';
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:W,height:844},locale:G,serviceWorkers:'block'});await attach(c);const p=await c.newPage();p.on('pageerror',e=>console.log('BAD',e.message));
const U='http://sj.test/'+(G==='ko'?'':G+'/');
const t=async n=>{const r=await p.evaluate(()=>[...new Set([...document.querySelectorAll('button,summary,[role=tab],label,h2,h3,b')].filter(e=>e.checkVisibility({visibilityProperty:true})&&e.getClientRects().length).map(e=>(e.innerText||e.title||'').trim().replace(/\s+/g,' ').slice(0,24)).filter(Boolean))].join(' | '));console.log('##',n,'\n',r.slice(0,1700))};
const cl=async s=>{try{await p.locator(s).first().click({timeout:2500})}catch(e){console.log('no',s)}await p.waitForTimeout(700)};
await p.goto(U);await p.waitForTimeout(1500);await p.evaluate(()=>__SJ.applySetupPreset('beginner',true));await p.waitForTimeout(500);
for(const [n,s] of [['시뮬레이션','[data-sh="view"]>>nth=0'],['더 보기','[data-sh="view"]>>nth=1']]){await p.goto(U);await p.waitForTimeout(1500);await cl(s);await t(n)}
await p.goto(U);await p.waitForTimeout(1500);await cl('[data-sh="layout"]');await p.evaluate(()=>{const e=[...document.querySelectorAll('button')].find(e=>e.getClientRects().length&&/⚙️/.test(e.innerText));e&&e.click()});await p.waitForTimeout(700);await t('장비');
await p.evaluate(()=>{const e=[...document.querySelectorAll('button')].find(e=>e.getClientRects().length&&/^🐟/.test(e.innerText.trim()));e&&e.click()});await p.waitForTimeout(800);await t('생물');await b.close()})();
