const { chromium } = require('playwright');const out=process.argv[2];
const ok=(c,n,x='')=>console.log((c?'PASS':'FAIL')+' S '+n+' '+x);
(async()=>{const b=await chromium.launch();const errs=[];
const run=async(mode)=>{const c=await b.newContext({viewport:{width:1300,height:900}});await c.addInitScript(m=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_view',m)},mode);const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+out+'/site3/index.html?lang=ko');await p.waitForTimeout(700);
const r=await p.evaluate(()=>{const FIL=t=>FILTERS.find(f=>f.type===t).id;const AIR=AIR_PUMPS.filter(a=>a.id!=='none'&&!a.kind).slice(-1)[0].id;
 const sc={calm:s=>{s.selectedFilterIds=['sponge_twin'];s.airPumpId='none';s.wavePumpId='none'},can:s=>{s.selectedFilterIds=[FIL('canister')];s.airPumpId='none';s.wavePumpId='none'},
  hob:s=>{s.selectedFilterIds=[FIL('hob')];s.airPumpId='none';s.wavePumpId='none'},air:s=>{s.selectedFilterIds=[FIL('canister')];s.airPumpId=AIR;s.wavePumpId='none'},
  wave:s=>{s.selectedFilterIds=[FIL('canister')];s.airPumpId='none';s.wavePumpId=WAVE_PUMPS.slice(-1)[0].id},
  storm:s=>{s.selectedFilterIds=[FIL('canister'),FIL('hob')];s.airPumpId=AIR;s.wavePumpId=WAVE_PUMPS.slice(-1)[0].id},
  sump:s=>{s.selectedFilterIds=[FIL('sump')];s.airPumpId='none';s.wavePumpId='none'},ovh:s=>{s.selectedFilterIds=[FIL('overhead')];s.airPumpId='none';s.wavePumpId='none'},
  int:s=>{s.selectedFilterIds=[FIL('internal')];s.airPumpId='none';s.wavePumpId='none'},low:s=>{s.selectedFilterIds=[FIL('canister')];s.waterLevel=0.6}};
 const o={};for(const [k,f] of Object.entries(sc)){__apply('intermediate');f(__S);__S.lightForceOn=true;__R();
  const fp=JSON.stringify(__S.filterPositions),cp=JSON.stringify({t:__S.computed.turnover,o:__S.computed.dissolvedO2});
  window.__dbgSurf=[];for(let i=0;i<15;i++)__scene();const d=window.__dbgSurf;window.__dbgSurf=null;
  let rough=0,fin=true;d.forEach(e=>{let m=0;for(let i=1;i<e.ys.length;i++){m+=Math.abs(e.ys[i]-e.ys[i-1]);if(!isFinite(e.ys[i]))fin=false}rough+=m/e.ys.length});
  o[k]={n:d.length,A:d.length?d[0].A:null,rough:d.length?rough/d.length:0,fin,same:fp===JSON.stringify(__S.filterPositions)&&cp===JSON.stringify({t:__S.computed.turnover,o:__S.computed.dissolvedO2})};}
 return o;});await c.close();return r;};
const N=await run('natural'),C=await run('classic');
ok(Object.values(C).every(v=>v.n===0),'classic view never runs the natural surface');
ok(Object.values(N).every(v=>v.n===15&&v.fin),'natural surface drawn every frame, finite',JSON.stringify(Object.fromEntries(Object.entries(N).map(([k,v])=>[k,+v.rough.toFixed(3)]))));
ok(N.calm.rough<N.can.rough&&N.can.rough<N.hob.rough&&N.hob.rough<N.storm.rough,'rougher surface with more flow (calm<canister<hob<storm)');
ok(N.air.rough>N.can.rough*1.3,'air stones break the surface');
ok(N.wave.rough>N.can.rough&&N.wave.A>N.can.A,'circulation pump raises agitation');
ok(N.storm.A<=1.5&&N.calm.A>=0.05,'agitation stays within 0.05…1.5',`${N.calm.A} ${N.storm.A}`);
console.log(JSON.stringify(Object.fromEntries(Object.entries(N).map(([k,v])=>[k,v.same]))),JSON.stringify(Object.fromEntries(Object.entries(C).map(([k,v])=>[k,v.same]))));ok(Object.keys(N).every(k=>N[k].same===C[k].same),'drawing the surface changes no setup or simulation value (same as classic)');
ok(['sump','ovh','int','low'].every(k=>N[k].rough>N.calm.rough*0.9),'every filter type stirs the surface');
ok(!errs.length,'no page errors',JSON.stringify(errs));await b.close();})();
