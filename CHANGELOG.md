# Registro de cambios · Plume & Chrono

Cada versión publicada lleva su valor de `?v=` (el mismo en todas las líneas de `index.html`). Lo más nuevo va arriba.
Para cada entrada: qué cambió, en qué archivos y qué pruebas lo cubren. El detalle completo está en el historial de git y en los PR.

Cómo sumar una entrada: al abrir un cambio nuevo, agregá un bloque arriba con la versión nueva, la fecha y los archivos tocados, y actualizá el mapa visual: https://claude.ai/artifact/54SKgevwVsec8Df8HtzaJq

## 20270101b · 2027-01-01 · Estrellas y encuesta encendidas

- Las estrellas quedan visibles para todos: contador `plume-stars` (Cloudflare Worker + D1, ya creado, sin registro de pedidos) y encuesta de Tally en EN / ES / FR.
- Archivos: `js/config.js` (`SITE.stars`), `index.html` (`?v=20270101b`), `worker/README.md`, `CONTAINMENT.md`, `tests/serve.js` (las pruebas corren con las estrellas apagadas para no tocar el contador real).

## 20270101a · 2027-01-01 · Revisión gratis de la forma de los conectores

- Expresión escrita, en todos los modos (antes, solo en Libre): al terminar, hasta 3 avisos sobre la forma de los conectores, sin IA y citando el fragmento. Reglas: coma después de However, Therefore, For example y similares; «Although … but» y «Because … so» en la misma oración; coma de más después de Although o Because; «in spite the», «despite of»; sujeto y verbo después de In spite of, Due to o Because of; «in order to» con -ing; oración que queda sin principal; repetición.
- Se quitan avisos falsos de la versión anterior: pedía coma en «Then we left», «Next week», «First of all», «Instead of», «Besides the», «In addition to» y «As a result of».
- Ya no dice «Buen uso de…» de un conector, porque sin IA no se sabe si encaja con el sentido: dice «Usaste…». La nota aclara qué revisa y qué no.
- El Worker y la corrección con IA no cambian.
- Archivos: `js/conn-form.js` (nuevo), `js/review.js`, `js/results.js`, `js/mod-writing.js`, `js/i18n.js`, `index.html` (`?v=20270101a`), `CONTAINMENT.md`. Prueba: `tests/conn_form_test.js`.

## 20261230c · 2026-12-30 · Estrellas al terminar un ejercicio (apagado)

- Al terminar un ejercicio, una vez por sesión: «¿Qué te pareció?» con 5 estrellas. Después del voto, invitación Sí / No a la encuesta corta de Tally, que se abre en una ventana dentro de la app (con enlace a otra pestaña). Textos en EN / ES / FR.
- Apagado mientras `SITE.stars.endpoint` esté vacío: no se muestra ni se envía nada. Prueba privada: abrir la app con `?stars=1`; muestra todo y no envía votos.
- El botón Atrás del celular cierra la encuesta sin salir de la app. Si la encuesta se abre en otra pestaña y el navegador reemplaza la página, al volver se reabre el resultado con el texto escrito.
- Contador nuevo en `worker/stars.mjs` (sin desplegar): solo totales por día. Privacidad suma «Estrellas y encuesta corta» y corrige la sede de Tally (Bélgica, no Estados Unidos).
- Archivos: `js/stars.js` (nuevo), `js/results.js`, `js/mod-sim.js`, `js/shell.js`, `js/boot.js`, `js/config.js`, `js/i18n.js`, `style.css`, `privacy.html`, `index.html` (`?v=20261230c`), `worker/stars.mjs`, `worker/README.md`, `CONTAINMENT.md`. Pruebas: `tests/stars_test.js`, `tests/stars_worker_test.js`.

## 20261230b · 2026-12-30 · Nuevo correo de contacto

- El contacto público pasa de la dirección de Gmail a `support@lifeandgently.com`: pie de la app, envío de opiniones por correo, Privacidad y Términos (EN / ES / FR), con la fecha de actualización de las dos páginas.
- Archivos: `index.html` (`?v=20261230b`), `js/config.js`, `js/feedback.js`, `privacy.html`, `terms.html`, `README.md`, `CONTAINMENT.md`.

## 20261230a · 2026-12-30 · Para qué sirve cada conector y consejos de uso

- Expresión escrita: al empezar, debajo de los dos conectores que tocaron, una tarjeta por conector dice para qué sirve y da un consejo de uso. Solo esos dos, no la lista completa.
- Al pasar a escribir, las tarjetas se guardan para dejar lugar al texto; tocando un conector vuelven la suya y el ejemplo.
- Al pasar el cursor sobre las pestañas (Sprint, Expresión escrita, Exam Prep) aparece una descripción breve. En pantallas táctiles no hay cursor, así que no se ve.
- Archivos: `js/conn-tips.js` (nuevo, 34 conectores en EN / ES / FR), `js/mod-writing.js`, `js/boot.js`, `js/i18n.js`, `style.css`, `index.html` (`?v=20261230a`), `CONTAINMENT.md`. Prueba: `tests/conn_tips_test.js`. El Worker no cambia.

## 20261229h · 2026-12-29 · Corrección con IA en el simulacro

- El simulacro de escritura usa la misma función que Expresión escrita (`worker/correct.mjs`, `sim: true`): puntaje estimado, puntos fuertes, mejoras y texto corregido. Se abre con la clave del kit; ya no hay «código de IA».
- La revisión sin IA avisa que no revisa ortografía ni gramática.
- Antes de decidir se ve cuántas correcciones quedan (simulacro y Expresión escrita). La consulta manda solo la clave, no el texto, y no descuenta.
- 500 correcciones por clave en total, sin límite diario (antes 10 por día), compartidas entre las dos correcciones. Se quita el freno general de 150 por día entre todos (decisión de Seba, 29/12).
- Archivos: `worker/correct.mjs`, `worker/sim-prompt.mjs` (nuevo), `worker/grade.mjs`, los dos `*.bundle.mjs`, `js/sim-ai.js`, `js/config.js`, `js/i18n.js`. Pruebas: `tests/correct_worker_test.js`, `tests/sim_test.js`.
- Antes de publicar: pegar `worker/correct.bundle.mjs` en el Worker `plume-ai-correct`.

## 20261229g · 2026-12-29 · El anuncio ya no se corta y el aviso es neutro

- `style.css`: la caja del anuncio (`.ad-slot`) tenía alto fijo (100 px en celular, 250 px en pantallas anchas) y cortaba los anuncios más altos. Ahora reserva 280 px y crece si hace falta. El anuncio ocupa todo el ancho de la caja y, si Google no tiene ninguno para mostrar, el bloque se oculta.
- `js/results.js`: el anuncio no se estira más allá de la ventana de resultados en el celular (`data-full-width-responsive="false"`).
- `js/i18n.js`: el aviso de consentimiento (EN/ES/FR) ya no dice que el anuncio «ayuda a seguir adelante». Google prohíbe pedir apoyo a través de los anuncios. Los botones y el consentimiento no cambian.
- `tests/ads_test.js`: prueba nueva del bloque de anuncio.
- `index.html`: `?v=20261229g` en todas las líneas.

## 20261229f · 2026-12-29 · El logo vigente en la ventana de bienvenida, el pie y la pestaña

- `js/welcome.js`: la ventana de bienvenida (la que pregunta «¿Tienes un kit de Plume?») mostraba el isotipo viejo y el nombre en letra corrida. Ahora copia el logo de teclas de la cabecera.
- `index.html`: el pie usa el mismo logo de teclas, y el ícono de la pestaña es la tecla del reloj de arena del logo (antes, el isotipo viejo).
- `style.css`: el logo entra en una sola línea y se achica según el ancho del celular.
- `index.html`: `?v=20261229f` en todas las líneas.
- `tests/welcome_test.js`: comprueba que la ventana y el pie muestran el logo de teclas y no el isotipo viejo.
- Reportado por Sebastián (29/12).

## 20261229d · 2026-12-29 · El Sprint ya no repite el texto terminado

- `js/mod-sprint.js`: al terminar un texto se guarda su id (`pc_ex_done`). Al cambiar de pestaña o recargar la app, el Sprint pasa al siguiente texto del nivel. Antes volvía a mostrar el mismo.
- Sin cambios: «Intentar de nuevo» y cerrar Resultados muestran el mismo texto, y un texto sin terminar se conserva. No cambian los textos ni los niveles.
- Prueba nueva: `tests/sprint_repeat_test.js`, sumada a `tests/run_all.js`.
- `index.html`: `?v=20261229d` en todas las líneas (b y c están usadas en los PR 89 y 95).
- Reportado por Sebastián (29/12), nivel A1, celular Android.

