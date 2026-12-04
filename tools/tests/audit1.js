// broad combination sweep: every preset × view × lit/night, every light × lamp count, every filter, every air pump × stone, wiring modes
const { chromium } = require('playwright');const out=process.argv[2];
(async()=>{const b=await chromium.launch();const issues=[];let n=0;
for(const mode of ['classic','natural']){
 const c=await b.newContext({viewport:{width:1300,height:900}});await c.addInitScript(m=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_view',m)},mode);const p=await c.newPage();
 p.on('pageerror',e=>issues.push(mode+' pageerror '+e.message));p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')issues.push(mode+' console '+m.text().slice(0,200))});
 await p.goto('file://'+out+'/site3/index.html?lang=ko');await p.waitForTimeout(700);
 const r=await p.evaluate(()=>{const bad=[];let n=0;const cv=document.getElementById('aquariumCanvas');const g=cv.getContext('2d');
  const chk=(tag)=>{n++;try{__scene();}catch(e){bad.push(tag+' THROW '+e.message);return;}
   const d=g.getImageData(0,0,cv.width,cv.height).data;let s=0;for(let i=0;i<d.length;i+=997)s+=d[i]+d[i+1]+d[i+2];if(!(s>0))bad.push(tag+' blank');
   const st=JSON.stringify(__S.computed);if(/NaN|Infinity/.test(st))bad.push(tag+' computed has NaN: '+st.match(/"[a-zA-Z]+":(NaN|null|Infinity)/g));};
  const P=__PRE.map(x=>x.id);
  for(const pid of P){for(const lit of [true,false]){__apply(pid);__S.lightForceOn=lit;__S.nightMode=!lit;__R();chk(pid+(lit?':lit':':night'));}
   __apply(pid);__S.waterLevel=0.55;__R();chk(pid+':lowwater');}
  for(const l of __LS){for(const k of (l.spots?[1,2,3,4,5]:[null])){__apply('intermediate');__S.lightId=l.id;__S.lightSpots=k;__S.lightForceOn=true;__R();chk('light '+l.id+' x'+k);
    const L=__gl();if(l.spots&&(L.spots!==k||L.watts!==Math.round(l.watts/l.spots*k)))bad.push('light '+l.id+' spots mismatch');}}
  for(const f of FILTERS){__apply('intermediate');__S.selectedFilterIds=[f.id];__R();chk('filter '+f.id);__S.waterLevel=0.6;__R();chk('filter low '+f.id);}
  for(const a of AIR_PUMPS){for(const stn of ['round','bar']){__apply('intermediate');__S.airPumpId=a.id;__S.airStone=stn;__R();chk('air '+a.id+' '+stn);}}
  for(const w of WAVE_PUMPS){__apply('intermediate');__S.wavePumpId=w.id;__R();chk('wave '+w.id);}
  for(const wm of ['neat','messy','off']){__apply('advanced');__S.airPumpId='eheim_air200';__S.heaterId='heater_25';__S.co2Mode='pressurized';__S.wiringMode=wm;__S.wiringAuto=false;__R();chk('wiring '+wm);}
  __apply('intermediate');__S.lightId='off';__R();chk('light off');
  __apply('intermediate');__S.substrateId='bare';__R();chk('bare floor');
  return {n,bad};});
 n+=r.n;r.bad.forEach(x=>issues.push(mode+' '+x));await c.close();}
console.log('scenes',n);console.log([...new Set(issues)].slice(0,60).join('\n')||'no issues');await b.close();})();
