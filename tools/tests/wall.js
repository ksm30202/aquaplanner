const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:430,height:900},deviceScaleFactor:2});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://__TESTDIR__/site/index.html?lang=ko');await p.waitForTimeout(1500);
console.log(await p.evaluate(()=>typeof __st));
const shots=[['dw_mangrove',0.0,45,'w1'],['dw_branch',0.32,-30,'w2'],['dw_root',0.99,30,'w3'],['dw_mangrove',0.86,15,'w4']];
for (const [id,nx,rot,name] of shots){
 await p.evaluate(([id,nx,rot])=>{const c=document.getElementById('startOverlay'); if(c) c.remove();
  __st.hardscapeItems=[{uid:'t1',id,nx,ny:0.86,size:'M',rot}]; __st.selectedUid='t1';},[id,nx,rot]);
 await p.waitForTimeout(600);
 const cv=await p.$('canvas'); await cv.screenshot({path:process.argv[2]+'/'+name+'.png'});
 console.log(name, await p.evaluate(()=>{const b=__st._itemBounds.find(x=>x.uid==='t1');return JSON.stringify({gapL:b.wall&&b.wall.gapL.toFixed(1),gapR:b.wall&&b.wall.gapR.toFixed(1)})}));
}
console.log('errors',errs);await b.close();})();
