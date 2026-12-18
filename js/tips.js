/* Plume & Chrono · js/tips.js · 15 de 16 en el orden de carga de index.html.
   Globos de ayuda (Tips).
   Los archivos de js/ comparten un mismo ámbito global (scripts clásicos, sin build): ver CONTAINMENT.md. */
'use strict';

/* =================== TIPS (isolated: one non-modal card, no animation, no sound) ===================
   Owns: #tipBox (created here) and #tipsBtn (footer "?"). Four short tips, one at a time, each pointing at a part of the page
   (outline only, no CSS animation). Opens by itself once, on the first visit, after the welcome card is closed; "Don't show again"
   (pc_tips_off = true) or finishing them (pc_tips_seen = true) stops that. The "?" button shows them again at any time.
   Never opens while a run is in progress. Texts come from I18N (tips*) in the interface language. No purchase messages. */
const Tips = (function () {
  const SEEN = 'pc_tips_seen', OFF = 'pc_tips_off', DELAY = 2500;
  const STEPS = ['#levelBar', '#tabBar', '#langGroup', '#tipsBtn'];     // one target per tip text (I18N tipsList)
  let i = -1, opener = null, target = null;
  const box = () => $('tipBox');
  const isOpen = () => i >= 0;
  const veil = () => $('tipVeil'), spot = () => $('tipSpot');
  function mark() { if (target) { target.classList.remove('tip-target'); target = null; } }
  /* Dim everything except the target (a fixed "spotlight" box whose huge shadow is the veil) and put the card beside it. */
  function place() {
    const b = box(), sp = spot(), v = veil(); if (!b || !sp || !v || i < 0) return;
    const card = b.firstElementChild, vw = window.innerWidth, vh = window.innerHeight;
    if (!target) { sp.style.width = sp.style.height = '0px'; v.classList.add('on'); sp.classList.add('on'); b.className = 'tip-box'; b.style.top = ''; return; }
    const r = target.getBoundingClientRect(), pad = 6;
    sp.style.left = (r.left - pad) + 'px'; sp.style.top = (r.top - pad) + 'px';
    sp.style.width = (r.width + pad * 2) + 'px'; sp.style.height = (r.height + pad * 2) + 'px';
    v.classList.add('on'); sp.classList.add('on');
    const ch = card ? card.offsetHeight : 160, gap = 12, below = vh - r.bottom - pad, above = r.top - pad;
    let top = below >= ch + gap || below >= above ? r.bottom + pad + gap : r.top - pad - gap - ch;
    top = Math.max(8, Math.min(top, vh - ch - 8));
    b.style.top = top + 'px'; b.style.bottom = 'auto';
  }
  function hideVeil() { const v = veil(), sp = spot(); if (v) v.classList.remove('on'); if (sp) sp.classList.remove('on'); }
  function render() {
    const b = box(); if (!b || i < 0) return;
    mark();
    target = document.querySelector(STEPS[i]);
    if (target) { target.classList.add('tip-target'); quiet(() => target.scrollIntoView({ block: 'nearest' })); }
    const txt = t('tipsList')[i], last = i === STEPS.length - 1;
    b.innerHTML = `<div class="tip-card" role="dialog" aria-labelledby="tipCount" aria-describedby="tipText">
      <p class="tip-count" id="tipCount">${esc(t('tipsOf')(i + 1, STEPS.length))}</p>
      <p class="tip-text" id="tipText">${esc(txt)}</p>
      <div class="tip-actions"><button type="button" class="btn quill" id="tipNext">${esc(last ? t('tipsDone') : t('tipsNext'))}</button><button type="button" class="tip-off" id="tipOff">${esc(t('tipsOff'))}</button></div>
    </div>`;
    b.hidden = false; place();
    quiet(() => $('tipNext').focus({ preventScroll: true }));
  }
  function show() {
    const b = box(); if (!b || busy || isOpen()) return;
    safe(() => Welcome.isOpen() && Welcome.apply());          // the welcome card never sits under a tip
    opener = document.activeElement; i = 0; render();
  }
  function close(off) {
    const b = box(); if (!b) return;
    mark(); i = -1; b.hidden = true; b.innerHTML = ''; hideVeil();
    store.set(SEEN, true); if (off) store.set(OFF, true);
    const o = opener; opener = null;
    quiet(() => { if (o && document.contains(o) && o !== document.body) o.focus({ preventScroll: true }); window.scrollTo(0, 0); });
  }
  function next() { if (i >= STEPS.length - 1) close(false); else { i++; render(); } }
  function auto() { if (store.get(SEEN, false) || store.get(OFF, false) || isOpen() || busy) return; if (safe(() => Welcome.isOpen())) return; show(); }
  function init() {
    const v = document.createElement('div'); v.id = 'tipVeil'; v.className = 'tip-veil'; v.setAttribute('aria-hidden', 'true'); document.body.appendChild(v);
    const sp = document.createElement('div'); sp.id = 'tipSpot'; sp.className = 'tip-spot'; sp.setAttribute('aria-hidden', 'true'); document.body.appendChild(sp);
    v.addEventListener('click', () => close(false));            // tapping the veil closes the help; "?" opens it again
    window.addEventListener('resize', place); window.addEventListener('scroll', place, { passive: true });
    const b = document.createElement('div'); b.id = 'tipBox'; b.className = 'tip-box'; b.hidden = true; b.setAttribute('aria-live', 'polite'); document.body.appendChild(b);
    b.addEventListener('click', (e) => { const el = e.target && e.target.closest && e.target.closest('button'); if (!el) return;
      if (el.id === 'tipNext') next(); else if (el.id === 'tipOff') close(true); });
    document.addEventListener('keydown', (e) => { if (isOpen() && e.key === 'Escape') { e.preventDefault(); close(false); } });
    const g = $('tipsBtn'); if (g) g.addEventListener('click', show);
    const w = $('welcomeSheet');                                // first visit: the tips follow the welcome card
    if (w && window.MutationObserver) new MutationObserver(() => { if (w.hidden) Timers.after(auto, 400); }).observe(w, { attributes: true, attributeFilter: ['hidden'] });
    Timers.after(auto, DELAY);
    onLang();
  }
  function onLang() {
    const g = $('tipsBtn'); if (g) g.setAttribute('aria-label', t('tipsBtnAria'));
    if (isOpen()) render();
  }
  return { init, show, close, onLang, isOpen };
})();
