const { chromium } = require('playwright'); const fs=require('fs'); const path=require('path');
const R='/home/user/aquaplanner/';
const pages=[...fs.readdirSync(R).filter(f=>f.endsWith('.html')),...fs.readdirSync(R+'en').filter(f=>f.endsWith('.html')).map(f=>'en/'+f),...fs.readdirSync(R+'ja').filter(f=>f.endsWith('.html')).map(f=>'ja/'+f)].filter(f=>!f.startsWith('google'));
(async()=>{const b=await chromium.launch();const issues=[];
for(const f of pages){const p=await b.newPage({viewport:{width:360,height:740}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/net::|Failed to load resource/.test(m.text()))errs.push(m.text())});
 await p.goto('file://'+R+f);await p.waitForTimeout(f.includes('index')?1200:200);
 const r=await p.evaluate(()=>({sw:document.documentElement.scrollWidth,links:[...document.querySelectorAll('a[href]')].map(a=>a.getAttribute('href')),imgs:[...document.images].filter(i=>i.complete&&i.naturalWidth===0&&!i.src.startsWith('data:')).map(i=>i.getAttribute('src')),title:document.title,desc:(document.querySelector('meta[name=description]')||{}).content||'',h1:document.querySelectorAll('h1').length}));
 const bad=r.links.filter(h=>!/^(https?:|mailto:|#|data:)/.test(h)).map(h=>h.split('#')[0].split('?')[0]).filter(h=>h&&!fs.existsSync(path.resolve(path.dirname(R+f),h)));
 if(r.sw>360||errs.length||bad.length||r.imgs.length||!r.desc||r.h1!==1) issues.push({f,sw:r.sw,errs:errs.slice(0,3),bad:[...new Set(bad)],imgs:r.imgs.slice(0,3),desc:!!r.desc,h1:r.h1});
 await p.close();}
console.log(pages.length,'pages');console.log(JSON.stringify(issues,null,1));await b.close();})();
