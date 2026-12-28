/* Plume & Chrono · js/kit.js · 6 de 17 en el orden de carga de index.html.
   Capa del kit: desbloqueo con el código del Plume Training Kit y la guía de tono de Expresión escrita.
   Los archivos de js/ comparten un mismo ámbito global (scripts clásicos, sin build): ver CONTAINMENT.md. */
'use strict';

/* =================== KIT LAYER (unlock + tone guide) =================== */
/* Each kit edition (practice language + level band, e.g. 'en-A1A2') prints one code inside the PDF.
   SITE.kitCodes[edition] lists the SHA-256 of the accepted codes (normalised: letters and digits only, upper case),
   so the page never holds the code itself. An unlock is stored on the device (pc_kit = { edition: time }).
   Nothing free is ever locked: the kit only adds. No codes configured = no code form (the kit is not on sale yet).
   With SITE.licenseEndpoint set (worker/license.mjs), the key printed in the purchase email (Gumroad) is checked on the server instead:
   the device keeps the key (pc_kit_lic) to re-check it at most every 30 days; a refund closes the unlock, a network failure never does. */
const KIT_GUIDE = {
  'en-A1A2': {
    semiformal: {
      open: ['Hello,', 'Hi Sam,', 'Good afternoon,'], close: ['Thanks,', 'Kind regards,'],
      opinion: { open: ['I think ...', 'In my opinion, ...'], close: ['So, ...', 'That is why ...'] },   // opinions: no greeting, a first and a last line
      who: { en: 'For co-workers, neighbours, teachers and classmates, and for every opinion.', es: 'Para compañeros de trabajo, vecinos, profesores y compañeros de clase, y para todas las opiniones.', fr: 'Pour les collègues, les voisins, les professeurs et les camarades de classe, et pour toutes les opinions.' },
      tip: { en: 'Write short, complete sentences. Check the -s after he, she and it (she works).', es: 'Escribe oraciones cortas y completas. Revisa la -s después de he, she e it (she works).', fr: 'Écrivez des phrases courtes et complètes. Vérifiez le -s après he, she et it (she works).' }
    },
    formal: {
      open: ['Dear Sir or Madam,', 'Dear Ms Lopez,'], close: ['Best regards,', 'Sincerely,'],
      who: { en: 'For an agency, customer service, a school, an organization, a clinic, or a manager or landlord you do not know well. In the app it starts at A2.', es: 'Para una inmobiliaria, atención al cliente, una escuela, una organización, una clínica, o un jefe o dueño del apartamento con quien no tienes confianza. En la app empieza en A2.', fr: 'Pour une agence immobilière, un service client, une école, un organisme, une clinique, ou un responsable ou un propriétaire que vous connaissez peu. Dans l’app, il commence au niveau A2.' },
      tip: { en: 'No contractions: write I am and I would like, not I\'m or I\'d like.', es: 'Sin contracciones: escribe I am y I would like, no I\'m ni I\'d like.', fr: 'Sans contractions : écrivez I am et I would like, pas I\'m ni I\'d like.' }
    },
    informal: {
      open: ['Hi!', 'Hey Sam!'], close: ['See you,', 'Take care,'],
      who: { en: 'For friends, family and roommates.', es: 'Para amigos, familia y compañeros de casa.', fr: 'Pour les amis, la famille et les colocataires.' },
      tip: { en: 'Contractions are fine (I\'m, don\'t). Short forms like mins only with friends.', es: 'Las contracciones están bien (I\'m, don\'t). Abreviaturas como mins, solo con amigos.', fr: 'Les contractions sont bienvenues (I\'m, don\'t). Les abréviations comme mins, seulement entre amis.' }
    }
  }
};

/* Las ediciones ES y FR (explicaciones en español y en francés) desbloquean lo mismo que EN: misma guía de tono. Seba 2026-12-28. */
KIT_GUIDE['es-A1A2'] = KIT_GUIDE['en-A1A2'];
KIT_GUIDE['fr-A1A2'] = KIT_GUIDE['en-A1A2'];

