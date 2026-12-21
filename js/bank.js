/* Plume & Chrono · js/bank.js · 10 de 17 en el orden de carga de index.html.
   Banco y niveles (Bank, Levels, PROBLEMS) leídos de exercises.js, y selector de idioma de práctica (PLANG).
   Los archivos de js/ comparten un mismo ámbito global (scripts clásicos, sin build): ver CONTAINMENT.md. */
'use strict';

/* =================== BANK + LEVELS (shared service; modules ask it for their pool) =================== */
/* Reads the data from exercises.js (window.PC_BANK). Invalid items are skipped, never thrown on.
   Levels.pool(mode) -> { list: [{ item, i }], fallback }  (i = index in the full bank of that mode).
   When the chosen level has nothing in a mode, the pool falls back to ALL levels and `fallback` is true,
   so the module shows a friendly note instead of an empty screen. */
const PCB = (window.PC_BANK && typeof window.PC_BANK === 'object') ? window.PC_BANK : {};
const LEVELS = (Array.isArray(PCB.levels) && PCB.levels.length) ? PCB.levels.slice() : ['A1', 'A2', 'B1', 'B2', 'C1'];
const RAW = (PCB.langs && (PCB.langs[PCB.active] || PCB.langs[PRACTICE.code])) || {};   // alias-safe: 'fr-CA' still finds fr
const lvlOf = (x) => (x && LEVELS.indexOf(x.level) !== -1) ? x.level : 'B1';
const isStr = (v) => typeof v === 'string' && v.trim().length > 0;
/* PROBLEMS[mode](item) -> '' when the item is usable, else a short reason (shown in the console, never on screen). */
const PROBLEMS = {
  sprint: (x) => !x ? 'empty' : !isStr(x.text) ? 'missing text' : !isStr(x.title) ? 'missing title' : '',
  improv: (x) => !x ? 'empty' : !isStr(x.text) ? 'missing text' : !(fin(x.goal) > 0) ? 'goal must be a number above 0' : '',
  connectors: (x) => !x ? 'empty' : !(isStr(x.fr) || isStr(x.word)) ? 'missing word (fr / word)' : !isStr(x.type) ? 'missing type' : '',
  reading: (x) => {
    if (!x) return 'empty';
    if (!isStr(x.text)) return 'missing text';
    if (!isStr(x.title)) return 'missing title';
    if (!Array.isArray(x.qs) || x.qs.length !== 3) return 'needs exactly 3 questions';
    for (let k = 0; k < 3; k++) {
      const q = x.qs[k];
      if (!q || !isStr(q.q)) return `question ${k + 1}: missing text`;
      if (!Array.isArray(q.o) || q.o.length !== 4 || !q.o.every(isStr)) return `question ${k + 1}: needs 4 options`;
      if (!Number.isInteger(q.a) || q.a < 0 || q.a > 3) return `question ${k + 1}: answer "a" must be 0, 1, 2 or 3`;
    }
    return '';
  }
};
/* Bank: each usable item gets a STABLE id (from exercises.js). Saved progress (pc_ex_id, pc_imp_last, pc_rd_last, `exId` in
   personal bests) points to the id, so adding or reordering items never sends the learner to the wrong exercise.
   A missing or repeated id still works (position-based id, flagged in the console) so a typo never blanks the screen. */
