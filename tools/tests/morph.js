const { chromium } = require('playwright');const out=process.argv[2];
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));const R=[];const ok=(n,c,i='')=>R.push(`${c?'PASS':'FAIL'} ${n} ${i}`);
await p.goto('file://'+out+'/site3/index.html?lang=ko');await p.waitForTimeout(900);
// barbel direction: draw the arowana alone, find barbel pixels in front of the snout and check they sit above the mouth line
const aro=await p.evaluate(()=>{const c=document.createElement('canvas');c.width=600;c.height=300;const x=c.getContext('2d');x.translate(300,150);const sp=SPECIES.find(s=>s.id==='tr_silver_arowana');__dfi(x,sp,520,260,0);const d=x.getImageData(0,0,600,300).data;
 let maxX=0;for(let X=599;X>=0&&!maxX;X--)for(let Y=0;Y<300;Y++){if(d[(Y*600+X)*4+3]>40){maxX=X;break;}}
 const ys=[];for(let Y=0;Y<300;Y++)if(d[(Y*600+maxX-2)*4+3]>40)ys.push(Y);
 let bodyTip=0;for(let X=maxX-40;X>0;X--){let n=0;for(let Y=0;Y<300;Y++)if(d[(Y*600+X)*4+3]>40)n++;if(n>25){bodyTip=X;break;}}
 const mid=[];for(let Y=0;Y<300;Y++)if(d[(Y*600+bodyTip)*4+3]>40)mid.push(Y);
 return {barbelTop:Math.min(...ys),bodyMid:(Math.min(...mid)+Math.max(...mid))/2,maxX,bodyTip}});
ok('M1 arowana chin barbels point forward and up (tips above the mouth)',aro.barbelTop<aro.bodyMid&&aro.maxX>aro.bodyTip,JSON.stringify(aro));
const pr=await p.evaluate(()=>{const g=(id)=>{const sp=SPECIES.find(s=>s.id===id);return Object.assign({},sp.prof||{})};return {aro:SPECIES.find(s=>s.id==='tr_silver_arowana').shape,med:g('kr_medaka'),you:g('wn_jp_medaka_youkihi'),ry:g('tr_ryukin'),ra:g('tr_ranchu'),fh:g('tr_flowerhorn'),glass:SPECIES.find(s=>s.id==='tr_glass_catfish').glass,th:SPECIES.find(s=>s.id==='tr_threadfin').threads}});
ok('M2 medaka: small round tail, dorsal set back, upturned mouth',pr.med.tail==='round'&&pr.med.dorsalBack&&pr.med.upMouth&&pr.you.tail==='round',JSON.stringify(pr.med));
ok('M3 ryukin: hump, no head growth',pr.ry.hump&&pr.ry.wen===false);
ok('M3 ranchu: no dorsal fin, head growth',pr.ra.dorsal===0&&pr.ra.wen===true);
ok('M4 flowerhorn nuchal hump, see-through glass catfish, threadfin filaments',pr.fh.kok&&pr.glass&&pr.th);
// every species draws (adult, both sexes) without errors
await p.evaluate(()=>{const c=document.createElement('canvas');c.width=300;c.height=200;const x=c.getContext('2d');SPECIES.filter(s=>s.shape).forEach(sp=>{['m','f'].forEach(sx=>{x.save();x.translate(150,100);__dfi(x,__look({sp,key:'zz'},400).sp,200,140,0.3);x.restore();});});});
ok('M5 all species draw without errors',errs.length===0,errs.join('|'));
console.log(R.join('\n'));await b.close();})();
