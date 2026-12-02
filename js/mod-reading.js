/* Plume & Chrono · js/mod-reading.js · 14 de 17 en el orden de carga de index.html.
   Modo III · Lectura (Modules[3]).
   Los archivos de js/ comparten un mismo ámbito global (scripts clásicos, sin build): ver CONTAINMENT.md. */
'use strict';

/* =================== MODULE III · SPEED READING (isolated) =================== */
/* Owns: #mod3, current text/answers, its 3-minute clock, its coach mime. Layout is CSS (.split): side by side on wide
   screens, stacked on tablets/phones, with a sticky clock so it stays visible while scrolling. */
Modules[3] = (function Reading() {
  const DURATION = 180, CRITICAL = 20, LETTERS = ['A', 'B', 'C', 'D'];
  const root = $('mod3');
  root.innerHTML = `
    <div class="eyebrow" data-i18n="m3eyebrow"></div>
    <h1 class="h-serif" style="font-size:1.55rem;margin:2px 0 0" data-i18n="m3title"></h1>
    <p class="intro work" data-i18n="m3intro"></p>
    <div class="stickybar">${coachHTML('m3')}
      <div class="chips mt-3"><span class="chip on" id="m3answered"></span></div></div>
    <div id="m3pre" class="work flex flex-wrap items-center gap-3 mt-4">
      <button type="button" class="btn quill" id="m3startBtn" data-i18n="m3start"></button>
      <span class="pre-note" data-i18n="m3preNote"></span></div>
    <div id="m3body" hidden class="work mt-4">
      <div class="split">
        <article class="readbox"><div class="source-title" id="m3tag"></div><h2 class="h-serif" id="m3textTitle" style="font-size:1.2rem;margin:2px 0 8px"></h2>
          <div class="source readtext" id="m3text" lang="${PL}"></div></article>
        <div id="m3qs"></div>
      </div>
      <div class="flex flex-wrap gap-2 mt-4">
        <button type="button" class="btn quill" id="m3submitBtn" data-i18n="m3submit"></button>
        <button type="button" class="btn alt" id="m3restartBtn" data-i18n="restart"></button>
      </div>
    </div>`;
  const coach = Coach('m3', 'say3', 'mod3');
  let phase = 'ready';            // ready | running | done
  const RD = () => Bank.list('reading');
  let idx = 0, item = null;
  {                                               // first text: random inside the level, never the one read last time (stable id)
    const P0 = Levels.pool('reading').list, last = store.get('pc_rd_last', null), P1 = P0.length > 1 ? P0.filter(x => x.item.id !== last) : P0;
    idx = P1.length ? P1[Math.floor(Math.random() * P1.length)].i : 0;
  }
  let answers = [null, null, null], t0 = 0, timerId = null, lastSec = DURATION, lastRes = null;
  /* Shuffled options: shown[qi] = { o: options in the order shown, a: position of the right one in that order }.
     The bank keeps its original order and its own `a`; only this map is used to grade and to correct, so A/B/C/D
     never leak the answer and the correction always matches what the learner saw. */
  let shown = [], prevRight = null;
  function shuffleQ(q, avoid) {
    let order = [0, 1, 2, 3], tries = 0;
    do {
      for (let k = order.length - 1; k > 0; k--) { const r = Math.floor(Math.random() * (k + 1)); const tmp = order[k]; order[k] = order[r]; order[r] = tmp; }
    } while (avoid !== null && avoid !== undefined && order.indexOf(q.a) === avoid && tries++ < 12);   // a repeated text: the right answer moves
    return { o: order.map(k => q.o[k]), a: order.indexOf(q.a) };
  }

  function renderItem() {
    item = RD()[idx] || null;
    const box = $('m3qs'); box.innerHTML = '';
    if (!item) { $('m3tag').textContent = ''; $('m3textTitle').textContent = ''; $('m3text').textContent = t('lvlNoBank'); return; }   // no bank: notice, start is disabled
    $('m3tag').textContent = `${item.theme || ''} · ${Levels.full(lvlOf(item))}`; $('m3textTitle').textContent = item.title; $('m3text').textContent = item.text;
    const again = prevRight && prevRight.id === item.id ? prevRight.a : null;
    shown = item.qs.map((q, qi) => quiet(() => shuffleQ(q, again ? again[qi] : null), { o: q.o.slice(), a: q.a }));
    prevRight = { id: item.id, a: shown.map(x => x.a) };
    item.qs.forEach((q, qi) => {
      const wrap = document.createElement('div'); wrap.className = 'q'; wrap.setAttribute('role', 'radiogroup'); wrap.setAttribute('aria-labelledby', 'm3q' + qi);
      const h = document.createElement('div'); h.className = 'q-text'; h.id = 'm3q' + qi; h.lang = PL; h.textContent = `${qi + 1}. ${q.q}`; wrap.appendChild(h);
      // Kit layer: one hint per question (where to look, never the answer), only with the kit unlocked (kit-data.js).
      const kh = quiet(() => { const ed = Kit.edition(PRACTICE.code, lvlOf(item)); return ed && Kit.has(ed) ? Kit.hints(ed, 'reading', item.id) : null; });
      if (kh && kh.hints[qi]) {
        const hb = document.createElement('button'); hb.type = 'button'; hb.className = 'kit-hint-btn'; hb.textContent = t('kitHintBtn'); hb.setAttribute('aria-expanded', 'false');
        const hp = document.createElement('p'); hp.className = 'kit-bubble kit-qhint'; hp.hidden = true; hp.id = 'm3hint' + qi; hb.setAttribute('aria-controls', hp.id);
        hb.addEventListener('click', () => { hp.hidden = !hp.hidden; hp.textContent = Kit.say(kh.hints[qi]); hb.setAttribute('aria-expanded', String(!hp.hidden)); });
        wrap.appendChild(hb); wrap.appendChild(hp);
      }
      shown[qi].o.forEach((o, oi) => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'opt'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', 'false');
        b.dataset.q = qi; b.dataset.o = oi; b.lang = PL;
        b.innerHTML = '<span class="ltr"></span><span class="otxt"></span>';
        b.querySelector('.ltr').textContent = LETTERS[oi]; b.querySelector('.otxt').textContent = o;
        b.addEventListener('click', () => choose(qi, oi)); wrap.appendChild(b);
      });
      box.appendChild(wrap);
    });
  }
  function paintAnswers() {
    document.querySelectorAll('#m3qs .opt').forEach(b => b.setAttribute('aria-checked', String(answers[+b.dataset.q] === +b.dataset.o)));
    $('m3answered').textContent = t('m3answered')(answers.filter(a => a !== null).length);
  }
  function choose(qi, oi) { if (phase !== 'running') return; answers[qi] = oi; paintAnswers(); }

  function stopTimer() { if (timerId !== null) { Timers.stop(timerId); timerId = null; } }
  function tick() {
    if (phase !== 'running') { stopTimer(); return; }
    const rem = DURATION - fin((performance.now() - t0) / 1000);
    coach.clock(rem); coach.bar(rem / DURATION);
    const sec = Math.ceil(rem);
    if (sec !== lastSec) {
      lastSec = sec;
      if (sec <= CRITICAL && sec > 0) {
        Sound.tick(sec % 2);
        if (coach.state !== 'critical') { coach.mime('critical'); coach.critical(true); coach.say('critical', true); }
      }
    }
    if (rem <= 0) finish('time');
  }
  function reset() {
    stopTimer();
    phase = 'ready'; answers = [null, null, null]; lastSec = DURATION; lastRes = null;
    $('m3pre').hidden = false; $('m3body').hidden = true; setBusy(false);
    coach.critical(false); coach.mime('calm'); coach.say('ready'); coach.label(t('time')); coach.clock(DURATION); coach.bar(1);
    renderItem(); paintAnswers();
    $('m3submitBtn').hidden = false; $('m3restartBtn').hidden = false;
    $('m3startBtn').disabled = !item;
  }
  function start() {
    if (!item) return;
    Sound.unlock(); Sound.ding(); setBusy(true);
    phase = 'running'; t0 = performance.now(); lastSec = DURATION + 1;
    $('m3pre').hidden = true; $('m3body').hidden = false;
    coach.mime('typing'); coach.say('read');
    timerId = Timers.every(tick, 150);
  }
  function finish(reason) {
    if (phase !== 'running') return;
    stopTimer();
    const used = Math.min(DURATION, Math.max(0, fin((performance.now() - t0) / 1000)));
    phase = 'done'; coach.critical(false);
    if (reason === 'time') { coach.clock(0); coach.bar(0); Sound.alarm(); } else Sound.ding();
    const score = item.qs.reduce((n, q, i) => n + (answers[i] === shown[i].a ? 1 : 0), 0);
    lastRes = { score, used, blank: answers.filter(a => a === null).length, reason, title: item.title, level: lvlOf(item),
                items: item.qs.map((q, k) => ({ q: q.q, o: shown[k].o, chosen: answers[k], correct: shown[k].a, why: q.why })) };
    store.set('pc_rd_last', item.id || null);
    if (score >= 2) { coach.mime('victory'); coach.say('win'); }
    else { coach.mime('calm'); coach.say(reason === 'time' ? 'timeup' : 'low'); }
    setBusy(false); Results.show(3, lastRes);
  }
  $('m3startBtn').addEventListener('click', start);
  $('m3submitBtn').addEventListener('click', () => finish('manual'));
  $('m3restartBtn').addEventListener('click', reset);

  reset();
  return {
    mount() { reset(); Levels.note('reading'); },
    unmount() { reset(); },
    retry() {                                     // "Try again": next text of the level when there is one; same text only if it is the only one (options reshuffled, right answers moved)
      if (Levels.pool('reading').list.length > 1) idx = Levels.next('reading', idx);
      reset(); Levels.note('reading');
    },
    next() { idx = Levels.next('reading', idx); reset(); Levels.note('reading'); },
    onLevel() { idx = Levels.keep('reading', idx); reset(); Levels.note('reading'); },
    onLang() { coach.refresh(); coach.label(t('time')); paintAnswers(); if (item) $('m3tag').textContent = `${item.theme || ''} · ${Levels.full(lvlOf(item))}`; else $('m3text').textContent = t('lvlNoBank'); }
  };
})();
