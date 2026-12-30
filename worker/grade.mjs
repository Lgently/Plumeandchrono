/* Plume & Chrono · worker/grade.mjs · Funcion de Cloudflare (Workers) para la correccion con IA del simulacro de escritura.
   NO se despliega desde GitHub Pages: se publica aparte con `wrangler deploy` (ver worker/README.md). No guarda ni registra los textos.
   Entorno: ANTHROPIC_API_KEY (secreto), LICENSES (KV: licencias), MODEL (opcional), ALLOWED_ORIGIN (opcional), DAILY_CAP (opcional). */
import { ITEMS } from './items.mjs';
import { buildPrompt, parseGrade, SIM_MAX_TEXT as MAX_TEXT, SIM_MIN_WORDS as MIN_WORDS } from './sim-prompt.mjs';
export { buildPrompt, parseGrade };

const DAILY_DEFAULT = 10, API = 'https://api.anthropic.com/v1/messages';
const json = (o, status, origin) => new Response(JSON.stringify(o), { status: status || 200, headers: { 'content-type': 'application/json', 'access-control-allow-origin': origin || '*', 'access-control-allow-headers': 'content-type', 'access-control-allow-methods': 'POST, OPTIONS', vary: 'origin' } });
async function sha(s) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
const norm = (c) => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
const words = (s) => (String(s).match(/\S+/g) || []).length;

export async function handle(request, env, deps) {
  const fetchFn = (deps && deps.fetch) || fetch, now = (deps && deps.now) || (() => new Date());
  const origin = env.ALLOWED_ORIGIN || '*', reply = (o, s) => json(o, s, origin);
  if (request.method === 'OPTIONS') return reply({}, 204);
  if (request.method !== 'POST') return reply({ error: 'method' }, 405);
  if (origin !== '*' && request.headers.get('origin') && request.headers.get('origin') !== origin) return reply({ error: 'origin' }, 403);
  let b; try { b = await request.json(); } catch (e) { return reply({ error: 'bad_json' }, 400); }
  const item = ITEMS[b && b.itemId], text = String((b && b.text) || '').replace(/\r/g, '').trim();
  if (!item) return reply({ error: 'bad_item' }, 400);
  if (text.length > MAX_TEXT) return reply({ error: 'too_long' }, 413);
  const code = norm(b.license); if (code.length < 6) return reply({ error: 'license' }, 401);
  const lh = await sha(code), rec = await env.LICENSES.get('lic:' + lh, 'json');
  if (!rec || !(rec.remaining > 0)) return reply({ error: rec ? 'no_credits' : 'license', remaining: rec ? 0 : undefined }, rec ? 402 : 401);
  const day = now().toISOString().slice(0, 10), dk = 'day:' + lh + ':' + day, used = Number(await env.LICENSES.get(dk)) || 0, cap = Number(env.DAILY_CAP) || DAILY_DEFAULT;
  if (used >= cap) return reply({ error: 'daily_cap', cap }, 429);
  if (words(text) < MIN_WORDS) return reply({ scores: null, reason: 'too_short', remaining: rec.remaining });
  const p = buildPrompt(item, text, b.uiLang);
  let res;
  try {
    res = await fetchFn(API, { method: 'POST', headers: { 'content-type': 'application/json', 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model: env.MODEL || 'claude-haiku-5-5', max_tokens: 1800, system: p.system, messages: [{ role: 'user', content: p.user }] }) });
  } catch (e) { return reply({ error: 'upstream' }, 502); }
  if (!res.ok) return reply({ error: 'upstream', status: res.status }, 502);
  const data = await res.json().catch(() => null), raw = data && data.content && data.content[0] && data.content[0].text;
  const g = parseGrade(raw, item.exam);
  if (!g) return reply({ error: 'bad_model_output' }, 502);          // nothing is charged to the learner
  if (g.scores === null) return reply({ scores: null, reason: g.reason, remaining: rec.remaining });
  rec.remaining -= 1; await env.LICENSES.put('lic:' + lh, JSON.stringify(rec)); await env.LICENSES.put(dk, String(used + 1), { expirationTtl: 172800 });
  return reply(Object.assign(g, { remaining: rec.remaining }));
}

export default { fetch: (request, env) => handle(request, env) };
