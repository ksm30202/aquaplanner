const { chromium } = require('playwright');
const cfgs=[
 ['can_LL',{sel:['eheim_2213'],pos:{}}],
 ['can_RR',{sel:['eheim_2213'],can:{intake:'right_back',outflow:'right_to_left'}}],
 ['can_LR',{sel:['eheim_2213'],can:{intake:'left_back',outflow:'right_to_left'}}],
 ['sump_LR',{sel:['sump_system'],fp:{sump_intake:'left',sump_outflow:'right'}}],
 ['sump_RR',{sel:['sump_system'],fp:{sump_intake:'right',sump_outflow:'right'}}],
 ['sump_RL',{sel:['sump_system'],fp:{sump_intake:'right',sump_outflow:'left'}}],
 ['hob_R',{sel:['hob_filter'],fp:{hob_pos:'rear_right'}}],
 ['int_R',{sel:['internal_side'],fp:{internal_pos:'right_to_left'}}],
 ['sponge_R',{sel:['sponge_twin'],fp:{sponge_pos:'right_rear'}}],
 ['mix_can_sumpR',{sel:['eheim_2213','sump_system'],can:{intake:'right_back',outflow:'right_to_left'},fp:{sump_intake:'right',sump_outflow:'right'}}],
];
(async()=>{const b=await chromium.launch();const errs=[];const out=process.argv[2];
const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,userAgent:'Mozilla/5.0 Chrome/131 Mobile'});
await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_theme','dark')});
const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://__TESTDIR__/site3/index.html?lang=ko');await p.waitForTimeout(800);
await p.locator('[data-start="fish"]').click();await p.locator('#presetModal button:visible').filter({hasText:/적용/}).nth(2).click();await p.waitForTimeout(600);


for(const [name,cfg] of cfgs){
 const r=await p.evaluate((cfg)=>{const S=__S;
   const all=JSON.parse(JSON.stringify(S.selectedFilterIds));
   S.selectedFilterIds=cfg.sel.slice(); Object.assign(S.filterPositions,cfg.fp||{});
   if(cfg.can){S.filterPositions.eheim_2213=Object.assign({},S.filterPositions.eheim_2213||{},cfg.can);}
   __R(); return __busy();},cfg);
 await p.waitForTimeout(500);
 const hx=r.hx; const hit=r.busy.filter(([a,b])=>hx>a-10&&hx<b+10);
 console.log(name.padEnd(14),'heater at',((hx-r.tx)/r.tw).toFixed(2),'w','| overlaps',hit.length, '| busy',JSON.stringify(r.busy.map(([a,b])=>[+((a-r.tx)/r.tw).toFixed(2),+((b-r.tx)/r.tw).toFixed(2)])));
 await p.locator('#aquariumCanvas').screenshot({path:`${out}/h_${name}.png`});
}
// shallow water: tilted heater on the left side
await p.evaluate(()=>{__S.waterLevel=0.45;__S.selectedFilterIds=['sump_system'];Object.assign(__S.filterPositions,{sump_intake:'right',sump_outflow:'right'});__R();});
await p.waitForTimeout(500);await p.locator('#aquariumCanvas').screenshot({path:`${out}/h_shallow.png`});
console.log('shallow', JSON.stringify(await p.evaluate(()=>{const r=__busy();return ((r.hx-r.tx)/r.tw).toFixed(2)})));
// wiring view
await p.evaluate(()=>{__S.waterLevel=1;__R();});
await p.locator('#btnOpenLayoutShop').click();await p.locator('#shopTabs [data-shop-tab="gear"]').click();await p.waitForTimeout(700);
await p.locator('#aquariumCanvas').screenshot({path:`${out}/h_wiring.png`});
console.log('errors',errs);await b.close();})();
