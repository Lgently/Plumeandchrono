/* Plume & Chrono · js/mod-writing.js · 12 de 17 en el orden de carga de index.html.
   Modo II · Expresión escrita (Modules[2], clave interna improv).
   Los archivos de js/ comparten un mismo ámbito global (scripts clásicos, sin build): ver CONTAINMENT.md. */
'use strict';

/* =================== MODULE II · IMPROVISATION (isolated) =================== */
/* Owns: #mod2, scenario + connectors, the two phases, its clock, its coach mime.
   Shares only services: Timers, Sound, Accents, Coach, i18n (t / lang). */
Modules[2] = (function Improv() {
  const PLAN = 60, WRITE = 240, CRITICAL = 20;
  const root = $('mod2');
  root.innerHTML = `
    <div class="eyebrow" data-i18n="m2eyebrow"></div>
    <h1 class="h-serif" style="font-size:1.55rem;margin:2px 0 0" data-i18n="m2title"></h1>
    <p class="intro work" id="m2intro"></p>
    <div class="stickybar">${coachHTML('m2')}
      <div class="chips mt-3"><span class="chip" id="m2ph1" data-i18n="m2phasePlan"></span><span class="chip" id="m2ph2" data-i18n="m2phaseWrite"></span><span class="chip" id="m2ph3" data-i18n="m2phaseDone"></span></div>
      <button type="button" class="sb-prompt" id="m2sbPrompt" aria-expanded="false" aria-controls="m2prompt" hidden><span class="sbp-text" id="m2sbText" lang="${PL}"></span><span class="sbp-conns" id="m2sbConns"></span></button></div>
    <div id="m2pre" class="work mt-4">
      <div class="conn-mode">
        <span class="eyebrow" data-i18n="m2connModeLabel"></span>
        <div class="pill-group" role="group" id="m2modeGroup"><button type="button" data-cmode="random" aria-pressed="true" data-i18n="m2modeRandom"></button><button type="button" data-cmode="pick" aria-pressed="false" data-i18n="m2modePick"></button><button type="button" data-cmode="free" aria-pressed="false" data-i18n="m2modeFree"></button></div>
        <span class="eyebrow conn-tone-l" id="m2toneLabel" data-i18n="m2connToneLabel"></span>
        <div class="pill-group" role="group" id="m2connToneGroup" aria-labelledby="m2toneLabel"><button type="button" data-ctone="" aria-pressed="true" data-i18n="m2toneAny"></button><button type="button" data-ctone="formal" aria-pressed="false" data-i18n="tone_formal"></button><button type="button" data-ctone="semiformal" aria-pressed="false" data-i18n="tone_semiformal"></button><button type="button" data-ctone="informal" aria-pressed="false" data-i18n="tone_informal"></button></div>
        <select class="tone-select" id="m2connToneSel" aria-labelledby="m2toneLabel"><option value="" data-i18n="m2toneAny"></option>${Levels.TONES.map(k => `<option value="${k}" data-i18n="tone_${k}"></option>`).join('')}</select>
      </div>
      <div class="conn-mode mt-2" id="m2own" hidden>
        <span class="eyebrow" id="m2topicLabel" data-i18n="m2topicLabel"></span>
        <div class="pill-group" role="group" id="m2topicGroup" aria-labelledby="m2topicLabel"><button type="button" data-topic="prompt" aria-pressed="true" data-i18n="m2topicPrompt"></button><button type="button" data-topic="own" aria-pressed="false" data-i18n="m2topicOwn"></button></div>
        <span class="eyebrow conn-tone-l" id="m2ownToneLabel" data-i18n="m2ownToneLabel" hidden></span>
        <div class="pill-group" role="group" id="m2ownToneGroup" aria-labelledby="m2ownToneLabel" hidden>${WriteAI.TONES.map(k => `<button type="button" data-otone="${k}" aria-pressed="false" data-i18n="tone_${k}"></button>`).join('')}</div>
        <select class="tone-select" id="m2ownToneSel" aria-labelledby="m2ownToneLabel" hidden><option value="" disabled data-i18n="m2ownPick"></option>${WriteAI.TONES.map(k => `<option value="${k}" data-i18n="tone_${k}"></option>`).join('')}</select>
      </div>
      <p class="pre-note mt-2" id="m2ownHint" aria-live="polite" hidden></p>
      <div id="m2toneHelp"></div>
      <p class="pre-note mt-2"><span id="m2modeHint"></span> <span data-i18n="m2preNote"></span></p>
      <div class="conn-pick mt-2" id="m2pick" hidden>
        <label class="conn-pick-row"><span class="eyebrow" data-i18n="m2pickDev"></span><select class="conn-select" id="m2pickDev" lang="${PL}"></select></label>
        <label class="conn-pick-row"><span class="eyebrow" data-i18n="m2pickTurn"></span><select class="conn-select" id="m2pickTurn" lang="${PL}"></select></label>
      </div>
      <div class="flex flex-wrap items-center gap-3 mt-3">
        <button type="button" class="btn quill" id="m2startBtn" data-i18n="m2start"></button></div></div>
    <div id="m2body" class="work" hidden>
      <div class="eyebrow mt-4 flex items-center gap-2"><span data-i18n="m2scenarioLabel"></span><span class="chip lvl" id="m2lvl"></span><button type="button" class="chip tone-chip" id="m2tone" aria-expanded="false" aria-controls="m2toneGuide" hidden></button></div>
      <div class="kit-bubble mt-2" id="m2toneGuide" aria-live="polite" hidden></div>
      <div class="prompt mt-2" id="m2prompt" lang="${PL}"></div>
      <div class="kit-help mt-2" id="m2help" hidden><div class="flex flex-wrap gap-2"><button type="button" class="btn alt kit-help-btn" id="m2hintBtn" aria-controls="m2helpBox"></button><button type="button" class="btn alt kit-help-btn" id="m2glossBtn" aria-controls="m2helpBox" aria-expanded="false"></button></div>
        <div class="kit-bubble mt-2" id="m2helpBox" aria-live="polite" hidden></div></div>
      <div class="eyebrow mt-4" id="m2connLabelEl" data-i18n="m2connLabel"></div>
      <p class="pre-note conn-why" id="m2connWhyEl" data-i18n="m2connWhy"></p>
      <div class="chips mt-2" id="m2conns"></div>
      <p class="conn-ex" id="m2connEx" aria-live="polite" hidden></p>
      <div class="conn-tips" id="m2connTips" hidden></div>
      <div class="flex items-center justify-between gap-2 mt-4 mb-2" data-keyrow><div class="eyebrow" data-i18n="keysLabel"></div><div class="eyebrow" style="text-transform:none;letter-spacing:0;font-weight:500" data-i18n="keysHint"></div></div>
      <div class="accents" id="m2accents"></div>
      <div class="eyebrow mt-4" id="m2notesLabel"></div>
      <textarea id="m2notes" class="field mt-2" lang="${PL}" rows="3" maxlength="600" ${NOASSIST}></textarea>
      <div id="m2writeBox" hidden>
        <div class="flex items-center justify-between gap-2 mt-4"><div class="eyebrow" id="m2editorLabel"></div><span class="chip" id="m2count">0</span></div>
        <textarea id="m2editor" class="field mt-2" lang="${PL}" rows="8" maxlength="3000" style="min-height:200px" ${NOASSIST}></textarea>
      </div>
      <div class="flex flex-wrap gap-2 mt-3 actions">
        <button type="button" class="btn quill" id="m2skipBtn" data-i18n="m2skip"></button>
        <button type="button" class="btn quill" id="m2finishBtn" data-i18n="m2finish" hidden></button>
        <button type="button" class="btn alt" id="m2restartBtn" data-i18n="restart"></button>
      </div>
    </div>`;
  const coach = Coach('m2', 'say2', 'mod2');
  const notes = $('m2notes'), editor = $('m2editor');
  /* Touch keyboard open: a one-line copy of the situation and its connectors rides in the sticky bar, so the prompt stays
     visible while writing (same rule and same idea as the Sprint #liveStrip). Tapping it unfolds the whole text. */
  const kbMode = () => quiet(() => window.matchMedia('(pointer: coarse), (max-width: 820px)').matches, false);
  const sbp = $('m2sbPrompt');
  ['pointerdown', 'mousedown', 'touchstart'].forEach(ev => sbp.addEventListener(ev, (e) => { if (e.cancelable) e.preventDefault(); }, { passive: false }));   // keep the keyboard open
  sbp.addEventListener('touchend', (e) => { if (e.cancelable) { e.preventDefault(); sbp.click(); } }, { passive: false });
  sbp.addEventListener('click', () => { const o = !sbp.classList.contains('open'); sbp.classList.toggle('open', o); sbp.setAttribute('aria-expanded', String(o)); });
  function setKb(on) { root.classList.toggle('kb', !!on); if (!on) { sbp.classList.remove('open'); sbp.setAttribute('aria-expanded', 'false'); } }
  [notes, editor].forEach(f => f.addEventListener('focus', () => { if (phase === 'plan' || phase === 'write') setKb(kbMode()); }));
  const accents = Accents($('m2accents'), () => (phase === 'plan' ? notes : editor), () => phase === 'plan' || phase === 'write');

  let phase = 'ready';            // ready | plan | write | done
  /* Connector mode: 'random' (drawn, like the exam) or 'pick' (the learner chooses one to develop, one to contrast/close).
     pc_conn_mode is global; pc_conn_pick keeps the chosen words per practice language: { fr: { dev, turn }, … }. */
  let cmode = ((v) => (v === 'pick' || v === 'free') ? v : 'random')(store.get('pc_conn_mode', 'random')), pools = null, ctone = ((v) => Levels.TONES.indexOf(v) !== -1 ? v : '')(store.get('pc_conn_tone', '')), toneNote = false;   // free = no required connectors (Seba 2026-12-10)
  const isFree = () => cmode === 'free';
  /* Own topic (Free mode, only while the AI correction is available: js/write-ai.js): no prompt, the learner chooses the tone before writing.
     The scenario is a stand-in with id 'own'; with a prompt, the tone is always the one of the prompt. */
  let topic = store.get('pc_own_topic', false) === true, ownTone = ((v) => WriteAI.TONES.indexOf(v) !== -1 ? v : '')(store.get('pc_own_tone', ''));
  const ownOk = () => isFree() && WriteAI.on(Levels.cur), isOwn = () => !!scenario && scenario.id === 'own';
  const ownScenario = () => ({ id: 'own', level: Levels.cur, kind: '', tone: ownTone, goal: ({ A1: 40, A2: 60, B1: 90, B2: 110 })[Levels.cur] || 120, text: t('m2ownPrompt') });
  const canStart = () => !!scenario && (isFree() || conns.length >= 2) && (!isOwn() || !!ownTone);
  /* Register of the connectors. Chosen by the learner; on "Any" the Surprise draw follows the prompt's own tone when it has one
     (no tone on the prompt = no filter). Semiformal words show under every tone (Levels.toneOk). */
  const promptTone = () => scenario && Levels.TONES.indexOf(scenario.tone) !== -1 ? scenario.tone : '';
  const wantTone = () => ctone || (cmode === 'random' ? promptTone() : '');
  const PKEY = practiceCode(PC_BANK.active);
  const picks = () => { const all = store.get('pc_conn_pick', {}); return (all && typeof all === 'object' && all[PKEY]) || {}; };
  function savePick(dev, turn) { const all = store.get('pc_conn_pick', {}); const o = all && typeof all === 'object' ? all : {}; o[PKEY] = { dev, turn }; store.set('pc_conn_pick', o); }
  let toneOpen = false, hintN = 0, glossOpen = false;   // kit layer: tone bubble open, hints shown (0-3), key words open
  $('m2hintBtn').addEventListener('click', () => { hintN++; glossOpen = false; paintHelp(); });
  $('m2glossBtn').addEventListener('click', () => { glossOpen = !glossOpen; paintHelp(); });
  $('m2tone').addEventListener('click', () => { toneOpen = !toneOpen; paintTone(); });
  let scenario = null, conns = [], seen = [], lastId = store.get('pc_imp_last', null), exOpen = -1;   // lastId: stable id of the last scenario (not repeated next)   // exOpen: chip whose one-line example is shown
  let phaseT0 = 0, dur = PLAN, timerId = null, lastSec = PLAN, firstKeyAt = null, lastRes = null;

  /* ----- text utilities ----- */
  const countWords = (s) => (String(s || '').match(/[\p{L}\p{N}][\p{L}\p{N}'’\-]*/gu) || []).length;
  const detect = (text, c) => ConnMatch.detect(text, c);   // whole words, accent-insensitive; ambiguous words only in a connector position

  /* ----- scenario ----- */
  function loadScenario() {
    const P = Levels.pool('improv').list;
    if (!P.length) {                                  // no bank at all: friendly notice, start is disabled in reset()
      scenario = null; conns = []; seen = [false, false]; $('m2prompt').textContent = t('lvlNoBank'); $('m2lvl').textContent = ''; toneOpen = false; paintTone();
      renderConns(''); Levels.note('improv'); return;
    }
    if (topic && ownOk()) {
      scenario = ownScenario(); pools = null; conns = []; seen = [false, false]; exOpen = -1;
    } else {
    let k, guard = 0; do { k = Math.floor(Math.random() * P.length); } while (P.length > 1 && P[k].item.id === lastId && guard++ < 50);
    scenario = P[k].item; lastId = scenario.id || null; store.set('pc_imp_last', lastId);
    }
    pools = isOwn() ? null : poolsFor();
    conns = isFree() ? [] : Levels.connectors(lvlOf(scenario), scenario.kind, wantTone()); seen = [false, false]; exOpen = -1;
    renderPick();
    $('m2prompt').lang = $('m2sbText').lang = isOwn() ? lang : PL;
    $('m2prompt').textContent = scenario.text; $('m2sbText').textContent = scenario.text; $('m2lvl').textContent = Levels.full(lvlOf(scenario)); toneOpen = false; hintN = 0; glossOpen = false; paintTone();
    renderConns(editor.value); kindLabels();
    Levels.note('improv');
  }
  /* ----- connector mode (Surprise / Choose) ----- */
  /* Pools for Choose, by the chosen tone; a tone with no pair at this level falls back to everything and says so. */
  function poolsFor() {
    const P = Levels.poolsTone(lvlOf(scenario), scenario.kind, ctone);
    toneNote = !!ctone && !!P && !P[2];
    return P ? [P[0], P[1]] : null;
  }
  function fillSelect(sel, list, want) {
    sel.innerHTML = '';
    const groups = {};   // one group per register: formal / semiformal (fits any) / informal; the value stays the index in `list`
    list.forEach((c, i) => {
      const k = Levels.toneOf(c), o = document.createElement('option'); o.value = String(i); o.textContent = `${c.fr} · ${connGloss(c)}`;
      if (!groups[k]) { groups[k] = document.createElement('optgroup'); groups[k].label = t(k === 'semiformal' ? 'm2toneGroupSemi' : 'tone_' + k); }
      groups[k].appendChild(o);
    });
    Levels.TONES.forEach(k => { if (groups[k]) sel.appendChild(groups[k]); });
    const k = Math.max(0, list.findIndex(c => c.fr === want)); sel.value = String(k); return list[k];
  }
  function renderPick() {
    const canPick = !!pools && !!scenario;
    if (cmode === 'pick' && !canPick) cmode = 'random';
    renderOwn();
    document.querySelectorAll('#m2modeGroup [data-cmode]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.cmode === cmode)); b.disabled = b.dataset.cmode === 'pick' && !canPick && !isOwn(); });
    $('m2modeHint').textContent = t(cmode === 'pick' ? 'm2modeHintPick' : cmode === 'free' ? 'm2modeHintFree' : 'm2modeHintRandom') + (toneNote && !isFree() ? ' ' + t('m2toneFallback') : '');
    document.querySelectorAll('#m2connToneGroup [data-ctone]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.ctone === ctone)));
    $('m2connToneSel').value = ctone; $('m2connToneSel').hidden = $('m2connToneGroup').hidden = $('m2toneLabel').hidden = isFree();
    ['m2connLabelEl', 'm2connWhyEl', 'm2conns'].forEach(id => { $(id).hidden = isFree(); });
    if (isFree()) { $('m2pick').hidden = true; conns = []; seen = [false, false]; exOpen = -1; return; }
    $('m2pick').hidden = cmode !== 'pick';
    if (cmode !== 'pick') return;
    const p = picks(), a = fillSelect($('m2pickDev'), pools[0], p.dev), b = fillSelect($('m2pickTurn'), pools[1], p.turn);
    conns = [a, b]; seen = [false, false]; exOpen = -1;
  }
  function renderOwn() {
    const own = isOwn(), show = ownOk();
    $('m2own').hidden = !show; $('m2modeHint').parentNode.hidden = own;   // that note talks about the situation of the prompt
    document.querySelectorAll('#m2topicGroup [data-topic]').forEach(b => b.setAttribute('aria-pressed', String((b.dataset.topic === 'own') === own)));
    $('m2ownToneSel').value = ownTone || ''; $('m2ownToneLabel').hidden = $('m2ownToneGroup').hidden = $('m2ownToneSel').hidden = !own;
    document.querySelectorAll('#m2ownToneGroup [data-otone]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.otone === ownTone)));
    $('m2ownHint').hidden = !(show && own); $('m2ownHint').textContent = show && own ? t(ownTone ? 'm2ownHint_' + ownTone : 'm2ownPick') : '';
  }
  document.querySelectorAll('#m2topicGroup [data-topic]').forEach(b => b.addEventListener('click', () => {
    const v = b.dataset.topic === 'own'; if (phase !== 'ready' || v === isOwn()) return;
    topic = v; store.set('pc_own_topic', topic); loadScenario(); reset();
  }));
  document.querySelectorAll('#m2ownToneGroup [data-otone]').forEach(b => b.addEventListener('click', () => {
    if (phase !== 'ready' || !isOwn()) return;
    ownTone = b.dataset.otone; store.set('pc_own_tone', ownTone); scenario.tone = ownTone; renderPick(); paintTone(); reset();
  }));
  /* The own topic comes and goes with the AI correction (mode, level, language, kit): keep the scenario in step. */
  function syncOwn() { if (isOwn() !== (topic && ownOk())) loadScenario(); else renderOwn(); }
  function onPick() {
    if (!pools) return;
    const a = pools[0][+$('m2pickDev').value] || pools[0][0], b = pools[1][+$('m2pickTurn').value] || pools[1][0];
    savePick(a.fr, b.fr); conns = [a, b]; seen = [false, false]; exOpen = -1; renderConns(editor.value);
  }
  $('m2pickDev').addEventListener('change', onPick);
  $('m2pickTurn').addEventListener('change', onPick);
  document.querySelectorAll('#m2modeGroup [data-cmode]').forEach(b => b.addEventListener('click', () => {
    if (phase !== 'ready' || b.disabled) return;
    const m = b.dataset.cmode; if (m === cmode) return;
    cmode = m; store.set('pc_conn_mode', cmode); syncOwn();
    if (cmode === 'random' && scenario) { conns = Levels.connectors(lvlOf(scenario), scenario.kind, wantTone()); seen = [false, false]; exOpen = -1; }
    renderPick(); renderConns(editor.value); reset();
  }));
  document.querySelectorAll('#m2connToneGroup [data-ctone]').forEach(b => b.addEventListener('click', () => {
    if (phase !== 'ready') return;
    const v = b.dataset.ctone; if (v === ctone) return;
    ctone = v; store.set('pc_conn_tone', ctone);
    if (scenario) {
      pools = poolsFor();
      if (cmode === 'random') { conns = Levels.connectors(lvlOf(scenario), scenario.kind, wantTone()); seen = [false, false]; exOpen = -1; }
    }
    renderPick(); renderConns(editor.value); reset();
  }));
  /* Phones: the same tones as a native list (CSS shows the buttons or the list). Choosing in the list presses the matching button. */
  $('m2connToneSel').addEventListener('change', (e) => { document.querySelector(`#m2connToneGroup [data-ctone="${e.target.value}"]`).click(); renderPick(); });
  $('m2ownToneSel').addEventListener('change', (e) => { document.querySelector(`#m2ownToneGroup [data-otone="${e.target.value}"]`).click(); renderOwn(); });
  function renderConns(v) {
    const box = $('m2conns'); box.innerHTML = '';
    conns.forEach((c, i) => {
      const d = detect(v, c), chip = document.createElement('button');
      chip.type = 'button'; chip.dataset.i = i;
      chip.className = 'chip conn' + (d.found ? ' ok' : '') + (exOpen === i ? ' open' : '');
      chip.setAttribute('aria-expanded', String(exOpen === i)); chip.setAttribute('aria-controls', 'm2connEx');
      chip.title = t('m2exHint');
      chip.innerHTML = `<span class="tick">${d.found ? '✓' : '○'}</span> <b lang="${PL}"></b> <small></small>`;
      chip.querySelector('b').textContent = c.fr; chip.querySelector('small').textContent = '· ' + connGloss(c);
      // keep the tablet keyboard open while writing (same guard as the French keys)
      ['pointerdown', 'mousedown', 'touchstart'].forEach(ev => chip.addEventListener(ev, (e) => { if (e.cancelable) e.preventDefault(); }, { passive: false }));
      chip.addEventListener('touchend', (e) => { if (e.cancelable) { e.preventDefault(); chip.click(); } }, { passive: false });
      chip.addEventListener('click', () => { exOpen = exOpen === i ? -1 : i; renderConns(editor.value); });
      box.appendChild(chip);
    });
    $('m2sbConns').textContent = conns.map(c => `${detect(v, c).found ? '✓' : '○'} ${c.fr}`).join('  ·  ');
    const ex = $('m2connEx'), c = conns[exOpen];
    if (c && c.ex) {
      ex.innerHTML = `<span class="k"></span> <span class="s" lang="${PL}"></span>`;
      ex.querySelector('.k').textContent = `${t('m2exLabel')} · ${c.fr}:`; ex.querySelector('.s').textContent = c.ex;
      ex.hidden = false;
    } else { ex.hidden = true; ex.textContent = ''; }
    /* What each one is for + a tip: both while planning; while writing only the tapped one, so the editor keeps its room. */
    ConnTips.paint($('m2connTips'), phase === 'write' || phase === 'done' ? (c ? [c] : []) : conns);
  }
  /* The intro, editor label and writing cue follow the prompt kind: an opinion asks for an introduction and a first
     argument, a letter (message, email) asks for the message itself. No scenario yet = the opinion wording. */
  const isLetter = () => !!scenario && scenario.kind === 'letter';
  /* Tone of the prompt (bank field `tone`, A1/A2 for now): a chip next to the level, in the interface language. No tone = no chip. */
  /* Kit layer (js/kit.js): when a kit edition covers this practice language and level, the chip opens a bubble.
     With the kit unlocked it shows who the tone is for, how to start and finish, and one tip; without it, one line about the kit
     (and the code form once the kit is on sale). The chip itself stays free for everyone. */
  function paintTone() {
    const el = $('m2tone'), box = $('m2toneGuide'); if (!el || !box) return;
    const tone = scenario && ['semiformal', 'formal', 'informal'].indexOf(scenario.tone) !== -1 ? scenario.tone : '';
    el.hidden = !tone; el.textContent = tone ? t('toneLabel') + ' ' + t('tone_' + tone) : '';
    const ed = tone ? Kit.edition(PRACTICE.code, lvlOf(scenario)) : '';
    el.disabled = !ed; if (!ed) toneOpen = false;
    paintHelp();
    el.title = ed ? t('kitToneMore') : '';
    el.classList.toggle('open', toneOpen); el.setAttribute('aria-expanded', String(toneOpen));
    if (!toneOpen) { box.hidden = true; box.innerHTML = ''; return; }
    const g0 = Kit.guide(ed, tone), g = g0 && !isLetter() && g0.opinion ? Object.assign({}, g0, g0.opinion) : g0, pick = (o) => (o && (o[lang] || o.en)) || '';
    box.innerHTML = Kit.has(ed) && g
      ? `<p class="kb-title">${esc(t('kitToneTitle')(t('tone_' + tone)))}</p>
        <p>${esc(pick(g.who))}</p>
        <p><span class="k">${esc(t('kitOpen'))}:</span> <span class="s" lang="${PL}">${g.open.map(esc).join(' · ')}</span></p>
        <p><span class="k">${esc(t('kitClose'))}:</span> <span class="s" lang="${PL}">${g.close.map(esc).join(' · ')}</span></p>
        <p class="kb-tip">${esc(pick(g.tip))}</p>`
      : `<p>${esc(t('kitToneLocked'))}</p>${Kit.onSale(ed) ? Kit.form('m2kit') : `<p class="kit-fine">${esc(t('kitPrep'))}</p>`}`;
    box.hidden = false;
    quiet(() => { const c = el.getBoundingClientRect(), r = box.getBoundingClientRect(); box.style.setProperty('--tail', Math.max(14, Math.round(c.left - r.left + c.width / 2 - 7)) + 'px'); });   // bubble tail under the chip
    Kit.bindForm('m2kit', () => paintTone());
  }
  /* Kit layer: hints (one more on each tap, up to 3) and key words of this prompt, only with the kit unlocked (kit-data.js). */
  function paintHelp() {
    const wrap = $('m2help'), box = $('m2helpBox'); if (!wrap || !box) return;
    const ed = scenario ? Kit.edition(PRACTICE.code, lvlOf(scenario)) : '', h = ed && Kit.has(ed) ? Kit.hints(ed, 'writing', scenario.id) : null;
    wrap.hidden = !h; if (!h) { box.hidden = true; box.innerHTML = ''; return; }
    const n = Math.min(hintN, h.hints.length), gl = Array.isArray(h.glossary) ? h.glossary : [];
    const hb = $('m2hintBtn'); hb.textContent = n === 0 ? t('kitHintBtn') : `${t('kitHintMore')} (${n}/${h.hints.length})`; hb.disabled = n >= h.hints.length;
    hb.setAttribute('aria-expanded', String(n > 0 && !glossOpen));
    const gb = $('m2glossBtn'); gb.textContent = t('kitGlossBtn'); gb.hidden = !gl.length; gb.setAttribute('aria-expanded', String(glossOpen)); gb.classList.toggle('open', glossOpen);
    if (glossOpen) box.innerHTML = `<ul class="kit-gloss">${gl.map(g => `<li><b lang="${PL}">${esc(g.w)}</b> · ${esc(Kit.say(g))}</li>`).join('')}</ul>`;
    else if (n) box.innerHTML = `<ol class="kit-hints">${h.hints.slice(0, n).map(x => `<li>${esc(Kit.say(x))}${x.ex ? `<br><span class="s" lang="${PL}">${esc(x.ex)}</span>` : ''}</li>`).join('')}</ol>`;
    else box.innerHTML = '';
    box.hidden = !box.innerHTML;
  }
  /* A1/A2 opinions ask for a short, complete opinion (not "the first stage of a longer text"): own wording, same in EN / ES / FR. */
  const isBasic = () => !!scenario && !isLetter() && (lvlOf(scenario) === 'A1' || lvlOf(scenario) === 'A2');
  const kindKey = (base) => base + (isLetter() ? 'Letter' : isBasic() ? 'Basic' : '');
  function kindLabels() {
    $('m2intro').textContent = t(isOwn() ? 'm2ownIntro' : isFree() ? 'm2introFree' : kindKey('m2intro'));
    $('m2editorLabel').textContent = t(isOwn() ? 'm2ownLabel' : kindKey('m2editorLabel'));
  }
  function setLabels() {
    kindLabels();
    $('m2notesLabel').textContent = t(phase === 'plan' || phase === 'ready' ? 'm2notesLabel' : 'm2notesLocked');
    $('m2skipBtn').hidden = phase !== 'plan'; $('m2finishBtn').hidden = phase !== 'write';
    $('m2restartBtn').hidden = phase === 'done';
    sbp.hidden = !(phase === 'plan' || phase === 'write') || !scenario; sbp.title = t('m2sbHint');
    $('m2ph1').classList.toggle('on', phase === 'plan'); $('m2ph2').classList.toggle('on', phase === 'write'); $('m2ph3').classList.toggle('on', phase === 'done');
    coach.label(t(phase === 'write' ? 'm2phaseWriteShort' : phase === 'done' ? 'm2phaseDone' : 'm2phasePlanShort'));
    notes.placeholder = t('m2notesPh'); editor.placeholder = t('m2editorPh');
    $('m2count').textContent = `${countWords(editor.value)} / ${scenario ? scenario.goal : 0}`;
    $('m2count').classList.toggle('ok', !!scenario && countWords(editor.value) >= scenario.goal);
  }

  /* ----- clock (Timers) ----- */
  function stopTimer() { if (timerId !== null) { Timers.stop(timerId); timerId = null; } }
  function tick() {
    if (phase !== 'plan' && phase !== 'write') { stopTimer(); return; }
    const rem = dur - fin((performance.now() - phaseT0) / 1000);
    coach.clock(rem); coach.bar(rem / dur);
    const sec = Math.ceil(rem);
    if (sec !== lastSec) {
      lastSec = sec;
      if (sec <= CRITICAL && sec > 0) {
        Sound.tick(sec % 2);
        if (coach.state !== 'critical') { coach.mime('critical'); coach.critical(true); coach.say('critical', true); }
      }
    }
    if (rem <= 0) { if (phase === 'plan') toWrite('time'); else finish('time'); }
  }

  /* ----- lifecycle ----- */
  function reset() {
    stopTimer();
    phase = 'ready'; firstKeyAt = null; lastRes = null; seen = [false, false]; lastSec = PLAN;
    notes.value = ''; editor.value = ''; notes.readOnly = false; editor.readOnly = false;
    $('m2pre').hidden = false; $('m2body').hidden = true; $('m2writeBox').hidden = true; setBusy(false);
    coach.critical(false); coach.mime('calm'); coach.say('ready'); coach.clock(PLAN); coach.bar(1);
    accents.setDisabled(true); renderConns(''); setLabels(); setKb(false);
    $('m2startBtn').disabled = !canStart();
  }
  function start() {
    if (!canStart()) return;
    Sound.unlock(); Sound.ding(); setBusy(true);
    phase = 'plan'; dur = PLAN; phaseT0 = performance.now(); lastSec = PLAN + 1;
    $('m2pre').hidden = true; $('m2body').hidden = false;
    accents.setDisabled(false); coach.mime('typing'); coach.say('plan'); setLabels();
    timerId = Timers.every(tick, 150);
    notes.focus({ preventScroll: true });
  }
  function toWrite(reason) {
    if (phase !== 'plan') return;
    stopTimer();
    phase = 'write'; dur = WRITE; phaseT0 = performance.now(); lastSec = WRITE + 1; firstKeyAt = null;
    notes.readOnly = true; $('m2writeBox').hidden = false;
    Sound.ding();
    coach.critical(false); coach.mime('typing'); coach.say(reason === 'time' ? 'locked' : isOwn() ? 'writeOwn' : kindKey('write'));
    coach.clock(WRITE); coach.bar(1); setLabels();
    timerId = Timers.every(tick, 150);
    renderConns(editor.value);
    editor.focus({ preventScroll: true });
    editor.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  function finish(reason) {
    if (phase !== 'write') return;
    stopTimer();
    const now = performance.now(), v = editor.value;
    phase = 'done'; editor.readOnly = true; notes.readOnly = true; editor.blur(); accents.setDisabled(true); setKb(false);
    coach.critical(false);
    if (reason === 'time') { coach.clock(0); coach.bar(0); Sound.alarm(); } else Sound.ding();
    const words = countWords(v), det = conns.map(c => detect(v, c));
    const free = isFree(), fr = free ? ConnFree.scan(v, lvlOf(scenario), scenario.kind) : null;
    lastRes = { id: scenario.id, tone: scenario.tone || 'none', words, goal: scenario.goal, det, conns: conns.slice(), free, used: free ? fr.used : [], hints: free ? fr.hints : ConnForm.scan(v), suggest: free ? fr.suggest : [], reason, level: lvlOf(scenario), kind: scenario.kind || '', text: String(v || '').slice(0, 3000),
                react: firstKeyAt === null ? null : Math.max(0, (firstKeyAt - phaseT0) / 1000),
                secs: Math.min(WRITE, Math.max(0, fin((now - phaseT0) / 1000))) };
    const win = words >= scenario.goal && det.every(d => d.found);
    if (words === 0) { coach.mime('calm'); coach.say('empty'); }
    else if (win) { coach.mime('victory'); coach.say(free ? 'winFree' : 'win'); }
    else { coach.mime('calm'); coach.say(reason === 'time' ? 'timeup' : words < scenario.goal ? 'short' : free ? 'closeFree' : 'close'); }
    setBusy(false); setLabels(); Results.show(2, lastRes);
  }
  /* ----- input ----- */
  function blockPaste(e) { e.preventDefault(); coach.say('paste', true); }
  [notes, editor].forEach(f => {
    f.addEventListener('paste', blockPaste); f.addEventListener('drop', blockPaste); f.addEventListener('dragover', (e) => e.preventDefault());
    f.addEventListener('cut', (e) => e.preventDefault());
    f.addEventListener('beforeinput', (e) => {
      if (f.readOnly) { e.preventDefault(); return; }
      const it = e.inputType || '';
      if (it === 'insertFromPaste' || it === 'insertFromDrop' || it === 'insertFromYank' || it === 'insertFromPasteAsQuotation') blockPaste(e);
    });
  });
  editor.addEventListener('input', () => {
    if (phase !== 'write') return;
    const v = editor.value;
    if (firstKeyAt === null && v.length) firstKeyAt = performance.now();
    renderConns(v); setLabels();
    conns.forEach((c, i) => { const f = detect(v, c).found; if (f && !seen[i]) { seen[i] = true; if (coach.state !== 'critical') coach.say('found'); } if (!f) seen[i] = false; });
  });
  editor.addEventListener('focus', () => { if (window.matchMedia('(pointer: coarse)').matches) Timers.after(() => editor.scrollIntoView({ block: root.classList.contains('kb') ? 'start' : 'center', behavior: 'smooth' }), 320); });

  $('m2startBtn').addEventListener('click', start);
  $('m2skipBtn').addEventListener('click', () => toWrite('skip'));
  $('m2finishBtn').addEventListener('click', () => finish('manual'));
  $('m2restartBtn').addEventListener('click', reset);

  loadScenario(); reset(); ToneGuide.paint($('m2toneHelp'));
  return {
    mount() { syncOwn(); reset(); Levels.note('improv'); },
    unmount() { reset(); },
    retry() { reset(); },
    next() { loadScenario(); reset(); },
    onLevel() { loadScenario(); reset(); },
    onLang() { coach.refresh(); ToneGuide.paint($('m2toneHelp')); if (phase === 'ready') { syncOwn(); renderPick(); reset(); }
      if (isOwn()) { scenario.text = t('m2ownPrompt'); $('m2prompt').textContent = $('m2sbText').textContent = scenario.text; $('m2prompt').lang = $('m2sbText').lang = lang; }
      renderConns(editor.value); setLabels(); if (scenario) $('m2lvl').textContent = Levels.full(lvlOf(scenario)); else $('m2prompt').textContent = t('lvlNoBank'); paintTone(); }
  };
})();
