const { chromium } = require('playwright');const D=process.argv[2];
(async()=>{const b=await chromium.launch();const errs=[];const p=await (await b.newContext({viewport:{width:900,height:600}})).newPage();p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>sessionStorage.setItem('aq_intro_seen','1'));
await p.goto('file://'+D+'/site3/index.html?real=1');await p.waitForTimeout(400);
await p.evaluate(()=>{__rs({id:'tr_guppy',_sex:'m'});__rs({id:'tr_guppy',_sex:'f'});});await p.waitForTimeout(800);
const url=await p.evaluate(()=>{const c=document.createElement('canvas');c.width=1500;c.height=900;const g=c.getContext('2d');g.fillStyle='#0e3c5a';g.fillRect(0,0,1500,900);
 for(let sx=0;sx<2;sx++)for(let k=0;k<6;k++){const r=__rs({id:'tr_guppy',_sex:sx?'f':'m'});const o=document.createElement('canvas');o.width=480;o.height=400;const og=o.getContext('2d');og.translate(240,200);__drf(og,r,400,k/6*Math.PI*2);
  g.drawImage(o,(k%3)*500, sx*450+Math.floor(k/3)*225-80, 480*0.9,400*0.9);}
 c.id='fg';c.style.cssText='position:fixed;left:0;top:0;z-index:99999;width:1500px;height:900px';document.body.appendChild(c);});
await p.setViewportSize({width:1500,height:900});await (await p.$('#fg')).screenshot({path:D+'/fins_grid.png'});console.log(JSON.stringify(errs));await b.close();})();
