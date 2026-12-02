/* Plume & Chrono · js/practice.js · 3 de 17 en el orden de carga de index.html.
   Ficha por idioma de práctica (PRACTICE_SHEETS, PRACTICE), elección inicial del idioma, barra de teclas Accents() y Coach().
   Los archivos de js/ comparten un mismo ámbito global (scripts clásicos, sin build): ver CONTAINMENT.md. */
'use strict';

/* =================== PRACTICE-LANGUAGE SHEETS (one sheet per language being PRACTISED) ===================
   Everything that depends on the practice language (PC_BANK.active, today 'fr') lives here, never on the interface
   language (pc_lang = EN | ES, which only changes UI texts). The fr sheet holds the exact values used before, so scores,
   accuracy marks, Improv feedback and reading behave identically. en and es are prepared skeletons (ready: false):
   they only take effect when exercises.js activates them with their own bank.
   Safety: an unknown or alias code ('fr-CA', 'fra', 'French'…) resolves to its sheet, else to fr; a missing or
   malformed field falls back to a neutral default of the right type (never throws). */
const PRACTICE_SHEETS = {
  fr: {
    ready: true,
    htmlLang: 'fr',                        // lang attribute of the French text, prompts, editors and options
    char: 'fr',                            // character in the header and next to the clocks: the mime
    name: { en: 'French', es: 'Francés', fr: 'Français' },
    keys: ['é','è','ê','ë','à','â','ç','ù','û','ô','î','œ','«','»'],                      // touch key bar
    upper: { 'é':'É','è':'È','ê':'Ê','ë':'Ë','à':'À','â':'Â','ç':'Ç','ù':'Ù','û':'Û','ô':'Ô','î':'Î','œ':'Œ' },   // shift on the key bar
    base: { 'é':'e','è':'e','ê':'e','ë':'e','à':'a','â':'a','ç':'c','ù':'u','û':'u','ô':'o','î':'i','ï':'i','œ':'o',
            'É':'E','È':'E','Ê':'E','À':'A','Â':'A','Ç':'C','Ô':'O','Î':'I','Û':'U','Ù':'U','Œ':'O' },   // Sprint: "missing accent" = typed the base letter
    doublePunct: '?!:;',                   // Sprint: the space before these is a typography notice
    regionalTypo: 'qc',                    // Sprint: Quebec typography toggle (space before ? ! : ; optional)
    apos: false,                           // Sprint: true = ' and ’ count as the same character (fr keeps the strict comparison)
    andWords: ['et'],                      // Improv: « et » + ambiguous connector still counts as a connector position
    noQue: ['alors', 'ainsi'],             // Improv: « alors que » / « ainsi que » is never the connector
    srcAria: 'Texte à recopier',
    ambiguous: ['aussi', 'puis', 'alors', 'ainsi', 'enfin'],   // Improv: connectors that count only in a connector position
    accentWords: { etre: 'être', tres: 'très', deja: 'déjà', apres: 'après', voila: 'voilà', ete: 'été', meme: 'même', memes: 'mêmes',
                                         probleme: 'problème', problemes: 'problèmes', premiere: 'première', derniere: 'dernière', interessant: 'intéressant', interessante: 'intéressante',
                                         ecole: 'école', etudiant: 'étudiant', etudiante: 'étudiante', etudiants: 'étudiants', etudes: 'études', societe: 'société', securite: 'sécurité',
                                         sante: 'santé', qualite: 'qualité', possibilite: 'possibilité', activite: 'activité', activites: 'activités', verite: 'vérité', liberte: 'liberté',
                                         necessaire: 'nécessaire', economique: 'économique', ecrire: 'écrire', idee: 'idée', idees: 'idées', telephone: 'téléphone', systeme: 'système',
                                         reponse: 'réponse', repondre: 'répondre', decision: 'décision', developpement: 'développement', general: 'général', generalement: 'généralement',
                                         egalement: 'également', evidemment: 'évidemment', reussir: 'réussir', reussite: 'réussite', reflechir: 'réfléchir', francais: 'français',
                                         francaise: 'française', garcon: 'garçon', lecon: 'leçon', ca: 'ça', plutot: 'plutôt', bientot: 'bientôt', cout: 'coût', gout: 'goût',
                                         fete: 'fête', tete: 'tête', fenetre: 'fenêtre', hopital: 'hôpital', hotel: 'hôtel', theatre: 'théâtre', cafe: 'café', experience: 'expérience',
                                         difficulte: 'difficulté', difficultes: 'difficultés', realite: 'réalité', medecin: 'médecin', numero: 'numéro', energie: 'énergie',
                                         enorme: 'énorme', epoque: 'époque', etat: 'état', etranger: 'étranger', etrangers: 'étrangers', evenement: 'événement', reunion: 'réunion',
                                         region: 'région', annee: 'année', annees: 'années', journee: 'journée', soiree: 'soirée', mere: 'mère', pere: 'père', frere: 'frère',
                                         regle: 'règle', regles: 'règles', deuxieme: 'deuxième', troisieme: 'troisième', bibliotheque: 'bibliothèque', ecologique: 'écologique',
                                         electrique: 'électrique', tele: 'télé', television: 'télévision', desole: 'désolé', desolee: 'désolée', peut_etre: 'peut-être', voisinage: null },                   // Improv feedback: frequent words written without their accent
    // Written Expression feedback (WritingCoach): a message opens with one of letterOpen (first 6 words) and ends with one of letterClose
    // (last 15 words), compared without accents; common = frequent words of 5+ letters never named as "repeated"
    letterOpen: ['bonjour', 'bonsoir', 'salut', 'coucou', 'cher', 'chère', 'chers', 'madame', 'monsieur'], openEx: 'Bonjour',
    letterClose: ['cordialement', 'amicalement', 'bisous', 'bises', 'à bientôt', 'à plus', 'bien à vous', 'salutations', 'merci', 'bonne journée', 'bonne soirée', 'je t’embrasse', 'je vous embrasse'], closeEx: 'À bientôt',
    common: ['cette', 'comme', 'leurs', 'aussi', 'alors', 'ainsi', 'parce', 'quand', 'toute', 'toutes', 'votre', 'notre', 'elles', 'entre', 'avoir', 'faire', 'beaucoup', 'depuis',
             'pendant', 'encore', 'toujours', 'enfin', 'après', 'avant', 'chaque', 'autre', 'autres', 'peuvent', 'aussi', 'celle', 'celui', 'ceux', 'quelque', 'quelques', 'plusieurs',
             'puisque', 'lorsque', 'pourquoi', 'comment', 'jamais', 'souvent', 'parfois', 'vraiment', 'surtout', 'pense', 'crois', 'c’est', 'qu’il', 'qu’elle'],
    // Grammar tips (WritingCoach, post-test only): frequent learner mistakes that a pattern can spot with few false alarms. Each rule:
    // id (message m2gr_<id> in every interface language), re (pattern body, or a list of them), and optional filters: cs (case-sensitive),
    // start (only at the start of a sentence), notAfter (skip when the previous word is in the list), notNear (skip when this pattern is
    // in the 30 characters before), notNext (skip when the text right after matches), notCap (skip when a later word is capitalised).
    grammar: [
      { id: 'frElis', re: ["(?:je|le|la|de|ne|me|te|se|que)\\s+(?!(?:ou|où|oui|onze)(?![\\p{L}]))[aeiouéèêâîôûœ][\\p{L}]*", "si\\s+ils?"] },
      { id: 'frNe', re: "(?:(?:je|tu|il|elle|on|nous|vous|ils|elles|ça|cela)\\s+(?!(?:ne|ou|et|mais|aussi|non|même)(?![\\p{L}])|n')[\\p{L}]+|c'est|c'était|j'[\\p{L}]+|il\\s+y\\s+a)\\s+pas", notNext: "^\\s+mal(?![\\p{L}])" },
      { id: 'frIls', re: "(?:ils|elles)\\s+(?!(?:se|le|ne|me|te|même)(?![\\p{L}]))[\\p{L}]+e" },
      { id: 'frAux', re: "(?:ai|as|a|avons|avez|ont)\\s+(?:all[ée]|venu|arriv[ée]|parti|rest[ée]|tomb[ée]|devenu|revenu|né)(?:e|s|es)?" },
      { id: 'frSi', start: true, re: "(?:si\\s+(?:je|tu|il|elle|on|nous|vous|ils|elles)\\s+|si\\s+j'|s'ils?\\s+)(?:[\\p{L}]*er|aur|pourr|voudr|devr|saur|viendr|tiendr|verr|ir|faudr)(?:ais|ait|ions|iez|aient)" },
      { id: 'frBon', re: "plus\\s+(?:bons?|bonnes?|bien)", notNear: "(?:^|[^\\p{L}])n(?:e(?![\\p{L}])|')" }
    ],
  },
  en: {
    ready: true, htmlLang: 'en-CA', char: 'en', name: { en: 'English', es: 'Inglés', fr: 'Anglais' },   // Canadian English
    keys: [], upper: {}, base: {},                    // no special-key bar: the English text has no accents
    doublePunct: '', regionalTypo: null,              // no French spacing before ? ! : ; and no Quebec toggle
    apos: true,                                       // ' and ’ are the same apostrophe
    andWords: ['and'], noQue: [],
    srcAria: 'Text to copy',
    ambiguous: ['also', 'then', 'so', 'still', 'yet', 'thus'],   // only count as connectors at the start of a sentence, after , ; : or after « and »
    accentWords: {},
    letterOpen: ['hi', 'hello', 'hey', 'dear', 'good morning', 'good afternoon', 'good evening'], openEx: 'Hi',
    letterClose: ['regards', 'best', 'thanks', 'thank you', 'cheers', 'sincerely', 'see you', 'love', 'take care', 'yours', 'talk soon', 'all the best'], closeEx: 'Best regards',
    common: ['their', 'there', 'which', 'about', 'would', 'could', 'should', 'these', 'those', 'other', 'others', 'because', 'where', 'being', 'after', 'before', 'again',
             'every', 'really', 'think', 'while', 'since', 'still', 'also', 'maybe', 'always', 'never', 'often', 'something', 'someone', 'people', 'things', 'thing'],
    grammar: [                                        // see the French sheet for the rule format
      { id: 'enI', cs: true, re: "i(?:'(?:m|ve|ll|d))?", notNext: "^(?:\\.[\\p{L}]|\\))" },
      { id: 'en3s', re: "(?:he|she)\\s+(?:have|do|go|want|need|like|make|think|know|work|live|get|come|take|feel|say|don't|dont)|it\\s+(?:don't|dont)",   // object «it» (make it work) is left out
        notAfter: ['do', 'does', 'did', 'can', 'could', 'will', 'would', 'should', 'shall', 'must', 'may', 'might', 'to',   // questions and verb groups: does he go, can she have
                   "didn't", "doesn't", "don't", "won't", "can't", "couldn't", "wouldn't", "shouldn't"] },
      { id: 'enAn', cs: true, re: "a\\s+(?![Oo]ne|[Oo]nce|[Ee]u|[Oo]ther)[aeioAEIO][\\p{L}]*" },
      { id: 'enDid', re: "(?:didn't|didnt|did\\s+not)\\s+(?:went|saw|came|took|made|had|did|got|gave|knew|thought|bought|ate|wrote|said|told|found|felt|left|was|were|ran|met|spoke|sent|brought|began|chose|forgot|understood|wanted|liked|needed|worked|lived|tried|called|studied|played|visited|arrived|decided|helped|asked|finished|started|stayed|watched)" },
      { id: 'enModal', re: "(?:can|could|should|must|will|would)\\s+to\\s+[\\p{L}]+",
        notAfter: ['the', 'a', 'an', 'my', 'your', 'his', 'her', 'our', 'their', 'free', 'good', 'strong', 'own', 'this', 'that', 'of', 'against'] },
      { id: 'enPeople', re: "people\\s+(?:is|was|has|does|doesn't)", notAfter: ['a', 'one', 'every', 'this', 'that'] }
    ],
    ui: {                                             // only wording that names the practice language (existing keys only)
      en: { m1intro: 'Train speed and accuracy at the keyboard: copy the English text in 2 minutes. Capitals and punctuation count, and the clock starts on your first letter.',
            m3intro: 'Train quick reading comprehension: read a short text and answer 3 questions in 3 minutes. At the end you see the right answers and why. The texts describe fictional situations created for practice.',
            keysLabel: 'Special keys',
            soonText2: '60 seconds to plan three ideas, then 4 minutes to write an introduction using two English connectors drawn at random.',
            soonText3: 'An English text beside three multiple-choice questions, against a strict 3-minute clock.' },
      es: { m1intro: 'Entrena velocidad y precisión al teclado: copia el texto en inglés en 2 minutos. Cuentan las mayúsculas y la puntuación, y el reloj empieza con tu primera letra.',
            m3intro: 'Entrena la comprensión rápida: lee un texto breve y responde 3 preguntas en 3 minutos. Al final ves las respuestas correctas y por qué. Los textos describen situaciones ficticias creadas para practicar.',
            keysLabel: 'Teclas especiales',
            soonText2: '60 segundos para planear tres ideas y luego 4 minutos para escribir una introducción con dos conectores en inglés sorteados.',
            soonText3: 'Un texto en inglés junto a tres preguntas de opción múltiple, con un reloj estricto de 3 minutos.' },
      fr: { m1intro: 'Entraînez votre vitesse et votre précision au clavier : recopiez le texte en anglais en 2 minutes. Les majuscules et la ponctuation comptent, et le chrono démarre à la première lettre.',
            m3intro: 'Entraînez la compréhension rapide : lisez un court texte et répondez à 3 questions en 3 minutes. À la fin, vous voyez les bonnes réponses et pourquoi. Les textes décrivent des situations fictives conçues pour l’entraînement.',
            keysLabel: 'Touches spéciales',
            soonText2: '60 secondes pour planifier trois idées, puis 4 minutes pour écrire une introduction avec deux connecteurs anglais tirés au hasard.',
            soonText3: 'Un texte en anglais à côté de trois questions à choix multiples, avec un chrono strict de 3 minutes.' }
    }
  },
  es: {
    ready: true, htmlLang: 'es', char: 'es', name: { en: 'Spanish', es: 'Español', fr: 'Espagnol' },   // neutral Spanish
    keys: ['á','é','í','ó','ú','ü','ñ','¿','¡'],
    upper: { 'á':'Á','é':'É','í':'Í','ó':'Ó','ú':'Ú','ü':'Ü','ñ':'Ñ' },
    base: { 'á':'a','é':'e','í':'i','ó':'o','ú':'u','ü':'u','ñ':'n','Á':'A','É':'E','Í':'I','Ó':'O','Ú':'U','Ü':'U','Ñ':'N' },
    doublePunct: '', regionalTypo: null,              // no space before ? ! : ; in Spanish
    apos: false, andWords: ['y', 'e'], noQue: [],
    srcAria: 'Texto para copiar',
    ambiguous: ['así', 'entonces', 'luego', 'pues', 'también'],
    accentWords: { tambien: 'también', ademas: 'además', aqui: 'aquí', alli: 'allí', ahi: 'ahí', asi: 'así', despues: 'después', proximo: 'próximo', proxima: 'próxima',
                   telefono: 'teléfono', musica: 'música', tecnico: 'técnico', facil: 'fácil', dificil: 'difícil', util: 'útil', rapido: 'rápido', pais: 'país', paises: 'países',
                   dia: 'día', dias: 'días', cafe: 'café', informacion: 'información', educacion: 'educación', situacion: 'situación', comunicacion: 'comunicación',
                   decision: 'decisión', opinion: 'opinión', razon: 'razón', corazon: 'corazón', solucion: 'solución', atencion: 'atención', direccion: 'dirección',
                   relacion: 'relación', organizacion: 'organización', economia: 'economía', energia: 'energía', tecnologia: 'tecnología', biologia: 'biología',
                   ingles: 'inglés', frances: 'francés', sabado: 'sábado', miercoles: 'miércoles', quizas: 'quizás', jamas: 'jamás', adios: 'adiós', detras: 'detrás',
                   exito: 'éxito', rapidamente: 'rápidamente', facilmente: 'fácilmente' },   // only words whose unaccented spelling is not itself a Spanish word
    letterOpen: ['hola', 'querido', 'querida', 'queridos', 'estimado', 'estimada', 'estimados', 'buenos días', 'buenas tardes', 'buenas noches', 'buenas'], openEx: 'Hola',
    letterClose: ['saludos', 'un saludo', 'un abrazo', 'abrazos', 'besos', 'atentamente', 'cordialmente', 'gracias', 'hasta pronto', 'hasta luego', 'nos vemos', 'cariños'], closeEx: 'Un saludo',
    common: ['porque', 'cuando', 'donde', 'también', 'entre', 'desde', 'hasta', 'sobre', 'todos', 'todas', 'nuestro', 'nuestra', 'nuestros', 'nuestras', 'mucho', 'mucha',
             'muchos', 'muchas', 'puede', 'pueden', 'tiene', 'tienen', 'estar', 'hacer', 'mientras', 'aunque', 'entonces', 'después', 'antes', 'otros', 'otras', 'siempre',
             'nunca', 'algunos', 'algunas', 'cosas', 'personas', 'creo', 'pienso', 'además', 'sobre', 'según', 'durante', 'mismo', 'misma'],
    grammar: [                                        // see the French sheet for the rule format
      { id: 'esGen', re: ["(?:el|un|este|ese|aquel)\\s+[\\p{L}]+(?:ción|sión|dad|tad|tud)",
                          "(?:los|unos|estos|esos)\\s+[\\p{L}]+(?:ciones|siones|dades|tades|tudes)",
                          "(?:la|una|esta|esa)\\s+(?:problema|tema|sistema|idioma|d[ií]a|mapa|clima|planeta|poema|dilema)",
                          "(?:las|unas|estas|esas)\\s+(?:problemas|temas|sistemas|idiomas|d[ií]as|mapas|planetas|poemas)",
                          "(?:el|un|este|ese)\\s+(?:mano|foto|moto|gente|clase|noche|calle|leche|carne|llave|muerte|suerte|nariz)",
                          "(?:los|unos|estos|esos)\\s+(?:manos|fotos|motos|clases|noches|calles|llaves)"] },
      { id: 'esGente', re: "gente\\s+(?:son|están|estan|eran|tienen|dicen|piensan|creen|quieren|pueden|hacen|van|viven|trabajan|necesitan|saben|deben|prefieren|usan|hablan|buscan)" },
      { id: 'esHabia', re: "(?:habían|habian|hubieron|habrán|habran)\\s+(?:muchos|muchas|varios|varias|unos|unas|pocos|pocas|algunos|algunas|demasiados|demasiadas|bastantes|dos|tres|cuatro|cinco|diez|cien|miles|personas|problemas|cosas|gente)" },
      { id: 'esDel', cs: true, re: "(?:a|A|de|De)\\s+el" },
      { id: 'esDeque', re: "(?:pienso|piensas|piensa|pensamos|piensan|creo|crees|cree|creemos|creen|opino|opinas|opina|opinan|digo|dice|dicen|dije|dijo|considero|supongo|me\\s+parece|te\\s+parece|le\\s+parece)\\s+de\\s+que" },
      { id: 'esSi', start: true, notCap: true, re: "si\\s+(?:(?:yo|tú|tu|él|ella|usted|nosotros|nosotras|ellos|ellas|ustedes)\\s+)?[\\p{L}]+ría(?:s|mos|n)?" }
    ],
    ui: {
      en: { m1intro: 'Train speed and accuracy at the keyboard: copy the Spanish text in 2 minutes. Accents, capitals, ¿ and ¡ count, and the clock starts on your first letter.',
            m3intro: 'Train quick reading comprehension: read a short text and answer 3 questions in 3 minutes. At the end you see the right answers and why. The texts describe fictional situations created for practice.',
            keysLabel: 'Spanish keys',
            soonText2: '60 seconds to plan three ideas, then 4 minutes to write an introduction using two Spanish connectors drawn at random.',
            soonText3: 'A Spanish text beside three multiple-choice questions, against a strict 3-minute clock.',
            say: { accent: 'An accent is missing there. Try the Spanish keys below.' } },
      es: { m1intro: 'Entrena velocidad y precisión al teclado: copia el texto en español en 2 minutos. Cuentan las tildes, las mayúsculas, ¿ y ¡, y el reloj empieza con tu primera letra.',
            m3intro: 'Entrena la comprensión rápida: lee un texto breve y responde 3 preguntas en 3 minutos. Al final ves las respuestas correctas y por qué. Los textos describen situaciones ficticias creadas para practicar.',
            keysLabel: 'Teclas del español',
            soonText2: '60 segundos para planear tres ideas y luego 4 minutos para escribir una introducción con dos conectores en español sorteados.',
            soonText3: 'Un texto en español junto a tres preguntas de opción múltiple, con un reloj estricto de 3 minutos.',
            say: { accent: 'Ahí falta una tilde. Usa las teclas del español de abajo.' } },
      fr: { m1intro: 'Entraînez votre vitesse et votre précision au clavier : recopiez le texte en espagnol en 2 minutes. Les accents, les majuscules, ¿ et ¡ comptent, et le chrono démarre à la première lettre.',
            m3intro: 'Entraînez la compréhension rapide : lisez un court texte et répondez à 3 questions en 3 minutes. À la fin, vous voyez les bonnes réponses et pourquoi. Les textes décrivent des situations fictives conçues pour l’entraînement.',
            keysLabel: 'Touches de l’espagnol',
            soonText2: '60 secondes pour planifier trois idées, puis 4 minutes pour écrire une introduction avec deux connecteurs espagnols tirés au hasard.',
            soonText3: 'Un texte en espagnol à côté de trois questions à choix multiples, avec un chrono strict de 3 minutes.',
            say: { accent: 'Il manque un accent ici. Utilisez les touches de l’espagnol ci-dessous.' } }
    }
  }
};
const PRACTICE_ALIASES = { fra: 'fr', fre: 'fr', french: 'fr', francais: 'fr', 'français': 'fr', eng: 'en', english: 'en', ingles: 'en', 'inglés': 'en', spa: 'es', spanish: 'es', espanol: 'es', 'español': 'es' };
function practiceCode(v) {                 // 'fr', 'FR', 'fr-CA', 'fra', 'French' -> 'fr'; anything unknown -> 'fr'
  const k = String(v == null ? '' : v).trim().toLowerCase();
  if (PRACTICE_SHEETS[k]) return k;
  const head = k.split(/[-_]/)[0], a = PRACTICE_SHEETS[head] ? head : (PRACTICE_ALIASES[k] || PRACTICE_ALIASES[head]);
  return a && PRACTICE_SHEETS[a] ? a : 'fr';
}
function practiceSheet(v) {
  const code = practiceCode(v), s = PRACTICE_SHEETS[code] || {};
  const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
  const pick = (k, ok, d) => { try { return ok(s[k]) ? s[k] : d; } catch (e) { return d; } };
  return Object.freeze({
    code, ready: s.ready === true,
    htmlLang: pick('htmlLang', (x) => typeof x === 'string' && x.length > 0, code),
    char: pick('char', (x) => typeof x === 'string' && x.length > 0, code),
    name: pick('name', isObj, {}),
    keys: pick('keys', (x) => Array.isArray(x) && x.every(c => typeof c === 'string'), []),
    upper: pick('upper', isObj, {}),
    base: pick('base', isObj, {}),
    doublePunct: pick('doublePunct', (x) => typeof x === 'string', ''),
    regionalTypo: pick('regionalTypo', (x) => x === null || typeof x === 'string', null),
    ambiguous: pick('ambiguous', (x) => Array.isArray(x), []),
    accentWords: pick('accentWords', isObj, {}),
    apos: pick('apos', (x) => typeof x === 'boolean', false),
    andWords: pick('andWords', (x) => Array.isArray(x) && x.every(w => typeof w === 'string'), []),
    noQue: pick('noQue', (x) => Array.isArray(x) && x.every(w => typeof w === 'string'), []),
    srcAria: pick('srcAria', (x) => typeof x === 'string', ''),
    letterOpen: pick('letterOpen', (x) => Array.isArray(x) && x.every(w => typeof w === 'string'), []),
    letterClose: pick('letterClose', (x) => Array.isArray(x) && x.every(w => typeof w === 'string'), []),
    openEx: pick('openEx', (x) => typeof x === 'string', ''),
    closeEx: pick('closeEx', (x) => typeof x === 'string', ''),
    common: pick('common', (x) => Array.isArray(x) && x.every(w => typeof w === 'string'), []),
    grammar: pick('grammar', (x) => Array.isArray(x) && x.every(r => !!r && typeof r.id === 'string' && (typeof r.re === 'string' || Array.isArray(r.re))), []),
    ui: pick('ui', isObj, {})
  });
}
/* Practice language chosen with the FR · EN · ES selector (pc_plang, independent of pc_lang). It is read once, here, before
   anything else needs the sheet: a sheet that is ready AND has a sprint bank wins, anything else keeps the bank's own `active`. */
