/* Plume & Chrono · js/stars.js · después de js/feedback.js y antes de js/boot.js en el orden de carga de index.html.
   Estrellas al terminar un ejercicio y, después del voto, invitación a la encuesta corta de Tally (Stars).
   Los archivos de js/ comparten un mismo ámbito global (scripts clásicos, sin build): ver CONTAINMENT.md. */
'use strict';

/* Owns: #rvStars (inside Results and the exam-simulation result), #quizSheet, and the session keys pc_stars_seen, pc_stars_try, pc_stars_back.
   Asks once per browser session, only after an exercise with something written. Never blocks: no timers, no modal until "Yes".
   Sends only the name of what happened (see EVENTS) to SITE.stars.endpoint (worker/stars.mjs), which adds one to a daily counter.
   No id, no level, no text, no answer travels with it. Empty endpoint = off. Private trial: open the app with ?stars=1 (shows it, sends nothing). */
const Stars = (function () {
  const EVENTS = ['start', 'done', 'seen', 'star1', 'star2', 'star3', 'star4', 'star5', 'yes', 'no'];   // the same list as worker/stars.mjs
  const SEEN = 'pc_stars_seen', TRY = 'pc_stars_try', BACK = 'pc_stars_back', KEEP = 36e5;
  const ses = { get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }, del(k) { try { sessionStorage.removeItem(k); } catch (e) {} } };
  const https = (u) => /^https:\/\//.test(u || ''), cfg = () => SITE.stars || {};
  const live = () => https(cfg().endpoint), on = () => live() || ses.get(TRY) === '1';
  let cur = null, asked = false, inerted = [];   // cur: { key, stage } of the result that carries the question. stage: ask → invite → thanks → off

  function send(e) {
    if (!live() || ses.get(TRY) === '1' || EVENTS.indexOf(e) === -1) return;
    quiet(() => { fetch(cfg().endpoint, { method: 'POST', body: e, keepalive: true, credentials: 'omit', mode: 'no-cors' }).catch(() => {}); });
  }
  /* The quiz in the interface language. In the private trial, before the quiz exists, the current feedback form stands in for it. */
  function quiz() {
    const u = (cfg().quiz || {})[lang] || (ses.get(TRY) === '1' ? SITE.feedbackForm : ''); if (!https(u)) return '';
    return u + (u.indexOf('?') === -1 ? '?' : '&') + 'where=stars&ui=' + lang;
  }
  const embed = (u) => u.replace('tally.so/r/', 'tally.so/embed/') + '&transparentBackground=1';

  /* ---------- the box inside a result ---------- */
  /* key: the payload object of that result. The first result with work in the session takes the question and keeps it when the screen is redrawn. */
  function html(key, worked) {
    if (!on()) return '';
    if (!cur || cur.key !== key) {
      if (!worked || asked || ses.get(SEEN) === '1') return '';
      asked = true; ses.set(SEEN, '1'); cur = { key, stage: 'ask' }; send('seen');
    }
    return `<div id="rvStars" class="st-slot">${inner()}</div>`;
  }
  const shown = (key) => !!cur && cur.key === key;
  function inner() {
    if (cur.stage === 'ask') return `<div class="st-box st-ask" role="group" aria-labelledby="stQ"><p class="st-q" id="stQ">${esc(t('stQ'))}</p><div class="st-row">${[1, 2, 3, 4, 5].map(n => `<button type="button" class="st-star" data-star="${n}" aria-label="${esc(t('stAria')(n))}"><span aria-hidden="true">★</span></button>`).join('')}</div></div>`;
    if (cur.stage === 'invite') return `<div class="st-box" role="group" aria-labelledby="stInv"><p class="st-inv" id="stInv" tabindex="-1">${esc(t('stInvite'))}</p><div class="st-acts"><button type="button" class="btn quill" id="stYes">${esc(t('stYes'))}</button><button type="button" class="btn alt" id="stNo">${esc(t('stNo'))}</button></div></div>`;
    if (cur.stage === 'thanks') return `<p class="st-thanks" role="status" tabindex="-1">${esc(t('stThanks'))}</p>`;
    return '';
  }
  function go(stage, focus) {
    cur.stage = stage; const b = $('rvStars'); if (!b) return;
    b.innerHTML = inner(); bind();
    if (focus) quiet(() => { const f = b.querySelector(focus) || b.closest('.rv-card'); if (f) f.focus({ preventScroll: true }); });
  }
  function bind() {
    const b = $('rvStars'); if (!b) return;
    const row = b.querySelector('.st-row'), paint = (n) => b.querySelectorAll('.st-star').forEach(s => s.classList.toggle('on', +s.dataset.star <= n));
    b.querySelectorAll('.st-star').forEach(s => {
      s.addEventListener('pointerenter', () => paint(+s.dataset.star)); s.addEventListener('focus', () => paint(+s.dataset.star));
      s.addEventListener('click', () => { if (cur.stage !== 'ask') return; send('star' + s.dataset.star); go(quiz() ? 'invite' : 'thanks', quiz() ? '#stInv' : '.st-thanks'); });
    });
    if (row) row.addEventListener('pointerleave', () => paint(0));
    if ($('stYes')) $('stYes').addEventListener('click', () => { send('yes'); open(); });
    if ($('stNo')) $('stNo').addEventListener('click', () => { send('no'); go('off', '.none'); });
  }

  /* ---------- the quiz, in a window over the app ---------- */
  /* An embedded window keeps the result behind it. The Back button of the phone closes the window instead of leaving the app. */
  const isOpen = () => !!$('quizSheet');
  function open() {
    const u = quiz(); if (!u || isOpen()) return;
    const el = document.createElement('div'); el.className = 'scrim st-scrim'; el.id = 'quizSheet';
    el.innerHTML = `<div class="sheet st-sheet" role="dialog" aria-modal="true" aria-label="${esc(t('stTitle'))}">
      <div class="st-top"><a id="stTab" href="${esc(u)}" target="_blank" rel="noopener">${esc(t('stTab'))}</a><button type="button" class="copy-btn" id="stClose">${esc(t('close'))}</button></div>
      <iframe class="st-frame" src="${esc(embed(u))}" title="${esc(t('stTitle'))}"></iframe></div>`;
    inerted = [...document.body.children].filter(x => !x.inert && x.tagName !== 'SCRIPT'); inerted.forEach(x => { x.inert = true; });
    document.body.appendChild(el); document.documentElement.classList.add('st-lock');
    quiet(() => history.pushState({ pcQuiz: 1 }, ''));
    $('stClose').addEventListener('click', close); $('stTab').addEventListener('click', keep);
    quiet(() => $('stClose').focus({ preventScroll: true }));
  }
  function shut() {
    const el = $('quizSheet'); if (!el) return;
    el.remove(); inerted.forEach(x => { x.inert = false; }); inerted = []; document.documentElement.classList.remove('st-lock');
    if (cur) go('thanks', '.st-thanks');
  }
  function close() { shut(); quiet(() => { if (history.state && history.state.pcQuiz) history.back(); }); }

  /* ---------- coming back from a new tab ---------- */
  /* Inside the Facebook browser a "new tab" can replace the page. The result on screen (with the text) is kept in this session,
     on this device, and boot opens it again. If the page never went away, the copy is dropped as soon as it is visible again. */
  function keep() { const c = Results.cur; if (c) quiet(() => ses.set(BACK, JSON.stringify({ at: Date.now(), n: c.n, p: c.p }))); }
  function restore() {
    const raw = ses.get(BACK); if (!raw) return; ses.del(BACK);
    const v = JSON.parse(raw); if (!v || !v.p || [1, 2, 3].indexOf(v.n) === -1 || !(Date.now() - v.at < KEEP)) return;
    showMod(v.n); if (currentMod === v.n) Results.show(v.n, v.p, true);
  }
  function init() {
    quiet(() => { const u = new URL(location.href); if (u.searchParams.get('stars') !== '1') return; ses.set(TRY, '1'); ses.del(SEEN); u.searchParams.delete('stars'); history.replaceState(null, '', u.pathname + u.search + u.hash); });
    window.addEventListener('popstate', shut);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') ses.del(BACK); });
    window.addEventListener('pageshow', (e) => { if (e.persisted) ses.del(BACK); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && isOpen()) { e.preventDefault(); close(); } });
    safe(restore);
  }
  return { init, html, bind, shown, isOpen, start() { send('start'); }, done(worked) { if (worked) send('done'); } };
})();
