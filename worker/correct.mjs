/* Plume & Chrono · worker/correct.mjs · Funcion de Cloudflare (Workers): correccion con IA de Expresion escrita (ingles, A1 a C2, kit abierto).
   NO se despliega desde GitHub Pages: se publica aparte con `wrangler deploy -c correct.wrangler.toml` (ver worker/README.md). No guarda ni registra los textos.
   POST { key, itemId, text, lang } o, en tema libre, { key, itemId: 'own', tone, level, text, lang }. `lang` = idioma de las explicaciones: es | en | fr (sin dato, es)
     -> 200 { good, errors: [{ original, fix, why, at }], unfinished: [{ original, why, at }], missed: [{ original, fix, why }], suggestions: [{ original, suggestion, why }], task_check, corrected, left } | { error }.
   `unfinished` = frases sin terminar (el prompt las marca con " ..."): son un aviso, no se aplican. `missed` = correcciones que no se pudieron ubicar en el texto.
   `suggestions` = ideas opcionales sobre algo que ya esta bien (B2 o mas): nunca se aplican.
   Contrato TONE: formal | semiformal | informal | none. Con consigna, el tono sale de write-items.mjs (el navegador no lo decide); en tema libre lo elige el alumno.
   `corrected` se arma aca, aplicando `errors` al texto: nunca hay un cambio que la lista no explique.
   Entorno: ANTHROPIC_API_KEY (secreto), CORRECT_KV (KV), GUMROAD_PRODUCTS (JSON { "<product_id>": "<edicion>" }), MODEL, MODELS (JSON opcional { "B2": "<modelo>" }: modelo por nivel; el resto usa MODEL), ALLOWED_ORIGIN, KEY_TOTAL (correcciones por clave en total, 500), GLOBAL_DAILY_CAP (opcionales). */
import { promptFor, LANGS } from './correct-prompt.mjs';
import { WRITE_ITEMS } from './write-items.mjs';
import { ask } from './license.mjs';
import { ITEMS } from './items.mjs';
import { buildPrompt, parseGrade, SIM_MAX_TEXT, SIM_MIN_WORDS } from './sim-prompt.mjs';

export const TONES = ['formal', 'semiformal', 'informal', 'none'];
export const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
export const MAX_TOKENS = 8000;   // reasoning included: about two thirds of the answer
const MAX_TEXT = 3000, MIN_WORDS = 5, KEY_TOTAL = 500, ALL_CAP = 150, EDITION = /^en-/, API = 'https://api.anthropic.com/v1/messages', WAITS = [1500, 5000];

const json = (o, status, origin) => new Response(status === 204 ? null : JSON.stringify(o), { status: status || 200, headers: { 'content-type': 'application/json', 'access-control-allow-origin': origin || '*', 'access-control-allow-headers': 'content-type', 'access-control-allow-methods': 'POST, OPTIONS', vary: 'origin' } });
async function sha(s) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
const str = (v, max) => (typeof v === 'string' ? v : '').slice(0, max);

/* Same shape as in the tests of prompt 1.8: do not change it without testing again. */
export const buildUser = (item, text) => `LEVEL: ${item.level}\nTONE: ${item.tone}\nTASK: ${item.text}\nLEARNER_TEXT:\n${text}`;
export function modelFor(env, level) { let m = {}; try { m = JSON.parse(env.MODELS || '{}') || {}; } catch (e) { /* bad JSON: the default model */ } return (typeof m[level] === 'string' && m[level]) || env.MODEL || 'claude-haiku-5-5'; }

