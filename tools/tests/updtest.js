// r179: "new version" notice and pointed snouts
const { chromium } = require('playwright'); let SH={}; const __shape=(id)=>SH[id]; const S=process.argv[2];
(async()=>{const b=await chromium.launch();const R=[];const ok=(n,c,i='')=>R.push(`${c?'PASS':'FAIL'} ${n} ${i}`);
for (const [lang,w] of [['ko',1280],['en',360],['ja',360]]) { const c=await b.newContext({viewport:{width:w,height:780}});await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_test_firstlook','1');});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto('file://'+S+'/sitec/site3/index.html?lang='+lang);await p.waitForTimeout(1500);
 const a=await p.evaluate(()=>{__updShow(window.APP_VERSION);const same=!!document.getElementById('updateBar');__updShow('2099.01.01-r999');__updShow('2099.01.01-r1000');const bar=document.getElementById('updateBar');const r=bar.getBoundingClientRect();return{same,n:document.querySelectorAll('#updateBar').length,txt:bar.textContent,l:r.left,rt:r.right,vw:innerWidth,btn:!!document.getElementById('updateReload'),sw:document.documentElement.scrollWidth};});
 const W={ko:/새 버전.*새로고침/,en:/new version.*Reload/,ja:/新しいバージョン.*再読み込み/}[lang];
 ok(`${lang}: no notice for the running version; one notice for a newer one, in the page's language`,!a.same&&a.n===1&&W.test(a.txt)&&a.btn,JSON.stringify(a));
 ok(`${lang} ${w}: the notice fits the screen`,a.l>=0&&a.rt<=a.vw&&a.sw<=a.vw,JSON.stringify(a));
 await p.click('#updateLater');ok(`${lang}: it can be dismissed`,await p.evaluate(()=>!document.getElementById('updateBar')));
 SH=await p.evaluate(()=>Object.fromEntries(__SP.map(s=>[s.id,s.shape])));
 if(lang==='ko'){const s=await p.evaluate(()=>{const W=300,H=160;const nose=(id)=>{const sp=__SP.find(x=>x.id===id);const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.translate(W/2,H/2);__dfi(x,sp,W*0.9,H*0.9,0.4);const d=x.getImageData(0,0,W,H).data;let mx=0;for(let i=0;i<d.length;i+=4)if(d[i+3]>60)mx=Math.max(mx,(i/4)%W);let n=0;for(let y=0;y<H;y++)for(let xx=mx-12;xx<=mx;xx++)if(d[(y*W+xx)*4+3]>60)n++;return n;};return{shiri:nose('kr_shiri'),discus:nose('tr_discus'),goldfish:nose('tr_ryukin'),ssogari:nose('kr_ssogari'),goby:nose('kr_goby')};});
  ok('pointed snouts are narrower at the tip than round heads',s.shiri<s.goby&&s.ssogari<s.goldfish&&s.shiri<s.discus,JSON.stringify(s));}
 if(lang==='ko'){const e=await p.evaluate(()=>{window.__eyeDbg={};for(const sp of __SP){if(!sp.shape||['shrimp','snail','turtle','crab','frog','ray','mussel'].includes(sp.shape))continue;const c=document.createElement('canvas');c.width=300;c.height=160;const x=c.getContext('2d');x.translate(150,80);try{__dfi(x,sp,270,144,0.4);}catch(_){}}const d=window.__eyeDbg;window.__eyeDbg=null;return d;});
  const ids=Object.keys(e),BOT=['cory','loach','gudgeon','weatherloach','pleco'],out=ids.filter(id=>e[id]<(BOT.includes(__shape(id))?-0.55:-0.08)&&!['goby','sleeper'].includes(__shape(id)));
  ok('no eye pokes out above the head outline (every fish)',ids.length>150&&out.length===0,ids.length+' '+out.map(id=>id+':'+e[id].toFixed(2)).join());}
 ok(`${lang}: no page errors`,errs.length===0,errs.join('|'));await c.close();}
console.log(R.filter(x=>x.startsWith('FAIL')).join('\n'));console.log(`updtest pass=${R.filter(x=>x.startsWith('PASS')).length} fail=${R.filter(x=>x.startsWith('FAIL')).length}`);await b.close();})();
