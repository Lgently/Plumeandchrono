const { chromium } = require('playwright');
// Browser test for "My progress" (js/progress.js): records runs, streak, sheet, reset. Run from the repository root: node tests/progress_test.js
const path = require('path'), fs = require('fs'), http = require('http');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const ok = (n, c, x) => console.log((c ? 'PASS ' : 'FAIL ') + n + (x !== undefined ? ' ' + x : ''));
const server = http.createServer((req, res) => {
  const f = path.join(dir, req.url.split('?')[0] === '/' ? 'index.html' : req.url.split('?')[0].replace(/\.\./g, ''));
  fs.readFile(f, (e, d) => { if (e) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript' }[path.extname(f)] || 'text/plain' }); res.end(d); });
});
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const url = 'http://127.0.0.1:' + server.address().port + '/';
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 412, height: 800 }, hasTouch: true });
  await ctx.addInitScript(() => { if (!sessionStorage.getItem('s')) { sessionStorage.setItem('s', '1'); localStorage.setItem('pc_onboarding_done', '1'); localStorage.setItem('pc_tips_off', 'true'); } });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(url); await p.waitForTimeout(500);
  const d = (n) => { const x = new Date(Date.now() - n * 864e5); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
  ok('empty history shows the empty text', await p.evaluate(() => { Progress.open(); const r = document.getElementById('progBody').textContent.length > 10 && !document.querySelector('.prog-bars'); Progress.close(); return r; }));
  // record: flagged / empty runs are ignored
  const n0 = await p.evaluate(() => { Progress.record(1, { typed: 0, wpm: 0, acc: 0, score: 0 }); Progress.record(1, { typed: 50, flagged: true, wpm: 200, acc: 99, score: 150 }); Progress.record(2, { words: 0 }); Progress.record(3, { words: 20 }); return JSON.parse(localStorage.getItem('pc_hist') || '[]').length; });
  ok('ignored runs leave no line', n0 === 0, n0);
  // streak: today + yesterday + 2 days ago, gap, 5 days ago
  await p.evaluate((ks) => localStorage.setItem('pc_hist', JSON.stringify(ks.map(k => ({ d: k, m: 2, lv: 'A1', w: 40, g: 40, c: 2 })))), [d(0), d(1), d(2), d(5)]);
  ok('streak counts consecutive days (3)', await p.evaluate(() => Progress.stats().streak) === 3);
  await p.evaluate((ks) => localStorage.setItem('pc_hist', JSON.stringify(ks.map(k => ({ d: k, m: 2, lv: 'A1', w: 40, g: 40, c: 2 })))), [d(1), d(2)]);
  ok('streak survives until the end of today (2)', await p.evaluate(() => { const s = Progress.stats(); return s.streak === 2 && !s.doneToday; }));
  await p.evaluate((ks) => localStorage.setItem('pc_hist', JSON.stringify(ks.map(k => ({ d: k, m: 2, lv: 'A1', w: 40, g: 40, c: 2 })))), [d(3)]);
  ok('streak breaks after a missed day (0)', await p.evaluate(() => Progress.stats().streak) === 0);
  // real run: Sprint ends -> a line is saved
  await p.evaluate(() => localStorage.setItem('pc_hist', '[]'));
  await p.evaluate(() => Results.show(1, { typed: 30, wpm: 40, acc: 95, score: 36, elapsed: 20, total: 100, level: 'A1', nAccent: 0, nSpace: 0, nOther: 0, fixes: [] }));
  await p.waitForTimeout(300);
  ok('a finished run saves one line', await p.evaluate(() => JSON.parse(localStorage.getItem('pc_hist')).length) === 1);
  await p.evaluate(() => Results.hide());
  // sheet
  await p.evaluate(() => Progress.open()); await p.waitForTimeout(200);
  ok('sheet opens with totals and 14 bars', await p.evaluate(() => !document.getElementById('progSheet').hidden && document.querySelectorAll('.prog-bar').length === 14 && document.querySelectorAll('#progBody .stat').length === 5));
  ok('button sizes >= 44 px', await p.evaluate(() => ['progClose', 'progReset'].every(i => document.getElementById(i).getBoundingClientRect().height >= 44)));
  await p.keyboard.press('Escape');
  ok('Escape closes it', await p.evaluate(() => document.getElementById('progSheet').hidden));
  // reset needs two taps
  await p.evaluate(() => Progress.open()); await p.click('#progReset');
  ok('first tap does not erase', await p.evaluate(() => JSON.parse(localStorage.getItem('pc_hist')).length) === 1);
  await p.click('#progReset');
  ok('second tap erases', await p.evaluate(() => JSON.parse(localStorage.getItem('pc_hist')).length) === 0);
  // languages
  for (const l of ['es', 'fr', 'en']) { await p.evaluate((l) => setLang(l), l); ok('texts exist in ' + l, await p.evaluate(() => ['progBtn', 'progEyebrow', 'progStreak', 'progWeek', 'progRuns', 'progWords', 'progBest', 'progLast', 'progEmpty', 'progGoalDone', 'progGoalTodo', 'progNote', 'progReset', 'progResetSure'].every(k => t(k) && !/^prog[A-Z]/.test(t(k))))); }
  ok('English texts are ASCII plus the curly apostrophe', await p.evaluate(() => ['progBtn', 'progEmpty', 'progGoalTodo', 'progNote'].every(k => /^[\x20-\x7E\u2019]+$/.test(I18N.en[k]))));
  ok('no script error', !errs.length, errs.join(' | '));
  await b.close(); server.close(); console.log('DONE');
})().catch(e => { console.log('FAIL crash ' + e.message); console.log('DONE'); process.exit(1); });
