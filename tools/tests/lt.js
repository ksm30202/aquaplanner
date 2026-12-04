const { chromium } = require('playwright');const out=process.argv[2];const root=process.argv[3]||'site3';const tag=process.argv[4]||'new';
const SC={
 track5:s=>{s.lightId='track_spot5';s.waterLevel=0.72;s.hardscapeItems.push({id:'tt_topper',nx:0.85,ny:0.1,size:'m'});s.baskLampId=BASK();},
 track3:s=>{s.lightId='track_spot3';s.waterLevel=1;},
 pend2:s=>{s.lightId='ceiling_pendant2';s.waterLevel=1;},
 pendant:s=>{s.lightId='ada_solar_rgb';s.waterLevel=1;},
 bar:s=>{s.lightId='basic_led';s.waterLevel=1;},
};
(async()=>{const b=await chromium.launch();const errs=[];
const c=await b.newContext({viewport:{width:1300,height:900},deviceScaleFactor:1});await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_theme','dark');localStorage.setItem('aq_view','natural')});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+out+'/'+root+'/index.html?lang=ko');await p.waitForTimeout(800);
for(const [k,fn] of Object.entries(SC)){
 await p.evaluate(src=>{__apply('intermediate');window.BASK=()=>'none';const s=__S;eval('('+src+')')(s);s.lightForceOn=true;s.nightMode=false;s.lightBrightness=100;__R();document.getElementById('aquariumCanvas').scrollIntoView({block:'center'});},fn.toString());
 await p.waitForTimeout(700);
 await (await p.$('#aquariumCanvas')).screenshot({path:out+`/lt_${k}_${tag}.png`});
}
console.log(tag,JSON.stringify(errs));await b.close();})();
