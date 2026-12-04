const { chromium } = require('playwright');
const out=process.argv[2];
(async()=>{const b=await chromium.launch();const errs=[];const R=[];const ok=(name,cond,info='')=>{R.push(`${cond?'PASS':'FAIL'} ${name} ${info}`);};
const c=await b.newContext({viewport:{width:390,height:844},userAgent:'Mozilla/5.0 Chrome/131 Mobile'});await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_theme','dark')});
const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='warning'&&/frame skipped/.test(m.text()))errs.push(m.text())});
await p.goto('file://'+out+'/site3/index.html?lang=ko');await p.waitForTimeout(800);
await p.locator('[data-start="fish"]').click();await p.locator('#presetModal button:visible').filter({hasText:/적용/}).nth(2).click();await p.waitForTimeout(600);
const ids=await p.evaluate(()=>SPECIES.filter(s=>s.id.startsWith('tr_guppy_')).map(s=>s.id));
ok('G1 guppy strains in the app (18 + mixed fancy)',ids.length===19,ids.length);
await p.locator('#btnOpenFishShop').click();await p.waitForTimeout(300);
for(const q of ['구피','몽키바나나','파이리','모자이크','턱시도']){await p.evaluate((q)=>{const i=document.getElementById('inpFishSearch');i.value=q;i.dispatchEvent(new Event('input',{bubbles:true}))},q);await p.waitForTimeout(150);
 const n=await p.evaluate(()=>{let t=0;const pg=document.querySelector('#catalogPager')?.textContent||'';return {cards:document.querySelectorAll('.catalog-item').length,pg}});ok(`G2 search "${q}" finds it`,n.cards>=1,JSON.stringify(n));}
await p.evaluate(()=>{const i=document.getElementById('inpFishSearch');i.value='';i.dispatchEvent(new Event('input',{bubbles:true}))});
await p.locator('#btnShopBack').click();
// every strain, both sexes, adults + fry + pregnant, drawn in the tank
await p.evaluate((ids)=>{__S.stockCounts={};ids.forEach(id=>__S.stockCounts[id]=3);__S.fishAge={};__R();ids.forEach(id=>{__S.fishSex[id+'_0']='m';__S.fishSex[id+'_1']='f';__S.fishSex[id+'_2']='f';__S.fishAge[id+'_0']=300;__S.fishAge[id+'_1']=300;__S.fishAge[id+'_2']=-10;__S.fishPreg[id+'_1']=12});__R();},ids);
await p.waitForTimeout(1500);ok('G3 all strains × sex × stage draw in the tank without errors',errs.length===0,errs.join('|'));
await p.locator('#aquariumCanvas').screenshot({path:out+'/g_tank.png'});
// breeding & sex rules apply to strains
const br=await p.evaluate(()=>{const sp=SPECIES.find(s=>s.id==='tr_guppy_monkey_banana');return __rule(sp).mode});ok('G4 strains are livebearers for breeding',br==='live',br);
const bb=await p.evaluate(()=>{__S.stockCounts={tr_guppy_cobra:2};__S.fishAge={};__R();Object.keys(__S.fishAge).forEach(k=>__S.fishAge[k]=300);__S.fishPreg={};__S.breeding=true;__R();for(let i=0;i<90&&__S.stockCounts.tr_guppy_cobra<=2;i++){__run(24);__S.ammonia=0;__S.nitrite=0;__S.nitrate=5;__S.detritus=0;__S.filterClog=0;}return __S.stockCounts.tr_guppy_cobra});
ok('G4 a strain pair gives birth',bb>2,bb);
// fin nippers warn for long-finned strains
const fn=await p.evaluate(()=>{__S.stockCounts={tr_tiger_barb:6};__R();const sp=SPECIES.find(s=>s.id==='tr_guppy_dumbo_red');const c=__compat(sp);return c.reasons.map(r=>r.level+':'+r.text).join(' | ')});
ok('G5 fin-nipper warning covers the new strains',/지느러미|fin/i.test(fn),fn.slice(0,160));
// details sex section
const d=await p.evaluate(()=>{openDetailModal('fish','tr_guppy_monkey_banana');return document.querySelector('.detail-sex-text')?.textContent+'|'+!!document.getElementById('detailSexM')});
ok('G6 details explain sexes and show male / female',/생식지느러미/.test(d)&&/true$/.test(d),d.slice(0,60));
ok('no page errors',errs.length===0,errs.join(' | '));
console.log(R.join('\n'));await b.close();})();
