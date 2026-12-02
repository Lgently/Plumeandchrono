
/* =========================================================
   Plume & Chrono · app.js · Iteration 4 (+ Sprint tolerant alignment)
   Load order (index.html): exercises.js -> audio.js -> app.js. This file reads window.PC_BANK and window.PCAudio.
   CONTAINMENT MAP (who owns what)
   - Banks ........ exercises.js (data only) read through Bank / Levels; an empty bank or level shows a notice, never a blank screen
   - Levels ....... Levels service (filter Todos/A1/A2/B1/B2/C1) + #levelBar; each module owns onLevel() and re-picks its own exercise
   - Clock ........ Timers (only creator of intervals/timeouts) + Modules[n] state (TypingSprint.tick)
   - Audio ........ audio.js (PCAudio); here only `Sound`, silent fallback if the file is missing
   - Accent keys .. Accents() shared key bar (selectionStart/End, input event, focus kept, paste blocked)
   - Score ........ TypingSprint.compute (every division guarded, NaN/Infinity -> 0)
   - Storage ...... store (try/catch) + Board (personal top 10) + LB (weekly Top 20, anti-cheat, LocalStore / SupabaseStore)
   - Characters ... one per PRACTICE language (fr mime, en statesman, es chronicler), charSVG(); header one static calm; coach ones next to each clock react (Coach())
   - Tabs ......... showMod(): unmount() the old module, Timers.clearAll(), mount() the new one
   - Module II ... Modules[2] (Improv): own phases, clock, coach mime, scenario + 2 connectors of the scenario's level
   - Module III .. Modules[3] (Reading): own text/answers, 3-minute clock, coach mime, correction
   - Results ...... Results service (payload from each module, level tag, kit card, #adSlot)
   - Feedback ..... Feedback module (links to the external form SITE.feedbackForm from the footer, results and kit card; no timers)
   ========================================================= */

