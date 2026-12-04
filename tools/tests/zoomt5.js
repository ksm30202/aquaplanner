const { chromium } = require('playwright');const root=process.argv[2];
(async()=>{const b=await chromium.launch();let tot=0,badN=0;
 for(const vp of [{width:390,height:800},{width:1100,height:800}]){
 const c=await b.newContext({viewport:vp,deviceScaleFactor:2});await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1')});const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto('file://'+root+'/site3/index.html?lang=ko');await p.waitForTimeout(700);
 for(const pre of ['starter_live','advanced_wildbetta','intermediate','beginner']){ for(const fall of [false,true]){
  await p.evaluate(([pre,fall])=>{__apply(pre);__S.stockCounts={};__S.fish=[];__S.zoom=1;const S=__S;S.plantItems=S.plantItems.filter(i=>false);const ids=['pl_moss','pl_anubias','pl_javafern','pl_christmas_moss','pl_buce','pl_bolbitis'];let k=0;
    for(let nx=0.12;nx<0.9;nx+=0.045){for(const ny of fall?[0.25,0.45,0.65]:[0.5]){const it={uid:'z'+(k++),id:ids[k%ids.length],nx,ny,size:'S'};if(fall)it.fall=true;S.plantItems.push(it);}}__R();},[pre,fall]);await p.waitForTimeout(600);
  const snap=async()=>p.evaluate(()=>{const cv=document.getElementById('aquariumCanvas');const tk=__tkb({width:cv.offsetWidth,height:cv.offsetHeight});const o={};__S.plantItems.forEach(it=>{const bd=__S._itemBounds.find(x=>x.uid===it.uid);if(bd)o[it.uid+' '+it.id+' nx'+it.nx.toFixed(2)]=[+((bd.baseX-tk.x)/tk.w).toFixed(3),+((bd.baseY-tk.y)/tk.h).toFixed(3)];});return o;});
  const z1=await snap();
  for(const z of ['full']){await p.evaluate(()=>{document.getElementById('btnFullTank').click();});await p.waitForTimeout(500);const zz=await snap();const bad=[];
   for(const k in z1){tot++;const a=z1[k],b2=zz[k];if(!b2||Math.abs(a[0]-b2[0])>0.015||Math.abs(a[1]-b2[1])>0.03)bad.push(k+' '+a+'→'+b2);}
   badN+=bad.length;if(bad.length)console.log(vp.width,pre,fall?'fall':'auto','z'+z,bad.length+' moved: '+bad.slice(0,4).join(' | '));await p.evaluate(()=>{document.getElementById('btnFullTank').click();});await p.waitForTimeout(300);}
 }}
 await c.close();}
 console.log('total',tot,'moved',badN);await b.close();})();
