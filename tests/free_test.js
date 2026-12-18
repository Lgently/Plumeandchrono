const { chromium } = require('playwright');
// Browser test for the Free connectors mode of Written Expression (2026-12-10). Run from the repository root:
//   node tests/free_test.js
// Needs Playwright with Chromium. Prints PASS / FAIL per check, then DONE.
const path = require('path');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const ok = (n, c, x) => console.log((c ? 'PASS ' : 'FAIL ') + n + (x !== undefined ? ' ' + x : ''));
const serve = require('./serve');
(async () => {
  const srv = await serve(dir), b = await chromium.launch();
  const open = async (seed = {}) => {
    const ctx = await b.newContext({ viewport: { width: 1024, height: 900 } });
    await ctx.addInitScript((s) => { localStorage.setItem('pc_onboarding_done', '1'); localStorage.setItem('pc_tips_off', 'true'); if (!sessionStorage.getItem('f')) { sessionStorage.setItem('f', '1'); for (const k in s) localStorage.setItem(k, s[k]); } }, seed);
    const p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
    await p.goto(srv.url); await p.waitForTimeout(300); p.ctx = ctx; return p;
  };

  // ---------- pure logic: ConnFree.scan ----------
  let p = await open();
  const scan = (text, lv = 'A2', kind = 'opinion') => p.evaluate(([t, l, k]) => { const r = ConnFree.scan(t, l, k); return { used: r.used.map(c => c.fr), hints: r.hints, sug: r.suggest.map(c => c.fr + '|' + c.type) }; }, [text, lv, kind]);
  let r = await scan('');
  ok('empty text: nothing', r.used.length === 0 && r.hints.length === 0 && r.sug.length === 0);
  r = await scan('I like my city because it is calm. But the winter is long. Finally, I would stay here.');
  ok('detects Because, But, Finally', ['Because', 'But', 'Finally'].every(w => r.used.includes(w)), JSON.stringify(r.used));
  ok('correct text: no hints', r.hints.length === 0, JSON.stringify(r.hints));
  r = await scan('Finally I would stay here. I like it.');
  ok('missing comma after sentence-initial Finally is hinted', r.hints.some(h => h.kind === 'comma' && h.w === 'Finally'), JSON.stringify(r.hints));
  r = await scan('Because I work late. I am tired every day of the week.');
  ok('Because opening a sentence with no comma is hinted', r.hints.some(h => h.kind === 'sub' && h.w === 'Because'), JSON.stringify(r.hints));
  r = await scan('I like it because it is calm, because it is cheap, and because it is near my job and my family.');
  ok('three uses of the same connector are hinted', r.hints.some(h => h.kind === 'repeat' && h.w === 'Because' && h.n === 3), JSON.stringify(r.hints));
  r = await scan('The word then in the middle of a sentence is not a connector, so we walked home then slept.');
  ok('ambiguous connectors (Then) only count in connector position', !r.used.includes('Then'), JSON.stringify(r.used));
  r = await scan('I live in a quiet city and I work from home. My apartment is small but nice and I walk every day to the park.');
  ok('suggests at most 2, unused types, with a level-valid connector', r.sug.length >= 1 && r.sug.length <= 2 && r.sug.every(x => !r.used.includes(x.split('|')[0])), JSON.stringify(r.sug));
  r = await scan('I live in a city.');
  ok('short text: no suggestions', r.sug.length === 0);
  await p.ctx.close();

  // ---------- UI: Free button, no required connectors, results ----------
  p = await open({ pc_conn_mode: JSON.stringify('free') });
  await p.click('#tab2'); await p.waitForTimeout(200);
  ok('Free button exists and is pressed (saved choice)', await p.evaluate(() => document.querySelector('#m2modeGroup [data-cmode="free"]').getAttribute('aria-pressed') === 'true'));
  ok('three mode buttons', await p.evaluate(() => document.querySelectorAll('#m2modeGroup [data-cmode]').length === 3));
  ok('start is enabled without connectors', await p.evaluate(() => !document.getElementById('m2startBtn').disabled));
  await p.click('#m2startBtn'); await p.waitForTimeout(200);
  ok('required-connector block is hidden in Free', await p.evaluate(() => ['m2connLabelEl', 'm2connWhyEl', 'm2conns'].every(id => document.getElementById(id).hidden)));
  await p.click('#m2skipBtn'); await p.waitForTimeout(150);
  
  await p.evaluate(() => { const e = document.getElementById('m2editor'); e.value = ('I like my city because it is calm and friendly. However, the winter is long and very cold. Finally I would stay here. ').repeat(8); e.dispatchEvent(new Event('input')); });
  await p.click('#m2finishBtn'); await p.waitForTimeout(300);
  const res = await p.evaluate(() => document.getElementById('rvFree') ? document.getElementById('rvFree').textContent : '');
  ok('results show the free section with used connectors', /Because/.test(res) && /However/.test(res), res.slice(0, 120));
  ok('results show the comma hint (Finally)', /comma/i.test(res));
  ok('results say it is not AI correction', /not an AI correction/.test(res));
  ok('AI pitch is off by default', !/AI correction for a deeper/.test(res));
  ok('Connectors stat has no /2', await p.evaluate(() => !/\/2/.test(document.querySelector('.stats.auto .stat:nth-child(2) .v').textContent)));
  ok('no page errors', p.errs.length === 0, p.errs.join(' | '));
  await p.ctx.close();

  // ---------- AI pitch flag on: appears once ----------
  p = await open({ pc_conn_mode: JSON.stringify('free') });
  await p.evaluate(() => { SITE.aiPitch = true; });
  await p.click('#tab2'); await p.click('#m2startBtn'); await p.click('#m2skipBtn');
  await p.evaluate(() => { const e = document.getElementById('m2editor'); e.value = 'I like my city because it is calm. However, it is cold.'; e.dispatchEvent(new Event('input')); });
  await p.click('#m2finishBtn'); await p.waitForTimeout(250);
  ok('AI pitch shows when SITE.aiPitch is on', await p.evaluate(() => /AI correction for a deeper/.test(document.getElementById('rvFree').textContent)));
  await p.ctx.close();

  // ---------- default mode unchanged ----------
  p = await open();
  await p.click('#tab2'); await p.click('#m2startBtn'); await p.waitForTimeout(150);
  ok('default (Surprise) still draws 2 required connectors', await p.evaluate(() => document.querySelectorAll('#m2conns .chip').length === 2 && !document.getElementById('m2conns').hidden));
  await p.ctx.close();
  await b.close(); srv.close(); console.log('DONE');
})().catch(e => { console.log('FAIL crash ' + e.message); console.log('DONE'); process.exit(1); });
