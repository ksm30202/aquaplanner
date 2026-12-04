const { chromium } = require('playwright');const out=process.argv[2];const site=process.argv[3]||'site3';const tag=process.argv[4]||'new';
(async()=>{const b=await chromium.launch();const errs=[];
const c=await b.newContext({viewport:{width:1300,height:900},deviceScaleFactor:2});await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_theme','dark');localStorage.setItem('aq_view','natural')});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('file://'+out+'/'+site+'/index.html?lang=ko');await p.waitForTimeout(800);
for(const [name,pre,src] of [['adv','advanced',"s.airPumpId='eheim_air200';s.selectedFilterIds=['eheim_2213']"],['int','intermediate',"s.airPumpId='gex_eair1500sb';s.airStone='bar';s.selectedFilterIds=['sponge_twin',FILTERS.find(f=>f.type==='internal').id]"]]){
 await p.evaluate(([pre,src])=>{__apply(pre);const s=__S;eval(src);s.lightForceOn=true;s.nightMode=false;__R();document.getElementById('aquariumCanvas').scrollIntoView({block:'center'});},[pre,src]);await p.waitForTimeout(900);
 await (await p.$('#aquariumCanvas')).screenshot({path:out+`/n3_${name}_${tag}.png`});}
console.log(tag,JSON.stringify(errs));await b.close();})();