(function () {
'use strict';

/* ---------- safe storage ---------- */
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};

/* =================== I18N =================== */
const I18N = {
  en: {
    board: 'Weekly Leaderboard', tab1: 'Typing Sprint', tab2: 'Written Expression', tab3: 'Speed Reading', soon: 'Soon',
    audioOn: 'Exam Audio: ON', audioOff: 'Exam Audio: OFF', audioShortOn: 'Audio on', audioShortOff: 'Audio off',
    boardShort: 'Ranking', tab1s: 'Sprint', tab2s: 'Writing', tab3s: 'Reading', langLabel: 'Interface language', tabsLabel: 'Training modes',
    m1eyebrow: 'Module I · 2 minutes', m1title: 'Typing Sprint & Accents',
    m1intro: 'Train speed and accuracy at the keyboard: copy the French text in 2 minutes. Accents and capitals count, and the clock starts on your first letter.',
    time: 'Time', wpm: 'WPM', acc: 'Accuracy', score: 'Score',
    eAccent: 'Accents', eSpace: 'Notice · space before ? ! : ;', eSpaceQc: 'Space before ? ! : ; optional', eOther: 'Other',
    m1formulaNote: 'Accuracy weighs more than speed.',
    qcLabel: 'Quebec typography', qcHint: 'Quebec typography: the space before ? ! : ; is optional. Tap to switch.', qcOffHint: 'France typography: a missing space before ? ! : ; is only a notice. Tap for Quebec typography.',
    keysLabel: 'French keys', keysHint: 'Inserts at the cursor', fieldLabel: 'Your copy', placeholder: 'Tap here and start typing…',
    start: 'Start', restart: 'Restart', finishRun: 'Finish', next: 'New text', again: 'Try again', myBests: 'My best scores',
    resultsTitle: 'Sprint result', progress: 'Text done',
    backSprint: 'Back to the Typing Sprint', close: 'Close', copy: 'Copy', copied: 'Copied',
    contact: 'Contact:',
    lvlLabel: 'Level', lvlAll: 'All', lvlC1: 'Advanced', rvLevel: 'Level',
    plangLabel: 'Practice', plangAria: 'Practice language', fbAria: 'Feedback', shiftAria: 'Shift', m2sbHint: 'Tap to see the whole situation', plangBusy: 'Finish or restart the current run to change the practice language.',
    lvlFallback: (l) => `No ${l} exercises here yet. Showing all levels.`,
    lvlNoBank: 'No exercises in this mode yet.',
    lvlBusy: 'Finish or restart the current run to change level.',
    wAria: 'Welcome', wHello: 'Welcome to', wBeta: 'Public Beta · Testing Version', wGuide: 'Guide', wGuideAria: 'Open the welcome guide',
    wIntro: 'Focused practice in written expression and reading in French, English and Spanish (A1–C1), built to gain pace and fluency for exams, work and everyday life.',
    wStep1: '1. Choose the language you want to practice', wStep2: '2. Choose your current level', wStart: 'Start practicing →',
    wTest: (fb) => `Open beta: after a few minutes of practice, please share your opinion with the ${fb} button at the bottom of the page. It helps us improve.`,
    fbOpen: 'Give my feedback', fbIntro: 'Tell us what to improve or report a bug. It takes 1 minute.', fbNote: 'Opens a short form in a new tab. Email is optional.',
    privacyLink: 'Privacy', termsLink: 'Terms',
    nudgeQ: 'How did it go? Tell us in 1 minute.', nudgeYes: 'Give my feedback', nudgeNo: 'Not now',
    goQ: 'Shall we keep practising?', goYes: 'Yes, let’s go', goNo: 'No, that’s enough for today', goNext: 'Next up:', goBye: 'Good work. See you next time.',
    legal: 'Plume & Chrono is an independent training tool. It is not affiliated with or endorsed by CCIP (Paris Île-de-France Chamber of Commerce), France Éducation international or IRCC. Scores are indicative only and do not predict official exam results.',
    words: 'words',
    rvEyebrow: 'Results',
    rvReason: { time: 'Time is up.', complete: 'You finished the whole text.', manual: 'Submitted before the clock ended.' },
    rvFormula: (w, a, s) => `${w} WPM × (${a} / 100)² = ${s}`,
    rvFixTitle: 'Keep in mind', rvFixLead: 'Pay attention to these words next time.', fixMissing: 'word left out', fixCase: 'capital or small letter', fixPunct: 'punctuation or spacing', fixSpell: 'check the spelling',
    fixAccent: (c) => `needs the accent: ${c}`,
    rvAccNote: 'Accuracy = correct ÷ (correct + errors). Missing accents count as errors.',
    rvAccNoteQc: 'Accuracy = correct ÷ (correct + errors). Quebec typography: the space before ? ! : ; is optional.',
    rvScoreExplain: 'Speed × accuracy²: accuracy weighs more than speed.',
    rvPracticeNote: 'Practice score only, not an official exam grade.',
    rvNo_acc: (a) => `Accuracy ${a}%: the ranking needs ${LB.MIN_ACC}%. Saved in your best scores only.`,
    rvZero: 'Nothing was typed this time, so there is no score.',
    rvNew: 'New exercise', rvSwitch: 'Switch mode',
    rvDetail: 'keep in mind', rvYours: 'Your answer', rvRight: 'The answer was', rvNoAns: 'No answer',
    rvNo_empty: 'Nothing typed, so this run is not ranked.',
    rvNo_speed: 'Over 130 WPM looks automated, so this run is discarded and not ranked.',
    rvNo_short: 'Runs under 30 seconds or 60 characters do not count for the ranking.',
    rvNo_suspect: 'This run included a very large single input, so it is not ranked.',
    lbEyebrow: 'Weekly Top 20', lbSample: 'example', lbLevelPick: 'Ranking level', lbEmptyLvl: 'No scores at this level yet this week.',
    lbNoPrize: 'Practice ranking, no prizes. “Example” rows are samples.', lbLocal: 'Saved on this device only.',
    lbRulesMin: (a) => `To enter: ${a}% accuracy, 30 s and 60 characters. One ranking per practice language and level.`, lbYou: 'you', lbNick: 'Nickname',
    lbReset: (d, h) => `Resets Monday 00:00 Eastern Time · in ${d} d ${h} h`,
    lbPrize1: '#1 of the week receives the Plume Training Kit for free.',
    lbPrize10: '#2 to #10 receive a 30% discount code.',
    lbDemo: 'Demo mode: sample entries. Your email stays on this device.',
    lbSeeAll: 'See the full Top 20',
    lbSoon: 'Public ranking: coming soon.', lbSeeMine: 'See my best scores', lbMineLocal: 'Your best scores are saved on this device only.',
    lbQualify10: (k) => `You are #${k} this week: Top 10!`, lbQualify20: (k) => `You are #${k} this week: you can publish your score.`,
    lbOut: 'Not in the weekly Top 20 yet. Keep practising.',
    lbNickLabel: 'Public nickname', lbNickHint: '3 to 16 characters: letters, numbers, spaces, . _ -',

    lbSubmit: 'Publish my score', lbDone: (k) => `Published! You are #${k} this week.`,
    lbErr: { acc: 'This run cannot enter the ranking.', 'nick-len': 'The nickname needs 3 to 16 characters.', 'nick-chars': 'Use only letters, numbers, spaces and . _ -', 'nick-bad': 'Please choose another nickname.',
             email: 'That email does not look right.', speed: 'This run cannot be ranked.', short: 'This run cannot be ranked.', suspect: 'This run cannot be ranked.', empty: 'This run cannot be ranked.', other: 'Something went wrong. Try again.' },
    kitEyebrow: 'Training kit · Life and Gently', kitTitle: 'Plume Training Kit',
    kitText: 'A calm, step-by-step method to write better in French: order your ideas, link your sentences, develop a topic.',
    kitShort: 'Write more clearly in French: order your ideas, link your sentences and develop a topic.',
    kitLead: 'To keep building on what you just wrote:',
    kitPoints: ['Put your ideas in order before you write', 'Link sentences with connectors that make sense', 'Develop a topic in clear, well-built paragraphs'],
    kitCta: 'See the Plume Training Kit', kitNotify: 'Notify me when it is out', kitPrep: 'In preparation', kitPrepNote: 'Link coming soon.', kitFine: 'PDF for tablet and print',
    adLabel: 'Advertisement', adReserved: 'Space reserved for Google AdSense',
    boardBusy: 'Finish or stop the exercise to open the ranking.',
    m2eyebrow: 'Module II · 60 s + 4 min', m2title: 'Written Expression',
    m2intro: 'Train to write without freezing up. You get 60 s to note 3 ideas, then 4 min to write the introduction and first argument using your two connectors. This is the first stage of a longer text: you don’t need to finish the whole task.',
    m2introLetter: 'Train to write without freezing up. You get 60 s to note 3 ideas, then 4 min to write the message, email or letter in the prompt: include what it asks for and use your two connectors where they fit.',
    m2preNote: 'The situation and connectors appear when you start.',
    m2start: 'Start planning', m2skip: 'Go to writing now', m2finish: 'Finish',
    m2phasePlan: 'Planning · 60 s', m2phaseWrite: 'Writing · 4 min', m2phaseDone: 'Done',
    m2phasePlanShort: 'Planning', m2phaseWriteShort: 'Writing',
    m2scenarioLabel: 'Situation', m2connLabel: 'Required connectors (use both)',
    m2connWhy: 'One to develop your idea, one to contrast or close it. Tap each one for an example.',
    m2connModeLabel: 'Connectors', m2modeRandom: 'Surprise', m2modePick: 'Choose',
    m2modeHintRandom: 'Two connectors for your level, drawn like in the exam.', m2modeHintPick: 'Pick the two you want to master. They stay picked for next time.',
    m2pickDev: 'To develop', m2pickTurn: 'To contrast or close',
    m2notesLabel: 'Quick notes: 3 key ideas', m2notesLocked: 'Your notes (locked)',
    m2notesPh: '1. …   2. …   3. …', m2editorLabel: 'Introduction and first argument', m2editorLabelLetter: 'Your message', m2editorPh: 'Start writing here…',
    m2resWords: 'Words', m2resConn: 'Connectors', m2resReact: 'Reaction time', m2resTime: 'Writing time',
    m2used: 'used', m2missing: 'missing', m2noAccent: 'accent missing', m2next: 'New situation',
    m2goalMet: 'Word goal reached', m2goalShort: (n) => `${n} words short of the goal`,
    m2draftLabel: 'Your text', m2draftEmpty: 'You did not write anything this time.',
    m2copy: 'Copy text', m2copied: 'Copied', m2copyFail: 'Copying is blocked here: the text is now selected, copy it from your device menu.',
    m2legend: 'Highlighted: connectors you used. Dotted underline: worth a second look.',
    m2reviewLabel: 'Keep in mind', m2reviewNone: 'No remarks on accents, capitals or connectors. Well done!',
    m2obsConn: (pairs) => `This connector takes an accent: ${pairs}.`,
    m2obsConnOk: (list) => `Good use of ${list} in your text.`,
    m2obsAccent: (pairs) => `These common words take an accent: ${pairs}.`,
    m2obsCap: (pairs) => `A new sentence starts with a capital letter: ${pairs}.`,
    m2obsCtx: (list) => `${list} counts as a connector only at the start of a sentence, after a comma or right after “et”.`,
    m2coLabel: 'Feedback on your text', m2coGood: 'What went well:', m2coNext: 'Next time:',
    m2coGoodAll: (n) => `You reached the ${n}-word goal and used both connectors: that is the whole task.`,
    m2coGoodGoal: (n) => `You reached the ${n}-word goal.`,
    m2coGoodConn: 'You used both connectors in your text.',
    m2coGoodOne: (w) => `You used ${w} in your text.`,
    m2coGoodSent: 'Your sentences are clear and have a good length.',
    m2coGoodTry: 'You put your ideas into words against the clock, and that is the hardest part.',
    m2coShort: (n) => `You were ${n} words short. Add an example or a detail to develop one of your ideas.`,
    m2coConn: (w) => `Include ${w}: it was one of your two connectors. Before writing, tap its chip to see an example.`,
    m2coNoPunct: 'Your text has no period. Split your ideas into sentences that end with a period.',
    m2coLong: (n) => `Your longest sentence has ${n} words. Split it in two with a period so it is easier to follow.`,
    m2coGreet: (ex) => `A message usually opens with a greeting, such as ${ex}.`,
    m2coClose: (ex) => `End your message with a closing, such as ${ex}.`,
    m2coRepeat: (w, n) => `You used ${w} ${n} times. Try a synonym or a pronoun to vary it.`,
    m2coNone: 'Nothing to fix on these points. Next time, try a new situation or the next level.',
    m2grLabel: 'Grammar to check:',
    m2grNote: 'Automatic suggestions based on common mistakes. They can be wrong: take them as hints, not as a full correction.',
    m2gr_enI: (f) => `Check ${f}. In English, the pronoun I is always a capital letter: I think, I’m.`,
    m2gr_en3s: (f) => `Check ${f}. With he, she or it, the present verb usually takes -s: she works, he has, it doesn’t.`,
    m2gr_enAn: (f) => `Check ${f}. Before a vowel sound, English uses an: an idea, an hour.`,
    m2gr_enDid: (f) => `Check ${f}. After didn’t, the verb goes back to its base form: I didn’t go, she didn’t see.`,
    m2gr_enModal: (f) => `Check ${f}. After can, should, must or will, the verb comes without to: I can go, you should try.`,
    m2gr_enPeople: (f) => `Check ${f}. People is plural: people are, people were, people have.`,
    m2gr_esGen: (f) => `Check ${f}. Look at the noun’s gender: words in -ción and -dad are feminine (la ciudad), with exceptions such as el problema, el día, la mano, la foto.`,
    m2gr_esGente: (f) => `Check ${f}. Gente is singular in Spanish: la gente dice, la gente piensa.`,
    m2gr_esHabia: (f) => `Check ${f}. When it means "there were", haber stays singular: había muchas personas, hubo dos problemas.`,
    m2gr_esDel: (f) => `Check ${f}. A + el becomes al, and de + el becomes del: voy al cine, la casa del barrio. If el is the pronoun, it takes an accent: a él.`,
    m2gr_esDeque: (f) => `Check ${f}. After creer, pensar or decir, use que without de: creo que, pienso que.`,
    m2gr_esSi: (f) => `Check ${f}. After si, Spanish does not use the conditional: si tuviera tiempo, iría.`,
    m2gr_frElis: (f) => `Check ${f}. Before a vowel, je, le, la, de, ne and que drop their vowel: j’ai, l’école, qu’il, s’il.`,
    m2gr_frNe: (f) => `Check ${f}. In written French, the negation has two parts: je ne sais pas, ce n’est pas, il n’y a pas.`,
    m2gr_frIls: (f) => `Check ${f}. With ils or elles, the present verb ends in -ent: ils parlent, elles aiment.`,
    m2gr_frAux: (f) => `Check ${f}. Movement verbs such as aller, venir, arriver, partir and rester take être in the passé composé: je suis allé, elle est venue.`,
    m2gr_frSi: (f) => `Check ${f}. After si, French uses the imparfait, not the conditional: si j’avais le temps, je viendrais.`,
    m2gr_frBon: (f) => `Check ${f}. Plus bon becomes meilleur, and plus bien becomes mieux: c’est meilleur, ça va mieux.`,
    m2exLabel: 'Example', m2exHint: 'Tap to see a one-line example',
    m2reactNote: (s) => `Time to first key: ${s} s.`,
    say2: {
      ready: 'Ready when you are.',
      plan: 'Sketch three ideas. The notes lock at 0:00.',
      locked: 'Notes locked. Now write.',
      write: 'Writing time. Introduction first, then your first argument.',
      writeLetter: 'Writing time. Include everything the prompt asks for.',
      critical: 'Last 20 seconds! Wrap up your sentence.',
      found: 'Connector spotted. Nice.',
      paste: 'No copy and paste here. Type it.',
      timeup: 'Time! The page is locked.',
      win: 'Goal reached with both connectors. Excellent!',
      close: 'Good draft. Check the goal and the connectors below.',
      empty: 'Nothing written this time. Try again?'
    },
    m3eyebrow: 'Module III · 3 minutes', m3title: 'Speed Reading',
    m3intro: 'Train quick reading comprehension: read a short text and answer 3 questions in 3 minutes. At the end you see the right answers and why. The texts describe fictional situations created for practice.',
    m3preNote: '3 questions · strict 3-minute clock',
    m3start: 'Start reading', m3submit: 'Submit answers', m3answered: (n) => `${n}/3 answered`, m3again: 'Read another text', m3againSame: 'Try again (options reshuffled)',
    m3resScore: 'Correct answers', m3resTime: 'Time used', m3resBlank: 'Unanswered',
    say3: {
      ready: 'Take a breath. Ready when you are.',
      read: 'Read first, then tap your answers.',
      critical: 'Last 20 seconds! Tap your answers.',
      timeup: 'Time! Your answers were submitted.',
      win: 'Excellent reading. Well done!',
      low: 'A demanding text. Read the explanations and try another one.'
    },
    say: {
      ready: 'Tap the box and type. The clock starts on your first letter.',
      typing: 'Steady ink. Watch the accents.',
      critical: 'Last 20 seconds! Keep going.',
      paste: 'No pasting here. Type it.',
      accent: 'An accent is missing there. Try the French keys below.',
      space: 'French needs a space before ? ! : and ;',
      timeup: 'Time! The page is locked.',
      done: 'Text finished before the bell. Bravo.',
      atEnd: 'You reached the end. Fix what is red, or tap Finish.',
      nearMax: 'Too many extra letters: delete some before going on.',
      victory: 'Into your personal top 10. Excellent!',
      record: 'New personal record! Excellent!',
      flagged: 'Over 130 WPM looks automated, so this run is not saved.',
      plain: 'Good effort. Another round?',
      empty: 'Nothing typed this time. Shall we try again?'
    },
    noteTop: (rank) => `This run is #${rank} in your best scores on this device.`,
    noteOut: 'Not in your top 10 yet.',
    flagMsg: 'Speed above 130 WPM. Scores this fast are discarded by the anti-cheat rule.',
    formula: (w, a) => `${w} WPM × (${a} / 100)²`,
    emptyBoard: 'No runs saved yet. Finish a sprint to see it here.',
    thRank: '#', thScore: 'Score', thWpm: 'WPM', thAcc: 'Acc.', thDate: 'Date',
    tagline: 'Write with rhythm. Improvise with ease.',
    boardEyebrow: 'Weekly Top 20',
    boardTitleLang: (n) => `${n} ranking`,
    boardSoon: 'The public weekly leaderboard arrives in Iteration 3. For now, these are your best scores saved on this device.',
    rulesTitle: 'Leaderboard rules',
    rules: [
      'Weekly Top 20 for each level (A1 to Advanced), reset every Monday at 00:00 Eastern Time. No sign-up needed. Only the Typing Sprint is ranked.',
      'To enter the ranking a run needs at least 90% accuracy, 30 seconds and 60 characters.',
      'For now this is a practice ranking with no prizes. Rows tagged “example” are samples, not real people.',
      'Paste is blocked in every exercise box. Runs above 130 WPM or with a very large single input are discarded.'
    ],
    soonEyebrow2: 'Module II · coming in Iteration 2', soonTitle2: 'Written Expression',
    soonText2: '60 seconds to plan three ideas, then 4 minutes to write an introduction using two French connectors drawn at random.',
    soonEyebrow3: 'Module III · coming in Iteration 2', soonTitle3: 'Speed Reading',
    soonText3: 'A French text beside three multiple-choice questions, against a strict 3-minute clock.'
  },
  es: {
    board: 'Ranking semanal', tab1: 'Sprint de tipeo', tab2: 'Expresión escrita', tab3: 'Lectura exprés', soon: 'Pronto',
    audioOn: 'Audio de examen: activado', audioOff: 'Audio de examen: desactivado', audioShortOn: 'Audio: sí', audioShortOff: 'Audio: no',
    boardShort: 'Ranking', tab1s: 'Sprint', tab2s: 'Expresión', tab3s: 'Lectura', langLabel: 'Idioma de la interfaz', tabsLabel: 'Modos de práctica',
    m1eyebrow: 'Módulo I · 2 minutos', m1title: 'Sprint de tipeo y acentos',
    m1intro: 'Entrena velocidad y precisión al teclado: copia el texto en francés en 2 minutos. Cuentan las tildes y las mayúsculas, y el reloj empieza con tu primera letra.',
    time: 'Tiempo', wpm: 'PPM', acc: 'Precisión', score: 'Puntaje',
    eAccent: 'Tildes', eSpace: 'Aviso · espacio antes de ? ! : ;', eSpaceQc: 'Espacio antes de ? ! : ; opcional', eOther: 'Otros',
    m1formulaNote: 'La precisión pesa más que la velocidad.',
    qcLabel: 'Tipografía de Quebec', qcHint: 'Tipografía de Quebec: el espacio antes de ? ! : ; es opcional. Toca para cambiar.', qcOffHint: 'Tipografía de Francia: si falta el espacio antes de ? ! : ; solo se muestra un aviso. Toca para usar la tipografía de Quebec.',
    keysLabel: 'Teclas francesas', keysHint: 'Se insertan en el cursor', fieldLabel: 'Tu copia', placeholder: 'Toca aquí y empieza a escribir…',
    start: 'Empezar', restart: 'Reiniciar', finishRun: 'Terminar', next: 'Otro texto', again: 'Intentar de nuevo', myBests: 'Mis mejores puntajes',
    resultsTitle: 'Resultado del sprint', progress: 'Texto completado',
    backSprint: 'Volver al Sprint de tipeo', close: 'Cerrar', copy: 'Copiar', copied: 'Copiado',
    contact: 'Contacto:',
    lvlLabel: 'Nivel', lvlAll: 'Todos', lvlC1: 'Avanzado', rvLevel: 'Nivel',
    plangLabel: 'Practicar', plangAria: 'Idioma de práctica', fbAria: 'Opinión', shiftAria: 'Mayúsculas', m2sbHint: 'Toca para ver la situación completa', plangBusy: 'Termina o reinicia la prueba actual para cambiar el idioma de práctica.',
    lvlFallback: (l) => `Aún no hay ejercicios ${l} aquí. Se muestran todos los niveles.`,
    lvlNoBank: 'Aún no hay ejercicios en este modo.',
    lvlBusy: 'Termina o reinicia la prueba actual para cambiar de nivel.',
    wAria: 'Bienvenida', wHello: 'Te damos la bienvenida a', wBeta: 'Beta pública · Versión de prueba', wGuide: 'Guía', wGuideAria: 'Abrir la guía de bienvenida',
    wIntro: 'Práctica ágil de expresión escrita y lectura en francés, inglés y español (A1–C1), pensada para ganar ritmo y soltura en exámenes, trabajo y vida cotidiana.',
    wStep1: '1. Elige el idioma que quieres practicar', wStep2: '2. Elige tu nivel actual', wStart: 'Empezar a practicar →',
    wTest: (fb) => `Beta abierta: después de practicar unos minutos, cuéntanos tu opinión con el botón ${fb} al pie de la página. Nos ayuda a mejorar.`,
    fbOpen: 'Dar mi opinión', fbIntro: 'Cuéntanos qué mejorar o reporta un error. Toma 1 minuto.', fbNote: 'Abre un formulario breve en otra pestaña. El email es opcional.',
    privacyLink: 'Privacidad', termsLink: 'Términos',
    nudgeQ: '¿Cómo te fue? Cuéntanos en 1 minuto.', nudgeYes: 'Dar mi opinión', nudgeNo: 'Ahora no',
    goQ: '¿Seguimos practicando?', goYes: 'Sí, vamos', goNo: 'No, por hoy está bien', goNext: 'Sigue:', goBye: 'Buen trabajo. Hasta la próxima.',
    legal: 'Plume & Chrono es una herramienta de entrenamiento independiente. No está afiliada ni avalada por la CCIP (Cámara de Comercio de París Île-de-France), France Éducation international ni IRCC. Los puntajes son orientativos y no predicen resultados de exámenes oficiales.',
    words: 'palabras',
    rvEyebrow: 'Resultados',
    rvReason: { time: 'Se acabó el tiempo.', complete: 'Terminaste todo el texto.', manual: 'Enviado antes de que terminara el reloj.' },
    rvFormula: (w, a, s) => `${w} PPM × (${a} / 100)² = ${s}`,
    rvFixTitle: 'A tener en cuenta', rvFixLead: 'Presta atención a estas palabras la próxima vez.', fixMissing: 'palabra omitida', fixCase: 'mayúscula o minúscula', fixPunct: 'puntuación o espacios', fixSpell: 'revisa la ortografía',
    fixAccent: (c) => `lleva acento: ${c}`,
    rvAccNote: 'Precisión = correctos ÷ (correctos + errores). Las tildes que faltan cuentan como error.',
    rvAccNoteQc: 'Precisión = correctos ÷ (correctos + errores). Tipografía de Quebec: el espacio antes de ? ! : ; es opcional.',
    rvScoreExplain: 'Velocidad × precisión²: la precisión pesa más que la velocidad.',
    rvPracticeNote: 'Puntaje de práctica, no una nota de examen oficial.',
    rvNo_acc: (a) => `Precisión ${a} %: el ranking pide ${LB.MIN_ACC} %. Se guarda solo en tus mejores puntajes.`,
    rvZero: 'No escribiste nada esta vez, así que no hay puntaje.',
    rvNew: 'Otro ejercicio', rvSwitch: 'Cambiar de modo',
    rvDetail: 'a tener en cuenta', rvYours: 'Tu respuesta', rvRight: 'La respuesta era', rvNoAns: 'Sin respuesta',
    rvNo_empty: 'No escribiste nada, así que este intento no entra al ranking.',
    rvNo_speed: 'Más de 130 PPM parece automático: este intento se descarta y no entra al ranking.',
    rvNo_short: 'Los intentos de menos de 30 segundos o 60 caracteres no cuentan para el ranking.',
    rvNo_suspect: 'Este intento tuvo una entrada muy grande de una sola vez, así que no entra al ranking.',
    lbEyebrow: 'Top 20 semanal', lbSample: 'ejemplo', lbLevelPick: 'Nivel del ranking', lbEmptyLvl: 'Todavía no hay puntajes en este nivel esta semana.',
    lbNoPrize: 'Ranking de práctica, sin premios. Las filas «ejemplo» son de muestra.', lbLocal: 'Se guarda solo en este dispositivo.',
    lbRulesMin: (a) => `Para entrar: ${a} % de precisión, 30 s y 60 caracteres. Un ranking por idioma de práctica y nivel.`, lbYou: 'tú', lbNick: 'Apodo',
    lbReset: (d, h) => `Se reinicia el lunes a las 00:00 hora del Este · en ${d} d ${h} h`,
    lbPrize1: 'El puesto #1 de la semana recibe gratis el Plume Training Kit.',
    lbPrize10: 'Del #2 al #10 reciben un código de descuento del 30%.',
    lbDemo: 'Modo demo: entradas de muestra. Tu email queda en este dispositivo.',
    lbSeeAll: 'Ver el Top 20 completo',
    lbSoon: 'Ranking público: próximamente.', lbSeeMine: 'Ver mis mejores puntajes', lbMineLocal: 'Tus mejores puntajes se guardan solo en este dispositivo.',
    lbQualify10: (k) => `Estás en el puesto #${k} de la semana: ¡Top 10!`, lbQualify20: (k) => `Estás en el puesto #${k} de la semana: puedes publicar tu puntaje.`,
    lbOut: 'Todavía no entras al Top 20 semanal de este nivel. Sigue practicando.',
    lbNickLabel: 'Apodo público', lbNickHint: 'De 3 a 16 caracteres: letras, números, espacios, . _ -',

    lbSubmit: 'Publicar mi puntaje', lbDone: (k) => `¡Publicado! Estás en el puesto #${k} de la semana.`,
    lbErr: { acc: 'Este intento no puede entrar al ranking.', 'nick-len': 'El apodo necesita entre 3 y 16 caracteres.', 'nick-chars': 'Usa solo letras, números, espacios y . _ -', 'nick-bad': 'Elige otro apodo, por favor.',
             email: 'Ese email no parece correcto.', speed: 'Este intento no puede entrar al ranking.', short: 'Este intento no puede entrar al ranking.', suspect: 'Este intento no puede entrar al ranking.', empty: 'Este intento no puede entrar al ranking.', other: 'Algo salió mal. Inténtalo de nuevo.' },
    kitEyebrow: 'Kit de entrenamiento · Life and Gently', kitTitle: 'Plume Training Kit',
    kitText: 'Un método sereno, paso a paso, para escribir mejor en francés: ordena tus ideas, conecta tus frases, desarrolla un tema.',
    kitShort: 'Escribe con más claridad en francés: ordena tus ideas, conecta tus frases y desarrolla un tema.',
    kitLead: 'Para seguir trabajando sobre lo que acabas de escribir:',
    kitPoints: ['Ordenar tus ideas antes de escribir', 'Conectar frases con conectores que tengan sentido', 'Desarrollar un tema en párrafos claros y bien armados'],
    kitCta: 'Ver el Plume Training Kit', kitNotify: 'Avisarme cuando salga', kitPrep: 'En preparación', kitPrepNote: 'Enlace muy pronto.', kitFine: 'PDF para tablet e impresión',
    adLabel: 'Publicidad', adReserved: 'Espacio reservado para Google AdSense',
    boardBusy: 'Termina o detén el ejercicio para abrir el ranking.',
    m2eyebrow: 'Módulo II · 60 s + 4 min', m2title: 'Expresión escrita',
    m2intro: 'Entrena a escribir sin bloquearte. Tienes 60 s para anotar 3 ideas y 4 min para redactar la introducción y el primer argumento con tus dos conectores. Es la primera etapa de un texto más largo: no hace falta completar toda la tarea.',
    m2introLetter: 'Entrena a escribir sin bloquearte. Tienes 60 s para anotar 3 ideas y 4 min para redactar el mensaje, correo o carta que pide la consigna: incluye lo que te pide y usa tus dos conectores donde encajen.',
    m2preNote: 'La situación y los conectores aparecen al empezar.',
    m2start: 'Empezar planificación', m2skip: 'Pasar a redactar ya', m2finish: 'Terminar',
    m2phasePlan: 'Planificación · 60 s', m2phaseWrite: 'Redacción · 4 min', m2phaseDone: 'Terminado',
    m2phasePlanShort: 'Planificación', m2phaseWriteShort: 'Redacción',
    m2scenarioLabel: 'Situación', m2connLabel: 'Conectores obligatorios (usa los dos)',
    m2connWhy: 'Uno para desarrollar tu idea y otro para contrastarla o cerrarla. Toca cada uno para ver un ejemplo.',
    m2connModeLabel: 'Conectores', m2modeRandom: 'Sorpresa', m2modePick: 'Elegir',
    m2modeHintRandom: 'Dos conectores de tu nivel, sorteados como en el examen.', m2modeHintPick: 'Elige los dos que quieres dominar. Quedan elegidos para la próxima vez.',
    m2pickDev: 'Para desarrollar', m2pickTurn: 'Para contrastar o cerrar',
    m2notesLabel: 'Bloc rápido: 3 ideas clave', m2notesLocked: 'Tus notas (bloqueadas)',
    m2notesPh: '1. …   2. …   3. …', m2editorLabel: 'Introducción y primer argumento', m2editorLabelLetter: 'Tu mensaje', m2editorPh: 'Empieza a escribir aquí…',
    m2resWords: 'Palabras', m2resConn: 'Conectores', m2resReact: 'Tiempo de reacción', m2resTime: 'Tiempo de redacción',
    m2used: 'usado', m2missing: 'falta', m2noAccent: 'falta la tilde', m2next: 'Otra situación',
    m2goalMet: 'Meta de palabras alcanzada', m2goalShort: (n) => `Faltaron ${n} palabras para la meta`,
    m2draftLabel: 'Tu texto', m2draftEmpty: 'Esta vez no escribiste nada.',
    m2copy: 'Copiar texto', m2copied: 'Copiado', m2copyFail: 'El portapapeles está bloqueado: el texto quedó seleccionado para que lo copies desde el menú del dispositivo.',
    m2legend: 'Resaltado: conectores usados. Subrayado punteado: para revisar.',
    m2reviewLabel: 'A tener en cuenta', m2reviewNone: 'Sin observaciones sobre tildes, mayúsculas ni conectores. ¡Bien hecho!',
    m2obsConn: (pairs) => `Este conector lleva tilde: ${pairs}.`,
    m2obsConnOk: (list) => `Buen uso de ${list} en tu texto.`,
    m2obsAccent: (pairs) => `Estas palabras frecuentes llevan tilde: ${pairs}.`,
    m2obsCap: (pairs) => `Una oración nueva empieza con mayúscula: ${pairs}.`,
    m2obsCtx: (list) => `${list} cuenta como conector solo al inicio de una oración, después de una coma o justo después de «et».`,
    m2coLabel: 'Devolución sobre tu texto', m2coGood: 'Lo que salió bien:', m2coNext: 'Para la próxima:',
    m2coGoodAll: (n) => `Llegaste a la meta de ${n} palabras y usaste los dos conectores: es la tarea completa.`,
    m2coGoodGoal: (n) => `Llegaste a la meta de ${n} palabras.`,
    m2coGoodConn: 'Usaste los dos conectores en tu texto.',
    m2coGoodOne: (w) => `Usaste ${w} en tu texto.`,
    m2coGoodSent: 'Tus oraciones son claras y tienen buen largo.',
    m2coGoodTry: 'Pusiste tus ideas en palabras contra el reloj, y eso es lo más difícil.',
    m2coShort: (n) => `Te faltaron ${n} palabras. Agrega un ejemplo o un detalle para desarrollar una de tus ideas.`,
    m2coConn: (w) => `Incluye ${w}: era uno de tus dos conectores. Antes de escribir, toca su etiqueta para ver un ejemplo.`,
    m2coNoPunct: 'Tu texto no tiene ningún punto. Separa tus ideas en oraciones que terminen con punto.',
    m2coLong: (n) => `Tu oración más larga tiene ${n} palabras. Divídela en dos con un punto para que se lea mejor.`,
    m2coGreet: (ex) => `Un mensaje suele empezar con un saludo, como ${ex}.`,
    m2coClose: (ex) => `Termina tu mensaje con una despedida, como ${ex}.`,
    m2coRepeat: (w, n) => `Usaste ${w} ${n} veces. Prueba con un sinónimo o un pronombre para variar.`,
    m2coNone: 'Nada que corregir en estos puntos. La próxima vez, prueba una situación nueva o el nivel siguiente.',
    m2grLabel: 'Gramática para revisar:',
    m2grNote: 'Sugerencias automáticas basadas en errores frecuentes. Pueden equivocarse: tómalas como pistas, no como una corrección completa.',
    m2gr_enI: (f) => `Revisa ${f}. En inglés, el pronombre I va siempre en mayúscula: I think, I’m.`,
    m2gr_en3s: (f) => `Revisa ${f}. Con he, she o it, el verbo en presente suele llevar -s: she works, he has, it doesn’t.`,
    m2gr_enAn: (f) => `Revisa ${f}. Antes de un sonido vocálico, el inglés usa an: an idea, an hour.`,
    m2gr_enDid: (f) => `Revisa ${f}. Después de didn’t, el verbo vuelve a su forma base: I didn’t go, she didn’t see.`,
    m2gr_enModal: (f) => `Revisa ${f}. Después de can, should, must o will, el verbo va sin to: I can go, you should try.`,
    m2gr_enPeople: (f) => `Revisa ${f}. People es plural: people are, people were, people have.`,
    m2gr_esGen: (f) => `Revisa ${f}. Mira el género del sustantivo: las palabras en -ción y -dad son femeninas (la ciudad), y hay excepciones como el problema, el día, la mano, la foto.`,
    m2gr_esGente: (f) => `Revisa ${f}. Gente es singular: la gente dice, la gente piensa.`,
    m2gr_esHabia: (f) => `Revisa ${f}. Cuando indica que algo existe, haber va en singular: había muchas personas, hubo dos problemas.`,
    m2gr_esDel: (f) => `Revisa ${f}. A + el se une en al, y de + el en del: voy al cine, la casa del barrio. Si el es pronombre, lleva tilde: a él.`,
    m2gr_esDeque: (f) => `Revisa ${f}. Después de creer, pensar o decir, va que sin de: creo que, pienso que.`,
    m2gr_esSi: (f) => `Revisa ${f}. Después de si no se usa el condicional: si tuviera tiempo, iría.`,
    m2gr_frElis: (f) => `Revisa ${f}. Antes de vocal, je, le, la, de, ne y que pierden su vocal: j’ai, l’école, qu’il, s’il.`,
    m2gr_frNe: (f) => `Revisa ${f}. En francés escrito, la negación tiene dos partes: je ne sais pas, ce n’est pas, il n’y a pas.`,
    m2gr_frIls: (f) => `Revisa ${f}. Con ils o elles, el verbo en presente termina en -ent: ils parlent, elles aiment.`,
    m2gr_frAux: (f) => `Revisa ${f}. Los verbos de movimiento como aller, venir, arriver, partir y rester usan être en el passé composé: je suis allé, elle est venue.`,
    m2gr_frSi: (f) => `Revisa ${f}. Después de si, el francés usa el imparfait, no el condicional: si j’avais le temps, je viendrais.`,
    m2gr_frBon: (f) => `Revisa ${f}. Plus bon pasa a ser meilleur, y plus bien pasa a ser mieux: c’est meilleur, ça va mieux.`,
    m2exLabel: 'Ejemplo', m2exHint: 'Toca para ver un ejemplo de una línea',
    m2reactNote: (s) => `Tiempo hasta la primera tecla: ${s} s.`,
    say2: {
      ready: 'Cuando quieras.',
      plan: 'Esboza tres ideas. Las notas se bloquean en 0:00.',
      locked: 'Notas bloqueadas. Ahora redacta.',
      write: 'A redactar. Primero la introducción, después tu primer argumento.',
      writeLetter: 'A redactar. Incluye todo lo que pide la consigna.',
      critical: '¡Últimos 20 segundos! Cierra la frase.',
      found: 'Conector detectado. Muy bien.',
      paste: 'Aquí no se puede pegar texto. Escríbelo.',
      timeup: '¡Tiempo! La hoja quedó bloqueada.',
      win: 'Meta alcanzada con los dos conectores. ¡Excelente!',
      close: 'Buen borrador. Revisa la meta y los conectores abajo.',
      empty: 'No escribiste nada esta vez. ¿Probamos de nuevo?'
    },
    m3eyebrow: 'Módulo III · 3 minutos', m3title: 'Lectura exprés',
    m3intro: 'Entrena la comprensión rápida: lee un texto breve y responde 3 preguntas en 3 minutos. Al final ves las respuestas correctas y por qué. Los textos describen situaciones ficticias creadas para practicar.',
    m3preNote: '3 preguntas · reloj estricto de 3 minutos',
    m3start: 'Empezar a leer', m3submit: 'Enviar respuestas', m3answered: (n) => `${n}/3 respondidas`, m3again: 'Leer otro texto', m3againSame: 'Intentar de nuevo (opciones mezcladas)',
    m3resScore: 'Respuestas correctas', m3resTime: 'Tiempo usado', m3resBlank: 'Sin responder',
    say3: {
      ready: 'Respira hondo. Cuando quieras.',
      read: 'Primero lee, después toca tus respuestas.',
      critical: '¡Últimos 20 segundos! Toca tus respuestas.',
      timeup: '¡Tiempo! Se enviaron tus respuestas.',
      win: 'Excelente lectura. ¡Muy bien!',
      low: 'Un texto exigente. Mira las explicaciones y prueba otro.'
    },
    say: {
      ready: 'Toca el cuadro y escribe. El reloj empieza con tu primera letra.',
      typing: 'Pulso firme. Ojo con las tildes.',
      critical: '¡Últimos 20 segundos! Sigue.',
      paste: 'Aquí no se puede pegar. Escríbelo.',
      accent: 'Ahí falta una tilde. Usa las teclas francesas de abajo.',
      space: 'Aviso: en la tipografía de Francia va un espacio antes de ? ! : y ;',
      timeup: '¡Tiempo! La hoja quedó bloqueada.',
      done: 'Terminaste el texto antes de la campana. Bravo.',
      atEnd: 'Llegaste al final. Corrige lo que está en rojo o toca Terminar.',
      nearMax: 'Sobran letras: borra algunas antes de seguir.',
      victory: 'Entraste en tu top 10 personal. ¡Excelente!',
      record: '¡Nuevo récord personal! ¡Excelente!',
      flagged: 'Más de 130 PPM parece automático: este intento no se guarda.',
      plain: 'Buen intento. ¿Otra ronda?',
      empty: 'No escribiste nada esta vez. ¿Probamos de nuevo?'
    },
    noteTop: (rank) => `Este intento es el #${rank} de tus mejores puntajes en este dispositivo.`,
    noteOut: 'Todavía no entra en tu top 10.',
    flagMsg: 'Velocidad mayor a 130 PPM. La regla anti-trampas descarta puntajes así de rápidos.',
    formula: (w, a) => `${w} PPM × (${a} / 100)²`,
    emptyBoard: 'Todavía no hay intentos guardados. Termina un sprint para verlo aquí.',
    thRank: '#', thScore: 'Puntaje', thWpm: 'PPM', thAcc: 'Prec.', thDate: 'Fecha',
    tagline: 'Escribe con ritmo. Improvisa con soltura.',
    boardEyebrow: 'Top 20 semanal',
    boardTitleLang: (n) => `Ranking de ${n.toLowerCase()}`,
    boardSoon: 'El ranking semanal público llega en la Iteración 3. Por ahora estos son tus mejores puntajes guardados en este dispositivo.',
    rulesTitle: 'Reglas del ranking',
    rules: [
      'Top 20 semanal para cada nivel (de A1 a Avanzado), que se reinicia cada lunes a las 00:00 hora del Este. No hace falta registrarse. Solo el Sprint de tipeo entra al ranking.',
      'Para entrar al ranking, un intento necesita al menos 90 % de precisión, 30 segundos y 60 caracteres.',
      'Por ahora es un ranking de práctica, sin premios. Las filas marcadas «ejemplo» son de muestra y no son personas reales.',
      'La función de pegar está bloqueada en todos los campos de ejercicio. Se descartan los intentos de más de 130 PPM o con una entrada muy grande de una sola vez.'
    ],
    soonEyebrow2: 'Módulo II · llega en la Iteración 2', soonTitle2: 'Expresión escrita',
    soonText2: '60 segundos para planear tres ideas y luego 4 minutos para escribir una introducción con dos conectores franceses sorteados.',
    soonEyebrow3: 'Módulo III · llega en la Iteración 2', soonTitle3: 'Lectura exprés',
    soonText3: 'Un texto en francés junto a tres preguntas de opción múltiple, con un reloj estricto de 3 minutos.'
  },
  fr: {
    board: 'Classement de la semaine', tab1: 'Sprint de frappe', tab2: 'Expression écrite', tab3: 'Lecture express', soon: 'Bientôt',
    audioOn: 'Son d’examen : activé', audioOff: 'Son d’examen : désactivé', audioShortOn: 'Son activé', audioShortOff: 'Son désactivé',
    boardShort: 'Classement', tab1s: 'Sprint', tab2s: 'Écriture', tab3s: 'Lecture', langLabel: 'Langue de l’interface', tabsLabel: 'Modes d’entraînement',
    m1eyebrow: 'Module I · 2 minutes', m1title: 'Sprint de frappe et accents',
    m1intro: 'Entraînez votre vitesse et votre précision au clavier : recopiez le texte en français en 2 minutes. Les accents et les majuscules comptent, et le chrono démarre à la première lettre.',
    time: 'Temps', wpm: 'MPM', acc: 'Précision', score: 'Score',
    eAccent: 'Accents', eSpace: 'Avis · espace avant ? ! : ;', eSpaceQc: 'Espace avant ? ! : ; facultative', eOther: 'Autres',
    m1formulaNote: 'La précision compte plus que la vitesse.',
    qcLabel: 'Typographie québécoise', qcHint: 'Typographie québécoise : l’espace avant ? ! : ; est facultative. Touchez pour changer.', qcOffHint: 'Typographie de France : une espace manquante avant ? ! : ; donne seulement un avis. Touchez pour passer à la typographie québécoise.',
    keysLabel: 'Touches françaises', keysHint: 'S’insèrent au curseur', fieldLabel: 'Votre copie', placeholder: 'Touchez ici et commencez à taper…',
    start: 'Commencer', restart: 'Recommencer', finishRun: 'Terminer', next: 'Nouveau texte', again: 'Réessayer', myBests: 'Mes meilleurs scores',
    resultsTitle: 'Résultat du sprint', progress: 'Texte fait',
    backSprint: 'Retour au Sprint de frappe', close: 'Fermer', copy: 'Copier', copied: 'Copié',
    contact: 'Contact :',
    lvlLabel: 'Niveau', lvlAll: 'Tous', lvlC1: 'Avancé', rvLevel: 'Niveau',
    plangLabel: 'Pratique', plangAria: 'Langue de pratique', fbAria: 'Commentaires', shiftAria: 'Majuscule', m2sbHint: 'Touchez pour voir toute la situation', plangBusy: 'Terminez ou recommencez l’exercice en cours pour changer de langue de pratique.',
    lvlFallback: (l) => `Pas encore d’exercices ${l} ici. Tous les niveaux sont affichés.`,
    lvlNoBank: 'Pas encore d’exercices dans ce mode.',
    lvlBusy: 'Terminez ou recommencez l’exercice en cours pour changer de niveau.',
    wAria: 'Bienvenue', wHello: 'Bienvenue sur', wBeta: 'Bêta publique · Version de test', wGuide: 'Guide', wGuideAria: 'Ouvrir le guide de bienvenue',
    wIntro: 'Pratique ciblée de l’expression écrite et de la lecture en français, en anglais et en espagnol (A1–C1), pensée pour gagner en rythme et en aisance aux examens, au travail et dans la vie quotidienne.',
    wStep1: '1. Choisissez la langue à pratiquer', wStep2: '2. Choisissez votre niveau actuel', wStart: 'Commencer à pratiquer →',
    wTest: (fb) => `Bêta ouverte : après quelques minutes de pratique, donnez-nous votre avis avec le bouton ${fb} en bas de la page. Cela nous aide à nous améliorer.`,
    fbOpen: 'Donner mon avis', fbIntro: 'Dites-nous quoi améliorer ou signalez un problème. Ça prend 1 minute.', fbNote: 'Ouvre un court formulaire dans un nouvel onglet. Le courriel est facultatif.',
    privacyLink: 'Confidentialité', termsLink: 'Conditions',
    nudgeQ: 'Comment ça s’est passé ? Dites-le-nous en 1 minute.', nudgeYes: 'Donner mon avis', nudgeNo: 'Pas maintenant',
    goQ: 'On continue à pratiquer ?', goYes: 'Oui, allons-y', goNo: 'Non, c’est assez pour aujourd’hui', goNext: 'Ensuite :', goBye: 'Beau travail. À la prochaine !',
    legal: 'Plume & Chrono est un outil d’entraînement indépendant. Il n’est ni affilié à la CCIP (Chambre de commerce et d’industrie de Paris Île-de-France), à France Éducation international ou à IRCC, ni approuvé par ces organismes. Les scores sont indicatifs et ne prédisent pas les résultats aux examens officiels.',
    words: 'mots',
    rvEyebrow: 'Résultats',
    rvReason: { time: 'Le temps est écoulé.', complete: 'Vous avez terminé tout le texte.', manual: 'Envoyé avant la fin du chrono.' },
    rvFormula: (w, a, s) => `${w} MPM × (${a} / 100)² = ${s}`,
    rvFixTitle: 'À garder en tête', rvFixLead: 'Faites attention à ces mots la prochaine fois.', fixMissing: 'mot oublié', fixCase: 'majuscule ou minuscule', fixPunct: 'ponctuation ou espaces', fixSpell: 'vérifiez l’orthographe',
    fixAccent: (c) => `accent à mettre : ${c}`,
    rvAccNote: 'Précision = correct ÷ (correct + erreurs). Les accents manquants comptent comme des erreurs.',
    rvAccNoteQc: 'Précision = correct ÷ (correct + erreurs). Typographie québécoise : l’espace avant ? ! : ; est facultative.',
    rvScoreExplain: 'Vitesse × précision² : la précision compte plus que la vitesse.',
    rvPracticeNote: 'Score de pratique seulement, pas une note d’examen officielle.',
    rvNo_acc: (a) => `Précision de ${a} % : le classement exige ${LB.MIN_ACC} %. Enregistré seulement dans vos meilleurs scores.`,
    rvZero: 'Rien n’a été tapé cette fois, donc il n’y a pas de score.',
    rvNew: 'Nouvel exercice', rvSwitch: 'Changer de mode',
    rvDetail: 'à garder en tête', rvYours: 'Votre réponse', rvRight: 'La réponse était', rvNoAns: 'Pas de réponse',
    rvNo_empty: 'Rien n’a été tapé, donc cet essai n’est pas classé.',
    rvNo_speed: 'Plus de 130 MPM semble automatisé : cet essai est rejeté et n’est pas classé.',
    rvNo_short: 'Les essais de moins de 30 secondes ou de 60 caractères ne comptent pas pour le classement.',
    rvNo_suspect: 'Cet essai contenait une très longue saisie d’un seul coup, donc il n’est pas classé.',
    lbEyebrow: 'Top 20 de la semaine', lbSample: 'exemple', lbLevelPick: 'Niveau du classement', lbEmptyLvl: 'Pas encore de scores à ce niveau cette semaine.',
    lbNoPrize: 'Classement de pratique, sans prix. Les lignes « exemple » sont des échantillons.', lbLocal: 'Enregistré sur cet appareil seulement.',
    lbRulesMin: (a) => `Pour y entrer : ${a} % de précision, 30 s et 60 caractères. Un classement par langue de pratique et par niveau.`, lbYou: 'vous', lbNick: 'Pseudo',
    lbReset: (d, h) => `Remise à zéro le lundi à 0 h, heure de l’Est · dans ${d} j ${h} h`,
    lbPrize1: 'Le n° 1 de la semaine reçoit gratuitement le Plume Training Kit.',
    lbPrize10: 'Les n° 2 à 10 reçoivent un code de réduction de 30 %.',
    lbDemo: 'Mode démo : entrées d’exemple. Votre courriel reste sur cet appareil.',
    lbSeeAll: 'Voir tout le Top 20',
    lbSoon: 'Classement public : bientôt.', lbSeeMine: 'Voir mes meilleurs scores', lbMineLocal: 'Vos meilleurs scores sont enregistrés sur cet appareil seulement.',
    lbQualify10: (k) => `Vous êtes n° ${k} cette semaine : Top 10 !`, lbQualify20: (k) => `Vous êtes n° ${k} cette semaine : vous pouvez publier votre score.`,
    lbOut: 'Pas encore dans le Top 20 de la semaine. Continuez à pratiquer.',
    lbNickLabel: 'Pseudo public', lbNickHint: '3 à 16 caractères : lettres, chiffres, espaces, . _ -',

    lbSubmit: 'Publier mon score', lbDone: (k) => `Publié ! Vous êtes n° ${k} cette semaine.`,
    lbErr: { acc: 'Cet essai ne peut pas entrer au classement.', 'nick-len': 'Le pseudo doit avoir de 3 à 16 caractères.', 'nick-chars': 'Utilisez seulement des lettres, des chiffres, des espaces et . _ -', 'nick-bad': 'Veuillez choisir un autre pseudo.',
             email: 'Ce courriel ne semble pas valide.', speed: 'Cet essai ne peut pas être classé.', short: 'Cet essai ne peut pas être classé.', suspect: 'Cet essai ne peut pas être classé.', empty: 'Cet essai ne peut pas être classé.', other: 'Une erreur s’est produite. Réessayez.' },
    kitEyebrow: 'Trousse d’entraînement · Life and Gently', kitTitle: 'Plume Training Kit',
    kitText: 'Une méthode calme, étape par étape, pour mieux écrire en français : ordonner vos idées, relier vos phrases, développer un sujet.',
    kitShort: 'Écrivez plus clairement en français : ordonnez vos idées, reliez vos phrases et développez un sujet.',
    kitLead: 'Pour continuer à partir de ce que vous venez d’écrire :',
    kitPoints: ['Mettre vos idées en ordre avant d’écrire', 'Relier vos phrases avec des connecteurs qui ont du sens', 'Développer un sujet en paragraphes clairs et bien construits'],
    kitCta: 'Voir le Plume Training Kit', kitNotify: 'M’avertir à sa sortie', kitPrep: 'En préparation', kitPrepNote: 'Lien bientôt disponible.', kitFine: 'PDF pour tablette et impression',
    adLabel: 'Publicité', adReserved: 'Espace réservé à Google AdSense',
    boardBusy: 'Terminez ou arrêtez l’exercice pour ouvrir le classement.',
    m2eyebrow: 'Module II · 60 s + 4 min', m2title: 'Expression écrite',
    m2intro: 'Entraînez-vous à écrire sans bloquer. Vous avez 60 s pour noter 3 idées, puis 4 min pour rédiger l’introduction et le premier argument avec vos deux connecteurs. C’est la première étape d’un texte plus long : vous n’avez pas à terminer toute la tâche.',
    m2introLetter: 'Entraînez-vous à écrire sans bloquer. Vous avez 60 s pour noter 3 idées, puis 4 min pour rédiger le message, le courriel ou la lettre demandés : incluez ce que la consigne demande et utilisez vos deux connecteurs là où ils conviennent.',
    m2preNote: 'La situation et les connecteurs s’affichent quand vous commencez.',
    m2start: 'Commencer à planifier', m2skip: 'Passer à la rédaction', m2finish: 'Terminer',
    m2phasePlan: 'Planification · 60 s', m2phaseWrite: 'Rédaction · 4 min', m2phaseDone: 'Terminé',
    m2phasePlanShort: 'Planification', m2phaseWriteShort: 'Rédaction',
    m2scenarioLabel: 'Situation', m2connLabel: 'Connecteurs obligatoires (utilisez les deux)',
    m2connWhy: 'Un pour développer votre idée, un pour nuancer ou conclure. Touchez chacun pour voir un exemple.',
    m2connModeLabel: 'Connecteurs', m2modeRandom: 'Surprise', m2modePick: 'Choisir',
    m2modeHintRandom: 'Deux connecteurs de votre niveau, tirés au hasard comme à l’examen.', m2modeHintPick: 'Choisissez les deux que vous voulez maîtriser. Ils restent choisis pour la prochaine fois.',
    m2pickDev: 'Pour développer', m2pickTurn: 'Pour nuancer ou conclure',
    m2notesLabel: 'Notes rapides : 3 idées clés', m2notesLocked: 'Vos notes (verrouillées)',
    m2notesPh: '1. …   2. …   3. …', m2editorLabel: 'Introduction et premier argument', m2editorLabelLetter: 'Votre message', m2editorPh: 'Commencez à écrire ici…',
    m2resWords: 'Mots', m2resConn: 'Connecteurs', m2resReact: 'Temps de réaction', m2resTime: 'Temps de rédaction',
    m2used: 'utilisé', m2missing: 'manquant', m2noAccent: 'accent manquant', m2next: 'Nouvelle situation',
    m2goalMet: 'Objectif de mots atteint', m2goalShort: (n) => `Il manque ${n} mots pour atteindre l’objectif`,
    m2draftLabel: 'Votre texte', m2draftEmpty: 'Vous n’avez rien écrit cette fois.',
    m2copy: 'Copier le texte', m2copied: 'Copié', m2copyFail: 'La copie est bloquée ici : le texte est maintenant sélectionné, copiez-le avec le menu de votre appareil.',
    m2legend: 'Surligné : les connecteurs utilisés. Souligné en pointillé : à revoir.',
    m2reviewLabel: 'À garder en tête', m2reviewNone: 'Aucune remarque sur les accents, les majuscules ou les connecteurs. Bravo !',
    m2obsConn: (pairs) => `Ce connecteur prend un accent : ${pairs}.`,
    m2obsConnOk: (list) => `Bonne utilisation de ${list} dans votre texte.`,
    m2obsAccent: (pairs) => `Ces mots courants prennent un accent : ${pairs}.`,
    m2obsCap: (pairs) => `Une nouvelle phrase commence par une majuscule : ${pairs}.`,
    m2obsCtx: (list) => `${list} compte comme connecteur seulement en début de phrase, après une virgule ou juste après « et ».`,
    m2coLabel: 'Retour sur votre texte', m2coGood: 'Ce qui a bien marché :', m2coNext: 'Pour la prochaine fois :',
    m2coGoodAll: (n) => `Vous avez atteint l’objectif de ${n} mots et utilisé les deux connecteurs : c’est la tâche complète.`,
    m2coGoodGoal: (n) => `Vous avez atteint l’objectif de ${n} mots.`,
    m2coGoodConn: 'Vous avez utilisé les deux connecteurs dans votre texte.',
    m2coGoodOne: (w) => `Vous avez utilisé ${w} dans votre texte.`,
    m2coGoodSent: 'Vos phrases sont claires et d’une bonne longueur.',
    m2coGoodTry: 'Vous avez mis vos idées en mots contre la montre, et c’est le plus difficile.',
    m2coShort: (n) => `Il manquait ${n} mots. Ajoutez un exemple ou un détail pour développer une de vos idées.`,
    m2coConn: (w) => `Pensez à ${w} : c’était l’un de vos deux connecteurs. Avant d’écrire, touchez son étiquette pour voir un exemple.`,
    m2coNoPunct: 'Votre texte n’a aucun point. Séparez vos idées en phrases qui se terminent par un point.',
    m2coLong: (n) => `Votre phrase la plus longue compte ${n} mots. Coupez-la en deux avec un point pour la rendre plus claire.`,
    m2coGreet: (ex) => `Un message commence en général par une salutation, comme ${ex}.`,
    m2coClose: (ex) => `Terminez votre message par une formule de fin, comme ${ex}.`,
    m2coRepeat: (w, n) => `Vous avez utilisé ${w} ${n} fois. Essayez un synonyme ou un pronom pour varier.`,
    m2coNone: 'Rien à corriger sur ces points. La prochaine fois, essayez une nouvelle situation ou le niveau suivant.',
    m2grLabel: 'Grammaire à vérifier :',
    m2grNote: 'Suggestions automatiques fondées sur des erreurs fréquentes. Elles peuvent se tromper : prenez-les comme des pistes, pas comme une correction complète.',
    m2gr_enI: (f) => `Vérifiez ${f}. En anglais, le pronom I s’écrit toujours en majuscule : I think, I’m.`,
    m2gr_en3s: (f) => `Vérifiez ${f}. Avec he, she ou it, le verbe au présent prend en général un -s : she works, he has, it doesn’t.`,
    m2gr_enAn: (f) => `Vérifiez ${f}. Devant un son voyelle, l’anglais utilise an : an idea, an hour.`,
    m2gr_enDid: (f) => `Vérifiez ${f}. Après didn’t, le verbe revient à sa forme de base : I didn’t go, she didn’t see.`,
    m2gr_enModal: (f) => `Vérifiez ${f}. Après can, should, must ou will, le verbe s’emploie sans to : I can go, you should try.`,
    m2gr_enPeople: (f) => `Vérifiez ${f}. People est un pluriel : people are, people were, people have.`,
    m2gr_esGen: (f) => `Vérifiez ${f}. Regardez le genre du nom : les mots en -ción et -dad sont féminins (la ciudad), avec des exceptions comme el problema, el día, la mano, la foto.`,
    m2gr_esGente: (f) => `Vérifiez ${f}. Gente est singulier en espagnol : la gente dice, la gente piensa.`,
    m2gr_esHabia: (f) => `Vérifiez ${f}. Au sens de « il y avait », haber reste au singulier : había muchas personas, hubo dos problemas.`,
    m2gr_esDel: (f) => `Vérifiez ${f}. A + el devient al, et de + el devient del : voy al cine, la casa del barrio. Si el est le pronom, il prend un accent : a él.`,
    m2gr_esDeque: (f) => `Vérifiez ${f}. Après creer, pensar ou decir, on met que sans de : creo que, pienso que.`,
    m2gr_esSi: (f) => `Vérifiez ${f}. Après si, l’espagnol n’emploie pas le conditionnel : si tuviera tiempo, iría.`,
    m2gr_frElis: (f) => `Vérifiez ${f}. Devant une voyelle, je, le, la, de, ne et que perdent leur voyelle : j’ai, l’école, qu’il, s’il.`,
    m2gr_frNe: (f) => `Vérifiez ${f}. À l’écrit, la négation a deux parties : je ne sais pas, ce n’est pas, il n’y a pas.`,
    m2gr_frIls: (f) => `Vérifiez ${f}. Avec ils ou elles, le verbe au présent se termine par -ent : ils parlent, elles aiment.`,
    m2gr_frAux: (f) => `Vérifiez ${f}. Les verbes de mouvement comme aller, venir, arriver, partir et rester se conjuguent avec être au passé composé : je suis allé, elle est venue.`,
    m2gr_frSi: (f) => `Vérifiez ${f}. Après si, on emploie l’imparfait, pas le conditionnel : si j’avais le temps, je viendrais.`,
    m2gr_frBon: (f) => `Vérifiez ${f}. Plus bon devient meilleur, et plus bien devient mieux : c’est meilleur, ça va mieux.`,
    m2exLabel: 'Exemple', m2exHint: 'Touchez pour voir un exemple d’une ligne',
    m2reactNote: (s) => `Temps avant la première touche : ${s} s.`,
    say2: {
      ready: 'Prêt quand vous l’êtes.',
      plan: 'Notez trois idées. Les notes se verrouillent à 0:00.',
      locked: 'Notes verrouillées. Maintenant, rédigez.',
      write: 'À vous d’écrire. D’abord l’introduction, puis votre premier argument.',
      writeLetter: 'À vous d’écrire. Incluez tout ce que la consigne demande.',
      critical: 'Dernières 20 secondes ! Terminez votre phrase.',
      found: 'Connecteur repéré. Bien joué.',
      paste: 'Pas de copier-coller ici. Tapez-le.',
      timeup: 'Temps écoulé ! La page est verrouillée.',
      win: 'Objectif atteint avec les deux connecteurs. Excellent !',
      close: 'Bon brouillon. Vérifiez l’objectif et les connecteurs ci-dessous.',
      empty: 'Rien d’écrit cette fois. On réessaie ?'
    },
    m3eyebrow: 'Module III · 3 minutes', m3title: 'Lecture express',
    m3intro: 'Entraînez la compréhension rapide : lisez un court texte et répondez à 3 questions en 3 minutes. À la fin, vous voyez les bonnes réponses et pourquoi. Les textes décrivent des situations fictives conçues pour l’entraînement.',
    m3preNote: '3 questions · chrono strict de 3 minutes',
    m3start: 'Commencer la lecture', m3submit: 'Envoyer les réponses', m3answered: (n) => `${n}/3 répondues`, m3again: 'Lire un autre texte', m3againSame: 'Réessayer (options mélangées)',
    m3resScore: 'Bonnes réponses', m3resTime: 'Temps utilisé', m3resBlank: 'Sans réponse',
    say3: {
      ready: 'Respirez. Prêt quand vous l’êtes.',
      read: 'Lisez d’abord, puis touchez vos réponses.',
      critical: 'Dernières 20 secondes ! Touchez vos réponses.',
      timeup: 'Temps écoulé ! Vos réponses ont été envoyées.',
      win: 'Excellente lecture. Bravo !',
      low: 'Un texte exigeant. Lisez les explications et essayez-en un autre.'
    },
    say: {
      ready: 'Touchez la zone et tapez. Le chrono démarre à la première lettre.',
      typing: 'Bon rythme. Attention aux accents.',
      critical: 'Dernières 20 secondes ! Continuez.',
      paste: 'Pas de collage ici. Tapez-le.',
      accent: 'Il manque un accent ici. Essayez les touches françaises ci-dessous.',
      space: 'Le français demande une espace avant ? ! : et ;',
      timeup: 'Temps écoulé ! La page est verrouillée.',
      done: 'Texte terminé avant la cloche. Bravo.',
      atEnd: 'Vous êtes à la fin. Corrigez ce qui est en rouge ou touchez Terminer.',
      nearMax: 'Trop de lettres en trop : effacez-en avant de continuer.',
      victory: 'Dans votre top 10 personnel. Excellent !',
      record: 'Nouveau record personnel ! Excellent !',
      flagged: 'Plus de 130 MPM semble automatisé : cet essai n’est pas enregistré.',
      plain: 'Bel effort. Une autre ronde ?',
      empty: 'Rien de tapé cette fois. On réessaie ?'
    },
    noteTop: (rank) => `Cet essai est n° ${rank} dans vos meilleurs scores sur cet appareil.`,
    noteOut: 'Pas encore dans votre top 10.',
    flagMsg: 'Vitesse de plus de 130 MPM. Les scores aussi rapides sont rejetés par la règle anti-triche.',
    formula: (w, a) => `${w} MPM × (${a} / 100)²`,
    emptyBoard: 'Aucun essai enregistré pour l’instant. Terminez un sprint pour le voir ici.',
    thRank: 'N°', thScore: 'Score', thWpm: 'MPM', thAcc: 'Préc.', thDate: 'Date',
    tagline: 'Écrire en rythme. Improviser sans peine.',
    boardEyebrow: 'Top 20 de la semaine',
    boardTitleLang: (n) => `Classement en ${n.toLowerCase()}`,
    boardSoon: 'Le classement public de la semaine arrive à l’itération 3. Pour l’instant, voici vos meilleurs scores enregistrés sur cet appareil.',
    rulesTitle: 'Règles du classement',
    rules: [
      'Top 20 de la semaine pour chaque niveau (de A1 à Avancé), remis à zéro chaque lundi à 0 h, heure de l’Est. Aucune inscription nécessaire. Seul le Sprint de frappe est classé.',
      'Pour entrer au classement, un essai doit avoir au moins 90 % de précision, 30 secondes et 60 caractères.',
      'Pour l’instant, c’est un classement de pratique, sans prix. Les lignes marquées « exemple » sont des échantillons, pas de vraies personnes.',
      'Le collage est bloqué dans toutes les zones d’exercice. Les essais de plus de 130 MPM ou avec une très longue saisie d’un seul coup sont rejetés.'
    ],
    soonEyebrow2: 'Module II · arrive à l’itération 2', soonTitle2: 'Expression écrite',
    soonText2: '60 secondes pour planifier trois idées, puis 4 minutes pour écrire une introduction avec deux connecteurs français tirés au hasard.',
    soonEyebrow3: 'Module III · arrive à l’itération 2', soonTitle3: 'Lecture express',
    soonText3: 'Un texte en français à côté de trois questions à choix multiples, avec un chrono strict de 3 minutes.'
  }
};

/* =================== SERVICES (shared, module-agnostic) =================== */
/* safe(): run anything that must never take the page down (audio, timers, module hooks). */
const safe = (fn, fallback) => { try { return fn(); } catch (e) { try { console.error('[P&C]', e); } catch (_) {} return fallback; } };
/* quiet(): same, but silent. Audio failures are expected on some tablets and must not spam the console. */
const quiet = (fn, fallback) => { try { return fn(); } catch (e) { return fallback; } };
const fin = (x) => (typeof x === 'number' && isFinite(x) ? x : 0);   // NaN / Infinity -> 0

/* Timers: the ONLY place that creates intervals/timeouts. Each module registers through here,
   and a tab change or a finished test calls clearAll()/stop(), so no ghost clocks survive. */
const Timers = {
  _i: new Set(), _t: new Set(),
  every(fn, ms) { const id = setInterval(() => safe(fn), ms); this._i.add(id); return id; },
  after(fn, ms) { const id = setTimeout(() => { this._t.delete(id); safe(fn); }, ms); this._t.add(id); return id; },
  stop(id) { clearInterval(id); clearTimeout(id); this._i.delete(id); this._t.delete(id); },
  clearAll() { this._i.forEach(clearInterval); this._t.forEach(clearTimeout); this._i.clear(); this._t.clear(); },
  get active() { return this._i.size + this._t.size; }
};

/* =================== AUDIO (implemented in audio.js, exposed as window.PCAudio) =================== */
/* If audio.js fails to load the app keeps working, silently. */
const Sound = window.PCAudio || { enabled: false, unlock() {}, ding() {}, tick() {}, alarm() {}, soft() {} };

/* ---- shared UI helpers for the modules (no module state lives here) ---- */
const NOASSIST = 'autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" inputmode="text" writingsuggestions="false" data-gramm="false" data-gramm_editor="false" data-enable-grammarly="false"';
const fmtClock = (sec) => { const s = Math.max(0, Math.ceil(fin(sec))); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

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

/* =================== CHARACTERS (pure SVG, ink strokes) ===================
   One character per PRACTICE language (PC_BANK.active), never per interface language (pc_lang):
   fr = the mime, en = a powdered-wig statesman, es = a quiet chronicler with a notebook in the jacket pocket.
   All three share the same skeleton: viewBox 0 0 64 64, stroke currentColor, the same .ring, the same face and the
   same state layers (.st-calm, .st-typing, .st-critical, .st-victory). Only the costume layers change.
   Preview without changing the bank: add ?char=en or ?char=es to the address (it changes the drawing only). */
const CHAR_IDS = ['fr', 'en', 'es'];
function practiceChar() {
  let q = null;
  try { q = new URLSearchParams(location.search).get('char'); } catch (e) { q = null; }
  if (CHAR_IDS.includes(q)) return q;
  return CHAR_IDS.includes(PRACTICE.char) ? PRACTICE.char : 'fr';   // from the practice-language sheet
}
const PAPER_FILL = '#FFFDF9';
/* The three faces are traced from the reference drawing Seba supplied (2026-11-29): same round head, same features,
   only the costume changes. Head circle: centre (32,35), r 17.5. The costume layer ("top") is a single filled path
   (even-odd, so the strand highlights are holes); "calm" is the traced face. */
const FACE_NOSE = `<path d="M30.99 34.7 31.23 34.64 31.39 34.86 30.85 37.21 30.83 38.15 31.07 38.54 31.54 38.85 32.17 38.99 32.96 38.91 33.13 39.1 32.96 39.4 32.64 39.5 31.86 39.49 31.07 39.28 30.6 38.89 30.24 38.31 30.24 37.21 30.92 34.79Z" fill="currentColor" fill-rule="evenodd" stroke="none"/>`;
const FACE_CALM = `<path d="M24.48 29.05 25.74 29 25.99 29.21 25.99 29.52 25.89 29.7 24.64 29.81 23.7 30.11 21.81 31.35 21.47 31.25 21.41 30.93 21.97 30.23 23.07 29.47 24.33 29.09ZM37.78 29.05 37.98 28.96 39.08 29.01 40.63 29.52 41.28 29.92 42.08 30.62 42.19 30.93 42.08 31.25 41.9 31.34 41.59 31.3 40.8 30.59 39.55 29.94 37.82 29.75 37.62 29.52 37.67 29.21ZM23.84 32.66 24.64 32.55 25.27 32.75 25.65 33.13 25.95 33.76 26.05 34.54 25.93 35.33 25.58 35.91 25.11 36.32 24.48 36.49 23.85 36.35 23.38 35.93 23.03 35.33 22.9 34.54 23.01 33.76 23.19 33.29 23.7 32.74ZM38.63 32.66 39.08 32.55 39.86 32.64 40.35 32.98 40.65 33.46 40.86 34.23 40.84 35.02 40.56 35.64 40.18 36.12 39.55 36.46 38.92 36.46 38.37 36.11 37.91 35.49 37.73 34.7 37.79 33.76 38.08 33.13 38.61 32.68ZM24.71 33.29 24.95 33.16 25.27 33.25 25.42 33.6 25.35 33.92 25.11 34.08 24.8 34.02 24.58 33.76 24.64 33.39ZM39.51 33.29 39.71 33.18 40.02 33.19 40.25 33.45 40.25 33.76 40.02 34.03 39.71 34.04 39.42 33.76 39.43 33.45ZM26.61 41.92 26.84 41.8 27.15 41.88 28.25 42.58 29.5 43.08 31.54 43.39 32.64 43.37 34.37 43.09 35.63 42.58 36.88 41.81 37.2 41.92 37.28 42.24 37.04 42.56 36.57 42.89 34.84 43.7 33.59 44.01 31.7 44.15 30.13 44 28.09 43.35 26.84 42.58 26.64 42.39 26.54 42.08ZM30.58 45.22 32.02 45.44 33.43 45.18 33.59 45.39 32.96 45.75 32.02 45.87 31.07 45.73 30.6 45.55 30.45 45.34Z" fill="currentColor" fill-rule="evenodd" stroke="none"/>`;
const CHAR_PARTS = {
  fr: {
    label: 'Mime',
    back: '',
    collar: `<path d="M18 62 q4 -6 8 -3 q3 -4 6 -1 q3 -3 6 1 q4 -3 8 3" stroke-width="1"/>`,
    top: `<path d="M24.23 10.81 24.87 10.76 25.34 10.93 26.14 11.62 26.9 12.87 27.08 12.97 29.3 12.34 31.67 11.88 34.36 11.55 37.52 11.45 40.36 11.56 42.73 11.87 44.79 12.36 46.37 13.15 47.22 13.82 47.83 14.61 48.15 15.4 48.3 16.66 48.18 17.77 47.82 18.72 47.2 19.82 46.53 20.67 46.21 20.77 41.15 20.7 38.31 20.88 35.15 21.36 32.21 22.2 32.77 22.24 35.94 21.68 38.94 21.36 41.94 21.26 46.05 21.36 46.21 21.4 46.43 22.04 46.53 24.48 46.21 24.63 45.9 24.58 45.42 24.03 41.47 24.05 37.2 24.35 32.14 25.01 27.56 25.95 20.92 28 16.02 30.03 15.74 30.26 15.39 30.96 15.07 30.96 14.87 30.73 14.91 30.4 13.17 30.45 12.22 30.29 11.43 29.97 10.59 29.15 10.26 28.52 10.09 27.73 10.3 25.99 11.1 24.41 13.86 21.25 16.81 18.52 18.23 17.41 21.71 15.23 25.41 13.5 25.03 13.13 23.96 12.55 23.59 12.08 23.56 11.45 24.08 10.89Z" fill="currentColor" fill-rule="evenodd" stroke="none"/>`,
    marks: `<circle cx="22.2" cy="39.3" r="4.1" fill="currentColor" fill-opacity=".2" stroke="none"/>
    <circle cx="41.8" cy="39.3" r="4.1" fill="currentColor" fill-opacity=".2" stroke="none"/>
    <path d="M40.2 36.9 40.51 37.06 40.87 37.53 41.55 38.79 42.01 39.9 42.26 41.48 42.15 42.27 41.79 42.69 41.31 42.79 40.93 42.59 40.65 42.11 40.66 39.11 40.44 37.69 40.15 37.06ZM23.2 37.06 23.45 36.95 23.53 37.06 23.08 38.48 23.01 39.43 23.06 41.96 22.82 42.51 22.34 42.79 22.02 42.75 21.8 42.59 21.51 42.11 21.46 41.17 21.63 40.22 21.97 39.27 23.13 37.14Z" fill="currentColor" fill-rule="evenodd" stroke="none"/>`
  },
  en: {
    label: 'Statesman',
    back: '',
    collar: `<path d="M17 62 L25.4 55 M47 62 L38.6 55" stroke-width="1"/>
    <path d="M27.6 55.6 q4.4 2.6 8.8 0" stroke-width="1"/>`,
    top: `<path d="M27.3 11.81 29.1 11.9 30 12.08 32.11 12.89 33.31 12.38 35.42 11.89 37.37 11.81 39.78 12.22 41.74 12.96 43.69 14.05 45.95 15.94 47.48 17.68 48.55 19.34 49.61 21.59 50.35 24.15 50.73 26.56 51.82 26.35 52.87 26.53 54.07 27.31 54.73 28.21 55.03 28.97 55.14 30.47 54.86 31.67 54.19 32.73 55.6 33.78 56.08 34.53 56.37 35.59 56.37 36.64 56.09 37.69 55.79 38.3 55.13 39.13 53.77 40.45 52.42 41.5 51.52 41.92 50.2 42.21 48.96 42.09 48.36 41.79 48.21 41.8 48.06 42.25 47.75 42.27 47.4 42.06 47.61 41.3 46.84 40.1 46.47 38.75 46.51 37.39 47.1 35.74 45.76 34.68 44.99 33.33 44.81 32.43 44.8 30.32 44.66 29.27 44.2 27.76 43.72 26.86 42.64 25.5 41.43 24.55 40.23 23.96 38.12 23.57 36.32 23.65 33.31 24.64 32.11 24.87 31.2 24.79 27.59 23.65 26.39 23.56 25.18 23.64 23.53 24.1 21.87 25.12 21.04 25.96 20.49 26.71 19.71 28.51 19.46 29.87 19.52 32.13 19.33 33.18 18.76 34.38 17.69 35.59 18.32 37.24 18.44 38.3 18.3 39.35 17.68 40.7 16.62 41.76 16.78 42.21 16.46 42.41 16.16 42.54 15.85 42 14.56 42.21 13.75 42.07 13 41.77 11.49 40.73 9.49 38.75 8.75 37.39 8.58 36.64 8.56 35.74 8.76 34.83 9.16 34.08 9.68 33.47 10.67 32.73 10.09 31.67 9.79 30.47 9.83 29.27 10.37 27.91 10.89 27.3 12.09 26.53 13 26.35 14.05 26.49 14.13 26.41 14.6 23.25 15.54 20.54 16.3 19.03 17.31 17.53 19.01 15.67 20.37 14.51 22.78 13 25.33 12.09 27.29 11.81ZM37.34 14.82 35.94 16.93 35.11 19.19 35.11 18.67 35.72 16.88 36.32 15.86 37.22 14.92ZM23.7 15.87 24.01 15.87 25.48 16.61 26.85 17.83 28.19 19.98 28.95 22.19 28.95 22.85 28.32 20.69 27.73 19.49 26.92 18.28 25.48 16.84 24.58 16.22 23.83 15.9ZM42.19 17.53 42.62 17.53 41.59 17.91 40.83 18.35 39.11 19.94 38.35 21.14 37.78 22.65 37.63 22.65 37.67 22.35 37.96 21.29 38.86 19.79 39.72 18.88 40.78 18.13 42.19 17.55ZM22.27 19.03 23.38 19.48 24.58 20.52 25.48 21.81 25.79 22.45 25.79 22.72 24.97 21.29 24.22 20.39 23.23 19.57 22.48 19.05 22.32 19.06ZM18.84 21.74 20.22 21.73 21.42 22.04 22.63 22.95 22.97 23.4 22.97 23.55 22.78 23.57 22.02 22.7 20.97 22.1 19.77 21.8 18.86 21.76ZM43.98 22.04 45.5 22.03 45.95 22.16 45.95 22.25 45.05 22.19 43.54 22.38 42.79 22.74 41.62 23.7 41.43 23.73 42.49 22.63 43.35 22.19 43.84 22.1ZM12.39 28.67 12.55 28.67 12 29.27 11.41 30.62 11.34 32.34 11.17 31.83 11.19 30.72 11.62 29.57 12.24 28.78ZM52.7 29.87 53.19 30.77 53.34 31.98 53.18 32.73 52.99 32.88 53.09 31.52 52.7 30.02ZM50.67 42.51 51.82 42.47 52.25 42.66 52.6 43.11 52.56 46.12 52.31 47.32 51.94 47.78 51.52 47.97 50.46 47.82 48.66 47.05 48.54 47.17 49.11 48.09 49.45 49.13 49.51 50.33 49.28 52.89 49.67 54.25 50.4 55.3 50.16 55.64 48.36 55.64 47 55.33 45.95 54.89 44.9 54.12 43.98 53.04 43.52 52.14 43.2 50.78 43.19 49.28 43.09 49.22 42.64 49.5 42.42 48.98 44.07 47.47 45.39 45.97 46.16 44.77 47.15 42.76 47.77 43.11 47.54 43.56 47.6 43.68 49.11 42.9 50.61 42.52ZM45.19 47.32 45.12 49.13 45.4 50.48 45.71 51.24 45.65 51.36 45.2 50.43 44.9 49.09 44.89 47.93 45.1 47.47Z" fill="currentColor" fill-rule="evenodd" stroke="none"/>`,
    marks: ''
  },
  es: {
    label: 'Chronicler',
    back: '',
    collar: `<path d="M16 62 L24.4 55.4 L29 59.4 M48 62 L39.6 55.4 L35 59.4" stroke-width="1"/>
    <path d="M27.6 55.2 L32 58.4 L36.4 55.2" stroke-width=".9"/>
    <rect x="37.8" y="57" width="5.2" height="5" rx=".6" stroke-width=".9"/>
    <path d="M37.8 58.6 h5.2" stroke-width=".7"/>`,
    top: `<path d="M31.7 12.26 34.37 12.34 36.41 12.67 38.14 13.16 39.71 13.82 41.12 14.73 42.44 16.02 43.21 17.12 43.94 18.71 45.51 19.14 46.46 19.61 47.55 20.42 48.55 21.52 49.12 22.46 49.78 24.19 50.28 27.17 50.26 29.52 49.95 31.88 49.49 34.23 48.97 34.61 48.4 33.45 47.75 32.5 45.19 29.84 43.27 27.33 42.34 25.44 41.59 23 39.86 23.77 38.29 24.2 35 24.5 31.86 24.21 26.84 22.87 24.8 22.59 23.38 22.71 22.28 23.02 21.03 23.69 19.92 24.66 19.22 25.6 18.78 26.54 17.79 29.99 17.49 30.62 15.48 33.29 15.23 34.07 14.91 34.29 14.54 34.07 14.06 30.78 14.07 27.8 14.24 26.54 14.72 24.5 15.17 23.4 15.97 21.99 16.87 20.89 16.79 20.69 15.85 20.34 15.5 19.79 15.69 19.66 16.79 19.53 17.73 19.08 20.45 16.5 21.66 15.52 22.91 14.72 25.11 13.63 28.09 12.68 31.54 12.27ZM43.6 20.42 44.26 20.42 45.2 20.73 46.46 21.61 47.24 22.58 47.55 23.29 46.86 22.3 45.83 21.42 44.41 20.6 43.63 20.45ZM43.47 21.99 44.93 23.24 45.61 24.03 46.69 25.76 47.08 26.68 47.11 26.38 46.77 25.5 45.84 23.87 44.89 22.77 44.04 22.15 43.63 22.04Z" fill="currentColor" fill-rule="evenodd" stroke="none"/>`,
    marks: ''
  }
};

function charSVG(uid, who) {
  const c = CHAR_PARTS[who] || CHAR_PARTS.fr;
  const id = CHAR_PARTS[who] ? who : 'fr';
  return `
<svg class="mime" data-char="${id}" data-state="calm" viewBox="0 0 64 64" width="100%" height="100%" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="${c.label}">
  <clipPath id="clip-${uid}"><circle cx="32" cy="32" r="29.9"/></clipPath>
  <circle class="ring" cx="32" cy="32" r="30.6" stroke-width="1.3"/>
  <circle cx="32" cy="32" r="28.6" stroke-width=".5" stroke-dasharray=".6 1.6"/>
  <g clip-path="url(#clip-${uid})">
    <g class="ch-back">${c.back}</g>
    <g class="ch-collar">${c.collar}</g>
    <!-- head (shared) -->
    <circle cx="32" cy="35" r="17.5" stroke-width=".85" fill="${PAPER_FILL}"/>
    <g class="ch-marks">${c.marks}</g>
    <g class="ch-top">${c.top}</g>
    ${FACE_NOSE}

    <!-- 1 · calm (traced face) -->
    <g class="st st-calm">${FACE_CALM}</g>
    <!-- 2 · typing (focused, eyes down) -->
    <g class="st st-typing" stroke-width=".85">
      <path d="M23.8 29.8 l7 1.8 M40.2 29.8 l-7 1.8"/>
      <path d="M24.4 34.4 h6 M33.6 34.4 h6" stroke-width=".7"/>
      <circle cx="27.4" cy="36.4" r="1.3" fill="currentColor" stroke="none"/>
      <circle cx="36.6" cy="36.4" r="1.3" fill="currentColor" stroke="none"/>
      <path d="M29 43.6 h6"/>
    </g>
    <!-- 3 · critical (wide eyes, O mouth) -->
    <g class="st st-critical" stroke-width=".85">
      <path d="M23 27.6 q3.8 -2.8 7.6 -.4 M33.4 27.2 q3.8 -2.4 7.6 .6"/>
      <circle cx="26.6" cy="34.4" r="2.8"/><circle cx="37.4" cy="34.4" r="2.8"/>
      <circle cx="26.6" cy="34.6" r="1.1" fill="currentColor" stroke="none"/>
      <circle cx="37.4" cy="34.6" r="1.1" fill="currentColor" stroke="none"/>
      <ellipse cx="32" cy="44.6" rx="2.2" ry="2.9"/>
    </g>
    <!-- 4 · victory (^ ^ and wide smile) -->
    <g class="st st-victory" stroke-width=".9">
      <path d="M23.8 29.4 q3.4 -2 7 -.4 M33.2 29 q3.4 -1.6 7 .4"/>
      <path d="M24 35.6 q2.6 -3.6 5.2 0 M34.8 35.6 q2.6 -3.6 5.2 0"/>
      <path d="M26.2 41.2 q5.8 6.6 11.6 0 q-5.8 1.8 -11.6 0 Z" fill="currentColor"/>
    </g>
  </g>
</svg>`;
}
/* Every caller (header, Sprint coach, Coach() in II and III) goes through here, so all of them show the same character. */
function mimeSVG(uid) { return charSVG(uid, practiceChar()); }

/* =================== APP SHELL =================== */
const $ = (id) => document.getElementById(id);
const ACCENT_KEYS = PRACTICE.keys, UPPER = PRACTICE.upper, BASE = PRACTICE.base;   // practice-language sheet
const DOUBLE_PUNCT = PRACTICE.doublePunct;
const PL = PRACTICE.htmlLang;               // lang attribute for every practice-language text

let lang = (() => { const v = store.get('pc_lang', null); return v === 'es' || v === 'fr' || v === 'en' ? v : 'en'; })();   // English by default; Spanish or French only when chosen
const t = (k) => I18N[lang][k];
/* Connector role shown next to each connector, in the interface language. The bank carries en / es glosses; the French
   interface maps the English gloss (fr is the connector word itself in the French bank, so it is never read here). */
const CONN_GLOSS_FR = { 'addition': 'ajout', 'cause': 'cause', 'concession': 'concession', 'concession (+ subjunctive)': 'concession (+ subjonctif)',
  'conclusion': 'conclusion', 'consequence': 'conséquence', 'consequence or example': 'conséquence ou exemple', 'contrast': 'opposition',
  'confirming or explaining': 'confirmer ou expliquer', 'give an example': 'donner un exemple', 'purpose': 'but', 'purpose (+ subjunctive)': 'but (+ subjonctif)',
  'reinforce': 'renforcement', 'reinforcing an argument': 'renforcer un argument', 'sequence': 'enchaînement', 'changing the topic': 'changer de sujet', 'introduce a topic': 'introduire un sujet' };
const connGloss = (c) => !c ? '' : lang === 'fr' ? (CONN_GLOSS_FR[c.en] || c.en || '') : (c[lang] || '');

/* Header: the brand mark (#brandMark, static SVG in index.html) is the logo. No character is drawn in the header;
   characters appear only next to the clocks (Sprint coach and Coach() in II and III) and follow practiceChar(). */

/* Module registry. A module is { mount(), unmount(), onLang() } and owns its own state and DOM ids.
   The shell never reads a module's variables; it only calls these three hooks, wrapped in safe(). */
const Modules = {};
let currentMod = 1;

/* Practice language of a stored score: rows saved before this field existed (no plang) belong to French. */
const rowLang = (r) => (r && ['fr', 'en', 'es'].indexOf(r.plang) !== -1) ? r.plang : 'fr';

/* Leaderboard storage (shared service; shape is ready for a Supabase table later) */
const Board = {
  lastAt: null,
  load() { const r = store.get('pc_runs', []); return Array.isArray(r) ? r.filter(x => x && typeof x === 'object') : []; },   // all languages, as stored
  save(run) {                                   // returns rank 1..10 within the active practice language, or 0 if outside it
    const pl = practiceCode(PRACTICE.code);
    const row = Object.assign({ mod: 'sprint', at: new Date().toISOString() }, run, { plang: pl });
    const all = Board.load(); all.push(row);
    const keep = [];                            // personal top 10 PER practice language; older rows without plang count as fr
    ['fr', 'en', 'es'].forEach(c => { all.filter(x => rowLang(x) === c).sort((x, y) => fin(y.score) - fin(x.score)).slice(0, 10).forEach(x => keep.push(x)); });
    store.set('pc_runs', keep);
    const mineRows = keep.filter(x => rowLang(x) === pl).sort((x, y) => fin(y.score) - fin(x.score));
    const idx = mineRows.indexOf(row); Board.lastAt = idx === -1 ? null : row.at;
    return idx === -1 ? 0 : idx + 1;
  },
  render() {
    const runs = Board.load().filter(x => rowLang(x) === practiceCode(PRACTICE.code)).sort((x, y) => fin(y.score) - fin(x.score)), box = $('boardTable');
    if (!runs.length) { box.innerHTML = `<p style="color:var(--ink-soft);font-size:.9rem;margin:4px 0">${t('emptyBoard')}</p>`; return; }
    const loc = lang === 'es' ? 'es' : lang === 'fr' ? 'fr-CA' : 'en';
    box.innerHTML = `<table class="board"><thead><tr><th>${t('thRank')}</th><th class="r">${t('thScore')}</th><th class="r">${t('thWpm')}</th><th class="r">${t('thAcc')}</th><th>${t('thDate')}</th></tr></thead><tbody>` +
      runs.map((r, i) => `<tr class="${Board.lastAt && r.at === Board.lastAt ? 'mine' : ''}"><td>${i + 1}</td><td class="r">${Math.round(fin(r.score))}</td><td class="r">${fin(r.wpm)}</td><td class="r">${fin(r.acc)}%</td><td>${new Date(r.at).toLocaleDateString(loc, { day: 'numeric', month: 'short' })}</td></tr>`).join('') +
      `</tbody></table>`;
  },
  opener: null,
  open() { if (busy) return; Board.opener = document.activeElement; Board.refresh(); $('boardSheet').hidden = false; $('closeBoard').focus(); },
  close() {   // hide the sheet and give the focus back to whatever opened it (the Ranking button)
    if ($('boardSheet').hidden) return;
    $('boardSheet').hidden = true;
    const o = Board.opener; Board.opener = null;
    quiet(() => (o && document.contains(o) ? o : $('boardBtn')).focus({ preventScroll: true }));
  },
  paintLang() { const h = $('boardTitle'); if (h) h.textContent = t('boardTitleLang')(plangName());
    document.querySelectorAll('#boardSheet [data-i18n="boardEyebrow"], #boardSheet [data-i18n="rulesTitle"], #rulesList').forEach(el => { el.hidden = !LB.live; }); },   // the public-ranking eyebrow and rules (Top 20, "example" rows) only when the ranking is live   // "Spanish ranking" / "Ranking de español"
  refresh() { Board.paintLang(); Board.render(); LBView.sheet(); }
};
$('boardBtn').addEventListener('click', Board.open);
$('closeBoard').addEventListener('click', () => Board.close());
$('boardSheet').addEventListener('click', (e) => { if (e.target.id === 'boardSheet') Board.close(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') Board.close(); });
/* Results window: Escape (when no other sheet is open) and a tap on the dark backdrop close it. */
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && $('boardSheet').hidden && !(typeof Welcome !== 'undefined' && Welcome.isOpen()) && Results.visible()) Results.close(); }, true);   // capture: runs before the sheet's own Escape, so one Escape closes only the top window
$('resultsView').addEventListener('click', (e) => { if (e.target.id === 'resultsView') Results.close(); });

/* =================== SITE CONFIG (edit when going live) =================== */
/* kit: product page of the PDF Kit per language. ads: AdSense publisher and slot ids.
   supabase: fill url + anonKey to move the weekly ranking from localStorage to a Supabase table (schema below). */
const SITE = {
  kit: { en: '', es: '', fr: '' },
  ads: { client: '', slot: '' },
  supabase: { url: '', anonKey: '' },
  feedbackEmail: 'lifeandgently@gmail.com',
  prizesLive: false,     // prizes stay hidden until this is true AND the ranking is live with server-side validation
  feedbackForm: 'https://tally.so/r/jePzJa'   // external feedback + updates form (optional email, two unchecked consent boxes). Empty = mailto to feedbackEmail.
};
/* Supabase schema (run once in the SQL editor), then add a row-level policy that allows insert/select to anon
   and CHECK constraints so the server also rejects cheats:
     create table scores (id uuid primary key default gen_random_uuid(), week_id text not null, nick text not null,
       score numeric not null check (score >= 0), wpm int not null check (wpm between 1 and 130),
       acc int not null check (acc between 0 and 100), level text check (level in ('A1','A2','B1','B2','C1')), mod text default 'sprint',
       plang text not null default 'fr' check (plang in ('fr','en','es')), created_at timestamptz default now());
     -- already created the table before the per-language ranking? run: alter table scores add column plang text not null default 'fr' check (plang in ('fr','en','es'));
     create table leads (id uuid primary key default gen_random_uuid(), week_id text, nick text, email text, created_at timestamptz default now());
   Keep `leads` readable only by you (no select policy for anon). */

/* =================== PROFANITY FILTER (basic, EN / ES / FR) =================== */
const Profanity = (function () {
  const LEET = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '@': 'a', '$': 's', '!': 'i', '+': 't' };
  const collapse = (s) => s.replace(/(.)\1+/g, '$1');
  const prep = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/œ/g, 'oe').replace(/[0134578@$!+]/g, (c) => LEET[c] || c);
  const STRONG = ['fuck', 'shit', 'bitch', 'cunt', 'pussy', 'asshole', 'whore', 'slut', 'nigger', 'nigga', 'faggot', 'hitler', 'porn',
    'putain', 'merde', 'salope', 'connard', 'encule', 'batard', 'branleur', 'mierda', 'joder', 'carajo', 'pendejo', 'cabron', 'gilipollas', 'hijueputa', 'maricon', 'chinga'].map(collapse);
  const WEAK = ['dick', 'cock', 'rape', 'nazi', 'sex', 'cul', 'bite', 'pute', 'puta', 'puto', 'verga', 'pija', 'culo', 'cono', 'zorra', 'nique', 'bitch', 'ass'].map(collapse);
  return {
    check(nick) {
      const p = prep(nick);
      const flat = collapse(p.replace(/[^a-z]/g, ''));
      const tokens = p.split(/[^a-z]+/).filter(Boolean).map(collapse);
      return STRONG.some(w => flat.includes(w)) || WEAK.some(w => tokens.includes(w));
    }
  };
})();
function nickError(nick) {            // null when valid, else 'len' | 'chars' | 'bad'
  const n = String(nick || '').replace(/\s+/g, ' ').trim();
  const len = [...n].length;
  if (len < 3 || len > 16) return 'len';
  if (!/^[\p{L}\p{N}][\p{L}\p{N} ._-]*$/u.test(n) || /(https?:|www\.|\.com|\.net|\.org|\.ca|\.fr)/i.test(n)) return 'chars';
  if (Profanity.check(n)) return 'bad';
  return null;
}
const emailOk = (e) => /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@.]{2,}$/.test(e) && e.length <= 120;

