const { chromium } = require('playwright');const out=process.argv[2];
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2});await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_theme','dark')});const p=await c.newPage();
await p.goto('file://'+out+'/site3/index.html?lang=ko');await p.waitForTimeout(800);
await p.locator('[data-start="fish"]').click();await p.locator('[data-preset-apply="starter_live"]').click();await p.waitForTimeout(800);
await p.evaluate(()=>{__S.stockCounts={tr_neon:1};__S.fishAge={};__R();Object.keys(__S.fishAge).forEach(k=>__S.fishAge[k]=999);__S.plantItems=[];__S.hardscapeItems=[];__R();});
const pin=async(ny,name)=>{for(let i=0;i<10;i++){await p.evaluate((ny)=>{const e=__S.entities[0];e.nx=0.5;e.ny=ny;e.speed=0;},ny);await p.waitForTimeout(16);}
 const info=await p.evaluate(()=>({ny:__S.entities[0].ny,floor:__S._floorNy}));await p.locator('#aquariumCanvas').screenshot({path:`${out}/sh_${name}.png`});return info;};
console.log(JSON.stringify(await pin(0.85,'low')),JSON.stringify(await pin(0.3,'high')));
await b.close();})();
