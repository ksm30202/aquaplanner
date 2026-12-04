const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.argv[2]+'/site/index.html?lang=ko');await p.waitForTimeout(1200);
// populate: recommended setup
await p.locator('[data-start="fish"]').click();await p.waitForTimeout(500);
const ap=p.locator('#presetModal button:visible, .preset-modal button:visible').filter({hasText:/적용|Apply/});
console.log('apply buttons', await ap.count()); if(await ap.count()){await ap.first().click();await p.waitForTimeout(800);}
const snap=()=>p.evaluate(()=>{const st=JSON.stringify(Object.fromEntries(Object.entries(__st).filter(([k])=>!['computed','entities','pellets','_itemBounds','_hardNorm','_floorNy','logs','bubbles','particles'].includes(k))));
  const dom=document.body.innerText.length+':'+document.querySelectorAll('*').length+':'+[...document.querySelectorAll('.toast.show,[class*=modal].open,.open')].length; return st.length+'|'+st.slice(0,0)+dom+'|'+(document.querySelector('.toast')?.textContent||'')+'|'+JSON.stringify([__st.nightMode,__st.zoom,__st.showGrid,__st.algaeLevel,__st.simDay,__st.simHour,__st.pellets?.length,__st.view,__st.mainTab,__st.autoSim])});
const sels=['#homeView button:visible','.stage-toolbar button:visible','.stage-infobar button:visible','.canvas-actions button:visible, .stage-head button:visible'];
const seen=new Set();
for(const sel of sels){ const n=await p.locator(sel).count();
  for(let i=0;i<n;i++){ const el=p.locator(sel).nth(i); const label=(await el.innerText().catch(()=>'')).trim().replace(/\s+/g,' ').slice(0,30)||await el.getAttribute('id');
    if(seen.has(label))continue; seen.add(label);
    if(/초기화|Reset/.test(label))continue;
    const a=await snap(); await el.click({timeout:3000}).catch(e=>console.log('click fail',label)); await p.waitForTimeout(500); const c=await snap();
    console.log(a===c?'NO CHANGE:':'ok:',label);
    // close any modal
    await p.keyboard.press('Escape'); await p.evaluate(()=>{document.querySelectorAll('.open').forEach(m=>m.classList.remove('open'))});
    if(await p.evaluate(()=>__st.view)!=='home'){ await p.locator('#btnShopBack').click().catch(()=>{}); await p.waitForTimeout(200);} }
}
console.log('errors',errs);await b.close();})();
