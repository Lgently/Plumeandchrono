/* Plume & Chrono · js/feedback.js · 14 de 17 en el orden de carga de index.html.
   Opiniones: enlaces al formulario externo (Feedback).
   Los archivos de js/ comparten un mismo ámbito global (scripts clásicos, sin build): ver CONTAINMENT.md. */
'use strict';

/* =================== FEEDBACK (isolated: links to an external form, no timers, no modals) =================== */
/* Owns: #fbLink in the footer and every a[data-fb] (results nudge, kit card). The form itself (Tally) holds the optional email and
   the two unchecked consent boxes, and records their date and text. Context goes as URL params: where, mode, ui, practice, level, v
   (Tally only keeps them if the form has hidden fields with those names). pc_results counts results shown; pc_fb_last is the last
   time the learner opened the form or said "Not now". Never touches clocks, Accents, Coach or Results state. */
const Feedback = (function () {
  const CTX_BY_MOD = { 1: 'sprint', 2: 'improv', 3: 'reading' }, GAP = 5 * 864e5, FROM = 1;   // public beta: ask from the 1st result (was 2), still at most every 5 days
  const ver = () => { const sc = document.querySelector('script[src*="js/boot.js"]'), m = sc && /[?&]v=([\w.-]+)/.exec(sc.getAttribute('src') || ''); return m ? m[1] : ''; };
  const ready = () => /^https:\/\//.test(SITE.feedbackForm || '');
  function url(where) {
    if (!ready()) return 'mailto:' + (SITE.feedbackEmail || 'support@lifeandgently.com') + '?subject=' + encodeURIComponent('[Plume & Chrono] Feedback');
    const q = { where: where || 'footer', mode: CTX_BY_MOD[currentMod] || '', ui: lang, practice: practiceCode(PRACTICE.code), level: (typeof Levels !== 'undefined' && Levels.cur) || '', v: ver() };
    return SITE.feedbackForm + (SITE.feedbackForm.indexOf('?') === -1 ? '?' : '&') + Object.keys(q).map(k => k + '=' + encodeURIComponent(q[k])).join('&');
  }
  const snooze = () => store.set('pc_fb_last', Date.now());
  function countResult() {                 // called once per results screen: true = show the "How did it go?" nudge
    const n = (+store.get('pc_results', 0) || 0) + 1; store.set('pc_results', n);
    const last = +store.get('pc_fb_last', 0) || 0;
    return ready() && n >= FROM && Date.now() - last > GAP;
  }
  function init() {
    // fresh context right before the browser follows the link (tap, click, long press "open in new tab")
    const fresh = (e) => { const a = e.target && e.target.closest && e.target.closest('a[data-fb]'); if (a) a.href = url(a.dataset.fb); return a; };
    document.addEventListener('pointerdown', fresh, true);
    document.addEventListener('click', (e) => { if (fresh(e)) snooze(); }, true);
    onLang();
  }
  function onLang() { const a = $('fbLink'); if (a) a.href = url('footer'); }
  return { init, onLang, url, ready, countResult, snooze };
})();
