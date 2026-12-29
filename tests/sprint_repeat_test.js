const { chromium } = require('playwright');
// Browser test: a Sprint text already finished does not come back after a tab change, closing Results or a reload (level A1).
// Run from the repository root: node tests/sprint_repeat_test.js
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
  const ctx = await b.newContext({ viewport: { width: 412, height: 800 }, hasTouch: true, isMobile: true });
  await ctx.addInitScript(() => { localStorage.setItem('pc_onboarding_done', '1'); localStorage.setItem('pc_onboarding_at', String(Date.now())); localStorage.setItem('pc_tips_off', 'true'); });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const id = () => p.evaluate(() => JSON.parse(localStorage.getItem('pc_ex_id')));
  const n = (s) => +String(s).slice(-2);
  const type = (all) => p.evaluate((all) => { const f = document.getElementById('field'), s = document.getElementById('source').textContent; f.value = all ? s : s.slice(0, 10); f.dispatchEvent(new Event('input', { bubbles: true })); }, all);
  const finish = async () => { await type(true); await p.waitForFunction(() => !document.getElementById('resultsView').hidden); };
  const tab = (k) => p.evaluate((k) => document.getElementById('tab' + k).click(), k);
  const press = (i) => p.evaluate((i) => document.getElementById(i).click(), i);
  await p.goto(url); await p.waitForTimeout(500);

  let a = await id(); ok('starts on an A1 text', /_a1_/.test(a), a);
  await tab(2); await tab(1); ok('not done yet: a tab change keeps the text', await id() === a, await id());
  await type(false); await tab(2); await tab(1); ok('left halfway: a tab change keeps the text', await id() === a, await id());

  await finish(); await tab(2); await tab(1);
  let c = await id(); ok('Sprint done, Written Expression, back by the tab: the next text', n(c) === n(a) + 1, `${a} -> ${c}`);
  ok('the new text is on screen, field empty', await p.evaluate(() => document.getElementById('field').value === '' && document.getElementById('source').textContent === Bank.list('sprint').find(x => x.id === JSON.parse(localStorage.getItem('pc_ex_id'))).text));

  a = c; await finish(); await press('rvAgain'); c = await id(); ok('"Try again" repeats the same text on purpose', c === a, `${a} -> ${c}`);
  await tab(2); await tab(1); c = await id(); ok('after "Try again", a tab change still moves on', n(c) === n(a) + 1, `${a} -> ${c}`);

  a = c; await finish(); await tab(1); c = await id(); ok('closing Results shows the same text (as before)', c === a, `${a} -> ${c}`);
  await tab(2); await tab(1); c = await id(); ok('closed Results, then a tab change: the next text', n(c) === n(a) + 1, `${a} -> ${c}`);

  a = c; await finish(); await p.reload(); await p.waitForTimeout(500); c = await id(); ok('reload after finishing: the next text', n(c) === n(a) + 1, `${a} -> ${c}`);
  a = c; await p.reload(); await p.waitForTimeout(500); ok('reload without finishing keeps the text', await id() === a);

  // "Shall we keep practising? Yes" from Written Expression: one step forward, no text skipped
  await finish(); await press('rvGoYes');
  await p.evaluate(() => Results.show(2, { words: 40, goal: 40, secs: 60, free: true, used: [], det: [], conns: [], react: null, text: 'Hello there.', level: 'A1' })); await p.waitForTimeout(200);
  await press('rvGoYes'); c = await id(); ok('"Yes" back to the Sprint moves exactly one text', n(c) === n(a) + 1, `${a} -> ${c}`);

  // last text of the level: wraps inside the level
  await p.evaluate(() => { localStorage.setItem('pc_ex_id', '"en_sp_a1_20"'); }); await p.reload(); await p.waitForTimeout(500);
  await finish(); await tab(2); await tab(1); ok('after the last A1 text, back to the first A1 text', await id() === 'en_sp_a1_01', await id());
  ok('no script error', !errs.length, errs.join(' | '));
  await b.close(); server.close(); console.log('DONE');
})().catch(e => { console.log('FAIL crash ' + e.message); console.log('DONE'); process.exit(1); });
