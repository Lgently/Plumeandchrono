/* Plume & Chrono · js/boot.js · 18 de 17 en el orden de carga de index.html.
   Arranque (se carga último): aplicar idioma, botón de audio, pestañas, barra de niveles y arranque.
   Los archivos de js/ comparten un mismo ámbito global (scripts clásicos, sin build): ver CONTAINMENT.md. */
'use strict';

/* header audio button: icon only (speaker; crossed out when off), same width in every language.
   The full label is the accessible name and the tooltip; aria-pressed drives which icon strokes show (style.css). */
function paintAudio() {
  const full = Sound.enabled ? t('audioOn') : t('audioOff');
  $('audioLabel').textContent = full; $('audioBtn').setAttribute('aria-label', full); $('audioBtn').setAttribute('title', full);
  const s = $('audioShort'); if (s) s.textContent = Sound.enabled ? t('audioShortOn') : t('audioShortOff');
}
/* i18n: shell texts here, module texts through each module's onLang() */
function applyLang() {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-i18n]').forEach(el => { const v = t(el.dataset.i18n); if (typeof v === 'string') el.textContent = v; });
  $('langEN').setAttribute('aria-pressed', lang === 'en');
  $('langES').setAttribute('aria-pressed', lang === 'es');
  $('langFR').setAttribute('aria-pressed', lang === 'fr');
  quiet(() => { $('langGroup').setAttribute('aria-label', t('langLabel')); $('tabBar').setAttribute('aria-label', t('tabsLabel')); [1, 2, 3, 4].forEach(n => { $('tab' + n).title = t('tab' + n + 'Tip'); }); $('boardBtn').setAttribute('aria-label', t('board'));
    $('fbBox').setAttribute('aria-label', t('fbAria'));
    document.querySelectorAll('.key.shift').forEach(b => b.setAttribute('aria-label', t('shiftAria'))); });
  paintAudio();
  safe(() => PLANG.paint());
  safe(() => Levels.paint());
  $('rulesList').innerHTML = t('rules').concat(LB.prizes() ? [t('lbPrize1'), t('lbPrize10')] : []).map(r => `<li>${esc(r)}</li>`).join('');
  new Set(Object.values(Modules)).forEach(m => safe(() => m.onLang && m.onLang()));
  Results.onLang();
  safe(() => Feedback.onLang());
  safe(() => Welcome.onLang());
  safe(() => Tips.onLang());
  safe(() => Progress.onLang());
  safe(() => AdConsent.onLang());
  safe(() => Levels.note());
  if (!$('boardSheet').hidden) Board.refresh();
}
function setLang(l) { lang = l; store.set('pc_lang', l); applyLang(); }
$('langEN').addEventListener('click', () => setLang('en'));
$('langES').addEventListener('click', () => setLang('es'));
$('langFR').addEventListener('click', () => setLang('fr'));

$('audioBtn').setAttribute('aria-pressed', Sound.enabled);
$('audioBtn').addEventListener('click', () => {
  Sound.enabled = !Sound.enabled; store.set('pc_audio', Sound.enabled);
  $('audioBtn').setAttribute('aria-pressed', Sound.enabled);
  paintAudio();
  if (Sound.enabled) { Sound.unlock(); Sound.ding(); }
});

$('copyMail').addEventListener('click', () => {
  const txt = $('mail').textContent, btn = $('copyMail');
  const ok = () => { btn.textContent = t('copied'); Timers.after(() => { btn.textContent = t('copy'); }, 1600); };
  const fallback = () => { const r = document.createRange(); r.selectNodeContents($('mail')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); };
  try { navigator.clipboard.writeText(txt).then(ok, fallback); } catch (e) { fallback(); }
});

/* =================== TABS =================== */
const READING_ON = SITE.reading === true || (() => { try { return localStorage.getItem('pc_reading') === '1'; } catch (e) { return false; } })();   // SITE.reading (js/config.js)
function showMod(n) {
  if (n === 3 && !READING_ON) return;
  const leaving = Modules[currentMod];
  if (n === currentMod) { if (Results.visible()) { Results.hide(); safe(() => leaving.mount()); } return; }   // tapping the open tab on a results screen returns to the exercise
  Results.hide();
  safe(() => leaving && leaving.unmount());
  Timers.clearAll(); setBusy(false);                                   // no ghost clocks after a tab change
  currentMod = n;
  document.querySelectorAll('.tab').forEach(tb => tb.setAttribute('aria-selected', String(+tb.dataset.mod === n)));
  [1, 2, 3, 4].forEach(i => { $('mod' + i).hidden = i !== n; });
  safe(() => Modules[n] && Modules[n].mount());
}
document.querySelectorAll('.tab').forEach(tb => tb.addEventListener('click', () => showMod(+tb.dataset.mod)));

/* =================== LEVEL BAR (shell): changes the filter, then asks the open module to re-pick =================== */
function pickLevel(level) {
  if (busy || level === Levels.cur) { Levels.paint(); return; }             // locked while a run is in progress
  Levels.set(level); Levels.paint();
  Results.hide();
  safe(() => Sound.soft && Sound.soft());
  safe(() => { const m = Modules[currentMod]; if (m && m.onLevel) m.onLevel(); });
}
document.querySelectorAll('#levelBar .lvl').forEach(b => b.addEventListener('click', () => pickLevel(b.dataset.level)));
quiet(() => $('lvlSelect').addEventListener('change', (e) => pickLevel(e.target.value)));

/* =================== BOOT =================== */
quiet(() => document.querySelectorAll('[data-plang]').forEach(el => { el.lang = PL; }));   // practice-language texts in index.html
quiet(() => { if (PRACTICE.srcAria) $('source').setAttribute('aria-label', PRACTICE.srcAria); });
quiet(() => { $('tab3').hidden = !READING_ON; });   // Speed Reading off: no tab, no way to reach it
quiet(() => { $('boardBtn').hidden = !SITE.ranking; });   // SITE.ranking (js/config.js) turns the ranking on or off
quiet(() => { $('tab4').hidden = !Sim.visible(); });   // SITE.simulacro (js/config.js) or the private preview switch pc_sim_preview
quiet(() => {   // The simulator's roman numeral follows the tabs shown: III while Speed Reading is off, IV when it is on (tab and module heading)
  if (READING_ON) return;
  document.querySelector('#tab4 .num').textContent = 'III';
  Object.values(I18N).forEach(l => { l.simEyebrow = l.simEyebrow.replace('IV', 'III'); });
});
safe(() => Feedback.init());
Levels.paint();
Levels.note({ 1: 'sprint', 2: 'improv', 3: 'reading' }[currentMod]);
/* Reading: the text column sticks just below the clock bar, whatever its real height (compact bar on short screens, wrapped bubble…) */
quiet(() => {
  const sb = document.querySelector('#mod3 .stickybar'); if (!sb || !window.ResizeObserver) return;
  new ResizeObserver(() => quiet(() => document.documentElement.style.setProperty('--m3-sticky', (sb.offsetHeight + 12) + 'px'))).observe(sb);
});
safe(() => Welcome.init());
safe(() => Kit.recheck());   // re-checks the kit license at most every 30 days; no-op while SITE.licenseEndpoint is empty (js/kit.js)
safe(() => AdConsent.init());   // ad choices link in the footer; loads AdSense only if the person already accepted (js/consent.js)
safe(() => Tips.init());   // help tips after the welcome card (js/tips.js)   // first visit: opens the welcome guide (texts follow the applyLang() below)
safe(() => Stars.init());   // may reopen a result after a trip to the quiz in another tab (js/stars.js)
applyLang();
