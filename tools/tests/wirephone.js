const { chromium } = require('playwright');const out=process.argv[2];
(async()=>{const b=await chromium.launch();const errs=[];
const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_theme','light')});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+out+'/site3/index.html?lang=ko');await p.waitForTimeout(700);
await p.evaluate(()=>{__apply('advanced');const s=__S;s.selectedFilterIds=['eheim_2213','hob_filter','sponge_twin'];s.airPumpId='eheim_air200';s.heaterId='heater_25';s.co2Mode='pressurized';s.wavePumpId=WAVE_PUMPS[1].id;s.wiringMode='neat';s.wiringAuto=false;__R();document.getElementById('aquariumCanvas').scrollIntoView({block:'center'});});
await p.waitForTimeout(500);await (await p.$('#aquariumCanvas')).screenshot({path:out+'/wp_neat.png'});
await p.evaluate(()=>{__S.wiringMode='messy';__R();});await p.waitForTimeout(400);await (await p.$('#aquariumCanvas')).screenshot({path:out+'/wp_messy.png'});
// natural full screen, landscape phone
await p.setViewportSize({width:844,height:390});await p.evaluate(()=>{localStorage.setItem('aq_view','natural');__S.wiringMode='off';__R();});
await p.reload();await p.waitForTimeout(800);await p.evaluate(()=>{__apply('intermediate');__S.lightForceOn=true;__R();});
await p.evaluate(()=>document.getElementById('btnFullTank').click());await p.waitForTimeout(800);
await p.screenshot({path:out+'/wp_full.png'});
console.log(JSON.stringify(errs),await p.evaluate(()=>({full:document.body.classList.contains('tank-full'),nvBtn:!document.getElementById('btnNvFull').hidden})));await b.close();})();
