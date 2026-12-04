const { chromium } = require('playwright');
const R='file:///home/user/aquaplanner/';
const UA='Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36';
(async()=>{const b=await chromium.launch();
async function ctx(locale,ua){return b.newContext({locale,userAgent:ua||UA,viewport:{width:390,height:844}})}
async function appLang(c,q=''){const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(R+'index.html'+q);await p.waitForTimeout(1500);const v=await p.$eval('#selLang',e=>e.value);await p.close();return v+(errs.length?' ERR '+errs:'')}
async function banner(c,path){const p=await c.newPage();await p.goto(R+path);await p.waitForTimeout(300);const t=await p.evaluate(()=>{const n=document.querySelector('[role=note]');return n?n.innerText.replace(/\s+/g,' '):'-'});await p.close();return t}
for (const loc of ['ko-KR','ja-JP','en-US','zh-CN']) {const c=await ctx(loc);
 console.log(loc,'app:',await appLang(c),'| ko article:',await banner(c,'article-cycle.html'),'| en devlog:',await banner(c,'en/devlog.html'));await c.close();}
let c=await ctx('ja-JP','Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)');console.log('googlebot ja: app',await appLang(c),'banner',await banner(c,'article-cycle.html'));await c.close();
c=await ctx('ja-JP','Mediapartners-Google');console.log('adsense ja: app',await appLang(c));await c.close();
c=await ctx('ja-JP');let p=await c.newPage();await p.goto(R+'index.html');await p.waitForTimeout(1200);await p.selectOption('#selLang','ko');await p.waitForTimeout(300);await p.close();
console.log('ja user picked ko -> app',await appLang(c),'| ?lang=en',await appLang(c,'?lang=en'),'| ko article banner',await banner(c,'article-cycle.html'));
p=await c.newPage();await p.goto(R+'ja/articles.html');await p.waitForTimeout(300);await p.screenshot({path:process.argv[2]});await p.close();await c.close();
c=await ctx('en-US');p=await c.newPage();await p.goto(R+'article-cycle.html');await p.waitForTimeout(300);await p.click('[role=note] button');await p.close();console.log('en user closed banner -> ko article',await banner(c,'article-cycle.html'),'| app',await appLang(c));await c.close();
await b.close();})();
