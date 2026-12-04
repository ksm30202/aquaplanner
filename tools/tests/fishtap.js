const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:900},hasTouch:true,isMobile:true});
await c.addInitScript(()=>sessionStorage.setItem('aq_intro_seen','1'));
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/user/aquaplanner/index.html?lang=ko');await p.waitForTimeout(1000);
await p.locator('[data-start="fish"]').click();await p.locator('button:visible').filter({hasText:/적용/}).first().click();await p.waitForTimeout(1500);
const r=await p.locator('#aquariumCanvas').boundingBox();let found=null;
outer: for(let yi=1;yi<12;yi++)for(let xi=1;xi<16;xi++){const x=r.x+r.width*xi/16,y=r.y+r.height*yi/12;
 await p.touchscreen.tap(x,y);await p.waitForTimeout(60);const t=await p.locator('#selBar').innerText().catch(()=> '');
 if(t.includes('마리')){found=t.replace(/\s+/g,' ');break outer;}}
console.log('tap result:',found);
await p.waitForTimeout(200);await p.screenshot({path:process.argv[2]+'/fish-tap.png'});
console.log('errors',errs);await b.close();})();