## Sin cambio de versión · 2026-12-28 · Términos: sin reembolsos

- `terms.html` (EN, ES, FR): «Ventas finales» pasa a «No ofrecemos reembolsos», porque el producto es un PDF que se entrega al momento de la compra. Pedido por Sebastián (28/12).
- Pendiente de decisión: los términos siguen con las excepciones (archivo dañado, sin acceso, cobro doble); las descripciones de Gumroad ya no las tienen.
## 20261229e · 2026-12-29 · El tono es un desplegable en el celular

- `style.css` y `js/mod-writing.js`: en Expresión escrita, la fila de tono (Cualquiera, formal, semiformal, informal) era más ancha que la tarjeta y estiraba toda la página en el celular. Hasta 600 px el tono es una lista desplegable, como el nivel, también en Tema libre. Elegir en la lista hace lo mismo que tocar el botón. Cada título queda arriba de sus opciones. En tablet y computadora siguen los botones. Sin textos nuevos.
- `tests/tone_test.js`: comprueba en 320, 360 y 412 px, en los tres idiomas, que nada se salga de la tarjeta, y que la lista cambie, guarde y recuerde el tono.
- `index.html`: `?v=20261229e` en todas las líneas.
- Reportado por Sebastián (29/12) con una captura de su celular; el desplegable es idea suya.

## 20261229a · 2026-12-29 · Exam Prep se muestra como III

- `js/boot.js` ya muestra III mientras Lectura esté oculta, así que la pestaña ya dice III en la app. El HTML queda en IV: si Lectura está encendida, la numeración es I II III IV y no debe repetir III.
- `index.html`: `?v=20261229a` en todas las líneas.
- Decidido por Sebastián (29/12): Exam Prep es la pestaña III.

## 20261228j · 2026-12-28 · Aviso de anuncios: frase amable

- `js/i18n.js`: el texto del aviso de anuncios (EN, ES, FR) dice que Plume es gratis y que un anuncio pequeño ayuda a seguir adelante, y que aceptar es opcional. Los botones no cambian.
- `index.html`: `?v=20261228j` en todas las líneas.
- Pedido por Sebastián (28/12). El consentimiento ya existía antes de cargar AdSense (js/consent.js); esto solo cambia la redacción.

## 20261228i · 2026-12-28 · Oculto el botón «Mi progreso» para lanzar

- `index.html`: el botón `#progBtn` queda oculto (atributo hidden). El panel en `js/progress.js` no se borra: se reactiva quitando ese atributo.
- `index.html`: `?v=20261228i` en todas las líneas.
- Decidido por Sebastián (28/12): lanzar ya y sumar las mejoras de a una.

## 20261228h · 2026-12-28 · Kit ES y FR: misma guía de tono que EN

- `js/kit.js`: `KIT_GUIDE` suma `es-A1A2` y `fr-A1A2` (misma guía que `en-A1A2`). Sin esto, una clave ES/FR no abre nada.
- `index.html`: `?v=20261228h` en todas las líneas.
- Pruebas: `node tests/run_all.js`. El Worker `plume-license` todavía no mapea ES/FR: se hace aparte con «publica Cloudflare».

## 20261228g · 2026-12-28 · Corrección con IA encendida de nuevo (saldo de 5 USD, tope de la API en 5 USD)

- `js/config.js`: `writeAI.url` vuelve a apuntar al Worker `plume-ai-correct` (Haiku 5.5, cuota diaria por clave y global). Se había apagado en 20261228c.
- `tests/write_ai_test.js`: la prueba de configuración espera la URL del Worker otra vez.
- `index.html`: `?v=20261228g` en todas las líneas.
- Pruebas: las 20 agrupaciones pasan.

## 20261228f · 2026-12-27 · Textos alineados con los kits (sin publicar)

- `js/i18n.js` (`simAiSoon`, EN, ES, FR): el aviso «Próximamente» del simulador ya no anuncia un puntaje estimado; habla de correcciones para mejorar el texto. La IA sigue apagada.
- `privacy.html` (EN, ES, FR): el título de la corrección con IA dice que corresponde a cualquier kit de Plume, no solo al Training Kit.
- `index.html`: `?v=20261228f` en todas las líneas.

## 20261228e · 2026-12-27 · Exam Prep pasa a ser la pestaña III y el simulador deja de ofrecer «Neutral»

- `js/boot.js`: mientras Lectura está oculta, la pestaña y el encabezado del simulador dicen III (antes I, II, IV). Si Lectura se enciende, vuelve a IV. EN, ES y FR.
- `js/mod-sim.js`: el selector de registro ofrece Cualquiera, Formal, Semiformal e Informal. Las consignas neutrales siguen saliendo con «Cualquiera».
- `index.html`: `?v=20261228e` en todas las líneas.
- Reemplaza al PR 64, que quedó viejo. Pruebas: `tests/sim_test.js` suma los números de pestaña, el encabezado y el selector.

## 20261228d · 2026-12-27 · Privacidad: cierre de las listas de espera

- `privacy.html` (EN, ES, FR): quita las secciones de lista de espera de Training Kit y Exam Prep, que ya no se usan (ambos kits están a la venta y los botones van a Gumroad). Las reemplaza por «Former waiting lists / Antiguas listas de espera / Anciennes listes d’attente»: avisamos una sola vez a quien se anotó y después borramos su email; puede retirar el consentimiento escribiendo a lifeandgently@gmail.com.
- `index.html`: `?v=20261228d` en las 29 líneas. No cambia ningún archivo de `js/`.
- La casilla de novedades del formulario de opiniones de Tally pasó a «novedades y actualizaciones»; la privacidad dice lo mismo.

## 20261228c · 2026-12-28 · Corrección con IA apagada hasta cargar saldo

- `js/config.js`: `writeAI.url` vacío. La IA queda apagada en la app; el Worker `plume-ai-correct` sigue desplegado y no se toca.
- `tests/write_ai_test.js`: la prueba de configuración espera la URL vacía.
- Pruebas: las 20 agrupaciones pasan.

## 20261228b · 2026-12-28 · Corrección con IA publicada, registro «Para mejorar» y Mi progreso visible

- Publicada la corrección con IA en inglés (Cloudflare Worker `plume-ai-correct` con Haiku 5.5, cuota diaria por clave y global). Explicaciones en EN, ES y FR; el alumno decide cuándo corregir y da su consentimiento la primera vez. `js/config.js`: `writeAI.url` apuntando al Worker.
- `js/write-ai.js`: enlace «Ver mi registro» debajo de cada corrección; abre «Mi progreso» en la lista de errores.
- `js/log.js` y `js/i18n.js`: la lista se llama «Para mejorar» (EN «To improve», FR «À améliorer»).
- `index.html`: el botón «Mi progreso» del pie es una píldora de 44 px (`style.css`, `.prog-open`).
- `style.css`: notas de «Mi progreso» con color sólido en vez de opacidad 85 %; contraste 5,2:1 (antes 3,8:1).
- Pruebas: las 20 agrupaciones pasan (`tests/log_test.js` suma el enlace, el botón y el nombre nuevo).

## 20261228a · 2026-12-28 · Registro de avance: «Para mejorar», simulacros y descarga (sin publicar)

- `js/log.js` (nuevo, `PracticeLog`): guarda en `pc_log` cada error corregido por la IA (fragmento, corrección, porqué, fecha; máximo 300) y cada intento de Exam Prep (tarea, palabras, tiempo, puntos cubiertos; sin puntaje). Nunca guarda el texto completo.
- Dentro de «Mi progreso»: lista «Para mejorar» (los repetidos cuentan veces), «Intentos de Exam Prep» y el botón «Descargar mi registro (PDF)», que abre la impresión del navegador con una hoja limpia.
- `js/mod-sim.js`: cada simulacro terminado queda en el registro y cuenta en «Mi progreso». `js/write-ai.js`: cada corrección exitosa queda en «Mis errores». `js/progress.js`: tipo 4 = simulacro.
- `index.html`: `js/log.js` antes de `js/write-ai.js`; `?v=20261228a`. `style.css`: estilos de la lista y de la impresión. `privacy.html`: menciona el registro. Textos en EN/ES/FR.
- Pruebas: `tests/log_test.js` (nuevo, en `run_all.js`).

## 20261227c · 2026-12-27 · Corrección con IA conectada al servidor

- `js/config.js`: `SITE.writeAI.url` apunta a la función `plume-ai-correct` de Cloudflare, probada con una clave real de kit en los tres idiomas. Al publicar esta versión, la corrección queda encendida para quien tenga un kit de inglés abierto. Para apagarla: dejar la URL vacía.
- `SITE.aiPitch` sigue en `false`. Prueba: `write_ai_test.js`.

