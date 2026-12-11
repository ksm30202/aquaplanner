// species pages: every page in three languages renders, links resolve, head tags are right, and its button opens the simulator on that animal
// node fishtest.js <repo>
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright'); const repo = process.argv[2];
const SLUGS = { tr_neon: 'neon-tetra', tr_cardinal: 'cardinal-tetra', tr_guppy: 'guppy', tr_cory_panda: 'panda-corydoras', tr_cory_sterbai: 'sterbai-corydoras', tr_otocinclus: 'otocinclus', tr_betta: 'betta', tr_platy: 'platy', tr_zebra_danio: 'zebra-danio', tr_angelfish: 'angelfish', tr_honey_gourami: 'honey-gourami', sh_cherry: 'cherry-shrimp', tr_harlequin: 'harlequin-rasbora', tr_ember: 'ember-tetra', tr_rummynose: 'rummynose-tetra', tr_kuhli: 'kuhli-loach', tr_ancistrus: 'bristlenose-pleco', tr_cherry_barb: 'cherry-barb', tr_pygmy_cory: 'pygmy-corydoras', tr_dwarf_gourami: 'dwarf-gourami', tr_white_cloud: 'white-cloud-minnow', tr_ramirezi: 'german-blue-ram', sh_amano: 'amano-shrimp', tr_goldfish: 'oranda-goldfish', tr_black_neon: 'black-neon-tetra', tr_endlers_guppy: 'endlers-livebearer', tr_black_molly: 'black-molly', tr_tiger_barb: 'tiger-barb', tr_pea_puffer: 'pea-puffer', tr_swordtail: 'swordtail', tr_serpae: 'serpae-tetra', sh_cpo: 'cpo-crayfish', tr_discus: 'discus', tr_chili_rasbora: 'chili-rasbora', tr_lemon_tetra: 'lemon-tetra', tr_glowlight: 'glowlight-tetra' };
const SOLO = new Set(['tr_pea_puffer', 'tr_discus']);   // r243: no popular species shares their tank comfortably — the page says so instead of listing mates
(async () => { const b = await chromium.launch(); const R = []; const ok = (n, c, i = '') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  const sm = fs.readFileSync(path.join(repo, 'sitemap.xml'), 'utf8');
  for (const lang of ['ko', 'en', 'ja']) { const dir = lang === 'ko' ? '' : lang + '/';
    const c = await b.newContext({ viewport: { width: 390, height: 844 } }); await c.addInitScript(() => { localStorage.setItem('aq_hint_off', '1'); localStorage.setItem('aq_autosave', '0'); });
    const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    const bad = { render: [], links: [], head: [], img: [], text: [], cta: [] };
    for (const [id, slug] of Object.entries(SLUGS)) { const file = `fish-${slug}.html`, fp = path.join(repo, dir, file);
      if (!fs.existsSync(fp)) { bad.render.push(file + ' missing'); continue; }
      await p.goto('file://' + fp); await p.waitForTimeout(250);
      const d = await p.evaluate(() => ({ lang: document.documentElement.lang, h1: document.querySelector('h1')?.textContent || '', wide: document.documentElement.scrollWidth > innerWidth + 1, h2: document.querySelectorAll('main h2').length, refs: !!document.querySelector('#refs') && !!document.querySelector('a[href="about.html#sources"]'),
        img: (() => { const i = document.querySelector('figure.ph img'); return i && i.complete && i.naturalWidth > 0; })(), rows: document.querySelectorAll('.ft tbody tr').length, good: document.querySelectorAll('main h2')[6]?.nextElementSibling?.nextElementSibling?.querySelectorAll('li').length || 0,
        hrefs: [...document.querySelectorAll('a[href]')].map(a => a.getAttribute('href')), canon: document.querySelector('link[rel=canonical]')?.href, alts: [...document.querySelectorAll('link[rel=alternate][hreflang]')].map(a => a.hreflang + '=' + a.href),
        ld: (() => { try { return JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent).headline; } catch (e) { return null; } })(), title: document.title, desc: document.querySelector('meta[name=description]')?.content || '', cta: document.querySelector('a.cta')?.getAttribute('href') || '',
        text: document.querySelector('main').innerText }));
      if (d.lang !== lang || !d.h1 || d.wide || d.h2 !== 9 || !d.refs || d.rows !== 5 || (SOLO.has(id) ? d.good !== 0 : d.good < 4)) bad.render.push(file + JSON.stringify([d.lang, d.wide, d.h2, d.rows, d.good]));
      if (!d.img) bad.img.push(file);
      if (/undefined|NaN|\[object|\$\{/.test(d.text) || d.text.length < 900) bad.text.push(file + ' ' + d.text.length);
      for (const h of d.hrefs) { if (/^(https?:|mailto:|#)/.test(h)) continue; const [f, hash] = h.split('?')[0].split('#'); const target = path.resolve(path.dirname(fp), f || file);
        if (!fs.existsSync(target)) bad.links.push(file + ' → ' + h); else if (hash && /guide\.html$/.test(f) && !fs.readFileSync(target, 'utf8').includes(`id="${hash}"`)) bad.links.push(file + ' → ' + h); }
      const url = `https://sujoda.kr/${dir}${file}`;
      if (d.canon !== url || d.alts.length < 3 || !['ko', 'en', 'ja'].every(l => d.alts.includes(`${l}=https://sujoda.kr/${l === 'ko' ? '' : l + '/'}${file}`)) || d.ld !== d.h1 || !d.title.includes(d.h1.split(/ 키우기| care guide|の飼い方/)[0]) || d.desc.length < 60 || !sm.includes(`<loc>${url}</loc>`)) bad.head.push(file + JSON.stringify([d.canon, d.alts.length, d.ld]));
      if (!d.cta.includes('fish=' + id)) bad.cta.push(file + ' ' + d.cta);
    }
    ok(`${lang}: all 36 pages render in their language with nine sections (lifespan and mistakes after care, references last), a five-row tank table and tank mates, no sideways scroll`, !bad.render.length, bad.render.join(' | '));
    ok(`${lang}: every picture loads`, !bad.img.length, bad.img.join(' '));
    ok(`${lang}: the text is filled in (no placeholders, not thin)`, !bad.text.length, bad.text.join(' '));
    ok(`${lang}: every link on every page leads to a file (and guide anchors exist)`, !bad.links.length, bad.links.slice(0, 5).join(' | '));
    ok(`${lang}: canonical, three hreflang links, structured data, title, description and sitemap entry are right`, !bad.head.length, bad.head.slice(0, 3).join(' | '));
    ok(`${lang}: each page's button points at its own animal`, !bad.cta.length, bad.cta.join(' | '));
    // the button opens the simulator on that animal and leaves the tank alone
    for (const id of ['tr_neon', 'sh_cherry', 'tr_betta']) {
      await p.goto('file://' + path.join(repo, dir, `fish-${SLUGS[id]}.html`)); await p.waitForTimeout(200); const h1 = await p.locator('h1').textContent();
      await p.locator('a.cta').first().click(); await p.waitForTimeout(1500);
      const s = await p.evaluate(() => ({ open: document.getElementById('detailModal')?.classList.contains('open'), title: document.getElementById('detailModalTitle')?.textContent || '', q: location.search, lang: document.documentElement.lang, intro: !!document.querySelector('.intro-overlay:not([hidden]), #introOverlay:not([hidden])'), saved: localStorage.getItem('aquarium_sim_save_v2') }));
      const nm = h1.split(/ 키우기| care guide|の飼い方/)[0].replace(/^풀레드 |^Full Red |^フルレッド/, '');
      ok(`${lang} ${id}: the button opens the simulator in ${lang} with that animal's details, the address is tidied and nothing is saved or added`, s.open && s.title.toLowerCase().includes(nm.toLowerCase().slice(0, 4)) && !/fish=/.test(s.q) && s.lang.slice(0, 2) === lang && !s.saved, JSON.stringify(s));
    }
    await p.goto('file://' + path.join(repo, 'index.html') + '?lang=' + lang + '&fish=no_such_fish'); await p.waitForTimeout(1200);
    ok(`${lang}: an unknown animal in the link is ignored`, await p.evaluate(() => !document.getElementById('detailModal').classList.contains('open')));
    // guide cards link to the pages
    await p.goto('file://' + path.join(repo, dir, 'guide.html')); await p.waitForTimeout(400);
    const g = await p.evaluate(() => [...document.querySelectorAll('.card .more a')].map(a => [a.closest('article').id, a.getAttribute('href')]));
    ok(`${lang}: the 36 guide cards link to their pages, each to its own`, g.length === 36 && g.every(([id, h]) => h === `fish-${SLUGS[id]}.html`), JSON.stringify(g).slice(0, 200));
    ok(`${lang}: no page errors`, !errs.length, errs.slice(0, 3).join('|')); await c.close();
  }
  console.log(R.join('\n')); await b.close(); })();
