const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
p.on('dialog',d=>{console.log('dialog:',d.message().slice(0,60));d.dismiss();});
await p.goto('file://'+process.argv[2]+'/site/index.html?lang=ko');await p.waitForTimeout(1200);
await p.locator('[data-start="fish"]').click();await p.waitForTimeout(500);
await p.locator('button:visible').filter({hasText:/적용/}).first().click();await p.waitForTimeout(800);
const snap=()=>p.evaluate(()=>JSON.stringify([document.body.innerText.length,document.querySelectorAll('*').length,document.querySelector('.toast')?.textContent,__st.selectedUid,__st.tankCollapsed,__st.zoom,(__st.hardscapeItems[0]||{}).size,(__st.hardscapeItems[0]||{}).rot,(__st.hardscapeItems[0]||{}).flip,__st.hardscapeItems.length,JSON.stringify(__st.stockCounts),JSON.stringify(__st.plantItems.map(x=>x.size)),__st.layoutCat,__st.fishCat,__st.fishCompatOnly,__st.detailOpen,[...document.querySelectorAll('.open,[aria-hidden=false]')].length]));
const test=async(label,loc)=>{ if(!(await loc.count())){console.log('MISSING:',label);return;} const a=await snap(); await loc.first().click({timeout:3000}).catch(e=>console.log('click fail',label,e.message.slice(0,60))); await p.waitForTimeout(450); const c=await snap(); console.log(a===c?'NO CHANGE:':'ok:',label); };
const closeModals=async()=>{await p.keyboard.press('Escape');await p.waitForTimeout(150);};
// header
for (const id of ['btnSaveLocal','btnLoadLocal','btnUndo','btnRedo','btnCollapseTank']) { await test(id,p.locator('#'+id)); }
await p.locator('#btnCollapseTank').click(); await p.waitForTimeout(200);
await test('🎯 (target btn)',p.locator('button:visible',{hasText:'🎯'}));await closeModals();
// selection bar: select first hardscape
await p.evaluate(()=>{__st.selectedUid=__st.hardscapeItems[0].uid;});
await p.locator('#btnZoomReset').click(); await p.waitForTimeout(300);
const acts=await p.evaluate(()=>[...document.querySelectorAll('[data-sel-act],[data-sel-size]')].map(e=>(e.dataset.selAct||('size:'+e.dataset.selSize))));
console.log('sel acts',acts.join(','));
for(const a of acts){ if(a==='delete'||a==='close')continue; const sel=a.startsWith('size:')?'[data-sel-size="'+a.slice(5)+'"]':'[data-sel-act="'+a+'"]'; await test('sel '+a,p.locator(sel)); await closeModals(); await p.evaluate(()=>{__st.selectedUid=__st.hardscapeItems[0].uid;}); }
// shop interactions
await p.locator('#btnOpenLayoutShop').click();await p.waitForTimeout(300);
await p.locator('#shopTabs [data-shop-tab="layout"]').click();await p.waitForTimeout(300);
await test('layout chip 유목',p.locator('[data-layout-cat]').nth(1));
await test('layout + first',p.locator('[data-layout-delta="1"]').first());
await test('layout item detail open',p.locator('.catalog-item .item-info').first()); await closeModals();
await p.locator('#btnShopBack').click();await p.waitForTimeout(200);
await p.locator('#btnOpenFishShop').click();await p.waitForTimeout(300);
await test('fish chip',p.locator('[data-fish-cat]').nth(1));
await test('fish compat toggle',p.locator('[data-fish-compat-toggle]'));
await test('fish + first',p.locator('[data-fish-delta="1"]').first());
await test('fish detail open',p.locator('#tabContent .catalog-item .item-info').first()); await closeModals();
console.log('errors',errs);await b.close();})();