## 20261227b · 2026-12-27 · Corrección con IA con la app en inglés y en francés (APAGADA)

- `worker/correct-prompt.mjs`: `promptFor(lang)` da las explicaciones en español (texto 1.8 sin cambios), inglés o francés. La versión francesa usa errores y falsos amigos típicos de francófonos; la inglesa no supone un idioma de origen. Las dos se probaron con la IA real.
- `js/write-ai.js` envía el idioma de la interfaz y muestra el bloque en los tres idiomas. Una corrección ya hecha no se vuelve a pedir al cambiar de idioma.
- `privacy.html`: también se envía el idioma de la app.

## 20261227a · 2026-12-27 · Corrección con IA de A1 a C2 (APAGADA) y guía de tonos

- `worker/correct-prompt.mjs`: prompt universal 1.8 (A1-C2), igual al probado. `worker/correct.mjs`: mensaje `LEVEL / TONE / TASK / LEARNER_TEXT`, `max_tokens` 8000 (incluye el razonamiento) y modelo por nivel con `MODELS` (opcional; el resto usa `MODEL`).
- La respuesta suma `unfinished` (frases por completar: los « ...» no entran en el texto corregido), `missed` (correcciones que no se ubicaron en el texto) y `suggestions` (ideas opcionales, desde B2, nunca aplicadas). `js/write-ai.js` las muestra en bloques aparte.
- La corrección se abre en todos los niveles con cualquier kit de inglés (antes, solo A1-A2). `worker/write-items.mjs` tiene ahora las 100 consignas de inglés.
- `js/tone-guide.js` (`ToneGuide`): «¿Qué tono uso?» en Expresión escrita, en EN / ES / FR, libre y visible también con la IA apagada. El tono semiformal acepta contracciones en toda la app; la guía del kit aclara cuándo un jefe o un arrendador piden tono formal.
- `privacy.html`: qué se envía en tema libre, la comprobación con Gumroad y el conteo diario por clave.
- Pruebas: `correct_worker_test.js` y `write_ai_test.js`. `SITE.writeAI.url` sigue vacío y `SITE.aiPitch=false`.

## 20261226e · 2026-12-26 · Corrección con IA en Expresión escrita (APAGADA, sin publicar)

- `worker/correct.mjs` (función de Cloudflare, sin desplegar): corrige textos en inglés A1-A2 con `claude-haiku-5-5` y el prompt de la ronda 6 (`worker/correct-prompt.mjs`, texto fijo: si cambia, se vuelve a probar). La consigna, el nivel y el tono salen del servidor (`worker/write-items.mjs`, generado por `tools/build_write_items.js`). El texto corregido se arma en código aplicando la lista de errores, y descarta entradas que no están en el texto o no cambian nada. `max_tokens` 4000; reintenta ante 429, 529 o corte de red (1,5 s y 5 s). Valida la clave del kit con Gumroad una vez por día; 10 correcciones por clave y 150 pedidos en total por día. No guarda textos ni claves.
- Contrato de tono: `formal | semiformal | informal | none`. Con consigna, el tono es el de la consigna. `none` = consigna sin tono.
- `js/write-ai.js` (`WriteAI`): bloque «Corrección con IA» en Resultados, con consentimiento, lista completa de errores y texto corregido. Solo aparece con `SITE.writeAI.url` completo, práctica en inglés, nivel A1 o A2, interfaz en español y kit abierto.
- Expresión escrita, modo Libre: selector «Con consigna / Tema libre»; en tema libre se elige el tono antes de empezar. Mismas condiciones que el bloque de IA: con la IA apagada no se ve.
- `SITE.writeAI.url` vacío y `SITE.aiPitch=false`: en la app publicada no cambia nada.
- Pruebas: `tests/correct_worker_test.js` (sin red) y `tests/write_ai_test.js`.

## 20261226d · 2026-12-26 · Pulido de textos de la app (auditoría UX)

- Aviso legal (EN/ES/FR): se quitan CCIP, France Éducation international e IRCC (restos del francés); queda CELPIP, IELTS y «cualquier otra entidad examinadora».
- Campo de clave: el texto de ejemplo ahora es corto («License key» / «Clave de licencia» / «Clé de licence») y ya no se corta en 412 px.
- Expresión escrita: si el texto queda por debajo de la meta de palabras, el entrenador ya no dice «Good draft»; dice que el borrador está bajo la meta y manda a las notas (`say2.short`, 3 idiomas).
- Archivos: `js/i18n.js`, `js/mod-writing.js`, `index.html` (`?v=20261226d`).
- Pendiente: actualizar el mapa visual al fusionar.

## 20261226c · 2026-12-26 · Bloque de anuncio (AdSense) en resultados

- Seba 2026-12-26: se activa el bloque de anuncio al final de Resultados (unidad «Resultados»). Etiqueta «Publicidad», alto fijo (100 px en celular, 250 px desde 768 px), sin animación ni posición fija, nunca dentro de la práctica.
- `SITE.ads` ahora lleva el client y el slot. El script de AdSense ya NO está en el `<head>`: lo carga `js/consent.js` solo si la persona acepta.
- Consentimiento (Seba 2026-12-26): aviso con Aceptar y Rechazar (mismo peso) dentro de Resultados, sin ventana flotante ni animación; enlace «Elecciones de anuncios» en el pie para cambiar la decisión. Rechazar quita el bloque y la app funciona igual. Se pide a todas las personas, no solo en la UE.
- Política de privacidad (EN/ES/FR) actualizada: ya hay un anuncio, con consentimiento previo.
- Archivos: `js/consent.js` (nuevo), `js/results.js`, `js/boot.js`, `js/i18n.js`, `js/config.js`, `index.html` (`?v=20261226c`), `style.css`, `privacy.html`, `CONTAINMENT.md`.
- Pruebas: `node tests/run_all.js`. Pendiente: prueba en tablet y revisar el consentimiento de anuncios en la UE (política de privacidad).

## 20261226b · 2026-12-25 · «Invítanos un café» en una franja debajo de «¿Seguimos practicando?»

- Seba 2026-12-25: el párrafo y el botón de apoyo se reemplazan por un enlace corto («Invítanos un café» / «Buy us a coffee» / «Offrez-nous un café») en una franja gris suave debajo de la tarjeta de «¿Seguimos practicando?». Mismo tono (tuteo) que el resto de la app.
- Archivos: `js/results.js`, `js/i18n.js`, `style.css`, `index.html` (`?v=20261226b`).

## 20261226a · 2026-12-25 · Se activa el aviso de aporte libre

- Seba publicó «Apoyá Plume» en Gumroad (mínimo 5 CAD, pagar lo que quieras, PDF de gracias en 3 idiomas). `SITE.supportUrl` apunta a gentlelife4.gumroad.com/l/ohftvo y el aviso aparece en la pantalla de resultados.
- Archivos: `js/config.js`, `index.html` (`?v=20261226a`).
- Pendiente: prueba en tablet y revisión de los textos EN/FR.

## 20261225b · 2026-12-25 · Aviso de aporte libre en resultados (oculto)

- Seba 2026-12-25: aviso en la pantalla de resultados («Plume es gratis. Si te sirvió, tu aporte nos ayuda a seguir mejorando la app. No es obligatorio y no cambia nada de lo que ya podés usar.») con botón al producto de aporte libre de Gumroad (mínimo 5 USD, borrador). EN y FR traducidos, por revisar.
- Sin efecto visible: `SITE.supportUrl` queda vacío y el aviso no se muestra hasta que el producto esté publicado y se cargue el enlace.
- Archivos: `js/results.js`, `js/i18n.js`, `js/config.js`, `index.html` (`?v=20261225b`).
- Pruebas: `node tests/run_all.js`. Pendiente: prueba en tablet al activar el enlace.

## 20261225a · 2026-12-25 · Idioma de la landing pasa a la app

- Seba 2026-12-25: quien elige idioma en la landing llega a la app en ese idioma. La app toma el idioma de interfaz en este orden: `?lang=es|en|fr` (se guarda en `pc_lang`), idioma ya guardado, idioma del navegador (`navigator.language`), inglés. Un `?lang=` inválido se ignora.
- La landing agrega `?lang=` al enlace Start y al enlace a la app de /kits/ (PR 69, rama de la landing).
- Archivos: `js/shell.js`, `index.html` (versión `20261225a`).
- Pruebas: `node tests/run_all.js` (9 de 9 OK) y prueba manual en Chromium con perfil de tablet táctil.

## 20261224b · 2026-12-24 · Simulacro: pestaña visible para todos, se abre con el kit

