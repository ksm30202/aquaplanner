const { chromium } = require('playwright');const D=process.argv[2];
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});const p=await c.newPage();
await p.goto('file://'+D+'/site3/index.html?real=1');await p.waitForTimeout(5500);
console.log('url after intro',p.url());
console.log(await p.evaluate(()=>{const ids={};for(const pr of __PRE){__apply(pr.id);Object.entries(__S.stockCounts).forEach(([k,v])=>{if(v>0&&/guppy/.test(k))ids[k]=(ids[k]||[]).concat(pr.id)})}return JSON.stringify(ids)}));
await b.close();})();
