// the law note follows a change of language in the app. node r611a.js
const {chromium}=require('playwright');const attach=require('./serve.js');(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1280,height:850},serviceWorkers:'block',locale:'ko-KR'});await attach(c);const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('http://sj.test/');await p.waitForTimeout(1500);
await p.evaluate(()=>{const J=__SJ,s=J.state;J.applySetupPreset('beginner',true);s.stockCounts={kr_mandarin:1};J.recalcAndRenderAll(true)});
const q=()=>p.evaluate(()=>[__SJ.state.lang,__SJ.state.computed.diagnostics.filter(x=>/⚖️/.test(x.text)).length,document.body.innerText.includes('特定外来生物')].join());console.log(await q());
for(const l of['ja','ko']){await p.evaluate(l=>{const e=[...document.querySelectorAll('select')].find(x=>[...x.options].some(o=>o.value===l||/JA/.test(o.textContent)));const o=[...e.options].find(o=>o.value===l||o.textContent.includes(l.toUpperCase()));e.value=o.value;e.dispatchEvent(new Event('change',{bubbles:true}))},l);await p.waitForTimeout(2500);console.log(p.url(),await q())}
await b.close()})();
