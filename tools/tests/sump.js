const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];
const shoot=async(name,setup)=>{const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:3});
await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_theme','dark')});
const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/user/aquaplanner/index.html?lang=ko');await p.waitForTimeout(800);
await setup(p);await p.waitForTimeout(2500);
await p.locator('#aquariumCanvas').screenshot({path:process.argv[2]+'/'+name});await c.close();};
await shoot('sp_turtle.png',async p=>{await p.locator('[data-start="turtle"]').click();await p.waitForTimeout(300);await p.locator('#presetModal button:visible').filter({hasText:/적용/}).nth(3).click();});
await shoot('sp_fish.png',async p=>{await p.locator('[data-start="fish"]').click();await p.locator('#presetModal button:visible').filter({hasText:/적용/}).nth(3).click();await p.waitForTimeout(500);
  await p.locator('#btnOpenLayoutShop').click();await p.locator('#shopTabs [data-shop-tab="gear"]').click();await p.waitForTimeout(300);
  await p.locator('[data-gear-more="filter"]').click();await p.locator('[data-filter-id="sump_system"]').click();await p.waitForTimeout(300);
  const f=p.locator('[data-filter-id].active'); const n=await f.count(); for(let i=0;i<n;i++){const id=await f.nth(0).getAttribute('data-filter-id'); if(id!=='sump_system') await f.nth(0).click(); }
  await p.selectOption('#selSumpOut','left');});
await shoot('sp_can.png',async p=>{await p.locator('[data-start="fish"]').click();await p.locator('#presetModal button:visible').filter({hasText:/적용/}).nth(2).click();await p.waitForTimeout(500);
  await p.locator('#btnOpenLayoutShop').click();await p.locator('#shopTabs [data-shop-tab="gear"]').click();await p.waitForTimeout(300);
  const sel=p.locator('select[data-canister-outflow]'); if(await sel.count()){const opts=await sel.first().locator('option').evaluateAll(o=>o.map(x=>x.value)); console.log('outflow opts',opts); await sel.first().selectOption(opts.find(v=>v.startsWith('right'))||opts[opts.length-1]);} });
console.log('errors',errs);await b.close();})();
