/* Plume & Chrono · js/kit.js · 7 de 17 en el orden de carga de index.html.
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
    neutral: {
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

/* Short titles of the 40 English A1-A2 writing prompts (situation picker, kit layer). Same ids as the bank; shown in the interface language. */
const KIT_SIT = {
  en_a1_01: { en: 'Meeting a new friend', es: 'Conocer a un amigo nuevo', fr: 'Faire connaissance' },
  en_a1_02: { en: 'Cooking or eating out', es: 'Cocinar o salir a comer', fr: 'Cuisiner ou sortir' },
  en_a1_03: { en: 'My job and schedule', es: 'Mi trabajo y mi horario', fr: 'Mon travail et mes horaires' },
  en_a1_04: { en: 'My favourite season', es: 'Mi estación favorita', fr: 'Ma saison préférée' },
  en_a1_05: { en: 'My home', es: 'Mi casa', fr: 'Mon logement' },
  en_a1_06: { en: 'Missing English class', es: 'Faltar a clase de inglés', fr: 'Absent du cours d’anglais' },
  en_a1_07: { en: 'My favourite dish', es: 'Mi plato favorito', fr: 'Mon plat préféré' },
  en_a1_08: { en: 'A holiday postcard', es: 'Una postal de vacaciones', fr: 'Une carte postale de vacances' },
  en_a1_09: { en: 'A normal day', es: 'Un día normal', fr: 'Une journée normale' },
  en_a1_10: { en: 'Bus, car or bike', es: 'Bus, auto o bici', fr: 'Bus, voiture ou vélo' },
  en_a1_11: { en: 'Shopping list', es: 'Lista de compras', fr: 'Liste de courses' },
  en_a1_12: { en: 'A new neighbour', es: 'Un vecino nuevo', fr: 'Un nouveau voisin' },
  en_a1_13: { en: 'My weekends', es: 'Mis fines de semana', fr: 'Mes week-ends' },
  en_a1_14: { en: 'Birthday invitation', es: 'Invitación de cumpleaños', fr: 'Invitation d’anniversaire' },
  en_a1_15: { en: 'Pets', es: 'Mascotas', fr: 'Animaux de compagnie' },
  en_a1_16: { en: 'Thanking a friend', es: 'Agradecer a un amigo', fr: 'Remercier un ami' },
  en_a1_17: { en: 'City or countryside', es: 'Ciudad o campo', fr: 'Ville ou campagne' },
  en_a1_18: { en: 'Joining a new class', es: 'Un curso nuevo', fr: 'Un nouveau cours' },
  en_a1_19: { en: 'My mornings', es: 'Mis mañanas', fr: 'Mes matins' },
  en_a1_20: { en: 'Weather and clothes', es: 'Clima y ropa', fr: 'Météo et vêtements' },
  en_a2_01: { en: 'Inviting a colleague', es: 'Invitar a un colega', fr: 'Inviter un collègue' },
  en_a2_02: { en: 'Looking for a roommate', es: 'Buscar compañero de casa', fr: 'Chercher un colocataire' },
  en_a2_03: { en: 'Big city or small town', es: 'Ciudad grande o pueblo', fr: 'Grande ville ou village' },
  en_a2_04: { en: 'Asking for a visit', es: 'Pedir una visita', fr: 'Demander une visite' },
  en_a2_05: { en: 'Noisy neighbours', es: 'Vecinos ruidosos', fr: 'Voisins bruyants' },
  en_a2_06: { en: 'Home or office', es: 'Casa u oficina', fr: 'Maison ou bureau' },
  en_a2_07: { en: 'First day in a new city', es: 'Primer día en ciudad nueva', fr: 'Premier jour dans une nouvelle ville' },
  en_a2_08: { en: 'Damaged order', es: 'Pedido dañado', fr: 'Commande endommagée' },
  en_a2_09: { en: 'Cooking at home', es: 'Cocinar en casa', fr: 'Cuisiner à la maison' },
  en_a2_10: { en: 'Declining a dinner', es: 'Rechazar una cena', fr: 'Refuser un dîner' },
  en_a2_11: { en: 'Improving my city', es: 'Mejorar mi ciudad', fr: 'Améliorer ma ville' },
  en_a2_12: { en: 'English course enquiry', es: 'Consulta por un curso', fr: 'Renseignements sur un cours' },
  en_a2_13: { en: 'Book or movie', es: 'Libro o película', fr: 'Livre ou film' },
  en_a2_14: { en: 'Back from a trip', es: 'De vuelta de un viaje', fr: 'De retour de voyage' },
  en_a2_15: { en: 'Offering to volunteer', es: 'Ofrecerme de voluntario', fr: 'Proposer du bénévolat' },
  en_a2_16: { en: 'Children and screens', es: 'Niños y pantallas', fr: 'Enfants et écrans' },
  en_a2_17: { en: 'Cancelling an appointment', es: 'Cancelar una cita', fr: 'Annuler un rendez-vous' },
  en_a2_18: { en: 'Late for work', es: 'Llegar tarde al trabajo', fr: 'En retard au travail' },
  en_a2_19: { en: 'Daily exercise', es: 'Ejercicio diario', fr: 'Exercice quotidien' },
  en_a2_20: { en: 'Heating problem', es: 'Problema de calefacción', fr: 'Problème de chauffage' },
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
    /* Situation picker (Expresion escrita): only where an edition covers English A1-A2 and its code is loaded. */
    sitOn(plang) { return plang === 'en' && Kit.has(Kit.edition('en', 'A1')); },
    sitTitle(id) { const o = KIT_SIT[id]; return o ? (o[lang] || o.en) : ''; },
    sitDone(id) { const d = store.get('pc_sit_done', {}); return !!(d && typeof d === 'object' && d[id]); },
    sitMark(id) { const d = store.get('pc_sit_done', {}); const m = d && typeof d === 'object' ? d : {}; if (!m[id]) { m[id] = Date.now(); store.set('pc_sit_done', m); } },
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