/* =================== WEEKLY RANKING (storage hook + anti-cheat) =================== */
function sampleRows(week, pl) {
  pl = pl || 'fr';                         // the French set is exactly the one shipped before the per-language ranking
  let a = 0; for (const ch of (pl === 'fr' ? week : week + '|' + pl)) a = (a * 31 + ch.charCodeAt(0)) >>> 0;
  const rnd = () => { a = (a + 0x6D2B79F5) | 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  const nicks = ['Marie_QC', 'Camila.T', 'LucasBXL', 'Ana-Lyon', 'Diego_MTL', 'Sofi92', 'Pierre.G', 'Valen_TO', 'Nadia_Ott', 'Mateo.fr', 'Lola_Gat', 'Jo_Laval', 'Inès_Que', 'Tomás.CA'];
  const out = [];                          // 4 example rows per level (all >= the accuracy floor), clearly tagged as samples
  LEVELS.forEach((lvl, L) => { for (let k = 0; k < 4; k++) {
    const i = (L * 4 + k) % nicks.length, wpm = Math.round(18 + L * 4 + rnd() * 26), acc = Math.round(LB.MIN_ACC + rnd() * (99 - LB.MIN_ACC));
    out.push({ id: 's' + week + (pl === 'fr' ? '' : pl) + lvl + k, nick: nicks[i], wpm, acc, score: Math.round(wpm * Math.pow(acc / 100, 2) * 10) / 10, at: week + 'T12:00:00Z', mod: 'sprint', lvl, plang: pl, sample: true });
  } });
  return out;
}
const allSamples = (week) => ['fr', 'en', 'es'].reduce((acc, c) => acc.concat(sampleRows(week, c)), []);
const sortRows = (rows) => rows.slice().sort((x, y) => (y.score - x.score) || (x.at < y.at ? -1 : 1));

const LocalStore = {                      // default backend: this device only
  async getWeek(week) {
    let o = store.get('pc_week', null);
    if (!o || o.week !== week || !Array.isArray(o.rows)) { o = { week, v: 3, rows: allSamples(week) }; store.set('pc_week', o); }
    else if (o.v !== 3) { o = { week, v: 3, rows: allSamples(week).concat(o.rows.filter(r => r && !r.sample).map(r => Object.assign({}, r, { plang: rowLang(r) }))) }; store.set('pc_week', o); }   // older sets: replace samples, keep real rows (no plang = fr)
    return o.rows;
  },
  async addScore(week, row) { const rows = await LocalStore.getWeek(week); rows.push(row); store.set('pc_week', { week, v: 3, rows }); },
  async addLead(week, lead) { let l = store.get('pc_leads', []); if (!Array.isArray(l)) l = []; l.push(lead); store.set('pc_leads', l); }   // private: never rendered
};
const SupabaseStore = {                   // hook: used only when SITE.supabase is filled (needs the tables above)
  h() { const k = SITE.supabase.anonKey; return { apikey: k, Authorization: 'Bearer ' + k, 'Content-Type': 'application/json' }; },
  async getWeek(week, level, pl) {
    const lv = level ? `&level=eq.${encodeURIComponent(level)}` : '';
    const r = await fetch(`${SITE.supabase.url}/rest/v1/scores?week_id=eq.${encodeURIComponent(week)}${lv}&plang=eq.${encodeURIComponent(pl || 'fr')}&order=score.desc,created_at.asc&limit=${LB.TOP}&select=id,nick,score,wpm,acc,level,plang,created_at`, { headers: SupabaseStore.h() });
    if (!r.ok) throw new Error('supabase read');
    return (await r.json()).map(x => ({ id: x.id, nick: x.nick, score: +x.score, wpm: x.wpm, acc: x.acc, lvl: x.level || '', plang: rowLang(x), at: x.created_at, mod: 'sprint' }));
  },
  async addScore(week, row) {
    const r = await fetch(`${SITE.supabase.url}/rest/v1/scores`, { method: 'POST', headers: SupabaseStore.h(), body: JSON.stringify({ week_id: week, nick: row.nick, score: row.score, wpm: row.wpm, acc: row.acc, level: row.lvl || null, mod: row.mod, plang: rowLang(row) }) });
    if (!r.ok) throw new Error('supabase write');
  },
  async addLead(week, lead) {
    const r = await fetch(`${SITE.supabase.url}/rest/v1/leads`, { method: 'POST', headers: SupabaseStore.h(), body: JSON.stringify({ week_id: week, nick: lead.nick, email: lead.email }) });
    if (!r.ok) throw new Error('supabase lead');
  }
};
const Backend = (SITE.supabase.url && SITE.supabase.anonKey) ? SupabaseStore : LocalStore;

const LB = {
  MAX_WPM: 130, MIN_SECS: 30, MIN_CHARS: 60, MIN_ACC: 90, TOP: 20, PRIZE: 10, TZ: 'America/Toronto',
  live: Backend !== LocalStore,
  prizes() { return LB.live && SITE.prizesLive === true; },   // honest prizes: never shown in demo / without server validation
  etNow(now) {                            // wall clock in Eastern Time; fixed UTC-5 fallback if Intl is missing
    now = now || new Date();
    try {
      const parts = new Intl.DateTimeFormat('en-CA', { timeZone: LB.TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', weekday: 'short', hourCycle: 'h23' }).formatToParts(now);
      const g = (k) => parts.find(p => p.type === k).value;
      const dow = { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6 }[g('weekday')];
      if (dow === undefined) throw new Error('weekday');
      return { y: +g('year'), m: +g('month'), d: +g('day'), h: +g('hour') % 24, mi: +g('minute'), s: +g('second'), dow };
    } catch (e) {
      const x = new Date(now.getTime() - 5 * 3600 * 1000);
      return { y: x.getUTCFullYear(), m: x.getUTCMonth() + 1, d: x.getUTCDate(), h: x.getUTCHours(), mi: x.getUTCMinutes(), s: x.getUTCSeconds(), dow: (x.getUTCDay() + 6) % 7 };
    }
  },
  weekId(now) { const e = LB.etNow(now); return new Date(Date.UTC(e.y, e.m - 1, e.d - e.dow)).toISOString().slice(0, 10); },   // Monday of the current ET week
  msToReset(now) { const e = LB.etNow(now); return Math.max(0, Date.UTC(e.y, e.m - 1, e.d - e.dow + 7) - Date.UTC(e.y, e.m - 1, e.d, e.h, e.mi, e.s)); },
  check(run) {                            // null = rankable, else the reason it is discarded
    if (!run || !(run.typed > 0) || !(run.score > 0)) return 'empty';
    if (run.suspect) return 'suspect';
    if (run.wpm > LB.MAX_WPM) return 'speed';
    if (run.elapsed < LB.MIN_SECS || run.typed < LB.MIN_CHARS) return 'short';
    if (!(fin(run.acc) >= LB.MIN_ACC)) return 'acc';                 // accuracy floor: precision first
    const exp = run.wpm * Math.pow(run.acc / 100, 2);
    if (!isFinite(exp) || Math.abs(exp - run.score) > 0.5) return 'suspect';
    return null;
  },
  async rows(level, pl) {                 // one ranking per practice language and level ('' / undefined level = all levels)
    const week = LB.weekId(); let rows; pl = practiceCode(pl || PRACTICE.code);
    try { rows = await Backend.getWeek(week, level, pl); } catch (e) { rows = await LocalStore.getWeek(week); }
    rows = rows.filter(r => r && rowLang(r) === pl);
    if (level) rows = rows.filter(r => r.lvl === level);
    return sortRows(rows);
  },
  async previewRank(score, level) { const rows = await LB.rows(level); return 1 + rows.filter(r => r.score > score).length; },
  mine() { const o = store.get('pc_mine', null); return new Set(o && o.week === LB.weekId() && Array.isArray(o.ids) ? o.ids : []); },
  async submit(run, nick, email) {
    const why = LB.check(run); if (why) return { ok: false, error: why };
    const nErr = nickError(nick); if (nErr) return { ok: false, error: 'nick-' + nErr };
    email = String(email || '').trim(); if (email && !emailOk(email)) return { ok: false, error: 'email' };
    nick = String(nick).replace(/\s+/g, ' ').trim();
    const week = LB.weekId();
    const row = { id: 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), nick, wpm: Math.round(run.wpm), acc: Math.round(run.acc), score: Math.round(run.score * 10) / 10, at: new Date().toISOString(), mod: 'sprint', plang: practiceCode(PRACTICE.code), lvl: LEVELS.indexOf(run.level) !== -1 ? run.level : '' };
    try { await Backend.addScore(week, row); if (email) await Backend.addLead(week, { nick, email, at: row.at }); }
    catch (e) { await LocalStore.addScore(week, row); if (email) await LocalStore.addLead(week, { nick, email, at: row.at }); }
    const ids = LB.mine(); ids.add(row.id); store.set('pc_mine', { week, ids: [...ids] });
    store.set('pc_nick', nick);
    const rows = await LB.rows(row.lvl);
    return { ok: true, rank: rows.findIndex(r => r.id === row.id) + 1, id: row.id };
  }
};

/* =================== RESULTS SCREEN (shared service; modules only pass a payload) =================== */
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let busy = false;                        // true while any module has a run in progress
function setBusy(b) {
  busy = !!b; const btn = $('boardBtn');
  btn.disabled = busy; btn.title = busy ? t('boardBusy') : '';
  document.querySelectorAll('#levelBar .lvl, #lvlSelect').forEach(b => { b.disabled = busy; b.title = busy ? t('lvlBusy') : ''; });
  document.querySelectorAll('#plangBar [data-pcode]').forEach(b => { b.disabled = busy; b.title = busy ? t('plangBusy') : ''; });
}
function lbTable(rows, limit, mine) {
  const body = rows.slice(0, limit).map((r, i) => `<tr class="${mine.has(r.id) ? 'mine' : ''}${i >= LB.PRIZE && LB.prizes() ? ' rest' : ''}${r.sample ? ' sample' : ''}"><td>${i + 1}</td><td>${esc(r.nick)}${r.lvl ? ` <span class="tag lvl">${esc(r.lvl)}</span>` : ''}${r.sample ? ` <span class="tag ex">${esc(t('lbSample'))}</span>` : ''}${mine.has(r.id) ? ` <span class="tag you">${esc(t('lbYou'))}</span>` : ''}</td><td class="r">${Math.round(r.score)}</td><td class="r">${r.wpm}</td><td class="r">${r.acc}%</td></tr>`).join('');
  if (!rows.length) return `<p class="rv-note">${esc(t('lbEmptyLvl'))}</p>`;
  return `<div style="overflow-x:auto"><table class="board"><thead><tr><th>#</th><th>${esc(t('lbNick'))}</th><th class="r">${esc(t('thScore'))}</th><th class="r">${esc(t('thWpm'))}</th><th class="r">${esc(t('thAcc'))}</th></tr></thead><tbody>${body}</tbody></table></div>`;
}
function resetText() {
  const ms = LB.msToReset(), d = Math.floor(ms / 86400000), h = Math.floor((ms % 86400000) / 3600000);
  return t('lbReset')(d, h);
}
function boardNotes() {                   // prizes only when the ranking is live AND validated on the server (SITE.prizesLive)
  const rules = `<p class="rv-note">${esc(t('lbRulesMin')(LB.MIN_ACC))}</p>`;
  if (LB.prizes()) return rules + `<p class="rv-note">${esc(t('lbPrize1'))}<br>${esc(t('lbPrize10'))}</p>`;
  return rules + `<p class="rv-note demo">${esc(t('lbNoPrize'))}${LB.live ? '' : ' ' + esc(t('lbLocal'))}</p>`;
}

/* =================== CONNECTOR MATCHING (shared: Improv live chips + post-test review) ===================
   Whole words, case and accent insensitive (an accent slip is still found, and flagged). Ambiguous words (bank flag `amb`,
   or aussi / puis / alors / ainsi / enfin) only count in a connector position: start of the text or of a sentence,
   after , ; : or right after « et ». « alors que » and « ainsi que » are never the connector. */
const ConnMatch = (() => {
  const AMB = new Set(PRACTICE.ambiguous.map(w => String(w).toLowerCase()));   // practice-language sheet
  const fold = (ch) => (ch === '’' || ch === '‘') ? "'" : /\s/.test(ch) ? ' ' : ((ch.normalize('NFD')[0] || ch).toLowerCase());
  const isL = (ch) => !!ch && /\p{L}/u.test(ch);
  const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const same = (s) => String(s).replace(/[’‘]/g, "'").replace(/\s+/g, ' ').toLowerCase();
  const ambiguous = (c) => c.amb === true || AMB.has(String(c.fr).trim().toLowerCase());
  function ctxOk(text, s, e, c) {
    if (!ambiguous(c)) return true;
    const word = String(c.fr).trim().toLowerCase(), next = text.slice(e).replace(/^\s+/, '').toLowerCase();
    if (PRACTICE.noQue.includes(word) && /^qu(e\b|'|’)/.test(next)) return false;
    let i = s - 1; while (i >= 0 && /[\s«»"“”(\-–—]/.test(text[i])) i--;
    if (i < 0 || /[.!?…:;,]/.test(text[i])) return true;
    const prev = text.slice(Math.max(0, i - 20), i + 1).match(/(\p{L}+)$/u);
    return !!prev && PRACTICE.andWords.includes(prev[1].toLowerCase());
  }
  function find(text, c) {                 // every whole-word occurrence: { s, e, orig, accentMissing, ok }
    text = String(text || ''); const out = [];
    if (!c || !c.fr || !text) return out;
    const base = text.split('').map(fold).join('');
    const words = String(c.fr).split('').map(fold).join('').trim().split(/ +/).filter(Boolean);
    if (!words.length) return out;
    const re = new RegExp(words.map(reEsc).join(' +'), 'g'); let m, guard = 0;
    while ((m = re.exec(base)) && guard++ < 80) {
      const s = m.index, e = s + m[0].length;
      if (isL(text[s - 1]) || isL(text[e])) continue;
      const orig = text.slice(s, e);
      out.push({ s, e, orig, accentMissing: same(orig) !== same(c.fr), ok: ctxOk(text, s, e, c) });
    }
    return out;
  }
  function detect(text, c) {               // found = at least one valid use; loose = only out-of-context uses of an ambiguous word
    const hits = find(text, c), ok = hits.filter(h => h.ok);
    return { found: ok.length > 0, accentMissing: ok.length > 0 && ok.every(h => h.accentMissing), loose: !ok.length && hits.length > 0 };
  }
  return { find, detect, ambiguous };
})();

/* =================== IMPROV REVIEW (pure, post-test only; never runs while writing) ===================
   Builds the highlighted copy of the learner's text and at most 3 calm remarks:
   1) connectors found (soft highlight; flags a missing accent), 2) frequent French words written without their accent,
   3) a sentence that starts in lower case after . ! ?  Any failure falls back to the plain text. */
const ImprovReview = (function () {
  const MAX_OBS = 3, MAX_MARKS = 3;
  // Unaccented form -> correct form. Only words whose unaccented spelling is NOT itself a French word (no a/à, ou/où, la/là...).
  const ACC = PRACTICE.accentWords;                 // from the practice-language sheet (fr: the exact list used before)
  const strip1 = (ch) => { const d = ch.normalize('NFD'); return (d[0] || ch).toLowerCase(); };
  const isL = (ch) => !!ch && /\p{L}/u.test(ch);
  const q = (s) => (lang === 'es' || lang === 'fr') ? `« ${s} »` : `“${s}”`;
  function connectorMarks(text, conns, det) {
    const marks = [], miss = [], used = [], loose = [];
    (conns || []).forEach((c, ci) => {
      if (!c || !c.fr) return;
      let hit = false, out = false;
      ConnMatch.find(text, c).forEach(h => {
        if (!h.ok) { out = true; return; }                                         // ambiguous word outside a connector position: not counted
        marks.push({ s: h.s, e: h.e, cls: 'mk-conn' + (h.accentMissing ? ' warn' : ''), title: h.accentMissing ? c.fr : '' });
        if (h.accentMissing && miss.length < MAX_MARKS) miss.push(`${q(h.orig)} → ${q(c.fr)}`);
        hit = true;
      });
      if (hit || (det && det[ci] && det[ci].found)) used.push(q(c.fr));
      else if (out) loose.push(q(c.fr));
    });
    return { marks, miss, used, loose };
  }
  function accentMarks(text) {
    const marks = [], pairs = [], seen = new Set();
    const re = /\p{L}+(?:-\p{L}+)*/gu; let m, guard = 0;
    while ((m = re.exec(text)) && guard++ < 2000) {
      const w = m[0], low = w.toLowerCase();
      if (/[^\x00-\x7F]/.test(w)) continue;                                        // already has accents or special letters
      const fix = ACC[low.replace(/-/g, '_')];
      if (!fix) continue;
      if (marks.length >= MAX_MARKS) break;
      const shown = w[0] === w[0].toUpperCase() ? fix[0].toUpperCase() + fix.slice(1) : fix;
      marks.push({ s: m.index, e: m.index + w.length, cls: 'mk-acc', title: shown });
      if (!seen.has(low)) { seen.add(low); pairs.push(`${q(w)} → ${q(shown)}`); }
    }
    return { marks, pairs };
  }
  function capitalMarks(text) {
    const marks = [], pairs = [];
    const re = /(^|[.!?]["»”)]?\s+)(\p{Ll}[\p{L}'’-]*)/gu; let m, guard = 0;
    while ((m = re.exec(text)) && guard++ < 2000) {
      const lead = m[1], word = m[2], start = m.index + lead.length;
      if (lead && /\.\.\.?\s*$|…/.test(text.slice(Math.max(0, m.index - 2), m.index + lead.length))) continue;   // "..." may go on in lower case
      if (/\b(etc|cf|p\.ex|ex)\.\s*$/i.test(text.slice(Math.max(0, m.index - 6), m.index + lead.length))) continue;
      if (marks.length >= MAX_MARKS) break;
      marks.push({ s: start, e: start + word.length, cls: 'mk-cap', title: word[0].toUpperCase() + word.slice(1) });
      pairs.push(`${q(word)} → ${q(word[0].toUpperCase() + word.slice(1))}`);
    }
    return { marks, pairs };
  }
  function paint(text, marks) {
    const sorted = marks.slice().sort((a, b) => a.s - b.s || b.e - a.e), out = []; let pos = 0;
    sorted.forEach(k => {
      if (k.s < pos) return;                                                        // never overlap marks
      out.push(esc(text.slice(pos, k.s)));
      out.push(`<mark class="${k.cls}"${k.title ? ` title="${esc(k.title)}"` : ''}>${esc(text.slice(k.s, k.e))}</mark>`);
      pos = k.e;
    });
    out.push(esc(text.slice(pos)));
    return out.join('');
  }
  return {
    analyze(text, conns, det) {
      text = String(text || '');
      if (!text.trim()) return { html: '', obs: [] };
      try {
        const c = connectorMarks(text, conns, det), a = accentMarks(text), k = capitalMarks(text), obs = [];
        if (c.miss.length) obs.push({ kind: 'conn', text: t('m2obsConn')(c.miss.join(', ')) });
        if (c.loose.length) obs.push({ kind: 'ctx', text: t('m2obsCtx')(c.loose.join(', ')) });
        if (a.pairs.length) obs.push({ kind: 'acc', text: t('m2obsAccent')(a.pairs.join(', ')) });
        if (k.pairs.length) obs.push({ kind: 'cap', text: t('m2obsCap')(k.pairs.join(', ')) });
        if (obs.length < MAX_OBS && !c.miss.length && c.used.length) obs.push({ kind: 'ok', text: t('m2obsConnOk')(c.used.join(lang === 'es' ? ' y ' : lang === 'fr' ? ' et ' : ' and ')) });
        return { html: paint(text, c.marks.concat(a.marks, k.marks)), obs: obs.slice(0, MAX_OBS) };
      } catch (e) { return { html: esc(text), obs: [] }; }
    }
  };
})();

/* =================== WRITING COACH (pure, post-test only; never runs while writing) ===================
   Written Expression feedback: one thing that went well and at most 2 next steps, from what can be measured in the
   browser without a server: the word goal, the two connectors, sentence ends and length, a letter's greeting and closing,
   one repeated word. Plus at most 2 grammar tips (grammar()): frequent mistakes from the practice sheet's `grammar` rules,
   shown as suggestions with a note that they can be wrong; no tip = no row (it never says the grammar is right). It does not
   judge ideas. The words it names come from the practice-language sheet (letterOpen, letterClose, openEx, closeEx, common,
   grammar); the sentences follow the interface language. Any failure = no block (grammar failure = no tips). */
const WritingCoach = (function () {
  const MAX_NEXT = 2, MAX_GR = 2;
  const WORD = /[\p{L}\p{N}][\p{L}\p{N}'’\-]*/gu;
  const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/’/g, "'");
  const q = (s) => lang === 'en' ? `"${s}"` : `« ${s} »`;
  const words = (s) => String(s || '').match(WORD) || [];
  const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const has = (hay, list) => list.some(w => { const k = norm(w).trim(); return !!k && new RegExp(`(^|[^\\p{L}'])${reEsc(k)}(?![\\p{L}])`, 'u').test(hay); });
  const sentences = (text) => String(text).split(/[.!?…]+|\n+/).map(s => words(s).length).filter(n => n > 0);
  const bare = (w) => w.replace(/^\p{L}{1,2}['’]/u, '');                   // l'école -> école, qu'il -> il
  function repeated(text, conns) {
    const skip = new Set(PRACTICE.common.map(norm));
    (conns || []).forEach(c => { if (c && c.fr) words(c.fr).forEach(w => skip.add(norm(w))); });
    const n = {}, shown = {};
    words(text).forEach(w0 => {
      const w = bare(w0), k = norm(w);
      if (k.length < 5 || skip.has(k) || /^\p{N}/u.test(k)) return;
      n[k] = (n[k] || 0) + 1;
      if (!(k in shown) || (shown[k] !== shown[k].toLowerCase() && w === w.toLowerCase())) shown[k] = w;   // prefer a lower-case occurrence
    });
    let best = null; Object.keys(n).forEach(k => { if (best === null || n[k] > n[best]) best = k; });
    return best === null ? null : { word: shown[best], n: n[best] };
  }
  /* Grammar tips: each rule of PRACTICE.grammar is tried in order and gives at most one tip, quoting the first fragment it finds.
     B: the fragment starts a word; S: it starts a sentence; E: it ends a word. A rule whose pattern does not compile is skipped. */
  const B = "(?:^|[^\\p{L}\\-])", S = "(?:^|[.!?…:;]\\s*|\\n\\s*)", E = "(?![\\p{L}'])";
  function skipGr(r, src, at, frag) {
    const before = src.slice(0, at);
    if (Array.isArray(r.notAfter)) { const m = before.match(/([\p{L}']+)[^\p{L}']*$/u); if (m && r.notAfter.indexOf(m[1].toLowerCase()) !== -1) return true; }
    if (typeof r.notNear === 'string' && new RegExp(r.notNear, 'iu').test(before.slice(-30))) return true;
    if (typeof r.notNext === 'string' && new RegExp(r.notNext, 'iu').test(src.slice(at + frag.length))) return true;
    if (r.notCap && /\s\p{Lu}/u.test(frag)) return true;
    return false;
  }
  function grammar(text) {
    const src = String(text || '').replace(/’/g, "'"), out = [];
    try {
      for (const r of PRACTICE.grammar) {
        if (out.length >= MAX_GR) break;
        const msg = t('m2gr_' + r.id); if (typeof msg !== 'function') continue;
        let frag = null;
        for (const body of (Array.isArray(r.re) ? r.re : [r.re])) {
          let re; try { re = new RegExp((r.start ? S : B) + '(' + body + ')' + E, r.cs ? 'gu' : 'giu'); } catch (e) { continue; }
          let m;
          while ((m = re.exec(src)) !== null) {
            const at = m.index + m[0].length - m[1].length;
            if (!skipGr(r, src, at, m[1])) { frag = m[1]; break; }
            if (re.lastIndex <= m.index) re.lastIndex = m.index + 1;
          }
          if (frag) break;
        }
        if (frag) out.push(msg(q(frag.replace(/\s+/g, ' ').replace(/'/g, '’'))));
      }
    } catch (e) { return []; }
    return out;
  }
  return {
    analyze(p) {
      try {
        const text = String((p && p.text) || ''), all = words(text);
        if (!all.length) return null;
        const conns = Array.isArray(p.conns) ? p.conns : [], det = Array.isArray(p.det) ? p.det : [];
        const found = conns.filter((c, i) => c && det[i] && det[i].found), missing = conns.filter((c, i) => c && !(det[i] && det[i].found));
        const goal = fin(p.goal), count = fin(p.words), goalMet = goal > 0 && count >= goal;
        const sent = sentences(text), longest = sent.length ? Math.max.apply(null, sent) : 0;
        const LONG = (p.level === 'A1' || p.level === 'A2') ? 25 : 35;
        const noPunct = all.length >= 20 && !/[.!?…]/.test(text), longOne = !noPunct && longest >= LONG;
        const next = [];
        if (goal > 0 && !goalMet) next.push(t('m2coShort')(goal - count));
        if (missing.length) next.push(t('m2coConn')(q(missing[0].fr)));
        if (noPunct) next.push(t('m2coNoPunct'));
        if (longOne) next.push(t('m2coLong')(longest));
        if (p.kind === 'letter' && all.length >= 8) {
          if (PRACTICE.letterOpen.length && PRACTICE.openEx && !has(norm(all.slice(0, 6).join(' ')), PRACTICE.letterOpen)) next.push(t('m2coGreet')(q(PRACTICE.openEx)));
          if (PRACTICE.letterClose.length && PRACTICE.closeEx && !has(norm(all.slice(-15).join(' ')), PRACTICE.letterClose)) next.push(t('m2coClose')(q(PRACTICE.closeEx)));
        }
        const rep = repeated(text, conns);
        if (rep && rep.n >= Math.max(3, Math.ceil(all.length / 25))) next.push(t('m2coRepeat')(q(rep.word), rep.n));
        let good;
        if (goalMet && conns.length && !missing.length) good = t('m2coGoodAll')(goal);
        else if (goalMet) good = t('m2coGoodGoal')(goal);
        else if (conns.length && !missing.length) good = t('m2coGoodConn');
        else if (found.length) good = t('m2coGoodOne')(q(found[0].fr));
        else if (sent.length >= 3 && all.length / sent.length >= 5 && !noPunct && !longOne) good = t('m2coGoodSent');   // 3+ sentences of 5+ words on average
        else good = t('m2coGoodTry');
        return { good, next: next.slice(0, MAX_NEXT), gram: grammar(text) };
      } catch (e) { return null; }
    }
  };
})();

/* formula line: one decimal when rounding would hide a small error (99.7 instead of 100), so the shown formula adds up */
const accShown = (acc) => { const x = fin(acc), r = Math.round(x * 10) / 10; const v = Number.isInteger(r) ? r : r.toFixed(1); return lang === 'en' ? String(v) : String(v).replace('.', ','); };
const Results = {
  cur: null, tok: 0, submitted: {},
  show(n, payload) {
    setBusy(false);
    Results.cur = { n, p: payload, nudge: Feedback.countResult(), stage: 'ask' };   // stage: ask (keep practising?) → closed (feedback line or goodbye)
    document.querySelectorAll('.page.showing-results').forEach(s => s.classList.remove('showing-results'));
    const sec = $('mod' + n); sec.classList.add('showing-results'); sec.appendChild($('resultsView'));
    $('resultsView').hidden = false;
    document.documentElement.classList.add('rv-lock');   // results are a window over the app: the page behind does not scroll
    Results.render();
    quiet(() => { const card = $('resultsView').querySelector('.rv-card'); if (card) { card.scrollTop = 0; card.focus({ preventScroll: true }); } });
  },
  close() {                                 // × button, Escape or a tap on the dark backdrop: back to the same exercise (same as tapping its tab)
    if (!Results.visible() || !Results.cur) return;
    const n = Results.cur.n; Results.hide(); safe(() => Modules[n] && Modules[n].mount());
    quiet(() => { const tb = document.querySelector('.tab[aria-selected="true"]'); if (tb) tb.focus({ preventScroll: true }); });
  },
  hide() {
    $('resultsView').hidden = true; Results.cur = null; Results.tok++;
    document.documentElement.classList.remove('rv-lock');
    document.querySelectorAll('.page.showing-results').forEach(s => s.classList.remove('showing-results'));
  },
  visible() { return !$('resultsView').hidden; },
  body(n, p) {
    if (n === 1) {
      const w = Math.round(p.wpm), a = Math.round(p.acc), s = Math.round(p.score), prog = p.total ? Math.round((Math.min(p.reached != null ? p.reached : p.typed, p.total) / p.total) * 100) : 0;
      return `<div class="rv-hero"><div class="result-score">${s}</div><div class="formula">${esc(t('rvFormula')(w, accShown(p.acc), s))}</div></div>
        <p class="rv-note score-explain">${esc(t('rvScoreExplain'))}</p>
        <p class="practice-note" id="rvPractice">${esc(t('rvPracticeNote'))}</p>
        <div class="stats auto mt-4">
          <div class="stat"><div class="k">${esc(t('wpm'))}</div><div class="v">${w}</div></div>
          <div class="stat"><div class="k">${esc(t('acc'))}</div><div class="v">${a}<small>%</small></div></div>
          <div class="stat"><div class="k">${esc(t('progress'))}</div><div class="v">${prog}<small>%</small></div></div>
          <div class="stat"><div class="k">${esc(t('time'))}</div><div class="v">${esc(fmtClock(p.elapsed))}</div></div>
        </div>
        <div class="chips mt-3">
          <span class="chip ${p.nAccent ? 'hot' : ''}">${esc(t('eAccent'))} · <b>${p.nAccent}</b></span>
          <span class="chip ${p.nSpace ? 'soft' : ''}">${esc(t(p.qc ? 'eSpaceQc' : 'eSpace'))} · <b>${p.nSpace}</b></span>
          <span class="chip">${esc(t('eOther'))} · <b>${p.nOther}</b></span></div>
        <p class="rv-note">${esc(t(p.qc ? 'rvAccNoteQc' : 'rvAccNote'))}</p>
        ${Array.isArray(p.fixes) && p.fixes.length ? `<section class="fixes mt-4" aria-labelledby="rvFixT"><h3 class="fix-h" id="rvFixT">${esc(t('rvFixTitle'))}</h3><p class="fix-lead">${esc(t('rvFixLead'))}</p><ul class="fix-list">${p.fixes.map(f => `<li><span class="fix-pair"><span class="fix-got" lang="${PL}">${f.got ? esc(f.got) : '—'}</span> <span aria-hidden="true">→</span> <b class="fix-want" lang="${PL}">${esc(f.want)}</b></span><span class="fix-why">${esc(f.why)}</span></li>`).join('')}</ul></section>` : ''}
        ${p.typed === 0 ? `<div class="flag mt-3">${esc(t('rvZero'))}</div>` : ''}`;
    }
    if (n === 2) {
      const pct = p.goal ? Math.min(100, Math.round((p.words / p.goal) * 100)) : 0;
      const used = p.det.filter(d => d.found).length;
      const secs = Math.round(p.secs), time = `${Math.floor(secs / 60)} min ${secs % 60} s`;
      return `<div class="stats auto mt-3">
          <div class="stat"><div class="k">${esc(t('m2resWords'))}</div><div class="v">${p.words}<small> / ${p.goal}</small></div></div>
          <div class="stat"><div class="k">${esc(t('m2resConn'))}</div><div class="v">${used}/2</div></div>
          <div class="stat"><div class="k">${esc(t('m2resTime'))}</div><div class="v" style="font-size:1.05rem">${esc(time)}</div></div>
        </div>
        <div class="goalbar mt-3" aria-hidden="true"><i style="width:${pct}%"></i></div>
        <p class="rv-note">${esc(p.words >= p.goal ? t('m2goalMet') : t('m2goalShort')(p.goal - p.words))}</p>
        <div class="eyebrow mt-4">${esc(t('m2connLabel'))}</div>
        <div class="chips mt-2">${p.conns.map((c, i) => { const d = p.det[i]; return `<span class="chip conn ${d.found ? 'ok' : 'miss'}">${d.found ? '✓' : '✗'} <b>${esc(c.fr)}</b> <small>· ${esc(t(d.found ? 'm2used' : 'm2missing'))}${d.accentMissing ? ' · ' + esc(t('m2noAccent')) : ''}</small></span>`; }).join('')}</div>
        ${p.words === 0 ? `<div class="flag mt-3">${esc(t('say2').empty)}</div>` : ''}
        ${Results.coach(p)}
        ${Results.draft(p)}
        ${p.react === null ? '' : `<p class="react-note">${esc(t('m2reactNote')(lang === 'en' ? p.react.toFixed(1) : p.react.toFixed(1).replace('.', ',')))}</p>`}`;
    }
    const letters = ['A', 'B', 'C', 'D'];
    return `<div class="rv-hero"><div class="result-score">${p.score}/3</div><div class="formula">${esc(t('m3resScore'))}</div></div>
      <div class="stats auto mt-4">
        <div class="stat"><div class="k">${esc(t('m3resTime'))}</div><div class="v">${esc(fmtClock(p.used))}</div></div>
        <div class="stat"><div class="k">${esc(t('m3resBlank'))}</div><div class="v">${p.blank}</div></div>
      </div>
      <div class="eyebrow mt-4">${esc(p.title)} · ${esc(t('rvDetail'))}</div>
      ${p.items.map((it, i) => `<div class="corr ${it.chosen === it.correct ? 'good' : 'bad'}"><div class="q-text" lang="${PL}">${i + 1}. ${esc(it.q)}</div>
        <div class="corr-line">${it.chosen === it.correct ? '✓' : '→'} ${esc(t('rvYours'))}: <span lang="${PL}">${it.chosen === null ? esc(t('rvNoAns')) : letters[it.chosen] + '. ' + esc(it.o[it.chosen])}</span></div>
        ${it.chosen === it.correct ? '' : `<div class="corr-line">${esc(t('rvRight'))}: <span lang="${PL}"><b>${letters[it.correct]}. ${esc(it.o[it.correct])}</b></span></div>`}
        <div class="why" lang="${PL}">${esc(it.why)}</div></div>`).join('')}`;
  },
  coach(p) {                               // Written Expression only: one thing that went well + at most 2 next steps (WritingCoach)
    const fb = WritingCoach.analyze(p); if (!fb) return '';
    return `<section class="fixes wfb mt-4" id="rvCoach" aria-labelledby="rvCoachT"><h3 class="fix-h" id="rvCoachT">${esc(t('m2coLabel'))}</h3>
      <p class="wfb-row"><b>${esc(t('m2coGood'))}</b> ${esc(fb.good)}</p>
      <div class="wfb-row"><b>${esc(t('m2coNext'))}</b>${fb.next.length ? `<ul class="obs mt-1">${fb.next.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ` ${esc(t('m2coNone'))}`}</div>
      ${fb.gram && fb.gram.length ? `<div class="wfb-row" id="rvGram"><b>${esc(t('m2grLabel'))}</b><ul class="obs mt-1">${fb.gram.map(x => `<li>${esc(x)}</li>`).join('')}</ul><p class="wfb-note">${esc(t('m2grNote'))}</p></div>` : ''}</section>`;
  },
  draft(p) {                               // Improv only: the learner's own text, softly marked, plus up to 3 remarks
    const text = String(p.text || ''), rv = ImprovReview.analyze(text, p.conns, p.det);
    if (!text.trim()) return `<div class="eyebrow mt-5">${esc(t('m2draftLabel'))}</div><p class="rv-note">${esc(t('m2draftEmpty'))}</p>`;
    return `<div class="flex flex-wrap items-center justify-between gap-2 mt-5"><div class="eyebrow">${esc(t('m2draftLabel'))}</div>
        <button type="button" class="btn alt btn-sm" id="rvCopyDraft">${esc(t('m2copy'))}</button></div>
      <div class="draft mt-2" id="rvDraft" lang="${PL}">${rv.html}</div>
      <p class="draft-legend">${esc(t('m2legend'))}</p>
      <p class="draft-status" id="rvCopyStatus" role="status" aria-live="polite"></p>
      <div class="eyebrow mt-4">${esc(t('m2reviewLabel'))}</div>
      ${rv.obs.length ? `<ul class="obs mt-2">${rv.obs.map(o => `<li class="obs-${o.kind}">${esc(o.text)}</li>`).join('')}</ul>` : `<p class="rv-note">${esc(t('m2reviewNone'))}</p>`}`;
  },
  copyDraft(p) {
    const btn = $('rvCopyDraft'), box = $('rvDraft'), status = $('rvCopyStatus'); if (!btn || !box) return;
    const text = String(p.text || '');
    const done = () => { btn.textContent = t('m2copied'); btn.classList.add('done'); Timers.after(() => { if (btn.isConnected) { btn.textContent = t('m2copy'); btn.classList.remove('done'); } }, 1800); };
    const manual = () => {
      quiet(() => { const r = document.createRange(); r.selectNodeContents(box); const s = getSelection(); s.removeAllRanges(); s.addRange(r); });
      let ok = false; try { ok = document.execCommand && document.execCommand('copy'); } catch (e) { ok = false; }
      if (ok) done(); else if (status) status.textContent = t('m2copyFail');
    };
    btn.addEventListener('click', () => {
      if (status) status.textContent = '';
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, manual);
        else manual();
      } catch (e) { manual(); }
    });
  },
  render() {
    const c = Results.cur; if (!c) return;
    const n = c.n, p = c.p, view = $('resultsView');
    const url = SITE.kit[lang] || '', ready = /^https:\/\//.test(url);
    const cta = ready
      ? `<a class="btn quill kit-cta" href="${esc(url)}" target="_blank" rel="noopener sponsored">${esc(t('kitCta'))}</a>`
      : `<span class="kit-status" role="status"><span class="dot" aria-hidden="true"></span>${esc(t('kitPrep'))}</span>${Feedback.ready()
          ? `<a class="kit-notify" href="${esc(Feedback.url('kit'))}" data-fb="kit" target="_blank" rel="noopener">${esc(t('kitNotify'))}</a>`
          : `<span class="kit-fine">${esc(t('kitPrepNote'))}</span>`}`;
    // Plume Training Kit: full card right after a writing practice (Improv), compact card after Sprint / Reading
    const kit = n === 2
      ? `<aside class="kit kit-full mt-5" id="rvKit">
        <p class="kit-lead">${esc(t('kitLead'))}</p>
        <div class="eyebrow">${esc(t('kitEyebrow'))}</div>
        <h3 class="h-serif" style="font-size:1.25rem;margin:2px 0 6px">${esc(t('kitTitle'))}</h3>
        <p style="margin:0 0 8px;max-width:60ch">${esc(t('kitText'))}</p>
        <ul class="kit-points">${t('kitPoints').map(x => `<li>${esc(x)}</li>`).join('')}</ul>
        <div class="flex flex-wrap items-center gap-3 mt-3">${cta}${ready ? `<span class="kit-fine">${esc(t('kitFine'))}</span>` : ''}</div>
      </aside>`
      : `<aside class="kit kit-compact mt-6" id="rvKit">
        <div class="eyebrow">${esc(t('kitEyebrow'))}</div>
        <h3 class="h-serif" style="font-size:1.1rem;margin:2px 0 4px">${esc(t('kitTitle'))}</h3>
        <p style="margin:0 0 8px;max-width:60ch">${esc(t('kitShort'))}</p>
        <div class="flex flex-wrap items-center gap-3">${cta}</div>
      </aside>`;
    const adsOn = !!(SITE.ads.client && SITE.ads.slot);
    const others = [1, 2, 3].filter(m => m !== n);
    view.innerHTML = `<div class="rv-card" role="dialog" aria-modal="true" aria-labelledby="rvTitle" tabindex="-1">
      <button type="button" class="rv-close" id="rvClose" aria-label="${esc(t('close'))}" title="${esc(t('close'))}"><span aria-hidden="true">×</span></button>
      <div class="eyebrow">${esc(t('rvEyebrow'))}${p.level ? ` <span class="chip lvl">${esc(t('rvLevel'))} ${esc(Levels.full(p.level))}</span>` : ''}</div>
      <h2 class="h-serif" id="rvTitle" style="font-size:1.45rem;margin:2px 0 2px">${esc(t('tab' + n))}${p.title && n === 1 ? ` <span class="rv-sub">· ${esc(p.title)}</span>` : ''}</h2>
      <p class="rv-note" style="margin:0 0 4px">${esc((t('rvReason') || {})[p.reason] || '')}</p>
      <div id="rvBody">${Results.body(n, p)}</div>
      ${n === 1 ? '<div id="rvBoard" class="mt-5"></div>' : ''}
      ${n === 2 ? kit : ''}
      <div class="rv-actions mt-5">
        <button type="button" class="btn quill" id="rvAgain">${esc(n === 3 ? (Levels.pool('reading').list.length > 1 ? t('m3again') : t('m3againSame')) : t('again'))}</button>
        ${n === 3 ? '' : `<button type="button" class="btn alt" id="rvNew">${esc(t('rvNew'))}</button>`}
        <span class="rv-switch"><span class="eyebrow">${esc(t('rvSwitch'))}</span>${others.map(m => `<button type="button" class="btn alt" data-go="${m}">${esc(t('tab' + m))}</button>`).join('')}</span>
      </div>
      <div id="rvGo" class="mt-5">${Results.goBox(n, c, ready)}</div>
      ${n === 2 ? '' : kit}
      <div class="ad-wrap mt-6${adsOn ? '' : ' ads-off'}" id="adWrap" ${adsOn ? '' : 'hidden aria-hidden="true"'}><div class="ad-label">${esc(t('adLabel'))}</div>
        <div class="ad-slot" id="adSlot" data-ad-client="${esc(SITE.ads.client)}" data-ad-slot="${esc(SITE.ads.slot)}"><span>${esc(t('adReserved'))}</span></div></div></div>`;
    $('rvClose').onclick = () => Results.close();
    $('rvAgain').onclick = () => { Results.hide(); safe(() => Modules[n].retry()); $('mod' + n).scrollIntoView({ behavior: 'smooth' }); };
    if ($('rvNew')) $('rvNew').onclick = () => { Results.hide(); safe(() => Modules[n].next()); $('mod' + n).scrollIntoView({ behavior: 'smooth' }); };
    view.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => { showMod(+b.dataset.go); window.scrollTo({ top: 0, behavior: 'smooth' }); }));
    Results.bindGo(n);
    Results.ads();
    if (n === 1) Results.board(p);
    if (n === 2) Results.copyDraft(p);
  },
  /* Continuity and exit: first "Shall we keep practising?" with the next mode in the rotation (Sprint → Written Expression → Reading → Sprint,
     same level filter). "Yes" opens a fresh exercise of that mode and starts it. "No" closes the screen with the feedback line
     (when Feedback.countResult() allowed it: 2nd result on, 5 days apart) or a short goodbye. */
  goMode(n) { return n % 3 + 1; },
  goBox(n, c, kitReady) {
    if (c.stage === 'ask') {
      const m = Results.goMode(n), lv = LEVELS.indexOf(Levels.cur) !== -1 ? ` · ${esc(Levels.full(Levels.cur))}` : '';
      return `<div class="go-box" role="group" aria-labelledby="rvGoQ"><p id="rvGoQ" class="go-q">${esc(t('goQ'))}</p>
        <p class="go-next">${esc(t('goNext'))} <b>${esc(t('tab' + m))}</b>${lv}</p>
        <div class="flex flex-wrap items-center gap-3"><button type="button" class="btn quill" id="rvGoYes">${esc(t('goYes'))}</button>
        <button type="button" class="fb-later" id="rvGoNo">${esc(t('goNo'))}</button></div></div>`;
    }
    if (c.stage === 'closed' && c.nudge) {
      return `<div class="fb-nudge" id="rvNudge"><p>${esc(t('nudgeQ'))}</p>
        <div class="flex flex-wrap items-center gap-3"><a class="btn alt" id="rvNudgeYes" href="${esc(Feedback.url('results'))}" data-fb="results" target="_blank" rel="noopener">${esc(t('nudgeYes'))}</a>
        <button type="button" class="fb-later" id="rvNudgeNo">${esc(t('nudgeNo'))}</button></div>
        ${kitReady ? '' : `<p class="go-kit"><a class="kit-notify" href="${esc(Feedback.url('kit'))}" data-fb="kit" target="_blank" rel="noopener">${esc(t('kitNotify'))}</a> <span class="kit-fine">· ${esc(t('kitTitle'))}</span></p>`}</div>`;
    }
    if (c.stage === 'closed') return `<p class="go-bye" role="status">${esc(t('goBye'))}</p>`;
    return '';
  },
  bindGo(n) {
    const box = $('rvGo'), c = Results.cur; if (!box || !c) return;
    const paint = () => { box.innerHTML = Results.goBox(n, c, /^https:\/\//.test(SITE.kit[lang] || '')); Results.bindGo(n); };
    if ($('rvGoYes')) $('rvGoYes').onclick = () => {
      const m = Results.goMode(n);
      if (m === currentMod) Results.hide(); else showMod(m);
      safe(() => Modules[m].next());
      $('mod' + m).scrollIntoView({ behavior: 'smooth', block: 'start' });
      // start right away: Improvisation and Reading have a start button; the Sprint clock starts on the first letter
      safe(() => { if (m === 2) $('m2startBtn').click(); else if (m === 3) $('m3startBtn').click(); else $('field').focus({ preventScroll: true }); });
    };
    if ($('rvGoNo')) $('rvGoNo').onclick = () => { c.stage = 'closed'; paint(); const f = box.querySelector('a, button, .go-bye'); if (f && f.focus) quiet(() => f.focus({ preventScroll: true })); };
    if ($('rvNudge')) {
      const off = () => { Feedback.snooze(); c.nudge = false; paint(); };
      $('rvNudgeNo').onclick = off;
      box.querySelectorAll('a[data-fb]').forEach(a => a.addEventListener('click', () => Timers.after(off, 0)));
    }
  },
  ads() {                                  // AdSense: empty placeholder until SITE.ads is filled and the page loads the AdSense script
    const slot = $('adSlot'); if (!slot || !SITE.ads.client || !SITE.ads.slot) return;
    quiet(() => {
      slot.innerHTML = `<ins class="adsbygoogle" style="display:block" data-ad-client="${esc(SITE.ads.client)}" data-ad-slot="${esc(SITE.ads.slot)}" data-ad-format="auto" data-full-width-responsive="true"></ins>`;
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    });
  },
  async board(p) {
    const tok = ++Results.tok, box = $('rvBoard'); if (!box) return;
    const lvl = LEVELS.indexOf(p.level) !== -1 ? p.level : '';
    if (lvl) store.set('pc_lb_lvl', lvl);
    if (!LB.live) {                        // demo (no server): no sample rows, no nickname form, only the player's own runs
      box.innerHTML = `<div class="eyebrow">${esc(t('myBests'))}${lvl ? ` <span class="chip lvl">${esc(t('rvLevel'))} ${esc(Levels.full(lvl))}</span>` : ''} <span class="chip lvl">${esc(plangName())}</span></div>
      <p class="rv-note lb-soon" style="margin:2px 0 8px">${esc(t('lbSoon'))} ${esc(t('lbMineLocal'))}</p>
      <div class="flex flex-wrap items-center gap-3 mt-2"><button type="button" class="btn alt" id="lbMine">${esc(t('lbSeeMine'))}</button></div>`;
      $('lbMine').onclick = () => Board.open();
      return;
    }
    const rows = await LB.rows(lvl); if (tok !== Results.tok) return;
    const mine = LB.mine();
    let qual = '';
    const done = Results.submitted[p.at];
    if (p.why) {
      const why = t('rvNo_' + p.why);
      qual = `<div class="flag" id="lbWhy">${esc(typeof why === 'function' ? why(accShown(p.acc)) : why)}</div>`;
    } else if (done) {
      qual = `<div class="lb-ok">${esc(t('lbDone')(done))}</div>`;
    } else {
      const rank = 1 + rows.filter(r => r.score > p.score).length;
      if (rank <= LB.TOP) {
        const prefill = esc(store.get('pc_nick', '') || '');
        qual = `<form id="lbForm" novalidate class="lb-form">
          <div class="lb-qual">${esc(rank <= LB.PRIZE ? t('lbQualify10')(rank) : t('lbQualify20')(rank))}</div>
          <label class="lb-label" for="lbNick">${esc(t('lbNickLabel'))}</label>
          <input id="lbNick" class="input" type="text" maxlength="16" autocomplete="nickname" autocapitalize="off" autocorrect="off" spellcheck="false" value="${prefill}">
          <div class="hint">${esc(t('lbNickHint'))}</div>
          <div class="err" id="lbErr" role="alert"></div>
          <button type="submit" class="btn quill">${esc(t('lbSubmit'))}</button></form>`;
      } else qual = `<div class="rv-note">${esc(t('lbOut'))}</div>`;
    }
    box.innerHTML = `<div class="eyebrow">${esc(t('lbEyebrow'))}${lvl ? ` <span class="chip lvl">${esc(t('rvLevel'))} ${esc(Levels.full(lvl))}</span>` : ''} <span class="chip lvl">${esc(plangName())}</span></div>
      <p class="rv-note" style="margin:2px 0 8px">${esc(resetText())}</p>
      ${qual}
      <div class="mt-3">${lbTable(rows, 5, mine)}</div>
      <div class="flex flex-wrap items-center gap-3 mt-2"><button type="button" class="btn alt" id="lbAll">${esc(t('lbSeeAll'))}</button></div>
      ${boardNotes()}`;
    const all = $('lbAll'); if (all) all.onclick = () => { if (lvl) LBView.pick(lvl, false); Board.open(); };
    const form = $('lbForm');
    if (form) form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const err = $('lbErr'), nick = $('lbNick').value;
      err.textContent = '';
      const res = await LB.submit(p, nick);   // no email here: the only optional email is in the feedback form (SITE.feedbackForm)
      if (!res.ok) { err.textContent = t('lbErr')[res.error] || t('lbErr').other; return; }
      Results.submitted[p.at] = res.rank;
      Results.board(p);
    });
  },
  onLang() { if (Results.cur) Results.render(); }
};

/* ranking sheet (opened from the header; disabled while a run is in progress) */
const plangName = () => (PRACTICE.name && (PRACTICE.name[lang] || PRACTICE.name.en)) || '';   // e.g. "English" / "Inglés"
const LBView = {
  lvl: null, tok: 0,
  level() {                                // chosen level > current level filter > last level played > B1 / first level
    if (LEVELS.indexOf(LBView.lvl) !== -1) return LBView.lvl;
    if (typeof Levels !== 'undefined' && LEVELS.indexOf(Levels.cur) !== -1) return Levels.cur;
    const saved = store.get('pc_lb_lvl', null);
    if (LEVELS.indexOf(saved) !== -1) return saved;
    return LEVELS.indexOf('B1') !== -1 ? 'B1' : LEVELS[0];
  },
  pick(v, redraw) { if (LEVELS.indexOf(v) === -1) return; LBView.lvl = v; store.set('pc_lb_lvl', v); if (redraw !== false) LBView.sheet(); },
  async sheet() {
    const box = $('lbBox'); if (!box) return;
    const lvl = LBView.level(), tok = ++LBView.tok;
    if (!LB.live) { box.innerHTML = `<p class="rv-note lb-soon">${esc(t('lbSoon'))} ${esc(t('lbMineLocal'))}</p>`; return; }   // demo: the personal top 10 (#boardTable) is the whole sheet
    const rows = await LB.rows(lvl), mine = LB.mine(); if (tok !== LBView.tok) return;
    const pills = LEVELS.map(c => `<button type="button" class="chip lb-lvl${c === lvl ? ' on' : ''}" data-lv="${esc(c)}" aria-pressed="${c === lvl}">${esc(Levels.label(c))}</button>`).join('');
    box.innerHTML = `<div class="lb-lvls" role="group" aria-label="${esc(t('lbLevelPick'))}">${pills}</div>
      <p class="rv-note" style="margin:6px 0 8px">${esc(resetText())}</p>${lbTable(rows, LB.TOP, mine)}${boardNotes()}`;
    box.querySelectorAll('.lb-lvl').forEach(b => b.addEventListener('click', () => LBView.pick(b.dataset.lv)));
  }
};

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
  quiet(() => { $('langGroup').setAttribute('aria-label', t('langLabel')); $('tabBar').setAttribute('aria-label', t('tabsLabel')); $('boardBtn').setAttribute('aria-label', t('board'));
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

/* =================== BANK + LEVELS (shared service; modules ask it for their pool) =================== */
/* Reads the data from exercises.js (window.PC_BANK). Invalid items are skipped, never thrown on.
   Levels.pool(mode) -> { list: [{ item, i }], fallback }  (i = index in the full bank of that mode).
   When the chosen level has nothing in a mode, the pool falls back to ALL levels and `fallback` is true,
   so the module shows a friendly note instead of an empty screen. */
const PCB = (window.PC_BANK && typeof window.PC_BANK === 'object') ? window.PC_BANK : {};
const LEVELS = (Array.isArray(PCB.levels) && PCB.levels.length) ? PCB.levels.slice() : ['A1', 'A2', 'B1', 'B2', 'C1'];
const RAW = (PCB.langs && (PCB.langs[PCB.active] || PCB.langs[PRACTICE.code])) || {};   // alias-safe: 'fr-CA' still finds fr
const lvlOf = (x) => (x && LEVELS.indexOf(x.level) !== -1) ? x.level : 'B1';
const isStr = (v) => typeof v === 'string' && v.trim().length > 0;
/* PROBLEMS[mode](item) -> '' when the item is usable, else a short reason (shown in the console, never on screen). */
const PROBLEMS = {
  sprint: (x) => !x ? 'empty' : !isStr(x.text) ? 'missing text' : !isStr(x.title) ? 'missing title' : '',
  improv: (x) => !x ? 'empty' : !isStr(x.text) ? 'missing text' : !(fin(x.goal) > 0) ? 'goal must be a number above 0' : '',
  connectors: (x) => !x ? 'empty' : !(isStr(x.fr) || isStr(x.word)) ? 'missing word (fr / word)' : !isStr(x.type) ? 'missing type' : '',
  reading: (x) => {
    if (!x) return 'empty';
    if (!isStr(x.text)) return 'missing text';
    if (!isStr(x.title)) return 'missing title';
    if (!Array.isArray(x.qs) || x.qs.length !== 3) return 'needs exactly 3 questions';
    for (let k = 0; k < 3; k++) {
      const q = x.qs[k];
      if (!q || !isStr(q.q)) return `question ${k + 1}: missing text`;
      if (!Array.isArray(q.o) || q.o.length !== 4 || !q.o.every(isStr)) return `question ${k + 1}: needs 4 options`;
      if (!Number.isInteger(q.a) || q.a < 0 || q.a > 3) return `question ${k + 1}: answer "a" must be 0, 1, 2 or 3`;
    }
    return '';
  }
};
/* Bank: each usable item gets a STABLE id (from exercises.js). Saved progress (pc_ex_id, pc_imp_last, pc_rd_last, `exId` in
   personal bests) points to the id, so adding or reordering items never sends the learner to the wrong exercise.
   A missing or repeated id still works (position-based id, flagged in the console) so a typo never blanks the screen. */
const Bank = {
  _c: {},
  list(mode) {
    if (Bank._c[mode]) return Bank._c[mode];
    const raw = Array.isArray(RAW[mode]) ? RAW[mode] : [], out = [], bad = [], noId = [], seen = new Set();
    raw.forEach((x, n) => {
      const why = quiet(() => (PROBLEMS[mode] ? PROBLEMS[mode](x) : ''), 'unreadable item');
      const tag = `#${n + 1}${x && isStr(x.id) ? ' ' + x.id : ''}`;
      if (why) { bad.push(`${tag} (${why})`); return; }
      if (mode === 'connectors') { out.push(isStr(x.fr) ? x : Object.assign({}, x, { fr: x.word })); return; }   // `fr` is the internal name of the word, whatever the language
      let id = isStr(x.id) ? x.id.trim() : '';
      if (!id || seen.has(id)) { noId.push(`${tag}${id ? ' (repeated id)' : ' (no id)'}`); id = `${PCB.active || 'xx'}_${mode}_pos${n + 1}`; }
      seen.add(id);
      out.push(id === x.id ? x : Object.assign({}, x, { id }));
    });
    quiet(() => {
      if (bad.length) console.warn(`[P&C] exercises.js · ${mode}: ${bad.length} item(s) skipped → ${bad.join('; ')}`);
      if (noId.length) console.warn(`[P&C] exercises.js · ${mode}: ${noId.length} item(s) without a unique id, using their position → ${noId.join('; ')}`);
    });
    return (Bank._c[mode] = out);
  },
  find(mode, id) { return typeof id === 'string' && id ? Bank.list(mode).findIndex(x => x.id === id) : -1; },   // -1 when unknown
  idAt(mode, i) { const x = Bank.list(mode)[i]; return x && x.id ? x.id : null; }
};
const Levels = {
  cur: (() => { const v = store.get('pc_level', 'all'); return v === 'all' || LEVELS.indexOf(v) !== -1 ? v : 'all'; })(),
  mode: null,
  set(v) { Levels.cur = (v === 'all' || LEVELS.indexOf(v) !== -1) ? v : 'all'; store.set('pc_level', Levels.cur); },
  label(code) { return code === 'all' ? t('lvlAll') : code === 'C1' ? t('lvlC1') : code; },       // C1 is shown as Advanced / Avanzado
  full(code) { return code === 'C1' ? 'C1 · ' + t('lvlC1') : code; },
  pool(mode) {
    const all = Bank.list(mode).map((item, i) => ({ item, i }));
    if (Levels.cur === 'all') return { list: all, fallback: false };
    const f = all.filter(x => lvlOf(x.item) === Levels.cur);
    return f.length ? { list: f, fallback: false } : { list: all, fallback: all.length > 0 };
  },
  next(mode, from) {                               // next absolute index inside the pool (wraps); first of the pool if `from` is not in it
    const P = Levels.pool(mode).list; if (!P.length) return 0;
    const pos = P.findIndex(x => x.i === from);
    return pos === -1 ? P[0].i : P[(pos + 1) % P.length].i;
  },
  keep(mode, from) { const P = Levels.pool(mode).list; if (!P.length) return 0; return P.some(x => x.i === from) ? from : P[0].i; },
  /* A pair with a teaching sense, fitted to the prompt: one connector to DEVELOP (add, explain, give a cause, sequence)
     + one to TURN or CLOSE (contrast, concede, consequence, conclusion; purpose in letters). Opinion prompts never get
     a sequence word; letters never get a concession. Level first, then the next levels up/down, then the whole bank. */
  PAIRS: {
    opinion: [['addition', 'reinforce', 'explain', 'cause', 'topic'], ['contrast', 'concession', 'consequence', 'conclusion']],
    letter: [['sequence', 'addition', 'cause', 'explain', 'reinforce'], ['consequence', 'conclusion', 'purpose', 'contrast']]
  },
  /* The two pools a pair is drawn from: [develop, contrast/close] for this prompt kind, closest level first
     (exact level, then ±1, then any). null when the bank has no such types (old banks). */
  pools(level, kind) {
    const all = Bank.list('connectors'), [DEV, TURN] = Levels.PAIRS[kind] || Levels.PAIRS.opinion;
    const li = LEVELS.indexOf(level), lvIn = (c, f) => Array.isArray(c.lv) && c.lv.some(f);
    const tiers = [(c) => lvIn(c, (v) => v === level), (c) => li !== -1 && lvIn(c, (v) => Math.abs(LEVELS.indexOf(v) - li) <= 1 && LEVELS.indexOf(v) !== -1), () => true];
    for (const inTier of tiers) {
      const pool = all.filter(inTier), a = pool.filter(c => DEV.indexOf(c.type) !== -1), b = pool.filter(c => TURN.indexOf(c.type) !== -1);
      if (a.length && b.length) return [a, b];
    }
    return null;
  },
  connectors(level, kind) {
    const pick = (a) => a[Math.floor(Math.random() * a.length)], P = Levels.pools(level, kind);
    if (P) return [pick(P[0]), pick(P[1])];
    return Levels.anyPair(level);                  // old banks without these types: any two of different type
  },
  anyPair(level) {
    let pool = Bank.list('connectors').filter(c => Array.isArray(c.lv) && c.lv.indexOf(level) !== -1);
    if (new Set(pool.map(c => c.type)).size < 2) pool = Bank.list('connectors');
    if (new Set(pool.map(c => c.type)).size < 2) return [];
    const a = pool[Math.floor(Math.random() * pool.length)];
    let b; do { b = pool[Math.floor(Math.random() * pool.length)]; } while (b === a || b.type === a.type);
    return [a, b];
  },
  note(mode) {                                     // one polite line under the level bar; hidden when everything is fine
    if (mode !== undefined) Levels.mode = mode;
    const el = $('lvlNote'); if (!el) return;
    if (!Levels.mode) { el.hidden = true; el.textContent = ''; return; }
    const P = Levels.pool(Levels.mode);
    if (!P.list.length) { el.hidden = false; el.textContent = t('lvlNoBank'); }
    else if (P.fallback) { el.hidden = false; el.textContent = t('lvlFallback')(Levels.label(Levels.cur)); }
    else { el.hidden = true; el.textContent = ''; }
  },
  paint() {
    document.querySelectorAll('#levelBar .lvl').forEach(b => { const on = b.dataset.level === Levels.cur; b.setAttribute('aria-pressed', String(on)); b.classList.toggle('on', on); });
    const sel = $('lvlSelect');                    // phone list: same levels, labels in the interface language
    if (sel) { [...sel.options].forEach(o => { o.textContent = t('lvlLabel') + ': ' + Levels.label(o.value); }); sel.value = Levels.cur; }   // "Level: B1": the visible label is hidden on phones
  }
};

/* =================== PRACTICE-LANGUAGE SELECTOR (FR · EN · ES), independent of the interface language (pc_lang) ===================
   Changing it: stops every clock, stores the choice (pc_plang), points PC_BANK.active at the new bank and reloads the page, so the sheet
   (character, key bar, accent rules, connectors), the bank and every module restart clean from one single source. It is locked while a run is in progress. */
const PLANG = {
  codes: ['fr', 'en', 'es'].filter(practiceReady),
  set(code) {
    if (busy || PLANG.codes.indexOf(code) === -1 || code === PRACTICE.code) return;
    Timers.clearAll();
    store.set('pc_plang', code);
    quiet(() => { PCB.active = code; });
    quiet(() => location.reload());
  },
  paint() {
    const bar = $('plangBar'); if (!bar) return;
    bar.hidden = PLANG.codes.length < 2;
    bar.querySelectorAll('[data-pcode]').forEach(b => {
      const c = b.dataset.pcode, s = PRACTICE_SHEETS[c], nm = s && s.name && s.name[lang];
      b.hidden = PLANG.codes.indexOf(c) === -1;
      b.setAttribute('aria-pressed', String(c === PRACTICE.code));
      if (nm) b.setAttribute('aria-label', nm);
    });
    const g = $('plangGroup'); if (g) g.setAttribute('aria-label', t('plangAria'));
  }
};
document.querySelectorAll('#plangBar [data-pcode]').forEach(b => b.addEventListener('click', () => PLANG.set(b.dataset.pcode)));

/* =================== MODULE I · TYPING SPRINT (isolated) =================== */
/* Owns: target text, phase, clock, error map, results, the accent bar, #mod1 DOM.
   Shares only services: Timers, Sound, Board, i18n (t), store. */
Modules[1] = (function TypingSprint() {
  const DURATION = 120, CRITICAL = 20, MAX_WPM = 130;
  const SP = () => Bank.list('sprint');
  let exIndex = (() => {                                  // saved by stable id; old saves (position only) still work
    const k = Bank.find('sprint', store.get('pc_ex_id', null)); if (k !== -1) return k;
    const old = PRACTICE.code === 'fr' ? store.get('pc_ex', 0) : 0; return Number.isInteger(old) && old >= 0 && SP().length ? old % SP().length : 0;
  })();
  exIndex = Levels.keep('sprint', exIndex);
  let target = '', spans = [];
  let phase = 'ready';           // ready | running | done
  let t0 = 0, timerId = null, lastSec = DURATION;
  let prev = '';
  let errors = new Map();        // mistakes: current aligned edits (key: target index * 2, +1 = extra char) + corrected ones ('f'+n) -> 'accent' | 'space' | 'other'
  let fixed = [], eraseCounted = false;   // kinds of mistakes the learner erased: one per erase streak, like before
  let hintCooldown = 0, mimeState = 'calm', lastSay = 'ready', suspect = false, atEndSaid = false;
  const field = $('field');

  /* ----- coach mime (the only mime that reacts) ----- */
  $('mimeCoach').innerHTML = mimeSVG('c');
  function setMime(state) {
    mimeState = state;
    const m = document.querySelector('#mimeCoach .mime'); if (m) m.setAttribute('data-state', state);
  }
  function say(key, warn) {
    lastSay = key;
    const b = $('bubble');
    b.textContent = I18N[lang].say[key] || '';
    b.classList.toggle('warn', !!warn);
  }

  /* ----- text ----- */
  const norm = (s) => String(s == null ? '' : s).replace(/[’‘ʼ]/g, "'").replace(/[   ]/g, ' ').replace(/\n/g, ' ');
  function loadExercise(i) {
    const n = SP().length, src = $('source'); src.innerHTML = ''; spans = [];
    if (!n) {                                         // no bank at all: friendly notice, field stays locked
      target = ''; src.textContent = t('lvlNoBank'); $('srcTitle').textContent = '—'; $('srcMeta').textContent = '';
      reset(); Levels.note('sprint'); return;
    }
    exIndex = ((i % n) + n) % n; store.set('pc_ex_id', Bank.idAt('sprint', exIndex));
    target = SP()[exIndex].text;
    const frag = document.createDocumentFragment();
    for (const ch of target) { const s = document.createElement('span'); s.textContent = ch; s.className = 'p'; frag.appendChild(s); spans.push(s); }
    src.appendChild(frag); src.scrollTop = 0;
    renderMeta();
    reset();
    Levels.note('sprint');
  }
  function renderMeta() {
    if (!target) return;
    const ex = SP()[exIndex], P = Levels.pool('sprint').list, pos = Math.max(0, P.findIndex(x => x.i === exIndex));
    $('srcTitle').textContent = `${ex.theme || ''} · ${ex.title}`;
    $('srcMeta').textContent = `${target.split(/\s+/).filter(w => /[\p{L}\d]/u.test(w)).length} ${t('words')} · ${lvlOf(ex)} · ${pos + 1}/${P.length}`;
  }
  function renderText(v) {
    const al = align(v);
    for (let j = 0; j < spans.length; j++) { const cls = clsFor(j, al); if (spans[j].className !== cls) spans[j].className = cls; }
    renderStrip(al);
    const cur = spans[Math.min(al.end, spans.length - 1)];
    if (cur) {
      const src = $('source'), top = cur.offsetTop - src.offsetTop;
      if (top < src.scrollTop + 8 || top > src.scrollTop + src.clientHeight - 48) src.scrollTop = Math.max(0, top - src.clientHeight / 3);
    }
  }

  /* ----- tolerant alignment -----
     The typed text is aligned with the model by a banded edit distance (free end: the part not typed yet costs nothing).
     An omitted, inserted or wrong character is ONE localized edit, so the rest of the text realigns with its real position
     instead of turning red from that point on. Cached per typed value, so stats, colors and the strip share one pass. */
  const BAND = 40;
  let alKey = null, alVal = null;
  const eqc = PRACTICE.apos ? (a, b) => a === b || (/[’‘ʼ']/.test(a) && /[’‘ʼ']/.test(b)) : (a, b) => a === b;   // english: every apostrophe form is the same character
  function omissionKind(j, T) { return T[j] === ' ' && DOUBLE_PUNCT.includes(T[j + 1] || '') ? 'space' : 'other'; }
  /* Quebec typography (pc_qc): the space before ? ! : ; is optional, so skipping it costs nothing and is never marked.
     Default (France): a missing space there is a typography NOTICE ('space'); it is shown but does not lower accuracy. */
  let qc = PRACTICE.regionalTypo === 'qc' && store.get('pc_qc', false) === true;   // toggle exists only where the sheet offers it
  const optSpace = (j, T) => qc && omissionKind(j, T) === 'space';
  function positional(V, T) {                        // fallback, only if the alignment band cannot be used
    const m = T.length, st = new Uint8Array(m), edits = []; let correct = 0;
    for (let i = 0; i < V.length; i++) {
      if (i >= m) { edits.push({ ti: m, ins: true, kind: 'other' }); continue; }
      if (eqc(V[i], T[i])) { st[i] = 1; correct++; } else { st[i] = 2; edits.push({ ti: i, ins: false, kind: classify(i, V[i], T) }); }
    }
    return { end: Math.min(V.length, m), correct, edits, st, ins: new Set() };
  }
  function align(v) {
    if (alVal && alKey === v) return alVal;
    const T = [...target], V = [...(v || '')], n = V.length, m = T.length, W = BAND, w = 2 * W + 1, INF = 65000;
    let out = null;
    try {
      const D = new Uint16Array((n + 1) * w).fill(INF);
      const at = (i, j) => { const d = j - i + W; return (j < 0 || j > m || d < 0 || d >= w) ? -1 : i * w + d; };
      for (let j = 0, c = 0; j <= Math.min(m, W); j++) { D[at(0, j)] = c; if (j < m) c += optSpace(j, T) ? 0 : 1; }
      for (let i = 1; i <= n; i++) {
        const lo = Math.max(0, i - W), hi = Math.min(m, i + W);
        for (let j = lo; j <= hi; j++) {
          let best = INF, k;
          if (j > 0 && (k = at(i - 1, j - 1)) >= 0 && D[k] < INF) best = Math.min(best, D[k] + (eqc(V[i - 1], T[j - 1]) ? 0 : 1));
          if ((k = at(i - 1, j)) >= 0 && D[k] < INF) best = Math.min(best, D[k] + 1);           // extra typed char
          if (j > 0 && (k = at(i, j - 1)) >= 0 && D[k] < INF) best = Math.min(best, D[k] + (optSpace(j - 1, T) ? 0 : 1));  // skipped model char (optional space: free)
          D[at(i, j)] = best;
        }
      }
      let end = -1, cost = INF;
      for (let j = Math.max(0, n - W); j <= Math.min(m, n + W); j++) {
        const k = at(n, j); if (k < 0) continue;
        if (D[k] < cost || (D[k] === cost && Math.abs(j - n) <= Math.abs(end - n))) { cost = D[k]; end = j; }
      }
      if (end >= 0 && cost < INF) {
        const st = new Uint8Array(m), ins = new Set(), edits = []; let correct = 0, i = n, j = end, guard = n + m + 2, k;
        const pmin = new Int32Array(m + 1).fill(-1), pmax = new Int32Array(m + 1).fill(-1);   // typed positions the path visits at each model boundary (for the word list in results)
        const mark = () => { if (pmin[j] === -1 || i < pmin[j]) pmin[j] = i; if (i > pmax[j]) pmax[j] = i; };
        while ((i > 0 || j > 0) && guard-- > 0) {
          mark();
          const cur = D[at(i, j)];
          if (i > 0 && j > 0 && (k = at(i - 1, j - 1)) >= 0 && D[k] + (eqc(V[i - 1], T[j - 1]) ? 0 : 1) === cur) {
            if (eqc(V[i - 1], T[j - 1])) { st[j - 1] = 1; correct++; } else { st[j - 1] = 2; edits.push({ ti: j - 1, ins: false, kind: classify(j - 1, V[i - 1], T) }); }
            i--; j--;
          } else if (i > 0 && (k = at(i - 1, j)) >= 0 && D[k] + 1 === cur) { ins.add(j); edits.push({ ti: j, ins: true, kind: 'other' }); i--; }
          else if (j > 0 && optSpace(j - 1, T) && (k = at(i, j - 1)) >= 0 && D[k] === cur) { st[j - 1] = 3; j--; }   // optional space left out: fine
          else if (j > 0 && (k = at(i, j - 1)) >= 0 && D[k] + 1 === cur) { st[j - 1] = 2; edits.push({ ti: j - 1, ins: false, kind: omissionKind(j - 1, T) }); j--; }
          else break;
        }
        mark();
        out = { end, correct, edits, st, ins, pmin, pmax };
      }
    } catch (e) { out = null; }
    alKey = v; alVal = out || positional(V, T);
    return alVal;
  }
  /* Results, "Keep in mind": up to 5 words of the model that are still wrong in the final copy, in text order, each with
     what was typed, the right form and one short reason (accent, capital letter, punctuation, missing word, spelling). */
  const bare = (x) => x.normalize('NFD').replace(/[̀-ͯ]/g, '');
  const lettersOf = (x) => x.replace(/[^\p{L}\p{N}]/gu, '');
  function wordFixes(v) {
    const al = align(v || ''); if (!al || !al.pmin) return [];
    const T = [...target], V = [...(v || '')], out = [], seen = new Set();
    for (let a = 0; a < Math.min(al.end, T.length) && out.length < 5;) {
      if (/\s/.test(T[a])) { a++; continue; }
      let b = a; while (b < T.length && !/\s/.test(T[b])) b++;
      const bad = (() => { for (let j = a; j < b; j++) if (al.st[j] === 2) return true; for (let j = a + 1; j < b; j++) if (al.ins.has(j)) return true; return false; })();
      if (bad && b <= al.end) {
        const want = T.slice(a, b).join(''), lo = al.pmin[a], hi = al.pmax[b];
        const got = lo >= 0 && hi >= lo ? V.slice(lo, hi).join('').trim() : '';
        if (got !== want && !seen.has(want + '|' + got)) {
          seen.add(want + '|' + got);
          let why;
          if (!got) why = t('fixMissing');
          else if (bare(got) === bare(want)) { const c = [...want].find((ch, x) => ch !== [...got][x] && bare(ch) !== ch) || [...want].find(ch => bare(ch) !== ch); why = c ? t('fixAccent')(c) : t('fixSpell'); }
          else if (got.toLowerCase() === want.toLowerCase() || bare(got).toLowerCase() === bare(want).toLowerCase()) why = t('fixCase');
          else if (lettersOf(got) === lettersOf(want)) why = t('fixPunct');
          else why = t('fixSpell');
          out.push({ got, want, why });
        }
      }
      a = b;
    }
    return out;
  }
  function clsFor(j, al) {
    let cls = j < al.end ? (al.st[j] === 1 || al.st[j] === 3 ? 'o' : 'x') : 'p';
    if (al.ins.has(j)) cls += ' i';
    if (j === al.end && phase !== 'done') cls += ' c';
    return cls;
  }

  /* ----- compact live strip: the segment around the cursor, pinned while the keyboard is open ----- */
  const strip = $('liveStrip'), SEG_BEFORE = 14, SEG_LEN = 70;
  function renderStrip(al) {
    const box = $('lsText'); if (!box) return;
    const T = [...target]; box.textContent = '';
    if (!T.length) return;
    let a = Math.max(0, al.end - SEG_BEFORE), steps = 0;
    while (a > 0 && T[a - 1] !== ' ' && steps++ < 16) a--;          // start on a word boundary
    const b = Math.min(T.length, a + SEG_LEN), frag = document.createDocumentFragment();
    const add = (txt, cls) => { const s = document.createElement('span'); s.textContent = txt; s.className = cls; frag.appendChild(s); };
    if (a > 0) add('… ', 'gap');
    for (let j = a; j < b; j++) add(T[j], clsFor(j, al));
    if (b < T.length) add(' …', 'gap');
    box.appendChild(frag);
  }

  /* ----- scoring (all divisions guarded) ----- */
  function classify(i, typed, tchars) {
    const want = tchars[i];
    if (BASE[want] && BASE[want] === typed) return 'accent';
    if (want === ' ' && DOUBLE_PUNCT.includes(tchars[i + 1] || '') && typed === tchars[i + 1]) return 'space';
    return 'other';
  }
  function compute(v) {
    const tchars = [...target], vchars = [...(v || '')], al = align(v || '');
    const correct = fin(al.correct);                                   // aligned matches: one slip no longer cascades
    const elapsed = phase === 'ready' ? 0 : Math.min(DURATION, Math.max(0, fin((performance.now() - t0) / 1000)));
    const minutes = Math.max(elapsed, 1) / 60;                       // never divides by 0
    const wpm = fin(elapsed < 2 ? 0 : (correct / 5) / minutes);      // too little time -> 0, not Infinity
    let nErr = 0; errors.forEach(k => { if (k !== 'space') nErr++; });   // the space notice never lowers accuracy
    const denom = correct + nErr;
    const acc = denom === 0 ? 100 : Math.min(100, Math.max(0, fin((correct / denom) * 100)));   // nothing typed -> 100
    const score = fin(wpm * Math.pow(acc / 100, 2));
    let a = 0, s = 0, o = 0; errors.forEach(k => { if (k === 'accent') a++; else if (k === 'space') s++; else o++; });
    return { wpm, acc, score, correct, typed: vchars.length, reached: Math.min(al.end, tchars.length), total: tchars.length, elapsed, nAccent: a, nSpace: s, nOther: o, qc };
  }
  function paintStats(r) {
    $('sWpm').textContent = Math.round(r.wpm);
    $('sAcc').textContent = Math.round(r.acc);
    $('sScore').textContent = Math.round(r.score);
    $('nAccent').textContent = r.nAccent; $('nSpace').textContent = r.nSpace; $('nOther').textContent = r.nOther;
    $('cAccent').classList.toggle('hot', r.nAccent > 0);
    $('cSpace').classList.toggle('soft', r.nSpace > 0);
  }

  /* ----- clock (driven by Timers) ----- */
  const fmt = (sec) => { const s = Math.max(0, Math.ceil(fin(sec))); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  function setCritical(on) {
    $('clock').classList.toggle('critical', on); $('lsClock').classList.toggle('critical', on);
    $('timebar').classList.toggle('critical', on);
    $('mod1').classList.toggle('critical', on);
  }
  function tick() {
    if (phase !== 'running') { if (timerId !== null) { Timers.stop(timerId); timerId = null; } return; }
    const rem = DURATION - fin((performance.now() - t0) / 1000);
    $('clock').textContent = fmt(rem); $('lsClock').textContent = fmt(rem);
    $('timefill').style.transform = `scaleX(${Math.min(1, Math.max(0, rem / DURATION))})`;
    const sec = Math.ceil(rem);
    if (sec !== lastSec) {
      lastSec = sec;
      if (sec <= CRITICAL && sec > 0) {
        Sound.tick(sec % 2);
        if (mimeState !== 'critical') { setMime('critical'); setCritical(true); say('critical', true); }
      }
      paintStats(compute(prev));
    }
    if (rem <= 0) finish('time');
  }

  /* ----- lifecycle ----- */
  function reset() {
    if (timerId !== null) { Timers.stop(timerId); timerId = null; }
    phase = 'ready'; prev = ''; errors = new Map(); fixed = []; eraseCounted = false; lastSec = DURATION; suspect = false; setBusy(false);
    alKey = null; alVal = null; $('lsClock').textContent = fmt(DURATION); $('lsClock').classList.remove('critical');
    strip.classList.remove('active'); $('mod1').classList.remove('kb');
    field.value = ''; field.readOnly = false; field.disabled = false;
    field.maxLength = [...target].length + 60;   // room for a few slips; a hint warns before the cap (see onInput)
    atEndSaid = false; $('finishBtn').hidden = true;
    if (!target) { field.readOnly = true; field.placeholder = ''; }
    $('clock').textContent = fmt(DURATION); $('timefill').style.transform = 'scaleX(1)';
    setCritical(false); setMime('calm'); say('ready');
    accents.setDisabled(false);
    $('startBtn').hidden = false;
    renderText(''); paintStats(compute('')); paintQc();
  }
  function begin() {
    phase = 'running'; t0 = performance.now(); lastSec = DURATION + 1; setBusy(true);
    setMime('typing'); say('typing');
    Sound.ding();
    $('startBtn').hidden = true; paintQc();
    timerId = Timers.every(tick, 150);
  }
  function finish(reason) {
    if (phase !== 'running') return;
    if (timerId !== null) { Timers.stop(timerId); timerId = null; }
    const r = compute(prev);
    phase = 'done';
    field.readOnly = true; field.blur(); $('finishBtn').hidden = true;
    accents.setDisabled(true);
    setCritical(false);
    if (reason === 'time') { $('clock').textContent = '0:00'; $('lsClock').textContent = '0:00'; $('timefill').style.transform = 'scaleX(0)'; Sound.alarm(); }
    else Sound.ding();
    strip.classList.remove('active'); $('mod1').classList.remove('kb');
    renderText(prev); paintStats(r); paintQc();

    r.flagged = r.wpm > MAX_WPM; r.reason = reason; r.rank = 0; r.suspect = suspect;
    r.why = LB.check({ typed: r.typed, score: r.score, wpm: r.wpm, acc: r.acc, elapsed: r.elapsed, suspect });   // null = rankable
    if (!r.why || r.why === 'acc') r.rank = Board.save({ score: Math.round(r.score * 10) / 10, wpm: Math.round(r.wpm), acc: Math.round(r.acc), exId: Bank.idAt('sprint', exIndex), lvl: lvlOf(SP()[exIndex]) });
    if (r.flagged) { setMime('calm'); say('flagged', true); }
    else if (r.typed === 0) { setMime('calm'); say('empty'); }
    else if (r.rank === 1) { setMime('victory'); say('record'); }
    else if (r.rank > 0) { setMime('victory'); say('victory'); }
    else { setMime('calm'); say(reason === 'time' ? 'plain' : 'done'); }
    r.at = new Date().toISOString(); r.title = SP()[exIndex].title; r.level = lvlOf(SP()[exIndex]);
    r.fixes = quiet(() => wordFixes(prev), []) || [];
    setBusy(false); Results.show(1, r);
  }

  /* ----- input (paste blocked, typing tracked) ----- */
  function blockPaste(e) { e.preventDefault(); say('paste', true); }
  field.addEventListener('paste', blockPaste);
  field.addEventListener('drop', blockPaste);
  field.addEventListener('dragover', (e) => e.preventDefault());
  field.addEventListener('cut', (e) => e.preventDefault());
  field.addEventListener('beforeinput', (e) => {
    if (phase === 'done') { e.preventDefault(); return; }
    const it = e.inputType || '';
    if (it === 'insertFromPaste' || it === 'insertFromDrop' || it === 'insertFromYank' || it === 'insertFromPasteAsQuotation') { blockPaste(e); return; }
    if (it === 'insertLineBreak' || it === 'insertParagraph') e.preventDefault();
  });
  field.addEventListener('keydown', (e) => { if (e.key === 'Enter') e.preventDefault(); });

  function onInput() {
    if (phase === 'done') return;
    const v = norm(field.value);
    if (phase === 'ready') { if (!v.length) return; begin(); }
    const tchars = [...target], vchars = [...v], pchars = [...prev];
    const keyOf = (e) => e.ti * 2 + (e.ins ? 1 : 0);
    const before = align(prev), had = new Map(before.edits.map(e => [keyOf(e), e.kind]));
    const al = align(v), cur = new Map(al.edits.map(e => [keyOf(e), e.kind]));
    // Erasing a mistake still counts it once (one per erase streak, same leniency as before); typing forward never double-counts.
    if (vchars.length < pchars.length) {
      const gone = [...had.keys()].filter(k => !cur.has(k)).sort((x, y) => x - y);
      if (gone.length && !eraseCounted) { fixed.push(had.get(gone[0])); eraseCounted = true; }
    } else if (vchars.length > pchars.length) eraseCounted = false;
    // Each wrong, skipped or extra character is one error at its real place in the model text; the rest realigns.
    errors = new Map(cur); fixed.forEach((kind, n) => errors.set('f' + n, kind));
    let hint = null;
    cur.forEach((kind, k) => { if (!had.has(k) && kind !== 'other') hint = kind; });
    if (vchars.length - pchars.length > 40) suspect = true;     // one input event adding a whole sentence = not typing
    prev = v;
    renderText(v);
    paintStats(compute(v));
    const now = performance.now();
    if (hint && mimeState !== 'critical' && now > hintCooldown) { say(hint, true); hintCooldown = now + 2500; }
    else if (!hint && mimeState === 'typing' && $('bubble').classList.contains('warn') && now > hintCooldown) say('typing');
    // Done on its own only when the text is exact. Reaching the last model character with mistakes earlier shows a
    // Finish button instead, so the learner can still go back and correct until the clock runs out.
    // "Exact" means what the learner sees: no mark left in the text. Same rules as the colors: every apostrophe form counts
    // as the same (English), and in Quebec mode the optional space before ? ! : ; may be skipped.
    if (v === target || (!!tchars.length && al.end === tchars.length && !al.edits.length)) { finish('complete'); return; }
    const atEnd = !!tchars.length && al.end === tchars.length && al.st[tchars.length - 1] === 1;
    $('finishBtn').hidden = !atEnd;
    if (atEnd && !atEndSaid && mimeState !== 'critical') { say('atEnd'); atEndSaid = true; }
    else if (!atEnd) atEndSaid = false;
    if (field.maxLength > 0 && field.value.length >= field.maxLength - 5 && now > hintCooldown) { say('nearMax', true); hintCooldown = now + 2500; }
  }
  field.addEventListener('input', onInput);
  const kbMode = () => quiet(() => window.matchMedia('(pointer: coarse), (max-width: 820px)').matches, false);
  field.addEventListener('focus', () => {
    if (phase !== 'done') { strip.classList.add('active'); $('mod1').classList.toggle('kb', kbMode()); }
    if (window.matchMedia('(pointer: coarse)').matches) Timers.after(() => field.scrollIntoView({ block: 'center', behavior: 'smooth' }), 320);
  });
  // No layout change on blur (a tap below the field must not move under the finger); the strip and compact text
  // are cleared on reset / finish instead.
  // Virtual keyboard opening/closing resizes the visual viewport: keep the field in view (the strip stays pinned on top).
  let vvTimer = null;
  quiet(() => window.visualViewport && window.visualViewport.addEventListener('resize', () => {
    if (document.activeElement !== field || phase === 'done' || $('mod1').hidden) return;
    if (vvTimer !== null) Timers.stop(vvTimer);
    vvTimer = Timers.after(() => { vvTimer = null; quiet(() => field.scrollIntoView({ block: 'center', behavior: 'auto' })); }, 120);
  }));

  /* ----- French accent bar (shared service) ----- */
  const accents = Accents($('accents'), () => field, () => phase !== 'done', () => say('nearMax', true));

  /* ----- buttons ----- */
  function paintQc() {
    quiet(() => { const hideA = !Object.keys(BASE).length, hideS = !DOUBLE_PUNCT; [['cAccent', hideA], ['cSpace', hideS]].forEach(([id, h]) => { const c = $(id); if (c) { c.hidden = h; c.style.display = h ? 'none' : ''; } }); });   // chips for marks this language does not have
    const b = $('qcBtn'); if (!b) return;
    if (PRACTICE.regionalTypo !== 'qc') { b.hidden = true; return; }
    b.classList.toggle('on', qc); b.setAttribute('aria-pressed', String(qc));
    b.title = t(qc ? 'qcHint' : 'qcOffHint'); b.disabled = phase === 'running';
    $('qcLabel').textContent = t('qcLabel');
    const sl = $('cSpace') && $('cSpace').querySelector('[data-i18n]'); if (sl) sl.textContent = t(qc ? 'eSpaceQc' : 'eSpace');
  }
  quiet(() => $('qcBtn').addEventListener('click', () => {
    if (phase === 'running') return;
    qc = !qc; store.set('pc_qc', qc); alKey = null; alVal = null; paintQc();
    if (phase === 'ready') { renderText(prev); paintStats(compute(prev)); }
  }));
  $('startBtn').addEventListener('click', () => { Sound.unlock(); field.focus(); });
  $('restartBtn').addEventListener('click', () => { reset(); field.focus(); });
  $('finishBtn').addEventListener('click', () => finish('complete'));
  $('nextBtn').addEventListener('click', () => loadExercise(Levels.next('sprint', exIndex)));

  loadExercise(exIndex);

  return {
    mount() { reset(); Levels.note('sprint'); },
    unmount() { reset(); },                          // stops the clock and clears the run
    onLang() {
      field.placeholder = target ? t('placeholder') : '';
      say(lastSay, $('bubble').classList.contains('warn'));
      renderMeta(); paintQc();
    },
    retry() { reset(); },
    next() { loadExercise(Levels.next('sprint', exIndex)); },
    onLevel() { loadExercise(Levels.keep('sprint', exIndex)); }
  };
})();

/* =================== MODULE II · IMPROVISATION (isolated) =================== */
/* Owns: #mod2, scenario + connectors, the two phases, its clock, its coach mime.
   Shares only services: Timers, Sound, Accents, Coach, i18n (t / lang). */
Modules[2] = (function Improv() {
  const PLAN = 60, WRITE = 240, CRITICAL = 20;
  const root = $('mod2');
  root.innerHTML = `
    <div class="eyebrow" data-i18n="m2eyebrow"></div>
    <h1 class="h-serif" style="font-size:1.55rem;margin:2px 0 0" data-i18n="m2title"></h1>
    <p class="intro work" id="m2intro"></p>
    <div class="stickybar">${coachHTML('m2')}
      <div class="chips mt-3"><span class="chip" id="m2ph1" data-i18n="m2phasePlan"></span><span class="chip" id="m2ph2" data-i18n="m2phaseWrite"></span><span class="chip" id="m2ph3" data-i18n="m2phaseDone"></span></div>
      <button type="button" class="sb-prompt" id="m2sbPrompt" aria-expanded="false" aria-controls="m2prompt" hidden><span class="sbp-text" id="m2sbText" lang="${PL}"></span><span class="sbp-conns" id="m2sbConns"></span></button></div>
    <div id="m2pre" class="work mt-4">
      <div class="conn-mode">
        <span class="eyebrow" data-i18n="m2connModeLabel"></span>
        <div class="pill-group" role="group" id="m2modeGroup"><button type="button" data-cmode="random" aria-pressed="true" data-i18n="m2modeRandom"></button><button type="button" data-cmode="pick" aria-pressed="false" data-i18n="m2modePick"></button></div>
      </div>
      <p class="pre-note mt-2"><span id="m2modeHint"></span> <span data-i18n="m2preNote"></span></p>
      <div class="conn-pick mt-2" id="m2pick" hidden>
        <label class="conn-pick-row"><span class="eyebrow" data-i18n="m2pickDev"></span><select class="conn-select" id="m2pickDev" lang="${PL}"></select></label>
        <label class="conn-pick-row"><span class="eyebrow" data-i18n="m2pickTurn"></span><select class="conn-select" id="m2pickTurn" lang="${PL}"></select></label>
      </div>
      <div class="flex flex-wrap items-center gap-3 mt-3">
        <button type="button" class="btn quill" id="m2startBtn" data-i18n="m2start"></button></div></div>
    <div id="m2body" class="work" hidden>
      <div class="eyebrow mt-4 flex items-center gap-2"><span data-i18n="m2scenarioLabel"></span><span class="chip lvl" id="m2lvl"></span></div>
      <div class="prompt mt-2" id="m2prompt" lang="${PL}"></div>
      <div class="eyebrow mt-4" data-i18n="m2connLabel"></div>
      <p class="pre-note conn-why" data-i18n="m2connWhy"></p>
      <div class="chips mt-2" id="m2conns"></div>
      <p class="conn-ex" id="m2connEx" aria-live="polite" hidden></p>
      <div class="flex items-center justify-between gap-2 mt-4 mb-2" data-keyrow><div class="eyebrow" data-i18n="keysLabel"></div><div class="eyebrow" style="text-transform:none;letter-spacing:0;font-weight:500" data-i18n="keysHint"></div></div>
      <div class="accents" id="m2accents"></div>
      <div class="eyebrow mt-4" id="m2notesLabel"></div>
      <textarea id="m2notes" class="field mt-2" lang="${PL}" rows="3" maxlength="600" ${NOASSIST}></textarea>
      <div id="m2writeBox" hidden>
        <div class="flex items-center justify-between gap-2 mt-4"><div class="eyebrow" id="m2editorLabel"></div><span class="chip" id="m2count">0</span></div>
        <textarea id="m2editor" class="field mt-2" lang="${PL}" rows="8" maxlength="3000" style="min-height:200px" ${NOASSIST}></textarea>
      </div>
      <div class="flex flex-wrap gap-2 mt-3">
        <button type="button" class="btn quill" id="m2skipBtn" data-i18n="m2skip"></button>
        <button type="button" class="btn quill" id="m2finishBtn" data-i18n="m2finish" hidden></button>
        <button type="button" class="btn alt" id="m2restartBtn" data-i18n="restart"></button>
      </div>
    </div>`;
  const coach = Coach('m2', 'say2', 'mod2');
  const notes = $('m2notes'), editor = $('m2editor');
  /* Touch keyboard open: a one-line copy of the situation and its connectors rides in the sticky bar, so the prompt stays
     visible while writing (same rule and same idea as the Sprint #liveStrip). Tapping it unfolds the whole text. */
  const kbMode = () => quiet(() => window.matchMedia('(pointer: coarse), (max-width: 820px)').matches, false);
  const sbp = $('m2sbPrompt');
  ['pointerdown', 'mousedown', 'touchstart'].forEach(ev => sbp.addEventListener(ev, (e) => { if (e.cancelable) e.preventDefault(); }, { passive: false }));   // keep the keyboard open
  sbp.addEventListener('touchend', (e) => { if (e.cancelable) { e.preventDefault(); sbp.click(); } }, { passive: false });
  sbp.addEventListener('click', () => { const o = !sbp.classList.contains('open'); sbp.classList.toggle('open', o); sbp.setAttribute('aria-expanded', String(o)); });
  function setKb(on) { root.classList.toggle('kb', !!on); if (!on) { sbp.classList.remove('open'); sbp.setAttribute('aria-expanded', 'false'); } }
  [notes, editor].forEach(f => f.addEventListener('focus', () => { if (phase === 'plan' || phase === 'write') setKb(kbMode()); }));
  const accents = Accents($('m2accents'), () => (phase === 'plan' ? notes : editor), () => phase === 'plan' || phase === 'write');

  let phase = 'ready';            // ready | plan | write | done
  /* Connector mode: 'random' (drawn, like the exam) or 'pick' (the learner chooses one to develop, one to contrast/close).
     pc_conn_mode is global; pc_conn_pick keeps the chosen words per practice language: { fr: { dev, turn }, … }. */
  let cmode = store.get('pc_conn_mode', 'random') === 'pick' ? 'pick' : 'random', pools = null;
  const PKEY = practiceCode(PC_BANK.active);
  const picks = () => { const all = store.get('pc_conn_pick', {}); return (all && typeof all === 'object' && all[PKEY]) || {}; };
  function savePick(dev, turn) { const all = store.get('pc_conn_pick', {}); const o = all && typeof all === 'object' ? all : {}; o[PKEY] = { dev, turn }; store.set('pc_conn_pick', o); }
  let scenario = null, conns = [], seen = [], lastId = store.get('pc_imp_last', null), exOpen = -1;   // lastId: stable id of the last scenario (not repeated next)   // exOpen: chip whose one-line example is shown
  let phaseT0 = 0, dur = PLAN, timerId = null, lastSec = PLAN, firstKeyAt = null, lastRes = null;

  /* ----- text utilities ----- */
  const countWords = (s) => (String(s || '').match(/[\p{L}\p{N}][\p{L}\p{N}'’\-]*/gu) || []).length;
  const detect = (text, c) => ConnMatch.detect(text, c);   // whole words, accent-insensitive; ambiguous words only in a connector position

  /* ----- scenario ----- */
  function loadScenario() {
    const P = Levels.pool('improv').list;
    if (!P.length) {                                  // no bank at all: friendly notice, start is disabled in reset()
      scenario = null; conns = []; seen = [false, false]; $('m2prompt').textContent = t('lvlNoBank'); $('m2lvl').textContent = '';
      renderConns(''); Levels.note('improv'); return;
    }
    let k, guard = 0; do { k = Math.floor(Math.random() * P.length); } while (P.length > 1 && P[k].item.id === lastId && guard++ < 50);
    scenario = P[k].item; lastId = scenario.id || null; store.set('pc_imp_last', lastId);
    pools = Levels.pools(lvlOf(scenario), scenario.kind);
    conns = Levels.connectors(lvlOf(scenario), scenario.kind); seen = [false, false]; exOpen = -1;
    renderPick();
    $('m2prompt').textContent = scenario.text; $('m2sbText').textContent = scenario.text; $('m2lvl').textContent = Levels.full(lvlOf(scenario));
    renderConns(editor.value); kindLabels();
    Levels.note('improv');
  }
  /* ----- connector mode (Surprise / Choose) ----- */
  function fillSelect(sel, list, want) {
    sel.innerHTML = '';
    list.forEach((c, i) => { const o = document.createElement('option'); o.value = String(i); o.textContent = `${c.fr} · ${connGloss(c)}`; sel.appendChild(o); });
    const k = Math.max(0, list.findIndex(c => c.fr === want)); sel.value = String(k); return list[k];
  }
  function renderPick() {
    const canPick = !!pools && !!scenario;
    if (cmode === 'pick' && !canPick) cmode = 'random';
    document.querySelectorAll('#m2modeGroup [data-cmode]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.cmode === cmode)); b.disabled = b.dataset.cmode === 'pick' && !canPick; });
    $('m2modeHint').textContent = t(cmode === 'pick' ? 'm2modeHintPick' : 'm2modeHintRandom');
    $('m2pick').hidden = cmode !== 'pick';
    if (cmode !== 'pick') return;
    const p = picks(), a = fillSelect($('m2pickDev'), pools[0], p.dev), b = fillSelect($('m2pickTurn'), pools[1], p.turn);
    conns = [a, b]; seen = [false, false]; exOpen = -1;
  }
  function onPick() {
    if (!pools) return;
    const a = pools[0][+$('m2pickDev').value] || pools[0][0], b = pools[1][+$('m2pickTurn').value] || pools[1][0];
    savePick(a.fr, b.fr); conns = [a, b]; seen = [false, false]; exOpen = -1; renderConns(editor.value);
  }
  $('m2pickDev').addEventListener('change', onPick);
  $('m2pickTurn').addEventListener('change', onPick);
  document.querySelectorAll('#m2modeGroup [data-cmode]').forEach(b => b.addEventListener('click', () => {
    if (phase !== 'ready' || b.disabled) return;
    const m = b.dataset.cmode; if (m === cmode) return;
    cmode = m; store.set('pc_conn_mode', cmode);
    if (cmode === 'random' && scenario) { conns = Levels.connectors(lvlOf(scenario), scenario.kind); seen = [false, false]; exOpen = -1; }
    renderPick(); renderConns(editor.value);
  }));
  function renderConns(v) {
    const box = $('m2conns'); box.innerHTML = '';
    conns.forEach((c, i) => {
      const d = detect(v, c), chip = document.createElement('button');
      chip.type = 'button'; chip.dataset.i = i;
      chip.className = 'chip conn' + (d.found ? ' ok' : '') + (exOpen === i ? ' open' : '');
      chip.setAttribute('aria-expanded', String(exOpen === i)); chip.setAttribute('aria-controls', 'm2connEx');
      chip.title = t('m2exHint');
      chip.innerHTML = `<span class="tick">${d.found ? '✓' : '○'}</span> <b lang="${PL}"></b> <small></small>`;
      chip.querySelector('b').textContent = c.fr; chip.querySelector('small').textContent = '· ' + connGloss(c);
      // keep the tablet keyboard open while writing (same guard as the French keys)
      ['pointerdown', 'mousedown', 'touchstart'].forEach(ev => chip.addEventListener(ev, (e) => { if (e.cancelable) e.preventDefault(); }, { passive: false }));
      chip.addEventListener('touchend', (e) => { if (e.cancelable) { e.preventDefault(); chip.click(); } }, { passive: false });
      chip.addEventListener('click', () => { exOpen = exOpen === i ? -1 : i; renderConns(editor.value); });
      box.appendChild(chip);
    });
    $('m2sbConns').textContent = conns.map(c => `${detect(v, c).found ? '✓' : '○'} ${c.fr}`).join('  ·  ');
    const ex = $('m2connEx'), c = conns[exOpen];
    if (c && c.ex) {
      ex.innerHTML = `<span class="k"></span> <span class="s" lang="${PL}"></span>`;
      ex.querySelector('.k').textContent = `${t('m2exLabel')} · ${c.fr}:`; ex.querySelector('.s').textContent = c.ex;
      ex.hidden = false;
    } else { ex.hidden = true; ex.textContent = ''; }
  }
  /* The intro, editor label and writing cue follow the prompt kind: an opinion asks for an introduction and a first
     argument, a letter (message, email) asks for the message itself. No scenario yet = the opinion wording. */
  const isLetter = () => !!scenario && scenario.kind === 'letter';
  function kindLabels() {
    $('m2intro').textContent = t(isLetter() ? 'm2introLetter' : 'm2intro');
    $('m2editorLabel').textContent = t(isLetter() ? 'm2editorLabelLetter' : 'm2editorLabel');
  }
  function setLabels() {
    kindLabels();
    $('m2notesLabel').textContent = t(phase === 'plan' || phase === 'ready' ? 'm2notesLabel' : 'm2notesLocked');
    $('m2skipBtn').hidden = phase !== 'plan'; $('m2finishBtn').hidden = phase !== 'write';
    $('m2restartBtn').hidden = phase === 'done';
    sbp.hidden = !(phase === 'plan' || phase === 'write') || !scenario; sbp.title = t('m2sbHint');
    $('m2ph1').classList.toggle('on', phase === 'plan'); $('m2ph2').classList.toggle('on', phase === 'write'); $('m2ph3').classList.toggle('on', phase === 'done');
    coach.label(t(phase === 'write' ? 'm2phaseWriteShort' : phase === 'done' ? 'm2phaseDone' : 'm2phasePlanShort'));
    notes.placeholder = t('m2notesPh'); editor.placeholder = t('m2editorPh');
    $('m2count').textContent = `${countWords(editor.value)} / ${scenario ? scenario.goal : 0}`;
    $('m2count').classList.toggle('ok', !!scenario && countWords(editor.value) >= scenario.goal);
  }

  /* ----- clock (Timers) ----- */
  function stopTimer() { if (timerId !== null) { Timers.stop(timerId); timerId = null; } }
  function tick() {
    if (phase !== 'plan' && phase !== 'write') { stopTimer(); return; }
    const rem = dur - fin((performance.now() - phaseT0) / 1000);
    coach.clock(rem); coach.bar(rem / dur);
    const sec = Math.ceil(rem);
    if (sec !== lastSec) {
      lastSec = sec;
      if (sec <= CRITICAL && sec > 0) {
        Sound.tick(sec % 2);
        if (coach.state !== 'critical') { coach.mime('critical'); coach.critical(true); coach.say('critical', true); }
      }
    }
    if (rem <= 0) { if (phase === 'plan') toWrite('time'); else finish('time'); }
  }

  /* ----- lifecycle ----- */
  function reset() {
    stopTimer();
    phase = 'ready'; firstKeyAt = null; lastRes = null; seen = [false, false]; lastSec = PLAN;
    notes.value = ''; editor.value = ''; notes.readOnly = false; editor.readOnly = false;
    $('m2pre').hidden = false; $('m2body').hidden = true; $('m2writeBox').hidden = true; setBusy(false);
    coach.critical(false); coach.mime('calm'); coach.say('ready'); coach.clock(PLAN); coach.bar(1);
    accents.setDisabled(true); renderConns(''); setLabels(); setKb(false);
    $('m2startBtn').disabled = !scenario || conns.length < 2;
  }
  function start() {
    if (!scenario || conns.length < 2) return;
    Sound.unlock(); Sound.ding(); setBusy(true);
    phase = 'plan'; dur = PLAN; phaseT0 = performance.now(); lastSec = PLAN + 1;
    $('m2pre').hidden = true; $('m2body').hidden = false;
    accents.setDisabled(false); coach.mime('typing'); coach.say('plan'); setLabels();
    timerId = Timers.every(tick, 150);
    notes.focus({ preventScroll: true });
  }
  function toWrite(reason) {
    if (phase !== 'plan') return;
    stopTimer();
    phase = 'write'; dur = WRITE; phaseT0 = performance.now(); lastSec = WRITE + 1; firstKeyAt = null;
    notes.readOnly = true; $('m2writeBox').hidden = false;
    Sound.ding();
    coach.critical(false); coach.mime('typing'); coach.say(reason === 'time' ? 'locked' : isLetter() ? 'writeLetter' : 'write');
    coach.clock(WRITE); coach.bar(1); setLabels();
    timerId = Timers.every(tick, 150);
    editor.focus({ preventScroll: true });
    editor.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  function finish(reason) {
    if (phase !== 'write') return;
    stopTimer();
    const now = performance.now(), v = editor.value;
    phase = 'done'; editor.readOnly = true; notes.readOnly = true; editor.blur(); accents.setDisabled(true); setKb(false);
    coach.critical(false);
    if (reason === 'time') { coach.clock(0); coach.bar(0); Sound.alarm(); } else Sound.ding();
    const words = countWords(v), det = conns.map(c => detect(v, c));
    lastRes = { words, goal: scenario.goal, det, conns: conns.slice(), reason, level: lvlOf(scenario), kind: scenario.kind || '', text: String(v || '').slice(0, 3000),
                react: firstKeyAt === null ? null : Math.max(0, (firstKeyAt - phaseT0) / 1000),
                secs: Math.min(WRITE, Math.max(0, fin((now - phaseT0) / 1000))) };
    const win = words >= scenario.goal && det.every(d => d.found);
    if (words === 0) { coach.mime('calm'); coach.say('empty'); }
    else if (win) { coach.mime('victory'); coach.say('win'); }
    else { coach.mime('calm'); coach.say(reason === 'time' ? 'timeup' : 'close'); }
    setBusy(false); setLabels(); Results.show(2, lastRes);
  }
  /* ----- input ----- */
  function blockPaste(e) { e.preventDefault(); coach.say('paste', true); }
  [notes, editor].forEach(f => {
    f.addEventListener('paste', blockPaste); f.addEventListener('drop', blockPaste); f.addEventListener('dragover', (e) => e.preventDefault());
    f.addEventListener('cut', (e) => e.preventDefault());
    f.addEventListener('beforeinput', (e) => {
      if (f.readOnly) { e.preventDefault(); return; }
      const it = e.inputType || '';
      if (it === 'insertFromPaste' || it === 'insertFromDrop' || it === 'insertFromYank' || it === 'insertFromPasteAsQuotation') blockPaste(e);
    });
  });
  editor.addEventListener('input', () => {
    if (phase !== 'write') return;
    const v = editor.value;
    if (firstKeyAt === null && v.length) firstKeyAt = performance.now();
    renderConns(v); setLabels();
    conns.forEach((c, i) => { const f = detect(v, c).found; if (f && !seen[i]) { seen[i] = true; if (coach.state !== 'critical') coach.say('found'); } if (!f) seen[i] = false; });
  });
  editor.addEventListener('focus', () => { if (window.matchMedia('(pointer: coarse)').matches) Timers.after(() => editor.scrollIntoView({ block: 'center', behavior: 'smooth' }), 320); });

  $('m2startBtn').addEventListener('click', start);
  $('m2skipBtn').addEventListener('click', () => toWrite('skip'));
  $('m2finishBtn').addEventListener('click', () => finish('manual'));
  $('m2restartBtn').addEventListener('click', reset);

  loadScenario(); reset();
  return {
    mount() { reset(); Levels.note('improv'); },
    unmount() { reset(); },
    retry() { reset(); },
    next() { loadScenario(); reset(); },
    onLevel() { loadScenario(); reset(); },
    onLang() { coach.refresh(); if (phase === 'ready') renderPick(); renderConns(editor.value); setLabels(); if (scenario) $('m2lvl').textContent = Levels.full(lvlOf(scenario)); else $('m2prompt').textContent = t('lvlNoBank'); }
  };
})();

/* =================== MODULE III · SPEED READING (isolated) =================== */
/* Owns: #mod3, current text/answers, its 3-minute clock, its coach mime. Layout is CSS (.split): side by side on wide
   screens, stacked on tablets/phones, with a sticky clock so it stays visible while scrolling. */
Modules[3] = (function Reading() {
  const DURATION = 180, CRITICAL = 20, LETTERS = ['A', 'B', 'C', 'D'];
  const root = $('mod3');
  root.innerHTML = `
    <div class="eyebrow" data-i18n="m3eyebrow"></div>
    <h1 class="h-serif" style="font-size:1.55rem;margin:2px 0 0" data-i18n="m3title"></h1>
    <p class="intro work" data-i18n="m3intro"></p>
    <div class="stickybar">${coachHTML('m3')}
      <div class="chips mt-3"><span class="chip on" id="m3answered"></span></div></div>
    <div id="m3pre" class="work flex flex-wrap items-center gap-3 mt-4">
      <button type="button" class="btn quill" id="m3startBtn" data-i18n="m3start"></button>
      <span class="pre-note" data-i18n="m3preNote"></span></div>
    <div id="m3body" hidden class="work mt-4">
      <div class="split">
        <article class="readbox"><div class="source-title" id="m3tag"></div><h2 class="h-serif" id="m3textTitle" style="font-size:1.2rem;margin:2px 0 8px"></h2>
          <div class="source readtext" id="m3text" lang="${PL}"></div></article>
        <div id="m3qs"></div>
      </div>
      <div class="flex flex-wrap gap-2 mt-4">
        <button type="button" class="btn quill" id="m3submitBtn" data-i18n="m3submit"></button>
        <button type="button" class="btn alt" id="m3restartBtn" data-i18n="restart"></button>
      </div>
    </div>`;
  const coach = Coach('m3', 'say3', 'mod3');
  let phase = 'ready';            // ready | running | done
  const RD = () => Bank.list('reading');
  let idx = 0, item = null;
  {                                               // first text: random inside the level, never the one read last time (stable id)
    const P0 = Levels.pool('reading').list, last = store.get('pc_rd_last', null), P1 = P0.length > 1 ? P0.filter(x => x.item.id !== last) : P0;
    idx = P1.length ? P1[Math.floor(Math.random() * P1.length)].i : 0;
  }
  let answers = [null, null, null], t0 = 0, timerId = null, lastSec = DURATION, lastRes = null;
  /* Shuffled options: shown[qi] = { o: options in the order shown, a: position of the right one in that order }.
     The bank keeps its original order and its own `a`; only this map is used to grade and to correct, so A/B/C/D
     never leak the answer and the correction always matches what the learner saw. */
  let shown = [], prevRight = null;
  function shuffleQ(q, avoid) {
    let order = [0, 1, 2, 3], tries = 0;
    do {
      for (let k = order.length - 1; k > 0; k--) { const r = Math.floor(Math.random() * (k + 1)); const tmp = order[k]; order[k] = order[r]; order[r] = tmp; }
    } while (avoid !== null && avoid !== undefined && order.indexOf(q.a) === avoid && tries++ < 12);   // a repeated text: the right answer moves
    return { o: order.map(k => q.o[k]), a: order.indexOf(q.a) };
  }

  function renderItem() {
    item = RD()[idx] || null;
    const box = $('m3qs'); box.innerHTML = '';
    if (!item) { $('m3tag').textContent = ''; $('m3textTitle').textContent = ''; $('m3text').textContent = t('lvlNoBank'); return; }   // no bank: notice, start is disabled
    $('m3tag').textContent = `${item.theme || ''} · ${Levels.full(lvlOf(item))}`; $('m3textTitle').textContent = item.title; $('m3text').textContent = item.text;
    const again = prevRight && prevRight.id === item.id ? prevRight.a : null;
    shown = item.qs.map((q, qi) => quiet(() => shuffleQ(q, again ? again[qi] : null), { o: q.o.slice(), a: q.a }));
    prevRight = { id: item.id, a: shown.map(x => x.a) };
    item.qs.forEach((q, qi) => {
      const wrap = document.createElement('div'); wrap.className = 'q'; wrap.setAttribute('role', 'radiogroup'); wrap.setAttribute('aria-labelledby', 'm3q' + qi);
      const h = document.createElement('div'); h.className = 'q-text'; h.id = 'm3q' + qi; h.lang = PL; h.textContent = `${qi + 1}. ${q.q}`; wrap.appendChild(h);
      shown[qi].o.forEach((o, oi) => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'opt'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', 'false');
        b.dataset.q = qi; b.dataset.o = oi; b.lang = PL;
        b.innerHTML = '<span class="ltr"></span><span class="otxt"></span>';
        b.querySelector('.ltr').textContent = LETTERS[oi]; b.querySelector('.otxt').textContent = o;
        b.addEventListener('click', () => choose(qi, oi)); wrap.appendChild(b);
      });
      box.appendChild(wrap);
    });
  }
  function paintAnswers() {
    document.querySelectorAll('#m3qs .opt').forEach(b => b.setAttribute('aria-checked', String(answers[+b.dataset.q] === +b.dataset.o)));
    $('m3answered').textContent = t('m3answered')(answers.filter(a => a !== null).length);
  }
  function choose(qi, oi) { if (phase !== 'running') return; answers[qi] = oi; paintAnswers(); }

  function stopTimer() { if (timerId !== null) { Timers.stop(timerId); timerId = null; } }
  function tick() {
    if (phase !== 'running') { stopTimer(); return; }
    const rem = DURATION - fin((performance.now() - t0) / 1000);
    coach.clock(rem); coach.bar(rem / DURATION);
    const sec = Math.ceil(rem);
    if (sec !== lastSec) {
      lastSec = sec;
      if (sec <= CRITICAL && sec > 0) {
        Sound.tick(sec % 2);
        if (coach.state !== 'critical') { coach.mime('critical'); coach.critical(true); coach.say('critical', true); }
      }
    }
    if (rem <= 0) finish('time');
  }
  function reset() {
    stopTimer();
    phase = 'ready'; answers = [null, null, null]; lastSec = DURATION; lastRes = null;
    $('m3pre').hidden = false; $('m3body').hidden = true; setBusy(false);
    coach.critical(false); coach.mime('calm'); coach.say('ready'); coach.label(t('time')); coach.clock(DURATION); coach.bar(1);
    renderItem(); paintAnswers();
    $('m3submitBtn').hidden = false; $('m3restartBtn').hidden = false;
    $('m3startBtn').disabled = !item;
  }
  function start() {
    if (!item) return;
    Sound.unlock(); Sound.ding(); setBusy(true);
    phase = 'running'; t0 = performance.now(); lastSec = DURATION + 1;
    $('m3pre').hidden = true; $('m3body').hidden = false;
    coach.mime('typing'); coach.say('read');
    timerId = Timers.every(tick, 150);
  }
  function finish(reason) {
    if (phase !== 'running') return;
    stopTimer();
    const used = Math.min(DURATION, Math.max(0, fin((performance.now() - t0) / 1000)));
    phase = 'done'; coach.critical(false);
    if (reason === 'time') { coach.clock(0); coach.bar(0); Sound.alarm(); } else Sound.ding();
    const score = item.qs.reduce((n, q, i) => n + (answers[i] === shown[i].a ? 1 : 0), 0);
    lastRes = { score, used, blank: answers.filter(a => a === null).length, reason, title: item.title, level: lvlOf(item),
                items: item.qs.map((q, k) => ({ q: q.q, o: shown[k].o, chosen: answers[k], correct: shown[k].a, why: q.why })) };
    store.set('pc_rd_last', item.id || null);
    if (score >= 2) { coach.mime('victory'); coach.say('win'); }
    else { coach.mime('calm'); coach.say(reason === 'time' ? 'timeup' : 'low'); }
    setBusy(false); Results.show(3, lastRes);
  }
  $('m3startBtn').addEventListener('click', start);
  $('m3submitBtn').addEventListener('click', () => finish('manual'));
  $('m3restartBtn').addEventListener('click', reset);

  reset();
  return {
    mount() { reset(); Levels.note('reading'); },
    unmount() { reset(); },
    retry() {                                     // "Try again": next text of the level when there is one; same text only if it is the only one (options reshuffled, right answers moved)
      if (Levels.pool('reading').list.length > 1) idx = Levels.next('reading', idx);
      reset(); Levels.note('reading');
    },
    next() { idx = Levels.next('reading', idx); reset(); Levels.note('reading'); },
    onLevel() { idx = Levels.keep('reading', idx); reset(); Levels.note('reading'); },
    onLang() { coach.refresh(); coach.label(t('time')); paintAnswers(); if (item) $('m3tag').textContent = `${item.theme || ''} · ${Levels.full(lvlOf(item))}`; else $('m3text').textContent = t('lvlNoBank'); }
  };
})();

/* =================== FEEDBACK (isolated: links to an external form, no timers, no modals) =================== */
/* Owns: #fbLink in the footer and every a[data-fb] (results nudge, kit card). The form itself (Tally) holds the optional email and
   the two unchecked consent boxes, and records their date and text. Context goes as URL params: where, mode, ui, practice, level, v
   (Tally only keeps them if the form has hidden fields with those names). pc_results counts results shown; pc_fb_last is the last
   time the learner opened the form or said "Not now". Never touches clocks, Accents, Coach or Results state. */
const Feedback = (function () {
  const CTX_BY_MOD = { 1: 'sprint', 2: 'improv', 3: 'reading' }, GAP = 5 * 864e5, FROM = 1;   // public beta: ask from the 1st result (was 2), still at most every 5 days
  const ver = () => { const sc = document.querySelector('script[src*="app.js"]'), m = sc && /[?&]v=([\w.-]+)/.exec(sc.getAttribute('src') || ''); return m ? m[1] : ''; };
  const ready = () => /^https:\/\//.test(SITE.feedbackForm || '');
  function url(where) {
    if (!ready()) return 'mailto:' + (SITE.feedbackEmail || 'lifeandgently@gmail.com') + '?subject=' + encodeURIComponent('[Plume & Chrono] Feedback');
    const q = { where: where || 'footer', mode: CTX_BY_MOD[currentMod] || '', ui: lang, practice: practiceCode(PRACTICE.code), level: (typeof Levels !== 'undefined' && Levels.cur) || '', v: ver() };
    return SITE.feedbackForm + (SITE.feedbackForm.indexOf('?') === -1 ? '?' : '&') + Object.keys(q).map(k => k + '=' + encodeURIComponent(q[k])).join('&');
  }
  const snooze = () => store.set('pc_fb_last', Date.now());
  function countResult() {                 // called once per results screen: true = show the "How did it go?" nudge
    const n = (+store.get('pc_results', 0) || 0) + 1; store.set('pc_results', n);
    const last = +store.get('pc_fb_last', 0) || 0;
    return ready() && n >= FROM && Date.now() - last > GAP;
  }
  function init() {
    // fresh context right before the browser follows the link (tap, click, long press "open in new tab")
    const fresh = (e) => { const a = e.target && e.target.closest && e.target.closest('a[data-fb]'); if (a) a.href = url(a.dataset.fb); return a; };
    document.addEventListener('pointerdown', fresh, true);
    document.addEventListener('click', (e) => { if (fresh(e)) snooze(); }, true);
    onLang();
  }
  function onLang() { const a = $('fbLink'); if (a) a.href = url('footer'); }
  return { init, onLang, url, ready, countResult, snooze };
})();

/* =================== WELCOME GUIDE (isolated: one card, no timers, no sound) ===================
   Owns: #welcomeSheet and #guideBtn (footer). Opens by itself while localStorage has no pc_onboarding_done = "1", and again 7 days after it was last closed (pc_onboarding_at);
   the Guide button opens it again. Every text comes from I18N in the interface language only. Its EN | ES | FR buttons call
   setLang() (same as the header). The practice and level buttons are only a draft until "Start practicing" or Escape:
   then the level goes through Levels / pickLevel() and a new practice language through PLANG.set() (same reload as the
   header selector). Never opens while a run is in progress. */
const Welcome = (function () {
  const KEY = 'pc_onboarding_done', DELAY = 1500;   // ms before the card opens by itself on the first visit (the Guide button opens it at once)
  // Weekly reminder (v=20261202a, Seba): the card opens by itself again 7 days after it was last closed. pc_onboarding_at keeps that time (ms).
  // A "1" saved before this version has no time yet: the clock starts on this visit, so those visitors see it again a week later.
  const AT = 'pc_onboarding_at', WEEK = 7 * 24 * 60 * 60 * 1000;
  const done = () => { try {
    if (localStorage.getItem(KEY) !== '1') return false;
    const at = Number(localStorage.getItem(AT)), now = Date.now();
    if (!at || !isFinite(at) || at > now) { localStorage.setItem(AT, String(now)); return true; }   // no time, or a clock moved back: start counting now
    return now - at < WEEK;
  } catch (e) { return true; } };   // storage blocked: never nag
  const markDone = () => { try { localStorage.setItem(KEY, '1'); localStorage.setItem(AT, String(Date.now())); } catch (e) {} };
  let pick = null, opener = null;
  const box = () => $('welcomeSheet');
  const isOpen = () => { const b = box(); return !!b && !b.hidden; };
  function render() {
    const b = box(); if (!b || !pick) return;
    const fb = t('fbOpen'), test = esc(t('wTest')(fb)).replace(esc(fb), `<b>${esc(fb)}</b>`);
    const ui = ['en', 'es', 'fr'].map(l => `<button type="button" data-wlang="${l}" aria-pressed="${l === lang}">${l.toUpperCase()}</button>`).join('');
    const pl = ['en', 'fr', 'es'].filter(c => PLANG.codes.indexOf(c) !== -1).map(c => { const nm = (PRACTICE_SHEETS[c].name || {})[lang] || c;
      return `<button type="button" class="w-opt w-pl" data-wpl="${c}" aria-pressed="${c === pick.pl}"><b>${c.toUpperCase()}</b><span>${esc(nm)}</span></button>`; }).join('');
    const lv = ['all'].concat(LEVELS).map(v => `<button type="button" class="w-opt w-lv" data-wlv="${v}" aria-pressed="${v === pick.lv}">${esc(Levels.label(v))}</button>`).join('');
    b.innerHTML = `<div class="sheet welcome" role="dialog" aria-modal="true" aria-labelledby="wTitle" aria-describedby="wIntro">
      <div class="w-top"><span class="w-beta">${esc(t('wBeta'))}</span><div class="pill-group w-ui" role="group" aria-label="${esc(t('langLabel'))}">${ui}</div></div>
      <div class="w-brand"><svg class="pc-mark" width="36" height="36" aria-hidden="true" focusable="false"><use href="#pcMark"/></svg><h2 class="w-title" id="wTitle"><span class="w-hello">${esc(t('wHello'))}</span><span class="brand-name">Plume <em>&amp;</em> Chrono</span></h2></div>
      <p class="w-intro" id="wIntro">${esc(t('wIntro'))}</p>
      <div class="w-step"><h3 class="w-h">${esc(t('wStep1'))}</h3><div class="w-pls" role="group" aria-label="${esc(t('plangAria'))}">${pl}</div></div>
      <div class="w-step"><h3 class="w-h">${esc(t('wStep2'))}</h3><div class="w-lvs" role="group" aria-label="${esc(t('lvlLabel'))}">${lv}</div></div>
      <p class="w-test">${test}</p>
      <button type="button" class="btn quill w-go" id="wStart">${esc(t('wStart'))}</button>
    </div>`;
  }
  function open() {
    const b = box(); if (!b || busy || isOpen()) return;
    safe(() => Board.close());
    pick = { pl: PRACTICE.code, lv: Levels.cur };
    opener = document.activeElement;
    render(); b.hidden = false;
    document.documentElement.classList.add('w-lock');
    quiet(() => $('wStart').focus({ preventScroll: true }));
  }
  function apply() {                               // "Start practicing" and Escape: keep the current choices
    if (!isOpen()) return;
    markDone();
    const b = box(), p = pick; b.hidden = true; b.innerHTML = ''; pick = null;
    document.documentElement.classList.remove('w-lock');
    if (p.pl !== PRACTICE.code && PLANG.codes.indexOf(p.pl) !== -1) { Levels.set(p.lv); PLANG.set(p.pl); return; }   // reloads with the new bank and level
    if (p.lv !== Levels.cur) pickLevel(p.lv);      // the open module loads an exercise of that level
    const o = opener; opener = null;
    quiet(() => { const target = (o && document.contains(o) && o.id === 'guideBtn') ? o : (currentMod === 1 ? $('startBtn') : document.querySelector('.tab[aria-selected="true"]'));
      if (target) target.focus({ preventScroll: true }); window.scrollTo(0, 0); });
  }
  function init() {
    const b = box(); if (!b) return;
    b.addEventListener('click', (e) => {
      const el = e.target && e.target.closest && e.target.closest('button'); if (!el) return;
      if (el.dataset.wlang) { setLang(el.dataset.wlang); quiet(() => b.querySelector(`[data-wlang="${el.dataset.wlang}"]`).focus()); return; }
      if (el.dataset.wpl) { pick.pl = el.dataset.wpl; render(); quiet(() => b.querySelector(`[data-wpl="${pick.pl}"]`).focus()); return; }
      if (el.dataset.wlv) { pick.lv = el.dataset.wlv; render(); quiet(() => b.querySelector(`[data-wlv="${pick.lv}"]`).focus()); return; }
      if (el.id === 'wStart') apply();
    });
    document.addEventListener('keydown', (e) => {
      if (!isOpen()) return;
      if (e.key === 'Escape') { e.preventDefault(); apply(); return; }
      if (e.key === 'Tab') {                       // keep the focus inside the card
        const f = [...b.querySelectorAll('button')].filter(x => !x.disabled); if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    const g = $('guideBtn'); if (g) g.addEventListener('click', open);
    onLang();
    if (!done()) Timers.after(() => { if (!done()) open(); }, DELAY);   // first visit: the page shows for a moment, then the card comes in
  }
  function onLang() {
    const g = $('guideBtn'); if (g) g.setAttribute('aria-label', t('wGuideAria'));
    if (!isOpen()) return;
    const a = document.activeElement, b = box(), keep = a && b.contains(a) ? (a.id ? '#' + a.id : ['wlang', 'wpl', 'wlv'].map(k => a.dataset[k] ? `[data-${k}="${a.dataset[k]}"]` : '').join('')) : '#wStart';
    render(); quiet(() => (b.querySelector(keep || '#wStart') || $('wStart')).focus({ preventScroll: true }));   // the redraw keeps the focus where it was
  }
  return { init, open, apply, onLang, isOpen };
})();

/* =================== TABS =================== */
function showMod(n) {
  const leaving = Modules[currentMod];
  if (n === currentMod) { if (Results.visible()) { Results.hide(); safe(() => leaving.mount()); } return; }   // tapping the open tab on a results screen returns to the exercise
  Results.hide();
  safe(() => leaving && leaving.unmount());
  Timers.clearAll(); setBusy(false);                                   // no ghost clocks after a tab change
  currentMod = n;
  document.querySelectorAll('.tab').forEach(tb => tb.setAttribute('aria-selected', String(+tb.dataset.mod === n)));
  [1, 2, 3].forEach(i => { $('mod' + i).hidden = i !== n; });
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
safe(() => Feedback.init());
Levels.paint();
Levels.note({ 1: 'sprint', 2: 'improv', 3: 'reading' }[currentMod]);
/* Reading: the text column sticks just below the clock bar, whatever its real height (compact bar on short screens, wrapped bubble…) */
quiet(() => {
  const sb = document.querySelector('#mod3 .stickybar'); if (!sb || !window.ResizeObserver) return;
  new ResizeObserver(() => quiet(() => document.documentElement.style.setProperty('--m3-sticky', (sb.offsetHeight + 12) + 'px'))).observe(sb);
});
safe(() => Welcome.init());   // first visit: opens the welcome guide (texts follow the applyLang() below)
applyLang();
})();
