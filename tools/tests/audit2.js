const { chromium } = require('playwright');const out=process.argv[2];
(async()=>{const b=await chromium.launch();const issues=[];const note=(x)=>issues.push(x);
for(const [w,lang,theme] of [[320,'ko','light'],[390,'en','dark'],[390,'ja','light'],[1300,'ko','dark']]){
 const c=await b.newContext({viewport:{width:w,height:780},deviceScaleFactor:1,userAgent:w<500?'Mozilla/5.0 Chrome/131 Mobile':undefined});
 await c.addInitScript(t=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_theme',t);},theme);
 const p=await c.newPage();const tag=`[${w} ${lang} ${theme}]`;
 p.on('pageerror',e=>note(tag+' pageerror '+e.message));p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')note(tag+' console '+m.text().slice(0,160))});
 await p.goto('file://'+out+'/site3/index.html?lang='+lang);await p.waitForTimeout(800);
 await p.locator('[data-start="fish"]').click();await p.locator('#presetModal button:visible').filter({hasText:/적용|Apply|適用/}).nth(2).click();await p.waitForTimeout(600);
 // gear steps: walk every step, look for horizontal overflow and untranslated Korean in en/ja
 await p.evaluate(()=>document.getElementById('btnLightGear').click());await p.waitForTimeout(300);
 const steps=await p.$$eval('.gear-step',e=>e.map(x=>x.dataset.gearStep));
 for(const st of steps){await p.evaluate(s=>{__S.airPumpId=__S.airPumpId==='none'?'gex_eair1500sb':__S.airPumpId;__S.lightId='track_spot5';__S.wiringOpen=true;__S.gearStep=s;__rct();},st);await p.waitForTimeout(120);
  const r=await p.evaluate(()=>{const tc=document.getElementById('tabContent');const over=[...tc.querySelectorAll('*')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.right>document.documentElement.clientWidth+1;}).slice(0,3).map(e=>e.className||e.tagName);
   return {over,docw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth,ko:(tc.innerText.match(/[가-힣]{2,}[^\n]{0,20}/g)||[]).slice(0,4)};});
  if(r.docw>r.cw)note(`${tag} step ${st}: page scrolls sideways ${r.docw}>${r.cw} ${r.over}`);
  if(r.over.length)note(`${tag} step ${st}: content past the right edge: ${r.over}`);
  if(lang!=='ko'&&r.ko.length)note(`${tag} step ${st}: Korean text in ${lang}: ${JSON.stringify(r.ko)}`);}
 // every modal: open, check lock, close with its close button / Escape
 const ids=await p.$$eval('.modal-backdrop',e=>e.map(x=>x.id));
 for(const id of ids){const r=await p.evaluate(id=>{const m=document.getElementById(id);m.classList.add('open');const ov=getComputedStyle(document.documentElement).overflow;m.classList.remove('open');const ov2=getComputedStyle(document.documentElement).overflow;return {ov,ov2};},id);
  if(r.ov!=='hidden'||r.ov2==='hidden')note(`${tag} modal ${id} lock ${JSON.stringify(r)}`);}
 // two popups stacked: closing the top one keeps the page locked
 const st2=await p.evaluate(()=>{const a=document.getElementById('detailModal'),b2=document.getElementById('shareModal');a.classList.add('open');b2.classList.add('open','on-top');b2.classList.remove('open','on-top');const r=getComputedStyle(document.documentElement).overflow;a.classList.remove('open');return r;});
 if(st2!=='hidden')note(`${tag} stacked popups: page unlocked while one is still open`);
 // natural view toggle + full screen
 await p.evaluate(()=>scrollTo(0,0));
 const nb=await p.$('#btnNatural');if(!nb)note(tag+' no natural button');else{await nb.scrollIntoViewIfNeeded();await nb.click();await p.waitForTimeout(400);}
 const fsb=await p.$('#btnTankFull, [data-act="full"], .btn-full');
 if(fsb){await fsb.click().catch(()=>{});await p.waitForTimeout(500);const fs=await p.evaluate(()=>({full:document.body.classList.contains('tank-full'),nv:!document.getElementById('btnNvFull').hidden}));if(fs.full&&!fs.nv)note(tag+' full screen without natural button');await p.keyboard.press('Escape');await p.waitForTimeout(300);}
 await c.close();}
// old save without the new keys
{const c=await b.newContext({viewport:{width:1300,height:900}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1');});
 await p.goto('file://'+out+'/site3/index.html?lang=ko');await p.waitForTimeout(700);
 const r=await p.evaluate(()=>{__apply('intermediate');__S.lightId='track_spot5';__S.lightSpots=2;__S.airStone='bar';__R();const sh=__shp();delete sh.lightSpots;delete sh.airStone;__shap(sh);return {s:__S.lightSpots,a:__S.airStone,g:__gl().spots};});
 if(r.s!==null&&r.g!==5)note('old share link (no lamp count) keeps the previous tank\'s lamp count: '+JSON.stringify(r));
 if(r.a!=='round')note('old share link (no stone) keeps the previous tank\'s bar stone: '+JSON.stringify(r));
 errs.forEach(e=>note('oldsave '+e));await c.close();}
console.log([...new Set(issues)].join('\n')||'no issues');await b.close();})();
