// Exercise bank validator: reads exercises.js and checks the content rules. It never changes exercises.js.
//   node tests/bank_check.js            run every check (no browser needed, takes about a second)
//   node tests/bank_check.js --freeze   add the ids that are new in exercises.js to tests/bank_ids.json (never removes one)
// Output follows the other tests: one PASS or FAIL line per check, then DONE. Exit code 1 when a check fails.
//   FAIL  a rule is broken: the CI turns red.
//   KNOWN a problem already listed in tests/bank_known.json (found earlier, waiting for Seba's OK to fix): reported, does not fail.
//   WARN  worth a look, never fails (new ids not frozen yet, repeated titles, uneven counts…).
// Rules come from the content audits (banco-tanda2/herramientas/check.py, check2.py) and the project rules:
// stable ids, levels A1–C1, FR/EN/ES, Sprint EN only ASCII plus ’, no curly quotes “ ” in any language,
// Reading with 3 questions x 4 different options and one right answer, no empty fields, no double spaces or odd characters.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');

const ROOT = path.join(__dirname, '..');
const IDS_FILE = path.join(__dirname, 'bank_ids.json');
const KNOWN_FILE = path.join(__dirname, 'bank_known.json');
const LANGS = ['en'];   // practice banks: English only since 2026-12-10 (fr and es banks removed; the interface still has EN | ES | FR)
const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1'];
const MODES = ['sprint', 'improv', 'connectors', 'reading'];
const ID_MODES = ['sprint', 'improv', 'reading'];           // modes whose items carry a stable id
const ID_TAG = { sprint: 'sp_', improv: '', reading: 'rd_' };

// ---------- load the bank exactly as the browser does (window.PC_BANK), in a sandbox ----------
const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'exercises.js'), 'utf8'), sandbox, { filename: 'exercises.js' });
const BANK = sandbox.window.PC_BANK;

const issues = [];   // { rule, id, field, msg, warn }
const err = (rule, id, field, msg) => issues.push({ rule, id, field, msg, warn: false });
const warn = (rule, id, field, msg) => issues.push({ rule, id, field, msg, warn: true });
const isStr = v => typeof v === 'string' && v.trim() !== '';
const label = it => (it && (it.id || it.word || it.fr)) || '?';

// Every string inside an item, with its path (text, qs.0.o.2…), to run the text rules on all of them.
function strings(obj, f, p = '') {
  for (const k of Object.keys(obj)) {
    const v = obj[k], key = p + k;
    if (typeof v === 'string') f(key, v);
    else if (v && typeof v === 'object') strings(v, f, key + '.');
  }
}

// ---------- 1. structure ----------
if (!BANK || typeof BANK !== 'object' || !BANK.langs) {
  console.log('FAIL structure: window.PC_BANK or PC_BANK.langs is missing');
  console.log('DONE'); process.exit(1);
}
if (JSON.stringify(BANK.levels) !== JSON.stringify(LEVELS)) err('structure', '-', 'levels', `PC_BANK.levels is ${JSON.stringify(BANK.levels)}, expected ${JSON.stringify(LEVELS)}`);
for (const l of Object.keys(BANK.langs)) if (!LANGS.includes(l)) err('structure', '-', 'langs', `unknown language "${l}"`);
for (const l of LANGS) {
  if (!BANK.langs[l]) { err('structure', '-', 'langs', `language "${l}" is missing`); continue; }
  for (const m of MODES) if (!Array.isArray(BANK.langs[l][m])) err('structure', '-', `${l}.${m}`, 'mode is missing or not a list');
}

// ---------- walk every item ----------
const items = [];   // { lang, mode, it }
for (const l of LANGS) for (const m of MODES) for (const it of (BANK.langs[l] && BANK.langs[l][m]) || []) items.push({ lang: l, mode: m, it });

const idsSeen = new Map();   // id -> "lang/mode"
const textsSeen = new Map(), titlesSeen = new Map();

