const { chromium } = require('playwright');
// Browser test for the interface languages (EN · ES · FR), independent of the practice language (FR · EN · ES).
// Run from the repository root:
//   node tests/i18n_test.js            (tests the site in the repository root)
//   node tests/i18n_test.js <folder>   (tests another copy of the 5 files)
//   SHOTS=<folder> node tests/i18n_test.js   (also saves screenshots of the main screens with the French interface)
// Needs Playwright with Chromium. Prints PASS / FAIL per check, then DONE.
const fs = require('fs'), path = require('path'), vm = require('vm');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const ok = (n, c, x) => console.log((c ? 'PASS ' : 'FAIL ') + n + (x !== undefined ? ' ' + x : ''));
const serve = require('./serve');   // http://127.0.0.1, not file:// (see serve.js)
let url, srv;
const SHOTS = process.env.SHOTS || '';

// Interface dictionaries, read from js/i18n.js without running the page
const src = fs.readFileSync(path.join(dir, 'js', 'i18n.js'), 'utf8');
const a = src.indexOf('const I18N = {'), b = src.indexOf('\n};', a);
const I18N = vm.runInNewContext('(' + src.slice(a + 13, b + 2) + ')', { LB: { MIN_ACC: 90 } });
const flat = (o, p = '') => Object.keys(o).reduce((r, k) => {
  const v = o[k];
  if (v && typeof v === 'object' && !Array.isArray(v)) Object.assign(r, flat(v, p + k + '.')); else r[p + k] = v;
  return r;
}, {});
const D = { en: flat(I18N.en), es: flat(I18N.es), fr: flat(I18N.fr) };
const strings = (l) => Object.values(D[l]).flatMap(v => Array.isArray(v) ? v : [v]).filter(v => typeof v === 'string');
// Strings of one interface that must never show up in another (long enough to be meaningful, not shared by both)
const leaks = (ui) => {
  const mine = new Set(strings(ui));
  return ['en', 'es', 'fr'].filter(l => l !== ui).flatMap(l => strings(l)).filter(s => s.length >= 8 && !mine.has(s));
};

