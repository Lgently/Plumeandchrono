const { chromium } = require('playwright');
// Browser test for the stars after an exercise and the short quiz (js/stars.js). Run from the repository root: node tests/stars_test.js
//   SHOTS=<folder> node tests/stars_test.js   (also saves phone screenshots)
// The counter and Tally are stubs. Prints PASS / FAIL per check, then DONE.
const path = require('path'), dir = path.resolve(process.argv[2] || path.join(__dirname, '..')), SHOTS = process.env.SHOTS || '';
const ok = (n, c, x) => console.log((c ? 'PASS ' : 'FAIL ') + n + (x !== undefined ? ' ' + x : ''));
const serve = require('./serve'), COUNT = 'https://stars.test/';
const FB = 'Mozilla/5.0 (Linux; Android 14; SM-A546E; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0.0.0 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/490.0.0.0.0;]';
const SPRINT = { score: 40, wpm: 42, acc: 97, typed: 200, total: 200, nAccent: 0, nSpace: 0, nOther: 1, elapsed: 60, errors: 1, correct: 200, level: 'A1', title: 'Test', reason: 'done' };
(async () => {
  const srv = await serve(dir), b = await chromium.launch();
  const open = async ({ ui = 'es', w = 390, h = 780, on = true, quiz = true, q = '', ls = {} } = {}) => {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: w < 800, userAgent: FB, deviceScaleFactor: 2 });
    await ctx.addInitScript(([l, ls]) => { if (localStorage.getItem('pc_lang')) return; localStorage.setItem('pc_onboarding_done', '1'); localStorage.setItem('pc_tips_off', 'true'); localStorage.setItem('pc_ads_consent', '"no"'); localStorage.setItem('pc_lang', JSON.stringify(l)); Object.keys(ls).forEach(k => localStorage.setItem(k, ls[k])); }, [ui, ls]);
    const p = await ctx.newPage(); p.errs = []; p.sent = []; p.on('pageerror', e => p.errs.push(e.message));
    await p.route(COUNT, r => { p.sent.push(r.request().postData()); r.fulfill({ status: 204 }); });
    await ctx.route('https://tally.so/**', r => r.fulfill({ contentType: 'text/html', body: '<body style="font:18px sans-serif;padding:24px;background:#fff">Tally (prueba)</body>' }));
    await p.route('**/js/config.js*', async r => { const x = await r.fetch(); let s = await x.text(); if (on) s = s.replace("endpoint: ''", `endpoint: '${COUNT}'`); if (quiz) s = s.replace("quiz: { en: '', es: '', fr: '' }", "quiz: { en: 'https://tally.so/r/EN', es: 'https://tally.so/r/ES', fr: 'https://tally.so/r/FR' }"); r.fulfill({ response: x, body: s }); });
    await p.goto(srv.url + q); await p.waitForTimeout(300); return p;
  };
  const show = (p, x = {}) => p.evaluate(v => Results.show(1, v), Object.assign({}, SPRINT, x));
  const shot = async (p, n) => { if (SHOTS) { await p.waitForTimeout(1400); await p.screenshot({ path: path.join(SHOTS, n + '.png') }); } };
  const has = (p, s) => p.locator(s).count();
  const TXT = { es: ['¿Qué te pareció?', '¿Quieres una recomendación rápida según tu nivel? De paso nos dejas tu opinión. (30 seg, sin registro)', 'Sí', 'No'],
    en: ['How was it?', 'Want a quick recommendation for your level? You can also share your opinion. (30 sec, no sign-up)', 'Yes', 'No'],
    fr: ['Qu’en avez-vous pensé ?', 'Vous voulez une recommandation rapide selon votre niveau ? Vous pourrez aussi nous donner votre avis. (30 s, sans inscription)', 'Oui', 'Non'] };
  let p;
  for (const l of ['es', 'en', 'fr']) for (const w of [320, 390, 1024]) {
    p = await open({ ui: l, w }); await show(p);
    const n = `${l} ${w}px: `, fits = () => p.evaluate(() => { const c = document.querySelector('.rv-card'); return c.scrollWidth <= c.clientWidth && [...document.querySelectorAll('#rvStars button')].every(x => { return x.offsetWidth >= 44 && x.offsetHeight >= 44 && x.getBoundingClientRect().right <= innerWidth; }); });
    ok(n + 'the question and 5 stars', await p.textContent('#stQ') === TXT[l][0] && await has(p, '.st-star') === 5);
    ok(n + 'stars fit and are 44 px or more', await fits());
    if (w === 390) await shot(p, l + '-1-estrellas');
    await p.tap('[data-star="4"]');
    ok(n + 'the invitation', JSON.stringify([TXT[l][0], ...await p.locator('#stInv, #stYes, #stNo').allTextContents()]) === JSON.stringify(TXT[l]));
    ok(n + 'the invitation fits', await fits());
    if (w === 390) await shot(p, l + '-2-invitacion');
    await p.tap('#stYes');
    ok(n + 'Yes opens the quiz of that language inside the app', (await p.getAttribute('.st-frame', 'src')).startsWith(`https://tally.so/embed/${l.toUpperCase()}?where=stars&ui=${l}`));
    ok(n + 'the window fits the screen', await p.evaluate(() => { const r = document.querySelector('.st-sheet').getBoundingClientRect(), f = document.querySelector('.st-frame').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight && f.height > 400; }));
    if (w === 390) await shot(p, l + '-3-encuesta');
    await p.goBack(); await p.waitForTimeout(150);
    ok(n + 'the Back button closes only the quiz', !await has(p, '#quizSheet') && await p.evaluate(() => Results.visible()) && await has(p, '.st-thanks') === 1);
    ok(n + 'counted: seen, star4, yes, once each', JSON.stringify(p.sent.filter(x => x !== 'start')) === JSON.stringify(['done', 'seen', 'star4', 'yes']), JSON.stringify(p.sent));
    ok(n + 'no page errors', !p.errs.length, p.errs.join(' | ') || undefined);
    await p.context().close();
  }
  // No, once per session, language change
  p = await open(); await show(p); await p.evaluate(() => setLang('fr'));
  ok('a language change keeps the question', await p.textContent('#stQ') === TXT.fr[0] && p.sent.filter(x => x === 'seen').length === 1);
  await p.tap('[data-star="2"]'); await p.tap('#stNo');
  ok('No closes it and the result stays', !await has(p, '.st-box') && await p.evaluate(() => Results.visible()) && p.sent.includes('no'));
  await p.tap('#rvAgain'); await show(p);
  ok('second exercise of the session: not asked again', !await has(p, '#rvStars'));
  await p.reload(); await p.waitForTimeout(300); await show(p);
  ok('after a reload in the same session: not asked again', !await has(p, '#rvStars'));
  await p.context().close();
  p = await open(); await show(p, { typed: 0, correct: 0 });
  ok('nothing written: not asked, not counted as finished', !await has(p, '#rvStars') && !p.sent.includes('done'));
  await show(p); ok('...and the next real exercise asks', await has(p, '#stQ') === 1);
  await p.tap('[data-star="5"]'); await p.tap('#stYes'); await p.tap('#stClose'); await p.waitForTimeout(150);
  ok('Close button: back to the same result, history clean', await p.evaluate(() => Results.visible() && !(history.state && history.state.pcQuiz)));
  ok('the app is usable again', await p.evaluate(() => ![...document.body.children].some(x => x.inert)));
  await p.context().close();
  // A real writing exercise; the quiz in another tab replaces the page (Facebook browser), then Back
  p = await open(); await p.tap('#tab2'); await p.tap('#m2startBtn'); await p.tap('#m2skipBtn');
  const TEXT = 'Hello Ana, I moved to a new flat last week and I like it because it is quiet.';
  await p.evaluate(v => { const e = document.querySelector('#mod2 textarea:not([hidden])#m2text, #m2editor') || [...document.querySelectorAll('#mod2 textarea')].pop(); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, TEXT);
  await p.tap('#m2finishBtn'); await p.waitForTimeout(200);
  ok('writing: started and finished are counted', p.sent[0] === 'start' && p.sent.includes('done'), JSON.stringify(p.sent));
  await shot(p, 'es-0-escritura');
  await p.tap('[data-star="5"]'); await p.tap('#stYes');
  const before = await p.evaluate(() => ({ prog: localStorage.getItem('pc_progress') || JSON.stringify(Object.keys(localStorage).sort()), runs: Progress.stats().runs }));
  await p.evaluate(() => { document.getElementById('stTab').removeAttribute('target'); });
  await p.tap('#stTab'); await p.waitForURL('https://tally.so/**'); const sent = p.sent.length;
  await p.goto(srv.url); await p.waitForTimeout(500);
  ok('back from the quiz: the result reopens with the text', await p.evaluate(v => Results.visible() && Results.cur.n === 2 && document.getElementById('rvDraft').textContent.includes(v.slice(0, 40)), TEXT));
  ok('...progress is intact and not counted twice', (await p.evaluate(() => Progress.stats().runs)) === before.runs && p.sent.length === sent);
  ok('...the stars do not come back', !await has(p, '#rvStars'));
  await p.reload(); await p.waitForTimeout(300);
  ok('...and a later reload opens the app as usual', !await p.evaluate(() => Results.visible()));
  ok('writing: no page errors', !p.errs.length, p.errs.join(' | ') || undefined); await p.context().close();
  // Exam simulation
  p = await open({ ls: { pc_sim_preview: '1' } }); await p.tap('#tab4'); await p.locator('[data-mode="free"]').tap(); await p.tap('#simStartBtn');
  await p.fill('#simField', TEXT); await p.tap('#simDone');
  ok('exam simulation: asks on its result', await has(p, '#mod4 #stQ') === 1); await p.tap('[data-star="3"]');
  ok('exam simulation: the invitation follows', await has(p, '#mod4 #stInv') === 1 && !p.errs.length, p.errs.join(' | ') || undefined); await p.context().close();
  // Off, trial, no quiz
  p = await open({ on: false }); await show(p);
  ok('empty endpoint: nothing shown, nothing sent', !await has(p, '#rvStars') && !p.sent.length); await p.context().close();
  p = await open({ on: false, quiz: false, q: '?stars=1' }); await show(p); await p.tap('[data-star="4"]'); await p.tap('#stYes');
  ok('?stars=1: full flow on the current form, nothing sent', (await p.getAttribute('.st-frame', 'src')).startsWith('https://tally.so/embed/jePzJa') && !p.sent.length && !p.url().includes('stars=')); await p.context().close();
  p = await open({ quiz: false }); await show(p); await p.tap('[data-star="4"]');
  ok('no quiz link: a thank-you, no invitation', await has(p, '.st-thanks') === 1 && !await has(p, '#stInv')); await p.context().close();
  await b.close(); srv.close(); console.log('DONE');
})().catch(e => { console.log('FAIL crash ' + e.message); console.log('DONE'); process.exit(1); });