- Seba 2026-12-24: la pestaña IV pasa a llamarse «Exam Prep» en los tres idiomas (antes «Simulacro de examen») y se ve siempre (`SITE.simulacro: true`). Sin kit, muestra qué incluye, el enlace al catálogo y el campo de la clave; con la clave de cualquier kit de inglés se abre el simulacro. Antes, activar un kit no la mostraba.
- Textos del aviso nuevos en EN, ES y FR (decían «código impreso en el Training Kit»). En celular, las filas de opciones largas pasan a dos líneas y el campo de la clave ya no se sale a 320 px. La tarea abre desde arriba, con la consigna a la vista.
- La corrección con IA sigue apagada.
- Archivos: `js/config.js`, `js/mod-sim.js`, `js/i18n.js`, `style.css`, `index.html` (`?v=20261224b`), `tests/sim_test.js`. Pendiente al publicar: mapa visual.

## 20261224a · 2026-12-24 · Bienvenida: la app pregunta por el kit

- Seba 2026-12-24: el campo de la clave estaba escondido en la etiqueta «Tono». Ahora la tarjeta de bienvenida pregunta «¿Tienes un kit de Plume?» con un botón que abre el campo ahí mismo, y el pie suma «Tengo un kit». Con la clave activada, ninguno de los dos vuelve a preguntar. EN, ES y FR.
- La tarjeta ya no parpadea al cambiar de nivel o de idioma (la entrada suave corre solo al abrirse).
- Archivos: `js/welcome.js`, `js/kit.js` (`any()`, `asks()`), `js/i18n.js`, `style.css`, `index.html` (`?v=20261224a`), `CONTAINMENT.md`, `tests/welcome_kit_test.js` (nueva, en `run_all.js`). Pendiente al publicar: mapa visual.

## 20261223b · 2026-12-23 · Resultados: feedback discreto y kit hacia el catálogo

- Seba 2026-12-23: la tarjeta «How did it go?» pasa a una sola línea opcional; se quita el aviso duplicado «Notify me» (llevaba al formulario de opiniones, no a la lista de espera). Mientras `SITE.kit` esté vacío, el botón de la tarjeta del kit lleva al catálogo (`SITE.kitCatalog`); si queda vacío, vuelve el aviso anterior.
- Archivos: `js/config.js`, `js/results.js`, `js/i18n.js`, `style.css`, `index.html` (`?v=20261223b`), `CHANGELOG.md`. Pendiente: mapa visual.

## 20261223a · 2026-12-23 · Kit: encender el desbloqueo por clave de Gumroad

- Seba 2026-12-23 («ok para encender»): `SITE.licenseEndpoint` apunta a la función de Cloudflare `plume-license` (ya desplegada y probada: clave válida 200, límite de 3 dispositivos 409, compra revocada 404). Ahora el kit pide la clave de licencia del email de compra; sin clave válida no se desbloquea nada.
- Productos de Gumroad: Exam Prep sigue despublicado (publicar cuando el PDF y la revisión estén listos). Training Kit no publicado todavía. Sin cambios visibles para quien no compró.
- Archivos: `js/config.js` (una línea), `index.html` (`?v=20261223a`), `CHANGELOG.md`.
- Pendiente de publicar: ver el mapa visual https://claude.ai/artifact/54SKgevwVsec8Df8HtzaJq (actualizar al fusionar).

## Dominio · 2026-12-22 · La app pasa a app.lifeandgently.com (sin cambio de ?v=)
- Seba 2026-12-22 (opción B): la app se sirve en `app.lifeandgently.com`; `plume.lifeandgently.com` queda para la landing y el catálogo (Cloudflare). DNS de lifeandgently.com movido a Cloudflare.
- Cambia: `CNAME` (a `app.lifeandgently.com`), `ALLOWED_ORIGIN` en `worker/wrangler.toml` y `worker/license.wrangler.toml` (el Worker de licencias hay que actualizarlo también en Cloudflare), nota en `DEPLOY.md`. No cambia ningún archivo de la app, por eso no se toca `?v=`.
- Aviso: el localStorage no pasa de un dominio a otro; quien usó la app en `plume.` empieza de cero en `app.`.

## 20261222a · 2026-12-22 · Kit: desbloqueo por clave de licencia de Gumroad (apagado, sin publicar)
- Seba 2026-12-21 («opción fuerte», plataforma Gumroad): cada compra trae su propia clave de licencia. La app la valida en una función de Cloudflare (`worker/license.mjs`, no desplegada) que pregunta a Gumroad sin subir el contador de usos, rechaza compras reembolsadas o con contracargo y limita a 3 dispositivos por clave (KV con hash de la clave e ids al azar; no guarda email ni nombre). En la app, la clave queda en el dispositivo y se vuelve a comprobar como mucho cada 30 días; solo un rechazo claro (reembolso o clave inválida) cierra el desbloqueo, un fallo de red nunca.
- Simulacro: los botones del formato pasan de «Tipo CELPIP / Tipo IELTS GT» a «Formato CELPIP / Formato IELTS GT» (EN «CELPIP format», FR «Format CELPIP»); Seba 2026-12-21. Sigue siendo un formato, no el examen. La pestaña IV sigue oculta.
- Apagado: `SITE.licenseEndpoint` vacío = sigue el comportamiento de antes (`kitCodes`). Textos nuevos EN/ES/FR (pide «clave de licencia», errores de red, reembolso y límite de dispositivos). `terms.html` y `privacy.html` (EN/ES/FR): compra única, licencia personal, 3 dispositivos, ventas finales (sin reembolsos por cambio de opinión, con excepciones por archivo dañado, sin acceso o cobro doble; Seba 2026-12-21), qué se envía a la función de licencias.
- Archivos: `js/kit.js`, `js/boot.js` (una línea), `js/config.js`, `js/i18n.js`, `worker/license.mjs`, `worker/license.wrangler.toml`, `worker/README.md`, `terms.html`, `privacy.html`, `index.html` (versión `20261222a`), `CONTAINMENT.md`, `CHANGELOG.md`, `tests/license_worker_test.js` y `tests/license_client_test.js` (nuevas, en `run_all.js`). Pendiente antes de encender: crear el KV, desplegar con el mapa de productos, copiar la URL a `SITE.licenseEndpoint` y probar con una compra de prueba en Gumroad. Mapa visual: actualizar al publicar.

## 20261221b · 2026-12-21 · Kit: ajustes de pistas de la auditoría semanal
- Seba 2026-12-21: ejemplos más naturales en las pistas de en_a2_19 y en_a2_09, tono semiformal en en_a1_03 (cierre sin «See you!») y pista 3 de en_rd_a2_16 sin ordinal («Busca la oración que empieza con Please confirm»). Solo se ve con el kit activado.
- Archivos: `kit-data.js` (regenerado con `tools/build_kit_data.js`), `index.html` (versión `20261221b`), `CHANGELOG.md`.

## Sin versión de la app · 2026-12-14 · Catálogo de kits y kit impreso (PDF)
- Catálogo (`landing/kits/`): Plume Exam Prep pasa a gris pizarra `#5B6573` (Training Kit sigue en azul tinta `#3B4A63`); los dos cuadernillos tienen el mismo tamaño; «Coming soon» es más chico y va debajo de la etiqueta del nombre, a la derecha. Archivos: `landing/kits/kits.css`, `landing/kits/index.html`.
- Kit impreso (`kits-print/`, nuevo): tapa del Training Kit y del Exam Prep, página modelo de Writing con palabras clave traducidas, y `kit-print.css` reutilizable (Letter, márgenes 0,75 in). La tapa no lleva logo. Fuentes Lora e Inter incluidas en `kits-print/fonts/`.
- `PRODUCT.md` nuevo (contexto de producto para Impeccable). La app no cambia: no hay nuevo `?v=`.

## 20261221a · 2026-12-21 · Simulacro: ajustes de la auditoría de cruce de la tanda 5 (sin publicar)
- Seba 2026-12-21: cp1_31 reenfocada (el tercer punto pide qué hacer después de la entrevista, para no repetir cp1_16), cp2_29 con la opción B más clara (límite diario que cada usuario puede desactivar en los ajustes) y cp2_33 con frase de cierre. La pestaña IV sigue apagada (`SITE.simulacro=false`).
- Archivos: `js/sim-data.js` y `worker/items.mjs` (generados), `index.html` (versión `20261221a`), `CHANGELOG.md`.