for (const { lang, mode, it } of items) {
  const id = label(it);
  if (!it || typeof it !== 'object') { err('fields', id, '-', 'item is not an object'); continue; }

  // ---------- 2. required fields ----------
  const need = { sprint: ['id', 'level', 'theme', 'title', 'text'], improv: ['id', 'level', 'kind', 'theme', 'text'],
                 connectors: ['type', 'en', 'es', 'ex'], reading: ['id', 'level', 'theme', 'title', 'text'] }[mode];
  for (const f of need) if (!isStr(it[f])) err('fields', id, f, 'missing or empty');
  if (mode === 'connectors' && !isStr(it.fr) && !isStr(it.word)) err('fields', id, 'word', 'missing word (fr / word)');

  // ---------- 3. level ----------
  if (mode !== 'connectors' && !LEVELS.includes(it.level)) err('level', id, 'level', `"${it.level}" is not one of ${LEVELS.join(', ')}`);
  if (mode === 'connectors') {
    if (!Array.isArray(it.lv) || !it.lv.length) err('level', id, 'lv', 'needs a non-empty list of levels');
    else for (const v of it.lv) if (!LEVELS.includes(v)) err('level', id, 'lv', `"${v}" is not a level`);
    if (!['informal', 'semiformal', 'formal'].includes(it.tone)) err('connectors', id, 'tone', `connector tone must be informal, semiformal or formal (is ${JSON.stringify(it.tone)})`);
  }

  // ---------- 4. Written Expression ----------
  if (mode === 'improv') {
    if (it.kind !== 'letter' && it.kind !== 'opinion') err('improv', id, 'kind', `"${it.kind}" must be letter or opinion`);
    if (!Number.isInteger(it.goal) || it.goal <= 0) err('improv', id, 'goal', `goal must be a whole number above 0 (is ${JSON.stringify(it.goal)})`);
    // tone (A1–A2 prompts, base of the kit route): informal, semiformal or formal; A1 has no formal prompt
    if ((it.level === 'A1' || it.level === 'A2') && !['informal', 'semiformal', 'formal'].includes(it.tone)) err('improv', id, 'tone', `A1–A2 prompts need tone informal, semiformal or formal (is ${JSON.stringify(it.tone)})`);
    else if (it.tone !== undefined && !['informal', 'semiformal', 'formal'].includes(it.tone)) err('improv', id, 'tone', `tone must be informal, semiformal or formal (is ${JSON.stringify(it.tone)})`);
    if (it.level === 'A1' && it.tone === 'formal') err('improv', id, 'tone', 'A1 has no formal prompts (formal starts at A2)');
  }

  // ---------- 5. Reading: 3 questions x 4 different options, one right answer ----------
  if (mode === 'reading') {
    if (!Array.isArray(it.qs) || it.qs.length !== 3) err('reading', id, 'qs', 'needs exactly 3 questions');
    else it.qs.forEach((q, k) => {
      const f = `qs.${k}`;
      if (!q || !isStr(q.q)) err('reading', id, f + '.q', 'question text missing');
      if (!q || !Array.isArray(q.o) || q.o.length !== 4 || !q.o.every(isStr)) { err('reading', id, f + '.o', 'needs 4 non-empty options'); return; }
      const norm = q.o.map(o => o.trim().toLowerCase());
      if (new Set(norm).size !== 4) err('reading', id, f + '.o', 'two options are the same, so the right answer is not unique');
      if (!Number.isInteger(q.a) || q.a < 0 || q.a > 3) err('reading', id, f + '.a', `answer must be 0, 1, 2 or 3 (is ${JSON.stringify(q.a)})`);
      if (!isStr(q.why)) err('reading', id, f + '.why', 'explanation (why) missing');
    });
  }

  // ---------- 6. ids: format, matches language/mode/level, unique in the whole bank ----------
  if (ID_MODES.includes(mode) && isStr(it.id)) {
    const lv = String(it.level || '').toLowerCase();
    const re = new RegExp(`^${lang}_${ID_TAG[mode]}${lv}_\\d{2,}$`);
    if (!re.test(it.id)) err('ids', id, 'id', `should look like ${lang}_${ID_TAG[mode]}${lv}_NN (language, mode and level of the item)`);
    if (idsSeen.has(it.id)) err('ids', id, 'id', `repeated id (also in ${idsSeen.get(it.id)})`);
    idsSeen.set(it.id, `${lang}/${mode}`);
  }

  // ---------- repeated texts (error) and titles (warning) in the same language and mode ----------
  if (isStr(it.text)) {
    const k = `${lang}/${mode}/${it.text.trim().toLowerCase()}`;
    if (textsSeen.has(k)) err('duplicates', id, 'text', `same text as ${textsSeen.get(k)}`); else textsSeen.set(k, id);
  }
  if (isStr(it.title)) {
    const k = `${lang}/${mode}/${it.title.trim().toLowerCase()}`;
    if (titlesSeen.has(k)) warn('duplicates', id, 'title', `same title as ${titlesSeen.get(k)} ("${it.title}")`); else titlesSeen.set(k, id);
  }

  // ---------- 7. text rules on every string of the item ----------
  strings(it, (f, v) => {
    if (/[“”]/.test(v)) err('quotes', id, f, 'curly quotes “ ” are not allowed in any language');
    if (/ {2,}/.test(v)) err('spacing', id, f, 'double space');
    if (v !== v.trim()) err('spacing', id, f, 'space at the start or end');
    if (/[\t\r\n]/.test(v)) err('chars', id, f, 'tab or line break inside the text');
    if (/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/.test(v)) err('chars', id, f, 'control character');
    if (/[​-‍⁠﻿]/.test(v)) err('chars', id, f, 'invisible zero-width character');
    if (/�|Ã[\u0080-¿]|â€/.test(v)) err('chars', id, f, 'broken encoding (�, Ã©, â€…)');
    if (/[  ]/.test(v) && (lang !== 'fr' || (mode === 'sprint' && f === 'text'))) err('chars', id, f, 'non-breaking space (only French reading/writing texts use it, before % or °)');
    // punctuation spacing: French puts a space before ? ! ; : (Quebec typography is accepted by the Sprint itself), English and Spanish never do
    if (mode !== 'connectors' || f === 'ex') {
      if (lang === 'fr') {
        const bad = v.match(/(?:^|[^\s\d])[?!;:](?=\s|$|»|\))/);
        if (bad) err('punctuation', id, f, `French needs a space before ? ! ; : (near "${bad[0]}")`);
      } else if (/ [,.;:!?]/.test(v)) err('punctuation', id, f, 'space before , . ; : ! ?');
    }
  });

  // ---------- 8. Sprint English: only ASCII plus ’ (the text is typed, and the English sheet has no accent keys) ----------
  if (mode === 'sprint' && lang === 'en' && typeof it.text === 'string') {
    const other = [...new Set(it.text.match(/[^\x20-\x7E’]/g) || [])];
    if (other.length) err('sprint-en', id, 'text', `characters outside ASCII and ’: ${other.join(' ')}`);
    if (it.text.includes("'")) err('sprint-en', id, 'text', "straight apostrophe ' (English uses ’)");
    if (it.text.includes('"')) warn('sprint-en', id, 'text', 'straight double quotes " (allowed by the rule, but they are extra keys to type)');
  }
  // French mixes ' and ’ only by mistake: the bank uses the straight one
  if (lang === 'fr') strings(it, (f, v) => { if (v.includes('’')) warn('apostrophe', id, f, 'French bank uses the straight apostrophe \', this one is ’'); });
}

