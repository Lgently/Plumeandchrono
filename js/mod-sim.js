/* Plume & Chrono · js/mod-sim.js · se carga después de mod-reading.js (index.html).
   Modo IV · Simulacro de escritura (Modules[4]): formato similar a CELPIP-General e IELTS General Training (no oficial).
   Los archivos de js/ comparten un mismo ámbito global (scripts clásicos, sin build): ver CONTAINMENT.md. */
'use strict';

/* =================== MODULE IV · WRITING EXAM SIMULATION (isolated) =================== */
/* Owns: #mod4, its screens (start, task, result), its clock and its history (pc_sim_hist, pc_sim_pref).
   Reads: PC_SIM (js/sim-data.js), SITE.simulacro / pc_kit (gate), I18N. Shares only services: Timers, store, setBusy, esc, t.
   Tasks are always English, whatever the interface language. No AI yet: form check + self-assessment + model answer. */
const Sim = {
  /* Is the tab offered? SITE.simulacro (js/config.js) turns it on for everybody; pc_sim_preview=1 on a device is a private preview switch. */
  visible() { return !!SITE.simulacro || String(store.get('pc_sim_preview', '')) === '1'; },
  /* Is the simulation open? An English kit code on this device (pc_kit, written by js/kit.js) or the private preview switch. */
  unlocked() {
    const k = store.get('pc_kit', {}); return String(store.get('pc_sim_preview', '')) === '1' || (k && typeof k === 'object' && Object.keys(k).some(e => /^en-/.test(e)));
  },
  words(s) { return (String(s || '').match(/\S+/g) || []).length; },
  /* Short fingerprint of a text (FNV-1a, 32 bit): lets the saved AI result be reused only for the same text. */
  fp(s) { let h = 2166136261; const x = String(s || ''); for (let i = 0; i < x.length; i++) { h ^= x.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36) + ':' + x.length; },
  /* Suggested time split [plan, write, check] in minutes (guide S7). Only a guide: the official limit stays one clock per task.
     Without a table row: 15% / 65% / 20% of the task minutes (check = the rest). */
  split(it) {
    const T = { 'celpip1': [4, 18, 5], 'celpip2': [4, 17, 5], 'ielts1': [4, 13, 3], 'ielts2': [5, 28, 7] };
    const r = T[String(it.exam) + String(it.task)]; if (r && r[0] + r[1] + r[2] === it.minutes) return r;
    const a = Math.max(1, Math.round(it.minutes * 0.15)), b = Math.round(it.minutes * 0.65); return [a, b, Math.max(1, it.minutes - a - b)];
  },
  /* Which part (0 plan, 1 write, 2 check) the elapsed seconds fall in. */
  phase(sp, elapsed) { return elapsed < sp[0] * 60 ? 0 : elapsed < (sp[0] + sp[1]) * 60 ? 1 : 2; },
  /* Inside the official word range (or past the minimum when there is no maximum)? */
  inRange(n, lo, hi) { return n >= lo && (!hi || n <= hi); },
  /* Form check of one text. Never a score: each row is ok / warn / bad plus a message key. */
  check(it, text, secs, timed) {
    const rows = [], low = text.toLowerCase(), n = Sim.words(text);
    const lo = it.minWords, hi = it.maxWords;
    rows.push({ k: 'simChkWords', s: n < lo ? 'bad' : (hi && n > hi ? 'warn' : 'ok'), m: n < lo ? t('simWordsLow')(n, lo) : hi && n > hi ? t('simWordsHigh')(n, hi) : t('simWordsOk')(n, lo, hi) });
    const limit = it.minutes * 60;
    rows.push({ k: 'simChkTime', s: !timed ? 'ok' : secs > limit ? 'bad' : 'ok', m: !timed ? t('simTimeFree') : secs >= limit ? t('simTimeOut') : t('simTimeOk')(fmtClock(secs), fmtClock(limit)) });
    const paras = text.split(/\n\s*\n/).filter(p => p.trim()).length, need = it.kind === 'essay' ? 4 : 3;
    rows.push({ k: 'simChkPara', s: paras >= need ? 'ok' : 'warn', m: paras >= need ? t('simParaOk')(paras) : t('simParaLow')(paras, need) });
    if (it.kind === 'email' || it.kind === 'letter') {
      const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
      const open = it.opening && !/\.\.\./.test(it.opening) ? low.trimStart().startsWith(it.opening.toLowerCase()) : /^(dear|hi|hello|hey|good (morning|afternoon|evening)|to whom)/.test((lines[0] || '').toLowerCase());
      const close = lines.slice(-3).some(l => /(regards|sincerely|yours|thanks|thank you|best wishes|best,|cheers|take care|see you|talk soon|warm wishes|all the best|looking forward)/i.test(l));
      rows.push({ k: 'simChkGreet', s: open && close ? 'ok' : 'warn', m: open && close ? t('simGreetOk') : (it.opening && !/\.\.\./.test(it.opening) && !open ? t('simGreetNoOpen')(it.opening) : t('simGreetNo')) });
    }
    rows.push({ k: 'simChkPoints', s: 'info', points: it.points.map((p) => ({ text: p.text, found: p.keywords.some(w => low.includes(w)) })) });
    if (it.tone === 'formal' || it.kind === 'essay') {
      const c = [...new Set((text.match(/\b[A-Za-z]+[’'](?:t|ll|re|ve|m|d)\b/g) || []).map(x => x.toLowerCase()))];
      rows.push({ k: 'simChkTone', s: c.length ? 'warn' : 'ok', m: c.length ? t('simToneNo')(c.slice(0, 4).join(', ')) : t('simToneOk') });
    }
    const CONN = ['however', 'moreover', 'furthermore', 'although', 'because', 'therefore', 'for example', 'for instance', 'in addition', 'finally', 'firstly', 'secondly', 'on the other hand', 'while', 'as a result', 'in conclusion', 'nevertheless', 'besides', 'first of all', 'in contrast', 'whereas', 'such as', 'also', 'so that', 'since'];
    const nc = CONN.filter(c => new RegExp('\\b' + c + '\\b').test(low)).length;
    rows.push({ k: 'simChkConn', s: nc >= 3 ? 'ok' : 'warn', m: nc >= 3 ? t('simConnOk')(nc) : t('simConnLow') });
    return rows;
  }
};

Modules[4] = (function Simulation() {
  const root = $('mod4');
  const EXAMS = { celpip: ['simExamCp', ['email', 'survey']], ielts_gt: ['simExamIg', ['letter', 'essay']] };
  /* state: all private. screen: 'start' | 'task' | 'result' | 'full' */
  let screen = 'start', exam = 'celpip', mode = 'full', kind = '', tone = '', run = null, tick = 0, hintsOn = false;
  const pref = () => store.get('pc_sim_pref', {}) || {};
  const hist = () => { const h = store.get('pc_sim_hist', {}); return h && typeof h === 'object' ? h : {}; };
  const items = () => (window.PC_SIM || []).filter(x => x.exam === exam);
  /* Registers offered for this exam and task list, in a fixed order. The chosen one narrows the draw only when it leaves something to pick. */
  const TONES = ['formal', 'semiformal', 'neutral', 'informal'];
  const tonesFor = (kinds) => TONES.filter(tn => items().some(x => kinds.includes(x.kind) && x.tone === tn));

  /* Not-done-first rotation: the task type with the fewest attempts, then the oldest attempt, so a repeat only happens when all were used. */
  function pick(k) {
    const h = hist(); let pool = items().filter(x => x.kind === k && x.id !== (run && run.lastId));
    if (tone) { const f = pool.filter(x => x.tone === tone); if (f.length) pool = f; }
    if (!pool.length) return null;
    const seen = (x) => (h[x.id] ? h[x.id].at : 0), min = Math.min(...pool.map(seen));
    const best = pool.filter(x => seen(x) === min);
    return best[Math.floor(Math.random() * best.length)];
  }

  function frame(inner) { root.innerHTML = inner; root.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); }); }
  const head = () => `<div class="eyebrow" data-i18n="simEyebrow"></div>
    <h1 class="h-serif" style="font-size:1.55rem;margin:2px 0 0" data-i18n="simTitle"></h1>`;
  // Teaching note under the model answer (optional, English only): one line per point + one for the structure. Data: it.note (tools/build_sim_data.js).
  function noteHtml(it) {
    const n = it && it.note; if (!n) return '';
    return `<details class="sim-why mt-2"><summary>${esc(t('simNoteTitle'))}</summary><ul lang="en">${n.pts.map((r, i) => `<li><strong>${esc(t('simNotePt')(i + 1, r[0]))}</strong>: <q>${esc(r[1])}</q> — ${esc(r[2])}</li>`).join('')}<li><strong>${esc(t('simNoteStruct'))}</strong>: ${esc(n.st)}</li></ul></details>`;
  }
  const legal = () => `<p class="sim-legal">${esc(t('simLegal'))}</p>`;

  /* ---------- start screen ---------- */
  function showStart() {
    screen = 'start'; run = null; setBusy(false); Timers.clearAll();
    if (!Sim.unlocked()) return showLocked();
    const p = pref(); exam = p.exam && EXAMS[p.exam] ? p.exam : exam; mode = p.mode || mode; tone = typeof p.tone === 'string' ? p.tone : tone;
    const kinds = EXAMS[exam][1];
    if (!kinds.includes(kind)) kind = kinds[0];
    const tones = tonesFor(mode === 'full' ? kinds : [kind]);
    if (!tones.includes(tone)) tone = '';
    const modes = [['full', 'simModeFull', 'simModeFullD'], ['task', 'simModeTask', 'simModeTaskD'], ['free', 'simModeFree', 'simModeFreeD']];
    frame(`${head()}
      <p class="intro work" data-i18n="simIntro"></p>
      <div class="sim-block work">
        <div class="eyebrow" data-i18n="simExamLabel"></div>
        <div class="pill-group mt-2" role="group" id="simExam">${Object.keys(EXAMS).map(e => `<button type="button" data-exam="${e}" aria-pressed="${e === exam}">${esc(t(EXAMS[e][0]))}</button>`).join('')}</div>
        <div class="eyebrow mt-4" data-i18n="simModeLabel"></div>
        <div class="sim-modes mt-2" id="simModes" role="radiogroup">${modes.map(m => `<button type="button" class="sim-mode" role="radio" data-mode="${m[0]}" aria-checked="${m[0] === mode}"><b>${esc(t(m[1]))}</b><span>${esc(t(m[2]))}</span></button>`).join('')}</div>
        <div id="simKindBox" class="mt-4" ${mode === 'full' ? 'hidden' : ''}>
          <div class="eyebrow" data-i18n="simTaskLabel"></div>
          <div class="pill-group mt-2" role="group" id="simKind">${kinds.map(k => `<button type="button" data-kind="${k}" aria-pressed="${k === kind}">${esc(t('simK' + k))} · ${esc(t('simMinutes')(items().find(x => x.kind === k).minutes))}</button>`).join('')}</div>
        </div>
        ${tones.length > 1 ? `<div id="simToneBox" class="mt-4"><div class="eyebrow" data-i18n="simToneLabel"></div>
          <div class="pill-group mt-2" role="group" id="simTone">${['', ...tones].map(tn => `<button type="button" data-tone="${tn}" aria-pressed="${tn === tone}">${esc(t(tn ? 'simTone_' + tn : 'simToneAny'))}</button>`).join('')}</div></div>` : ''}
        <p class="pre-note mt-4">${esc(t('simB1'))} ${mode === 'free' ? '' : esc(t('simClockNote'))}</p>
        <div class="mt-3"><button type="button" class="btn quill" id="simStartBtn" data-i18n="simStart"></button></div>
      </div>${legal()}`);
    $('simExam').addEventListener('click', (e) => { const b = e.target.closest('[data-exam]'); if (!b) return; exam = b.dataset.exam; kind = ''; store.set('pc_sim_pref', Object.assign(pref(), { exam })); showStart(); });
    $('simModes').addEventListener('click', (e) => { const b = e.target.closest('[data-mode]'); if (!b) return; mode = b.dataset.mode; store.set('pc_sim_pref', Object.assign(pref(), { mode })); showStart(); });
    const kb = $('simKind'); if (kb) kb.addEventListener('click', (e) => { const b = e.target.closest('[data-kind]'); if (!b) return; kind = b.dataset.kind; showStart(); });
    const tb = $('simTone'); if (tb) tb.addEventListener('click', (e) => { const b = e.target.closest('[data-tone]'); if (!b) return; tone = b.dataset.tone; store.set('pc_sim_pref', Object.assign(pref(), { tone })); showStart(); });
    $('simStartBtn').addEventListener('click', begin);
  }

  function showLocked() {
    const url = (SITE.kit && SITE.kit.en) || '';
    const hasForm = typeof Kit === 'object' && Kit && typeof Kit.form === 'function';
    frame(`${head()}
      <div class="sim-block work mt-4"><h2 class="h-serif" style="font-size:1.2rem;margin:0" data-i18n="simLockedTitle"></h2>
        <p class="pre-note mt-2" data-i18n="simLockedText"></p>
        ${hasForm ? Kit.form('simKit') : ''}
        ${url ? `<p class="mt-3"><a class="btn alt" href="${esc(url)}" target="_blank" rel="noopener" data-i18n="simGetKit"></a></p>` : ''}</div>${legal()}`);
    if (hasForm) Kit.bindForm('simKit', () => showStart());
  }

  /* ---------- task screen ---------- */
  function begin() {
    const list = mode === 'full' ? EXAMS[exam][1] : [kind];
    run = { list, step: 0, free: mode === 'free', results: [], lastId: null };
    openTask();
  }
  function openTask() {
    const it = pick(run.list[run.step]);
    if (!it) return showStart();
    run.item = it; run.text = ''; run.startedAt = 0; run.left = it.minutes * 60; run.done = false; hintsOn = false;
    screen = 'task'; setBusy(true); Timers.clearAll(); draw();
  }
  function draw() {
    const it = run.item, free = run.free, prev = hist()[it.id];
    const tag = free ? t('simFreeTag') : run.list.length > 1 ? t('simTaskOf')(run.step + 1, run.list.length) : t('simTaskSingle');
    const opts = it.options ? `<ul class="sim-opts"><li><b>Option A:</b> ${esc(it.options[0])}</li><li><b>Option B:</b> ${esc(it.options[1])}</li></ul>` : '';
    const pts = it.kind === 'survey' ? '' : `<ul class="sim-points">${it.points.map((p, i) => `<li>${esc(p.text)}${free ? `<span class="sim-hint" data-hint ${hintsOn ? '' : 'hidden'}> ${esc(p.keywords.slice(0, 6).join(' · '))}</span>` : ''}</li>`).join('')}</ul>`;
    frame(`${head()}
      <div class="stickybar sim-bar"><div class="flex items-center justify-between gap-3 flex-wrap">
        <div><span class="chip on">${esc(tag)}</span> <span class="chip">${esc(t('simK' + it.kind))}</span> <span class="chip">${esc(t('simTarget')(it.minWords, it.maxWords))}</span></div>
        <div class="flex items-center gap-3"><span class="chip" id="simWc">${esc(t('simWords'))}: <b>0</b></span>
          ${free ? '' : `<span class="sim-clock" id="simClock" aria-live="off">${fmtClock(run.left)}</span>`}</div></div>
        ${free ? '' : `<p class="sim-split" id="simSplit">${esc(t('simSplit')(...Sim.split(it)))} <b id="simNow"></b></p>`}</div>
      <div class="sim-prompt work mt-4" lang="en">
        <p>${esc(it.situation)}</p><p><b>${esc(it.task_line)}</b></p>${opts}${pts}
        <p class="sim-extra">${esc(it.wordsLine)}${it.extraLine ? ' ' + esc(it.extraLine) : ''}</p>
        ${it.opening && !/\.\.\./.test(it.opening) ? `<p class="sim-extra">Start your letter with: <b>${esc(it.opening)}</b></p>` : ''}
      </div>
      ${prev ? `<details class="sim-prev work mt-3"><summary>${esc(t('simPrevTitle'))} · ${esc(t('simPrevMeta')(prev.words))}</summary><div class="sim-text" lang="en">${esc(prev.text)}</div></details>` : ''}
      <div class="work mt-4"><label class="eyebrow" for="simField">${esc(t('simFieldLabel'))}</label>
        <textarea id="simField" class="field mt-2" rows="12" lang="en" placeholder="${esc(t('simPlaceholder'))}" ${NOASSIST} ${free ? '' : 'disabled'}>${esc(run.text)}</textarea>
        ${free ? '' : '<p class="pre-note mt-2" id="simStartNote">' + esc(t('simClockNote')) + '</p>'}
      <div class="flex flex-wrap gap-2 mt-3">
        ${free ? '' : `<button type="button" class="btn quill" id="simGo" data-i18n="simStart"></button>`}
        <button type="button" class="btn quill" id="simDone" data-i18n="simFinish" ${free ? '' : 'hidden'}></button>
        ${free ? `<button type="button" class="btn alt" id="simHints">${esc(t(hintsOn ? 'simHintsHide' : 'simHintsShow'))}</button>` : ''}
        <button type="button" class="btn alt" id="simLeave" data-i18n="simLeave"></button></div></div>${legal()}`);
    const f = $('simField');
    f.addEventListener('input', () => { run.text = f.value; paintWc(); });
    ['paste', 'drop', 'cut'].forEach(ev => f.addEventListener(ev, (e) => e.preventDefault()));
    f.addEventListener('beforeinput', (e) => { if (/^insertFromPaste|^insertFromDrop|^deleteByCut/.test(e.inputType || '')) e.preventDefault(); });
    paintWc();
    $('simDone').addEventListener('click', () => finish(false));
    $('simLeave').addEventListener('click', () => { if (!run.text.trim() || confirm(t('simLeaveAsk'))) showStart(); });
    const h = $('simHints'); if (h) h.addEventListener('click', () => { hintsOn = !hintsOn; root.querySelectorAll('[data-hint]').forEach(x => { x.hidden = !hintsOn; }); h.textContent = t(hintsOn ? 'simHintsHide' : 'simHintsShow'); });
    const g = $('simGo'); if (g) g.addEventListener('click', startClock);
    if (run.startedAt) armClock();   // a language change while writing redraws; keep the clock running
  }
  function startClock() {
    run.startedAt = Date.now(); armClock();
    $('simField').focus();
  }
  function armClock() {
    const f = $('simField'); f.disabled = false; $('simGo').hidden = true; $('simDone').hidden = false; const n = $('simStartNote'); if (n) n.hidden = true;
    Timers.stop(tick); tick = Timers.every(() => {
      if (!run || run.done) return;
      run.left = Math.max(0, run.item.minutes * 60 - (Date.now() - run.startedAt) / 1000);
      const c = $('simClock'); if (c) { c.textContent = fmtClock(run.left); c.classList.toggle('hot', run.left <= 60); }
      paintNow();
      if (run.left <= 0) finish(true);
    }, 250);
    const c = $('simClock'); if (c) c.textContent = fmtClock(run.left);
    paintNow();
  }
  /* "Now: Plan / Write / Check": guide only, written from the existing tick; it is touched only when the part changes. */
  function paintNow() {
    const n = $('simNow'); if (!n || !run || !run.startedAt) return;
    const ph = Sim.phase(Sim.split(run.item), (Date.now() - run.startedAt) / 1000);
    if (n.dataset.ph !== String(ph)) { n.dataset.ph = String(ph); n.textContent = t(['simNowPlan', 'simNowWrite', 'simNowCheck'][ph]); }
  }

  /* ---------- result ---------- */
  /* Word counter chip. Inside the official range it takes the quiet 'ok' look plus a check mark (not color alone); no animation. */
  function paintWc() {
    const w = $('simWc'); if (!w || !run) return; const n = Sim.words(run.text), ok = Sim.inRange(n, run.item.minWords, run.item.maxWords);
    w.classList.toggle('ok', ok);
    w.innerHTML = `${esc(t('simWords'))}: <b>${n}</b>${ok ? ` <span aria-hidden="true">✓</span><span class="sr-only">${esc(t('simInRange'))}</span>` : ''}`;
  }
  function finish(timeUp) {
    if (!run || run.done) return; run.done = true; Timers.clearAll();
    const it = run.item, text = run.text, secs = run.startedAt ? Math.min(it.minutes * 60, (Date.now() - run.startedAt) / 1000) : 0;
    const rec = { id: it.id, item: it, text, words: Sim.words(text), secs, timeUp: !!timeUp, free: run.free, tUsed: timeUp ? it.minutes * 60 : secs, self: [0, 0, 0, 0] };
    const h = hist(), old = h[it.id], fp = Sim.fp(text);
    rec.fp = fp; if (old && old.ai && old.fp === fp) rec.ai = old.ai;   // same text as the last attempt: its saved AI result is reused, never paid twice
    if (rec.words > 0) { h[it.id] = { text, words: rec.words, at: Date.now(), fp }; if (rec.ai) h[it.id].ai = rec.ai; store.set('pc_sim_hist', h); }
    run.results.push(rec); run.lastId = it.id;
    screen = 'result'; setBusy(false); drawResult(rec, run.step < run.list.length - 1 ? 'next' : run.list.length > 1 ? 'full' : 'end');
  }
  function drawResult(rec, after) {
    const it = rec.item;
    const rows = Sim.check(it, rec.text, rec.tUsed, !rec.free).map(r => r.points ? `<li class="sim-row info"><b>${esc(t(r.k))}</b><ul class="sim-pts">${r.points.map(p => `<li class="${p.found ? 'ok' : 'warn'}"><span class="sim-mark" aria-hidden="true">${p.found ? '✓' : '!'}</span> <span lang="en">${esc(p.text)}</span> <span class="sim-pstat">${esc(t(p.found ? 'simPointOk' : 'simPointNo'))}</span></li>`).join('')}</ul><span class="sim-note">${esc(t('simPointNote'))}</span></li>`
      : `<li class="sim-row ${r.s}"><span class="sim-mark" aria-hidden="true">${r.s === 'ok' ? '✓' : '!'}</span><b>${esc(t(r.k))}</b><span>${esc(r.m)}</span></li>`).join('');
    const crit = ['simCrit1', 'simCrit2', 'simCrit3', 'simCrit4'];
    const timeUp = rec.timeUp ? `<p class="sim-timeup">${esc(t('simTimeUp'))}</p>` : '';
    const nextBtn = after === 'next' ? `<button type="button" class="btn quill" id="simNext">${esc(t('simNext'))}</button>` : '';
    const sum = rec.self.every(v => v) ? t('simSelfAvg')((rec.self.reduce((a, b) => a + b, 0) / 4).toFixed(1)) : t('simSelfPick');
    frame(`${head()}
      <div class="work mt-4">${timeUp}${after === 'full' ? `<p class="sim-notice"><b>${esc(t('simFullDone'))}</b> ${esc(t('simFullDoneText'))}</p>` : ''}<h2 class="h-serif" style="font-size:1.25rem;margin:0">${esc(t('simResTitle'))}${run.list.length > 1 ? ' · ' + esc(t('simTaskOf')(run.step + 1, run.list.length)) : ''}</h2>
        <p class="sim-notice mt-2">${esc(t('simResNotice'))}</p>
        <h3 class="eyebrow mt-4">${esc(t('simChkTitle'))}</h3><ul class="sim-rows mt-2">${rows}</ul>
        <h3 class="eyebrow mt-4">${esc(t('simSelfTitle'))}</h3><p class="pre-note">${esc(t('simSelfHint'))}</p>
        <div class="sim-self mt-2">${crit.map((c, i) => `<div class="sim-self-row"><span>${esc(t(c))}</span><span class="pill-group" role="group" aria-label="${esc(t(c))}" data-crit="${i}">${[1, 2, 3, 4].map(n => `<button type="button" data-n="${n}" aria-pressed="${rec.self[i] === n}">${n}</button>`).join('')}</span></div>`).join('')}</div>
        <p class="sim-avg mt-2" id="simAvg">${esc(sum)}</p>
        <h3 class="eyebrow mt-4">${esc(t('simYouWrote'))}</h3><div class="sim-text" lang="en">${esc(rec.text) || '—'}</div>
        <button type="button" class="btn alt mt-4" id="simModelBtn" aria-expanded="false">${esc(t('simModelShow'))}</button>
        <div id="simModel" hidden class="mt-2"><p class="pre-note">${esc(t('simModelNote'))}</p><div class="sim-text model" lang="en">${esc(it ? it.model : '')}</div>${noteHtml(it)}</div>
        ${SimAI.html(rec)}
        <div class="flex flex-wrap gap-2 mt-4">${nextBtn}<button type="button" class="btn ${after === 'next' ? 'alt' : 'quill'}" id="simAgain">${esc(t('simAgain'))}</button><button type="button" class="btn alt" id="simBack">${esc(t('simBack'))}</button></div>
      </div>${legal()}`);
    root.querySelectorAll('[data-crit]').forEach(g => g.addEventListener('click', (e) => {
      const b = e.target.closest('[data-n]'); if (!b) return; const i = +g.dataset.crit; rec.self[i] = +b.dataset.n;
      g.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      $('simAvg').textContent = rec.self.every(v => v) ? t('simSelfAvg')((rec.self.reduce((a, c) => a + c, 0) / 4).toFixed(1)) : t('simSelfPick');
    }));
    $('simModelBtn').addEventListener('click', () => { const m = $('simModel'); m.hidden = !m.hidden; $('simModelBtn').textContent = t(m.hidden ? 'simModelShow' : 'simModelHide'); $('simModelBtn').setAttribute('aria-expanded', String(!m.hidden)); });
    const n = $('simNext'); if (n) n.addEventListener('click', () => { run.step++; openTask(); });
    $('simAgain').addEventListener('click', () => { run.step = 0; run.results = []; openTask(); });
    $('simBack').addEventListener('click', showStart);
    SimAI.bind(rec, () => drawResult(rec, after), () => { const h = hist(); if (h[rec.id] && h[rec.id].fp === rec.fp) { h[rec.id].ai = Object.assign({}, rec.ai, { remaining: undefined }); store.set('pc_sim_hist', h); } });
    run.lastRec = rec;
  }

  return {
    mount() { quiet(() => { $('levelBar').style.display = 'none'; Levels.note(null); }); if (screen === 'task' && run && !run.done) return draw(); if (screen === 'result' && run && run.lastRec) return drawResult(run.lastRec, 'end'); showStart(); },
    unmount() { quiet(() => { $('levelBar').style.display = ''; }); Timers.clearAll(); setBusy(false); run = null; screen = 'start'; },
    onLang() { if (root.hidden) return; if (screen === 'task' && run && !run.done) draw(); else if (screen === 'result' && run && run.lastRec) drawResult(run.lastRec, run.step < run.list.length - 1 ? 'next' : 'end'); else showStart(); }
  };
})();
