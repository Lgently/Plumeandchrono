const { chromium } = require('playwright');
// Browser test for the welcome guide (v=20261120p) and the English default. Run from the repository root:
//   node tests/welcome_test.js            (tests the site in the repository root)
//   SHOTS=<folder> node tests/welcome_test.js   (also saves screenshots of the card)
// Needs Playwright with Chromium. Prints PASS / FAIL per check, then DONE.
const path = require('path'), fs = require('fs'), os = require('os'), http = require('http');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const SHOTS = process.env.SHOTS || '';
const ok = (n, c, x) => console.log((c ? 'PASS ' : 'FAIL ') + n + (x !== undefined ? ' ' + x : ''));
// Served over http://127.0.0.1 so localStorage survives the reload of a practice-language change.
const server = http.createServer((req, res) => {
  const f = path.join(dir, req.url.split('?')[0] === '/' ? 'index.html' : req.url.split('?')[0].replace(/\.\./g, ''));
  fs.readFile(f, (e, d) => { if (e) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript' }[path.extname(f)] || 'text/plain' }); res.end(d); });
});
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const url = 'http://127.0.0.1:' + server.address().port + '/';
  const b = await chromium.launch();
  const open = async (w = 1024, seed = {}, opt = {}) => {
    const ctx = await b.newContext(Object.assign({ viewport: { width: w, height: 800 }, hasTouch: w < 900, isMobile: w < 600 }, opt));
    seed = Object.assign({ pc_tips_off: 'true' }, seed);   // the help veil is modal: keep it out of the welcome-card tests
    await ctx.addInitScript((seed) => { if (!sessionStorage.getItem('s')) { sessionStorage.setItem('s', '1'); for (const k in seed) localStorage.setItem(k, seed[k]); } }, seed);
    const p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
    await p.goto(url); await p.waitForTimeout(350); p.early = await p.evaluate(() => !document.getElementById('welcomeSheet').hidden);
    await p.waitForTimeout(2900); p.ctx = ctx; return p;   // the card waits 1.5 s, then fades in over about 1.3 s (v=20261120u)
  };
  const shown = (p) => p.evaluate(() => !document.getElementById('welcomeSheet').hidden);
  const text = (p) => p.evaluate(() => document.getElementById('welcomeSheet').textContent);

  // ---------- first visit: English everywhere, card open ----------
  let p = await open();
  ok('first visit: interface in English', await p.evaluate(() => document.documentElement.lang === 'en'));
  ok('first visit: practice in English', await p.evaluate(() => PC_BANK.active === 'en' && JSON.parse(localStorage.getItem('pc_plang')) === 'en'));
  ok('first visit: card not shown right away (waits 1.5 s)', p.early === false);
  ok('first visit: welcome card opens', await shown(p));
  ok('card shows the header keycap logo, not the old mark', await p.evaluate(() => { const b = document.querySelector('#welcomeSheet .w-brand'); return !b.querySelector('.pc-mark') && b.querySelectorAll('.lk').length === 12 && /Plume & Chrono/.test(b.textContent); }));
  ok('footer shows the keycap logo, not the old mark', await p.evaluate(() => { const b = document.querySelector('.colo-brand'); return !b.querySelector('.pc-mark') && b.querySelectorAll('.lk').length === 12 && /Plume & Chrono/.test(b.textContent); }));
  ok('card has the beta tag, both steps, the test note and the CTA', await p.evaluate(() => { const s = document.getElementById('welcomeSheet').textContent;
    return /Public Beta · Testing Version/.test(s) && !/Choose the language/.test(s) && /1\. Choose your current level/.test(s) && /Give my feedback/.test(s) && /Start practicing →/.test(s); }));
  ok('no practice-language buttons (English only)', await p.evaluate(() => !document.querySelector('[data-wpl]')));
  ok('levels A1, A2, B1, B2, Advanced', await p.evaluate(() => [...document.querySelectorAll('[data-wlv]')].map(b => b.textContent).join(',')) === 'A1,A2,B1,B2,Advanced');
  ok('focus starts inside the card', await p.evaluate(() => document.getElementById('welcomeSheet').contains(document.activeElement)));
  for (let i = 0; i < 14; i++) await p.keyboard.press('Tab');
  ok('Tab keeps the focus inside the card', await p.evaluate(() => document.getElementById('welcomeSheet').contains(document.activeElement)));
  // interface language from the card, synced with the header
  await p.click('[data-wlang=es]'); await p.waitForTimeout(150);
  ok('card ES button switches the interface', await p.evaluate(() => document.documentElement.lang === 'es' && JSON.parse(localStorage.getItem('pc_lang')) === 'es' && document.getElementById('langES').getAttribute('aria-pressed') === 'true'));
  let s = await text(p);
  ok('card texts only in Spanish', /Beta pública/.test(s) && /1\. Elige tu nivel actual/.test(s) && /Dar mi opinión/.test(s) && /Empezar a practicar/.test(s) && !/Choose|Choisissez|Testing Version|Version de test/.test(s), s.replace(/\s+/g, ' '));
  await p.click('[data-wlang=fr]'); await p.waitForTimeout(150);
  s = await text(p);
  ok('card texts only in French', /Bêta publique/.test(s) && /1\. Choisissez votre niveau actuel/.test(s) && /Donner mon avis/.test(s) && /Commencer à pratiquer/.test(s) && !/Choose|Elige|Testing Version|Versión de prueba/.test(s), s.replace(/\s+/g, ' '));
  ok('no curly double quotes in the card', !/[“”]/.test(s));
  // level only (same practice language): applied without reload
  await p.click('[data-wlv=B1]'); await p.click('#wStart'); await p.waitForTimeout(250);
  ok('CTA closes the card', !(await shown(p)));
  ok('CTA stores pc_onboarding_done = "1"', await p.evaluate(() => localStorage.getItem('pc_onboarding_done') === '1'));
  ok('CTA applies the level to the app', await p.evaluate(() => JSON.parse(localStorage.getItem('pc_level')) === 'B1' && document.querySelector('#levelBar .lvl[data-level=B1]').getAttribute('aria-pressed') === 'true'));
  ok('Sprint text is B1', await p.evaluate(() => /B1/.test(document.getElementById('srcMeta').textContent)), await p.evaluate(() => document.getElementById('srcMeta').textContent));
  ok('focus back on the Sprint start button', await p.evaluate(() => document.activeElement && document.activeElement.id === 'startBtn'));
  ok('page scroll unlocked after close', await p.evaluate(() => !document.documentElement.classList.contains('w-lock')));
  ok('no page errors (first visit)', p.errs.length === 0, JSON.stringify(p.errs));
  // later visit: no card; Guide reopens it with the current choices
  await p.reload(); await p.waitForTimeout(2900);
  ok('later visit: card stays closed', !(await shown(p)));
  ok('later visit: French interface kept', await p.evaluate(() => document.documentElement.lang === 'fr'));
  await p.click('#guideBtn'); await p.waitForTimeout(1400);
  ok('Guide button reopens the card', await shown(p));
  ok('reopened card shows the current level', await p.evaluate(() => document.querySelector('[data-wlv=B1]').getAttribute('aria-pressed') === 'true'));
  // Escape applies the current choice
  await p.click('[data-wlv=A2]');
  await p.keyboard.press('Escape'); await p.waitForTimeout(400);
  ok('Escape applies level A2', await p.evaluate(() => JSON.parse(localStorage.getItem('pc_level')) === 'A2'));
  ok('card closed after the reload', !(await shown(p)));
  ok('no page errors (guide)', p.errs.length === 0, JSON.stringify(p.errs));
  await p.ctx.close();

  // ---------- a learner from before (progress, old French exercise id) now gets the English practice ----------
  p = await open(1024, { pc_ex_id: JSON.stringify('fr_sp_a1_01'), pc_runs: JSON.stringify([]) });
  ok('returning learner without pc_plang gets English practice', await p.evaluate(() => PC_BANK.active === 'en'));
  ok('returning learner sees the card once, with no practice step', await shown(p) && await p.evaluate(() => !document.querySelector('[data-wpl]')));
  await p.ctx.close();
  // ---------- an old saved practice choice (es) falls back to English; the interface choice is kept ----------
  p = await open(1024, { pc_plang: JSON.stringify('es'), pc_lang: JSON.stringify('fr'), pc_onboarding_done: '1' });
  ok('old pc_plang es -> English practice; pc_lang fr respected', await p.evaluate(() => PC_BANK.active === 'en' && document.documentElement.lang === 'fr'));
  ok('no card when pc_onboarding_done = "1"', !(await shown(p)));
  await p.ctx.close();
  // ---------- weekly reminder (v=20261202a): the card comes back 7 days after it was last closed ----------
  const DAY = 24 * 60 * 60 * 1000;
  p = await open(1024, { pc_onboarding_done: '1' });
  ok('old "1" without pc_onboarding_at: no card, clock starts now', !(await shown(p)) && await p.evaluate(() => Math.abs(Date.now() - Number(localStorage.getItem('pc_onboarding_at'))) < 60000));
  await p.ctx.close();
  p = await open(1024, { pc_onboarding_done: '1', pc_onboarding_at: String(Date.now() - 2 * DAY) });
  ok('closed 2 days ago: no card', !(await shown(p)));
  await p.ctx.close();
  p = await open(1024, { pc_onboarding_done: '1', pc_onboarding_at: String(Date.now() - 8 * DAY) });
  ok('closed 8 days ago: the card opens again', await shown(p));
  await p.evaluate(() => document.getElementById('wStart').click()); await p.waitForTimeout(200);
  ok('closing it again restarts the week', !(await shown(p)) && await p.evaluate(() => localStorage.getItem('pc_onboarding_done') === '1' && Date.now() - Number(localStorage.getItem('pc_onboarding_at')) < 60000));
  await p.ctx.close();
  p = await open(1024, { pc_onboarding_done: '1', pc_onboarding_at: String(Date.now() + 3 * DAY) });
  ok('a time in the future (clock moved back): no card, clock restarts', !(await shown(p)) && await p.evaluate(() => Number(localStorage.getItem('pc_onboarding_at')) <= Date.now()));
  await p.ctx.close();

  // ---------- the whole card is visible without scrolling inside it (v=20261120p, Seba): phones from 320 x 568 to tablets ----------
  for (const [w, h] of [[320, 568], [360, 640], [412, 780], [800, 1280], [1280, 800], [1280, 620], [1024, 600]]) for (const ui of ['en', 'es', 'fr']) {
    p = await open(w, { pc_lang: JSON.stringify(ui) }, { viewport: { width: w, height: h } }); await p.waitForTimeout(500);
    const m = await p.evaluate(() => { const c = document.querySelector('#welcomeSheet .sheet'), r = c.getBoundingClientRect(); return { sh: c.scrollHeight, ch: c.clientHeight, top: Math.round(r.top), bottom: Math.round(r.bottom), vh: innerHeight }; });
    ok(`${w} x ${h} ui-${ui}: whole card visible, no scroll inside`, m.sh <= m.ch + 1 && m.top >= 0 && m.bottom <= m.vh, JSON.stringify(m));
    await p.ctx.close();
  }

  // ---------- phones and tablets: no side scroll, nothing cut, CTA reachable ----------
  for (const w of [320, 360, 412, 601, 800, 1280]) for (const ui of ['en', 'es', 'fr']) {
    p = await open(w, { pc_lang: JSON.stringify(ui) });
    const m = await p.evaluate(() => {
      const card = document.querySelector('#welcomeSheet .sheet'), r = card.getBoundingClientRect(), vw = document.documentElement.clientWidth;
      const cut = [...card.querySelectorAll('button')].filter(x => { const q = x.getBoundingClientRect(); return q.left < r.left - 1 || q.right > r.right + 1 || x.scrollWidth > x.clientWidth + 1; }).map(x => x.textContent);
      return { sw: document.documentElement.scrollWidth, vw, inside: r.left >= 0 && r.right <= vw, cut, cardSw: card.scrollWidth - card.clientWidth, h: Math.round(r.height), vh: innerHeight };
    });
    ok(`${w} px ui-${ui}: no side scroll, no cut buttons`, m.sw <= m.vw && m.inside && !m.cut.length && m.cardSw <= 0, JSON.stringify(m));
    await p.evaluate(() => document.getElementById('wStart').scrollIntoView({ block: 'nearest' }));
    const go = await p.evaluate(() => { const r = document.getElementById('wStart').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight && r.height >= 44; });
    ok(`${w} px ui-${ui}: CTA reachable, 44 px or taller`, go);
    if (SHOTS && (w === 360 || w === 1280 || (w === 800 && ui === 'es'))) { fs.mkdirSync(SHOTS, { recursive: true }); await p.evaluate(() => { const c = document.querySelector('#welcomeSheet .sheet'); c.scrollTop = 0; }); await p.screenshot({ path: path.join(SHOTS, `bienvenida-${w}-${ui}.png`) }); }
    ok(`${w} px ui-${ui}: no page errors`, p.errs.length === 0, JSON.stringify(p.errs));
    await p.ctx.close();
  }
  // ---------- waitlist redirect: /?from=training-kit | exam-prep ----------
  const fromVisit = async (q, seed, lg) => {
    const ctx = await b.newContext({ viewport: { width: 1024, height: 800 }, locale: lg || 'en-US' });
    await ctx.addInitScript((seed) => { if (!sessionStorage.getItem('s')) { sessionStorage.setItem('s', '1'); for (const k in seed) localStorage.setItem(k, seed[k]); } }, seed || {});
    const pg = await ctx.newPage(); pg.errs = []; pg.on('pageerror', e => pg.errs.push(e.message));
    await pg.goto(url + q); await pg.waitForTimeout(3200); pg.ctx = ctx; return pg;
  };
  p = await fromVisit('?from=training-kit', { pc_onboarding_done: '1', pc_onboarding_at: String(Date.now()) });
  s = await text(p);
  ok('from=training-kit: card opens even if closed before', await shown(p));
  ok('from=training-kit: thank-you block with the product name', /Thank you, you are on the list!/.test(s) && /when Plume Training Kit is ready/.test(s) && /free practice/.test(s), s.replace(/\s+/g, ' ').slice(0, 300));
  ok('from=training-kit: parameter removed from the address bar', await p.evaluate(() => location.search === ''));
  ok('from=training-kit: no page errors', p.errs.length === 0, JSON.stringify(p.errs));
  await p.click('#wStart'); await p.reload(); await p.waitForTimeout(3200);
  ok('reload after closing: no card, no thank-you', !(await shown(p)));
  await p.ctx.close();
  p = await fromVisit('?from=exam-prep');
  ok('from=exam-prep: names Plume Exam Prep', /when Plume Exam Prep is ready/.test(await text(p)));
  await p.ctx.close();
  p = await fromVisit('?from=exam-prep', { pc_lang: JSON.stringify('fr') });
  s = await text(p);
  ok('from=exam-prep in French: texts in French', /Merci, vous êtes sur la liste/.test(s) && /Plume Exam Prep sera prêt/.test(s), s.replace(/\s+/g, ' ').slice(0, 200));
  await p.ctx.close();
  p = await fromVisit('?from=es_cualquiera', { pc_onboarding_done: '1', pc_onboarding_at: String(Date.now()) });
  ok('unknown from value: no card, no thank-you, parameter removed', !(await shown(p)) && await p.evaluate(() => location.search === ''));
  await p.ctx.close();

  await b.close(); server.close();
  console.log('DONE');
})();
