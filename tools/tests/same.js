const { chromium } = require('playwright');const out=process.argv[2];
(async()=>{const b=await chromium.launch();const R=[];
const shot=async(site,pre)=>{const c=await b.newContext({viewport:{width:1000,height:600},deviceScaleFactor:1});await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_theme','dark')});const p=await c.newPage();await p.goto('file://'+out+'/'+site+'/index.html?lang=ko');await p.waitForTimeout(700);
 await p.evaluate(pre=>{__apply(pre);__R();},pre);await p.waitForTimeout(900);await p.evaluate(()=>__R());await p.waitForTimeout(900);   // the pieces' pictures are fetched when first shown: let them arrive before comparing
 const u=await p.evaluate(pre=>{__apply(pre);__S.stockCounts={};__S.fish=[];__S.pellets=[];__S._poops=[];__S.particles=[];performance.now=()=>5000;Date.now=()=>1.7e12;Math.random=()=>0.5;__R();__scene();const cv=document.getElementById('aquariumCanvas');const g=cv.getContext('2d');const d=g.getImageData(0,0,cv.width,cv.height).data;let h=0;for(let i=0;i<d.length;i+=4)h=(h*31+d[i]+d[i+1]*7+d[i+2]*13)>>>0;return h;},pre);await c.close();return u;};
const ids=['starter','beginner','beginner_betta','intermediate','advanced','advanced_wildbetta','advanced_apisto'];
for(const id of ids){const a=await shot('siteold',id),n=await shot('site3',id);R.push(`${a===n?'PASS':'FAIL'} same picture as the last release when nothing is overgrown: ${id}`);}
console.log(R.join('\n'));await b.close();})();