const Kit = (() => {
  const KEY = 'pc_kit';
  const read = () => { const s = store.get(KEY, {}); return s && typeof s === 'object' ? s : {}; };
  const norm = (c) => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const remote = () => !!(SITE.licenseEndpoint && String(SITE.licenseEndpoint).indexOf('https://') === 0), LIC = 'pc_kit_lic', DEV = 'pc_dev', RECHECK = 30 * 864e5;
  let why = '';   // last refusal: 'bad' | 'refunded' | 'limit' | 'net'
  const device = () => { let d = store.get(DEV, ''); if (!/^[A-Za-z0-9_-]{8,64}$/.test(d || '')) { const a = new Uint8Array(12); crypto.getRandomValues(a); d = [...a].map(b => b.toString(16).padStart(2, '0')).join(''); store.set(DEV, d); } return d; };
  /* Asks the license function. Resolves { ok, edition } or { ok:false, why }. */
  async function ask(key) {
    let res; try { res = await fetch(SITE.licenseEndpoint, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ key, device: device() }) }); } catch (e) { return { ok: false, why: 'net' }; }
    let d = null; try { d = await res.json(); } catch (e) { /* no body */ }
    if (res.ok && d && d.ok && d.edition) return { ok: true, edition: String(d.edition) };
    return { ok: false, why: res.status === 402 ? 'refunded' : res.status === 409 ? 'limit' : res.status === 404 ? 'bad' : 'net' };
  }
  const codes = (ed) => ((SITE.kitCodes || {})[ed] || []).filter(h => /^[0-9a-f]{64}$/.test(h));
  async function sha(s) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
    return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
  }
  const band = (lvl) => (lvl === 'A1' || lvl === 'A2' ? 'A1A2' : '');
  return {
    /* Edition that covers this practice language and level, or '' when no kit exists for it yet. */
    edition(plang, lvl) { const ed = plang + '-' + band(lvl); return band(lvl) && KIT_GUIDE[ed] ? ed : ''; },
    has(ed) { return !!ed && !!read()[ed]; },
    /* True when any edition of this practice language is unlocked (the AI correction covers every level with it). */
    hasLang(plang) { const s = read(); return Object.keys(s).some(e => e.indexOf(plang + '-') === 0 && !!s[e]); },
    /* True when any edition is unlocked on this device (the welcome card and the footer stop asking for a key). */
    any() { const s = read(); return Object.keys(s).some(e => !!s[e]); },
    /* True when at least one edition can be unlocked with a key. */
    asks() { return !Kit.any() && Object.keys(KIT_GUIDE).some(e => Kit.onSale(e)); },
    onSale(ed) { return !!ed && (remote() ? !!KIT_GUIDE[ed] : codes(ed).length > 0); },
    /* Why the last unlock failed (to pick the message). */
    why() { return why; },
    guide(ed, tone) { return (KIT_GUIDE[ed] || {})[tone] || null; },
    /* Hints and glossary of one exercise (kit-data.js). kind: 'writing' | 'reading'. Null when the edition or the exercise has none. */
    hints(ed, kind, id) { const d = ((window.PC_KIT || {})[ed] || {})[kind] || {}; const h = id && d[id]; return h && Array.isArray(h.hints) && h.hints.length ? h : null; },
    /* Text of a hint in the interface language (falls back to English). */
    say(o) { return (o && (o[lang] || o.en)) || ''; },
    /* Resolves to the edition the code opens ('' = wrong code). */
    async unlock(code) {
      if (remote()) {
        const key = String(code || '').trim(); if (key.length < 8) { why = 'bad'; return ''; }
        const r = await ask(key); why = r.ok ? '' : r.why; if (!r.ok) return '';
        const s = read(); s[r.edition] = Date.now(); store.set(KEY, s); store.set(LIC, { key, ed: r.edition, at: Date.now() }); return r.edition;
      }
      const c = norm(code); if (c.length < 6 || !(window.crypto && crypto.subtle)) return '';
      const h = await sha(c);
      const ed = Object.keys(SITE.kitCodes || {}).find(e => codes(e).indexOf(h) !== -1) || '';
      if (ed) { const s = read(); s[ed] = Date.now(); store.set(KEY, s); }
      return ed;
    },
    /* Re-checks the stored key when the last check is older than 30 days (called once at start). Only a clear refusal closes the unlock. */
    async recheck() {
      if (!remote()) return;
      const l = store.get(LIC, null); if (!l || !l.key || !l.ed || Date.now() - (Number(l.at) || 0) < RECHECK) return;
      const r = await ask(l.key);
      if (r.ok) { l.at = Date.now(); store.set(LIC, l); return; }
      if (r.why === 'refunded' || r.why === 'bad') { const s = read(); delete s[l.ed]; store.set(KEY, s); store.set(LIC, null); }
    },
    /* Code form, shared by the tone guide and the results card. id: unique prefix for the ids of this copy. */
    form(id) {
      return `<form class="kit-code" id="${id}Form" novalidate>
        <label class="kit-code-label" for="${id}Input">${esc(t('kitCodeAsk'))}</label>
        <span class="kit-code-row"><input id="${id}Input" class="kit-code-input" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="${esc(t('kitCodePh'))}">
        <button type="submit" class="btn alt">${esc(t('kitCodeBtn'))}</button></span>
        <span class="kit-code-msg" id="${id}Msg" role="status" aria-live="polite"></span></form>`;
    },
    bindForm(id, done) {
      const f = $(id + 'Form'); if (!f) return;
      f.addEventListener('submit', (e) => {
        e.preventDefault();
        const msg = $(id + 'Msg'), v = $(id + 'Input').value;
        Kit.unlock(v).then((ed) => {
          if (!msg || !msg.isConnected) return;
          if (!ed) { const w = Kit.why(); msg.textContent = t(w === 'net' ? 'kitCodeNet' : w === 'refunded' ? 'kitCodeRefund' : w === 'limit' ? 'kitCodeLimit' : 'kitCodeBad'); msg.className = 'kit-code-msg bad'; return; }
          msg.textContent = t('kitCodeOk'); msg.className = 'kit-code-msg good';
          safe(() => done && done(ed));
        }, () => { if (msg && msg.isConnected) { msg.textContent = t('kitCodeBad'); msg.className = 'kit-code-msg bad'; } });
      });
    }
  };
})();
