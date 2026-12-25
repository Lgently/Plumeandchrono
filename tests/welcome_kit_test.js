const { chromium } = require('playwright');
// Kit question in the welcome card and the footer (js/welcome.js + js/kit.js). The license function is simulated: no network, no real keys.
// Checks: the card asks while no kit is unlocked; the form unfolds, keeps a half-typed key, shows a refusal and accepts a good key;
// after that neither the card nor the footer asks again; the unfolded card fits small phones. Run: node tests/welcome_kit_test.js
const ok = (n, c, x) => console.log((c ? 'PASS ' : 'FAIL ') + n + (x !== undefined && !c ? ' ' + x : ''));
const serve = require('./serve'), path = require('path'), fs = require('fs'), SHOTS = process.env.SHOTS || '';
const GOOD = 'ABCD1234-ABCD1234-ABCD1234-ABCD1234';
(async () => {
  const srv = await serve(path.resolve(path.join(__dirname, '..'))), br = await chromium.launch();
  const visit = async (w, h, ui, seed) => {
    const ctx = await br.newContext({ viewport: { width: w, height: h }, hasTouch: w < 900, deviceScaleFactor: SHOTS ? 2 : 1 });
    await ctx.addInitScript((s) => { if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', '1'); for (const k in s) localStorage.setItem(k, s[k]); }, Object.assign({ pc_tips_off: 'true', pc_lang: JSON.stringify(ui) }, seed || {}));
    await ctx.route('https://plume-license.lifeandgently.workers.dev/**', (r) => {
      const hdr = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type', 'content-type': 'application/json' };
      if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 204, headers: hdr });
      const good = JSON.parse(r.request().postData() || '{}').key === GOOD;
      return r.fulfill({ status: good ? 200 : 404, headers: hdr, body: JSON.stringify(good ? { ok: true, edition: 'en-A1A2' } : { error: 'invalid' }) });
    });
    const p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); p.ctx = ctx;
    await p.goto(srv.url); await p.waitForTimeout(3000); return p;
  };
  const shot = async (p, n) => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await p.screenshot({ path: path.join(SHOTS, n + '.png') }); } };
  const has = (p, s) => p.evaluate((s) => { const e = document.querySelector(s); return !!e && !e.hidden && e.getClientRects().length > 0; }, s);

  let p = await visit(1280, 800, 'es');
  ok('first visit: the card asks about the kit', await has(p, '#wKitAsk') && /¿Tienes un kit de Plume\?/.test(await p.textContent('#welcomeSheet')));
  await shot(p, 'pc-1-pregunta');
  await p.click('#wKitAsk');
  ok('the button unfolds the key form and focuses it', await p.evaluate(() => document.activeElement && document.activeElement.id === 'wKitInput'));
  await p.fill('#wKitInput', 'WRONG-KEY-1234'); await p.click('[data-wlv=A2]');
  ok('changing the level keeps the typed key', await p.inputValue('#wKitInput') === 'WRONG-KEY-1234');
  await p.click('#wKitForm button'); await p.waitForTimeout(400);
  ok('a wrong key shows the message and keeps asking', /no funciona/.test(await p.textContent('#wKitMsg')) && await has(p, '#wKitInput'));
  await p.fill('#wKitInput', GOOD); await shot(p, 'pc-2-clave'); await p.press('#wKitInput', 'Enter'); await p.waitForTimeout(400);
  ok('a good key confirms in the card', await has(p, '#wKitOk') && !(await has(p, '#wKitInput')));
  await shot(p, 'pc-3-activado');
  await p.click('#wStart'); await p.waitForTimeout(300);
  ok('the level chosen before the key is applied', await p.evaluate(() => Levels.cur === 'A2'));
  ok('footer link gone once unlocked', !(await has(p, '#kitBtn')));
  await p.click('#guideBtn'); await p.waitForTimeout(300);
  ok('reopened card does not ask again', !(await has(p, '#wKitAsk')) && !(await has(p, '#wKitInput')));
  await p.click('#wStart'); await p.evaluate(() => localStorage.setItem('pc_onboarding_at', String(Date.now() - 8 * 864e5))); await p.reload(); await p.waitForTimeout(3000);
  ok('weekly card does not ask again', await has(p, '#wStart') && !(await has(p, '#wKitAsk')));
  ok('no page errors', p.errs.length === 0, JSON.stringify(p.errs)); await p.ctx.close();

  p = await visit(412, 780, 'es', { pc_onboarding_done: '1', pc_onboarding_at: String(Date.now()) });
  ok('card closed before: the footer link is there', await has(p, '#kitBtn'));
  await p.locator('.legal-links').scrollIntoViewIfNeeded(); await shot(p, 'celular-pie');
  await p.click('#kitBtn'); await p.waitForTimeout(300);
  ok('footer link opens the card with the form', await has(p, '#wKitInput') && await p.evaluate(() => document.activeElement.id === 'wKitInput'));
  await p.keyboard.press('Escape'); await p.click('#guideBtn'); await p.waitForTimeout(300);
  ok('Guide opens it folded again', await has(p, '#wKitAsk')); await p.ctx.close();

  await Promise.all([[320, 568], [360, 640], [412, 780], [1024, 600]].flatMap(([w, h]) => ['en', 'es', 'fr'].map(async (ui) => {
    const q = await visit(w, h, ui); await q.waitForTimeout(1500);   // entrance over: the card is at its final place
    if (w === 412 && ui === 'es') await shot(q, 'celular-1-pregunta');
    await q.click('#wKitAsk'); await q.fill('#wKitInput', 'WRONG-KEY-1234'); await q.click('#wKitForm button'); await q.waitForTimeout(400);
    const m = await q.evaluate(() => { const c = document.querySelector('#welcomeSheet .sheet'), r = c.getBoundingClientRect(); return { sh: c.scrollHeight, ch: c.clientHeight, sw: c.scrollWidth - c.clientWidth, top: r.top, b: r.bottom, vh: innerHeight }; });
    if (w === 412 && ui === 'es') await shot(q, 'celular-2-clave');
    ok(`${w} x ${h} ${ui}: unfolded card fits`, m.sh <= m.ch + 1 && m.sw <= 0 && m.top >= 0 && m.b <= m.vh, JSON.stringify(m)); await q.ctx.close();
  })));
  await br.close(); srv.close && srv.close(); console.log('DONE'); process.exit(0);
})().catch(e => { console.log('FAIL exception ' + e.message); process.exit(1); });
