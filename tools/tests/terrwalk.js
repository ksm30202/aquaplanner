const { chromium } = require('playwright');const D=process.argv[2];
(async()=>{const b=await chromium.launch();const errs=[];
for(const [pre,shape] of [['beginner','valley'],['beginner','left'],['intermediate','island'],['advanced','terrace_l']]){
 const c=await b.newContext({viewport:{width:1100,height:760}});await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_view','natural')});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+D+'/site3/index.html?lang=ko');await p.waitForTimeout(500);
 await p.evaluate(([pre,shape])=>{__apply(pre);__S.lightForceOn=true;__S.substrateShape=shape;__S.substrateShapeCm=8;__R();},[pre,shape]);
 const st={n:0,below:0,float:0,maxBelow:0,sw:0,swBelow:0};
 for(let k=0;k<20;k++){await p.waitForTimeout(500);
  const r=await p.evaluate(()=>{const fl=__S._floorNy;return __S.entities.map(e=>({b:!!__H[e.sp.shape],surf:e.surface,ny:e.ny,g:fl+0.008-__tny(e.nx)-0.008,nx:e.nx}))});
  for(const e of r){ if(e.b&&e.surf==='floor'){st.n++;const d=e.ny-e.g;if(d>0.004){st.below++;st.maxBelow=Math.max(st.maxBelow,d)} if(d<-0.03)st.float++;} else if(!e.b){st.sw++;if(e.ny>e.g)st.swBelow++;} }
 }
 console.log(pre,shape,JSON.stringify(st));await c.close();}
console.log(JSON.stringify(errs));await b.close();})();
