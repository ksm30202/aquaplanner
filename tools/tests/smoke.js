const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:430,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('file://'+process.argv[2]+'/site/index.html?lang=ko');await p.waitForTimeout(1500);
console.log(await p.evaluate(()=>[__d.SPECIES.length,__d.PLANTS.length, document.getElementById('txtBrandSub').textContent]));
// add all new plants & fish to the tank and run a few frames
await p.evaluate(()=>{document.getElementById('startOverlay')?.remove();
 const np=['pl_egeria','pl_water_sprite','pl_hydrocotyle_trip','pl_pennywort','pl_heteranthera','pl_ammannia','pl_ludwigia_palustris','pl_hygro_pinnatifida','pl_anubias_petite','pl_pellia','pl_fissidens','pl_flame_moss'];
 __st.plantItems=np.map((id,i)=>({uid:'p'+i,id,nx:0.06+i*0.08,ny:0.9,size:'M'}));
 __st.tankPresetId=__st.tankPresetId;});
await p.waitForTimeout(800);
await (await p.$('canvas')).screenshot({path:process.argv[2]+'/plants_tank.png'});
console.log('errors',errs.slice(0,5));await b.close();})();