const Bank = {
  _c: {},
  list(mode) {
    if (Bank._c[mode]) return Bank._c[mode];
    const raw = Array.isArray(RAW[mode]) ? RAW[mode] : [], out = [], bad = [], noId = [], seen = new Set();
    raw.forEach((x, n) => {
      const why = quiet(() => (PROBLEMS[mode] ? PROBLEMS[mode](x) : ''), 'unreadable item');
      const tag = `#${n + 1}${x && isStr(x.id) ? ' ' + x.id : ''}`;
      if (why) { bad.push(`${tag} (${why})`); return; }
      if (mode === 'connectors') { out.push(isStr(x.fr) ? x : Object.assign({}, x, { fr: x.word })); return; }   // `fr` is the internal name of the word, whatever the language
      let id = isStr(x.id) ? x.id.trim() : '';
      if (!id || seen.has(id)) { noId.push(`${tag}${id ? ' (repeated id)' : ' (no id)'}`); id = `${PCB.active || 'xx'}_${mode}_pos${n + 1}`; }
      seen.add(id);
      out.push(id === x.id ? x : Object.assign({}, x, { id }));
    });
    quiet(() => {
      if (bad.length) console.warn(`[P&C] exercises.js · ${mode}: ${bad.length} item(s) skipped → ${bad.join('; ')}`);
      if (noId.length) console.warn(`[P&C] exercises.js · ${mode}: ${noId.length} item(s) without a unique id, using their position → ${noId.join('; ')}`);
    });
    return (Bank._c[mode] = out);
  },
  find(mode, id) { return typeof id === 'string' && id ? Bank.list(mode).findIndex(x => x.id === id) : -1; },   // -1 when unknown
  idAt(mode, i) { const x = Bank.list(mode)[i]; return x && x.id ? x.id : null; }
};
const Levels = {
  cur: (() => { const v = store.get('pc_level', 'A1'); return LEVELS.indexOf(v) !== -1 ? v : 'A1'; })(),   // default A1; a saved "all" (old versions) becomes A1
  mode: null,
  set(v) { Levels.cur = LEVELS.indexOf(v) !== -1 ? v : 'A1'; store.set('pc_level', Levels.cur); },
  label(code) { return code === 'C1' ? t('lvlC1') : code; },       // C1 is shown as Advanced / Avanzado
  full(code) { return code === 'C1' ? 'C1 · ' + t('lvlC1') : code; },
  pool(mode) {
    const all = Bank.list(mode).map((item, i) => ({ item, i }));
    const f = all.filter(x => lvlOf(x.item) === Levels.cur);
    return f.length ? { list: f, fallback: false } : { list: all, fallback: all.length > 0 };
  },
  next(mode, from) {                               // next absolute index inside the pool (wraps); first of the pool if `from` is not in it
    const P = Levels.pool(mode).list; if (!P.length) return 0;
    const pos = P.findIndex(x => x.i === from);
    return pos === -1 ? P[0].i : P[(pos + 1) % P.length].i;
  },
  keep(mode, from) { const P = Levels.pool(mode).list; if (!P.length) return 0; return P.some(x => x.i === from) ? from : P[0].i; },
  /* A pair with a teaching sense, fitted to the prompt: one connector to DEVELOP (add, explain, give a cause, sequence)
     + one to TURN or CLOSE (contrast, concede, consequence, conclusion; purpose in letters). Opinion prompts never get
     a sequence word; letters never get a concession. Level first, then the next levels up/down, then the whole bank. */
  PAIRS: {
    opinion: [['addition', 'reinforce', 'explain', 'cause', 'topic'], ['contrast', 'concession', 'consequence', 'conclusion']],
    letter: [['sequence', 'addition', 'cause', 'explain', 'reinforce'], ['consequence', 'conclusion', 'purpose', 'contrast']]
  },
  /* The two pools a pair is drawn from: [develop, contrast/close] for this prompt kind, closest level first
     (exact level, then ±1, then any). null when the bank has no such types (old banks). */
  pools(level, kind, tone) {
    const all = Bank.list('connectors').filter(c => Levels.toneOk(c, tone)), [DEV, TURN] = Levels.PAIRS[kind] || Levels.PAIRS.opinion;
    const li = LEVELS.indexOf(level), lvIn = (c, f) => Array.isArray(c.lv) && c.lv.some(f);
    const tiers = [(c) => lvIn(c, (v) => v === level), (c) => li !== -1 && lvIn(c, (v) => Math.abs(LEVELS.indexOf(v) - li) <= 1 && LEVELS.indexOf(v) !== -1), () => true];
    for (const inTier of tiers) {
      const pool = all.filter(inTier), a = pool.filter(c => DEV.indexOf(c.type) !== -1), b = pool.filter(c => TURN.indexOf(c.type) !== -1);
      if (a.length && b.length) return [a, b];
    }
    return null;
  },
  /* Register of a connector: formal / informal, or semiformal (also when the bank has no tone: it fits every register).
     A chosen tone shows its own words plus the semiformal ones; no tone chosen = everything. */
  TONES: ['formal', 'semiformal', 'informal'],
  toneOf(c) { return Levels.TONES.indexOf(c && c.tone) !== -1 ? c.tone : 'semiformal'; },
  toneOk(c, tone) { return !tone || Levels.toneOk0(c, tone); },
  toneOk0(c, tone) { const k = Levels.toneOf(c); return k === tone || k === 'semiformal'; },
  /* Pools for a tone, or the plain ones when that tone leaves no pair at this level (never fails): [develop, close, usedTone]. */
  poolsTone(level, kind, tone) {
    const P = tone ? Levels.pools(level, kind, tone) : null;
    if (P) return [P[0], P[1], tone];
    const Q = Levels.pools(level, kind);
    return Q ? [Q[0], Q[1], ''] : null;
  },
  connectors(level, kind, tone) {
    const pick = (a) => a[Math.floor(Math.random() * a.length)], P = Levels.poolsTone(level, kind, tone);
    if (P) return [pick(P[0]), pick(P[1])];
    return Levels.anyPair(level);                  // old banks without these types: any two of different type
  },
  anyPair(level) {
    let pool = Bank.list('connectors').filter(c => Array.isArray(c.lv) && c.lv.indexOf(level) !== -1);
    if (new Set(pool.map(c => c.type)).size < 2) pool = Bank.list('connectors');
    if (new Set(pool.map(c => c.type)).size < 2) return [];
    const a = pool[Math.floor(Math.random() * pool.length)];
    let b; do { b = pool[Math.floor(Math.random() * pool.length)]; } while (b === a || b.type === a.type);
    return [a, b];
  },
  note(mode) {                                     // one polite line under the level bar; hidden when everything is fine
    if (mode !== undefined) Levels.mode = mode;
    const el = $('lvlNote'); if (!el) return;
    if (!Levels.mode) { el.hidden = true; el.textContent = ''; return; }
    const P = Levels.pool(Levels.mode);
    if (!P.list.length) { el.hidden = false; el.textContent = t('lvlNoBank'); }
    else if (P.fallback) { el.hidden = false; el.textContent = t('lvlFallback')(Levels.label(Levels.cur)); }
    else { el.hidden = true; el.textContent = ''; }
  },
  paint() {
    document.querySelectorAll('#levelBar .lvl').forEach(b => { const on = b.dataset.level === Levels.cur; b.setAttribute('aria-pressed', String(on)); b.classList.toggle('on', on); });
    const sel = $('lvlSelect');                    // phone list: same levels, labels in the interface language
    if (sel) { [...sel.options].forEach(o => { o.textContent = t('lvlLabel') + ': ' + Levels.label(o.value); }); sel.value = Levels.cur; }   // "Level: B1": the visible label is hidden on phones
  }
};

