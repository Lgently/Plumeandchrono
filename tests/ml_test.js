const { chromium } = require('playwright');
// Browser test for the English practice sheet (English only since 2026-12-10; the fr / es checks were removed). Run from the repository root:
//   node tests/ml_test.js            (tests the site in the repository root)
//   node tests/ml_test.js <folder>   (tests another copy of the 5 files)
// Needs Playwright with Chromium. Prints PASS / FAIL per check, then DONE.
const path = require('path');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const ok = (n, c, x) => console.log((c ? 'PASS ' : 'FAIL ') + n + (x !== undefined ? ' ' + x : ''));
const serve = require('./serve');   // http://127.0.0.1, not file:// (see serve.js)
let url, srv;
(async () => {
  srv = await serve(dir); url = srv.url;
  const b = await chromium.launch();
  const open = async (pl, lang = 'en', w = 1024) => {
    const ctx = await b.newContext({ viewport: { width: w, height: 900 } });
    await ctx.addInitScript(([pl, lang]) => { localStorage.setItem('pc_onboarding_done', '1'); localStorage.setItem('pc_lang', JSON.stringify(lang)); if (pl) localStorage.setItem('pc_plang', JSON.stringify(pl)); }, [pl, lang]);
    const p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); p.on('console', m => { if (m.type() === 'warning' && /\[P&C\]/.test(m.text())) p.errs.push(m.text()); });
    await p.goto(url); await p.waitForTimeout(350); p.ctx = ctx; return p;
  };
  // ---------- header height: measured on the English-only header (no EN | ES | FR switch, no practice selector) ----------
  for (const [w, h] of [[360, 135], [412, 135], [601, 163], [800, 163], [1280, 165]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: 800 }, hasTouch: w < 900, isMobile: w < 600, reducedMotion: 'reduce' });
    await ctx.addInitScript(() => { localStorage.setItem('pc_onboarding_done', '1'); });
    const q = await ctx.newPage(); await q.goto(url); await q.waitForTimeout(350);
    const got = await q.evaluate(() => Math.round(document.querySelector('header.masthead').getBoundingClientRect().height));
    ok(`header ${w} px = ${h} px`, got === h, got);
    const lay = await q.evaluate(() => { const sel = document.getElementById('lvlSelect'), chips = document.querySelector('.lvl-opts');
      return { sel: getComputedStyle(sel).display !== 'none', chips: getComputedStyle(chips).display !== 'none', sw: document.documentElement.scrollWidth, tag: getComputedStyle(document.querySelector('.brand-tag')).display !== 'none' }; });
    ok(`levels at ${w} px: ${w <= 600 ? 'list' : 'chips'}, tagline ${w <= 600 ? 'hidden' : 'shown'}, no side scroll`,
      (w <= 600 ? lay.sel && !lay.chips && !lay.tag : !lay.sel && lay.chips && lay.tag) && lay.sw <= w, JSON.stringify(lay));
    const tabs = await q.evaluate(() => [...document.querySelectorAll('.tab')].map(t => { const r = t.getBoundingClientRect(); return [Math.round(r.top), Math.round(r.height)]; }));
    ok(`tabs at ${w} px: same top and height, one line`, tabs.every(x => x[0] === tabs[0][0] && x[1] === tabs[0][1]) && tabs[0][1] <= 46, JSON.stringify(tabs));
    await ctx.close();
  }
  // ---------- default: English, stored as pc_plang on the first load; no language selectors anywhere ----------
  let p = await open(null);
  ok('default practice = en', await p.evaluate(() => PC_BANK.active === 'en' && JSON.parse(localStorage.getItem('pc_plang')) === 'en'));
  ok('no language selectors (interface or practice)', await p.evaluate(() => !document.getElementById('plangBar') && !document.getElementById('langGroup') && !document.querySelector('[data-pcode], [data-lang]')));
  ok('only the English bank is loaded', await p.evaluate(() => Object.keys(PC_BANK.langs).join(',') === 'en'));
  ok('en: no special-key bar', await p.$$eval('#accents .key', e => e.length) === 0);
  ok('no errors en', p.errs.length === 0, JSON.stringify(p.errs));
  await p.ctx.close();
  // an old saved choice (fr / es) falls back to English without errors
  p = await open('fr', 'es');
  ok('old pc_plang fr / pc_lang es fall back to English', await p.evaluate(() => PC_BANK.active === 'en' && document.documentElement.lang === 'en'));
  ok('old choice: no errors', p.errs.length === 0, JSON.stringify(p.errs));
  await p.ctx.close();

  p = await open('en', 'en');
  ok('html lang of the practice text', await p.evaluate(() => [...document.querySelectorAll('[data-plang]')].every(e => e.lang === 'en-CA')));
  ok('source aria-label', await p.evaluate(() => document.getElementById('source').getAttribute('aria-label')) === 'Text to copy');
  ok('no key bar, label row hidden', await p.evaluate(() => { const a = document.getElementById('accents'); return getComputedStyle(a).display === 'none' && getComputedStyle(a.previousElementSibling).display === 'none'; }));
  ok('accent / space chips and Quebec button hidden', await p.evaluate(() => ['cAccent', 'cSpace', 'qcBtn'].every(id => getComputedStyle(document.getElementById(id)).display === 'none')));
  ok('intro names English', /English/.test(await p.textContent('[data-i18n=m1intro]')));
  ok('coach character', await p.evaluate(() => { const s = document.querySelector('#mimeCoach svg'); return !!s && s.dataset.char === 'en'; }));
  const src = await p.textContent('#source');
  await p.click('#field'); await p.keyboard.type(src.slice(0, 30), { delay: 0 });
  ok('exact copy = 100 % accuracy', await p.evaluate(() => document.getElementById('sAcc').textContent) === '100');
  await p.click('#restartBtn');
  await p.click('#field'); await p.keyboard.type(src.replace(/’/g, "'").slice(0, 80), { delay: 0 });
  ok("straight ' equals curly ’ (accuracy 100)", await p.evaluate(() => document.getElementById('sAcc').textContent) === '100');
  ok('no errors', p.errs.length === 0, JSON.stringify(p.errs));
  await p.ctx.close();

  p = await open('en', 'en', 1024);
  ok('mode II is called Written Expression', await p.evaluate(() => document.querySelector('#tab2 .lbl-long').textContent === 'Written Expression'));
  await p.ctx.close();
  // Phone: the level list changes the level like the chips, and is locked while a run is in progress
  p = await open('en', 'en', 360);
  await p.selectOption('#lvlSelect', 'A2');
  ok('phone list: level A2 chosen and saved', await p.evaluate(() => JSON.parse(localStorage.getItem('pc_level')) === 'A2'
    && document.querySelector('#levelBar [data-level=A2]').getAttribute('aria-pressed') === 'true'));
  await p.click('#field'); await p.keyboard.type('Th', { delay: 0 });
  ok('phone list: locked during a run', await p.evaluate(() => document.getElementById('lvlSelect').disabled));
  await p.ctx.close();

  // Sprint: a text with a curly apostrophe typed with the straight one is exact, so the run ends on its own
  p = await open('en', 'en');
  await p.click('#levelBar [data-level=A1]');
  const a1 = await p.textContent('#source');
  ok('en A1 sprint text has a curly apostrophe', /I’m/.test(a1));
  await p.evaluate(() => { const t = [...document.querySelectorAll('#source span')].map(s => s.textContent).join('').replace(/’/g, "'"); const f = document.getElementById('field'); f.focus(); f.value = t; f.dispatchEvent(new Event('input', { bubbles: true })); });
  await p.waitForTimeout(300);
  ok('en: exact text with straight apostrophes ends the Sprint', await p.evaluate(() => !document.getElementById('resultsView').hidden));
  await p.ctx.close();

  // Written Expression + Reading
  p = await open('en', 'en');
  await p.click('#tab2'); await p.waitForTimeout(200);
  await p.click('#m2startBtn'); await p.waitForTimeout(200);
  const prompt = await p.textContent('#m2prompt');
  const chips = await p.$$eval('#m2conns .chip b', e => e.map(x => x.textContent));
  const bank = await p.evaluate(() => PC_BANK.langs.en.connectors.map(x => x.word));
  ok('improv prompt in English', /[a-z]/i.test(prompt) && !/[éèêàç]/.test(prompt), prompt.slice(0, 50));
  ok('improv draws 2 connectors from the English bank', chips.length === 2 && chips.every(c => bank.includes(c)), chips.join(','));
  ok('improv key bar hidden', await p.evaluate(() => getComputedStyle(document.getElementById('m2accents')).display === 'none'));
  await p.click('#tab3'); await p.waitForTimeout(200);
  await p.click('#m3startBtn'); await p.waitForTimeout(200);
  ok('reading: text + 3 questions', (await p.textContent('#m3text')).length > 60 && (await p.$$eval('#m3qs .q-text', e => e.length)) === 3);
  ok('reading lang attr', await p.evaluate(() => document.getElementById('m3text').lang) === 'en-CA');
  ok('reading no errors', p.errs.length === 0, JSON.stringify(p.errs));
  await p.ctx.close();
  console.log('DONE');
  await b.close(); srv.close();
})();
