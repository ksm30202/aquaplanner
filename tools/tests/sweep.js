const { chromium } = require('playwright');const out=process.argv[2];
(async()=>{const b=await chromium.launch();const issues=[];let clicks=0;
for(const [w,lang,theme] of [[390,'ko','dark'],[360,'en','light'],[1300,'ja','dark']]){
const c=await b.newContext({viewport:{width:w,height:844},userAgent:'Mozilla/5.0 Chrome/131 Mobile',permissions:['clipboard-read','clipboard-write']});
await c.addInitScript((t)=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_theme',t);navigator.share=undefined;window.confirm=()=>true;window.alert=()=>{};},theme);
const p=await c.newPage();let errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='warning'&&/frame skipped/.test(m.text()))errs.push(m.text())});p.on('dialog',d=>d.accept());
await p.goto('file://'+out+'/site3/index.html?lang='+lang);await p.waitForTimeout(800);
await p.locator('[data-start="fish"]').click();await p.locator('#presetModal button:visible').filter({hasText:/적용|Apply|適用/}).nth(2).click();await p.waitForTimeout(500);
const SKIP=/btnResetTank|btnLoadSetup|btnPhoto|inpPhoto|data-start|btnSaveSetup|lang|theme/i;
const sweep=async(ctxName,root,setup)=>{
 const n=await p.evaluate((r)=>[...document.querySelectorAll(r+' button')].filter(b=>b.offsetParent&&!b.disabled).length,root);
 for(let i=0;i<Math.min(n,70);i++){
  if(setup) await setup();
  const info=await p.evaluate(([r,i])=>{const bs=[...document.querySelectorAll(r+' button')].filter(b=>b.offsetParent&&!b.disabled);const b=bs[i];if(!b)return null;const id=b.id||'',at=[...b.attributes].map(a=>a.name).join(' ');return {id,at,txt:b.textContent.trim().slice(0,20)}},[root,i]);
  if(!info) break; if(SKIP.test(info.id+' '+info.at)) continue;
  errs=[];
  await p.evaluate(([r,i])=>{const bs=[...document.querySelectorAll(r+' button')].filter(b=>b.offsetParent&&!b.disabled);bs[i]?.click();},[root,i]);clicks++;
  await p.waitForTimeout(60);
  const st=await p.evaluate(()=>({sw:document.documentElement.scrollWidth,vw:innerWidth}));
  if(errs.length||st.sw>st.vw+1) issues.push({w,lang,ctx:ctxName,btn:info,errs:errs.slice(0,2),overflow:st.sw>st.vw+1?st:undefined});
  // close any modal / sheet that opened so the next click lands
  await p.evaluate(()=>{document.querySelectorAll('.modal:not([hidden]), [id$="Modal"]:not([hidden])').forEach(m=>{m.hidden=true;m.classList?.remove('open','show')});const rs=document.getElementById('reportSheet');if(rs)rs.hidden=true;document.body.classList.remove('tank-full');const fx=document.getElementById('btnFullExit');if(fx)fx.hidden=true;});
 }};
const home=async()=>{await p.evaluate(()=>{if(!document.getElementById('shopView').hidden)document.getElementById('btnShopBack')?.click();});};
await sweep('home-tank','#pinnedTankBand',home);
await sweep('home','#homeView',home);
await p.evaluate(()=>document.getElementById('lightStatusBadge').click());await sweep('light panel','#lightBar',async()=>{await home();await p.evaluate(()=>{const lb=document.getElementById('lightBar');if(lb.hidden)document.getElementById('lightStatusBadge').click()})});
await sweep('time panel','#timeBar',async()=>{await home();await p.evaluate(()=>{const lb=document.getElementById('timeBar');if(lb.hidden)document.getElementById('btnTimeOpen').click();__S.autoSim=false;})});
await sweep('report','#reportSheet',async()=>{await home();await p.evaluate(()=>{document.getElementById('reportSheet').hidden=false})});
for(const tab of ['tank','substrate','gear','layout']){
 const go=async()=>{await p.evaluate((tab)=>{if(document.getElementById('shopView').hidden)document.getElementById('btnOpenLayoutShop').click();document.querySelector(`#shopTabs [data-shop-tab="${tab}"]`)?.click();},tab);};
 await go();
 if(tab==='gear'){for(const st of ['filter','flow','air','heat','light','co2']){const g2=async()=>{await go();await p.evaluate((st)=>document.querySelector(`.gear-step[data-gear-step="${st}"]`)?.click(),st)};await g2();await sweep('gear:'+st,'#tabContent',g2);}}
 else await sweep('shop:'+tab,'#tabContent',go);
}
await p.evaluate(()=>{if(!document.getElementById('shopView').hidden)document.getElementById('btnShopBack')?.click();document.getElementById('btnOpenFishShop').click()});await sweep('fish shop','#tabContent',async()=>{await p.evaluate(()=>{if(document.getElementById('shopView').hidden)document.getElementById('btnOpenFishShop').click()})});
await c.close();}
console.log('clicks',clicks);console.log(JSON.stringify(issues,null,1));await b.close();})();
