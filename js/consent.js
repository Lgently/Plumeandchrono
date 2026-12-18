/* Plume & Chrono · js/consent.js · 17 de 17 en el orden de carga de index.html.
   Aviso de consentimiento de anuncios (Google AdSense + Funding Choices, el CMP de Google).
   Los archivos de js/ comparten un mismo ámbito global (scripts clásicos, sin build): ver CONTAINMENT.md. */
'use strict';

/* =================== CONSENT (isolated: loads nothing until SITE.ads.client is filled) ===================
   Owns: #adsChoicesBtn (footer button, hidden until ads are on). With SITE.ads.client empty it does nothing at all:
   no request to Google, no cookie, no storage, button stays hidden. With an id it adds two Google scripts once:
   Funding Choices (the consent message, set up in the AdSense account: Privacy & messaging) and adsbygoogle.js.
   The message, its buttons and languages live in the account, not here. The button reopens the user's choice (Funding Choices
   revocation message). Reads no module state, writes nothing to storage, sends Google nothing the user typed. */
const Consent = (function () {
  let on = false;
  const client = () => (typeof SITE !== 'undefined' && SITE.ads && /^ca-pub-\d{10,20}$/.test(SITE.ads.client || '')) ? SITE.ads.client : '';
  function addScript(src, attrs) {
    const s = document.createElement('script'); s.async = true; s.src = src;
    Object.keys(attrs || {}).forEach(k => s.setAttribute(k, attrs[k]));
    document.head.appendChild(s);
  }
  function mount() {
    const c = client(); if (!c || on) return; on = true;
    quiet(() => {
      addScript('https://fundingchoicesmessages.google.com/i/' + c.replace('ca-', '') + '?ers=1');
      addScript('https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + encodeURIComponent(c), { crossorigin: 'anonymous' });
      const b = document.getElementById('adsChoicesBtn'); if (b) { b.hidden = false; b.onclick = open; }
      const d = document.getElementById('adsChoicesDot'); if (d) d.hidden = false;
    });
  }
  function open() {                    // reopens the choice (Google's revocation message); safe if the message is not ready yet
    quiet(() => {
      window.googlefc = window.googlefc || {}; googlefc.callbackQueue = googlefc.callbackQueue || [];
      if (typeof googlefc.showRevocationMessage === 'function') googlefc.showRevocationMessage();
      else googlefc.callbackQueue.push({ 'CONSENT_API_READY': () => googlefc.showRevocationMessage && googlefc.showRevocationMessage() });
    });
  }
  return { mount, open, on: () => on };
})();
quiet(() => Consent.mount());
