const { chromium } = require('playwright'); const fs=require('fs');
const SP=process.argv[2]; const tank='data:image/png;base64,'+fs.readFileSync(SP+'/tank.png').toString('base64');
const logo='data:image/svg+xml;base64,'+fs.readFileSync('/home/user/aquaplanner/img/logo.svg').toString('base64');
const T={ko:['수조다','수조(어항)를 다 담다','어항 레이아웃 & 물고기 생태 시뮬레이터','수초·유목 배치 · 합사 궁합 · 수질 변화 · 장비 계산',"'Noto Sans CJK KR'"],
en:['Sujoda','Your whole aquarium, planned in one place','Aquarium layout & fish ecosystem simulator','Plants & hardscape · compatibility · water chemistry · equipment',"'Noto Sans CJK KR'"],
ja:['スジョダ','水槽をまるごと、ひとつに','水槽レイアウト & 生態シミュレーター','水草・流木の配置 · 混泳相性 · 水質変化 · 機材計算',"'Noto Sans CJK JP'"]};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:630}});
for(const [l,[name,tag,title,feat,font]] of Object.entries(T)){
await p.setContent(`<html><body style="margin:0;width:1200px;height:630px;overflow:hidden;font-family:${font},sans-serif;background:radial-gradient(circle at 75% 40%,#0c3550 0%,#061427 55%,#040914 100%);color:#e8eef6;position:relative">
<img src="${tank}" style="position:absolute;right:-30px;top:70px;width:690px;border-radius:22px;box-shadow:0 20px 60px rgba(0,0,0,.6)">
<div style="position:absolute;left:64px;top:84px;width:480px">
<div style="display:flex;align-items:center;gap:20px"><img src="${logo}" style="width:104px;height:104px"><div>
<div style="font-size:${l==='en'?66:72}px;font-weight:900;letter-spacing:-1px;line-height:1">${name}</div>
${l==='ko'?'<div style="font-size:24px;color:#5eead4;font-weight:700;margin-top:8px">Sujoda</div>':l==='ja'?'<div style="font-size:24px;color:#5eead4;font-weight:700;margin-top:8px">Sujoda · 수조다</div>':'<div style="font-size:24px;color:#5eead4;font-weight:700;margin-top:8px">수조다</div>'}</div></div>
<div style="margin-top:40px;font-size:32px;font-weight:800;line-height:1.3">${tag}</div>
<div style="margin-top:14px;font-size:24px;color:#bae6fd;line-height:1.4">${title}</div>
<div style="margin-top:22px;font-size:19px;color:#94a3b8;line-height:1.5">${feat}</div>
<div style="margin-top:46px;display:inline-block;padding:10px 22px;border-radius:999px;background:#0e7490;font-size:24px;font-weight:800;color:#fff">sujoda.kr</div>
</div></body></html>`);
await p.waitForTimeout(300);
await p.screenshot({path:`/home/user/aquaplanner/img/og-${l}.jpg`,type:'jpeg',quality:86});}
await b.close();})();
