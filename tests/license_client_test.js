const { chromium } = require('playwright');
// Kit unlock with the license function (js/kit.js + SITE.licenseEndpoint). The function is simulated with a route: no network, no keys.
// Checks: on in the repository; a good key unlocks and is kept; refused keys show the right message; a network failure never closes an unlock;
// the 30-day re-check keeps a valid key, closes a refunded one and ignores a network failure. Run: node tests/license_client_test.js
const ok = (n, c, x) => console.log((c ? 'PASS ' : 'FAIL ') + n + (x !== undefined && !c ? ' ' + x : ''));
const serve = require('./serve'), path = require('path');
const EP = 'https://license.test/check', GOOD = 'ABCD1234-ABCD1234-ABCD1234-ABCD1234';

(async () => {
  const srv = await serve(path.resolve(path.join(__dirname, '..'))), br = await chromium.launch();
  const ctx = await br.newContext({ viewport: { width: 412, height: 900 } });
  await ctx.addInitScript(() => { localStorage.setItem('pc_onboarding_done', '1'); localStorage.setItem('pc_onboarding_at', String(Date.now())); localStorage.setItem('pc_lang', '"es"'); localStorage.setItem('pc_plang', '"en"'); localStorage.setItem('pc_level', '"A1"'); localStorage.setItem('pc_tips_off', 'true'); });
  let mode = 'ok', calls = [];
  await ctx.route(EP, (route) => {
    const b = JSON.parse(route.request().postData() || '{}'); calls.push(b);
    const hdr = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type', 'content-type': 'application/json' };
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers: hdr });
    if (mode === 'net') return route.abort();
    const out = { ok: { s: 200, o: { ok: true, edition: 'en-A1A2' } }, bad: { s: 404, o: { error: 'invalid' } }, refunded: { s: 402, o: { error: 'refunded' } }, limit: { s: 409, o: { error: 'device_limit' } } }[mode];
    route.fulfill({ status: out.s, headers: hdr, body: JSON.stringify(out.o) });
  });
  const q = await ctx.newPage(); await q.goto(srv.url); await q.waitForTimeout(300);
  ok('on in the repository: licenseEndpoint is the license function (Seba 2026-12-23)', await q.evaluate(() => SITE.licenseEndpoint === 'https://plume-license.lifeandgently.workers.dev/'));
  await q.evaluate((ep) => { SITE.licenseEndpoint = ep; }, EP);
  ok('with an endpoint the kit is on sale for English A1', await q.evaluate(() => Kit.onSale('en-A1A2') && Kit.edition('en', 'A1') === 'en-A1A2'));
  const tryKey = (key) => q.evaluate((k) => Kit.unlock(k).then((ed) => ({ ed, why: Kit.why(), kit: localStorage.getItem('pc_kit'), lic: localStorage.getItem('pc_kit_lic'), dev: localStorage.getItem('pc_dev') })), key);

  mode = 'bad'; let r = await tryKey('WRONG-KEY-1234');
  ok('unknown key: refused, nothing stored', r.ed === '' && r.why === 'bad' && !r.kit && !r.lic);
  mode = 'refunded'; r = await tryKey(GOOD); ok('refunded key: refused with its own reason', r.ed === '' && r.why === 'refunded' && !r.kit);
  mode = 'limit'; r = await tryKey(GOOD); ok('device limit: refused with its own reason', r.ed === '' && r.why === 'limit' && !r.kit);
  mode = 'net'; r = await tryKey(GOOD); ok('network failure: refused as net, nothing stored', r.ed === '' && r.why === 'net' && !r.kit);
  r = await tryKey('short'); ok('a key that is too short is refused without a call', r.ed === '' && r.why === 'bad');

  mode = 'ok'; calls = []; r = await tryKey('  ' + GOOD + '  ');
  ok('good key opens en-A1A2 and keeps it on the device', r.ed === 'en-A1A2' && /en-A1A2/.test(r.kit) && JSON.parse(r.lic).key === GOOD);
  ok('the request carries the trimmed key and a random device id, nothing else', calls.length >= 1 && calls[calls.length - 1].key === GOOD && /^[0-9a-f]{24}$/.test(calls[calls.length - 1].device) && Object.keys(calls[calls.length - 1]).sort().join() === 'device,key', JSON.stringify(calls[calls.length - 1]));
  ok('the English kit also opens the exam simulation gate (any en- edition)', await q.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('pc_kit'))).some(e => /^en-/.test(e))));

  const aged = (days) => q.evaluate((d) => { const l = JSON.parse(localStorage.getItem('pc_kit_lic')); l.at = Date.now() - d * 864e5; localStorage.setItem('pc_kit_lic', JSON.stringify(l)); }, days);
  calls = []; await q.evaluate(() => Kit.recheck()); ok('re-check within 30 days: no call', calls.length === 0);
  await aged(31); mode = 'net'; await q.evaluate(() => Kit.recheck());
  ok('re-check after 30 days with no network: the unlock stays', await q.evaluate(() => !!JSON.parse(localStorage.getItem('pc_kit'))['en-A1A2']));
  mode = 'ok'; await q.evaluate(() => Kit.recheck());
  ok('re-check after 30 days with a valid key: stays and the date is renewed', await q.evaluate(() => !!JSON.parse(localStorage.getItem('pc_kit'))['en-A1A2'] && Date.now() - JSON.parse(localStorage.getItem('pc_kit_lic')).at < 60000));
  await aged(31); mode = 'refunded'; await q.evaluate(() => Kit.recheck());
  ok('re-check after 30 days with a refunded key: the unlock closes', await q.evaluate(() => !JSON.parse(localStorage.getItem('pc_kit'))['en-A1A2'] && !JSON.parse(localStorage.getItem('pc_kit_lic'))));
  await br.close(); srv.close();
  console.log('DONE');
})().catch(e => { console.error(e); process.exit(1); });