(async () => {
  // ---------- dictionaries ----------
  for (const l of ['es', 'fr']) {
    const miss = Object.keys(D.en).filter(k => !(k in D[l])), extra = Object.keys(D[l]).filter(k => !(k in D.en));
    ok(`${l} dictionary has every key of en`, !miss.length && !extra.length, JSON.stringify({ miss, extra }));
    const kind = Object.keys(D.en).filter(k => typeof D.en[k] !== typeof D[l][k] || Array.isArray(D.en[k]) !== Array.isArray(D[l][k]) ||
      (Array.isArray(D.en[k]) && D.en[k].length !== D[l][k].length) || (typeof D.en[k] === 'function' && D.en[k].length !== D[l][k].length));
    ok(`${l} dictionary has the same value types`, !kind.length, kind.join(','));
  }

  srv = await serve(dir); url = srv.url;
  const br = await chromium.launch();
  const open = async (ui, pl, w = 1024) => {
    const ctx = await br.newContext({ viewport: { width: w, height: 1000 } });
    await ctx.addInitScript(([ui, pl]) => { localStorage.setItem('pc_reading_preview', '1'); if (!sessionStorage.getItem('seeded')) { localStorage.setItem('pc_onboarding_done', '1'); localStorage.setItem('pc_lang', JSON.stringify(ui)); localStorage.setItem('pc_plang', JSON.stringify(pl)); sessionStorage.setItem('seeded', '1'); } }, [ui, pl]);
    const p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
    await p.goto(url); await p.waitForTimeout(300); p.ctx = ctx; return p;
  };
  // Visible interface text: every visible text node and label attribute outside the exercise content,
  // which carries the practice language in its own lang attribute.
  const uiText = (p) => p.evaluate(() => {
    const root = document.documentElement.lang, out = [];
    const visible = (el) => { for (let e = el; e; e = e.parentElement) { if (e.hidden) return false; const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') return false; } return true; };
    const inUi = (el) => { const l = el.closest('[lang]'); return !l || l.getAttribute('lang') === root; };
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode());) { const s = n.textContent.replace(/\s+/g, ' ').trim(); if (s && n.parentElement && inUi(n.parentElement) && visible(n.parentElement) && !n.parentElement.closest('script,style')) out.push(s); }
    document.querySelectorAll('[aria-label],[title],[placeholder]').forEach(el => { if (!inUi(el) || !visible(el)) return; ['aria-label', 'title', 'placeholder'].forEach(k => { const v = el.getAttribute(k); if (v && v.trim()) out.push(v.trim()); }); });
    return out;
  });
  const KEYISH = /\b(undefined|null|NaN|\[object \w+\])\b|\b(m[123][a-z]+[A-Z]\w*|lb[A-Z]\w+|rv[A-Z]\w+|kit[A-Z]\w+|say[23]?\.\w+)\b/;
  const check = async (p, ui, label) => {
    const txt = await uiText(p), bad = txt.filter(s => KEYISH.test(s)), L = leaks(ui), mixed = txt.filter(s => L.includes(s));
    ok(`${label}: no raw keys or undefined`, !bad.length, JSON.stringify(bad.slice(0, 5)));
    ok(`${label}: no text from another interface language`, !mixed.length, JSON.stringify(mixed.slice(0, 5)));
    return txt;
  };
  const shot = async (p, name) => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await p.screenshot({ path: path.join(SHOTS, name + '.png'), fullPage: true }); } };

  const COMBOS = [['fr', 'fr'], ['fr', 'en'], ['fr', 'es'], ['en', 'fr'], ['es', 'fr']];
  for (const [ui, pl] of COMBOS) {
    const tag = `ui ${ui} + practice ${pl}`, first = ui === 'fr' && pl === 'fr';
    // ---------- home + Sprint ----------
    let p = await open(ui, pl);
    ok(`${tag}: html lang is the interface language`, await p.evaluate(() => document.documentElement.lang) === ui);
    ok(`${tag}: interface button pressed`, await p.evaluate((ui) => document.querySelector(`#langGroup [data-lang=${ui}]`).getAttribute('aria-pressed') === 'true', ui));
    ok(`${tag}: practice language active`, await p.evaluate((pl) => PC_BANK.active === pl && document.querySelector(`[data-pcode=${pl}]`).getAttribute('aria-pressed') === 'true', pl));
    await check(p, ui, `${tag} Sprint`); if (first) await shot(p, '1-sprint');
    await p.evaluate(() => { const t = [...document.querySelectorAll('#source span')].map(s => s.textContent).join(''); const f = document.getElementById('field'); f.focus(); f.value = t; f.dispatchEvent(new Event('input', { bubbles: true })); });
    await p.waitForTimeout(300);
    ok(`${tag}: Sprint results open`, await p.evaluate(() => !document.getElementById('resultsView').hidden));
    const NAMES = { en: { en: 'English', es: 'Spanish', fr: 'French' }, es: { en: 'inglés', es: 'español', fr: 'francés' }, fr: { en: 'anglais', es: 'espagnol', fr: 'français' } };
    const kitTxt = await p.evaluate(() => { const k = document.querySelector('#resultsView .kit, #resultsView [class*=kit]'); return k ? k.textContent : document.getElementById('resultsView').textContent; });
    ok(`${tag}: kit card names the practice language, not another one`, kitTxt.includes(NAMES[ui][pl]) && Object.keys(NAMES[ui]).filter(c => c !== pl).every(c => !kitTxt.includes(' ' + NAMES[ui][c] + ':') && !kitTxt.includes(' ' + NAMES[ui][c] + ' :')), kitTxt.slice(0, 160));
    await check(p, ui, `${tag} Sprint results`); if (first) await shot(p, '2-sprint-resultados');
    // ---------- ranking ----------
    await p.goto(url); await p.waitForTimeout(300);
    if (await p.evaluate(() => SITE.ranking)) {           // the ranking is off for now (SITE.ranking in js/config.js); ranking_test checks it turned on
      await p.click('#boardBtn'); await p.waitForTimeout(300);
      ok(`${tag}: ranking opens`, await p.evaluate(() => !document.getElementById('boardSheet').hidden));
      await check(p, ui, `${tag} ranking`); if (first) await shot(p, '3-ranking');
      await p.click('#closeBoard'); await p.waitForTimeout(150);
    } else ok(`${tag}: ranking off: header button hidden`, await p.evaluate(() => document.getElementById('boardBtn').hidden && getComputedStyle(document.getElementById('boardBtn')).display === 'none'));
    // ---------- Written Expression ----------
    await p.click('#tab2'); await p.waitForTimeout(300);
    await check(p, ui, `${tag} Writing (ready)`);
    await p.click('#m2startBtn'); await p.waitForTimeout(300);
    ok(`${tag}: planning clock 1:00`, (await p.textContent('#m2Clock')).trim() === '1:00');
    await check(p, ui, `${tag} Writing (planning)`); if (first) await shot(p, '4-escritura-planificacion');
    await p.click('#m2skipBtn'); await p.waitForTimeout(300);
    ok(`${tag}: writing clock 4:00`, (await p.textContent('#m2Clock')).trim() === '4:00');
    ok(`${tag}: word counter shows the goal`, /^0 \/ \d+$/.test((await p.textContent('#m2count')).trim()));
    await check(p, ui, `${tag} Writing (writing)`);
    await p.evaluate(() => { const e = document.getElementById('m2editor'); e.focus(); e.value = 'Bonjour, hello, hola. ' .repeat(8); e.dispatchEvent(new Event('input', { bubbles: true })); });
    await p.click('#m2finishBtn'); await p.waitForTimeout(400);
    ok(`${tag}: Writing results open`, await p.evaluate(() => !document.getElementById('resultsView').hidden));
    await check(p, ui, `${tag} Writing results`); if (first) await shot(p, '5-escritura-resultados');
    // ---------- Speed Reading ----------
    await p.goto(url); await p.waitForTimeout(300);
    await p.click('#tab3'); await p.waitForTimeout(300);
    await check(p, ui, `${tag} Reading (ready)`);
    await p.click('#m3startBtn'); await p.waitForTimeout(300);
    await check(p, ui, `${tag} Reading (running)`); if (first) await shot(p, '6-lectura');
    await p.evaluate(() => { const seen = new Set(); document.querySelectorAll('#m3qs .opt').forEach(b => { if (!seen.has(b.dataset.q)) { seen.add(b.dataset.q); b.click(); } }); });
    await p.click('#m3submitBtn'); await p.waitForTimeout(400);
    ok(`${tag}: Reading results open`, await p.evaluate(() => !document.getElementById('resultsView').hidden));
    await check(p, ui, `${tag} Reading results`); if (first) await shot(p, '7-lectura-resultados');
    ok(`${tag}: no page errors`, p.errs.length === 0, JSON.stringify(p.errs));
    await p.ctx.close();
  }

  // ---------- persistence and independence ----------
  {
    const p = await open('en', 'es');
    await p.click('#langFR'); await p.waitForTimeout(250);
    ok('switching to FR changes the interface', await p.evaluate(() => document.documentElement.lang === 'fr' && document.getElementById('tab1').textContent.includes('Sprint de frappe')));
    ok('switching the interface keeps the practice language', await p.evaluate(() => PC_BANK.active === 'es' && JSON.parse(localStorage.getItem('pc_plang')) === 'es'));
    await p.reload(); await p.waitForTimeout(350);
    ok('FR interface persists after reload', await p.evaluate(() => document.documentElement.lang === 'fr' && JSON.parse(localStorage.getItem('pc_lang')) === 'fr' && document.getElementById('langFR').getAttribute('aria-pressed') === 'true'));
    ok('practice language persists after reload', await p.evaluate(() => PC_BANK.active === 'es'));
    await p.click('#langES'); await p.waitForTimeout(250);
    ok('switching back to ES works', await p.evaluate(() => document.documentElement.lang === 'es' && PC_BANK.active === 'es'));
    ok('no errors while switching', p.errs.length === 0, JSON.stringify(p.errs));
    await p.ctx.close();
  }
  // ---------- connector roles in French ----------
  for (const pl of ['fr', 'en', 'es']) {
    const p = await open('fr', pl);
    await p.click('#tab2'); await p.waitForTimeout(250); await p.click('#m2startBtn'); await p.waitForTimeout(250);
    const roles = await p.$$eval('#m2conns small', e => e.map(x => x.textContent.replace(/^·\s*/, '').trim()).filter(Boolean));
    const enRoles = new Set(['addition', 'contrast', 'sequence', 'purpose', 'reinforce', 'consequence', 'confirming or explaining', 'give an example', 'changing the topic', 'introduce a topic', 'reinforcing an argument', 'consequence or example']);
    ok(`ui fr + practice ${pl}: connector roles in French`, roles.length >= 2 && roles.every(r => !enRoles.has(r)), JSON.stringify(roles));
    await p.ctx.close();
  }
  // ---------- header height with three interface buttons ----------
  for (const ui of ['en', 'es', 'fr']) for (const [w, h] of [[360, 135], [412, 135], [601, 163], [800, 163], [1280, 165]]) {
    const p = await open(ui, 'fr', w);
    const r = await p.evaluate(() => ({ h: Math.round(document.querySelector('.masthead').getBoundingClientRect().height), sw: document.documentElement.scrollWidth }));
    ok(`header ${w} px ui-${ui} = ${h} px, no side scroll`, r.h === h && r.sw <= w, JSON.stringify(r));
    await p.ctx.close();
  }
  await br.close(); srv.close();
  console.log('DONE');
})();
