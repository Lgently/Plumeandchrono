/* Plume & Chrono · js/kit.js · 6 de 17 en el orden de carga de index.html.
   Capa del kit: desbloqueo con el código del Plume Training Kit y la guía de tono de Expresión escrita.
   Los archivos de js/ comparten un mismo ámbito global (scripts clásicos, sin build): ver CONTAINMENT.md. */
'use strict';

/* =================== KIT LAYER (unlock + tone guide) =================== */
/* Each kit edition (practice language + level band, e.g. 'en-A1A2') prints one code inside the PDF.
   SITE.kitCodes[edition] lists the SHA-256 of the accepted codes (normalised: letters and digits only, upper case),
   so the page never holds the code itself. An unlock is stored on the device (pc_kit = { edition: time }).
   Nothing free is ever locked: the kit only adds. No codes configured = no code form (the kit is not on sale yet). */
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
      who: { en: 'For an agency, customer service, a school, an organization, a clinic, a manager or a landlord. In the app it starts at A2.', es: 'Para una inmobiliaria, atención al cliente, una escuela, una organización, una clínica, un jefe o el dueño del apartamento. En la app empieza en A2.', fr: 'Pour une agence immobilière, un service client, une école, un organisme, une clinique, un responsable ou un propriétaire. Dans l’app, il commence au niveau A2.' },
      tip: { en: 'No contractions: write I am and I would like, not I\'m or I\'d like.', es: 'Sin contracciones: escribe I am y I would like, no I\'m ni I\'d like.', fr: 'Sans contractions : écrivez I am et I would like, pas I\'m ni I\'d like.' }
    },
    informal: {
      open: ['Hi!', 'Hey Sam!'], close: ['See you,', 'Take care,'],
      who: { en: 'For friends, family and roommates.', es: 'Para amigos, familia y compañeros de casa.', fr: 'Pour les amis, la famille et les colocataires.' },
      tip: { en: 'Contractions are fine (I\'m, don\'t). Short forms like mins only with friends.', es: 'Las contracciones están bien (I\'m, don\'t). Abreviaturas como mins, solo con amigos.', fr: 'Les contractions sont bienvenues (I\'m, don\'t). Les abréviations comme mins, seulement entre amis.' }
    }
  }
};

const Kit = (() => {
  const KEY = 'pc_kit';
  const read = () => { const s = store.get(KEY, {}); return s && typeof s === 'object' ? s : {}; };
  const norm = (c) => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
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
    onSale(ed) { return !!ed && codes(ed).length > 0; },
    guide(ed, tone) { return (KIT_GUIDE[ed] || {})[tone] || null; },
    /* Hints and glossary of one exercise (kit-data.js). kind: 'writing' | 'reading'. Null when the edition or the exercise has none. */
    hints(ed, kind, id) { const d = ((window.PC_KIT || {})[ed] || {})[kind] || {}; const h = id && d[id]; return h && Array.isArray(h.hints) && h.hints.length ? h : null; },
    /* Text of a hint in the interface language (falls back to English). */
    say(o) { return (o && (o[lang] || o.en)) || ''; },
    /* Resolves to the edition the code opens ('' = wrong code). */
    async unlock(code) {
      const c = norm(code); if (c.length < 6 || !(window.crypto && crypto.subtle)) return '';
      const h = await sha(c);
      const ed = Object.keys(SITE.kitCodes || {}).find(e => codes(e).indexOf(h) !== -1) || '';
      if (ed) { const s = read(); s[ed] = Date.now(); store.set(KEY, s); }
      return ed;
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
          if (!ed) { msg.textContent = t('kitCodeBad'); msg.className = 'kit-code-msg bad'; return; }
          msg.textContent = t('kitCodeOk'); msg.className = 'kit-code-msg good';
          safe(() => done && done(ed));
        }, () => { if (msg && msg.isConnected) { msg.textContent = t('kitCodeBad'); msg.className = 'kit-code-msg bad'; } });
      });
    }
  };
})();
