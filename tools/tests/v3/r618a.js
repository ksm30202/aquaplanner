// a returning visitor with a saved tank follows every kind of home link from static pages, online and offline. node r618a.js <root>
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=process.argv[2]||'/home/user/aquaplanner';const T={js:'text/javascript',html:'text/html',css:'text/css',json:'application/json',webp:'image/webp',svg:'image/svg+xml',jpg:'image/jpeg',webmanifest:'application/json'};
(async()=>{const s=http.createServer((q,r)=>{let f=decodeURIComponent(q.url.split('?')[0]);if(f.endsWith('/'))f+='index.html';fs.readFile(path.join(root,path.normalize(f)),(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[f.split('.').pop()]||'application/octet-stream'});r.end(d)})}).listen(0);const O='http://localhost:'+s.address().port;
const b=await chromium.launch({args:['--no-proxy-server']});let bad=0;const B=(...a)=>{bad++;console.log('BAD',...a)};
const lead={'':['ko-KR'],'en/':['en-US'],'ja/':['ja-JP']};
await Promise.all(Object.keys(lead).map(async d=>{const c=await b.newContext({viewport:{width:390,height:780},locale:lead[d][0]});const p=await c.newPage();p.on('pageerror',e=>B(d,'ERR',e.message));await c.route(/googlesyndication|googletagmanager|pstatic/,r=>r.abort());
 const st=()=>p.evaluate(()=>({p:location.pathname,q:location.search,fish:Object.keys(window.__SJ?.state?.fish||window.__SJ?.state?.stock||{}).length,lang:document.documentElement.lang,ver:document.querySelector('.app-ver')?.textContent,h1:document.querySelector('h1')?.innerText}));
 await p.goto(O+'/'+d);await p.evaluate(()=>navigator.serviceWorker.register('/sw.js'));await p.waitForFunction(()=>navigator.serviceWorker.controller,null,{timeout:15000}).catch(()=>0);await p.waitForTimeout(3000);
 const go=async(pg,sel,why)=>{await p.goto(O+'/'+d+pg);const l=p.locator(sel).first();if(!await l.count())return B(d,why,'no link');const h=await l.getAttribute('href');await Promise.all([p.waitForNavigation({timeout:15000}).catch(()=>0),l.evaluate(e=>e.click())]);await p.waitForTimeout(2500);const r=await st();if(r.p!=='/'+d||!r.ver)B(d,why,h,JSON.stringify(r));return r};
 for(const off of[0,1]){if(off){await p.goto(O+'/'+d+'guide.html');await p.waitForTimeout(1200);await p.goto(O+'/'+d+'article-start.html');await p.waitForTimeout(1200);await c.setOffline(true)}
  await go('article-start.html','a.brand','brand'+off);await go('guide.html','a[href^="./?fish="],a[href="./"]','guide'+off);if(!off){await go('fish-betta.html','a[href^="./?fish="]','fish'+off);await go('article-start.html','main a[href^="./?"]','deep'+off)}}
 await c.close()}));
console.log('done bad',bad);await b.close();s.close()})();
