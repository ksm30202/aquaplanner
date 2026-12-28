const {chromium}=require('playwright');const attach=require('./serve.js').attach||require('./serve.js');
(async()=>{const b=await chromium.launch();let bad=0;
await Promise.all(['','en/','ja/'].map(async d=>{for(const [w,h] of [[320,640],[390,844],[1280,800]]){const c=await b.newContext({viewport:{width:w,height:h}});await attach(c);const p=await c.newPage();
for(const a of ['filter','native','start']){await p.goto('http://sj.test/'+d+'article-'+a+'.html');await p.evaluate(async()=>{for(const i of document.querySelectorAll('main img')){i.loading='eager';try{await i.decode()}catch(e){}}});
const r=await p.evaluate(()=>({o:document.documentElement.scrollWidth-innerWidth,b:[...document.querySelectorAll('main img')].filter(i=>!i.naturalWidth).length,t:[...document.querySelectorAll('img[src*="tank-"]')].length}));
if(r.o>0||r.b||(a==='filter'&&r.t<2)||(a==='native'&&r.t<3)){bad++;console.log('BAD',d,w,a,JSON.stringify(r))}
if(!d&&w===390&&a!=='start'){const q=a==='filter'?'gasping':'baegasari';await p.evaluate(q=>{const e=document.querySelector(`img[src*="${q}"]`);window.scrollTo(0,e.getBoundingClientRect().top+scrollY-200)},q);await p.waitForTimeout(400);await p.screenshot({path:'../r586_'+a+'.png'})}}
await c.close()}}));console.log('bad',bad);await b.close()})();
