const { chromium } = require('playwright');
// Browser test for the level default (A1, no "All") and the help tips (js/tips.js). Run from the repository root: node tests/tips_test.js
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
  const open = async (seed = {}, w = 1024) => {
    const ctx = await b.newContext({ viewport: { width: w, height: 800 }, hasTouch: w < 900 });
    await ctx.addInitScript((seed) => { if (!sessionStorage.getItem('s')) { sessionStorage.setItem('s', '1'); for (const k in seed) localStorage.setItem(k, seed[k]); } }, seed);
    const p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
    await p.goto(url); p.ctx = ctx; return p;
  };
  const tipOpen = (p) => p.evaluate(() => !document.getElementById('tipBox').hidden);
  const done = { pc_onboarding_done: '1', pc_onboarding_at: String(Date.now()) };

  // ---------- level: no "All", default A1 ----------
  let p = await open(Object.assign({}, done, { pc_tips_seen: 'true' }));
  await p.waitForTimeout(600);
  ok('level bar has no "All"', await p.evaluate(() => !document.querySelector('[data-level=all]') && [...document.querySelectorAll('#levelBar .lvl')].map(x => x.dataset.level).join() === 'A1,A2,B1,B2,C1'));
  ok('default level is A1', await p.evaluate(() => document.querySelector('#levelBar .lvl[data-level=A1]').getAttribute('aria-pressed') === 'true'));
  ok('phone list has no "All"', await p.evaluate(() => [...document.getElementById('lvlSelect').options].every(o => o.value !== 'all') && document.getElementById('lvlSelect').value === 'A1'));
  await p.ctx.close();
  p = await open(Object.assign({}, done, { pc_tips_seen: 'true', pc_level: '"all"' }));
  await p.waitForTimeout(600);
  ok('saved "all" from an old version becomes A1', await p.evaluate(() => document.querySelector('#levelBar .lvl[data-level=A1]').getAttribute('aria-pressed') === 'true'));
  ok('no tips when already seen', !(await tipOpen(p)));
  await p.ctx.close();

  // ---------- first visit: welcome first, then 4 tips ----------
  p = await open();
  await p.waitForTimeout(3200);
  ok('welcome card open, tips not yet', await p.evaluate(() => !document.getElementById('welcomeSheet').hidden) && !(await tipOpen(p)));
  await p.click('#wStart'); await p.waitForTimeout(1000);
  ok('tips open after the welcome card closes', await tipOpen(p));
  ok('first tip points at the level bar', await p.evaluate(() => document.getElementById('levelBar').classList.contains('tip-target')));
  ok('card is an accessible dialog with focus on Next', await p.evaluate(() => { const d = document.querySelector('#tipBox [role=dialog]'); return !!d && d.getAttribute('aria-describedby') === 'tipText' && document.activeElement.id === 'tipNext'; }));
  ok('"1 of 4"', await p.evaluate(() => /1 of 4/.test(document.getElementById('tipCount').textContent)));
  for (let k = 0; k < 3; k++) await p.click('#tipNext');
  ok('fourth tip points at the ? button', await p.evaluate(() => document.getElementById('tipsBtn').classList.contains('tip-target') && /4 of 4/.test(document.getElementById('tipCount').textContent)));
  ok('no buy / price wording in the tips', await p.evaluate(() => !/buy|price|kit|\$|purchase/i.test(document.getElementById('tipBox').textContent)));
  await p.click('#tipNext');
  ok('finishing closes the tips and marks them seen', !(await tipOpen(p)) && await p.evaluate(() => localStorage.getItem('pc_tips_seen') === 'true' && !document.querySelector('.tip-target')));
  await p.reload(); await p.waitForTimeout(3200);
  ok('tips do not reopen after a reload', !(await tipOpen(p)));
  await p.click('#tipsBtn'); await p.waitForTimeout(200);
  ok('? button shows the tips again', await tipOpen(p));
  await p.keyboard.press('Escape');
  ok('Escape closes the tips', !(await tipOpen(p)));
  await p.click('#tipsBtn'); await p.click('#tipOff');
  ok('"Do not show again" saves pc_tips_off', !(await tipOpen(p)) && await p.evaluate(() => localStorage.getItem('pc_tips_off') === 'true'));
  ok('no page errors', p.errs.length === 0, p.errs.join('|'));
  await p.ctx.close();

  // ---------- interface languages ----------
  for (const [l, re] of [['es', /Consejo 1 de 4/], ['fr', /Conseil 1 sur 4/]]) {
    p = await open(Object.assign({}, done, { pc_lang: JSON.stringify(l) }));
    await p.waitForTimeout(3200);
    ok(l + ': tips open by themselves in the interface language', await tipOpen(p) && await p.evaluate((s) => new RegExp(s).test(document.getElementById('tipCount').textContent), re.source));
    ok(l + ': switching language redraws the tip', await p.evaluate(() => { setLang('en'); return /1 of 4/.test(document.getElementById('tipCount').textContent); }));
    await p.ctx.close();
  }

  // ---------- phone width: the card fits ----------
  p = await open(done, 390);
  await p.waitForTimeout(3200);
  ok('phone: card inside the screen', await p.evaluate(() => { const r = document.querySelector('.tip-card').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; }));
  await p.ctx.close();
  ok('no @keyframes in style.css or tips.js', !/@keyframes/.test(fs.readFileSync(path.join(dir, 'style.css'), 'utf8').split('/* Help tips')[1] || '') && !/@keyframes/.test(fs.readFileSync(path.join(dir, 'js/tips.js'), 'utf8')));
  await b.close(); server.close(); console.log('DONE');
})().catch(e => { console.log('FAIL crash ' + e.message); console.log('DONE'); process.exit(1); });
