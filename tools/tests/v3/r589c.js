// the "more" groups, the presets sheet and the gear details, from the visitor home. node r589c.js <lang>
process.env.SJ_HOME='simple';const {chromium}=require('playwright');const attach=require('./serve.js');const G=process.argv[2]||'ko';
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:844},locale:G,serviceWorkers:'block'});await attach(c);const p=await c.newPage();
const U='http://sj.test/'+(G==='ko'?'':G+'/');
const t=async n=>{const r=await p.evaluate(()=>[...new Set([...document.querySelectorAll('button,summary,[role=tab],h2,h3,b')].filter(e=>e.checkVisibility({visibilityProperty:true})&&e.getClientRects().length).map(e=>(e.innerText||e.title||'').trim().replace(/\s+/g,' ').slice(0,26)).filter(Boolean))].join(' | '));console.log('##',G,n,'\n',r.slice(0,1300))};
const cl=async s=>{try{await p.locator(s).first().click({timeout:2500})}catch(e){console.log('no',s)}await p.waitForTimeout(700)};
await p.goto(U);await p.waitForTimeout(1300);await cl('[data-sh="lv1"]');await t('presets');
await p.evaluate(()=>__SJ.applySetupPreset('beginner',true));await p.goto(U);await p.waitForTimeout(1300);await t('home');await cl('[data-sh="view"]>>nth=1');
const n=await p.evaluate(()=>[...document.querySelectorAll('#simpleCard [data-sh]')].filter(e=>e.getClientRects().length).map(e=>e.outerHTML.slice(0,90)));console.log(n.join('\n'));
await p.evaluate(()=>{const e=[...document.querySelectorAll('#simpleCard button')].find(e=>/🧰/.test(e.innerText));e&&e.click()});await p.waitForTimeout(700);await t('prep');await b.close()})();
