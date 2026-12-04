const { chromium } = require('playwright');const out=process.argv[2];
(async()=>{const b=await chromium.launch();const errs=[];const c=await b.newContext({viewport:{width:390,height:844}});await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1')});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+out+'/site3/index.html?lang=ko');await p.waitForTimeout(800);
const ids=await p.evaluate(()=>__PRE.filter(x=>(x.group||'fish')==='fish').map(x=>x.id));
for(const id of ids){const r=await p.evaluate((id)=>{__apply(id);__R();const c=__S.computed;const sp=Object.keys(__S.stockCounts).map(s=>{const o=SPECIES.find(x=>x.id===s);const k=__compat(o);return `${s}:${k.level}${k.level!=='ok'?'('+k.reasons.filter(r=>r.level!=='info').map(r=>r.text).join('/')+')':''}`});return {id,temp:c.temp,ph:c.ph,stock:c.stockingPct,adult:c.stockingPctAdult,turn:c.turnover,o2:c.dissolvedO2,bad:c.diagnostics.filter(d=>d.level==='bad').map(d=>d.text.slice(0,70)),warn:c.diagnostics.filter(d=>d.level==='warn').map(d=>d.text.slice(0,70)),sp}},id);
 console.log(JSON.stringify(r));}
console.log('errs',errs);await b.close();})();
