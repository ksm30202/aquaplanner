const { chromium } = require('playwright');const out=process.argv[2];
(async()=>{const b=await chromium.launch();const errs=[];const R=[];const ok=(n,c,i='')=>R.push(`${c?'PASS':'FAIL'} ${n} ${i}`);
const c=await b.newContext({viewport:{width:1000,height:600},deviceScaleFactor:1});await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_theme','dark')});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+out+'/site3/index.html?lang=ko');await p.waitForTimeout(700);
for(const id of ['intermediate','beginner']){
 const r=await p.evaluate(id=>{__apply(id);__S.stockCounts={};__S.fish=[];performance.now=()=>5000;Math.random=()=>0.5;const cv=document.getElementById('aquariumCanvas');const g=cv.getContext('2d');const tk=__tkb({width:cv.offsetWidth,height:cv.offsetHeight});const k=cv.width/cv.offsetWidth;
  const grab=()=>{__R();__scene();return g.getImageData(0,0,cv.width,cv.height).data;};
  const stem=__S.plantItems.filter(it=>['pl_hygrophila','pl_rotala','pl_ludwigia','pl_vallisneria','pl_hornwort'].includes(it.id));
  const keep=__S.plantItems.slice();__S.plantItems=[];const E=grab();__S.plantItems=keep;
  stem.forEach(it=>it.gr=1);const A=grab();stem.forEach(it=>it.gr=2.4);const B=grab();
  const sy=Math.round((tk.y+tk.h*0.06)*k), sy2=Math.round((tk.y+tk.h*0.16)*k);let band=0,outside=0;
  for(let y=0;y<cv.height;y++)for(let x=0;x<cv.width;x++){const i=(y*cv.width+x)*4;const d=Math.abs(A[i]-B[i])+Math.abs(A[i+1]-B[i+1])+Math.abs(A[i+2]-B[i+2]);if(d<40)continue;
   const inT=x>=tk.x*k-1&&x<=(tk.x+tk.w)*k+1&&y>=tk.y*k-1&&y<=(tk.y+tk.h)*k+1;if(!inT){outside++;if(!window.__o)window.__o=[];if(__o.length<8)__o.push([x,y]);}else if(y>=sy&&y<=sy2){const e=Math.abs(E[i]-B[i])+Math.abs(E[i+1]-B[i+1])+Math.abs(E[i+2]-B[i+2]);if(e>40)band++;}}
  // trimmed back → upright again
  stem.forEach(it=>it.gr=1);const C=grab();let same=0,tot=0;for(let i=0;i<A.length;i+=4){tot++;if(A[i]===C[i]&&A[i+1]===C[i+1]&&A[i+2]===C[i+2])same++;}
  return {n:stem.length,band,outside,same:same/tot,o:window.__o,tk:[tk.x*k,tk.y*k,(tk.x+tk.w)*k,(tk.y+tk.h)*k]};},id);
 ok(`T ${id}: overgrown stems/blades lie along the surface`,r.n>0&&r.band>300,JSON.stringify(r));
 ok(`T ${id}: nothing spills outside the glass`,r.outside===0,r.outside);
 ok(`T ${id}: trimmed back → drawn exactly as before`,r.same>0.999,r.same.toFixed(4));
}
ok('no page errors',errs.length===0,errs.join('|'));console.log(R.join('\n'));await b.close();})();
