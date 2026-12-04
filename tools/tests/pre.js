const { chromium } = require('playwright');const D=process.argv[2];
(async()=>{const b=await chromium.launch();const p=await (await b.newContext()).newPage();await p.addInitScript(()=>sessionStorage.setItem('aq_intro_seen','1'));
await p.goto('file://'+D+'/site3/index.html');await p.waitForTimeout(500);
const r=await p.evaluate(()=>{const out={};for(const id of ['starter','beginner','intermediate_guppy','intermediate']){__apply(id);const s=__S;
 out[id]={tank:s.tankPresetId,dims:__dims(),substrate:s.substrateId||s.substrate,fish:Object.entries(s.stockCounts).filter(([k,v])=>v>0).map(([k,v])=>k+'×'+v+' '+(SPECIES.find(x=>x.id===k)?.name.ko||'')),
 plants:s.plantItems.map(x=>x.id),hard:s.hardscapeItems.map(x=>x.id),light:s.lightId,filters:s.selectedFilterIds}}return out;});
console.log(JSON.stringify(r,null,1));await b.close();})();
