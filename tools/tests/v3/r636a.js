// real site: language by address, tank kept, SW offline, back button. node r636a.js
const {chromium}=require('playwright');const UA='Mozilla/5.0 (Linux; Android 14; SM-S918N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36';const H='https://sujoda.kr/';
(async()=>{const b=await chromium.launch();const c=await b.newContext({locale:'ko-KR',userAgent:UA,viewport:{width:390,height:800}});const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));
const st=async n=>{await p.waitForFunction(()=>window.__SJ?.state&&document.getElementById('selLang')?.value,null,{timeout:20000});await p.waitForTimeout(700);console.log(n.padEnd(34),await p.evaluate(()=>[__SJ.state.lang,location.pathname+location.search,document.documentElement.lang,window.APP_VERSION,'plants '+__SJ.state.plantItems.length,document.querySelector('.modal-backdrop.open')?.id||''].join(' · ')))};
const pick=l=>p.evaluate(l=>{const s=document.getElementById('selLang');s.value=l;s.dispatchEvent(new Event('change',{bubbles:true}))},l);
await p.goto(H);await p.waitForTimeout(2500);await pick('ja');await pick('ko');await p.evaluate(()=>{__SJ.applySetupPreset('n_stream',true);__SJ.ownTank?.();__SJ.recalcAndRenderAll(true)});await p.waitForTimeout(5000);await st('ko chosen, tank');
await p.goto(H+'ja/');await st('/ja/');await p.reload();await st('/ja/ reload');
await p.evaluate(()=>__SJ.openListModal?.());await p.waitForTimeout(500);await pick('en');await st('list open, en picked');await p.goBack().catch(()=>{});await p.waitForTimeout(600);await st('back');
await p.reload();await st('reload');await p.waitForTimeout(3000);await c.setOffline(true);for(const u of['','en/','ja/']){await p.goto(H+u).catch(e=>console.log(e.message.slice(0,60)));await st('offline /'+u)}
console.log('errors',er);await b.close()})()
