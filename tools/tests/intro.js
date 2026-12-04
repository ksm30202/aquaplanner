const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:800},deviceScaleFactor:2,userAgent:'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/131 Mobile Safari/537.36'});
await p.goto('file:///home/user/aquaplanner/index.html?intro=1');await p.waitForTimeout(2600);
await p.locator('.intro-logo').screenshot({path:process.argv[2]+'/intro-logo.png'});
await p.goto('file:///home/user/aquaplanner/img/logo.svg');await p.screenshot({path:process.argv[2]+'/logo.png',clip:{x:0,y:0,width:150,height:150}});
await b.close();})();
