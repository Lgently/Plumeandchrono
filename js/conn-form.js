/* Plume & Chrono · js/conn-form.js · se carga después de js/review.js (usa ConnMatch) y antes de js/mod-writing.js.
   Revisión de FORMA de los conectores, gratis y sin IA (Expresión escrita, todos los modos): ConnForm.
   Los archivos de js/ comparten un mismo ámbito global (scripts clásicos, sin build): ver CONTAINMENT.md. */
'use strict';

/* =================== CONNECTOR FORM (pure, post-test only; never runs while writing) ===================
   Only what can be seen without understanding the text: a missing comma, two connectors for one relation, what may follow a
   connector, repetition. It never says that a connector is well used: whether it fits the meaning needs the AI correction (js/write-ai.js).
   When in doubt it stays silent: a missed slip is better than a wrong remark. English rules; other practice languages get only repetition.
   scan(text) gives at most MAX hints { kind, w, f?, n? }: kind = the i18n key m2cf_<kind>, w = connector, f = fragment of the text, n = times. */
const ConnForm = (function () {
  const MAX = 3;
  const SUBJ = "(?:I|you|he|she|it|we|they|there|the|this|these|those|my|your|his|her|our|their)(?:'\\p{L}+)?(?![\\p{L}'])";   // opens a clause or a noun; no that / many / much ("so many", "so that")
  const PRON = "(?:I|he|she|it|we|they|there)(?:'\\p{L}+)?(?![\\p{L}'])";
  const ANY = '\\p{L}';
  /* Connectors that take a comma when they open a sentence -> what must follow for the remark to be safe. Left out on purpose:
     Then, Next, So, Also, Thus, Instead, Besides, Similarly ("Then we left", "Next week", "Besides the price" are right without one). */
  const COMMA = {
    'however': SUBJ, 'moreover': ANY, 'nevertheless': ANY, 'therefore': ANY, 'for example': ANY, 'for instance': ANY, 'in conclusion': ANY,
    'on the other hand': ANY, 'all in all': ANY, 'even so': ANY, 'in addition': '(?!to(?!\\p{L}))\\p{L}', 'as a result': '(?!of(?!\\p{L}))\\p{L}',
    'to begin with': PRON, 'finally': PRON, 'first': PRON, 'after that': PRON
  };
  const ING_BASE = 'bring|sing|ring|swing|spring|sting|string|fling|cling|sling|wring|wing|ping';   // base forms that end in -ing
  const WORDS = /[\p{L}\p{N}][\p{L}\p{N}'\-]*/gu;
  const lc = (s) => String(s || '').trim().toLowerCase();
  const rx = (s, f) => new RegExp(s, f || 'iu');
  const bank = () => { try { return Bank.list('connectors') || []; } catch (e) { return []; } };
  const name = (w) => w[0].toUpperCase() + w.slice(1);
  /* Sentences as { t, end, prev }: end = closing mark ('' when the clock cut the text), prev = closing mark of the one before.
     A period inside a number (3.5) or an abbreviation with inner periods (a.m., e.g.) does not close a sentence. */
  function sentences(src) {
    const out = []; let from = 0, prev = '';
    const push = (to, end) => { const t = src.slice(from, to).replace(/^[\s"“”«(]+/, ''); if (/\p{L}/u.test(t)) { out.push({ t, end, prev }); prev = end; } };
    const re = /[.!?…]+(?=["”»)]*(?:\s|$))|\n+/g; let m;
    while ((m = re.exec(src)) !== null) {
      if (m[0] === '.' && /(?:^|[\s(])(?:\p{L}\.\p{L}|etc|mr|mrs|ms|dr|st|vs)$/iu.test(src.slice(Math.max(0, m.index - 6), m.index))) continue;
      push(m.index, m[0][0] === '\n' ? '\n' : m[0]); from = m.index + m[0].length;
      if (m[0][0] !== '\n') { const q = src.slice(from).match(/^["”»)]+/); if (q) from += q[0].length; }
    }
    push(src.length, ''); return out;
  }
  const frag = (s, n) => { const a = s.split(/\s+/); return a.slice(0, n).join(' ').replace(/[,;:]+$/, '') + (a.length > n ? ' …' : ''); };
  function english(src, sents, add) {
    let m;
    /* Forms that are wrong in any context */
    const W = '(?:^|[^\\p{L}])(';   // start of a word (no lookbehind: older tablets do not have it)
    if ((m = src.match(rx(W + 'in spite\\s+(?!of(?!\\p{L}))\\p{L}+)')))) add('spite', 'In spite of', m[1]);
    if ((m = src.match(rx(W + 'despite of(?!\\p{L})(?!\\s+course)\\s+\\p{L}+)')))) add('despite', 'Despite', m[1]);
    if ((m = src.match(rx(W + "(in spite of|due to|because of)\\s+(?:I|he|she|we|they)(?:'\\p{L}+)?\\s+\\p{L}+)")))) add('noun', name(lc(m[2]).replace(/\s+/g, ' ')), m[1]);
    if ((m = src.match(rx(W + 'in order to\\s+(?!(?:' + ING_BASE + ")(?!\\p{L}))\\p{L}{2,}ing)(?![\\p{L}'])")))) add('order', 'In order to', m[1]);
    sents.forEach(s => {
      /* One relation, two connectors: only when the first comma of the sentence is the one before but / so */
      if ((m = s.t.match(rx('^although\\s[^,;:]+,\\s*but\\s+' + SUBJ)))) add('twice', 'Although', 'Although … but');
      if ((m = s.t.match(rx('^because\\s(?!of(?!\\p{L}))[^,;:]+,\\s*so\\s+' + SUBJ)))) add('twice', 'Because', 'Because … so');
      /* A comma right after Although / Because, unless it opens an aside ("Although, I think, ...") */
      if ((m = s.t.match(rx('^(although|because)\\s*,\\s*' + SUBJ + '([^,]*)(,?)'))) && !(m[3] && (m[2].match(WORDS) || []).length < 3)) add('nocomma', name(lc(m[1])), frag(s.t, 4));
      /* Missing comma after the opening connector (start of the sentence or after a semicolon) */
      s.t.split(';').forEach(part => {
        const p = part.trim();
        for (const w in COMMA) {
          if (!rx('^' + w.replace(/ /g, '\\s+') + '\\s+' + COMMA[w]).test(p)) continue;
          if (w === 'however' && p.indexOf(',') !== -1) continue;   // "However the story ends, I liked it" = no matter how
          add('comma', name(w), frag(p, w.split(' ').length + 2)); break;
        }
      });
      /* Because / Although / Whereas with no main clause in sight. Silent after a question (an answer) and when the clock cut the sentence. */
      if (/^[.!…]/.test(s.end) && !/\?/.test(s.prev) && !/[,;:–—]/.test(s.t) && (m = s.t.match(rx('^(because(?!\\s+of(?!\\p{L}))|although|whereas)\\s+\\p{L}')))) add('sub', name(lc(m[1])), frag(s.t, 4));
    });
  }
  function repetition(text, sents, add) {
    const total = (text.match(WORDS) || []).length, limit = Math.max(3, Math.ceil(total / 40));   // longer texts may repeat more
    const startsWith = (s, w) => rx('^' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s+') + "(?![\\p{L}'])").test(s.t);
    bank().forEach(c => {
      const w = lc(c.fr), starts = sents.map(s => startsWith(s, w));
      const n = w === 'first' || w === 'since' ? starts.filter(Boolean).length   // "my first job", "since 2020" are not the connector
        : ConnMatch.find(text, c).filter(h => h.ok && !(w === 'because' && /^\s+of(?!\p{L})/iu.test(text.slice(h.e)))).length;
      if (n >= limit) add('repeat', c.fr, '', n);
      else if (w !== 'since' && starts.some((x, i) => x && starts[i + 1])) add('row', c.fr);
    });
  }
  function scan(text) {
    const src = String(text || '').replace(/[’‘]/g, "'"), out = [], seen = new Set();
    if (!src.trim()) return out;
    const add = (kind, w, f, n) => { if (seen.has(kind + w)) return; seen.add(kind + w); out.push({ kind, w, f: String(f || '').replace(/\s+/g, ' ').replace(/'/g, '’'), n }); };
    try {
      const sents = sentences(src);
      if (PRACTICE.code === 'en') english(src, sents, add);
      repetition(src, sents, add);
    } catch (e) { return []; }
    const ORDER = ['spite', 'despite', 'noun', 'order', 'twice', 'nocomma', 'comma', 'sub', 'repeat', 'row'];   // surest first
    return out.sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind)).slice(0, MAX);
  }
  /* list: the remarks, or the "nothing to check" line when a connector was used. note: what this check does not do. */
  function list(hints, any) {
    const q = (s) => lang === 'en' ? `"${s}"` : `«\u00a0${s}\u00a0»`, L = Array.isArray(hints) ? hints : [];
    return L.length ? `<ul class="obs mt-2" id="rvForm">${L.map(h => `<li>${esc(t('m2cf_' + h.kind)(q(h.w), h.kind === 'repeat' ? h.n : q(h.f)))}</li>`).join('')}</ul>` : any ? `<p class="rv-note" id="rvForm">${esc(t('m2cfNone'))}</p>` : '';
  }
  const note = () => `<p class="rv-note" id="rvFormNote">${esc(t('m2freeNote'))}</p>`;
  return { scan, list, note };
})();