## 20261220a · 2026-12-20 · Aviso de independencia con CELPIP e IELTS
- Seba 2026-12-20: el aviso del pie (`legal`) ahora dice que Plume & Chrono no está afiliada ni avalada por CELPIP, IELTS ni otra entidad examinadora, y que las consignas siguen solo un formato similar. Se mantiene lo de CCIP, France Éducation international e IRCC y los puntajes orientativos. EN, ES y FR.
- Archivos: `js/i18n.js`, `index.html` (versión `20261220a`), `CHANGELOG.md`. Landing y /kits/ no se tocan.

## 20261219b · 2026-12-19 · Mi progreso: historial local, racha y últimos 14 días
- Seba 2026-12-19 aprobó la mejora 1 del análisis de CLB Compass. Cada Sprint y cada Expresión escrita terminados dejan una línea (fecha local y números, sin textos) en `pc_hist` (máx. 400). Botón «Mi progreso» en el pie: racha de días, días de esta semana, prácticas, palabras escritas, mejor puntaje de tipeo y barras de 14 días. «Borrar mi progreso» con doble toque. Solo en este dispositivo; sin servidor, sin animación, sin avisos de compra.
- Textos nuevos en EN, ES y FR. Archivos: `js/progress.js` (nuevo, antes de `js/boot.js`), `js/results.js` (una línea), `js/boot.js` (`onLang`), `js/i18n.js`, `index.html` (botón, hoja y versión `20261219b`), `style.css`, `CONTAINMENT.md`, `tests/progress_test.js` (nueva, en `run_all.js`).

## sin versión nueva · 2026-12-19 · Privacidad: aviso de la corrección con IA
- Seba 2026-12-19: sección nueva «Corrección con IA» en `privacy.html` (EN, ES, FR; anclas `#ai`, `#ai-es`, `#ai-fr`): qué se envía y qué no, que no se guarda, proveedor en EE. UU., cómo dejar de usarla. Frase nueva en «Tus opciones» y fecha «Última actualización» 19-dic-2026. La IA sigue apagada (`SITE.aiPitch=false`); no cambia código ni `?v=`.
- Borrador legal: pendiente de revisión de abogado/contador (retención del proveedor, logs del Worker, Ley 25). Texto fuente: `legales/PROPUESTA_privacidad_IA_v2.md`.
- Archivos: `privacy.html`, `CHANGELOG.md`.

## 20261219a · 2026-12-19 · Frase del modo Sorpresa con referencia a examen y vida cotidiana (sin publicar)
- Seba 2026-12-19: la ayuda del botón «Sorpresa» en Expresión escrita pasa a «Dos conectores de tu nivel, como en el examen y en la vida cotidiana.» (EN y FR equivalentes). Solo texto; la lógica no cambia.
- Archivos: `js/i18n.js` (`m2modeHintRandom`), `index.html` (versión `20261219a`), `CHANGELOG.md`.

## 20261218h · 2026-12-18 · Resultados del Sprint sin textos explicativos (sin publicar)
- Seba 2026-12-18: en los resultados del Sprint se quitan los textos aclaratorios: la línea de fórmula («PPM × (precisión / 100)² = puntaje»), la nota «velocidad × precisión al cuadrado» y la nota «Precisión = correctos ÷ (correctos + errores)» (con su variante de Quebec). El puntaje y los números siguen igual; la lógica no cambia. Se borran también las 4 claves de texto sin uso en EN, ES y FR.
- Archivos: `js/results.js`, `js/i18n.js`, `index.html` (versión `20261218h`), `CHANGELOG.md`.

## 20261218g · 2026-12-18 · Capa del kit: código de desbloqueo, guía de tono y pistas (sin publicar)
- Seba 2026-12-18: la rama `claude/kit-desbloqueo` se pone al día con `main` (32 commits) y se publica como un solo cambio. Sin código configurado en `SITE.kitCodes` no hay formulario de código: nada gratis se bloquea, el kit solo suma.
- Archivo nuevo `js/kit.js` (6 de 17): cada edición (hoy `en-A1A2`) trae un código impreso en el PDF; `SITE.kitCodes` guarda solo su SHA-256 y el desbloqueo queda en el dispositivo (`pc_kit`). La guía de tono usa los tres tonos de `main` (informal, semiformal, formal; antes «neutral»).
- Expresión escrita: el chip «Tono» abre un globo; con el kit: para quién es, cómo empezar y cerrar y un consejo. Con el kit también hay botón «Pista» (hasta 3, con ejemplo en inglés) y «Palabras clave», y en Lectura una pista por pregunta. Resultados: la tarjeta dice «Kit activado en este dispositivo».
- `kit-data.js` (nuevo, generado por `tools/build_kit_data.js`): pistas y palabras clave auditadas de los 80 ejercicios EN A1–A2.
- Al ponerla al día: sin `js/characters.js` (ya borrado en `main`), encabezados renumerados («N de 17»), `?v=20261218g` en todas las líneas de `index.html`.
- Archivos: `js/kit.js`, `kit-data.js`, `tools/build_kit_data.js`, `js/mod-writing.js`, `js/mod-reading.js`, `js/results.js`, `js/config.js`, `js/i18n.js`, `style.css`, `index.html`, `CONTAINMENT.md`, `CLAUDE.md`, `DEPLOY.md`, `tests/structure_test.js`.

## 20261218f · 2026-12-18 · Simulacro: tanda 6, 8 consignas CELPIP mas de Weekend 3 (total 112) (sin publicar)
- Seba 2026-12-18: 4 correos y 4 encuestas CELPIP con modelo, de los temas de Weekend 3 que la tanda 5 habia dejado afuera (estudios, reserva online, cobro sin uso, paquete danado; trabajo desde casa, reparar o comprar, huerta en casa, espacios verdes). La pestana IV sigue apagada (`SITE.simulacro=false`).
- Archivos: `js/sim-data.js` y `worker/items.mjs` (generados), `tools/build_sim_data.js`, `tests/sim_test.js` y `tests/ai_worker_test.js` (112), `index.html` (version `20261218f`).

## 20261218e · 2026-12-18 · Ayuda con apartado resaltado (sin publicar)
- Al mostrar un globo de ayuda, el resto de la pantalla se oscurece con un velo semitransparente y el apartado señalado queda nítido; el globo se coloca junto al apartado (debajo o encima, según el espacio). Tocar el velo cierra la ayuda; el botón «?» del pie la vuelve a abrir. Solo transición corta de opacidad (sin @keyframes), apagada con prefers-reduced-motion. Textos sin cambios.
- Archivos: `js/tips.js`, `style.css`, `index.html` (versión `20261218e` en todas las líneas), `CHANGELOG.md`, pruebas (siembran `pc_tips_off`, porque el velo ahora es modal).

## 20261218d · 2026-12-18 · Modo escritura con el teclado del celular (sin publicar)
- Seba 2026-12-18: con el teclado abierto en el celular quedaban fuera la consigna y parte del campo. Ahora, en Sprint y en Expresión escrita (clase `.kb`, ya existente: pantalla táctil o angosta con el campo enfocado), la consigna queda fija arriba, el campo ocupa el resto de la altura visible (`100dvh`) y los botones pasan a una franja inferior con dos botones redondos de 44 px: reiniciar y terminar (y saltar la planificación en Expresión escrita). Se oculta encabezado, texto largo, teclas, estadísticas y la burbuja del entrenador. «Empezar» y «Texto nuevo» no aparecen en ese modo. Sin animaciones.
- Fuera de ese modo (escritorio, tablet con el campo sin foco) nada cambia. Falta: prueba en celular y tablet de Seba, y la versión de dos columnas para pantallas anchas.
- Archivos: `style.css`, `js/mod-sprint.js`, `js/mod-writing.js`, `index.html` (versión `20261218d` y clase `actions`), `CHANGELOG.md`.

## 20261218c · 2026-12-18 · Simulacro: tanda 5, 12 consignas CELPIP de Weekend 3 (total 104)
- Seba 2026-12-18: 6 correos y 6 encuestas CELPIP nuevas, con texto modelo, de temas nuevos (vehiculos electricos, redes sociales, desperdicio de comida, habilidades tecnicas o interpersonales, plastico en envases, voluntariado escolar; consejos y dos reclamos). Auditadas por otro modelo y ajustadas (8 cambios). La pestana IV sigue apagada (`SITE.simulacro=false`).
- Archivos: `js/sim-data.js` y `worker/items.mjs` (generados), `tools/build_sim_data.js` (suma tanda5), `tests/sim_test.js` y `tests/ai_worker_test.js` (104), `index.html` (version `20261218c`).

## 20261218b · 2026-12-18 · Simulacro: rango de palabras, registro y resultado de IA guardado (sin publicar)
- Seba 2026-12-18: probado en tablet. Detalle de los tres ajustes en la entrada del simulacro (20261203a, «Tres ajustes»). La pestaña IV sigue apagada (`SITE.simulacro=false`) y la IA sin desplegar.
- Archivos: `index.html` (versión `20261218b` en todas las líneas), `js/mod-sim.js`, `js/sim-ai.js`, `js/i18n.js`, `tests/sim_test.js`.

