const { chromium } = require('playwright');const out=process.argv[2];
(async()=>{const b=await chromium.launch();const errs=[];const R=[];const ok=(n,c,i='')=>R.push(`${c?'PASS':'FAIL'} ${n} ${i}`);
const c=await b.newContext({viewport:{width:1000,height:470},deviceScaleFactor:1});await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_theme','dark')});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+out+'/site3/index.html?lang=ko');await p.waitForTimeout(800);
const ids=await p.evaluate(()=>__PRE.map(x=>x.id));
let total=0;
for(const id of ids){
 const r=await p.evaluate(async(id)=>{__apply(id);__S.simHour=13;__S.setupClockH=0;/* wall clock 13:00 whatever the real time is; lights on: in the natural view at night the wood is too dark to tell from the water */__S.stockCounts={};__S.pellets=[];__S._poops=[];__S.algaeLevel=0;__S.detritus=0;__R();const keepP=__S.plantItems.slice(), keepH=__S.hardscapeItems.slice();
  performance.now=()=>5000;Date.now=()=>1.7e12;const cv=document.getElementById('aquariumCanvas');const g=cv.getContext('2d');const frame=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
  // A: empty water, B: hardscape only
  __S.plantItems=[];__S.hardscapeItems=keepH.map(h=>Object.assign({},h,{nx:-9}));__R();__scene();const A=g.getImageData(0,0,cv.width,cv.height).data;
  __S.hardscapeItems=keepH;__R();__scene();const B=g.getImageData(0,0,cv.width,cv.height).data;
  window.__dbgAttach=[];__S.plantItems=keepP;__R();__scene();const recs=window.__dbgAttach.slice();window.__dbgAttach=null;
  const W=cv.width;let M=[1,0,0,1,0,0];const hard=(x0,y0)=>{const x=Math.round(M[0]*x0+M[2]*y0+M[4]),y=Math.round(M[1]*x0+M[3]*y0+M[5]);if(x<0||y<0||x>=W||y>=cv.height)return false;const i=(y*W+x)*4;return Math.abs(A[i]-B[i])+Math.abs(A[i+1]-B[i+1])+Math.abs(A[i+2]-B[i+2])>30;};
  const near=(x,y,rad)=>{for(let dx=-rad;dx<=rad;dx++)for(let dy=-3;dy<=rad;dy++)if(hard(x+dx,y+dy))return true;return false;};
  const res=recs.map(r=>{M=r.m;const pts=[[0,0]];const off=pts.filter(([x,y])=>!near(r.px+x,r.rootY+y,5));return {id:r.id,n:pts.length,off:off.length,span:Math.round(r.hi-r.lo),bad:off.map(([x,y])=>[Math.round(x),Math.round(y)]),all:pts.map(([x,y])=>[Math.round(x),Math.round(y)]).join(" ")}});
  return {res,recs:recs.length};},id);
 r.res.forEach(x=>{total++;ok(`A ${id} · ${x.id}: root knot sits on the wood/stone`,x.off===0&&x.n>=1,JSON.stringify(x));});
}
ok('A at least 10 tied-on plants checked across the setups',total>=10,total);
ok('no page errors',errs.length===0,errs.join('|'));
console.log(R.join('\n'));await b.close();})();
