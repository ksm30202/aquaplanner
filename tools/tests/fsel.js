const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();
for (const [lang,theme] of [['ko','dark'],['en','light'],['ja','dark']]){
const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2});
await c.addInitScript((t)=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_theme',t)},theme);
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/user/aquaplanner/index.html?lang='+lang);await p.waitForTimeout(800);
await p.locator('[data-start="fish"]').click();await p.locator('.preset-modal button:visible, #presetModal button:visible').filter({hasText:/적용|Apply|適用/}).first().click();await p.waitForTimeout(800);
await p.locator('#btnOpenFishShop').click();await p.waitForTimeout(500);
await p.selectOption('#selFishCat','tropical');await p.waitForTimeout(300);
await p.locator('[data-fish-compat-toggle]').click();await p.waitForTimeout(300);
const n=await p.locator('#catalogList .catalog-item').count();
await p.locator('.filter-bar').scrollIntoViewIfNeeded();await p.evaluate(()=>window.scrollBy(0,-0));
const bb=await p.locator('.filter-bar').boundingBox();
await p.screenshot({path:process.argv[2]+`/fbar_${lang}.png`,clip:{x:0,y:Math.max(0,bb.y-20),width:390,height:240}});
console.log(lang,'items',n,'sel',await p.locator('#selFishCat').inputValue(),'toggle',await p.locator('[data-fish-compat-toggle]').getAttribute('aria-pressed'),errs);
await p.locator('#btnShopBack').click();await p.locator('#btnOpenLayoutShop').click();await p.waitForTimeout(300);
await p.locator('#shopTabs [data-shop-tab="layout"]').click();await p.waitForTimeout(300);
await p.selectOption('#selLayoutCat','stone');await p.waitForTimeout(300);
console.log(lang,'layout stone items',await p.locator('#catalogList .catalog-item').count());
await c.close();}
await b.close();})();
