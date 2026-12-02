/* Plume & Chrono · kit-data.js · contenido de la capa del kit (pistas y glosario por ejercicio), separado del banco gratis.
   window.PC_KIT[edition] = { writing: { <id de Expresión escrita>: { hints: [{ es, en, fr, ex }], glossary: [{ w, es, en, fr }] } },
                              reading: { <id de Lectura>: { hints: [{ es, en, fr }] } } }   // una pista por pregunta, en orden
   Lo lee js/kit.js (Kit.hints). Solo se muestra con el kit activado en el dispositivo. Borradores de Gemini, auditados antes de entrar. */
window.PC_KIT = {
  'en-A1A2': {
    writing: {
      en_a1_01: {
        hints: [
          { es: 'Empieza con un saludo y tu nombre.', en: 'Start with a greeting and your name.', fr: 'Commencez par une salutation et votre prénom.', ex: 'Hi! My name is Ana.' },
          { es: 'Di tu edad y tu ciudad en una sola oración.', en: 'Give your age and your city in one sentence.', fr: 'Donnez votre âge et votre ville en une seule phrase.', ex: 'I am 25 and I live in Toronto.' },
          { es: 'Termina con algo que te gusta y una despedida corta.', en: 'End with something you like and a short goodbye.', fr: 'Terminez par ce que vous aimez et un au revoir court.', ex: 'I like music and cooking. See you soon!' }
        ],
        glossary: [
          { w: 'age', es: 'edad', en: 'how old you are', fr: 'âge' },
          { w: 'city', es: 'ciudad', en: 'the town where you live', fr: 'ville' },
          { w: 'I like ...', es: 'me gusta ...', en: 'to say what you enjoy', fr: 'j’aime ...' }
        ]
      }
    },
    reading: {
      en_rd_a1_01: {
        hints: [
          { es: 'Busca una hora en la segunda oración.', en: 'Look for a time in the second sentence.', fr: 'Cherchez une heure dans la deuxième phrase.' },
          { es: 'Busca un medio de transporte justo después del desayuno.', en: 'Look for a way to travel just after breakfast.', fr: 'Cherchez un moyen de transport juste après le petit-déjeuner.' },
          { es: 'Busca las palabras After school.', en: 'Find the words After school.', fr: 'Cherchez les mots After school.' }
        ]
      }
    }
  }
};
