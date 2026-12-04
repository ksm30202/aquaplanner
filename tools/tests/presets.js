const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();
for (const grp of ['fish','turtle']) for (let k=0;k<4;k++){
const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2});
await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_theme','dark')});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/user/aquaplanner/index.html?lang=ko');await p.waitForTimeout(800);
await p.locator(`[data-start="${grp}"]`).click();await p.waitForTimeout(300);
const btns=p.locator('#presetModal button:visible').filter({hasText:/적용/});
if (await btns.count()<=k){await c.close();continue;}
await btns.nth(k).click();await p.waitForTimeout(grp==='turtle'?9000:2500);
await p.locator('#aquariumCanvas').screenshot({path:`${process.argv[2]}/ps_${grp}${k}.png`});
console.log(grp,k,errs);await c.close();}
await b.close();})();
