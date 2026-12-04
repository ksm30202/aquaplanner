const { chromium } = require('playwright');const out=process.argv[2];
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1000,height:470},deviceScaleFactor:1});await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_theme','dark')});const p=await c.newPage();
await p.goto('file://'+out+'/site3/index.html?lang=ko');await p.waitForTimeout(800);
const r=await p.evaluate(async()=>{__apply('advanced_wildbetta');__S.stockCounts={};__R();const keepP=__S.plantItems.slice(),keepH=__S.hardscapeItems.slice();performance.now=()=>5000;Date.now=()=>1.7e12;const cv=document.getElementById('aquariumCanvas');const g=cv.getContext('2d');
__S.plantItems=[];__S.hardscapeItems=[];__R();__scene();const A=g.getImageData(0,0,cv.width,cv.height).data;__S.hardscapeItems=keepH;__R();__scene();const B=g.getImageData(0,0,cv.width,cv.height).data;
window.__dbgAttach=[];__S.plantItems=keepP;__R();__scene();const rec=window.__dbgAttach.find(x=>x.id==='pl_bolbitis');window.__dbgAttach=null;const W=cv.width,M=rec.m;
const hard=(x0,y0)=>{const x=Math.round(M[0]*x0+M[2]*y0+M[4]),y=Math.round(M[1]*x0+M[3]*y0+M[5]);const i=(y*W+x)*4;return Math.abs(A[i]-B[i])+Math.abs(A[i+1]-B[i+1])+Math.abs(A[i+2]-B[i+2])>30;};
let rows=[];for(let dy=-60;dy<=10;dy+=3){let s="";for(let dx=-30;dx<=30;dx+=2)s+=(dx===0&&dy===0)?'X':hard(rec.px+dx,rec.rootY+dy)?'#':'.';rows.push(s);}return {px:rec.px,y:rec.rootY,rows,prof:rec.prof};});
console.log(r.px,r.y);console.log(r.rows.join('\n'));await b.close();})();