const practiceReady = (c) => { const s = PRACTICE_SHEETS[c], b = window.PC_BANK && window.PC_BANK.langs && window.PC_BANK.langs[c]; return !!(s && s.ready === true && b && Array.isArray(b.sprint) && b.sprint.length > 0); };
/* No saved choice: English for a new visitor. A learner who already practised before the selector default changed
   (stored progress, no pc_plang) keeps the bank's own `active` (French), so their saved text and scores stay where they were.
   The result is stored as pc_plang right away, so this check runs only on the first load. */
(function () {
  const saved = store.get('pc_plang', null);
  const before = ['pc_ex_id', 'pc_ex', 'pc_runs', 'pc_results'].some(k => store.get(k, null) !== null);
  const want = typeof saved === 'string' ? saved : before ? null : 'en';
  if (window.PC_BANK && typeof window.PC_BANK === 'object' && typeof want === 'string') { const c = practiceCode(want); if (practiceReady(c)) window.PC_BANK.active = c; }
  if (typeof saved !== 'string' && window.PC_BANK && practiceReady(practiceCode(window.PC_BANK.active))) store.set('pc_plang', practiceCode(window.PC_BANK.active));   // decided once, then kept
})();
const PRACTICE = practiceSheet(window.PC_BANK && window.PC_BANK.active);
/* Wording that names the practice language (copy intro, key bar label, hints) overrides EXISTING interface texts only, so EN/ES keys stay in parity. fr has no overrides. */
(function () {
  ['en', 'es', 'fr'].forEach(l => {
    const o = PRACTICE.ui[l]; if (!o || typeof o !== 'object') return;
    Object.keys(o).forEach(k => {
      if (!(k in I18N[l])) return;
      if (k === 'say') { if (o.say && typeof o.say === 'object') Object.assign(I18N[l].say, o.say); } else I18N[l][k] = o[k];
    });
  });
})();