/* =================== PRACTICE-LANGUAGE SELECTOR (English only for now), independent of the interface language (pc_lang) ===================
   Changing it: stops every clock, stores the choice (pc_plang), points PC_BANK.active at the new bank and reloads the page, so the sheet
   (character, key bar, accent rules, connectors), the bank and every module restart clean from one single source. It is locked while a run is in progress. */
const PLANG = {
  codes: ['en'].filter(practiceReady),
  set(code) {
    if (busy || PLANG.codes.indexOf(code) === -1 || code === PRACTICE.code) return;
    Timers.clearAll();
    store.set('pc_plang', code);
    quiet(() => { PCB.active = code; });
    quiet(() => location.reload());
  },
  paint() {
    const bar = $('plangBar'); if (!bar) return;
    bar.hidden = PLANG.codes.length < 2;
    bar.querySelectorAll('[data-pcode]').forEach(b => {
      const c = b.dataset.pcode, s = PRACTICE_SHEETS[c], nm = s && s.name && s.name[lang];
      b.hidden = PLANG.codes.indexOf(c) === -1;
      b.setAttribute('aria-pressed', String(c === PRACTICE.code));
      if (nm) b.setAttribute('aria-label', nm);
    });
    const g = $('plangGroup'); if (g) g.setAttribute('aria-label', t('plangAria'));
  }
};
document.querySelectorAll('#plangBar [data-pcode]').forEach(b => b.addEventListener('click', () => PLANG.set(b.dataset.pcode)));
