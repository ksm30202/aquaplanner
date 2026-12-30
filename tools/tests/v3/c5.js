// share card with the one-line verdict: node c2.js <lang> <outdir>  (SJ_ROOT = trial copy)
const {chromium}=require('playwright');const fs=require('fs');const attach=require('./serve.js');(async()=>{const lang=process.argv[2],out=process.argv[3];fs.mkdirSync(out,{recursive:true});const b=await chromium.launch();const c=await b.newContext({serviceWorkers:'block',viewport:{width:390,height:844},deviceScaleFactor:2});await attach(c);
const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('http://sj.test/'+(lang==='ko'?'':lang+'/'));await p.waitForTimeout(2000);
const cases={big:['advanced_monster',{}],one:['t_advanced',{}],two:['beginner',{tr_electric_yellow:4,tr_neon:0}]};
for(const [k,[pre,m]] of Object.entries(cases)){await p.evaluate(([pre,m])=>{const J=__SJ,s=J.state;J.applySetupPreset(pre,true);if(m==='nf')s.selectedFilterIds=[];else if(m==='none')s.stockCounts={};else for(const [i,n] of Object.entries(m))if(J.SPECIES.some(x=>x.id===i))s.stockCounts[i]=n;J.recalcAndRenderAll(true)},[pre,m]);await p.waitForTimeout(k==='stream'?4000:1500);
await p.evaluate(()=>{const e=document.createElement('button');e.dataset.shareOpen='1';document.body.append(e);e.click();e.remove()});await p.waitForTimeout(700);
const d=await p.evaluate(()=>document.getElementById('shareImg')?.src);if(d)fs.writeFileSync(`${out}/${k}.jpg`,Buffer.from(d.split(',')[1],'base64'));else console.log('no img',k);if(k==='stream')await p.screenshot({path:out+'/modal.png'});await p.evaluate(()=>document.getElementById('shareModal').classList.remove('open'))}
await b.close()})()