// ---------- 9. frozen ids: no id may disappear or move to another language, mode or level ----------
const current = {};
for (const { lang, mode, it } of items) if (ID_MODES.includes(mode) && it && isStr(it.id)) current[it.id] = `${lang}/${mode}/${it.level}`;
let frozen = {};
if (fs.existsSync(IDS_FILE)) frozen = JSON.parse(fs.readFileSync(IDS_FILE, 'utf8')).ids || {};

if (process.argv.includes('--freeze')) {
  const added = Object.keys(current).filter(id => !(id in frozen));
  for (const id of added) frozen[id] = current[id];
  const sorted = {}; for (const id of Object.keys(frozen).sort()) sorted[id] = frozen[id];
  fs.writeFileSync(IDS_FILE, JSON.stringify({ note: 'Frozen exercise ids: id -> language/mode/level. Only grows (node tests/bank_check.js --freeze). Never remove or edit a line: saved progress points to these ids.', ids: sorted }, null, 1) + '\n');
  console.log(`frozen ids: ${Object.keys(sorted).length} (${added.length} added)`);
  process.exit(0);
}
if (!Object.keys(frozen).length) err('frozen-ids', '-', IDS_FILE, 'tests/bank_ids.json is missing or empty: run node tests/bank_check.js --freeze');
for (const id of Object.keys(frozen)) {
  if (!(id in current)) err('frozen-ids', id, 'id', `id disappeared or was renamed (was ${frozen[id]})`);
  else if (current[id] !== frozen[id]) err('frozen-ids', id, 'id', `moved from ${frozen[id]} to ${current[id]}`);
}
const fresh = Object.keys(current).filter(id => !(id in frozen));
if (fresh.length) warn('frozen-ids', '-', 'id', `${fresh.length} new id(s) not frozen yet (${fresh.slice(0, 5).join(', ')}${fresh.length > 5 ? '…' : ''}): run node tests/bank_check.js --freeze and commit tests/bank_ids.json`);

