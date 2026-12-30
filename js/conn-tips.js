/* Plume & Chrono · js/conn-tips.js · se carga antes de js/mod-writing.js.
   Para qué sirve cada conector y un consejo de uso (Expresión escrita).
   Los archivos de js/ comparten un mismo ámbito global (scripts clásicos, sin build): ver CONTAINMENT.md. */
'use strict';

/* =================== CONNECTOR TIPS (texts only) ===================
   One entry per connector of the English bank, by its word: { en / es / fr: [what it is for, usage tip] }.
   A connector with no entry simply shows no card. tests/conn_tips_test.js checks that none is missing. */
const ConnTips = (function () {
  const EN = {
    "First": {
      en: ["Starts a list of ideas, steps or reasons.", "Put a comma after it and continue with Then, Next or Finally."],
      es: ["Abre una lista de ideas, pasos o razones.", "Pon una coma después y sigue con Then, Next o Finally."],
      fr: ["Ouvre une liste d’idées, d’étapes ou de raisons.", "Mettez une virgule après et continuez avec Then, Next ou Finally."] },
    "Then": {
      en: ["Says what happens after the previous action.", "Good for telling a story in order. Do not start every sentence with it: alternate with Next or After that."],
      es: ["Dice qué pasa después de la acción anterior.", "Sirve para contar algo en orden. No empieces todas las frases con él: alterna con Next o After that."],
      fr: ["Dit ce qui se passe après l’action précédente.", "Utile pour raconter dans l’ordre. Ne commencez pas toutes vos phrases ainsi : alternez avec Next ou After that."] },
    "Also": {
      en: ["Adds one more idea in the same direction.", "At the start of a sentence it takes a comma and sounds conversational. In a formal text, In addition works better."],
      es: ["Suma una idea más en la misma dirección.", "Al inicio de la frase lleva coma y suena conversacional. En un texto formal, mejor In addition."],
      fr: ["Ajoute une idée qui va dans le même sens.", "En début de phrase, il prend une virgule et sonne familier. Dans un texte formel, préférez In addition."] },
    "In addition": {
      en: ["Adds a new argument to the one you just gave.", "Start the sentence with it and a comma. To join it to a noun, use In addition to: In addition to the price, ..."],
      es: ["Suma un argumento nuevo al que acabas de dar.", "Va al inicio de la frase, con coma. Para unirlo a un sustantivo usa In addition to: In addition to the price, ..."],
      fr: ["Ajoute un nouvel argument à celui que vous venez de donner.", "Placez-le en début de phrase, avec une virgule. Devant un nom, utilisez In addition to : In addition to the price, ..."] },
    "Moreover": {
      en: ["Adds a further argument that strengthens your point.", "Use it only if both ideas support the same opinion. It is formal: avoid it in messages to friends."],
      es: ["Agrega un argumento que refuerza lo que ya dijiste.", "Úsalo solo si las dos ideas apoyan la misma opinión. Es formal: evítalo en mensajes a amigos."],
      fr: ["Ajoute un argument qui renforce ce que vous avez dit.", "Utilisez-le seulement si les deux idées soutiennent la même opinion. Il est formel : évitez-le entre amis."] },
    "For example": {
      en: ["Introduces a concrete case that proves your idea.", "State the general idea first, then the example. Write a complete sentence after the comma."],
      es: ["Presenta un caso concreto que demuestra tu idea.", "Primero di la idea general y después el ejemplo. Tras la coma, escribe una frase completa."],
      fr: ["Introduit un cas concret qui illustre votre idée.", "Donnez d’abord l’idée générale, puis l’exemple. Après la virgule, écrivez une phrase complète."] },
    "Because": {
      en: ["Gives the reason for something.", "In the middle of a sentence it usually needs no comma. Do not leave the reason alone: Because I was tired is not a complete sentence."],
      es: ["Da la razón de algo.", "En medio de la frase normalmente no lleva coma. No dejes la razón sola: Because I was tired no es una frase completa."],
      fr: ["Donne la raison de quelque chose.", "Au milieu de la phrase, il se passe en général de virgule. Ne laissez pas la raison seule : Because I was tired n’est pas une phrase complète."] },
    "As for": {
      en: ["Moves on to another topic already related to your text.", "Follow it with a noun and a comma: As for the price, ... It does not introduce the first topic."],
      es: ["Pasa a otro tema relacionado con tu texto.", "Después va un sustantivo y una coma: As for the price, ... No sirve para presentar el primer tema."],
      fr: ["Passe à un autre sujet lié à votre texte.", "Faites-le suivre d’un nom et d’une virgule : As for the price, ... Il ne sert pas à introduire le premier sujet."] },
    "But": {
      en: ["Joins two ideas that go in opposite directions.", "Put a comma before it when it joins two complete sentences. In formal texts, However is a good alternative."],
      es: ["Une dos ideas opuestas.", "Pon una coma antes cuando une dos frases completas. En textos formales, However es una buena alternativa."],
      fr: ["Relie deux idées opposées.", "Mettez une virgule avant quand il relie deux phrases complètes. Dans un texte formel, However est une bonne option."] },
    "However": {
      en: ["Contrasts a sentence with the previous one.", "End the previous sentence with a period, then write However and a comma. It does not join two sentences with commas alone."],
      es: ["Contrasta una frase con la anterior.", "Cierra la frase anterior con punto y escribe However con coma. No une dos frases solo con comas."],
      fr: ["Oppose une phrase à la précédente.", "Terminez la phrase précédente par un point, puis écrivez However et une virgule. Il ne relie pas deux phrases avec de simples virgules."] },
    "On the other hand": {
      en: ["Presents the other side of the same topic.", "Use it to compare two sides, for example an advantage and a disadvantage. It takes a comma after it."],
      es: ["Presenta el otro lado del mismo tema.", "Úsalo para comparar dos lados, por ejemplo una ventaja y una desventaja. Lleva coma después."],
      fr: ["Présente l’autre côté du même sujet.", "Utilisez-le pour comparer deux côtés, par exemple un avantage et un inconvénient. Il est suivi d’une virgule."] },
    "Although": {
      en: ["Admits a fact that does not change your main idea.", "It needs a subject and a verb: Although it is expensive, ... Do not add but in the same sentence."],
      es: ["Reconoce un hecho que no cambia tu idea principal.", "Necesita sujeto y verbo: Although it is expensive, ... No agregues but en la misma frase."],
      fr: ["Reconnaît un fait qui ne change pas votre idée principale.", "Il faut un sujet et un verbe : Although it is expensive, ... N’ajoutez pas but dans la même phrase."] },
    "Nevertheless": {
      en: ["Says that something is still true despite what came before.", "Use it after a period or a semicolon, with a comma after it. It is very formal: once per text is enough."],
      es: ["Dice que algo sigue siendo cierto a pesar de lo anterior.", "Va después de un punto o punto y coma, y lleva coma. Es muy formal: con una vez por texto basta."],
      fr: ["Dit que quelque chose reste vrai malgré ce qui précède.", "Placez-le après un point ou un point-virgule, suivi d’une virgule. Très formel : une fois par texte suffit."] },
    "So": {
      en: ["Gives the result of what you just said.", "Say the cause first and the result after: It was late, so I went home. In formal texts, use Therefore."],
      es: ["Da el resultado de lo que acabas de decir.", "Primero la causa y después el resultado: It was late, so I went home. En textos formales, usa Therefore."],
      fr: ["Donne le résultat de ce que vous venez de dire.", "D’abord la cause, puis le résultat : It was late, so I went home. Dans un texte formel, utilisez Therefore."] },
    "As a result": {
      en: ["Shows the concrete effect of a situation.", "Explain the cause in one sentence and start the next one with As a result and a comma."],
      es: ["Muestra el efecto concreto de una situación.", "Explica la causa en una frase y empieza la siguiente con As a result y una coma."],
      fr: ["Montre l’effet concret d’une situation.", "Expliquez la cause dans une phrase et commencez la suivante par As a result et une virgule."] },
    "Therefore": {
      en: ["Draws a logical conclusion from your arguments.", "Use it after a period or a semicolon, with a comma. Check that the conclusion really follows from what you said."],
      es: ["Saca una conclusión lógica de tus argumentos.", "Va después de un punto o punto y coma, y lleva coma. Revisa que la conclusión salga de lo que dijiste."],
      fr: ["Tire une conclusion logique de vos arguments.", "Placez-le après un point ou un point-virgule, avec une virgule. Vérifiez que la conclusion découle bien de vos arguments."] },
    "In order to": {
      en: ["Explains the purpose of an action.", "Follow it with a verb in its base form: in order to improve. For the negative, write in order not to."],
      es: ["Explica para qué se hace algo.", "Después va un verbo en su forma base: in order to improve. En negativo se escribe in order not to."],
      fr: ["Explique le but d’une action.", "Faites-le suivre d’un verbe à la forme de base : in order to improve. À la forme négative : in order not to."] },
    "Finally": {
      en: ["Introduces the last idea or step.", "Use it only after other points, for example after First and Then. It takes a comma."],
      es: ["Presenta la última idea o el último paso.", "Úsalo solo si antes hubo otros puntos, por ejemplo con First y Then. Lleva coma."],
      fr: ["Introduit la dernière idée ou étape.", "Utilisez-le seulement après d’autres points, par exemple First et Then. Il est suivi d’une virgule."] },
    "In conclusion": {
      en: ["Announces the closing of your text.", "Use it once, in the last part. Sum up your opinion and do not add new arguments."],
      es: ["Anuncia el cierre de tu texto.", "Úsalo una sola vez, en la parte final. Resume tu opinión y no agregues argumentos nuevos."],
      fr: ["Annonce la fin de votre texte.", "Utilisez-le une seule fois, à la fin. Résumez votre opinion sans ajouter de nouveaux arguments."] },
    "Next": {
      en: ["Introduces the following step or action.", "Good for instructions and stories. Put a comma after it and use it between First and Finally."],
      es: ["Presenta el paso o la acción que sigue.", "Sirve para instrucciones y relatos. Lleva coma y va entre First y Finally."],
      fr: ["Introduit l’étape ou l’action suivante.", "Utile pour des consignes et des récits. Il prend une virgule et se place entre First et Finally."] },
    "After that": {
      en: ["Says what happened once the previous action was over.", "The previous sentence must say what that refers to. Put a comma after it."],
      es: ["Dice qué pasó cuando terminó la acción anterior.", "La frase anterior debe dejar claro a qué se refiere that. Lleva coma después."],
      fr: ["Dit ce qui s’est passé une fois l’action précédente terminée.", "La phrase précédente doit montrer à quoi renvoie that. Mettez une virgule après."] },
    "To begin with": {
      en: ["Introduces your first argument or point.", "Use it at the start of your first argument, with a comma, and continue with a second one, for example with In addition."],
      es: ["Presenta tu primer argumento o punto.", "Va al inicio de tu primer argumento, con coma. Sigue con un segundo, por ejemplo con In addition."],
      fr: ["Introduit votre premier argument ou point.", "Placez-le au début du premier argument, avec une virgule, puis enchaînez avec un deuxième, par exemple avec In addition."] },
    "For instance": {
      en: ["Introduces an example, like For example.", "Alternate it with For example so you do not repeat yourself. Use one clear example, not a long list."],
      es: ["Presenta un ejemplo, igual que For example.", "Altérnalo con For example para no repetir. Da un ejemplo claro, no una lista larga."],
      fr: ["Introduit un exemple, comme For example.", "Alternez avec For example pour éviter les répétitions. Donnez un seul exemple clair, pas une longue liste."] },
    "Besides": {
      en: ["Adds an extra reason, often the one that settles the matter.", "With a comma it means also: Besides, it is cheap. Do not confuse it with beside, which means next to."],
      es: ["Agrega una razón extra, muchas veces la que termina de convencer.", "Con coma significa además: Besides, it is cheap. No lo confundas con beside, que significa al lado de."],
      fr: ["Ajoute une raison de plus, souvent celle qui finit de convaincre.", "Avec une virgule, il signifie de plus : Besides, it is cheap. À ne pas confondre avec beside, qui signifie à côté de."] },
    "Similarly": {
      en: ["Shows that a second case is like the first.", "Use it only when the two ideas really resemble each other. Put a comma after it."],
      es: ["Muestra que un segundo caso se parece al primero.", "Úsalo solo cuando las dos ideas se parecen de verdad. Lleva coma después."],
      fr: ["Montre qu’un deuxième cas ressemble au premier.", "Utilisez-le seulement si les deux idées se ressemblent vraiment. Mettez une virgule après."] },
    "Since": {
      en: ["Gives a reason the reader already knows or can accept.", "Start with the reason, add a comma and then the result: Since it was late, we left. It can also mean from a moment in time."],
      es: ["Da una razón que el lector ya conoce o acepta.", "Empieza por la razón, pon coma y da el resultado: Since it was late, we left. También puede significar desde."],
      fr: ["Donne une raison que le lecteur connaît ou accepte déjà.", "Commencez par la raison, une virgule, puis le résultat : Since it was late, we left. Il peut aussi signifier depuis."] },
    "Due to": {
      en: ["Gives the cause of something with a noun.", "Follow it with a noun, not a full sentence: due to the rain. If you need a verb, use because."],
      es: ["Da la causa de algo con un sustantivo.", "Después va un sustantivo, no una frase completa: due to the rain. Si necesitas un verbo, usa because."],
      fr: ["Donne la cause de quelque chose avec un nom.", "Faites-le suivre d’un nom, pas d’une phrase complète : due to the rain. S’il vous faut un verbe, utilisez because."] },
    "Instead": {
      en: ["Says what is done in place of something else.", "Mention first what you reject, then the alternative. Before a noun or an -ing verb, use instead of."],
      es: ["Dice qué se hace en lugar de otra cosa.", "Menciona primero lo que descartas y después la alternativa. Antes de un sustantivo o un verbo en -ing, usa instead of."],
      fr: ["Dit ce que l’on fait à la place d’autre chose.", "Mentionnez d’abord ce que vous écartez, puis l’alternative. Devant un nom ou un verbe en -ing, utilisez instead of."] },
    "Whereas": {
      en: ["Compares two different facts in the same sentence.", "It joins two parts, each with its own verb. Do not write it as a separate sentence."],
      es: ["Compara dos hechos distintos en la misma frase.", "Une dos partes, cada una con su verbo. No lo escribas como una frase aparte."],
      fr: ["Compare deux faits différents dans la même phrase.", "Il relie deux parties, chacune avec son verbe. N’en faites pas une phrase séparée."] },
    "Even so": {
      en: ["Says that the result is surprising after what you just said.", "Say the difficulty first and then the result: It was raining. Even so, we went out."],
      es: ["Dice que el resultado sorprende después de lo que contaste.", "Primero la dificultad y después el resultado: It was raining. Even so, we went out."],
      fr: ["Dit que le résultat surprend après ce que vous venez de dire.", "D’abord la difficulté, puis le résultat : It was raining. Even so, we went out."] },
    "In spite of": {
      en: ["Presents an obstacle that did not prevent something.", "Follow it with a noun or an -ing verb: in spite of the cost. Do not write in spite the."],
      es: ["Presenta un obstáculo que no impidió algo.", "Después va un sustantivo o un verbo en -ing: in spite of the cost. No escribas in spite the."],
      fr: ["Présente un obstacle qui n’a pas empêché quelque chose.", "Faites-le suivre d’un nom ou d’un verbe en -ing : in spite of the cost. N’écrivez pas in spite the."] },
    "That is why": {
      en: ["Connects a reason with its result.", "Give the reason in the previous sentence and the result after That is why. It takes no comma."],
      es: ["Conecta una razón con su resultado.", "Da la razón en la frase anterior y el resultado después de That is why. No lleva coma."],
      fr: ["Relie une raison à son résultat.", "Donnez la raison dans la phrase précédente et le résultat après That is why. Pas de virgule."] },
    "Thus": {
      en: ["Introduces a consequence, in a very formal way.", "Keep it for formal texts and do not repeat it. In an everyday email, So sounds more natural."],
      es: ["Presenta una consecuencia, de manera muy formal.", "Resérvalo para textos formales y no lo repitas. En un correo cotidiano, So suena más natural."],
      fr: ["Introduit une conséquence, de façon très formelle.", "Réservez-le aux textes formels et ne le répétez pas. Dans un courriel courant, So est plus naturel."] },
    "All in all": {
      en: ["Gives your overall view after weighing everything.", "Use it at the end, once you have mentioned good and bad points. It takes a comma."],
      es: ["Da tu balance general después de considerar todo.", "Úsalo al final, cuando ya mencionaste lo bueno y lo malo. Lleva coma."],
      fr: ["Donne votre bilan après avoir tout pesé.", "Utilisez-le à la fin, après avoir cité les points positifs et négatifs. Il est suivi d’une virgule."] },
  };
  /* The card text of a connector in the interface language, or null. */
  function get(c) {
    const e = PRACTICE.code === 'en' && c && EN[c.fr];
    if (!e) return null;
    const x = e[lang] || e.en; return { use: x[0], tip: x[1] };
  }
  /* One card per connector in `list`: name, what it is for, tip. */
  function paint(box, list) {
    const cards = list.map(c => ({ c, x: get(c) })).filter(o => o.x);
    box.hidden = !cards.length;
    box.innerHTML = cards.map(o => `<div class="conn-tip"><p><b class="s" lang="${PL}">${esc(o.c.fr)}</b> ${esc(o.x.use)}</p><p class="ct-tip"><span class="k">${esc(t('m2tipLabel'))}:</span> ${esc(o.x.tip)}</p></div>`).join('');
  }
  return { get, paint };
})();