/* First place of `frag` from `from` on that does not cut a word ("a" must not match inside "cat"). */
function place(text, frag, from) {
  const L = /[\p{L}\p{N}]/u, first = L.test(frag[0]), last = L.test(frag[frag.length - 1]);
  for (let i = text.indexOf(frag, from); i !== -1; i = text.indexOf(frag, i + 1)) {
    if (!(first && i > 0 && L.test(text[i - 1])) && !(last && i + frag.length < text.length && L.test(text[i + frag.length]))) return i;
  }
  return -1;
}
/* Rule 12 of the prompt: an unfinished sentence comes back with " ..." at the end. The dots are a hint for the learner, never part of the corrected text. */
const DOTS = /\s*(?:\.{3}|\u2026)\s*$/, bare = (s) => s.replace(/[\s.,;:!?\u2026]+$/, '');
function undot(original, fix) {
  if (!DOTS.test(fix) || DOTS.test(original)) return { fix, open: false };
  const f = bare(fix.replace(DOTS, ''));
  return { fix: f === bare(original) ? original : f + original.slice(bare(original).length), open: true };
}
/* Applies the entries whose `original` is in the text, differs from `fix` and does not overlap another entry. The rest goes to `missed`, so that nothing gets lost in silence. */
export function applyErrors(text, list) {
  const ok = [], missed = []; let cur = 0;
  for (const e of Array.isArray(list) ? list : []) {
    const original = str(e && e.original, MAX_TEXT), fix = e && typeof e.fix === 'string' ? str(e.fix, MAX_TEXT) : null, why = str(e && e.why, 400);
    if (!original.trim() || fix === null || original === fix || !why) continue;
    const free = (i) => i !== -1 && ok.every(x => i >= x.at + x.original.length || i + original.length <= x.at);
    let at = place(text, original, cur); if (!free(at)) at = place(text, original, 0);
    if (!free(at)) { missed.push({ original, fix, why }); continue; }
    const u = undot(original, fix); ok.push({ original, fix: u.fix, why, at, open: u.open }); cur = at + original.length;
  }
  ok.sort((a, b) => a.at - b.at);
  let out = '', p = 0; for (const e of ok) { out += text.slice(p, e.at) + e.fix; p = e.at + e.original.length; }
  return {
    errors: ok.filter(e => e.fix !== e.original).map(({ original, fix, why, at }) => ({ original, fix, why, at })),
    unfinished: ok.filter(e => e.open).map(({ original, why, at }) => ({ original, why, at })),
    placed: ok.length, missed, corrected: out + text.slice(p)
  };
}
/* Optional ideas, only from B2 on: the phrase must be in the text and outside every correction. */
export function pickSuggestions(text, list, level, taken) {
  if (LEVELS.indexOf(level) < LEVELS.indexOf('B2')) return [];
  const out = [];
  for (const s of Array.isArray(list) ? list : []) {
    const original = str(s && s.original, MAX_TEXT), suggestion = str(s && s.suggestion, MAX_TEXT), why = str(s && s.why, 400);
    if (!original.trim() || !suggestion.trim() || !why || original === suggestion) continue;
    const at = place(text, original, 0); if (at === -1 || taken.some(x => at < x.at + x.original.length && x.at < at + original.length)) continue;
    out.push({ original, suggestion, why });
  }
  return out.slice(0, 3);
}
export function parseCorrection(raw, text, level) {
  let o; try { const m = String(raw).match(/\{[\s\S]*\}/); o = JSON.parse(m ? m[0] : raw); } catch (e) { return null; }
  if (!o || !Array.isArray(o.errors)) return null;
  const r = applyErrors(text, o.errors);
  if (o.errors.length && r.placed * 2 < o.errors.length) return null;      // most of the list does not match the text: not a usable answer
  return { good: (Array.isArray(o.good) ? o.good : []).map(x => str(x, 300)).filter(Boolean).slice(0, 3), errors: r.errors, unfinished: r.unfinished, missed: r.missed, suggestions: pickSuggestions(text, o.suggestions, level, r.errors.concat(r.unfinished)), task_check: str(o.task_check, 500), corrected: r.corrected };
}

