const { chromium } = require('playwright');const out=process.argv[2];
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1000,height:470},deviceScaleFactor:2});await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_theme','dark')});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+out+'/site3/index.html?lang=ko');await p.waitForTimeout(800);
for(const id of (process.argv[3]||'advanced_wildbetta,advanced_apisto,beginner_betta,starter').split(',')){
 await p.evaluate((id)=>{__apply(id);__S.stockCounts={};__R();},id);await p.waitForTimeout(400);
 await p.evaluate(()=>document.getElementById('btnFullTank').click());await p.waitForTimeout(700);
 await p.screenshot({path:`${out}/epi_${id}.png`});
 await p.evaluate(()=>document.getElementById('btnFullExit').click());await p.waitForTimeout(200);}
console.log(errs);await b.close();})();
