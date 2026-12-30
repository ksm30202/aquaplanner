// language by address / saved choice / browser, as a real browser. SJ_ROOT=old to compare
const {chromium}=require('playwright');const attach=require('./serve.js');const UA='Mozilla/5.0 (Linux; Android 14; SM-S918N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36';const H='http://sj.test/';
(async()=>{const b=await chromium.launch();let bad=0;
const st=p=>p.evaluate(()=>__SJ.state.lang+' '+location.pathname+location.search+' '+document.documentElement.lang+' sel='+document.getElementById('selLang').value);
const run=async(n,loc,saved,path,want,after)=>{const c=await b.newContext({locale:loc,userAgent:UA,serviceWorkers:'block',viewport:{width:390,height:800}});await attach(c);if(saved)await c.addInitScript(v=>{if(!sessionStorage.x){sessionStorage.x=1;localStorage.setItem('aq_lang',v)}},saved);const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));
const go=async u=>{await p.goto(u);await p.waitForFunction(()=>window.__SJ?.state&&document.getElementById('selLang')?.value,null,{timeout:20000});await p.waitForTimeout(600)};
await go(H+path);let r=[await st(p)];if(after)await after(p,r,go);const ok=want.every((w,i)=>r[i]?.startsWith(w+' '))&&!er.length;if(!ok)bad++;console.log(ok?'ok ':'BAD',n,'|',r.join(' → '),er[0]||'');await c.close()};
const pick=l=>async(p,r)=>{await p.evaluate(l=>{const s=document.getElementById('selLang');s.value=l;s.dispatchEvent(new Event('change',{bubbles:true}))},l);await p.waitForTimeout(300);r.push(await st(p));await p.reload();await p.waitForTimeout(1500);r.push(await st(p))};
const J=[()=>run('ja browser /','ja-JP','','',['ja']),()=>run('en browser /','en-US','','',['en']),()=>run('fr browser /','fr-FR','','',['en']),()=>run('ko browser /','ko-KR','','',['ko']),
()=>run('ko saved, /ja/','ko-KR','ko','ja/',['ja /ja/']),()=>run('ko saved, /en/','ko-KR','ko','en/',['en /en/']),()=>run('ja saved, /','ko-KR','ja','',['ja']),
()=>run('/ja/ then picks ko, reload','ko-KR','','ja/',['ja','ko /','ko /'],pick('ko')),()=>run('/ja/ then picks en, reload','ja-JP','ko','ja/',['ja','en /en/','en /en/'],pick('en')),()=>run('/ then picks ja, reload','ko-KR','','',['ko','ja /','ja /'],pick('ja')),
()=>run('?lang=en then ja, reload','ko-KR','','?lang=en',['en','ja /','ja /'],pick('ja')),
()=>run('fish link /ja/ ko saved','ko-KR','ko','ja/?fish=neon_tetra',['ja']),
()=>run('tank kept over ko→/ja/','ko-KR','ko','',['ko','ja /ja/'],async(p,r,go)=>{const n=await p.evaluate(()=>{__SJ.applySetupPreset('n_stream',true);__SJ.ownTank?.();__SJ.recalcAndRenderAll(true);return __SJ.state.plantItems.length+'/'+Object.keys(__SJ.state.stockCounts).length});await p.waitForTimeout(5000);await go(H+'ja/');r.push(await st(p)+' tank '+(await p.evaluate(()=>__SJ.state.plantItems.length+'/'+Object.keys(__SJ.state.stockCounts).length)===n?'same':'LOST'))})];
const q=J.slice();await Promise.all([0,1,2].map(async()=>{while(q.length)await q.shift()()}));
// static page suggestion
const c=await b.newContext({locale:'ja-JP',userAgent:UA,viewport:{width:390,height:800}});await attach(c);const p=await c.newPage();await p.goto(H+'article-start.html');await p.waitForTimeout(800);console.log('ko guide, ja browser: bar =',await p.evaluate(()=>[...document.querySelectorAll('[role=note]')].map(x=>x.innerText).join('|')||'none'),'| anchors',await p.evaluate(()=>document.querySelectorAll('.langsw a[hreflang]').length));
console.log('bad',bad);await b.close()})()
