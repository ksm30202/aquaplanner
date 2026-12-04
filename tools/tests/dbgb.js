const { chromium } = require('playwright');const out=process.argv[2];
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1300,height:900}});await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1')});const p=await c.newPage();
await p.goto('file://'+out+'/site3/index.html?lang=ko');await p.waitForTimeout(700);
console.log(await p.evaluate(()=>{__apply('intermediate');__S.airPumpId='gex_eair1500sb';__S.airStone='bar';__R();const cv=document.getElementById('aquariumCanvas'),g=cv.getContext('2d'),t=__tkb(cv);__scene();
 const y0=Math.round(t.y+t.h*0.45),hh=Math.round(t.h*0.3),x0=Math.round(t.x+t.w*0.4),ww=Math.round(t.w*0.4);const d=g.getImageData(x0,y0,ww,hh).data;let mx=[0,0,0];for(let i=0;i<d.length;i+=4){if(d[i]+d[i+1]+d[i+2]>mx[0]+mx[1]+mx[2])mx=[d[i],d[i+1],d[i+2]];}
 return JSON.stringify({t:[t.x,t.y,t.w,t.h],cv:[cv.width,cv.height],mx,ap:__S.airPumpId,st:__S.airStone});}));await b.close();})();