/* Accents(): the French key bar. Inserts at the real cursor of whichever field getField() returns,
   keeps the tablet keyboard open (buttons cancel pointerdown/touchstart), respects maxLength. */
function Accents(box, getField, canInsert, onFull) {
  let shiftOn = false;
  const UPPER = PRACTICE.upper, KEYS = PRACTICE.keys;   // from the practice-language sheet
  if (!KEYS.length) {                                   // this language has no special keys (English): hide the bar and its label row
    box.innerHTML = ''; box.hidden = true; box.style.display = 'none';
    const row = box.previousElementSibling; if (row && row.hasAttribute('data-keyrow')) { row.hidden = true; row.style.display = 'none'; }
    return { setDisabled() {} };
  }
  const guard = (btn) => {
    ['pointerdown', 'mousedown', 'touchstart'].forEach(ev => btn.addEventListener(ev, (e) => { if (e.cancelable) e.preventDefault(); }, { passive: false }));
    btn.addEventListener('touchend', (e) => { if (e.cancelable) { e.preventDefault(); btn.click(); } }, { passive: false });
  };
  const paint = () => box.querySelectorAll('.key[data-ch]').forEach(b => { const ch = b.dataset.ch; b.textContent = shiftOn && UPPER[ch] ? UPPER[ch] : ch; });
  function insert(ch) {
    const field = getField();
    if (!field || field.readOnly || field.disabled || (canInsert && !canInsert())) return;
    if (document.activeElement !== field) field.focus({ preventScroll: true });
    const val = field.value;
    if (val.length + ch.length > (field.maxLength > 0 ? field.maxLength : Infinity)) { if (onFull) onFull(); return; }   // at the cap: say why nothing happened
    let s = field.selectionStart, e = field.selectionEnd;
    if (typeof s !== 'number' || typeof e !== 'number') { s = e = val.length; }
    if (s > e) { const x = s; s = e; e = x; }
    try { field.setRangeText(ch, s, e, 'end'); }
    catch (err) { field.value = val.slice(0, s) + ch + val.slice(e); const pos = s + ch.length; quiet(() => field.setSelectionRange(pos, pos)); }
    field.dispatchEvent(new Event('input', { bubbles: true }));
    if (shiftOn) { shiftOn = false; const sh = box.querySelector('.shift'); if (sh) sh.setAttribute('aria-pressed', 'false'); paint(); }
  }
  box.innerHTML = '';
  const sh = document.createElement('button');
  sh.type = 'button'; sh.className = 'key shift'; sh.tabIndex = -1; sh.textContent = '⇧ Aa'; sh.setAttribute('aria-pressed', 'false'); sh.setAttribute('aria-label', t('shiftAria'));
  guard(sh); sh.addEventListener('click', () => { shiftOn = !shiftOn; sh.setAttribute('aria-pressed', shiftOn); paint(); });
  box.appendChild(sh);
  KEYS.forEach(ch => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'key'; b.tabIndex = -1; b.dataset.ch = ch; b.textContent = ch;
    guard(b); b.addEventListener('click', () => insert(shiftOn && UPPER[ch] ? UPPER[ch] : ch));
    box.appendChild(b);
  });
  return { setDisabled(d) { box.querySelectorAll('.key').forEach(k => { k.disabled = !!d; }); } };
}

