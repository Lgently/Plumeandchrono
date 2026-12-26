/* Plume & Chrono · js/consent.js · consentimiento para anuncios (AdSense).
   Dueño de: la clave local pc_ads_consent ('yes' | 'no' | vacía = sin decidir), la carga del script de AdSense y el panel «Elecciones de anuncios» del pie.
   Regla: el script de Google NO se carga hasta que la persona acepta. Rechazar es tan fácil como aceptar y la app funciona igual.
   Los anuncios solo se piden en Resultados (js/results.js), nunca durante la práctica. Sin animación. Los archivos de js/ comparten un mismo ámbito global. */
'use strict';

const AdConsent = {
  KEY: 'pc_ads_consent',
  loaded: false,
  on() { return !!(SITE.ads && SITE.ads.client && SITE.ads.slot); },     // anuncios configurados
  state() { const v = store.get(AdConsent.KEY, ''); return v === 'yes' || v === 'no' ? v : ''; },
  set(v) {
    store.set(AdConsent.KEY, v);
    if (v === 'yes') AdConsent.load();
    AdConsent.paintPrefs();
  },
  load() {                                  // inyecta el script de AdSense una sola vez, y solo con consentimiento
    if (AdConsent.loaded || !AdConsent.on() || AdConsent.state() !== 'yes') return;
    AdConsent.loaded = true;
    quiet(() => {
      const s = document.createElement('script');
      s.async = true; s.crossOrigin = 'anonymous';
      s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + encodeURIComponent(SITE.ads.client);
      document.head.appendChild(s);
    });
  },
  buttons(id) {                             // Aceptar y Rechazar con el mismo peso visual
    return `<div class="adc-actions"><button type="button" class="btn alt" data-adc="no" id="${id}No">${esc(t('adcNo'))}</button><button type="button" class="btn alt" data-adc="yes" id="${id}Yes">${esc(t('adcYes'))}</button></div>`;
  },
  box() {                                   // aviso dentro de Resultados mientras no haya decisión
    return `<div class="adc-box" id="adcBox" role="group" aria-labelledby="adcTxt"><p id="adcTxt" class="adc-txt">${esc(t('adcText'))} <a href="privacy.html">${esc(t('privacyLink'))}</a></p>${AdConsent.buttons('adcR')}</div>`;
  },
  bind(root, done) {
    root.querySelectorAll('[data-adc]').forEach(b => b.addEventListener('click', () => { AdConsent.set(b.dataset.adc); if (done) done(); }));
  },
  /* pie de página: enlace «Elecciones de anuncios» y panel para cambiar la decisión */
  init() {
    if (!AdConsent.on()) return;
    const foot = document.querySelector('.legal-links'); if (!foot || $('adcFoot')) return;
    foot.insertAdjacentHTML('beforeend', '<span aria-hidden="true"> · </span><button type="button" class="guide-link" id="adcFoot" aria-expanded="false" aria-controls="adcPrefs"></button>');
    foot.insertAdjacentHTML('afterend', '<div class="adc-prefs" id="adcPrefs" role="group" hidden></div>');
    $('adcFoot').addEventListener('click', () => { const p = $('adcPrefs'); p.hidden = !p.hidden; $('adcFoot').setAttribute('aria-expanded', String(!p.hidden)); AdConsent.paintPrefs(); });
    AdConsent.load();
    AdConsent.onLang();
  },
  paintPrefs() {
    const p = $('adcPrefs'); if (!p || p.hidden) return;
    const st = AdConsent.state();
    p.innerHTML = `<p class="adc-txt">${esc(t('adcText'))}</p><p class="adc-txt"><strong>${esc(t(st === 'yes' ? 'adcNowYes' : st === 'no' ? 'adcNowNo' : 'adcNowNone'))}</strong> ${esc(t('adcNext'))}</p>${AdConsent.buttons('adcP')}`;
    AdConsent.bind(p);
  },
  onLang() { const b = $('adcFoot'); if (b) b.textContent = t('adcFoot'); AdConsent.paintPrefs(); }
};
