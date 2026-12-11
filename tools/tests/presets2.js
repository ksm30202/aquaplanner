const { chromium } = require('playwright');
const out=process.argv[2];
(async()=>{const b=await chromium.launch();const errs=[];const R=[];const ok=(name,cond,info='')=>{R.push(`${cond?'PASS':'FAIL'} ${name} ${info}`);};
const c=await b.newContext({viewport:{width:390,height:844},userAgent:'Mozilla/5.0 Chrome/131 Mobile'});await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_theme','dark')});
const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='warning'&&/frame skipped/.test(m.text()))errs.push(m.text())});
await p.goto('file://'+out+'/site3/index.html?lang=ko');await p.waitForTimeout(800);
await p.locator('[data-start="fish"]').click();await p.waitForTimeout(300);
const counts=await p.evaluate(()=>[...document.querySelectorAll('[data-preset-level]')].map(b=>b.textContent.trim()));
ok('P1 level filter: 전체 12 · 입문 2 · 초보 3 · 중수 3 · 고수 4',/전체 12/.test(counts[0])&&/입문 2/.test(counts[1])&&/초보 3/.test(counts[2])&&/중수 3/.test(counts[3])&&/고수 4/.test(counts[4]),JSON.stringify(counts));
for(const [lv,n] of [[1,2],[2,3],[3,3],[4,4],[0,12]]){await p.locator(`[data-preset-level="${lv}"]`).click();await p.waitForTimeout(120);
 const r=await p.evaluate(()=>({cards:document.querySelectorAll('#presetModal .ps-card').length,levels:[...new Set([...document.querySelectorAll('#presetModal .ps-level')].map(e=>e.textContent.trim().split(' ').pop()))],note:document.querySelector('.ps-level-note')?.textContent||''}));
 ok(`P2 level ${lv}: ${n} cards, one level, description`,r.cards===n&&(lv===0||r.levels.length===1)&&r.note.length>10,JSON.stringify(r));}
// turtle group unaffected
await p.locator('[data-ps-combo]').click();await p.waitForTimeout(120);await p.locator('.ps-combo-opt[data-preset-group="turtle"]').click();await p.waitForTimeout(120);
ok('P3 turtle tab: 4 turtle setups, no level filter',await p.evaluate(()=>document.querySelectorAll('#presetModal .ps-card').length===4&&!document.querySelector('[data-preset-level]')));
await p.locator('[data-ps-combo]').click();await p.waitForTimeout(120);await p.locator('.ps-combo-opt[data-preset-group="fish"]').click();await p.waitForTimeout(120);
const ids=await p.evaluate(()=>[...document.querySelectorAll('[data-preset-apply]')].map(b=>b.dataset.presetApply));
for(const id of ids){
 await p.evaluate(()=>{if(!document.getElementById('presetModal').classList.contains('open')){document.querySelector('[data-start="fish"]')?.click()||document.querySelector('[data-preset-open]').click();}});await p.waitForTimeout(200);
 if(!(await p.evaluate(()=>document.getElementById('presetModal').classList.contains('open')))){await p.evaluate(()=>document.querySelector('[data-preset-open]').click());await p.waitForTimeout(200);}
 await p.evaluate(()=>{const b=document.querySelector('[data-preset-level="0"]');b&&b.click()});await p.waitForTimeout(100);
 await p.locator(`[data-preset-apply="${id}"]`).click();await p.waitForTimeout(700);
 const r=await p.evaluate((id)=>{const c=__S.computed;const p=__PRE.find(x=>x.id===id);const stockOk=Object.entries(p.fish).every(([s,n])=>__S.stockCounts[s]===n);return {stockOk,bad:c.diagnostics.filter(d=>d.level==='bad').length,warn:c.diagnostics.filter(d=>d.level==='warn').map(d=>d.text.slice(0,50)),pct:c.stockingPctAdult,temp:c.temp,ents:__S.entities.length,total:Object.values(__S.stockCounts).reduce((a,b)=>a+b,0)}},id);
 ok(`P4 ${id}: applies, no alerts or warnings, fits when grown`,r.stockOk&&r.bad===0&&r.warn.length===0&&r.pct<=100&&r.ents===r.total,JSON.stringify(r));
 await p.waitForTimeout(400);
}
await p.evaluate(()=>{document.querySelector('[data-preset-open]').click()});await p.waitForTimeout(200);
await p.locator('[data-preset-apply="advanced_monster"]').click();await p.waitForTimeout(800);
const rays=await p.evaluate(()=>__S.entities.filter(e=>e.sp.id==='tr_motoro_ray').map(e=>({ny:e.ny,floor:__S._floorNy})));
ok('P5 stingrays stay on the bottom',rays.length===2&&rays.every(r=>r.ny>r.floor-0.08),JSON.stringify(rays));
const aro=await p.evaluate(()=>{const sp=SPECIES.find(s=>s.id==='tr_silver_arowana');return __compat(sp).reasons.map(r=>r.level+':'+r.text).join(' | ')});
ok('P6 adding a silver arowana warns that the tank is too small',/수조가 작음/.test(aro),aro.slice(0,120));
ok('no page errors',errs.length===0,errs.join(' | '));
console.log(R.join('\n'));await b.close();})();
