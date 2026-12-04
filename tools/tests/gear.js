const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];
for (const lang of ['ko','en','ja']){
const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2});
await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_theme','dark')});
const p=await c.newPage();p.on('pageerror',e=>errs.push(lang+': '+e.message));
await p.goto('file:///home/user/aquaplanner/index.html?lang='+lang);await p.waitForTimeout(800);
await p.locator('[data-start="fish"]').click();await p.locator('#presetModal button:visible').filter({hasText:/적용|Apply|適用/}).nth(2).click();await p.waitForTimeout(600);
await p.locator('#btnOpenLayoutShop').click();await p.waitForTimeout(300);
await p.locator('#shopTabs [data-shop-tab="tank"]').click();await p.waitForTimeout(200);
await p.selectOption('#selTankGroup','wide');await p.waitForTimeout(200);
const opts=await p.locator('#selTankSize option').allInnerTexts();
await p.selectOption('#selTankSize',{index:2});await p.waitForTimeout(300);
const kpi=await p.evaluate(()=>document.querySelector('.tank-pick').innerText.replace(/\n/g,' | '));
if(lang==='ko') await p.screenshot({path:process.argv[2]+'/g_tank.png'});
await p.locator('#shopTabs [data-shop-tab="gear"]').click();await p.waitForTimeout(300);
const h1=await p.evaluate(()=>document.getElementById('tabContent').scrollHeight);
const steps=await p.locator('.gear-step').allInnerTexts();
if(lang==='ko') await p.screenshot({path:process.argv[2]+'/g_gear1.png',fullPage:false});
const nFil=await p.locator('[data-filter-id]').count();
await p.locator('[data-gear-more="filter"]').click();const nFil2=await p.locator('[data-filter-id]').count();
const seq=[];
for(let i=0;i<6;i++){const nx=p.locator('.gear-next');if(!(await nx.count()))break;await nx.click();await p.waitForTimeout(150);seq.push(await p.locator('.gear-step.on').innerText().then(t=>t.replace(/\n/g,' ')));}
const nextVisible=await p.locator('#guideNext').isVisible();
console.log(lang,'| sizes',opts.length,'| pick',kpi,'| steps',steps.map(s=>s.replace(/\n/g,' ')).join(' / '),'| filters',nFil,'→',nFil2,'| seq',seq.join(' > '),'| guideNext at end',nextVisible,'| gear h',h1);
if(lang==='ko'){await p.locator('[data-gear-step="air"]').click();await p.screenshot({path:process.argv[2]+'/g_air.png'});}
await c.close();}
console.log('errors',errs);await b.close();})();
