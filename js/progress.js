/* Plume & Chrono · js/progress.js · antes de js/boot.js en el orden de carga de index.html.
   Historial local de práctica (Progress): racha de días, totales, últimos 14 días. Todo vive en este dispositivo (pc_hist), sin servidor.
   Los archivos de js/ comparten un mismo ámbito global (scripts clásicos, sin build): ver CONTAINMENT.md. */
'use strict';

/* =================== PROGRESS (isolated: records one line per finished run; shows a sheet from the footer) ===================
   Owns: #progSheet and #progBtn. Results.show() calls Progress.record(n, payload) inside safe(); nothing else reads or writes pc_hist.
   Stores only numbers and a local date; the corrected fragments live in js/log.js (pc_log), drawn under it and erased with it. Max 400 lines. No animation, no sound, no purchase messages. */
const Progress = (function () {
  const KEY = 'pc_hist', MAX = 400, DAYS = 14;
  let opener = null, armed = false;
  const pad = (n) => String(n).padStart(2, '0');
  const dayKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const shift = (d, n) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); return x; };
  const list = () => { const v = store.get(KEY, []); return Array.isArray(v) ? v.filter(e => e && typeof e.d === 'string') : []; };
  function record(n, p) {
    if (!p || (n !== 1 && n !== 2 && n !== 4)) return;
    let e;
    if (n === 1) { if (!(fin(p.typed) > 0) || p.flagged) return; e = { d: dayKey(new Date()), m: 1, lv: p.level || '', s: Math.round(fin(p.score)), w: Math.round(fin(p.wpm)), a: Math.round(fin(p.acc)) }; }
    else if (n === 4) { if (!(fin(p.words) > 0)) return; e = { d: dayKey(new Date()), m: 4, w: Math.round(fin(p.words)) }; }   // exam simulation
    else { if (!(fin(p.words) > 0)) return; e = { d: dayKey(new Date()), m: 2, lv: p.level || '', w: Math.round(fin(p.words)), g: Math.round(fin(p.goal)), c: p.free ? (p.used || []).length : (p.det || []).filter(x => x.found).length }; }
    const all = list(); all.push(e); store.set(KEY, all.slice(-MAX));
  }
  function stats(now) {
    const all = list(), days = new Set(all.map(e => e.d)), today = new Date(now || Date.now());
    let cur = days.has(dayKey(today)) ? today : shift(today, -1), streak = 0;
    while (days.has(dayKey(cur)) && streak < 3650) { streak++; cur = shift(cur, -1); }
    const perDay = []; for (let i = DAYS - 1; i >= 0; i--) { const k = dayKey(shift(today, -i)); perDay.push({ k, n: all.filter(e => e.d === k).length }); }
    const week = new Set(perDay.slice(-7).map(x => x.n ? x.k : null).filter(Boolean)).size;
    const w2 = all.filter(e => e.m === 2);
    return { runs: all.length, streak, doneToday: days.has(dayKey(today)), perDay, week,
      words: all.reduce((a, e) => e.m === 1 ? a : a + fin(e.w), 0), texts: w2.length, bestScore: all.reduce((a, e) => e.m === 1 ? Math.max(a, fin(e.s)) : a, 0) };
  }
  function render() {
    const b = $('progBody'); if (!b) return;
    const s = stats();
    if (!s.runs) { b.innerHTML = `<p class="prog-empty">${esc(t('progEmpty'))}</p>`; return; }
    const max = Math.max(1, ...s.perDay.map(x => x.n));
    const bars = s.perDay.map(x => `<span class="prog-bar${x.n ? ' on' : ''}" style="height:${x.n ? Math.max(18, Math.round(x.n / max * 100)) : 8}%" title="${esc(x.k)} · ${x.n}"></span>`).join('');
    const stat = (k, v) => `<div class="stat"><div class="k">${esc(t(k))}</div><div class="v">${v}</div></div>`;
    b.innerHTML = `<p class="prog-goal${s.doneToday ? ' done' : ''}">${esc(t(s.doneToday ? 'progGoalDone' : 'progGoalTodo'))}</p>
      <div class="stats auto mt-3">${stat('progStreak', s.streak)}${stat('progWeek', `${s.week}<small> / 7</small>`)}${stat('progRuns', s.runs)}${stat('progWords', s.words)}${stat('progBest', s.bestScore || '-')}</div>
      <h3 class="eyebrow mt-4">${esc(t('progLast'))}</h3><div class="prog-bars" role="img" aria-label="${esc(t('progLast'))}">${bars}</div>`;
  }
  function open() {
    if (busy) return;
    opener = document.activeElement; armed = false; render(); quiet(() => PracticeLog.open()); $('progReset').textContent = t('progReset');
    $('progSheet').hidden = false; quiet(() => $('progClose').focus());
  }
  function close() {
    if ($('progSheet').hidden) return;
    $('progSheet').hidden = true; armed = false; quiet(() => opener && opener.focus());
  }
  function reset() {
    if (!armed) { armed = true; $('progReset').textContent = t('progResetSure'); return; }
    store.set(KEY, []); quiet(() => PracticeLog.erase()); armed = false; $('progReset').textContent = t('progReset'); render();
  }
  function onLang() { if (!$('progSheet').hidden) { render(); quiet(() => PracticeLog.render()); $('progReset').textContent = t(armed ? 'progResetSure' : 'progReset'); } }
  $('progBtn').addEventListener('click', open);
  $('progClose').addEventListener('click', close);
  $('progReset').addEventListener('click', reset);
  $('progSheet').addEventListener('click', (e) => { if (e.target.id === 'progSheet') close(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('progSheet').hidden) close(); });
  return { record, stats, open, close, onLang, isOpen: () => !$('progSheet').hidden };
})();
