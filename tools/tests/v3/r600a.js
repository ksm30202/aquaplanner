// beginner tag, algae advice while cycling, ich line. node r600a.js <lang>
const [,,l='ko']=process.argv;const {chromium}=require('playwright');const attach=require('./serve.js');(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});await attach(c);const p=await c.newPage();let bad=0;p.on('pageerror',e=>{bad++;console.log('ERR',e.message)});await p.goto('http://sj.test/'+(l==='ko'?'':l+'/'));await p.waitForTimeout(1300);
const ck=(n,o,x)=>{if(!o)bad++;console.log(o?'ok':'BAD',n,o?'':x)};
const d=async f=>p.evaluate(f=>{const s=__SJ.state;__SJ.applySetupPreset('starter',true);Object.assign(s,f);__SJ.recalcAndRenderAll(true);return s.computed.diagnostics.map(d=>d.text)},f);
const re=/오토싱|Otocinclus|オトシン|야마토|Amano|ヤマト/;
let t=await d({algaeLevel:60,cycleMaturity:20});ck('cycling: no crew',!t.some(x=>re.test(x)),t.join('|').slice(0,300));
t=await d({algaeLevel:60,cycleMaturity:100});console.log(t.find(x=>/60%/.test(x))?.slice(0,110));
const id=await p.evaluate(()=>__SJ.SPECIES.find(s=>s.temp[1]===26&&s.cat==='tropical').id);
t=await d({cycleMaturity:100,stockCounts:{[id]:4},fishSick:{[id+'_0']:{t:'ich',sev:.4,n:1}}});const m=t.find(x=>/🤒/.test(x))||'';ck('ich 26C',/견디지|cannot take|耐えられない/.test(m),m);console.log(m.slice(0,150));
console.log(l,'bad',bad);await b.close()})();
