const { chromium } = require('playwright');const D=process.argv[2];
const ids=['starter','starter_live','beginner','beginner_betta','intermediate','intermediate_angel','intermediate_guppy','advanced','advanced_apisto','advanced_wildbetta','advanced_monster'];
(async()=>{const b=await chromium.launch();const errs=[];
for(const [root,tag] of [[D+'/siteB','before'],[D,'after']]){
 const c=await b.newContext({viewport:{width:1100,height:760},deviceScaleFactor:1});await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_view','natural')});const p=await c.newPage();p.on('pageerror',e=>errs.push(tag+e.message));
 await p.goto('file://'+root+'/site3/index.html?lang=ko');await p.waitForTimeout(600);
 await p.evaluate(()=>document.getElementById('btnFullTank').click());await p.waitForTimeout(600);
 for(const id of ids){
  await p.evaluate((id)=>{__apply(id);__S.lightForceOn=true;__R();},id);await p.waitForTimeout(1800);
  await p.screenshot({path:D+`/pres114/${tag}_${id}.png`,clip:{x:82,y:60,width:840,height:620}});
  if(tag==='after')console.log(id,await p.evaluate(()=>__S.plantItems.length+' plants, shape '+__S.substrateShape+__S.substrateShapeCm));
 }
 await c.close();}
console.log(JSON.stringify(errs));await b.close();})();
