const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();
for (const q of ['?lang=ko','?lang=en','?lang=ja']){const p=await b.newPage();await p.goto('file:///home/user/aquaplanner/index.html'+q);await p.waitForTimeout(1200);
console.log(q,await p.evaluate(()=>{const e=document.querySelector('.ad-slot');e.hidden=false;return getComputedStyle(e,'::before').content}));await p.close();}
await b.close();})();