/* Coach: markup + controller for the reactive mime next to a module's clock. One per module (prefix p). */
function coachHTML(p) {
  return `<div class="coach"><div id="${p}Mime" style="width:68px;height:68px;" aria-hidden="true"></div>
    <div class="bubble" id="${p}Bubble" aria-live="polite">…</div>
    <div class="clock-wrap"><div class="clock-label" id="${p}ClockLabel"></div><div class="clock" id="${p}Clock">0:00</div></div></div>
    <div class="timebar mt-3" id="${p}Bar"><i id="${p}Fill"></i></div>`;
}
function Coach(p, sayKey, cardId) {
  $(p + 'Mime').innerHTML = mimeSVG(p);
  let state = 'calm', last = 'ready', lastWarn = false;
  const api = {
    get state() { return state; },
    mime(s) { state = s; const m = document.querySelector('#' + p + 'Mime .mime'); if (m) m.setAttribute('data-state', s); },
    say(key, warn) { last = key; lastWarn = !!warn; api.refresh(); },
    refresh() { const b = $(p + 'Bubble'); b.textContent = (I18N[lang][sayKey] || {})[last] || ''; b.classList.toggle('warn', lastWarn); },
    clock(sec) { $(p + 'Clock').textContent = fmtClock(sec); },
    bar(frac) { $(p + 'Fill').style.transform = `scaleX(${Math.min(1, Math.max(0, fin(frac)))})`; },
    label(txt) { $(p + 'ClockLabel').textContent = txt; },
    critical(on) { $(p + 'Clock').classList.toggle('critical', on); $(p + 'Bar').classList.toggle('critical', on); $(cardId).classList.toggle('critical', on); }
  };
  return api;
}
