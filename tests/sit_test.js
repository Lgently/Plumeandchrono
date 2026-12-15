const { chromium } = require('playwright');
// Kit layer: situation picker in Expresion escrita. Run from the repository root: node tests/sit_test.js
// Checks: hidden without the kit; with the kit a Random/Choose control, A1 and A2 tabs only (no "All"), 20 situations per tab,
// a chosen situation is the one that loads, titles exist in ES/EN/FR for all 40 ids, "done" mark after a finished run.
// Needs Playwright with Chromium. Prints PASS / FAIL per check, then DONE.
const path = require('path');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const serve = require('./serve');
const ok = (n, c, x) => console.log((c ? 'PASS ' : 'FAIL ') + n + (x !== undefined ? ' ' + x : ''));
(async () => {
  const srv = await serve(dir), br = await chromium.launch();
  const open = async (kit, ui = 'es') => {
    const c = await br.newContext({ viewport: { width: 412, height: 900 } });
    await c.addInitScript(([kit, ui]) => { localStorage.setItem('pc_onboarding_done', '1'); localStorage.setItem('pc_onboarding_at', String(Date.now())); localStorage.setItem('pc_lang', JSON.stringify(ui)); localStorage.setItem('pc_plang', '"en"'); localStorage.setItem('pc_level', '"A1"'); if (kit) localStorage.setItem('pc_kit', JSON.stringify({ 'en-A1A2': Date.now() })); }, [kit, ui]);
    const p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
    await p.goto(srv.url); await p.waitForTimeout(300); await p.click('#tab2'); await p.waitForTimeout(200); p.c = c; return p;
  };
  // without the kit
  let p = await open(false);
  ok('no kit: picker hidden', await p.evaluate(() => document.getElementById('m2sit').hidden));
  await p.c.close();
  // with the kit
  p = await open(true);
  ok('kit: picker visible, mode Random by default', await p.evaluate(() => !document.getElementById('m2sit').hidden && document.querySelector('[data-smode="random"]').getAttribute('aria-pressed') === 'true' && document.getElementById('m2sitBox').hidden));
  await p.click('[data-smode="pick"]');
  ok('kit: Choose opens the list with A1 and A2 tabs only (no All)', await p.evaluate(() => !document.getElementById('m2sitBox').hidden && document.querySelectorAll('#m2sitTabs button').length === 2));
  ok('kit: 20 A1 situations, titles in Spanish, none empty', await p.evaluate(() => { const r = [...document.querySelectorAll('#m2sitList .sit-t')].map(e => e.textContent); return r.length === 20 && r.every(x => x.length > 2) && r.includes('Conocer a un amigo nuevo'); }));
  await p.click('[data-slvl="A2"]');
  ok('kit: A2 tab lists 20 situations', await p.evaluate(() => document.querySelectorAll('#m2sitList .sit-row').length === 20 && document.querySelector('[data-slvl="A2"]').getAttribute('aria-pressed') === 'true'));
  await p.click('[data-sid="en_a2_20"]');
  ok('kit: the chosen situation is the one loaded', await p.evaluate(() => document.getElementById('m2prompt').textContent.indexOf('heating in your apartment') !== -1 && document.querySelector('[data-sid="en_a2_20"]').getAttribute('aria-pressed') === 'true'));
  ok('kit: titles exist in ES, EN and FR for all 40 ids', await p.evaluate(() => { const ids = Bank.list('improv').filter(x => /^en_a[12]_/.test(x.id)).map(x => x.id); return ids.length === 40 && ids.every(i => KIT_SIT[i] && KIT_SIT[i].en && KIT_SIT[i].es && KIT_SIT[i].fr); }));
  // finish a run -> done mark
  await p.click('#m2startBtn'); await p.click('#m2skipBtn');
  await p.evaluate(() => { const f = document.getElementById('m2editor'); f.value = 'Hello, the heating is broken since Monday. Could you fix it, please? Thanks.'; f.dispatchEvent(new Event('input', { bubbles: true })); });
  await p.click('#m2finishBtn'); await p.waitForTimeout(300);
  ok('kit: finished run is marked done', await p.evaluate(() => Kit.sitDone('en_a2_20')));
  await p.evaluate(() => { Results.hide(); Modules[2].next(); }); await p.waitForTimeout(200);
  await p.click('[data-slvl="A2"]');
  ok('kit: the list shows the done mark', await p.evaluate(() => /✓/.test(document.querySelector('[data-sid="en_a2_20"]').textContent) && !/✓/.test(document.querySelector('[data-sid="en_a2_19"]').textContent)));
  ok('kit: mode Choose is remembered across reload', await (async () => { await p.reload(); await p.waitForTimeout(300); await p.click('#tab2'); await p.waitForTimeout(150); return p.evaluate(() => !document.getElementById('m2sitBox').hidden); })());
  ok('no page errors', p.errs.length === 0, p.errs.join('|'));
  await p.c.close(); await br.close(); srv.close();
  console.log('DONE');
})().catch(e => { console.error(e); process.exit(1); });
