const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();
for (const t of ['dark','light']){const c=await b.newContext({viewport:{width:390,height:900}});await c.addInitScript(x=>localStorage.setItem('aq_theme',x),t);const p=await c.newPage();
await p.goto('file:///home/user/aquaplanner/about.html');await p.locator('.ph-grid').scrollIntoViewIfNeeded();await p.waitForTimeout(800);
await p.screenshot({path:process.argv[2]+'/about-'+t+'.png',fullPage:false});
await p.goto('file:///home/user/aquaplanner/ja/article-layout.html');await p.locator('.ph-grid').scrollIntoViewIfNeeded();await p.waitForTimeout(800);await p.screenshot({path:process.argv[2]+'/layout-'+t+'.png'});await c.close();}
await b.close();})();
