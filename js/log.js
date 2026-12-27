/* Plume & Chrono · js/log.js · después de js/practice.js y antes de js/write-ai.js en el orden de carga de index.html.
   Registro de avance (PracticeLog): correcciones de la IA («Para mejorar») e intentos de Exam Prep, y la hoja para imprimir o guardar en PDF.
   Todo vive en este dispositivo (pc_log), sin servidor. Los archivos de js/ comparten un mismo ámbito global: ver CONTAINMENT.md. */
'use strict';

/* Owns: pc_log, #logBody (inside #progSheet) and #logPrint. WriteAI calls corrections(), the exam simulation calls sim(), Progress draws and erases it.
   Saves only the short fragments that were corrected, never the whole text. Never an exam score. */
const PracticeLog = (function () {
  const KEY = 'pc_log', MAX_ERR = 300, MAX_SIM = 100, SHOWN = 5;
  let all = false;
  const pad = (n) => String(n).padStart(2, '0'), cut = (v, n) => (typeof v === 'string' ? v : '').slice(0, n);
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
  const rows = (v) => Array.isArray(v) ? v.filter(e => e && typeof e.d === 'string') : [];
  const read = () => { const v = store.get(KEY, {}) || {}; return { err: rows(v.err), sim: rows(v.sim) }; };
  const save = (v) => store.set(KEY, { err: v.err.slice(-MAX_ERR), sim: v.sim.slice(-MAX_SIM) });
  function corrections(level, r) {
    const list = r && !r.error && Array.isArray(r.errors) ? r.errors.filter(e => e && e.original && e.fix) : []; if (!list.length) return;
    const v = read(), d = today();
    list.forEach(e => v.err.push({ d, lv: cut(level, 2), o: cut(e.original, 200), f: cut(e.fix, 200), w: cut(e.why, 400) })); save(v);
  }
  function sim(it, rec) {
    if (!it || !rec || !(rec.words > 0)) return;
    const p = (Sim.check(it, rec.text, rec.tUsed, !rec.free).find(x => x.points) || { points: [] }).points, v = read();
    v.sim.push({ d: today(), x: cut(it.exam, 12), k: cut(it.kind, 12), w: rec.words, lo: fin(it.minWords), hi: fin(it.maxWords), s: Math.round(fin(rec.tUsed)), m: fin(it.minutes), free: !!rec.free, pt: p.length, ok: p.filter(q => q.found).length, miss: p.filter(q => !q.found).map(q => cut(q.text, 160)) });
    save(v);
  }
  /* Same fragment and same correction = the same mistake: newest first, with how many times it came back. */
  function mistakes() {
    const m = new Map();
    read().err.forEach(e => { const k = e.o.toLowerCase() + '\n' + e.f.toLowerCase(), old = m.get(k); m.delete(k); m.set(k, Object.assign({}, e, { n: old ? old.n + 1 : 1 })); });
    return [...m.values()].reverse();
  }
  const has = () => { const v = read(); return v.err.length > 0 || v.sim.length > 0; };
  const errLi = (e) => `<li><div class="log-fix" lang="en"><s>${esc(e.o)}</s> → <b>${esc(e.f)}</b>${e.n > 1 ? ` <span class="log-n">${esc(t('logTimes')(e.n))}</span>` : ''}</div><div class="log-why">${esc(e.w)}</div><div class="log-d">${esc(e.d)}${e.lv ? ' · ' + esc(e.lv) : ''}</div></li>`;
  const label = (s) => (s.x || '').toUpperCase() + ' · ' + t('simK' + s.k);
  const words = (s) => `${s.w} / ${s.lo}${s.hi ? '-' + s.hi : '+'}`, time = (s) => s.free ? t('logFree') : `${fmtClock(s.s)} / ${fmtClock(s.m * 60)}`;
  const simLi = (s) => `<li><div class="log-fix">${esc(label(s))}</div><div class="log-why">${esc(t('logWords'))}: ${esc(words(s))} · ${esc(t('logTime'))}: ${esc(time(s))}${s.pt ? ` · ${esc(t('logPoints'))}: ${s.ok} / ${s.pt}` : ''}</div><div class="log-d">${esc(s.d)}</div></li>`;
  function render() {
    const b = $('logBody'); if (!b) return;
    const err = mistakes(), sims = read().sim.slice().reverse(), max = all ? Infinity : SHOWN;
    const block = (k, list, li) => list.length ? `<h3 class="eyebrow mt-4">${esc(t(k))} (${list.length})</h3><ul class="log-list">${list.slice(0, max).map(li).join('')}</ul>` : '';
    const more = !all && (err.length > SHOWN || sims.length > SHOWN) ? `<button type="button" class="copy-btn log-btn" id="logAll">${esc(t('logAll'))}</button>` : '';
    b.innerHTML = block('logErrors', err, errLi) + block('logSims', sims, simLi) + more + (has() ? `<div class="mt-3"><button type="button" class="btn quill log-btn" id="logSave">${esc(t('logSave'))}</button><p class="prog-note">${esc(t('logSaveNote'))}</p></div>` : '');
    if ($('logAll')) $('logAll').addEventListener('click', () => { all = true; render(); quiet(() => $('logSave').focus()); });
    if ($('logSave')) $('logSave').addEventListener('click', print);
  }
  /* The browser's own print window saves the sheet as a PDF: no library, nothing leaves the device. */
  function sheet() {
    const s = Progress.stats(), err = mistakes(), sims = read().sim.slice().reverse(), stat = (k, v) => `<li>${esc(t(k))}: <b>${v}</b></li>`;
    const table = (heads, body) => `<table><thead><tr>${heads.map(h => `<th>${esc(t(h))}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table>`, td = (x, en) => `<td${en ? ' lang="en"' : ''}>${esc(String(x))}</td>`;
    return `<h1>Plume &amp; Chrono · ${esc(t('logTitle'))}</h1><p>${esc(today())}</p><ul class="log-sum">${stat('progRuns', s.runs)}${stat('progWords', s.words)}${stat('progStreak', s.streak)}</ul>
      ${err.length ? `<h2>${esc(t('logErrors'))}</h2>` + table(['logDate', 'logWrote', 'logFixed', 'logWhy', 'logCount'], err.map(e => `<tr>${td(e.d)}${td(e.o, 1)}${td(e.f, 1)}${td(e.w)}${td(e.n)}</tr>`).join('')) : ''}
      ${sims.length ? `<h2>${esc(t('logSims'))}</h2>` + table(['logDate', 'logTask', 'logWords', 'logTime', 'logPoints', 'logMissing'], sims.map(x => `<tr>${td(x.d)}${td(label(x))}${td(words(x))}${td(time(x))}${td(x.pt ? x.ok + ' / ' + x.pt : '-')}${td((x.miss || []).join(' ') || '-', 1)}</tr>`).join('')) + `<p>${esc(t('logPointNote'))}</p>` : ''}
      <p>${esc(t('logFoot'))}</p>`;
  }
  function print() {
    let el = $('logPrint'); if (!el) { el = document.createElement('div'); el.id = 'logPrint'; document.body.appendChild(el); }
    const title = document.title; el.innerHTML = sheet(); document.body.classList.add('log-print'); document.title = 'plume-chrono-' + today();
    const done = () => { window.removeEventListener('afterprint', done); document.body.classList.remove('log-print'); document.title = title; el.innerHTML = ''; };
    window.addEventListener('afterprint', done); window.print();
  }
  return { corrections, sim, mistakes, read, has, render, sheet, open() { all = false; render(); }, erase() { store.set(KEY, {}); all = false; render(); } };
})();
