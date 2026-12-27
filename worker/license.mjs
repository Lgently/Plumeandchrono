/* Plume & Chrono · worker/license.mjs · Funcion de Cloudflare (Workers) que valida la clave de licencia de Gumroad y abre el kit.
   NO se despliega desde GitHub Pages: se publica aparte con `wrangler deploy -c license.wrangler.toml` (ver worker/README.md).
   POST { key, device } -> 200 { ok:true, edition } | 402 refunded | 404 invalid | 409 device_limit | 503 unavailable.
   Guarda solo un contador de dispositivos por clave (hash de la clave + ids al azar). Nunca devuelve ni guarda el email del comprador.
   Entorno: GUMROAD_PRODUCTS (JSON { "<product_id>": "<edicion>" }), ACTIVATIONS (KV), ALLOWED_ORIGIN (opcional), MAX_DEVICES (opcional, 3). */
const VERIFY = 'https://api.gumroad.com/v2/licenses/verify', MAX_DEFAULT = 3;
const json = (o, status, origin) => new Response(status === 204 ? null : JSON.stringify(o), { status: status || 200, headers: { 'content-type': 'application/json', 'access-control-allow-origin': origin || '*', 'access-control-allow-headers': 'content-type', 'access-control-allow-methods': 'POST, OPTIONS', vary: 'origin' } });
async function sha(s) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }

/* Asks Gumroad about one key and one product, without raising the use counter. Resolves 'ok' | 'invalid' | 'refunded' | 'unavailable'. */
export async function ask(fetchFn, productId, key) {
  let res;
  try { res = await fetchFn(VERIFY, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ product_id: productId, license_key: key, increment_uses_count: 'false' }).toString() }); } catch (e) { return 'unavailable'; }
  if (res.status >= 500) return 'unavailable';
  let d = null; try { d = await res.json(); } catch (e) { /* no body */ }
  if (!d || d.success !== true) return res.status === 404 || res.status === 400 || (d && d.success === false) ? 'invalid' : 'unavailable';
  const p = d.purchase || {};
  return p.refunded === true || p.chargebacked === true ? 'refunded' : 'ok';
}

export async function handle(request, env, deps) {
  const fetchFn = (deps && deps.fetch) || fetch, origin = env.ALLOWED_ORIGIN || '*', reply = (o, s) => json(o, s, origin);
  if (request.method === 'OPTIONS') return reply({}, 204);
  if (request.method !== 'POST') return reply({ error: 'method' }, 405);
  if (origin !== '*' && request.headers.get('origin') && request.headers.get('origin') !== origin) return reply({ error: 'origin' }, 403);
  let b; try { b = await request.json(); } catch (e) { return reply({ error: 'bad_json' }, 400); }
  const key = String((b && b.key) || '').trim(), device = String((b && b.device) || '');
  if (key.length < 8 || key.length > 100 || /\s/.test(key)) return reply({ error: 'invalid' }, 404);
  if (!/^[A-Za-z0-9_-]{8,64}$/.test(device)) return reply({ error: 'bad_device' }, 400);
  let products; try { products = JSON.parse(env.GUMROAD_PRODUCTS || '{}'); } catch (e) { products = {}; }
  const ids = Object.keys(products); if (!ids.length) return reply({ error: 'unavailable' }, 503);
  let edition = '', down = false, refunded = false;
  for (const id of ids) {
    const r = await ask(fetchFn, id, key);
    if (r === 'ok') { edition = products[id]; break; }
    if (r === 'refunded') refunded = true;
    if (r === 'unavailable') down = true;
  }
  if (!edition) return refunded ? reply({ error: 'refunded' }, 402) : down ? reply({ error: 'unavailable' }, 503) : reply({ error: 'invalid' }, 404);
  const max = Number(env.MAX_DEVICES) || MAX_DEFAULT, k = 'act:' + await sha(key);
  const rec = (await env.ACTIVATIONS.get(k, 'json')) || { d: [] }, list = Array.isArray(rec.d) ? rec.d : [];
  if (list.indexOf(device) === -1) {
    if (list.length >= max) return reply({ error: 'device_limit', max }, 409);
    list.push(device); await env.ACTIVATIONS.put(k, JSON.stringify({ d: list }));
  }
  return reply({ ok: true, edition, devices: list.length, max });
}

export default { fetch: (request, env) => handle(request, env) };
