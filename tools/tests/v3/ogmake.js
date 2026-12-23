// share images (1200x630) from the live photo-look tank: node ogmake.js  → img/og-{ko,en,ja}.jpg
const { chromium } = require('playwright'); const attach = require('./serve.js'); const fs = require('fs'); const R = '/home/user/aquaplanner/';
const T = { ko: ['수조다', 'Sujoda', '수조(어항)를 다 담다', '어항 레이아웃 & 물고기 생태 시뮬레이터', '수초·유목 배치 · 합사 궁합 · 수질 변화 · 3D 보기'],
  en: ['Sujoda', '수조다', 'Your whole aquarium, planned in one place', 'Aquarium layout & fish ecosystem simulator', 'Plants & hardscape · compatibility · water chemistry · 3D view'],
  ja: ['スジョダ', 'Sujoda · 수조다', '水槽をまるごと、ひとつに', '水槽レイアウト & 生態シミュレーター', '水草・流木の配置 · 混泳相性 · 水質変化 · 3D表示'] };
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1280, height: 860 }, deviceScaleFactor: 2, locale: 'ko-KR', colorScheme: 'dark' }); await attach(ctx);
  const p = await ctx.newPage(); await p.goto('http://sj.test/'); await p.waitForTimeout(1200); await p.evaluate(() => { document.documentElement.dataset.theme = 'dark'; window.__SJ.applySetupPreset(new URLSearchParams(location.search).get('p') || 'intermediate', true); }); await p.waitForTimeout(6000);
  const src = await p.evaluate(() => { const c = document.getElementById('aquariumCanvas'), S = window.__SJ, t = S.get2DTankBounds(c), o = document.createElement('canvas'), m = t.h * 0.0; const y0 = Math.max(0, t.y - t.h * 0.035), h = t.y + t.h - y0; o.width = t.w; o.height = h; o.getContext('2d').drawImage(c, t.x, y0, t.w, h, 0, 0, t.w, h); return { u: o.toDataURL('image/png'), w: t.w, h }; });
  console.log('tank px', src.w | 0, src.h | 0); fs.writeFileSync('ux/ogtank.png', Buffer.from(src.u.split(',')[1], 'base64'));
  const logo = 'data:image/svg+xml;base64,' + fs.readFileSync(R + 'img/logo.svg').toString('base64');
  const q = await b.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  for (const [l, [a, s, h, d, e]] of Object.entries(T)) {
    await q.setContent(`<html lang="${l}"><style>*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;background:radial-gradient(900px 640px at 78% 40%,#0c3140,#05101c 72%);font-family:system-ui,'Noto Sans KR','Noto Sans JP','Noto Sans CJK KR',sans-serif;color:#f1f6fc;position:relative;overflow:hidden}
      .t{position:absolute;right:40px;top:50%;transform:translateY(-50%);height:530px;width:640px;border-radius:14px;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,.6),0 0 0 1px rgba(160,215,235,.35)}.t img{width:100%;height:100%;object-fit:cover;object-position:50% 60%;display:block}
      .l{position:absolute;left:56px;top:50%;transform:translateY(-50%);width:430px}.b{display:flex;gap:18px;align-items:center}.b img{width:92px;height:92px;border-radius:20px}.n{font-size:${l === 'ko' ? 68 : 58}px;font-weight:800;line-height:1.1;letter-spacing:-.01em;white-space:nowrap}.s{color:#5eead4;font-weight:700;font-size:23px;margin-top:4px}
      h1{font-size:32px;line-height:1.3;margin-top:36px;word-break:keep-all}.d{font-size:21px;color:#bae6fd;margin-top:12px;line-height:1.4;word-break:keep-all}.e{font-size:17px;color:#a3b4c8;margin-top:14px;line-height:1.5;word-break:keep-all}.u{display:inline-block;margin-top:28px;background:#0e7490;border-radius:999px;padding:9px 22px;font-weight:700;font-size:24px}</style>
      <div class="l"><div class="b"><img src="${logo}"><div><div class="n">${a}</div><div class="s">${s}</div></div></div><h1>${h}</h1><div class="d">${d}</div><div class="e">${e}</div><div class="u">sujoda.kr</div></div><div class="t"><img src="${src.u}"></div>`);
    await q.waitForTimeout(400); await q.screenshot({ path: `${process.env.OUT || 'ux/'}og-${l}.jpg`, type: 'jpeg', quality: 86 }); }
  await b.close(); })();
