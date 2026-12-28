// saving a picture (field-trip card, 3D photo, share card) when the phone refuses the share. node r603b.js
const {chromium}=require('playwright');const attach=require('./serve.js');
const KT='Mozilla/5.0 (Linux; Android 14; SM-S918N; wv) AppleWebKit/537.36 Version/4.0 Chrome/120 Mobile Safari/537.36 KAKAOTALK 10.4.5';
(async()=>{const b=await chromium.launch();for(const [n,ua,err] of [['kakao refuse',KT,'NotAllowedError'],['kakao cancel',KT,'AbortError'],['chrome refuse',undefined,'NotAllowedError']]){
const c=await b.newContext({viewport:{width:390,height:740},hasTouch:true,isMobile:true,serviceWorkers:'block',locale:'ko-KR',...(ua?{userAgent:ua}:{})});await attach(c);
await c.addInitScript(e=>{window.__dl=0;navigator.canShare=()=>true;navigator.share=()=>Promise.reject(new DOMException('x',e));const k=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){if(this.download){window.__dl++;return}return k.call(this)};
localStorage.setItem('aq_tameo_v1',JSON.stringify({trips:[{date:'2026-12-20',place:'냇가',fish:[{id:'kr_shiri',n:2}]}],dex:['kr_shiri']}))},err);
const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));await p.goto('http://sj.test/');await p.waitForTimeout(1500);
await p.evaluate(async()=>{await __SJ.needFind();__SJ.openFindTab('log')});await p.waitForTimeout(600);
const btn=p.locator('[data-tameo-png]').first();if(!await btn.count()){console.log(n,'no button');continue}
await btn.evaluate(e=>e.click());await p.waitForTimeout(1500);
const card=await p.evaluate(()=>{const r={keep:!!document.querySelector('.keep-pic'),dl:__dl,toast:[...document.querySelectorAll('.toast')].map(t=>t.textContent.slice(0,40)).join('|')};document.querySelector('.keep-pic')?.remove();return r});
console.log(process.env.SJ_ROOT?'old':'new',n,JSON.stringify(card),er.join());await c.close()}await b.close()})();
