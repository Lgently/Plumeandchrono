const { chromium } = require('playwright');
// Browser test for the ad block of Results (2026-12-29). Run from the repository root:
//   node tests/ads_test.js
// The Google script is replaced by a stub that draws a box 400 px tall. Prints PASS / FAIL per check, then DONE.
const path = require('path');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const ok = (n, c, x) => console.log((c ? 'PASS ' : 'FAIL ') + n + (x !== undefined ? ' ' + x : ''));
const serve = require('./serve');
const STUB = `(() => { const draw = () => document.querySelectorAll('ins.adsbygoogle:empty').forEach(i => { window.__w = i.offsetWidth; if (window.__empty) { i.setAttribute('data-ad-status', 'unfilled'); return; } const d = document.createElement('div'); d.id = 'fakeAd'; d.style.cssText = 'width:100%;height:400px'; i.appendChild(d); }); window.adsbygoogle = { push: draw }; draw(); })();`;
(async () => {
  const srv = await serve(dir), b = await chromium.launch();
  const open = async (consent, w, lang = 'en', empty = false) => {
    const ctx = await b.newContext({ viewport: { width: w, height: 860 } });
    await ctx.addInitScript(([c, l, e]) => { localStorage.setItem('pc_onboarding_done', '1'); localStorage.setItem('pc_tips_off', 'true'); localStorage.setItem('pc_lang', JSON.stringify(l)); if (c) localStorage.setItem('pc_ads_consent', JSON.stringify(c)); window.__empty = e; }, [consent, lang, empty]);
    const p = await ctx.newPage(); p.errs = []; p.google = 0; p.on('pageerror', e => p.errs.push(e.message));
    await p.route('**/pagead2.googlesyndication.com/**', r => { p.google++; r.fulfill({ contentType: 'text/javascript', body: STUB }); });
    await p.goto(srv.url); await p.waitForTimeout(300);
    p.google0 = p.google;
    await p.evaluate(() => Results.show(1, { score: 40, wpm: 42, acc: 97, errors: 1, correct: 200, level: 'A1', title: 'Test', reason: 'done' }));
    await p.waitForTimeout(500); return p;
  };
  for (const w of [375, 1024]) {
    const p = await open('yes', w);
    const m = await p.evaluate(() => { const s = $('adSlot'), a = $('fakeAd'), c = document.querySelector('.rv-card'); if (!a) return null; const sr = s.getBoundingClientRect(), ar = a.getBoundingClientRect(); return { ins: window.__w, slot: s.clientWidth, fits: ar.bottom <= sr.bottom + 1 && ar.right <= sr.right + 1, side: c.scrollWidth <= c.clientWidth }; });
    ok(w + 'px: the ad gets the full width of its box', !!m && m.ins >= 250 && Math.abs(m.ins - m.slot) < 2, JSON.stringify(m));
    ok(w + 'px: a 400 px tall ad is not cut', !!m && m.fits);
    ok(w + 'px: the results card has no side scroll', !!m && m.side);
    ok(w + 'px: no page errors', !p.errs.length, p.errs.join(' | ') || undefined);
    await p.context().close();
  }
  let p = await open('yes', 375, 'en', true);
  ok('no ad available: the block is hidden', await p.evaluate(() => getComputedStyle($('adWrap')).display === 'none'));
  await p.context().close();
  p = await open('no', 375);
  ok('rejected: Google is never called and the block is hidden', p.google === 0 && await p.evaluate(() => getComputedStyle($('adWrap')).display === 'none'));
  await p.context().close();
  for (const l of ['en', 'es', 'fr']) {
    p = await open('', 375, l);
    const txt = await p.evaluate(() => $('adcTxt').textContent);
    ok(l + ': undecided, the notice shows and Google is not called', p.google === 0 && txt.length > 40);
    ok(l + ': the notice does not ask for support', !/keep it going|helps|support|ayuda|apoy|aide|soutien|faire vivre/i.test(txt));
    await p.context().close();
  }
  await b.close(); srv.close(); console.log('DONE');
})().catch(e => { console.log('FAIL crash ' + e.message); console.log('DONE'); process.exit(1); });
