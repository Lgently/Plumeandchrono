/* Plume & Chrono · js/welcome.js · 15 de 17 en el orden de carga de index.html.
   Guía de bienvenida (Welcome).
   Los archivos de js/ comparten un mismo ámbito global (scripts clásicos, sin build): ver CONTAINMENT.md. */
'use strict';

/* =================== WELCOME GUIDE (isolated: one card, no timers, no sound) ===================
   Owns: #welcomeSheet, #guideBtn and #kitBtn (footer). Opens by itself while localStorage has no pc_onboarding_done = "1", and again 7 days after it was last closed (pc_onboarding_at);
   the Guide button opens it again. Every text comes from I18N in the interface language only. Its EN | ES | FR buttons call
   setLang() (same as the header). The practice and level buttons are only a draft until "Start practicing" or Escape:
   then the level goes through Levels / pickLevel() and a new practice language through PLANG.set() (same reload as the
   header selector). Kit question (Seba 2026-12-24): while no kit is unlocked on this device the card asks "Do you have a Plume kit?"; its button opens the
   key form of js/kit.js in the card. #kitBtn (footer) opens the card with that form. Once a key works, neither asks again. Never opens while a run is in progress. */
const Welcome = (function () {
  const KEY = 'pc_onboarding_done', DELAY = 1500;   // ms before the card opens by itself on the first visit (the Guide button opens it at once)
  // Weekly reminder (v=20261202a, Seba): the card opens by itself again 7 days after it was last closed. pc_onboarding_at keeps that time (ms).
  // A "1" saved before this version has no time yet: the clock starts on this visit, so those visitors see it again a week later.
  const AT = 'pc_onboarding_at', WEEK = 7 * 24 * 60 * 60 * 1000;
  const done = () => { try {
    if (localStorage.getItem(KEY) !== '1') return false;
    const at = Number(localStorage.getItem(AT)), now = Date.now();
    if (!at || !isFinite(at) || at > now) { localStorage.setItem(AT, String(now)); return true; }   // no time, or a clock moved back: start counting now
    return now - at < WEEK;
  } catch (e) { return true; } };   // storage blocked: never nag
  const markDone = () => { try { localStorage.setItem(KEY, '1'); localStorage.setItem(AT, String(Date.now())); } catch (e) {} };
  // Waitlist redirect (Seba 2026-12-15): Tally sends people to /?from=training-kit or /?from=exam-prep. The card opens with a thank-you block (even if it was closed before),
  // and the parameter is removed from the address bar at once, so a reload or a later visit does not repeat it.
  const FROM = { 'training-kit': 'Plume Training Kit', 'exam-prep': 'Plume Exam Prep' };
  let thanks = null;
  function readFrom() {
    try {
      const u = new URL(location.href), f = u.searchParams.get('from'); if (f === null) return;
      if (Object.prototype.hasOwnProperty.call(FROM, f)) thanks = FROM[f];
      u.searchParams.delete('from'); history.replaceState(null, '', u.pathname + (u.search || '') + u.hash);
    } catch (e) {}
  }
  let pick = null, opener = null, kitOpen = false, kitNew = false;   // kitOpen: key form unfolded. kitNew: a key has just worked in this card
  const box = () => $('welcomeSheet');
  const isOpen = () => { const b = box(); return !!b && !b.hidden; };
  // Same logo as the header (keycap row), copied from there so the card can never show a different one.
  const logo = () => { const r = document.querySelector('.masthead .lk-row'); return `<span class="sr-only">Plume &amp; Chrono</span>${r ? r.outerHTML : ''}`; };
  function kitBlock() {
    if (kitNew) return `<p class="w-kit kit-have" id="wKitOk" role="status" tabindex="-1">✓ ${esc(t('kitHave'))}</p>`;
    if (!Kit.asks()) return '';
    return kitOpen ? `<div class="w-kit w-kit-open">${Kit.form('wKit')}</div>`
      : `<div class="w-kit"><span class="w-kit-q">${esc(t('kitAskQ'))}</span><button type="button" class="w-kit-btn" id="wKitAsk">${esc(t('kitAskBtn'))}</button></div>`;
  }
  function paintFoot() { const k = $('kitBtn'); if (!k) return; const on = Kit.asks(); k.hidden = !on; $('kitSep').hidden = !on; k.setAttribute('aria-label', t('kitFootAria')); }
  function render() {
    const b = box(); if (!b || !pick) return;
    const typed = $('wKitInput') ? $('wKitInput').value : '';   // a redraw (level, language) keeps a key half typed
    const fb = t('fbOpen'), test = esc(t('wTest')(fb)).replace(esc(fb), `<b>${esc(fb)}</b>`);
    const ui = ['en', 'es', 'fr'].map(l => `<button type="button" data-wlang="${l}" aria-pressed="${l === lang}">${l.toUpperCase()}</button>`).join('');
    const pl = ['en', 'fr', 'es'].filter(c => PLANG.codes.indexOf(c) !== -1).map(c => { const nm = (PRACTICE_SHEETS[c].name || {})[lang] || c;
      return `<button type="button" class="w-opt w-pl" data-wpl="${c}" aria-pressed="${c === pick.pl}"><b>${c.toUpperCase()}</b><span>${esc(nm)}</span></button>`; }).join('');
    const lv = LEVELS.map(v => `<button type="button" class="w-opt w-lv" data-wlv="${v}" aria-pressed="${v === pick.lv}">${esc(Levels.label(v))}</button>`).join('');
    if (!b.hidden) b.classList.add('w-still');   // only the first paint fades in; a redraw (level, language, kit) does not blink
    b.innerHTML = `<div class="sheet welcome" role="dialog" aria-modal="true" aria-labelledby="wTitle" aria-describedby="wIntro">
      <div class="w-top"><span class="w-beta">${esc(t('wBeta'))}</span><div class="pill-group w-ui" role="group" aria-label="${esc(t('langLabel'))}">${ui}</div></div>
      ${thanks ? `<div class="w-thanks" role="status"><h3 class="w-h">${esc(t('wThanksTitle'))}</h3><p>${esc(t('wThanks')(thanks))}</p></div>` : ''}
      <div class="w-brand"><h2 class="w-title" id="wTitle"><span class="w-hello">${esc(t('wHello'))}</span> <span class="brand-name">${logo()}</span></h2></div>
      <p class="w-intro" id="wIntro">${esc(t('wIntro'))}</p>
      ${PLANG.codes.length > 1 ? `<div class="w-step"><h3 class="w-h">${esc(t('wStep1'))}</h3><div class="w-pls" role="group" aria-label="${esc(t('plangAria'))}">${pl}</div></div>` : ''}
      <div class="w-step"><h3 class="w-h">${esc(PLANG.codes.length > 1 ? t('wStep2') : t('wStep2').replace(/^2\./, '1.'))}</h3><div class="w-lvs" role="group" aria-label="${esc(t('lvlLabel'))}">${lv}</div></div>
      ${kitBlock()}
      ${kitOpen && !kitNew ? '' : `<p class="w-test">${test}</p>`}
      <button type="button" class="btn quill w-go" id="wStart">${esc(t('wStart'))}</button>
    </div>`;
    if ($('wKitInput')) {
      $('wKitInput').value = typed;
      Kit.bindForm('wKit', () => { kitNew = true; paintFoot(); render(); quiet(() => $('wKitOk').focus({ preventScroll: true })); });
    }
  }
  function open(kit) {
    const b = box(); if (!b || busy || isOpen()) return;
    kitOpen = kit === true; kitNew = false;
    safe(() => Board.close());
    pick = { pl: PRACTICE.code, lv: Levels.cur };
    opener = document.activeElement;
    b.classList.remove('w-still'); render(); b.hidden = false;
    document.documentElement.classList.add('w-lock');
    quiet(() => ((kitOpen && $('wKitInput')) || $('wStart')).focus({ preventScroll: true }));
  }
  function apply() {                               // "Start practicing" and Escape: keep the current choices
    if (!isOpen()) return;
    markDone(); thanks = null;
    const b = box(), p = pick, unlocked = kitNew; kitOpen = kitNew = false; b.hidden = true; b.innerHTML = ''; pick = null;
    document.documentElement.classList.remove('w-lock');
    if (p.pl !== PRACTICE.code && PLANG.codes.indexOf(p.pl) !== -1) { Levels.set(p.lv); PLANG.set(p.pl); return; }   // reloads with the new bank and level
    if (p.lv !== Levels.cur) pickLevel(p.lv);      // the open module loads an exercise of that level
    if (unlocked) safe(() => Modules[currentMod].onLang());   // the open module repaints with the kit layer on
    const o = opener; opener = null;
    quiet(() => { const target = (o && document.contains(o) && (o.id === 'guideBtn' || o.id === 'kitBtn') && !o.hidden) ? o : (currentMod === 1 ? $('startBtn') : document.querySelector('.tab[aria-selected="true"]'));
      if (target) target.focus({ preventScroll: true }); window.scrollTo(0, 0); });
  }
  function init() {
    const b = box(); if (!b) return;
    b.addEventListener('click', (e) => {
      const el = e.target && e.target.closest && e.target.closest('button'); if (!el) return;
      if (el.dataset.wlang) { setLang(el.dataset.wlang); quiet(() => b.querySelector(`[data-wlang="${el.dataset.wlang}"]`).focus()); return; }
      if (el.dataset.wpl) { pick.pl = el.dataset.wpl; render(); quiet(() => b.querySelector(`[data-wpl="${pick.pl}"]`).focus()); return; }
      if (el.dataset.wlv) { pick.lv = el.dataset.wlv; render(); quiet(() => b.querySelector(`[data-wlv="${pick.lv}"]`).focus()); return; }
      if (el.id === 'wKitAsk') { kitOpen = true; render(); quiet(() => $('wKitInput').focus({ preventScroll: true })); return; }
      if (el.id === 'wStart') apply();
    });
    document.addEventListener('keydown', (e) => {
      if (!isOpen()) return;
      if (e.key === 'Escape') { e.preventDefault(); apply(); return; }
      if (e.key === 'Tab') {                       // keep the focus inside the card
        const f = [...b.querySelectorAll('button, input')].filter(x => !x.disabled); if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    const g = $('guideBtn'); if (g) g.addEventListener('click', () => open());
    const k = $('kitBtn'); if (k) k.addEventListener('click', () => open(true));
    onLang();
    readFrom();
    if (thanks) Timers.after(() => open(), DELAY);                         // came from the waitlist form: thank them, even on a repeat visit
    else if (!done()) Timers.after(() => { if (!done()) open(); }, DELAY);   // first visit: the page shows for a moment, then the card comes in
  }
  function onLang() {
    const g = $('guideBtn'); if (g) g.setAttribute('aria-label', t('wGuideAria'));
    paintFoot();
    if (!isOpen()) return;
    const a = document.activeElement, b = box(), keep = a && b.contains(a) ? (a.id ? '#' + a.id : ['wlang', 'wpl', 'wlv'].map(k => a.dataset[k] ? `[data-${k}="${a.dataset[k]}"]` : '').join('')) : '#wStart';
    render(); quiet(() => (b.querySelector(keep || '#wStart') || $('wStart')).focus({ preventScroll: true }));   // the redraw keeps the focus where it was
  }
  return { init, open, apply, onLang, isOpen };
})();
