const { chromium } = require('playwright');const root=process.argv[2];const shot=process.argv[3];
(async()=>{const b=await chromium.launch();
 for(const vp of [{width:390,height:800},{width:1100,height:800}]){
 const c=await b.newContext({viewport:vp,deviceScaleFactor:2,hasTouch:vp.width<500,isMobile:vp.width<500});await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1')});const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto('file://'+root+'/site3/index.html?lang=ko');await p.waitForTimeout(700);
 for(const pre of ['starter_live','intermediate','advanced_wildbetta','beginner_betta','intermediate_angel','advanced_apisto']){
  await p.evaluate(pre=>{__apply(pre);__S.stockCounts={};__S.fish=[];__S.zoom=1;__R();},pre);await p.waitForTimeout(500);
  const snap=async()=>p.evaluate(()=>{const cv=document.getElementById('aquariumCanvas');const tk=__tkb({width:cv.offsetWidth,height:cv.offsetHeight});const o={};__S.plantItems.forEach(it=>{const bd=__S._itemBounds.find(x=>x.uid===it.uid);if(bd)o[it.id+'#'+it.uid]=[+((bd.baseX-tk.x)/tk.w).toFixed(3),+((bd.baseY-tk.y)/tk.h).toFixed(3)];});return o;});
  const z1=await snap();
  const cmp=async(label)=>{const zz=await snap();const bad=[];for(const k in z1){const a=z1[k],b2=zz[k];if(!b2||Math.abs(a[0]-b2[0])>0.02||Math.abs(a[1]-b2[1])>0.03)bad.push(k+' '+a+' → '+b2);}console.log(vp.width,pre,label,bad.length?'MOVED '+bad.join(' | '):'ok');};
  for(const z of [1.4,1.8]){await p.evaluate(z=>{__S.zoom=z;__R();},z);await p.waitForTimeout(400);await cmp('zoom'+z);}
  await p.evaluate(()=>{__S.zoom=1;__R();document.getElementById('btnFullTank').click();});await p.waitForTimeout(700);await cmp('full');
  if(shot)await p.screenshot({path:shot+'_'+vp.width+'_'+pre+'.png'});
  await p.evaluate(()=>{document.getElementById('btnFullTank').click();});await p.waitForTimeout(400);
 }
 await c.close();}
 await b.close();})();
