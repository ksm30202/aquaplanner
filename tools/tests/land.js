const { chromium } = require('playwright');const root=process.argv[2];const tag=process.argv[3]||'a';
(async()=>{const b=await chromium.launch();
 for(const [name,vp] of [['land',{width:844,height:390}],['port',{width:390,height:844}]]){
 const c=await b.newContext({viewport:vp,deviceScaleFactor:1,hasTouch:true,isMobile:true});const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto('file://'+root+'/site3/index.html?lang=ko');await p.waitForTimeout(2500);
 await p.screenshot({path:`${root}/land/${tag}_${name}_0.png`});
 // dismiss intro if any, then the start overlay → diy
 const st=await p.evaluate(()=>{const o=[...document.querySelectorAll('[data-start]')].map(x=>x.dataset.start);const intro=document.querySelector('.intro, #intro, [class*=intro]');return JSON.stringify({o,intro:intro&&intro.className,vis:intro&&getComputedStyle(intro).display})});console.log(name,st);
 const diy=await p.$('[data-start="diy"]');
 if(diy){await diy.click({force:true}).catch(e=>console.log('click fail',e.message.slice(0,80)));await p.waitForTimeout(1200);}
 await p.screenshot({path:`${root}/land/${tag}_${name}_1.png`});
 const info=await p.evaluate(()=>{const r=(s)=>{const e=document.querySelector(s);if(!e)return null;const b=e.getBoundingClientRect();return [Math.round(b.x),Math.round(b.y),Math.round(b.width),Math.round(b.height),getComputedStyle(e).display]};return JSON.stringify({cv:r('#aquariumCanvas'),body:document.body.className,sy:scrollY,docH:document.documentElement.scrollHeight,tabs:[...document.querySelectorAll('[data-tab],.tab-btn')].slice(0,8).map(x=>x.textContent.trim().slice(0,8))})});console.log(name,info);
 await p.screenshot({path:`${root}/land/${tag}_${name}_2.png`,fullPage:true});
 await c.close();}
 await b.close();})();