// ---------- 10. counts, parity and right-answer balance ----------
const count = {};   // mode -> level -> lang -> n
for (const { lang, mode, it } of items) {
  if (mode === 'connectors' || !it) continue;
  const lv = it.level; ((count[mode] = count[mode] || {})[lv] = count[mode][lv] || {})[lang] = (count[mode][lv][lang] || 0) + 1;
}
for (const m of ID_MODES) for (const lv of LEVELS) {
  const row = LANGS.map(l => ((count[m] || {})[lv] || {})[l] || 0);
  if (new Set(row).size > 1) warn('parity', '-', `${m} ${lv}`, `uneven counts FR ${row[0]} · EN ${row[1]} · ES ${row[2]}`);
}
for (const l of LANGS) for (const lv of LEVELS) {
  const pos = [0, 0, 0, 0]; let n = 0;
  for (const { lang, mode, it } of items) if (lang === l && mode === 'reading' && it && it.level === lv && Array.isArray(it.qs)) for (const q of it.qs) if (Number.isInteger(q.a) && q.a >= 0 && q.a < 4) { pos[q.a]++; n++; }
  if (n >= 12 && pos.some(p => p / n < 0.1 || p / n > 0.45)) warn('answer-balance', '-', `${l} ${lv}`, `right answers not spread: A ${pos[0]} · B ${pos[1]} · C ${pos[2]} · D ${pos[3]}`);
}

// ---------- known problems (listed for Seba, not fixed yet) ----------
const known = fs.existsSync(KNOWN_FILE) ? (JSON.parse(fs.readFileSync(KNOWN_FILE, 'utf8')).known || []) : [];
const isKnown = x => known.some(k => k.rule === x.rule && k.id === x.id && (!k.field || k.field === x.field));
for (const k of known) if (!issues.some(x => x.rule === k.rule && x.id === k.id && (!k.field || k.field === x.field)))
  warn('known-list', k.id, k.field || '-', `listed in bank_known.json as "${k.rule}" but no longer found: remove it from the list`);

// ---------- report ----------
const RULES = ['structure', 'fields', 'level', 'improv', 'reading', 'ids', 'frozen-ids', 'duplicates', 'quotes', 'spacing', 'chars', 'punctuation', 'sprint-en'];
const errors = issues.filter(x => !x.warn && !isKnown(x)), knownHits = issues.filter(x => !x.warn && isKnown(x)), warns = issues.filter(x => x.warn);
const line = x => `${x.rule}: ${x.id} ${x.field} — ${x.msg}`;
const nIds = Object.keys(current).length;
for (const r of RULES) {
  const e = errors.filter(x => x.rule === r);
  if (e.length) e.forEach(x => console.log('FAIL ' + line(x)));
  else console.log(`PASS ${r}`);
}
knownHits.forEach(x => console.log('KNOWN ' + line(x)));
warns.forEach(x => console.log('WARN ' + line(x)));

console.log(`\nBank: ${items.length} items, ${nIds} ids (${Object.keys(frozen).length} frozen).`);
console.log('Counts per level (EN):');
for (const m of ID_MODES) console.log(`  ${m.padEnd(8)} ` + LEVELS.map(lv => `${lv} ${LANGS.map(l => ((count[m] || {})[lv] || {})[l] || 0).join('/')}`).join('  '));
console.log(`  connectors EN ${BANK.langs.en.connectors.length}`);
console.log(`Summary: ${errors.length} error(s), ${knownHits.length} known, ${warns.length} warning(s).`);
console.log('DONE');
process.exit(errors.length ? 1 : 0);
