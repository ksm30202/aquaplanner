const { chromium } = require('playwright');const out=process.argv[2];
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:900,height:700},deviceScaleFactor:1});await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_view','natural')});const p=await c.newPage();
await p.goto('file://'+out+'/site3/index.html?lang=ko');await p.waitForTimeout(700);
const ids=await p.evaluate(()=>__PRE.map(x=>x.id));console.log(ids.length,ids.join(','));
let k=0;for(const id of ids){for(const lit of [true,false]){await p.evaluate(([id,lit])=>{__apply(id);__S.lightForceOn=lit;__S.nightMode=!lit;__R();document.getElementById('aquariumCanvas').scrollIntoView({block:'center'});},[id,lit]);await p.waitForTimeout(350);
 await (await p.$('#aquariumCanvas')).screenshot({path:out+`/sv_${String(k++).padStart(2,'0')}_${id}_${lit?'d':'n'}.png`});}}
await b.close();})();