export async function handle(request, env, deps) {
  const d = deps || {}, fetchFn = d.fetch || fetch, now = d.now || (() => new Date()), sleep = d.sleep || (ms => new Promise(r => setTimeout(r, ms)));
  const origin = env.ALLOWED_ORIGIN || '*', reply = (o, s) => json(o, s, origin), KV = env.CORRECT_KV;
  if (request.method === 'OPTIONS') return reply({}, 204);
  if (request.method !== 'POST') return reply({ error: 'method' }, 405);
  if (origin !== '*' && request.headers.get('origin') !== origin) return reply({ error: 'origin' }, 403);
  let b; try { b = await request.json(); } catch (e) { return reply({ error: 'bad_json' }, 400); }
  b = b || {};
  const text = (typeof b.text === 'string' ? b.text : '').replace(/\r/g, '').trim();
  const sim = b.sim === true, bank = sim ? ITEMS : WRITE_ITEMS;   // sim: the writing exam simulation (score, notes, corrected text)
  let item = Object.prototype.hasOwnProperty.call(bank, b.itemId) ? bank[b.itemId] : null;
  if (!sim && b.itemId === 'own') {
    if (TONES.indexOf(b.tone) === -1 || LEVELS.indexOf(b.level) === -1) return reply({ error: 'bad_tone' }, 400);
    item = { text: 'FREE PRACTICE', tone: b.tone, level: b.level };
  }
  if (!item) return reply({ error: 'bad_item' }, 400);
  const lang = LANGS.indexOf(b.lang) !== -1 ? b.lang : 'es';
  if (text.length > (sim ? SIM_MAX_TEXT : MAX_TEXT)) return reply({ error: 'too_long' }, 413);
  if ((text.match(/\S+/g) || []).length < (sim ? SIM_MIN_WORDS : MIN_WORDS)) return reply({ error: 'too_short' }, 422);

  const key = String(b.key || '').trim();
  if (key.length < 8 || key.length > 100 || /\s/.test(key)) return reply({ error: 'license' }, 401);
  const h = await sha(key);
  if (await KV.get('ok:' + h) !== '1') {                      // the kit key is checked with Gumroad at most once a day
    let products; try { products = JSON.parse(env.GUMROAD_PRODUCTS || '{}'); } catch (e) { products = {}; }
    let good = false, down = false;
    for (const id of Object.keys(products).filter(x => EDITION.test(products[x]))) { const r = await ask(fetchFn, id, key); if (r === 'ok') { good = true; break; } if (r === 'unavailable') down = true; }
    if (!good) return down ? reply({ error: 'upstream' }, 503) : reply({ error: 'license' }, 401);
    await KV.put('ok:' + h, '1', { expirationTtl: 86400 });
  }
  const day = now().toISOString().slice(0, 10), kk = 'used:' + h, ka = 'all:' + day, ttl = { expirationTtl: 172800 };
  const cap = Number(env.KEY_TOTAL) || KEY_TOTAL, used = Number(await KV.get(kk)) || 0, all = Number(await KV.get(ka)) || 0;
  if (used >= cap) return reply({ error: 'no_credits', cap }, 402);   // corrections included in the kit: no daily limit per key
  if (all >= (Number(env.GLOBAL_DAILY_CAP) || ALL_CAP)) return reply({ error: 'busy' }, 503);
  await KV.put(ka, String(all + 1), ttl);                       // counts every attempt: this is the brake on the spend

  const prompt = sim ? buildPrompt(item, text, lang) : { system: promptFor(lang), user: buildUser(item, text) };
  const init = { method: 'POST', headers: { 'content-type': 'application/json', 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model: modelFor(env, item.level), max_tokens: MAX_TOKENS, output_config: { effort: 'medium' }, system: prompt.system, messages: [{ role: 'user', content: prompt.user }] }) };
  let res = null;
  for (let i = 0; ; i++) {
    try { res = await fetchFn(API, init); } catch (e) { res = null; }
    if ((res && res.status !== 429 && res.status !== 529) || i >= WAITS.length) break;   // rate limit, overload or no connection: wait and try again
    await sleep(WAITS[i] + Math.floor(Math.random() * 500));       // small random extra, so that waiting requests do not come back together
  }
  if (!res || !res.ok) return reply({ error: 'upstream' }, 502);
  const data = await res.json().catch(() => null), blocks = data && Array.isArray(data.content) ? data.content : [];
  const raw = blocks.filter(x => x.type === 'text').map(x => x.text).join('');
  const g = data && data.stop_reason !== 'max_tokens' ? (sim ? parseGrade(raw, item.exam) : parseCorrection(raw, text, item.level)) : null;
  if (!g) return reply({ error: 'bad_model_output' }, 502);     // does not count for the learner
  if (sim && g.scores === null) return reply({ scores: null, reason: g.reason, remaining: cap - used });   // not gradable: does not count for the learner
  await KV.put(kk, String(used + 1));                           // no expiry: the total of the key
  return reply(Object.assign(g, sim ? { remaining: cap - used - 1 } : { left: cap - used - 1 }));
}

export default { fetch: (request, env) => handle(request, env) };