## 20261218a · 2026-12-18 · Tonos: Informal, Semiformal, Formal (sin publicar)
- Seba 2026-12-17: «neutro» se reemplaza por «semiformal», como se enseña en clase. Los tres tonos son Informal, Semiformal y Formal, en los conectores y en el chip de tono de las consignas de Expresión escrita (EN `semiformal`, FR `semi-formel`).
- Datos: en `exercises.js`, `tone: "neutral"` pasa a `"semiformal"` (22 consignas A1–A2 y los conectores). Conectores: 7 informales (suma Next y After that), 12 semiformales (suma For instance) y 15 formales. El semiformal se sigue mostrando también dentro de Formal e Informal.
- Archivos: `exercises.js`, `js/bank.js`, `js/mod-writing.js`, `js/i18n.js`, `tests/bank_check.js`, `tests/structure_test.js`, `tests/tone_test.js`, `index.html` (versión `20261218a`). El Simulacro no cambia (usa sus propios tonos).

## 20261217g · 2026-12-17 · Conectores por tono (sin publicar)
- Seba 2026-12-17: en Expresión escrita se elige el tono de los conectores (Cualquiera, Formal, Neutro, Informal). Cada uno de los 34 conectores tiene un solo `tone`; «neutral» sirve en cualquier registro y se muestra también dentro de Formal e Informal (15 formales, 5 informales, 14 neutrales).
- Sorpresa: sortea solo del tono elegido; en Cualquiera sigue el tono de la consigna y, si no tiene tono, no filtra. Elegir: las listas van agrupadas por tono (formal / neutro / informal). Libre: oculto. Si un tono deja menos de 2 opciones en ese nivel, se muestran todos y aparece un aviso corto. La elección se guarda en `pc_conn_tone`.
- Archivos: `exercises.js` (campo `tone`), `js/bank.js` (`Levels.pools/connectors/poolsTone`), `js/mod-writing.js`, `js/i18n.js` (EN/ES/FR), `style.css`, `tests/bank_check.js` (valida `tone`), `tests/tone_test.js` (nuevo, en `run_all.js`), `index.html` (versión `20261217g`).

## Sin cambio de versión · 2026-12-17 · Privacidad: anuncios de Google, cookies y consentimiento UE/Reino Unido
- `privacy.html` (EN/ES/FR): sección nueva «Ads and cookies» (hoy no hay anuncios; puede haberlos con Google AdSense más adelante; en el EEE, Reino Unido y Suiza se pedirá consentimiento antes de cookies publicitarias, con enlace para cambiarlo; opciones de desactivar personalizados). Se quitó la frase vieja de «Servicios que cargan la página». Fecha de actualización: 17 de diciembre de 2026.
- Pendiente de revisión legal. El aviso de consentimiento y el enlace para cambiarlo todavía no existen en la app: hay que construirlos antes de activar AdSense.
- No cambia `index.html` ni `?v=`. Archivos: `privacy.html`.

## 20261217f · 2026-12-17 · Simulacro: notas «Por qué funciona este modelo» en IELTS GT (sin publicar)
- Ajustes tras la auditoría con otro modelo (Seba 2026-12-17): 12 mejoras de contenido, citas acortadas a fragmentos de 8–10 palabras que existen palabra por palabra, y «(N paragraphs)» en la línea de estructura de los ensayos.
- Bajo el texto modelo, un bloque plegado con 4 líneas: una por punto de la consigna (párrafo + frase citada del modelo + qué hace) y una de estructura. Máximo 60 palabras por nota. Solo inglés (Exam Prep, decisión de Seba 2026-12-17); la traducción queda para una mejora futura. Solo el título y las etiquetas se ven en EN/ES/FR.
- 38 notas, para las consignas de IELTS GT (`en_sim_ig1_01`–`19`, `en_sim_ig2_01`–`19`). CELPIP en una tanda aparte.
- Datos: `notas_ielts.json` (en la carpeta de tandas) se une al generar `js/sim-data.js` (`tools/build_sim_data.js`, campo `note`); el worker no recibe las notas.
- Prueba nueva `tests/notes_test.js` (entra en `tests/run_all.js`): cada IELTS GT tiene nota, las frases citadas existen palabra por palabra en el párrafo indicado y no pasan de 60 palabras. `tests/sim_test.js` comprueba el bloque en pantalla.
- Archivos: `js/mod-sim.js`, `js/i18n.js`, `js/sim-data.js`, `style.css`, `tools/build_sim_data.js`, `tests/*`, `index.html` (versión).

## 20261217d · 2026-12-17 · Sin mascota (sin publicar)
- Seba 2026-12-16/17: la mascota se quita de la app. Se borra `js/characters.js` (`CHAR_PARTS`, `charSVG()`, `mimeSVG()`, `practiceChar()`, `?char=`) y su línea en `index.html`; la fila del coach queda con burbuja y reloj. `Coach()` y Sprint siguen guardando el estado (calmo, escribiendo, crítico, victoria) para la lógica, sin dibujarlo. Se quita el CSS del mime y las reglas que lo ocultaban. El tiempo crítico se sigue viendo por el reloj, la barra y la tarjeta.
- `js/` pasa de 17 a 16 archivos (se renumeran los encabezados y la tabla de `CONTAINMENT.md`). Ya no hay lógica de personajes que tocar.
- Archivos: `js/characters.js` (borrado), `js/practice.js`, `js/mod-sprint.js`, `js/shell.js`, encabezados de `js/*.js`, `index.html` (versión `20261217d`), `style.css`, `CONTAINMENT.md`, `CLAUDE.md`, `DEPLOY.md`, `README.md`, `tests/ml_test.js`.

