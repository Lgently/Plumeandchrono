const { chromium } = require('playwright');
// Browser test for the Sprint results list "Keep in mind" / "A tener en cuenta" / "À garder en tête" (v=20261120q)
// and the feedback ask from the 1st result. Run from the repository root: node tests/fixes_test.js
// Needs Playwright with Chromium. Prints PASS / FAIL per check, then DONE.
const path = require('path');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const serve = require('./serve');   // http://127.0.0.1, not file:// (see serve.js)
let url, srv;
const ok = (n, c, x) => console.log((c ? 'PASS ' : 'FAIL ') + n + (x !== undefined ? ' ' + x : ''));
(async () => {
  srv = await serve(dir); url = srv.url;
  const b = await chromium.launch();
  const open = async (pl, ui, w = 1024) => {
    const ctx = await b.newContext({ viewport: { width: w, height: 900 } });
    await ctx.addInitScript(([pl, ui]) => { localStorage.setItem('pc_onboarding_done', '1'); localStorage.setItem('pc_lang', JSON.stringify(ui)); localStorage.setItem('pc_plang', JSON.stringify(pl)); }, [pl, ui]);
    const p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
    await p.goto(url); await p.waitForTimeout(350); p.ctx = ctx; return p;
  };
  // Types `mutate(model)` into the Sprint field, then finishes the run with the Finish button.
  const run = async (p, mutate) => {
    const model = await p.evaluate(() => [...document.querySelectorAll('#source span')].map(s => s.textContent).join(''));
    const typed = mutate(model);
    await p.evaluate((v) => { const f = document.getElementById('field'); f.focus(); f.value = v; f.dispatchEvent(new Event('input', { bubbles: true })); }, typed);
    await p.waitForTimeout(200);
    await p.evaluate(() => { const b = document.getElementById('finishBtn'); if (!b.hidden) b.click(); });
    await p.waitForTimeout(300);
    return { model, typed };
  };
  const fixes = (p) => p.evaluate(() => [...document.querySelectorAll('.fix-list li')].map(li => ({ got: li.querySelector('.fix-got').textContent, want: li.querySelector('.fix-want').textContent, why: li.querySelector('.fix-why').textContent })));

  // ---------- French practice, Spanish interface: accent, capital, missing word ----------
  let p = await open('fr', 'es');
  let m = await run(p, (t) => {
    const w = t.split(' '); const k = w.findIndex(x => /[éèàêç]/.test(x));
    if (k !== -1) w[k] = w[k].normalize('NFD').replace(/[̀-ͯ]/g, '');
    w[0] = w[0].toLowerCase();
    return w.join(' ');
  });
  let f = await fixes(p);
  ok('fr/ui-es: results open', await p.evaluate(() => !document.getElementById('resultsView').hidden));
  ok('fr/ui-es: title "A tener en cuenta"', await p.evaluate(() => (document.getElementById('rvFixT') || {}).textContent === 'A tener en cuenta'));
  ok('fr/ui-es: an accent item names the accented letter', f.some(x => /^lleva acento: [éèàêç]$/.test(x.why) && x.got.normalize('NFD').replace(/[̀-ͯ]/g, '') === x.want.normalize('NFD').replace(/[̀-ͯ]/g, '')), JSON.stringify(f));
  ok('fr/ui-es: a capital-letter item', f.some(x => x.why === 'mayúscula o minúscula'), JSON.stringify(f));
  ok('fr/ui-es: at most 5 items, right form differs from what was typed', f.length >= 2 && f.length <= 5 && f.every(x => x.got !== x.want), JSON.stringify(f));
  ok('fr/ui-es: no curly quotes', !/[“”]/.test(JSON.stringify(f)));
  await p.click('#rvGoNo'); await p.waitForTimeout(150);
  ok('fr/ui-es: feedback ask from the 1st result', await p.evaluate(() => !!document.getElementById('rvNudge') && JSON.parse(localStorage.getItem('pc_results')) === 1));
  ok('fr/ui-es: no page errors', p.errs.length === 0, JSON.stringify(p.errs));
  await p.ctx.close();

  // ---------- English practice, French interface: missing word + spelling ----------
  p = await open('en', 'fr');
  m = await run(p, (t) => { const w = t.split(' '); w.splice(3, 1); w[6] = w[6].split('').reverse().join(''); return w.join(' '); });
  f = await fixes(p);
  ok('en/ui-fr: title "À garder en tête"', await p.evaluate(() => (document.getElementById('rvFixT') || {}).textContent === 'À garder en tête'));
  ok('en/ui-fr: a missing-word item or a spelling item', f.some(x => x.why === 'mot oublié' || x.why === 'vérifiez l’orthographe'), JSON.stringify(f));
  ok('en/ui-fr: no page errors', p.errs.length === 0, JSON.stringify(p.errs));
  await p.ctx.close();

  // ---------- a perfect copy: no list ----------
  p = await open('es', 'en');
  await run(p, (t) => t);
  ok('perfect copy: no "Keep in mind" list', await p.evaluate(() => !document.querySelector('.fixes')));
  ok('perfect copy: no page errors', p.errs.length === 0, JSON.stringify(p.errs));
  await p.ctx.close();

  // ---------- phone: list fits, no side scroll ----------
  p = await open('fr', 'fr', 360);
  await run(p, (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, ''));
  const lay = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, n: document.querySelectorAll('.fix-list li').length }));
  ok('360 px: list shown, no side scroll', lay.n >= 1 && lay.n <= 5 && lay.sw <= 360, JSON.stringify(lay));
  await p.ctx.close();
  await b.close(); srv.close();
  console.log('DONE');
})();
