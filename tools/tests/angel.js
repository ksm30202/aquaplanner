const { chromium } = require('playwright');const root=process.argv[2],site=process.argv[3],tag=process.argv[4];
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1400,height:800},deviceScaleFactor:1});
await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_view','natural');localStorage.setItem('aq_fsfill','0')});
const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+site+'/index.html?lang=ko');await p.waitForTimeout(700);
await p.evaluate(()=>{document.querySelector('[data-start="close"]')?.click();document.getElementById('btnFullTank').click()});await p.waitForTimeout(500);
for(const id of ['intermediate_angel','advanced_monster','beginner']){await p.evaluate((id)=>{__apply(id);__S.lightForceOn=true;__R();},id);await p.waitForTimeout(1500);
 await p.mouse.move(700,400);await p.screenshot({path:`${root}/land/${tag}_${id}.png`});}
await b.close();})();
