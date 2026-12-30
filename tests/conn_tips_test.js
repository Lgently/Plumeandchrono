const { chromium } = require('playwright');
// Browser test for the connector cards (what it is for + tip) in Written Expression and the hover text of the tabs. Run from the repository root:
//   node tests/conn_tips_test.js
// Prints PASS / FAIL per check, then DONE.
const path = require('path');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const ok = (n, c, x) => console.log((c ? 'PASS ' : 'FAIL ') + n + (x !== undefined ? ' ' + x : ''));
const serve = require('./serve');
(async () => {
  const srv = await serve(dir), b = await chromium.launch(), errs = [];
  for (const [ui, width] of [['es', 1024], ['es', 360], ['en', 1024], ['fr', 360]]) {
    const ctx = await b.newContext({ viewport: { width, height: 800 }, hasTouch: width < 600 });
    await ctx.addInitScript((l) => { localStorage.setItem('pc_onboarding_done', '1'); localStorage.setItem('pc_tips_off', 'true'); localStorage.setItem('pc_lang', JSON.stringify(l)); }, ui);
    const p = await ctx.newPage(), n = `${ui} ${width}: `; p.on('pageerror', e => errs.push(e.message));
    await p.goto(srv.url); await p.waitForTimeout(300);
    const miss = await p.evaluate(() => Bank.list('connectors').filter(c => { const x = ConnTips.get(c); return !x || !x.use || !x.tip; }).map(c => c.fr));
    ok(n + 'every connector has a use and a tip', !miss.length, miss.join(','));
    ok(n + 'each visible tab has a hover text', await p.evaluate(() => [...document.querySelectorAll('.tab')].every(x => x.title.length > 20)));
    await p.click('#tab2'); await p.click('#m2startBtn'); await p.waitForTimeout(200);
    const cards = () => p.evaluate(() => [...document.querySelectorAll('#m2connTips .conn-tip b')].map(e => e.textContent));
    const chips = await p.evaluate(() => [...document.querySelectorAll('#m2conns .chip b')].map(e => e.textContent));
    ok(n + 'planning shows a card for each of the two connectors, and only those', JSON.stringify(await cards()) === JSON.stringify(chips) && chips.length === 2, (await cards()).join(','));
    ok(n + 'the page is not wider than the screen', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    if (process.env.SHOTS) { await p.evaluate(() => document.activeElement.blur()); await p.locator('#m2connLabelEl').scrollIntoViewIfNeeded(); await p.screenshot({ path: `${process.env.SHOTS}/${ui}-${width}.png`, fullPage: true }); }
    await p.click('#m2skipBtn'); await p.waitForTimeout(200);
    ok(n + 'writing starts with the cards folded', !(await p.isVisible('#m2connTips')));
    await p.evaluate(() => document.querySelectorAll('#m2conns .chip')[1].click());
    ok(n + 'tapping a connector while writing shows its card and example', JSON.stringify(await cards()) === JSON.stringify([chips[1]]) && await p.isVisible('#m2connEx'));
    await ctx.close();
  }
  ok('no script error', !errs.length, errs.join(' | '));
  await b.close(); srv.close && srv.close(); console.log('DONE');
})();
