/* Plume & Chrono · js/tone-guide.js · se carga antes de mod-writing.js (index.html).
   Guía «¿Qué tono uso?» de Expresión escrita (ToneGuide): los tres tonos lado a lado, para leer antes de empezar. Libre para todos, solo con la práctica en inglés.
   Los archivos de js/ comparten un mismo ámbito global (scripts clásicos, sin build): ver CONTAINMENT.md. */
'use strict';

const ToneGuide = (() => {
  const TXT = {
    en: {
      title: 'Which tone do I use?', how: 'Think about your relationship with the reader, not only about their job. The same boss can be formal on the first day and semiformal a year later. If you are not sure, semiformal is the safest choice.',
      who: 'Who for', hi: 'Greeting and closing', con: 'Contractions', same: 'The same request',
      formal: { name: 'Formal', who: 'People or organizations you do not know: a company, a school, customer service, a new landlord.', con: 'No: I am, I would like.' },
      semiformal: { name: 'Semiformal (“neutral” in the kit)', who: 'People you know but are not close to: a co-worker, a teacher, a neighbour, a boss you see every day.', con: 'Both are fine: I’m or I am. No slang.' },
      informal: { name: 'Informal', who: 'Friends, family and roommates.', con: 'Yes: I’m, don’t, can’t.' }
    },
    es: {
      title: '¿Qué tono uso?', how: 'Piensa en la relación que tienes con quien va a leer, no solo en su cargo. Un mismo jefe puede ser formal el primer día y semiformal un año después. Si dudas, el semiformal es el más seguro.',
      who: 'Para quién', hi: 'Saludo y despedida', con: 'Contracciones', same: 'El mismo pedido',
      formal: { name: 'Formal', who: 'Personas u organizaciones que no conoces: una empresa, una escuela, atención al cliente, un arrendador nuevo.', con: 'No: I am, I would like.' },
      semiformal: { name: 'Semiformal (en el kit, «neutro»)', who: 'Personas que conoces, pero sin mucha confianza: un compañero de trabajo, un profesor, un vecino, un jefe que ves todos los días.', con: 'Valen las dos: I’m o I am. Sin jerga.' },
      informal: { name: 'Informal', who: 'Amigos, familia y compañeros de casa.', con: 'Sí: I’m, don’t, can’t.' }
    },
    fr: {
      title: 'Quel ton utiliser ?', how: 'Pensez à votre relation avec la personne qui va lire, pas seulement à sa fonction. Un même responsable peut demander un ton formel le premier jour et semi-formel un an plus tard. En cas de doute, le semi-formel est le plus sûr.',
      who: 'Pour qui', hi: 'Salutation et formule de fin', con: 'Contractions', same: 'La même demande',
      formal: { name: 'Formel', who: 'Des personnes ou des organismes que vous ne connaissez pas : une entreprise, une école, un service client, un nouveau propriétaire.', con: 'Non : I am, I would like.' },
      semiformal: { name: 'Semi-formel (« neutre » dans le kit)', who: 'Des personnes que vous connaissez sans être proches : un collègue, un professeur, un voisin, un responsable que vous voyez tous les jours.', con: 'Les deux conviennent : I’m ou I am. Pas d’argot.' },
      informal: { name: 'Informel', who: 'Les amis, la famille et les colocataires.', con: 'Oui : I’m, don’t, can’t.' }
    }
  };
  const EX = {   // English, the same in every interface language
    formal: { hi: 'Dear Sir or Madam, … Yours faithfully,', same: 'I would like to change my appointment.' },
    semiformal: { hi: 'Hello Ms Lopez, … Kind regards,', same: 'Could I change my appointment, please?' },
    informal: { hi: 'Hi Sam! … See you,', same: 'Can we meet another day?' }
  };
  function paint(box) {
    if (!box) return;
    if (PRACTICE.code !== 'en') { box.innerHTML = ''; return; }
    const x = TXT[lang] || TXT.en, was = box.querySelector('details'), open = !!was && was.open;
    box.innerHTML = `<details class="tone-help" id="m2toneAll"${open ? ' open' : ''}><summary>${esc(x.title)}</summary><p>${esc(x.how)}</p><div class="tone-grid">${WriteAI.TONES.map(k => `
      <section class="tone-card" data-tone="${k}"><h3>${esc(x[k].name)}</h3><dl><dt>${esc(x.who)}</dt><dd>${esc(x[k].who)}</dd><dt>${esc(x.hi)}</dt><dd lang="en">${esc(EX[k].hi)}</dd><dt>${esc(x.con)}</dt><dd>${esc(x[k].con)}</dd><dt>${esc(x.same)}</dt><dd lang="en">${esc(EX[k].same)}</dd></dl></section>`).join('')}</div></details>`;
  }
  return { paint };
})();
