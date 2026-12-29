// storage full in the middle: no toast may claim success; and with room again everything works. node r623a.js [ko|en/|ja/]
const {chromium}=require('playwright');const attach=require('./serve.js');(async()=>{const d=process.argv[2]||'';const b=await chromium.launch();const c=await b.newContext({viewport:{width:1280,height:900},locale:d==='en/'?'en-US':d==='ja/'?'ja-JP':'ko-KR'});await attach(c);const p=await c.newPage();let bad=0;p.on('pageerror',e=>{bad++;console.log('ERR',e.message)});await p.goto('http://sj.test/'+d);await p.waitForTimeout(2500);
await p.evaluate(()=>{const o=Storage.prototype.setItem;window.__full=false;Storage.prototype.setItem=function(k,v){if(window.__full){const e=new DOMException('full','QuotaExceededError');throw e}return o.call(this,k,v)}});
const FAIL=/가득|full|いっぱい/;const toast=async()=>{await p.waitForTimeout(250);return p.evaluate(()=>[...document.querySelectorAll('[id*=oast],[class*=toast]')].map(e=>e.innerText).filter(Boolean).slice(-1)[0]||'')};const full=v=>p.evaluate(v=>{window.__full=v},v);const undo=()=>p.evaluate(()=>{const t=[...document.querySelectorAll('[id*=oast] button,[class*=toast] button')].find(x=>/되돌리기|Undo|元に戻す/.test(x.textContent));t?.click();return !!t});
const say=(n,t,want)=>{const f=FAIL.test(t);if(f!==want)bad++;console.log(f===want?'ok ':'BAD',n,'|',t.replace(/\n/g,' ').slice(0,90))};
// slot delete + undo
const mk=()=>p.evaluate(()=>{const J=window.__SJ;localStorage.removeItem('aq_tank_slots');J.applySetupPreset('t_beginner',true);J.saveToSlot('A');J.openSlotsModal()});
for(const v of [true,false]){await mk();await p.waitForTimeout(300);await p.evaluate(()=>document.querySelector('[data-slot-act="del"]').click());await p.waitForTimeout(200);await full(v);if(!await undo())console.log('no undo');say('slot undo full='+v,await toast(),v);await full(false);const n=await p.evaluate(()=>window.__SJ.slotsLoad().slots.length);if(n!==(v?0:1)){bad++;console.log('BAD slots',n)}}
await p.evaluate(()=>document.querySelectorAll('.open').forEach(e=>e.classList.remove('open')));
// favourite
for(const v of [true,false]){await full(v);await p.evaluate(()=>window.__SJ.openDetailModal('fish','tr_neon'));await p.waitForTimeout(300);await p.evaluate(()=>document.querySelector('[data-modal-fav-group]').click());say('favourite full='+v,await toast(),v);await full(false)}
await p.evaluate(()=>document.querySelectorAll('.open').forEach(e=>e.classList.remove('open')));
// shopping checks
for(const v of [true,false]){await p.evaluate(()=>window.__SJ.openListModal());await p.waitForTimeout(200);await full(v);await p.evaluate(()=>{const k=document.querySelector('[data-buy-chk]');k.checked=true;k.dispatchEvent(new Event('change',{bubbles:true}))});const t=await toast();if(v)say('shop check full',t,true);await full(false)}
await p.evaluate(()=>document.querySelector('[data-list-act="clear-owned"]')?.click());await p.waitForTimeout(150);await full(true);console.log('undo',await undo());say('shop restore full',await toast(),true);await full(false);
await p.evaluate(()=>document.querySelectorAll('.open').forEach(e=>e.classList.remove('open')));
// care: apply the plan, delete + undo
await p.evaluate(()=>{const k=document.getElementById('careCard');k.open=true;window.__SJ.careQuickLog('wc','x');window.__SJ.renderCare()});for(const v of [true,false]){await full(v);await p.evaluate(()=>document.querySelector('[data-care-apply-plan]').click());say('care plan full='+v,await toast(),v);await full(false)}
for(const v of [true,false]){await p.evaluate(()=>document.querySelector('[data-care-del]').click());await p.waitForTimeout(150);await full(v);await undo();say('care undo full='+v,await toast(),v);await full(false);if(v)await p.evaluate(()=>window.__SJ.careQuickLog('wc','y'))}
console.log('bad',bad);await b.close()})();
