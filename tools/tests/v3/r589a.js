// what a first-time visitor can read on each home screen. node r589a.js <w>
process.env.SJ_HOME='simple';const {chromium}=require('playwright');const attach=require('./serve.js');const W=+(process.argv[2]||390);
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:W,height:844},locale:'ko-KR',serviceWorkers:'block'});await attach(c);const p=await c.newPage();p.on('pageerror',e=>console.log('BAD',e.message));
const t=async n=>{const r=await p.evaluate(()=>[...new Set([...document.querySelectorAll('button,summary,a.btn,[role=tab],label,select')].filter(e=>e.checkVisibility({visibilityProperty:true,opacityProperty:true})&&e.getClientRects().length).map(e=>(e.innerText||e.getAttribute('aria-label')||e.title||'').trim().replace(/\s+/g,' ').slice(0,26)).filter(Boolean))].join(' | '));console.log('##',n,'\n',r.slice(0,1500))};
const cl=async s=>{const l=p.locator(s).first();try{await l.click({timeout:2500})}catch(e){console.log('no',s)}await p.waitForTimeout(700)};
await p.goto('http://sj.test/');await p.waitForTimeout(1800);await t('첫 화면');
await p.evaluate(()=>__SJ.applySetupPreset&&__SJ.applySetupPreset('beginner',true));await p.reload();await p.waitForTimeout(1800);await t('다시 온 화면');
const ks=await p.evaluate(()=>[...document.querySelectorAll('#simpleCard [data-sh]')].map(e=>e.dataset.sh+':'+e.innerText.trim().replace(/\s+/g,' ').slice(0,20)+(e.getClientRects().length?'':'(숨김)')));console.log(ks.join(' , '));
await cl('[data-sh="layout"]');await t('꾸미기');await b.close()})();
