const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();
const c=await b.newContext({viewport:{width:390,height:900},permissions:['clipboard-read','clipboard-write']});
await c.addInitScript(()=>sessionStorage.setItem('aq_intro_seen','1'));
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/user/aquaplanner/index.html?lang=ko');await p.waitForTimeout(800);
await p.locator('[data-start="fish"]').click();await p.locator('button:visible').filter({hasText:/적용/}).first().click();await p.waitForTimeout(800);
// rotate an item to test rot packing
await p.locator('#homeStock [data-hs-pick^="hardscape"]').first().click(); await p.locator('#selBar [data-sel-act="rotr"]').click();
const before=await p.locator('#homeStock').innerText();
await p.locator('#homeStock [data-share-open]').click();await p.waitForTimeout(500);
const url=await p.locator('#shareUrl').inputValue();console.log('url length',url.length, url.slice(0,90));
console.log('modal:',(await p.locator('#shareModal .share-sum').innerText()).replace(/\s+/g,' '));
await p.screenshot({path:process.argv[2]+'/share-out.png'});
await p.locator('[data-share-act="copy"]').click();await p.waitForTimeout(300);
// receiver 1: empty browser
const c2=await b.newContext({viewport:{width:390,height:900}});await c2.addInitScript(()=>sessionStorage.setItem('aq_intro_seen','1'));
const p2=await c2.newPage();p2.on('pageerror',e=>errs.push('p2 '+e.message));
await p2.goto(url);await p2.waitForTimeout(1500);
const after=await p2.locator('#homeStock').innerText();
console.log('same composition:', before.replace(/\s+/g,' ').split('세팅 공유')[1]===after.replace(/\s+/g,' ').split('세팅 공유')[1]);
console.log('hash cleared:', !p2.url().includes('#s='));
await p.locator('[data-share-act="close"]').click();await p.locator('#btnSaveLocal').click();await p.waitForTimeout(300);
await p.goto(url.replace('index.html?lang=ko','index.html'));await p.waitForTimeout(1500);
console.log('import modal open:', await p.locator('#shareModal.open').count(), (await p.locator('#shareModal').innerText()).replace(/\s+/g,' ').slice(0,80));
await p.screenshot({path:process.argv[2]+'/share-in.png'});
await p.locator('[data-share-act="import"]').click();await p.waitForTimeout(300);
console.log('errors',errs);await b.close();})();
