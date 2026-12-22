// Funcion de licencias (worker/license.mjs) con Gumroad y KV simulados: sin red, sin claves. Run: node tests/license_worker_test.js
const path = require('path'), { pathToFileURL } = require('url');
const ok = (n, c, x) => console.log((c ? 'PASS ' : 'FAIL ') + n + (x !== undefined && !c ? ' ' + x : ''));
const kv = () => { const m = new Map(); return { m, async get(k, t) { const v = m.get(k); return v === undefined ? null : t === 'json' ? JSON.parse(v) : v; }, async put(k, v) { m.set(k, String(v)); } }; };
const PID = 'AsPQXSV8p8JIhU0Mbdsuzg==', KEY = 'ABCD1234-ABCD1234-ABCD1234-ABCD1234';
const gum = (spec) => { const f = async (url, init) => { f.calls.push({ url, body: new URLSearchParams(init.body) }); const s = typeof spec === 'function' ? spec(f.calls[f.calls.length - 1]) : spec; if (s === 'throw') throw new Error('net'); return { status: s.status, json: async () => s.body }; }; f.calls = []; return f; };
const GOOD = { status: 200, body: { success: true, uses: 3, purchase: { refunded: false, chargebacked: false, email: 'buyer@example.com' } } };
const req = (b, o) => new Request('https://x.test/lic', { method: 'POST', headers: Object.assign({ 'content-type': 'application/json' }, o || {}), body: JSON.stringify(b) });
const mkEnv = (o) => Object.assign({ GUMROAD_PRODUCTS: JSON.stringify({ [PID]: 'en-A1A2' }), ACTIVATIONS: kv(), ALLOWED_ORIGIN: 'https://plume.lifeandgently.com' }, o || {});

(async () => {
  const W = await import(pathToFileURL(path.join(__dirname, '..', 'worker', 'license.mjs')).href);
  let env = mkEnv(), g = gum(GOOD), r = await W.handle(req({ key: KEY, device: 'dev-aaaaaaaa' }), env, { fetch: g }), j = await r.json();
  ok('valid key opens the edition and counts one device', r.status === 200 && j.ok === true && j.edition === 'en-A1A2' && j.devices === 1 && j.max === 3, JSON.stringify(j));
  const c = g.calls[0];
  ok('asks Gumroad with product_id and key, without raising the use counter', c.url === 'https://api.gumroad.com/v2/licenses/verify' && c.body.get('product_id') === PID && c.body.get('license_key') === KEY && c.body.get('increment_uses_count') === 'false');
  ok('the reply never carries the buyer email', !JSON.stringify(j).includes('buyer@'));
  ok('KV holds a hashed key and device ids only', [...env.ACTIVATIONS.m.keys()].every(k => /^act:[0-9a-f]{64}$/.test(k)) && ![...env.ACTIVATIONS.m.values()].some(v => v.includes('ABCD1234') || v.includes('buyer')));

  r = await W.handle(req({ key: KEY, device: 'dev-aaaaaaaa' }), env, { fetch: g }); j = await r.json();
  ok('the same device again does not use another slot', r.status === 200 && j.devices === 1);
  for (const d of ['dev-bbbbbbbb', 'dev-cccccccc']) r = await W.handle(req({ key: KEY, device: d }), env, { fetch: g });
  ok('third device still fits (limit 3)', r.status === 200 && (await r.json()).devices === 3);
  r = await W.handle(req({ key: KEY, device: 'dev-dddddddd' }), env, { fetch: g }); j = await r.json();
  ok('fourth device: 409 device_limit', r.status === 409 && j.error === 'device_limit' && j.max === 3);
  r = await W.handle(req({ key: KEY, device: 'dev-bbbbbbbb' }), env, { fetch: g });
  ok('a known device still works at the limit', r.status === 200);

  env = mkEnv(); r = await W.handle(req({ key: KEY, device: 'dev-aaaaaaaa' }), env, { fetch: gum({ status: 404, body: { success: false, message: 'That license does not exist for the provided product.' } }) });
  ok('unknown key: 404 invalid, no slot used', r.status === 404 && (await r.json()).error === 'invalid' && env.ACTIVATIONS.m.size === 0);
  env = mkEnv(); r = await W.handle(req({ key: KEY, device: 'dev-aaaaaaaa' }), env, { fetch: gum({ status: 200, body: { success: true, purchase: { refunded: true } } }) });
  ok('refunded purchase: 402 refunded', r.status === 402 && (await r.json()).error === 'refunded' && env.ACTIVATIONS.m.size === 0);
  env = mkEnv(); r = await W.handle(req({ key: KEY, device: 'dev-aaaaaaaa' }), env, { fetch: gum({ status: 200, body: { success: true, purchase: { chargebacked: true } } }) });
  ok('chargeback: 402 refunded', r.status === 402);
  env = mkEnv(); r = await W.handle(req({ key: KEY, device: 'dev-aaaaaaaa' }), env, { fetch: gum('throw') });
  ok('Gumroad unreachable: 503 unavailable (the app keeps the unlock)', r.status === 503 && (await r.json()).error === 'unavailable');
  r = await W.handle(req({ key: KEY, device: 'dev-aaaaaaaa' }), env, { fetch: gum({ status: 500, body: null }) });
  ok('Gumroad 500: 503 unavailable', r.status === 503);

  env = mkEnv({ GUMROAD_PRODUCTS: JSON.stringify({ 'OTHERid==': 'en-A1A2', [PID]: 'en-A1A2' }) });
  g = gum((q) => q.body.get('product_id') === PID ? GOOD : { status: 404, body: { success: false } });
  r = await W.handle(req({ key: KEY, device: 'dev-aaaaaaaa' }), env, { fetch: g });
  ok('two products: the key is tried on each until one accepts it', r.status === 200 && g.calls.length === 2);
  r = await W.handle(req({ key: KEY, device: 'dev-aaaaaaaa' }), mkEnv({ GUMROAD_PRODUCTS: '' }), { fetch: gum(GOOD) });
  ok('no products configured: 503, nothing is accepted', r.status === 503);

  r = await W.handle(req({ key: 'x', device: 'dev-aaaaaaaa' }), mkEnv(), { fetch: gum(GOOD) });
  ok('malformed key: 404 without calling Gumroad', r.status === 404);
  r = await W.handle(req({ key: KEY, device: '!!' }), mkEnv(), { fetch: gum(GOOD) });
  ok('malformed device id: 400', r.status === 400);
  r = await W.handle(req({ key: KEY, device: 'dev-aaaaaaaa' }, { origin: 'https://evil.test' }), mkEnv(), { fetch: gum(GOOD) });
  ok('other origin: 403', r.status === 403);
  r = await W.handle(new Request('https://x.test/lic', { method: 'GET' }), mkEnv(), { fetch: gum(GOOD) });
  ok('GET: 405', r.status === 405);
  r = await W.handle(new Request('https://x.test/lic', { method: 'OPTIONS' }), mkEnv(), { fetch: gum(GOOD) });
  ok('OPTIONS answers the preflight', r.status === 204 && r.headers.get('access-control-allow-origin') === 'https://plume.lifeandgently.com');
  console.log('DONE');
})();
