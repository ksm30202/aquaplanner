// long lives: breeding, illness, deaths, hand edits, undo, passing time. The books on every animal must stay in order. node r630a.js <seed> [ms]
const {chromium}=require('playwright');const attach=require('./serve.js');(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1000,height:800},locale:'ko-KR'});await attach(c);const p=await c.newPage();let err=0;p.on('pageerror',e=>{if(err++<5)console.log('ERR',e.message)});await p.goto('http://sj.test/');await p.waitForTimeout(2500);
const o=await p.evaluate(async([seed0,ms])=>{const J=window.__SJ,s=J.state;let seed=seed0;const R=k=>{seed=(seed*16807)%2147483647;return seed%k},pick=a=>a[R(a.length)];const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};Math.random=rnd;const cnt={},ex={},st={born:0,dead:0,undo:0,days:0,tanks:0};const hit=(k,m)=>{cnt[k]=(cnt[k]||0)+1;(ex[k]=ex[k]||[]).length<3&&ex[k].push(m)};const T0=performance.now();const PR=J.SETUP_PRESETS.map(x=>x.id);
const total=()=>Object.values(s.stockCounts).reduce((a,b)=>a+b,0);
const check=(how)=>{const keys=new Set();for(const [id,n] of Object.entries(s.stockCounts)){if(!Number.isInteger(n)||n<0)hit('count',how+' '+id+' '+n);for(let i=0;i<n;i++)keys.add(id+'_'+i)}
for(const m of ['fishAge','fishSex','fishBorn','fishSick','fishPreg'])for(const k of Object.keys(s[m]||{}))if(!keys.has(k))hit(m+' orphan',how+' '+k+' of '+s.stockCounts[k.slice(0,k.lastIndexOf('_'))]);
for(const k of keys){if(!Number.isFinite(s.fishAge[k]))hit('no age',how+' '+k+' '+s.fishAge[k])}for(const k of Object.keys(s.fishPreg||{}))if(s.fishSex[k]!=='f')hit('male pregnant',how+' '+k+' '+s.fishSex[k]);
const ek=s.entities.map(e=>e.key);if(ek.length!==new Set(ek).size)hit('entity twice',how);if(ek.length>keys.size)hit('entity ghost',how+' '+ek.length+'>'+keys.size);for(const e of s.entities)if(!keys.has(e.key)){hit('entity unknown',how+' '+e.key);break}if(ek.length<Math.min(keys.size,60)&&how!=='x')hit('entity missing',how+' '+ek.length+'<'+keys.size);
for(const k of ['ammonia','nitrite','nitrate','algaeLevel','detritus','filterClog','cycleMaturity','simDay'])if(!Number.isFinite(s[k])||s[k]<0)hit('number',how+' '+k+' '+s[k])};
while(performance.now()-T0<ms){st.tanks++;const pid=pick(PR);J.applySetupPreset(pid,true);J.ownTank?.();Object.assign(s,{realTime:false,breeding:true,realMode:!!R(2),autoCare:!!R(3),cycleMaturity:pick([0,100,100])});J.recalcAndRenderAll(true);J.historyCheckpoint();check(pid+' start');let trail=pid;
for(let i=0;i<14&&performance.now()-T0<ms;i++){const a=R(9),n0=total();const ids=Object.keys(s.stockCounts).filter(k=>s.stockCounts[k]>0);let w='';if(a<4){const d=pick([1,7,7,30]);J.advanceSimulationHours(24*d,true);st.days+=d;const n1=total();n1>n0?st.born+=n1-n0:st.dead+=n0-n1;w='+'+d+'d'}
else if(a===4&&ids.length){const id=pick(ids);J.removeIndividual?.(id+'_'+R(s.stockCounts[id]));J.recalcAndRenderAll(true);J.historyCheckpoint();w='del1 '+id}
else if(a===5&&ids.length){const id=pick(ids);J.addIndividual?.(id,pick(['m','f']));J.recalcAndRenderAll(true);J.historyCheckpoint();w='add1 '+id}
else if(a===6){J.historyStep?J.historyStep(-1):document.getElementById('btnUndo').click();st.undo++;w='undo'}
else if(a===7){document.getElementById('btnRedo').click();w='redo'}
else if(ids.length){document.getElementById('btnTreat').click();w='treat'}
trail+=' '+w;check(trail.slice(-110))}
if(!(st.tanks%5))await new Promise(r=>setTimeout(r,30))}
return{cnt,ex,st}},[+process.argv[2],+(process.argv[3]||40000)]);console.log(JSON.stringify(o.st),JSON.stringify(o.cnt),'errors',err);for(const k in o.ex)console.log(k,'\n   '+o.ex[k].join('\n   '));await b.close()})();
