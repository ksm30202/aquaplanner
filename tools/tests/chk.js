const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(2500);
await p.screenshot({path:process.argv[3]});
console.log('errors:',errs);console.log((await p.evaluate(()=>document.body.innerText)).slice(0,400));await b.close();})();
