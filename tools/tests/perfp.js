const { chromium } = require('playwright');const D=process.argv[2];
(async()=>{const b=await chromium.launch();
for(const [root,tag] of [[D+'/siteB','before'],[D,'after']]){
 const c=await b.newContext({viewport:{width:1300,height:900},deviceScaleFactor:2});await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_view','classic')});const p=await c.newPage();
 await p.goto('file://'+root+'/site3/index.html?lang=ko');await p.waitForTimeout(600);
 const r=await p.evaluate(()=>{__apply('intermediate');__S.lightForceOn=true;__R();const items=__S.plantItems.slice();const o={};
  const run=()=>{for(let i=0;i<5;i++)__scene();const t0=performance.now();for(let i=0;i<30;i++)__scene();return (performance.now()-t0)/30;};
  __S.plantItems=[];__R();const base=run();
  const ids=[...new Set(items.map(x=>x.id))];
  for(const id of ids){__S.plantItems=items.filter(x=>x.id===id);__R();o[id]=+(run()-base).toFixed(1);}
  __S.plantItems=items;__R();o.base=+base.toFixed(1);return o;});
 console.log(tag,JSON.stringify(r));await c.close();}
await b.close();})();
