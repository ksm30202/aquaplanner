// do the buttons that in-app hints point at exist? node r590a.js <lang> <w>
process.env.SJ_HOME='simple';const {chromium}=require('playwright');const attach=require('./serve.js');const G=process.argv[2]||'ko',W=+(process.argv[3]||390);
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:W,height:844},locale:G,serviceWorkers:'block'});await attach(c);const p=await c.newPage();const U='http://sj.test/'+(G==='ko'?'':G+'/');
const vis=(re)=>p.evaluate(re=>[...document.querySelectorAll('button,summary,option,[role=tab]')].filter(e=>(e.tagName==='OPTION'?e.parentElement.closest('select').checkVisibility():e.checkVisibility({visibilityProperty:true}))&&new RegExp(re).test((e.innerText||e.textContent)+' '+(e.title||''))).map(e=>(e.id||e.className||e.tagName).toString().slice(0,24)+':'+(e.innerText||e.textContent||'').trim().replace(/\s+/g,' ').slice(0,30)+' ['+(e.title||'').slice(0,40)+']'),re);
const ck=async re=>{await p.evaluate(re=>{const e=[...document.querySelectorAll('button')].find(e=>e.checkVisibility()&&new RegExp(re).test(e.innerText));e&&e.click()},re);await p.waitForTimeout(600)};
await p.goto(U);await p.waitForTimeout(1200);await p.evaluate(()=>__SJ.applySetupPreset('beginner',true));
const T=async(s)=>{await p.goto(U);await p.waitForTimeout(1000);for(const x of s)await ck(x)};
await T(['^✏️','^⚙️']);console.log(G,'edit 💡',await vis('💡|☀️|🌙'));
await T(['^✏️','^🌿']);console.log(G,'turtle',await vis('🐢'));
await T(['^🧪']);console.log(G,'sim 💡',await vis('💡|☀️|🌙'));
await T(['^🧪','^⏱️']);console.log(G,'time NH3',await vis('암모니아|mmonia|アンモニア'));
await T([]);console.log(G,'auto',await vis('자동|Auto|自動'));await T(['^☰','^💾']);console.log(G,'save',await vis('자동|Auto|自動|슬롯|lot|スロット'));
await T(['^✏️']);console.log(G,'edit auto',await vis('자동|Auto|自動'));
await b.close()})();
