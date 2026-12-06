const { chromium } = require('playwright'); const S=process.argv[2];
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1280,height:860}});await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_test_firstlook','1');});
const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+S+'/sitec/site3/index.html?lang=ko');await p.waitForTimeout(1500);
const r=await p.evaluate(()=>{const out=[];const ids=[...document.querySelectorAll('x')];
 const P=(typeof __PRESETS!=='undefined'?__PRESETS:null);
 const all=['starter'].concat(Object.keys(window).filter(k=>0));
 return {types:[...new Set(__FL.map(f=>f.type))], fl:__FL.map(f=>f.id+':'+f.type+':'+f.lph).join(' ')};});
console.log(JSON.stringify(r));
const ids=await p.evaluate(()=>{document.querySelector('#exampleBar [data-ex="presets"]').click();const o=[];for(const g of ['fish','native','biotope','turtle']){document.querySelector(`[data-preset-group="${g}"]`).click();document.querySelectorAll('.ps-levels button').forEach(b=>0);o.push(...[...document.querySelectorAll('[data-preset-apply]')].map(x=>x.dataset.presetApply));}return o;});
console.log(ids.length);
for(const id of ids){const r=await p.evaluate((id)=>{__apply(id,true);__R();const c=__S.computed,f=c.flowPat;const cf=__cf();return `${id} L=${c.netL} filt=${__S.selectedFilterIds.join('+')} wave=${__S.wavePumpId} to=${c.turnover}/${c.circTurnover} eff=${c.effTurnover} loop=${f.loop} clash=${f.clash} dead=${f.dead} hov=${f.hov} lvl=${cf.level} ${cf.reasons.filter(x=>x.level!=='ok').map(x=>x.level+':'+x.text.slice(0,40)).join(' | ')}`;},id);console.log(r);}
await b.close();})();