## 20261216a · 2026-12-16 · Identidad de la landing en la app (sin publicar)
- Seba 2026-12-15/16: solo capa visual, sin tocar lógica, textos, modos ni banco. Paleta de la landing en `:root` (papel #F5F4F0, tarjeta #FBFAF7, línea #E4E2DC, tinta #1E1E1C, gris #6B6A65, acento azul tinta #3B4A63) y tiempo crítico en ámbar apagado #8A5F1E (contraste 5,1:1 sobre el papel).
- Botón principal: píldora negra; secundario: píldora de borde fino. Áreas de toque de 44 px (en la cabecera con una capa invisible, para no cambiar su tamaño). Tarjetas planas.
- Logo nuevo de la landing en la cabecera: fila de teclas P L U M E, reloj de arena como «&», C H R O N O (dos filas en celular). El texto «Plume & Chrono» queda solo para lectores de pantalla. El isotipo anterior se oculta en la cabecera.
- Tarjeta del ejercicio con marco grafito tipo Kindle (`--bezel`, #2B2B29) y sombra suave y difusa; en tiempo crítico, filo ámbar por dentro. Fondo: madera marfil de la landing (`img/madera-marfil.jpg`).
- Mascota fuera de la fila del coach en todos los módulos (solo CSS; el código de personajes sigue en `js/characters.js`). El globo de texto pierde la colita.
- Cabecera más alta (158 px en celular, 173 px de 601 a 800 px, 175 px en 1280 px; antes 135 / 163 / 165) por el logo de teclas, el aire bajo el eslogan y los 44 px de pestañas y lista de nivel.
- Archivos: `style.css`, `index.html` (versión `20261216a` y título de la cabecera), `img/madera-marfil.jpg` (nuevo), `tests/ml_test.js` e `tests/i18n_test.js` (altura de la cabecera).

## 20261215b · 2026-12-15 · Bienvenida para quien llega desde la lista de espera (sin publicar)
- Seba 2026-12-15: Tally redirige a `https://plume.lifeandgently.com/?from=training-kit` o `?from=exam-prep` (cambio en los formularios pendiente de su OK). La tarjeta de bienvenida (`js/welcome.js`) se abre con un bloque de agradecimiento, aunque ya se haya cerrado antes, y quita `?from=` de la barra de direcciones con `history.replaceState`, así no se repite al recargar. Un valor desconocido no muestra nada. Textos en EN, ES y FR (`wThanksTitle`, `wThanks`); sin avisos de compra.
- Archivos: `js/welcome.js`, `js/i18n.js`, `style.css`, `index.html` (versión `20261215b`), `tests/welcome_test.js`.

## 20261215a · 2026-12-15 · Sin «Todos», nivel A1 por defecto y globos de ayuda (sin publicar)
- Seba 2026-12-15: se quita la opción «Todos» del selector de nivel (barra, lista del celular y tarjeta de bienvenida). Nivel por defecto A1; un `pc_level` = «all» guardado por versiones anteriores pasa a A1. El selector de situaciones del kit no se toca.
- Globos de ayuda (`js/tips.js`, nuevo): 4 consejos en la primera visita, uno por uno, después de cerrar la tarjeta de bienvenida; botón «Siguiente», «No volver a mostrar» (`pc_tips_off`) y botón «?» en el pie para verlos otra vez (`pc_tips_seen`). Tarjeta no modal con `role="dialog"`, foco en «Siguiente», Escape cierra, sin animaciones (respeta reduced-motion), sin avisos de compra. Textos en EN, ES y FR.
- Archivos: `js/bank.js`, `js/welcome.js`, `js/tips.js`, `js/boot.js`, `js/i18n.js`, `index.html` (versión `20261215a` y archivo nuevo), `style.css`, `CONTAINMENT.md`, `tests/tips_test.js` (nueva, en `run_all.js`), `tests/ml_test.js` y `tests/welcome_test.js` (ya no esperan «Todos»).

## 20261214a · 2026-12-14 · Expresión escrita: modo Libre de conectores
- Seba 2026-12-10/14: tercer botón «Libre» junto a Sorpresa y Elegir (Sorpresa sigue siendo el inicio; la elección se guarda en `pc_conn_mode`). En Libre no hay conectores obligatorios: se gana con la meta de palabras y se oculta el bloque de conectores.
- Devolución en Libre (`ConnFree` en `js/review.js`, sin IA): conectores usados, de todo el banco, con las reglas de posición de siempre; hasta 3 pistas suaves («revisa»): falta de coma tras un conector al inicio, Because/Although/Whereas abriendo oración sin coma, mismo conector 3+ veces; hasta 2 sugerencias de tipos no usados con el nivel de la consigna y su ejemplo (solo textos de 15+ palabras). Aclara que no juzga el sentido ni es corrección con IA.
- Aviso de IA (`m2freeAi`, «el kit incluye corrección con IA…», una vez por sesión) apagado con `SITE.aiPitch=false` en `js/config.js`. Frase dependiente de la IA: encender solo cuando la IA esté lista.
- Textos nuevos en EN, ES y FR. Archivos: `js/mod-writing.js`, `js/review.js`, `js/results.js`, `js/i18n.js`, `js/config.js`, `index.html` (versión), `tests/free_test.js` (nueva, en `run_all.js`).

## 20261210a · 2026-12-10 · Ejercicios de práctica solo en inglés (sin publicar)
- Seba 2026-12-10: por ahora se practica solo en inglés. La interfaz sigue en EN | ES | FR sin cambios (i18n, legales, selector de interfaz).
- Se borraron los bancos `fr` y `es` de `exercises.js` (quedan 300 ejercicios en inglés y 34 conectores con glosa en EN y ES), las fichas de práctica `fr` y `es` de `js/practice.js` y los personajes mimo y cronista de `js/characters.js`. `PLANG.codes` queda en `['en']`: el selector de idioma de práctica se oculta solo, y la tarjeta de bienvenida pasa a un solo paso (nivel, «1.»). Un `pc_plang` viejo con fr/es cae en inglés sin errores. Todo lo borrado se recupera del historial de git (commit 82f2b07).
- Pruebas: `tests/bank_ids.json` queda solo con IDs `en` (excepción única a «solo crece»); `bank_check`, `ml`, `i18n`, `welcome`, `ranking` y `fixes` ajustadas a práctica en inglés con interfaz EN/ES/FR.
- Lectura oculta (Seba 2026-12-10): nueva bandera `SITE.reading` en `js/config.js` (hoy `false`). Sin la pestaña III ni forma de abrir el modo; `showMod(3)` no hace nada; la lista «cambiar de modo» y la rotación «¿seguimos practicando?» van solo entre Sprint y Expresión escrita. El código de `js/mod-reading.js` y los textos de lectura quedan. `true` lo vuelve a mostrar; vista previa sin publicar: `localStorage.pc_reading = 1` (las pruebas la usan). Archivos: `js/config.js`, `js/boot.js`, `js/results.js`, `tests/ml_test.js`, `tests/i18n_test.js`.
- Textos que nombraban la lectura y los idiomas de práctica: `wIntro` (EN, ES y FR) y la descripción/vista previa de `index.html` ahora hablan solo de expresión escrita en inglés. Archivos: `js/i18n.js`, `index.html`.
- Sin tocar a propósito: `js/ranking.js`, `js/config.js` (ranking oculto; `plang` fr/en/es por compatibilidad con datos guardados) y el campo interno `fr` de los conectores.
- Archivos: `exercises.js`, `js/practice.js`, `js/characters.js`, `js/bank.js`, `js/welcome.js`, `js/mod-sprint.js`, `index.html` (versión), `tests/*`.

## 20261217e · 2026-12-17 · Simulacro: palabras clave más precisas (sin publicar)
- Auditoría cruzada de la tanda 4: el control de forma comparaba por subcadena y algunas palabras daban falsos positivos. Ajustadas en `en_sim_ig2_18` (sin `yes`/`no`; el punto ya no se cumple solo con repetir la consigna), `en_sim_ig1_16` (sin `now`), `en_sim_cp1_25` (sin `by`/`date`), `en_sim_ig2_16` y `en_sim_ig2_17` (`rest` por `rested` en ig2_16 y por `rest and well-being` en ig2_17, donde además se suma `well-being`). Tras la revisión de Seba: en ig2_18 el punto 1 usa frases de postura (`should restrict`, `a ban on`, `banning`, `i disagree`...) y no `ban` suelto (coincidía con «urban»/«bank») ni «i believe»/«in my opinion»; en cp1_25 se quita `by march` (fecha fija). Regenerados `js/sim-data.js`, `worker/items.mjs` y `worker/grade.bundle.mjs`. Archivos: `js/sim-data.js`, `worker/*`, `index.html` (versión).

## 20261217a · 2026-12-17 · Simulacro de escritura (módulo IV, apagado por defecto)
- Nueva pestaña IV «Simulacro de examen» con formato similar a CELPIP-General (correo 27 min y encuesta 26 min, 150–200 palabras) e IELTS General Training (carta 20 min, 150+; ensayo 40 min, 250+). Tres modos: escritura completa (dos tareas), tarea suelta y práctica libre (sin reloj, con pistas). El examen elegido se recuerda.
- Resultado sin puntaje oficial: control de forma (palabras, tiempo, párrafos, saludo y cierre, puntos de la consigna, tono, conectores), autoevaluación de 4 criterios y texto modelo. Corrección con IA: marcada «próximamente».
- Rotación por código: primero las consignas no hechas, luego la más antigua; si se repite, muestra el intento anterior (`pc_sim_hist`).
- 60 consignas con texto modelo en `js/sim-data.js`, generado por `tools/build_sim_data.js` desde las tandas auditadas (15 por examen y tipo). Textos de interfaz en EN/ES/FR (`js/i18n.js`).
- Interruptor: `SITE.simulacro` en `js/config.js` (false = pestaña oculta). Con el interruptor encendido se abre con un código de kit en inglés (`pc_kit`, lo escribe `js/kit.js`, todavía en la rama del kit). Vista previa privada en un dispositivo: `localStorage.pc_sim_preview = "1"`.
- Tareas siempre en inglés; la barra de nivel y el idioma de práctica no aplican y se ocultan en este módulo.
- Pestañas en celular: la grilla pasa a columnas automáticas (4 pestañas caben en una fila); `tests/ml_test.js` ignora pestañas ocultas.
- Pruebas nuevas: `tests/sim_test.js` (datos, interruptor, bloqueo, corrida completa, reloj, idioma, repetición). Entra en `tests/run_all.js`.
- Archivos: `js/mod-sim.js`, `js/sim-data.js`, `tools/build_sim_data.js`, `js/boot.js`, `js/config.js`, `js/i18n.js`, `index.html` (pestaña, sección, scripts y versión), `style.css`, `tests/*`.
- Corrección con IA (APAGADA, sin desplegar): `worker/grade.mjs` (función de Cloudflare: licencia en KV, tope diario, consigna tomada del servidor, texto del usuario tratado como datos, no cobra si falla o la salida es inválida, no guarda textos) y `js/sim-ai.js` (botón, consentimiento de envío, código de IA, resultado con aviso «no es el puntaje real»). `SITE.simAI.url` vacío = «próximamente». Pruebas: `tests/ai_worker_test.js` (sin red) y `tests/sim_test.js`. Detalle de cómo encenderla: `worker/README.md`.
- Consignas agregadas (sin tocar las 60 originales): 32 nuevas, IDs `_16` en adelante, inspiradas en los temas de CELPIP Weekend 4 y reescritas con contexto y redacción propios: 12 correos (consejo, queja, pedido, invitación), 12 encuestas (8 temas de Writing + 4 de «comparar y persuadir» de Speaking), 4 cartas (experiencias personales) y 4 ensayos (opinión). Total 92. Quedan fuera los temas de Speaking que no encajan en escritura (describir una escena, predecir, situación inusual). Tanda 4 en `/mnt/project-files/simulacro-escritura/`.
- Auditoría de la tanda 4 (2026-12-17), ajustes aplicados: `en_sim_ig2_17` cambia de tema (semana laboral de 4 días, modelo nuevo); `cp2_27` suaviza la frase del tren; `cp1_19` saludo «Dear Mr. Harris»; `cp1_20` con montos ($65 vs $118); `ig1_18` y `cp2_21` retoques de inglés; palabras clave ampliadas en `ig2_16`, `ig2_19` e `ig1_17`. Regenerados `js/sim-data.js`, `worker/items.mjs` y `worker/grade.bundle.mjs`. Suite completa en verde.
- Tres ajustes (2026-12-15, pasados sobre main el 2026-12-17, sin publicar): (1) contador de palabras con aspecto «ok» discreto y ✓ al entrar en el rango oficial (`Sim.inRange`, `paintWc`); (2) filtro por registro (Cualquiera / Formal / Semiformal / Neutro / Informal) en la pantalla de inicio, guardado en `pc_sim_pref.tone` (solo ofrece registros que existen para ese examen y tarea; si el elegido no deja consignas, sortea sin filtro); (3) el resultado de IA correcto se guarda en `pc_sim_hist` con huella del texto (`Sim.fp`) y se reutiliza sin llamar a la función ni gastar crédito; no se guardan errores ni el saldo. Archivos: `js/mod-sim.js`, `js/sim-ai.js`, `js/i18n.js`.
- Pendiente antes de publicar: fusionar la rama del kit (código de desbloqueo), prueba en tablet, revisión de código y OK de Seba.

## 20261202f · 2026-12-02 · Validador automático del banco de ejercicios
- Nuevo `tests/bank_check.js` (sin navegador, un segundo): revisa `exercises.js` sin modificarlo. Falla si hay IDs repetidos o mal formados, si un ID de la lista congelada (`tests/bank_ids.json`, 900 IDs) desaparece o cambia de idioma, modo o nivel, si falta un campo obligatorio, si un nivel no es A1–C1, si una Lectura no tiene 3 preguntas con 4 opciones distintas y una respuesta correcta, si una consigna A1–A2 no tiene tono válido, si hay comillas curvas, si un Sprint EN tiene caracteres fuera de ASCII y ’, o si hay espacios dobles, caracteres invisibles o puntuación mal espaciada. Imprime los conteos por idioma y nivel. `tests/bank_known.json` guarda los problemas encontrados que esperan corrección (hoy vacío).
- Corre como paso propio en GitHub Actions, antes de instalar Playwright, y dentro de `tests/run_all.js`. Cómo usarlo: `CLAUDE.md`, sección Pruebas.
- Correcciones del banco que encontró (aprobadas por Seba): `en_sp_b2_01` «Montréal» → «Montreal» (Sprint EN solo ASCII); comillas curvas → rectas en `en_rd_a1_06` (explicación de la pregunta 1) y `en_rd_a1_15` (texto).
- Archivos: `tests/bank_check.js`, `tests/bank_ids.json`, `tests/bank_known.json`, `tests/run_all.js`, `.github/workflows/tests.yml`, `exercises.js` (3 textos), `CLAUDE.md`, `index.html` (versión).

## 20261202e · 2026-12-02 · Publicado junto con c y d (una sola versión: 20261202e en todas las líneas de index.html) · Tono de las consignas de Expresión escrita
- Las 120 consignas A1–A2 (FR, EN, ES) llevan `tone`: informal (amigo, familia, compañero de casa), neutral (compañero de trabajo, vecino, profesor, clase y todas las opiniones) o formal (inmobiliaria, atención al cliente, escuela, organización, clínica, jefe, dueño). En A1 no hay consignas formales: el formal arranca en A2.
- Expresión escrita muestra «Tono: …» junto al nivel, en el idioma de la interfaz. Es la base de la «Ruta del kit»: el Plume Training Kit usa los mismos tres tonos.
- Opiniones A1–A2: la descripción del modo, la etiqueta del cuadro y el aviso del reloj ya no dicen «introducción y primer argumento, primera etapa de un texto más largo» (eso es de B1 en adelante). Dicen «escribe tu opinión: di qué piensas, da tus razones y usa tus dos conectores», igual en EN, ES y FR.
- Archivos: `exercises.js` (dato `tone` y descripción), `js/mod-writing.js`, `js/i18n.js`, `index.html` (versión). Pruebas nuevas en `structure_test.js`.
## 20261202d · 2026-12-02 · La tarjeta del kit nombra el idioma que se practica
- `kitText` y `kitShort` dejan de decir siempre «francés»: nombran el idioma de práctica en el idioma de la interfaz (por ejemplo «Escribe con más claridad en inglés»). Francés, inglés y español van a la par.
- Archivos: `js/i18n.js`, `js/results.js`, `index.html` (versión). Prueba nueva en `i18n_test.js`.
## 20261202c · 2026-12-02 · Ranking oculto por ahora
- Nueva bandera `SITE.ranking` en `js/config.js` (hoy `false`): oculta el botón «Ranking» del encabezado y el bloque de ranking en los resultados del Sprint, y `Board.open()` no hace nada. Poner `true` lo vuelve a mostrar tal como estaba. Los mejores puntajes se siguen guardando en el dispositivo.
- Archivos: `js/config.js`, `js/boot.js`, `js/results.js`, `js/ranking.js`, `index.html` (versión).
- Pruebas: `structure_test.js` controla el ranking apagado; `ranking_test.js` prueba una copia con el ranking encendido; `i18n_test.js` sigue la bandera.

## 20261202b · 2026-12-02 · App separada en módulos (sin cambios visibles)
- `app.js` (un solo archivo de unas 2.900 líneas) pasa a 16 archivos en `js/`, uno por responsabilidad: `core.js`, `i18n.js`, `practice.js`, `characters.js`, `shell.js`, `config.js`, `ranking.js`, `review.js`, `results.js`, `bank.js`, `mod-sprint.js`, `mod-writing.js`, `mod-reading.js`, `feedback.js`, `welcome.js` y `boot.js` (se carga último). El código es el mismo, solo repartido; el mapa está en `CONTAINMENT.md`.
- Único ajuste de lógica: `Feedback` lee la versión de `js/boot.js` (antes de `app.js`) para el parámetro `v` del formulario de opiniones.
- Pruebas: nueva `tests/structure_test.js` (archivos presentes, misma `?v=`, sin errores de carga, sin choque de nombres con el navegador); `i18n_test.js` lee `js/i18n.js`; `ranking_test.js` engancha `js/boot.js`.
- Comprobación: 54 pantallas (3 modos × 3 idiomas de interfaz × 3 idiomas de práctica × celular 412 px y PC 1024 px) con el mismo HTML y la misma posición de cada elemento que `20261202a`.

## 20261202a · 2026-12-02 · Bienvenida semanal
- La bienvenida vuelve a abrirse sola 7 días después de cerrarla (`pc_onboarding_at`). Pruebas en `welcome_test.js`.

## 20261201b · 2026-12-01 · Contención sin @keyframes
- `w-veil` y `w-rise` pasan a transiciones con `@starting-style`; encabezado 135 px en celular y 165 px desde 601 px.

## 20261201a · 2026-12-01 · Consejos de gramática
- Expresión escrita: sugerencias básicas (máx. 6 reglas por idioma) con aviso de que pueden equivocarse; menos falsas alarmas.

## 20261120z · 2026-12-01 · Pruebas automáticas y celular
- GitHub Actions corre `node tests/run_all.js` en cada push y PR. Encabezado de celular a 135 px y bienvenida entera en 320×568.

## 2026-11-29 / 2026-11-30 · Versiones 20261120r a 20261120x
- Personajes calcados de la referencia (PR #18), «A tener en cuenta» en resultados (PR #16/#17), resultados como ventana (PR #20), textos de bienvenida y compartir (PR #21/#22), Cloudflare Web Analytics (PR #23), devolución en Expresión escrita (PR #25), legales en francés (PR #19).

Las versiones anteriores están en el historial de git y en `CONTAINMENT.md` (sección por versión).
