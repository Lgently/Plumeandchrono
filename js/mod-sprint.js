/* Plume & Chrono · js/mod-sprint.js · 11 de 17 en el orden de carga de index.html.
   Modo I · Sprint de escritura (Modules[1]).
   Los archivos de js/ comparten un mismo ámbito global (scripts clásicos, sin build): ver CONTAINMENT.md. */
'use strict';

/* =================== MODULE I · TYPING SPRINT (isolated) =================== */
/* Owns: target text, phase, clock, error map, results, the accent bar, #mod1 DOM.
   Shares only services: Timers, Sound, Board, i18n (t), store. */
Modules[1] = (function TypingSprint() {
  const DURATION = 120, CRITICAL = 20, MAX_WPM = 130;
  const SP = () => Bank.list('sprint');
  let exIndex = (() => {                                  // saved by stable id; old saves (position only) still work
    const k = Bank.find('sprint', store.get('pc_ex_id', null)); if (k !== -1) return k;
    const old = 0; return Number.isInteger(old) && old >= 0 && SP().length ? old % SP().length : 0;
  })();
  exIndex = Levels.keep('sprint', exIndex);
  /* A finished text is not offered again when the learner comes back (tab change or reload): pc_ex_done keeps the id of the last
     finished one. "Try again" and closing Results still show the same text, on purpose. `fresh`: loaded by that move and not started,
     so next() does not skip it. */
  let doneId = store.get('pc_ex_done', null), fresh = false;
  const leaveDone = () => {
    if (!doneId || Bank.idAt('sprint', exIndex) !== doneId) return false;
    exIndex = Levels.next('sprint', exIndex); return true;
  };
  let target = '', spans = [];
  let phase = 'ready';           // ready | running | done
  let t0 = 0, timerId = null, lastSec = DURATION;
  let prev = '';
  let errors = new Map();        // mistakes: current aligned edits (key: target index * 2, +1 = extra char) + corrected ones ('f'+n) -> 'accent' | 'space' | 'other'
  let fixed = [], eraseCounted = false;   // kinds of mistakes the learner erased: one per erase streak, like before
  let hintCooldown = 0, mimeState = 'calm', lastSay = 'ready', suspect = false, atEndSaid = false;
  const field = $('field');

  /* ----- coach state (nothing is drawn; the module logic reads it) ----- */
  function setMime(state) { mimeState = state; }
  function say(key, warn) {
    lastSay = key;
    const b = $('bubble');
    b.textContent = I18N[lang].say[key] || '';
    b.classList.toggle('warn', !!warn);
  }

  /* ----- text ----- */
  const norm = (s) => String(s == null ? '' : s).replace(/[’‘ʼ]/g, "'").replace(/[   ]/g, ' ').replace(/\n/g, ' ');
  function loadExercise(i) {
    const n = SP().length, src = $('source'); src.innerHTML = ''; spans = [];
    if (!n) {                                         // no bank at all: friendly notice, field stays locked
      target = ''; src.textContent = t('lvlNoBank'); $('srcTitle').textContent = '—'; $('srcMeta').textContent = '';
      reset(); Levels.note('sprint'); return;
    }
    exIndex = ((i % n) + n) % n; fresh = false; store.set('pc_ex_id', Bank.idAt('sprint', exIndex));
    target = SP()[exIndex].text;
    const frag = document.createDocumentFragment();
    for (const ch of target) { const s = document.createElement('span'); s.textContent = ch; s.className = 'p'; frag.appendChild(s); spans.push(s); }
    src.appendChild(frag); src.scrollTop = 0;
    renderMeta();
    reset();
    Levels.note('sprint');
  }
  function renderMeta() {
    if (!target) return;
    const ex = SP()[exIndex], P = Levels.pool('sprint').list, pos = Math.max(0, P.findIndex(x => x.i === exIndex));
    $('srcTitle').textContent = `${ex.theme || ''} · ${ex.title}`;
    $('srcMeta').textContent = `${target.split(/\s+/).filter(w => /[\p{L}\d]/u.test(w)).length} ${t('words')} · ${lvlOf(ex)} · ${pos + 1}/${P.length}`;
  }
  function renderText(v) {
    const al = align(v);
    for (let j = 0; j < spans.length; j++) { const cls = clsFor(j, al); if (spans[j].className !== cls) spans[j].className = cls; }
    renderStrip(al);
    const cur = spans[Math.min(al.end, spans.length - 1)];
    if (cur) {
      const src = $('source'), top = cur.offsetTop - src.offsetTop;
      if (top < src.scrollTop + 8 || top > src.scrollTop + src.clientHeight - 48) src.scrollTop = Math.max(0, top - src.clientHeight / 3);
    }
  }

  /* ----- tolerant alignment -----
     The typed text is aligned with the model by a banded edit distance (free end: the part not typed yet costs nothing).
     An omitted, inserted or wrong character is ONE localized edit, so the rest of the text realigns with its real position
     instead of turning red from that point on. Cached per typed value, so stats, colors and the strip share one pass. */
  const BAND = 40;
  let alKey = null, alVal = null;
  const eqc = PRACTICE.apos ? (a, b) => a === b || (/[’‘ʼ']/.test(a) && /[’‘ʼ']/.test(b)) : (a, b) => a === b;   // english: every apostrophe form is the same character
  function omissionKind(j, T) { return T[j] === ' ' && DOUBLE_PUNCT.includes(T[j + 1] || '') ? 'space' : 'other'; }
  /* Quebec typography (pc_qc): the space before ? ! : ; is optional, so skipping it costs nothing and is never marked.
     Default (France): a missing space there is a typography NOTICE ('space'); it is shown but does not lower accuracy. */
  let qc = PRACTICE.regionalTypo === 'qc' && store.get('pc_qc', false) === true;   // toggle exists only where the sheet offers it
  const optSpace = (j, T) => qc && omissionKind(j, T) === 'space';
  function positional(V, T) {                        // fallback, only if the alignment band cannot be used
    const m = T.length, st = new Uint8Array(m), edits = []; let correct = 0;
    for (let i = 0; i < V.length; i++) {
      if (i >= m) { edits.push({ ti: m, ins: true, kind: 'other' }); continue; }
      if (eqc(V[i], T[i])) { st[i] = 1; correct++; } else { st[i] = 2; edits.push({ ti: i, ins: false, kind: classify(i, V[i], T) }); }
    }
    return { end: Math.min(V.length, m), correct, edits, st, ins: new Set() };
  }
  function align(v) {
    if (alVal && alKey === v) return alVal;
    const T = [...target], V = [...(v || '')], n = V.length, m = T.length, W = BAND, w = 2 * W + 1, INF = 65000;
    let out = null;
    try {
      const D = new Uint16Array((n + 1) * w).fill(INF);
      const at = (i, j) => { const d = j - i + W; return (j < 0 || j > m || d < 0 || d >= w) ? -1 : i * w + d; };
      for (let j = 0, c = 0; j <= Math.min(m, W); j++) { D[at(0, j)] = c; if (j < m) c += optSpace(j, T) ? 0 : 1; }
      for (let i = 1; i <= n; i++) {
        const lo = Math.max(0, i - W), hi = Math.min(m, i + W);
        for (let j = lo; j <= hi; j++) {
          let best = INF, k;
          if (j > 0 && (k = at(i - 1, j - 1)) >= 0 && D[k] < INF) best = Math.min(best, D[k] + (eqc(V[i - 1], T[j - 1]) ? 0 : 1));
          if ((k = at(i - 1, j)) >= 0 && D[k] < INF) best = Math.min(best, D[k] + 1);           // extra typed char
          if (j > 0 && (k = at(i, j - 1)) >= 0 && D[k] < INF) best = Math.min(best, D[k] + (optSpace(j - 1, T) ? 0 : 1));  // skipped model char (optional space: free)
          D[at(i, j)] = best;
        }
      }
      let end = -1, cost = INF;
      for (let j = Math.max(0, n - W); j <= Math.min(m, n + W); j++) {
        const k = at(n, j); if (k < 0) continue;
        if (D[k] < cost || (D[k] === cost && Math.abs(j - n) <= Math.abs(end - n))) { cost = D[k]; end = j; }
      }
      if (end >= 0 && cost < INF) {
        const st = new Uint8Array(m), ins = new Set(), edits = []; let correct = 0, i = n, j = end, guard = n + m + 2, k;
        const pmin = new Int32Array(m + 1).fill(-1), pmax = new Int32Array(m + 1).fill(-1);   // typed positions the path visits at each model boundary (for the word list in results)
        const mark = () => { if (pmin[j] === -1 || i < pmin[j]) pmin[j] = i; if (i > pmax[j]) pmax[j] = i; };
        while ((i > 0 || j > 0) && guard-- > 0) {
          mark();
          const cur = D[at(i, j)];
          if (i > 0 && j > 0 && (k = at(i - 1, j - 1)) >= 0 && D[k] + (eqc(V[i - 1], T[j - 1]) ? 0 : 1) === cur) {
            if (eqc(V[i - 1], T[j - 1])) { st[j - 1] = 1; correct++; } else { st[j - 1] = 2; edits.push({ ti: j - 1, ins: false, kind: classify(j - 1, V[i - 1], T) }); }
            i--; j--;
          } else if (i > 0 && (k = at(i - 1, j)) >= 0 && D[k] + 1 === cur) { ins.add(j); edits.push({ ti: j, ins: true, kind: 'other' }); i--; }
          else if (j > 0 && optSpace(j - 1, T) && (k = at(i, j - 1)) >= 0 && D[k] === cur) { st[j - 1] = 3; j--; }   // optional space left out: fine
          else if (j > 0 && (k = at(i, j - 1)) >= 0 && D[k] + 1 === cur) { st[j - 1] = 2; edits.push({ ti: j - 1, ins: false, kind: omissionKind(j - 1, T) }); j--; }
          else break;
        }
        mark();
        out = { end, correct, edits, st, ins, pmin, pmax };
      }
    } catch (e) { out = null; }
    alKey = v; alVal = out || positional(V, T);
    return alVal;
  }
  /* Results, "Keep in mind": up to 5 words of the model that are still wrong in the final copy, in text order, each with
     what was typed, the right form and one short reason (accent, capital letter, punctuation, missing word, spelling). */
  const bare = (x) => x.normalize('NFD').replace(/[̀-ͯ]/g, '');
  const lettersOf = (x) => x.replace(/[^\p{L}\p{N}]/gu, '');
  function wordFixes(v) {
    const al = align(v || ''); if (!al || !al.pmin) return [];
    const T = [...target], V = [...(v || '')], out = [], seen = new Set();
    for (let a = 0; a < Math.min(al.end, T.length) && out.length < 5;) {
      if (/\s/.test(T[a])) { a++; continue; }
      let b = a; while (b < T.length && !/\s/.test(T[b])) b++;
      const bad = (() => { for (let j = a; j < b; j++) if (al.st[j] === 2) return true; for (let j = a + 1; j < b; j++) if (al.ins.has(j)) return true; return false; })();
      if (bad && b <= al.end) {
        const want = T.slice(a, b).join(''), lo = al.pmin[a], hi = al.pmax[b];
        const got = lo >= 0 && hi >= lo ? V.slice(lo, hi).join('').trim() : '';
        if (got !== want && !seen.has(want + '|' + got)) {
          seen.add(want + '|' + got);
          let why;
          if (!got) why = t('fixMissing');
          else if (bare(got) === bare(want)) { const c = [...want].find((ch, x) => ch !== [...got][x] && bare(ch) !== ch) || [...want].find(ch => bare(ch) !== ch); why = c ? t('fixAccent')(c) : t('fixSpell'); }
          else if (got.toLowerCase() === want.toLowerCase() || bare(got).toLowerCase() === bare(want).toLowerCase()) why = t('fixCase');
          else if (lettersOf(got) === lettersOf(want)) why = t('fixPunct');
          else why = t('fixSpell');
          out.push({ got, want, why });
        }
      }
      a = b;
    }
    return out;
  }
  function clsFor(j, al) {
    let cls = j < al.end ? (al.st[j] === 1 || al.st[j] === 3 ? 'o' : 'x') : 'p';
    if (al.ins.has(j)) cls += ' i';
    if (j === al.end && phase !== 'done') cls += ' c';
    return cls;
  }

  /* ----- compact live strip: the segment around the cursor, pinned while the keyboard is open ----- */
  const strip = $('liveStrip'), SEG_BEFORE = 14, SEG_LEN = 70;
  function renderStrip(al) {
    const box = $('lsText'); if (!box) return;
    const T = [...target]; box.textContent = '';
    if (!T.length) return;
    let a = Math.max(0, al.end - SEG_BEFORE), steps = 0;
    while (a > 0 && T[a - 1] !== ' ' && steps++ < 16) a--;          // start on a word boundary
    const b = Math.min(T.length, a + SEG_LEN), frag = document.createDocumentFragment();
    const add = (txt, cls) => { const s = document.createElement('span'); s.textContent = txt; s.className = cls; frag.appendChild(s); };
    if (a > 0) add('… ', 'gap');
    for (let j = a; j < b; j++) add(T[j], clsFor(j, al));
    if (b < T.length) add(' …', 'gap');
    box.appendChild(frag);
  }

  /* ----- scoring (all divisions guarded) ----- */
  function classify(i, typed, tchars) {
    const want = tchars[i];
    if (BASE[want] && BASE[want] === typed) return 'accent';
    if (want === ' ' && DOUBLE_PUNCT.includes(tchars[i + 1] || '') && typed === tchars[i + 1]) return 'space';
    return 'other';
  }
  function compute(v) {
    const tchars = [...target], vchars = [...(v || '')], al = align(v || '');
    const correct = fin(al.correct);                                   // aligned matches: one slip no longer cascades
    const elapsed = phase === 'ready' ? 0 : Math.min(DURATION, Math.max(0, fin((performance.now() - t0) / 1000)));
    const minutes = Math.max(elapsed, 1) / 60;                       // never divides by 0
    const wpm = fin(elapsed < 2 ? 0 : (correct / 5) / minutes);      // too little time -> 0, not Infinity
    let nErr = 0; errors.forEach(k => { if (k !== 'space') nErr++; });   // the space notice never lowers accuracy
    const denom = correct + nErr;
    const acc = denom === 0 ? 100 : Math.min(100, Math.max(0, fin((correct / denom) * 100)));   // nothing typed -> 100
    const score = fin(wpm * Math.pow(acc / 100, 2));
    let a = 0, s = 0, o = 0; errors.forEach(k => { if (k === 'accent') a++; else if (k === 'space') s++; else o++; });
    return { wpm, acc, score, correct, typed: vchars.length, reached: Math.min(al.end, tchars.length), total: tchars.length, elapsed, nAccent: a, nSpace: s, nOther: o, qc };
  }
  function paintStats(r) {
    $('sWpm').textContent = Math.round(r.wpm);
    $('sAcc').textContent = Math.round(r.acc);
    $('sScore').textContent = Math.round(r.score);
    $('nAccent').textContent = r.nAccent; $('nSpace').textContent = r.nSpace; $('nOther').textContent = r.nOther;
    $('cAccent').classList.toggle('hot', r.nAccent > 0);
    $('cSpace').classList.toggle('soft', r.nSpace > 0);
  }

  /* ----- clock (driven by Timers) ----- */
  const fmt = (sec) => { const s = Math.max(0, Math.ceil(fin(sec))); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  function setCritical(on) {
    $('clock').classList.toggle('critical', on); $('lsClock').classList.toggle('critical', on);
    $('timebar').classList.toggle('critical', on);
    $('mod1').classList.toggle('critical', on);
  }
  function tick() {
    if (phase !== 'running') { if (timerId !== null) { Timers.stop(timerId); timerId = null; } return; }
    const rem = DURATION - fin((performance.now() - t0) / 1000);
    $('clock').textContent = fmt(rem); $('lsClock').textContent = fmt(rem);
    $('timefill').style.transform = `scaleX(${Math.min(1, Math.max(0, rem / DURATION))})`;
    const sec = Math.ceil(rem);
    if (sec !== lastSec) {
      lastSec = sec;
      if (sec <= CRITICAL && sec > 0) {
        Sound.tick(sec % 2);
        if (mimeState !== 'critical') { setMime('critical'); setCritical(true); say('critical', true); }
      }
      paintStats(compute(prev));
    }
    if (rem <= 0) finish('time');
  }

  /* ----- lifecycle ----- */
  function reset() {
    if (timerId !== null) { Timers.stop(timerId); timerId = null; }
    phase = 'ready'; prev = ''; errors = new Map(); fixed = []; eraseCounted = false; lastSec = DURATION; suspect = false; setBusy(false);
    alKey = null; alVal = null; $('lsClock').textContent = fmt(DURATION); $('lsClock').classList.remove('critical');
    strip.classList.remove('active'); $('mod1').classList.remove('kb');
    field.value = ''; field.readOnly = false; field.disabled = false;
    field.maxLength = [...target].length + 60;   // room for a few slips; a hint warns before the cap (see onInput)
    atEndSaid = false; $('finishBtn').hidden = true;
    if (!target) { field.readOnly = true; field.placeholder = ''; }
    $('clock').textContent = fmt(DURATION); $('timefill').style.transform = 'scaleX(1)';
    setCritical(false); setMime('calm'); say('ready');
    accents.setDisabled(false);
    $('startBtn').hidden = false;
    renderText(''); paintStats(compute('')); paintQc();
  }
  function begin() {
    fresh = false; phase = 'running'; t0 = performance.now(); lastSec = DURATION + 1; setBusy(true);
    setMime('typing'); say('typing');
    Sound.ding();
    $('startBtn').hidden = true; paintQc();
    timerId = Timers.every(tick, 150);
  }
  function finish(reason) {
    if (phase !== 'running') return;
    if (timerId !== null) { Timers.stop(timerId); timerId = null; }
    const r = compute(prev);
    phase = 'done';
    if (r.typed > 0) { doneId = Bank.idAt('sprint', exIndex); store.set('pc_ex_done', doneId); }
    field.readOnly = true; field.blur(); $('finishBtn').hidden = true;
    accents.setDisabled(true);
    setCritical(false);
    if (reason === 'time') { $('clock').textContent = '0:00'; $('lsClock').textContent = '0:00'; $('timefill').style.transform = 'scaleX(0)'; Sound.alarm(); }
    else Sound.ding();
    strip.classList.remove('active'); $('mod1').classList.remove('kb');
    renderText(prev); paintStats(r); paintQc();

    r.flagged = r.wpm > MAX_WPM; r.reason = reason; r.rank = 0; r.suspect = suspect;
    r.why = LB.check({ typed: r.typed, score: r.score, wpm: r.wpm, acc: r.acc, elapsed: r.elapsed, suspect });   // null = rankable
    if (!r.why || r.why === 'acc') r.rank = Board.save({ score: Math.round(r.score * 10) / 10, wpm: Math.round(r.wpm), acc: Math.round(r.acc), exId: Bank.idAt('sprint', exIndex), lvl: lvlOf(SP()[exIndex]) });
    if (r.flagged) { setMime('calm'); say('flagged', true); }
    else if (r.typed === 0) { setMime('calm'); say('empty'); }
    else if (r.rank === 1) { setMime('victory'); say('record'); }
    else if (r.rank > 0) { setMime('victory'); say('victory'); }
    else { setMime('calm'); say(reason === 'time' ? 'plain' : 'done'); }
    r.at = new Date().toISOString(); r.title = SP()[exIndex].title; r.level = lvlOf(SP()[exIndex]);
    r.fixes = quiet(() => wordFixes(prev), []) || [];
    setBusy(false); Results.show(1, r);
  }

  /* ----- input (paste blocked, typing tracked) ----- */
  function blockPaste(e) { e.preventDefault(); say('paste', true); }
  field.addEventListener('paste', blockPaste);
  field.addEventListener('drop', blockPaste);
  field.addEventListener('dragover', (e) => e.preventDefault());
  field.addEventListener('cut', (e) => e.preventDefault());
  field.addEventListener('beforeinput', (e) => {
    if (phase === 'done') { e.preventDefault(); return; }
    const it = e.inputType || '';
    if (it === 'insertFromPaste' || it === 'insertFromDrop' || it === 'insertFromYank' || it === 'insertFromPasteAsQuotation') { blockPaste(e); return; }
    if (it === 'insertLineBreak' || it === 'insertParagraph') e.preventDefault();
  });
  field.addEventListener('keydown', (e) => { if (e.key === 'Enter') e.preventDefault(); });

  function onInput() {
    if (phase === 'done') return;
    const v = norm(field.value);
    if (phase === 'ready') { if (!v.length) return; begin(); }
    const tchars = [...target], vchars = [...v], pchars = [...prev];
    const keyOf = (e) => e.ti * 2 + (e.ins ? 1 : 0);
    const before = align(prev), had = new Map(before.edits.map(e => [keyOf(e), e.kind]));
    const al = align(v), cur = new Map(al.edits.map(e => [keyOf(e), e.kind]));
    // Erasing a mistake still counts it once (one per erase streak, same leniency as before); typing forward never double-counts.
    if (vchars.length < pchars.length) {
      const gone = [...had.keys()].filter(k => !cur.has(k)).sort((x, y) => x - y);
      if (gone.length && !eraseCounted) { fixed.push(had.get(gone[0])); eraseCounted = true; }
    } else if (vchars.length > pchars.length) eraseCounted = false;
    // Each wrong, skipped or extra character is one error at its real place in the model text; the rest realigns.
    errors = new Map(cur); fixed.forEach((kind, n) => errors.set('f' + n, kind));
    let hint = null;
    cur.forEach((kind, k) => { if (!had.has(k) && kind !== 'other') hint = kind; });
    if (vchars.length - pchars.length > 40) suspect = true;     // one input event adding a whole sentence = not typing
    prev = v;
    renderText(v);
    paintStats(compute(v));
    const now = performance.now();
    if (hint && mimeState !== 'critical' && now > hintCooldown) { say(hint, true); hintCooldown = now + 2500; }
    else if (!hint && mimeState === 'typing' && $('bubble').classList.contains('warn') && now > hintCooldown) say('typing');
    // Done on its own only when the text is exact. Reaching the last model character with mistakes earlier shows a
    // Finish button instead, so the learner can still go back and correct until the clock runs out.
    // "Exact" means what the learner sees: no mark left in the text. Same rules as the colors: every apostrophe form counts
    // as the same (English), and in Quebec mode the optional space before ? ! : ; may be skipped.
    if (v === target || (!!tchars.length && al.end === tchars.length && !al.edits.length)) { finish('complete'); return; }
    const atEnd = !!tchars.length && al.end === tchars.length && al.st[tchars.length - 1] === 1;
    $('finishBtn').hidden = !atEnd;
    if (atEnd && !atEndSaid && mimeState !== 'critical') { say('atEnd'); atEndSaid = true; }
    else if (!atEnd) atEndSaid = false;
    if (field.maxLength > 0 && field.value.length >= field.maxLength - 5 && now > hintCooldown) { say('nearMax', true); hintCooldown = now + 2500; }
  }
  field.addEventListener('input', onInput);
  const kbMode = () => quiet(() => window.matchMedia('(pointer: coarse), (max-width: 820px)').matches, false);
  field.addEventListener('focus', () => {
    if (phase !== 'done') { strip.classList.add('active'); $('mod1').classList.toggle('kb', kbMode()); }
    if (window.matchMedia('(pointer: coarse)').matches) Timers.after(() => field.scrollIntoView({ block: $('mod1').classList.contains('kb') ? 'start' : 'center', behavior: 'smooth' }), 320);
  });
  // No layout change on blur (a tap below the field must not move under the finger); the strip and compact text
  // are cleared on reset / finish instead.
  // Virtual keyboard opening/closing resizes the visual viewport: keep the field in view (the strip stays pinned on top).
  let vvTimer = null;
  quiet(() => window.visualViewport && window.visualViewport.addEventListener('resize', () => {
    if (document.activeElement !== field || phase === 'done' || $('mod1').hidden) return;
    if (vvTimer !== null) Timers.stop(vvTimer);
    vvTimer = Timers.after(() => { vvTimer = null; quiet(() => field.scrollIntoView({ block: $('mod1').classList.contains('kb') ? 'start' : 'center', behavior: 'auto' })); }, 120);
  }));

  /* ----- French accent bar (shared service) ----- */
  const accents = Accents($('accents'), () => field, () => phase !== 'done', () => say('nearMax', true));

  /* ----- buttons ----- */
  function paintQc() {
    quiet(() => { const hideA = !Object.keys(BASE).length, hideS = !DOUBLE_PUNCT; [['cAccent', hideA], ['cSpace', hideS]].forEach(([id, h]) => { const c = $(id); if (c) { c.hidden = h; c.style.display = h ? 'none' : ''; } }); });   // chips for marks this language does not have
    const b = $('qcBtn'); if (!b) return;
    if (PRACTICE.regionalTypo !== 'qc') { b.hidden = true; return; }
    b.classList.toggle('on', qc); b.setAttribute('aria-pressed', String(qc));
    b.title = t(qc ? 'qcHint' : 'qcOffHint'); b.disabled = phase === 'running';
    $('qcLabel').textContent = t('qcLabel');
    const sl = $('cSpace') && $('cSpace').querySelector('[data-i18n]'); if (sl) sl.textContent = t(qc ? 'eSpaceQc' : 'eSpace');
  }
  quiet(() => $('qcBtn').addEventListener('click', () => {
    if (phase === 'running') return;
    qc = !qc; store.set('pc_qc', qc); alKey = null; alVal = null; paintQc();
    if (phase === 'ready') { renderText(prev); paintStats(compute(prev)); }
  }));
  $('startBtn').addEventListener('click', () => { Sound.unlock(); field.focus(); });
  $('restartBtn').addEventListener('click', () => { reset(); field.focus(); });
  $('finishBtn').addEventListener('click', () => finish('complete'));
  $('nextBtn').addEventListener('click', () => loadExercise(Levels.next('sprint', exIndex)));

  { const moved = leaveDone(); loadExercise(exIndex); fresh = moved; }

  return {
    mount() { reset(); Levels.note('sprint'); },
    unmount() { if (leaveDone()) { loadExercise(exIndex); fresh = true; } else reset(); },   // stops the clock and clears the run; a finished text gives way to the next one
    onLang() {
      field.placeholder = target ? t('placeholder') : '';
      say(lastSay, $('bubble').classList.contains('warn'));
      renderMeta(); paintQc();
    },
    retry() { reset(); },
    next() { if (fresh) reset(); else loadExercise(Levels.next('sprint', exIndex)); },
    onLevel() { loadExercise(Levels.keep('sprint', exIndex)); }
  };
})();
