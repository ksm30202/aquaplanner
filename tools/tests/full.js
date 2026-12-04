const { chromium } = require('playwright');const out=process.argv[2];
(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h,tag] of [[390,844,'p'],[844,390,'l'],[1300,900,'d']]){const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,userAgent:'Mozilla/5.0 Chrome/131 Mobile'});
await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1')});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+out+'/site3/index.html?lang=ko');await p.waitForTimeout(800);
await p.locator('[data-start="fish"]').click();await p.locator('#presetModal button:visible').filter({hasText:/적용/}).nth(2).click();await p.waitForTimeout(600);
await p.evaluate(()=>scrollTo(0,300));
await p.locator('#btnFullTank').click();await p.waitForTimeout(600);
const r=await p.evaluate(()=>{const c=document.getElementById('aquariumCanvas').getBoundingClientRect();return {x:c.x,y:c.y,w:c.width,h:c.height}});console.log(tag,JSON.stringify(r));
await p.screenshot({path:`${out}/full_${tag}.png`});
await p.locator('#btnFullExit').click();await p.waitForTimeout(300);
console.log(tag,'exit',await p.evaluate(()=>({cls:document.body.classList.contains('tank-full'),h:Math.round(document.getElementById('aquariumCanvas').getBoundingClientRect().height)})));
await c.close();}
console.log(errs);await b.close();})();
