const { chromium } = require('playwright');const root=process.argv[2];const tag=process.argv[3]||'a';
(async()=>{const b=await chromium.launch();
 for(const [name,vp] of [['land',{width:844,height:390}],['port',{width:390,height:844}]]){
 const c=await b.newContext({viewport:vp,deviceScaleFactor:1,hasTouch:true,isMobile:true});const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto('file://'+root+'/site3/index.html?lang=ko');await p.waitForTimeout(2000);
 const diy=await p.$('[data-start="diy"]'); if(diy){await diy.click({force:true});await p.waitForTimeout(1000);}
 await p.evaluate(()=>document.getElementById('btnFullTank').click());await p.waitForTimeout(1200);
 await p.screenshot({path:`${root}/land/${tag}_${name}_full.png`});
 console.log(name,await p.evaluate(()=>{const r=(s)=>{const e=document.querySelector(s);if(!e)return null;const b=e.getBoundingClientRect();return [Math.round(b.x),Math.round(b.y),Math.round(b.width),Math.round(b.height)]};return JSON.stringify({body:document.body.className,cv:r('#aquariumCanvas'),shell:r('.canvas-shell'),pad:__S._fsPad,orient:__S._fullOrient})}));
 // rotate the device while in full screen
 await p.setViewportSize({width:vp.height,height:vp.width});await p.waitForTimeout(1200);
 await p.screenshot({path:`${root}/land/${tag}_${name}_full_rot.png`});
 console.log(name,'rot',await p.evaluate(()=>JSON.stringify({body:document.body.className,pad:__S._fsPad})));
 await c.close();}
 await b.close();})();
