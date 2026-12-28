// comfort ranges printed in the temperature guide vs the simulator's data. node r603a.js
const {chromium}=require('playwright');const attach=require('./serve.js');(async()=>{const b=await chromium.launch();const c=await b.newContext({serviceWorkers:'block'});await attach(c);const p=await c.newPage();await p.goto('http://sj.test/');await p.waitForTimeout(1300);
console.log(await p.evaluate(()=>{const J=__SJ;return J.SPECIES.filter(s=>/^(네온 테트라|베타|풀레드|금붕어|체리새우|우파|아홀|커먼|레이저|코리도라스)|구피|난주|류킨|코리|아홀로틀|화금|꼬리/.test(s.name.ko)).map(s=>s.name.ko+' '+s.temp.join('~')).join(' | ')}));await b.close()})();
