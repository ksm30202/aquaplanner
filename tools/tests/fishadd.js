const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:430,height:1400}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/user/aquaplanner/index.html?lang=ko');await p.waitForTimeout(1500);
await p.evaluate(()=>document.getElementById('startOverlay')?.remove());
await p.locator('button:visible',{hasText:'생물 추가'}).first().click();await p.waitForTimeout(500);
const inp=p.locator('#tabContent input').first();
for (const n of ['납자루','흰줄납줄개','납지리','긴몰개','줄몰개','왜몰개','버들매치','참종개','쌀미꾸리','미꾸라지','동사리','퉁가리']){
  await inp.fill(n);await p.waitForTimeout(250);
  const card=p.locator('#tabContent .shop-item, #tabContent [class*="item"]',{hasText:n}).first();
  const plus=card.locator('button',{hasText:'+'}).first();
  try{await plus.click({timeout:2000});}catch(e){console.log('no + for',n)}
  await p.waitForTimeout(150);
}
await p.locator('#btnShopBack').click();await p.waitForTimeout(3500);
await (await p.$('canvas')).screenshot({path:process.argv[2]+'/fishtank.png'});
console.log('errors',errs);await b.close();})();
