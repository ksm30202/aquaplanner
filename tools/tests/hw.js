const { chromium } = require('playwright');const D=process.argv[2];
(async()=>{const b=await chromium.launch();
for(const [root,tag] of [[D+'/siteB','before'],[D,'after']]){
 const c=await b.newContext({viewport:{width:1100,height:760}});await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_view','natural')});const p=await c.newPage();
 await p.goto('file://'+root+'/site3/index.html?lang=ko');await p.waitForTimeout(500);
 const r=await p.evaluate(()=>{__apply('intermediate_guppy');const s=__S;__R();const a=s.plantItems.map(x=>[x.id,x.gr,x.size]);Object.keys(s.fishAge).forEach(k=>s.fishAge[k]=99999);__R();return JSON.stringify(a)+' -> '+JSON.stringify(s.plantItems.map(x=>[x.id,x.gr]));});
 console.log(tag,r);await c.close();}
await b.close();})();
