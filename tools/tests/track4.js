const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();
const c=await b.newContext({viewport:{width:390,height:844},userAgent:'Mozilla/5.0 Chrome/131 Mobile'});
await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1')});
const p=await c.newPage();
await p.goto('file://__TESTDIR__/site3/index.html?lang=ko');await p.waitForTimeout(800);
await p.locator(`[data-start="fish"]`).click();await p.waitForTimeout(300);
await p.locator('#presetModal button:visible').filter({hasText:/적용/}).nth(0).click();await p.waitForTimeout(500);
const stat={};
for(let i=0;i<240;i++){await p.waitForTimeout(250);
 const r=await p.evaluate(()=>{const fl=__S._floorNy;return __S.entities.filter(e=>['snail','cory'].includes(e.sp.shape)).map(e=>({sh:e.sp.shape,m:e.mode,s:e.surface,gap:+(fl-e.ny).toFixed(3),nx:+e.nx.toFixed(2)}))});
 r.forEach(e=>{const k=e.sh+'|'+e.m+'|'+e.s;const st=stat[k]||(stat[k]={n:0,maxgap:-1,ex:null});st.n++;if(e.gap>st.maxgap){st.maxgap=e.gap;st.ex=e;}});}
console.log(JSON.stringify(stat,null,0).replace(/},"/g,'}\n"'));
const hard=await p.evaluate(()=>JSON.stringify((__S._hardNorm||[]).map(h=>({cx:+h.cx.toFixed(2),half:+h.half.toFixed(2),top:+h.top.toFixed(3)}))));console.log('hard',hard,'floor',await p.evaluate(()=>__S._floorNy));
await b.close();})();
