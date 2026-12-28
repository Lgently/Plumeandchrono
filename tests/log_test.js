// Browser test for the practice log (js/log.js): corrections, exam attempts, sheet, print view, erase. Run: node tests/log_test.js
const { chromium } = require('playwright'), path = require('path'), dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const ok = (n, c, x) => console.log((c ? 'PASS ' : 'FAIL ') + n + (x !== undefined && !c ? ' ' + x : ''));
const serve = require('./serve'), AI = 'https://ai.test/';
(async () => {
  const srv = await serve(dir), b = await chromium.launch(), errs = [];
  const open = async (lang, w) => { const ctx = await b.newContext({ viewport: { width: w || 412, height: 860 } });
    await ctx.addInitScript((l) => { if (sessionStorage.getItem('f')) return; sessionStorage.setItem('f', '1'); const s = { pc_onboarding_done: '1', pc_tips_off: 'true', pc_lang: `"${l}"`, pc_plang: '"en"', pc_level: '"A1"', pc_conn_mode: '"free"', pc_ai_ok: 'true', pc_kit: '{"en-A1A2":1}', pc_kit_lic: JSON.stringify({ key: 'ABCD-1234-EFGH', ed: 'en-A1A2', at: 9e15 }) }; for (const k in s) localStorage.setItem(k, s[k]); }, lang);
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
    await p.route(AI, r => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ good: [], errors: [{ original: 'I has <i>', fix: 'I have <i>', why: 'Con I va have.', at: 0 }], task_check: 'x', corrected: 'x', left: 9 }) }));
    await p.route('https://plume-license.lifeandgently.workers.dev/', r => r.abort());
    await p.goto(srv.url); await p.waitForTimeout(300); return p; };
  let p = await open('es');
  await p.evaluate(() => Progress.open()); ok('empty: no log and no download button', await p.evaluate(() => $('logBody').textContent === '' && !$('logSave'))); await p.evaluate(() => Progress.close());
  // a real correction in Written Expression is saved
  await p.evaluate((u) => { SITE.writeAI.url = u; showMod(2); }, AI);
  await p.click('#m2startBtn'); await p.click('#m2skipBtn'); await p.evaluate(() => { const e = $('m2editor'); e.value = 'I has <i> a cat and a small dog.'; e.dispatchEvent(new Event('input', { bubbles: true })); }); await p.click('#m2finishBtn');
  await p.click('#waBtn'); await p.waitForSelector('#waRes');
  ok('one correction = one line, with the level', await p.evaluate(() => { const e = PracticeLog.read().err; return e.length === 1 && e[0].o === 'I has <i>' && e[0].lv === 'A1'; }));
  ok('the whole text is not saved', !(await p.evaluate(() => localStorage.getItem('pc_log'))).includes('small dog'));
  await p.click('#waLog'); await p.waitForTimeout(150); ok('results link opens My progress on the log', await p.evaluate(() => !$('progSheet').hidden && /Para mejorar/.test($('logBody').textContent))); await p.evaluate(() => Progress.close());
  await p.evaluate(() => { PracticeLog.corrections('A2', { errors: [{ original: 'i has <i>', fix: 'I have <i>', why: 'Otra vez.' }] }); PracticeLog.corrections('A1', { error: 'net' }); PracticeLog.corrections('A1', null); });
  ok('the same mistake is counted, failures are ignored', await p.evaluate(() => { const m = PracticeLog.mistakes(); return m.length === 1 && m[0].n === 2; }));
  // an exam attempt
  await p.evaluate(() => { Results.hide(); const it = PC_SIM.find(x => x.exam === 'celpip' && x.kind === 'email'); PracticeLog.sim(it, { words: 0, text: '', tUsed: 0 }); PracticeLog.sim(it, { words: 160, text: 'Dear manager, ' + it.points[0].keywords[0], tUsed: 600, free: false }); });
  ok('exam attempt: words, time and points, no score', await p.evaluate(() => { const s = PracticeLog.read().sim; return s.length === 1 && s[0].w === 160 && s[0].s === 600 && s[0].ok >= 1 && s[0].pt === s[0].ok + s[0].miss.length && !('score' in s[0]); }));
  // the real module writes both logs
  const before = await p.evaluate(() => Progress.stats().runs); await p.evaluate(() => showMod(4)); await p.waitForTimeout(300);
  await p.click('#simStartBtn'); await p.waitForTimeout(200); if (await p.$('#simGo')) await p.click('#simGo'); await p.evaluate(() => { const e = $('simField'); e.disabled = false; e.value = 'Dear Sir, I am writing about the noise. Regards, Ana'; e.dispatchEvent(new Event('input', { bubbles: true })); }); await p.click('#simDone'); await p.waitForTimeout(300);
  ok('a finished simulation is logged and counts as practice', await p.evaluate((n) => PracticeLog.read().sim.length === 2 && Progress.stats().runs === n + 1, before));
  // sheet
  await p.evaluate(() => Progress.open()); await p.waitForTimeout(100);
  ok('sheet: both lists, text escaped', await p.evaluate(() => { const x = $('logBody'); return /Para mejorar/.test(x.textContent) && /Intentos de Exam Prep/.test(x.textContent) && /2 veces/.test(x.textContent) && !x.querySelector('.log-fix i'); }));
  ok('footer button: hidden for launch (20261228i), or a pill of at least 44 px when shown', await p.evaluate(() => { const b = document.getElementById('progBtn'); if (b.hidden) return getComputedStyle(b).display === 'none'; const r = b.getBoundingClientRect(); return r.height >= 44 && getComputedStyle(b).borderTopStyle !== 'none'; }));
  ok('phone: no side scroll, buttons >= 44 px', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && $('logSave').getBoundingClientRect().height >= 44));
  if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT + '/registro-cel.png', fullPage: false });
  // print view
  await p.evaluate(() => { window.print = () => { window.__p = { cls: document.body.classList.contains('log-print'), title: document.title }; }; }); await p.click('#logSave');
  await p.emulateMedia({ media: 'print' });
  ok('print: only the log is visible, with both tables', await p.evaluate(() => __p.cls && /^plume-chrono-\d{4}-/.test(__p.title) && [...document.body.children].filter(e => e.getClientRects().length).map(e => e.id).join() === 'logPrint' && document.querySelectorAll('#logPrint table').length === 2));
  if (process.env.SHOT) await p.pdf({ path: process.env.SHOT + '/registro.pdf', format: 'A4', margin: { top: '14mm', bottom: '14mm', left: '12mm', right: '12mm' } });
  await p.emulateMedia({ media: null }); await p.evaluate(() => window.dispatchEvent(new Event('afterprint'))); ok('after printing the app is back', await p.evaluate(() => !document.body.classList.contains('log-print') && $('logPrint').innerHTML === '' && document.title === 'Plume & Chrono'), await p.title());
  for (const [l, re] of [['en', /To improve/], ['fr', /À améliorer/]]) { await p.evaluate((x) => setLang(x), l); ok('log in ' + l, re.test(await p.textContent('#logBody'))); }
  await p.evaluate(() => { for (let i = 0; i < 320; i++) PracticeLog.corrections('A1', { errors: [{ original: 'a' + i, fix: 'b' + i, why: '' }] }); PracticeLog.open(); });
  ok('limits: 300 lines kept, 5 shown until "See all"', await p.evaluate(() => { const n = PracticeLog.read().err.length, a = document.querySelectorAll('#logBody ul')[0].children.length; $('logAll').click(); return n === 300 && a === 5 && document.querySelectorAll('#logBody ul')[0].children.length === 300; }));
  await p.click('#progReset'); await p.click('#progReset'); ok('erase clears the log too', await p.evaluate(() => !PracticeLog.has() && $('logBody').textContent === ''));
  p = await open('es'); await p.evaluate(() => { localStorage.setItem('pc_log', '"x"'); Progress.open(); }); ok('broken data does not break the sheet', await p.evaluate(() => !$('progSheet').hidden && !PracticeLog.has()));
  ok('no script error', !errs.length, errs.join(' | ')); console.log('DONE'); await b.close(); srv.close();
})().catch(e => { console.log('FAIL crash ' + e.message); process.exit(1); });
