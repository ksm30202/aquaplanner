const { chromium } = require('playwright');const out=process.cwd();
const SC={
 calm:s=>{s.selectedFilterIds=['sponge_twin'];s.airPumpId='none';s.wavePumpId='none';},
 canister:s=>{s.selectedFilterIds=[__FIL('canister')];s.airPumpId='none';s.wavePumpId='none';},
 hob:s=>{s.selectedFilterIds=[__FIL('hob')];s.airPumpId='none';s.wavePumpId='none';},
 air:s=>{s.selectedFilterIds=[__FIL('canister')];s.airPumpId=__AIR();s.wavePumpId='none';},
 storm:s=>{s.selectedFilterIds=[__FIL('canister'),__FIL('hob')];s.airPumpId=__AIR();s.wavePumpId=__WAV();if(s.wavePump)s.wavePump.power=100;},
 low:s=>{s.selectedFilterIds=[__FIL('canister')];s.airPumpId='none';s.wavePumpId='none';s.waterLevel=0.75;},
};
(async()=>{const b=await chromium.launch();const errs=[];const res={};
for(const mode of ['natural','classic']){
const c=await b.newContext({viewport:{width:1300,height:900},deviceScaleFactor:2});await c.addInitScript(m=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_theme','dark');localStorage.setItem('aq_view',m)},mode);const p=await c.newPage();p.on('pageerror',e=>errs.push(mode+':'+e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('file://'+out+'/site3/index.html?lang=ko');await p.waitForTimeout(800);
await p.evaluate(()=>{window.__FIL=t=>FILTERS.find(f=>f.type===t).id;window.__AIR=()=>AIR_PUMPS.filter(a=>a.id!=='none'&&!a.kind).slice(-1)[0].id;window.__WAV=()=>WAVE_PUMPS.slice(-1)[0].id;});
for(const [k,fn] of Object.entries(SC)){
 const r=await p.evaluate(([pre,src])=>{__apply('intermediate');const s=__S;eval('('+src+')')(s);s.lightForceOn=true;s.nightMode=false;__R();document.getElementById('aquariumCanvas').scrollIntoView({block:'center'});
  window.__dbgSurf=[];for(let i=0;i<20;i++)__scene();const d=window.__dbgSurf;window.__dbgSurf=null;
  if(!d.length)return {n:0,to:s.computed.turnover};let rough=0;d.forEach(e=>{let m=0;for(let i=1;i<e.ys.length;i++)m+=Math.abs(e.ys[i]-e.ys[i-1]);rough+=m/e.ys.length;});
  return {n:d.length,A:+d[0].A.toFixed(3),rough:+(rough/d.length).toFixed(3),range:+(Math.max(...d[0].ys)-Math.min(...d[0].ys)).toFixed(2),to:s.computed.turnover,f:s.selectedFilterIds,air:s.airPumpId,wave:s.wavePumpId};},['intermediate',fn.toString()]);
 res[mode+':'+k]=r;
 await p.waitForTimeout(900);
 const cv=await p.$('#aquariumCanvas');const bb=await cv.boundingBox();
 if(mode==='natural')await p.screenshot({path:out+`/sf_${k}.png`,clip:{x:bb.x,y:bb.y,width:bb.width,height:Math.min(bb.height,170)}});
}
await c.close();}
console.log(JSON.stringify(res,null,0).replace(/},/g,'},\n'));console.log('ERR',JSON.stringify(errs));await b.close();})();
