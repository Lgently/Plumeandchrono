# Mapa de Contención · Plume & Chrono (Iteraciones 1 a 4)

Orden de carga fijo: `exercises.js` (datos), `audio.js` (sonido) y la lógica repartida en `js/` (17 archivos, ver abajo). Si `exercises.js` o `audio.js` fallan al cargar, la app sigue funcionando (con aviso o en silencio).

## Estructura de archivos de la lógica (desde `?v=20261202b`)

Hasta `20261202a` toda la lógica vivía en `app.js`. Ahora está en `js/`, un archivo por responsabilidad, cargados por `index.html` en este orden (el orden importa: cada archivo puede usar lo que cargaron los anteriores al arrancar; dentro de funciones y eventos puede usar todo):

| # | Archivo | Qué tiene | Dónde mirar si falla… |
|---|---|---|---|
| 1 | `js/core.js` | `store` (localStorage seguro), `safe()`, `quiet()`, `fin()`, `Timers`, `Sound`, `esc()`, `NOASSIST`, `fmtClock()` | relojes fantasma, guardado, sonido que frena algo |
| 2 | `js/i18n.js` | `I18N`: todos los textos de la interfaz EN / ES / FR | un texto que falta o sale en otro idioma |
| 3 | `js/practice.js` | `PRACTICE_SHEETS`, `PRACTICE`, elección inicial del idioma de práctica, `Accents()`, `Coach()` | barra de tildes, reglas por idioma de práctica, consejos de gramática (`grammar`) |
| 4 | `js/shell.js` | `$()`, `lang`, `t()`, `connGloss()`, `Modules`, `currentMod`, `busy` / `setBusy()` | idioma de interfaz, bloqueo durante una prueba |
| 5 | `js/config.js` | `SITE`: kit, AdSense, Supabase, formulario de opiniones | enlaces externos y claves (vacías en el repo) |
| 6 | `js/kit.js` | `KIT_GUIDE` (guía de tono por edición del kit), `Kit` (`hints()` lee `kit-data.js`: pistas y palabras clave por ejercicio; desbloqueo con el código del PDF, o con la clave de licencia de Gumroad si `SITE.licenseEndpoint` está definido (`worker/license.mjs`), guardado en `pc_kit`; formulario del código; `recheck()` cada 30 días) | capa del kit: globo del tono en Expresión escrita, pistas y código de desbloqueo |
| 7 | `js/ranking.js` | `Board` (top 10 personal), `Profanity`, `nickError()`, `LB` (ranking semanal, `LocalStore` / `SupabaseStore`), `LBView` | ranking y seudónimos. Se enciende y apaga con `SITE.ranking` en `js/config.js` (apagado desde `20261202c`) |
| 8 | `js/review.js` | `ConnMatch`, `ImprovReview`, `WritingCoach` (correcciones después de la prueba) | devolución de Expresión escrita |
| 9 | `js/results.js` | `Results` (ventana de resultados de los tres modos) | pantalla de resultados |
| 10 | `js/bank.js` | `Bank`, `Levels`, `PROBLEMS`, `PLANG` (selector de idioma de práctica) | ejercicios que no aparecen, niveles |
| 11 | `js/mod-sprint.js` | `Modules[1]`: Sprint de escritura | modo I |
| 12 | `js/mod-writing.js` | `Modules[2]`: Expresión escrita (clave interna `improv`) | modo II |
| 13 | `js/mod-reading.js` | `Modules[3]`: Lectura | modo III |
| — | `js/sim-data.js` | `PC_SIM`: 92 consignas del simulacro de escritura, con notas «por qué funciona este modelo» en IELTS GT (generado por `tools/build_sim_data.js`) | modo IV |
| — | `js/sim-ai.js` | `SimAI`: corrección con IA del simulacro (apagada con `SITE.simAI.url` vacío) | modo IV |
| — | `js/tone-guide.js` | `ToneGuide`: guía «¿Qué tono uso?» de Expresión escrita, libre, solo con práctica en inglés; va antes de `js/mod-writing.js` | modo II |
| 8a | `js/conn-form.js` | `ConnForm`: reglas de forma de los conectores en inglés, gratis y sin IA (coma, doble conector, qué va después, repetición); no juzga el sentido; va después de `js/review.js` | devolución de conectores en Expresión escrita |
| — | `js/conn-tips.js` | `ConnTips`: para qué sirve cada conector del banco en inglés y un consejo de uso (EN / ES / FR); solo textos y su tarjeta; va antes de `js/mod-writing.js` | modo II |
| — | `js/write-ai.js` | `WriteAI`: corrección con IA de Expresión escrita (se apaga con `SITE.writeAI.url` vacío); va antes de `js/results.js` | modo II, Resultados |
| — | `js/mod-sim.js` | `Sim` y `Modules[4]`: simulacro de escritura (apagado con `SITE.simulacro`) | modo IV |
| 14 | `js/feedback.js` | `Feedback` (enlaces al formulario de Tally) | botón de opiniones |
| 15 | `js/welcome.js` | `Welcome` (guía de bienvenida; pregunta por el kit mientras `Kit.asks()`, con el formulario de `js/kit.js`; dueño de `#kitBtn` en el pie) | tarjeta de bienvenida |
| 16 | `js/tips.js` | `Tips` (globos de ayuda de primera visita, botón «?» del pie) | globos que no salen o no se pueden apagar |
| 16a | `js/log.js` | `PracticeLog`: registro de avance (`pc_log`): errores corregidos por la IA y simulacros; la hoja del PDF | «Mis errores» vacío o repetido, PDF sin tablas |
| 16b | `js/progress.js` | `Progress` (historial local `pc_hist`, racha, hoja «Mi progreso» del pie; `Results.show` lo llama dentro de `safe()`) | racha o totales mal contados, hoja que no abre |
| 14b | `js/stars.js` | `Stars` (estrellas una vez por sesión, invitación y ventana de la encuesta de Tally; claves de sesión `pc_stars_seen`, `pc_stars_try`, `pc_stars_back`; avisa a `worker/stars.mjs`). Se apaga dejando `SITE.stars.endpoint` vacío | estrellas que no aparecen o se repiten, encuesta que no abre, votos que no llegan |
| 16c | `js/consent.js` | `AdConsent` (consentimiento de anuncios: clave `pc_ads_consent`, carga del script de AdSense solo tras aceptar, aviso en Resultados y enlace «Elecciones de anuncios» del pie; `Results.ads()` lo consulta) | anuncio que carga sin consentimiento, aviso que no aparece o no se puede cambiar |
| 17 | `js/boot.js` | `applyLang()`, `setLang()`, botón de audio, pestañas (`showMod()`), barra de niveles (`pickLevel()`) y arranque | la app no arranca o no cambia de pestaña |

Reglas de la estructura:
- Son scripts clásicos sin build: comparten un mismo ámbito global (los `const` de un archivo se ven desde los demás, sin quedar en `window`). Por eso cada nombre de primer nivel se declara en **un solo archivo** y no puede repetir un nombre del navegador (`tests/structure_test.js` lo comprueba).
- Funcionalidad nueva (desbloqueo del kit, juegos, landing) va en su propio archivo de `js/`, agregado a `index.html` antes de `js/boot.js`, con la misma `?v=` que el resto.
- Cada cambio publicado suma una entrada en `CHANGELOG.md` y actualiza el mapa visual (Mapa visual del proyecto (para Seba y para quien entre al proyecto): https://claude.ai/artifact/54SKgevwVsec8Df8HtzaJq (fuente en la carpeta del proyecto, `mapa-app/mapa-app.html`)): historial y, si cambia un archivo de `js/`, su estación.
- Las secciones de abajo son el historial por versión: donde dicen `app.js`, hoy es el archivo de `js/` de la tabla.

## Dónde vive cada responsabilidad

| Responsabilidad | Dueño en el código | Qué previene |
|---|---|---|
| Relojes e intervalos | `Timers` (único que crea `setInterval`/`setTimeout`) | Relojes fantasma: al cambiar de pestaña `showMod()` llama `unmount()` del módulo y `Timers.clearAll()`; al terminar una prueba se llama `Timers.stop()` |
| Estado del Typing Sprint | `Modules[1]` (función `TypingSprint`, variables privadas) | Un bug aquí no toca a otros módulos: el shell solo llama `mount()`, `unmount()` y `onLang()` dentro de `safe()` |
| Audio | `Sound` (todo dentro de `quiet()`) | `AudioContext` bloqueado, `resume()` rechazado, oscilador que falla o dispositivo en silencio: nunca lanza excepción ni frena el cronómetro |
| Desbloqueo de audio | `Sound.unlock()` en `pointerdown`, `touchend`, `click`, `keydown` | Contexto suspendido en Android hasta el primer gesto real |
| Barra de acentos | `TypingSprint.insertChar()` | Inserta en `selectionStart`/`selectionEnd`, dispara `input`, mantiene el foco (los botones cancelan `pointerdown`/`touchstart`), respeta `maxLength`, tiene plan B si `setRangeText` falla |
| Anti-pegado | `paste`, `drop`, `cut`, `beforeinput` (`insertFromPaste`, etc.) | Pegar, soltar o cortar texto en el campo |
| Teclado táctil | atributos del `<textarea>` | `autocorrect="off"`, `autocapitalize="off"`, `spellcheck="false"`, `writingsuggestions="false"`, sin Grammarly |
| Puntaje | `TypingSprint.compute()` | División por cero (tiempo mínimo de 1 s en el cálculo y WPM = 0 si pasaron menos de 2 s), texto vacío (precisión 100 %), `NaN`/`Infinity` convertidos a 0, precisión acotada a 0–100 |
| Módulo II (60s Improv) | `Modules[2]` (función `Improv`, variables privadas) | Sus fases, su reloj, su mimo y sus conectores no se comparten; al cambiar de pestaña se reinicia |
| Módulo III (Speed Reading) | `Modules[3]` (función `Reading`, variables privadas) | Sus respuestas y su reloj de 3 min son propios; se auto-envía en 0:00 |
| Barra de acentos | `Accents()` (servicio compartido) | Una sola implementación del cursor para el Sprint y el Improv |
| Mimo junto al reloj (módulos II y III) | `Coach()` (servicio compartido), un mimo por módulo | Cada módulo reacciona solo a su propio reloj |
| Logo del encabezado | `#brandMark`: el isotipo (`<use href="#pcMark">`), SVG fijo en `index.html` | No hay personaje en el encabezado desde `?v=20261119j`; los personajes viven solo junto a los relojes y siguen el idioma de práctica |
| Mimo junto al reloj | `#mimeCoach`, `setMime()` dentro de `TypingSprint` | Es el único que reacciona (calma, escribiendo, últimos 20 s, victoria) |
| Almacenamiento | `store` (con `try/catch`) y `Board` | `localStorage` bloqueado o corrupto: la app sigue sin guardar |
| Idioma | `applyLang()` (shell) + `onLang()` por módulo | Cada módulo traduce lo suyo |

## Contrato para módulos nuevos (Iteración 2)
Cada módulo se registra como `Modules[n] = { mount(), unmount(), onLang() }`, usa sus propios ids de DOM y sus propias variables, crea relojes solo con `Timers` y suena solo con `Sound`. No lee ni escribe el estado de otro módulo.

## Pruebas hechas (Chromium, perfil de tablet táctil)
Cursor en medio del texto, foco tras tocar una tecla, pegado bloqueado, cambio de pestaña en plena prueba (reloj en 2:00 y sin fin fantasma), fin de tiempo con bloqueo, audio bloqueado desde el inicio, `resume()` rechazado con oscilador roto, prueba de 1 carácter y reinicio, sin `NaN` ni `Infinity` en pantalla y sin errores de página.

## Límite conocido
Algunos teclados de Android ignoran `autocorrect="off"`. Si un teclado inserta una sugerencia de palabra, el texto cuenta como lo que quedó escrito; no se puede bloquear al 100 % desde la web.

## Iteración 3: resultados, ranking, monetización

| Responsabilidad | Dueño en el código | Qué previene |
|---|---|---|
| Pantalla de resultados | `Results` (servicio compartido, `#resultsView`) | Cada módulo le entrega un objeto de datos; si falla, `safe()` lo contiene. Oculta el área de trabajo, no el reloj ni el mimo |
| Anti-trampas | `LB.check()` (máx. 130 PPM, mín. 30 s y 60 caracteres, entrada "sospechosa" de más de 40 caracteres de golpe) | Puntajes inhumanos o pegados: no se clasifican ni se guardan |
| Semana del ranking | `LB.weekId()` (lunes 00:00 hora de Toronto vía `Intl`, plan B UTC-5) | Reinicio semanal automático; cuenta regresiva en pantalla |
| Persistencia | `LocalStore` (por defecto, con 14 filas de muestra marcadas) y `SupabaseStore` (solo si `SITE.supabase` está completo) | Cambiar de backend sin tocar la interfaz |
| Nickname y email | `Profanity`, `nickError`, `emailOk` | Insultos (EN/ES/FR, con variantes leet/tildes); el email va solo a `pc_leads`, nunca a la tabla pública |
| Kit PDF y AdSense | `SITE.kit`, `SITE.adsense`, bloque `#adSlot` | Enlaces por idioma y anuncio solo en resultados, nunca junto a la escritura |
| Ranking vs. escritura | `setBusy()` | Mientras corre una prueba, el botón de ranking se desactiva |

Solo el Typing Sprint entra al ranking; los módulos II y III muestran resultados.

## Límites de la Iteración 3
- Los candados del navegador no frenan a quien manipule el código: para premios reales hacen falta restricciones (CHECK) y RLS en Supabase (esquema en comentario de `SITE`).
- Los premios se activan cuando se conecte el ranking en vivo; hasta entonces es modo demo.
- Faltan los enlaces reales del kit y los ids de AdSense en `SITE`.

## Feedback (sugerencias, opiniones y errores)

| Responsabilidad | Dueño en el código | Qué previene |
|---|---|---|
| Formulario externo | `Feedback` (módulo aislado) + `SITE.feedbackForm` (Tally). En la app no hay formulario ni campo de email | Un solo lugar para el email opcional y las dos casillas de consentimiento; la app no guarda ni envía emails |
| Enlaces | `#fbLink` en el pie, el aviso de resultados y «Avisarme cuando salga» en la tarjeta del kit. Todos son `a[data-fb]` y el `href` se rehace al tocarlos | Contexto siempre fresco: `where`, `mode`, `ui`, `practice`, `level`, `v` en la URL (Tally los guarda solo si el formulario tiene campos ocultos con esos nombres) |
| Aviso en resultados | Se muestra solo después de «No, por hoy está bien». `Feedback.countResult()` en `Results.show`: `pc_results` cuenta resultados, `pc_fb_last` guarda la última vez que se abrió el formulario o se tocó «Ahora no» | Aparece desde el 2.º resultado y como mucho una vez cada 5 días; no es modal ni usa `Timers` |
| Sin enlace | Si `SITE.feedbackForm` queda vacío, los enlaces abren un `mailto:` a `SITE.feedbackEmail` y el aviso de resultados no aparece | La app sigue funcionando sin Tally |

## Iteración 4: niveles y división en archivos

| Responsabilidad | Dueño en el código | Qué previene |
|---|---|---|
| Bancos de ejercicios | `exercises.js` (`window.PC_BANK`, solo datos) leído por `Bank` en `app.js` | Ítems inválidos se descartan sin lanzar error; agregar `en`/`es` no toca el motor |
| Filtro de nivel | `Levels` (`pool`, `next`, `keep`, `connectors`) + `#levelBar` | Cada módulo implementa `onLevel()` y reelige su propio ejercicio; el selector se bloquea mientras corre una prueba |
| Nivel sin ejercicios | `Levels.pool().fallback` + `#lvlNote` | Si un nivel está vacío en un modo, se muestran todos los niveles con un aviso amable; si no hay banco, aviso y botón de inicio deshabilitado |
| Conectores por nivel | `Levels.connectors(nivel del escenario)` | Un escenario A1 no pide conectores de nivel avanzado |
| Nivel en resultados y ranking | `Results` (chip) y `LB` (campo `lvl`, columna `level` en Supabase) | Dato informativo; no cambia el puntaje ni las reglas anti-trampas |
| Sonido | `audio.js` (`window.PCAudio`) y `Sound` en `app.js` con respaldo mudo | Un `audio.js` ausente o roto no frena la app |
| Reloj | `Timers` sigue siendo el único creador de intervalos | `showMod()` limpia al cambiar de pestaña |

Límites: C1 se muestra como "Avanzado". El ranking mezcla niveles; el nivel es solo informativo.

## Sprint: alineación tolerante y franja compacta

| Responsabilidad | Dueño en el código | Qué previene |
|---|---|---|
| Comparación texto/tipeo | `align()` dentro de `Modules[1]` (distancia de edición en banda de ±40, final libre, caché por valor) | Una letra omitida o de más ya no pinta de rojo todo lo que sigue: es un error localizado y el resto se realinea |
| Conteo de errores | errores actuales de la alineación + corregidos (`fixed`, uno por tanda de borrado) | Escribir hacia adelante no cuenta dos veces el mismo error; un error borrado sigue contando una vez, como antes |
| Fin del texto | exacto, o al llegar al último carácter alineado | Un texto con una omisión ya no queda "trabado" hasta 0:00 |
| Franja compacta | `#liveStrip` (sticky arriba), `renderStrip()`, `#lsClock` | Con el teclado abierto se ve el tramo actual del modelo y el tiempo; `visualViewport` mantiene el campo a la vista |
| Plan B | `positional()` si la alineación no se puede usar | Nunca se rompe la pantalla ni aparece NaN |

## Improvisación: borrador visible y devolución suave

| Responsabilidad | Dueño en el código | Qué previene |
|---|---|---|
| Texto del alumno en resultados | `Modules[2]` solo agrega `text` al payload; `Results.draft()` lo muestra (`#rvDraft`, `pre-wrap`, sin desborde) | La lógica de Improv no cambia |
| Copiar texto | `Results.copyDraft()` (portapapeles, plan B `execCommand`, y si todo falla deja el texto seleccionado con aviso) | Portapapeles restringido sin errores |
| Devolución | `ImprovReview.analyze()` (pura, solo después de la prueba, `try/catch` con texto plano de respaldo) | Máximo 3 observaciones y 3 marcas por tipo; nunca corre mientras se escribe |
| Devolución sobre el texto | `WritingCoach.analyze()` (pura, solo después de la prueba, `try/catch`: si falla no aparece el bloque); `Results.coach()` la muestra antes de «Tu texto». Palabras de saludo, despedida y comunes en la ficha del idioma (`letterOpen`, `letterClose`, `openEx`, `closeEx`, `common`) y reglas de gramática en `grammar` (una por error frecuente, con filtros para evitar falsas alarmas; textos `m2gr_<id>` en los 3 idiomas de interfaz) | 1 cosa que salió bien, como máximo 2 sugerencias y como máximo 2 consejos de gramática («Gramática para revisar», con aviso discreto `m2grNote` de que pueden equivocarse). Sin coincidencias no aparece la fila: nunca dice que la gramática está bien. No juzga ideas; el análisis completo queda para Premium |
| Tiempo de reacción | nota gris secundaria, fuera de la grilla de logros | No premia empezar apurado |

## Punto 3: puntaje claro, ranking honesto y tipografía de Quebec
- La fórmula del Sprint se traduce (`m1formula`, `m1formulaNote`). En Resultados se agregan `rvScoreExplain` y la nota serena `#rvPractice`, que dice que es un indicador de práctica y no una nota de examen oficial. El cálculo sigue siendo PPM × (precisión ÷ 100)² y no puede dar NaN.
- El espacio antes de ? ! : ; ya no baja la precisión. En modo Francia se muestra como aviso (`.chip.soft`). En modo Quebec (`#qcBtn`, `pc_qc`) es opcional: saltarlo cuesta 0 en la alineación y nunca se marca. El botón se desactiva mientras corre el reloj.
- `LB.MIN_ACC = 90`: `LB.check` devuelve `'acc'` debajo del piso. El intento no entra al ranking (con un aviso que muestra la precisión), pero sí queda en "Mis mejores puntajes".
- Hay un ranking por nivel: `LB.rows(level)` y Supabase usa `&level=eq.`. Resultados muestra el ranking del nivel jugado. La hoja del ranking tiene pastillas de nivel (`pc_lb_lvl`).
- Premios honestos: `SITE.prizesLive` vale `false`. Los premios y el campo de email se muestran solo si vale `true` y además el ranking está en vivo con validación en el servidor. Las filas de muestra llevan la etiqueta "ejemplo", se ven atenuadas y hay 4 por nivel (`pc_week.v = 2`; las filas reales se conservan).
- No se tocaron Improvisación, Lectura, Feedback (`#fbBox`), `#adSlot`, la tarjeta del kit ni el mimo del encabezado.

## Idioma: inglés por defecto y español neutro
- La interfaz arranca en inglés (`lang` = `pc_lang` guardado o `'en'`, ya no se detecta el idioma del dispositivo) y `<html lang="en">`. El español aparece solo cuando se elige con el botón ES, y queda guardado.
- Las cadenas en español usan español neutro, sin voseo (tú, aquí). En la interfaz en español no quedan etiquetas sueltas en inglés: "activado/desactivado" reemplaza a ON/OFF, "Error técnico" a "Error / Bug" y "comentarios" a "feedback". Los mimos ya no dicen "Magnifique !", para no mezclar el francés del ejercicio con el idioma de la interfaz.
- Las reglas del ranking ahora describen el Top 20 por nivel, el piso del 90 % y que no hay premios. Las líneas de premios se agregan solo si `LB.prizes()` es verdadero.
- No cambia ninguna lógica del Punto 3.

## Punto 4: conectores con sentido
- `Levels.connectors(level, kind)` arma el par según el tipo de consigna. Primero va un conector para desarrollar (sumar, explicar, dar una causa o, en las cartas, ordenar) y después uno para girar o cerrar (contrastar, conceder, consecuencia o conclusión; en las cartas también finalidad). Las consignas de opinión nunca reciben un conector de secuencia y las cartas nunca reciben uno de concesión. El par se busca primero en el nivel de la consigna, después en los niveles vecinos y por último en todo el banco. `anyPair` queda como respaldo para bancos viejos.
- `exercises.js` suma dos campos a cada conector: `ex`, una frase modelo en francés de una línea, y `amb: true` para aussi, puis, alors, ainsi y enfin. Al tocar un chip se muestra la línea `#m2connEx`. El chip no le saca el foco a las notas ni al editor, así que el teclado sigue abierto.
- `ConnMatch` es un servicio compartido entre los chips en vivo y la devolución. Busca palabras completas sin importar mayúsculas ni tildes. Un conector ambiguo solo cuenta al inicio de una oración, después de `, ; :` o justo después de « et ». « alors que » y « ainsi que » nunca cuentan. Si el conector aparece solo fuera de esa posición, la devolución lo explica en una observación tranquila, dentro del máximo de 3.

## Paso 1-3: versiones, ids estables y banco ampliado

| Responsabilidad | Dueño en el código | Qué previene |
|---|---|---|
| Caché en la tablet | `index.html`: `style.css`, `exercises.js`, `audio.js` y `app.js` llevan `?v=20261120h` (sube una letra en cada entrega) | Que el navegador mezcle un `app.js` viejo con un marcado nuevo. Al subir archivos nuevos, cambia el mismo valor en las 4 líneas |
| Ids estables | `exercises.js`: cada ítem de Sprint, Improvisación y Lectura tiene `id` (`fr_sp_b1_01`, `fr_a1_01`, `fr_rd_a2_01`…). `Bank.find()` / `Bank.idAt()` en `app.js` | Agregar o reordenar ítems ya no manda al alumno a otro ejercicio. Un id nunca se reutiliza ni se renombra |
| Progreso guardado | `pc_ex_id` (Sprint), `pc_ex_done` (último Sprint terminado: al cambiar de pestaña o recargar se pasa al siguiente), `pc_imp_last` (última consigna), `pc_rd_last` (última lectura), `exId` en "Mis mejores puntajes" | Se guarda el id, no la posición. Los datos viejos (`pc_ex` por posición) se siguen leyendo como respaldo |
| Validación visible | `PROBLEMS[mode]` + `Bank.list()` | Un ítem mal formado se descarta y aparece en la consola (`console.warn`) con su posición, id y motivo. Un id ausente o repetido no rompe nada: usa la posición y también avisa |
| Lectura: opciones mezcladas | `shuffleQ()` en `Modules[3]`, mapa `shown[qi] = { o, a }` | Las opciones se muestran en orden aleatorio; la corrección y el puntaje usan ese mismo mapa, así que la letra correcta nunca se repite por costumbre y la corrección coincide con lo que se vio |
| Lectura: "Intentar de nuevo" | `Modules[3].retry()` | Pasa al siguiente texto del nivel ("Leer otro texto"). Si el nivel tiene un solo texto, lo repite con las opciones mezcladas y cada respuesta correcta en otra posición. En Lectura ya no se muestra el botón duplicado "Otro ejercicio" |

Banco de francés tras este paso: 12 textos de Sprint, 27 consignas de Improvisación (A1 ×5, A2 ×6, B1 ×5, B2 ×5, C1 ×6; A1 y A2 en palabras simples, sin "Rédigez l'introduction") y 11 lecturas (4 nuevas: `fr_rd_a2_01`, `fr_rd_b1_01`, `fr_rd_b2_01`, `fr_rd_c1_01`). Los pares de conectores siguen saliendo de `Levels.connectors(nivel, tipo)` del Punto 4.

Sin cambios: el Sprint (Punto 1), la devolución de Improvisación (Punto 2), el ranking por nivel con piso de 90 % y `SITE.prizesLive === false` (Punto 3), los conectores, ejemplos y la regla de ambiguos (Punto 4), el encabezado, la tarjeta del kit, `#adSlot`, `Timers.clearAll()`, `audio.js` y el mimo fijo del encabezado.

Archivos modificados: `index.html` (versiones), `exercises.js` (ids, consignas, lecturas), `app.js` (`Bank`, `PROBLEMS`, Sprint/Improv/Lectura por id, mezcla de opciones, textos `m3again` y `m3againSame` en EN y ES) y este archivo.

Qué probar en la tablet:
- Subir los 5 archivos juntos y abrir la página: en la consola de Chrome no debe aparecer ningún aviso `[P&C] exercises.js`.
- Sprint: tocar "Otro texto", recargar la página y comprobar que sigue el mismo texto.
- Nivel A1 y A2 en Improvisación: las consignas usan frases simples; "Otro ejercicio" no repite la misma consigna dos veces seguidas.
- Lectura: la respuesta correcta cambia de letra; "Leer otro texto" pasa a otro texto; en A1 (un solo texto) el botón dice "Intentar de nuevo (opciones mezcladas)" y las correctas cambian de lugar.
- Lo de siempre: teclado y franja del Sprint, devolución de Improvisación, ranking por nivel y cambio de pestaña con el reloj corriendo.

## Encabezado compacto, anuncios ocultos y Plume Writing Kit
**Archivos modificados:** `index.html`, `style.css`, `app.js` (más este archivo). No cambian `exercises.js` ni `audio.js`; se conservan los IDs estables y los `console.warn`.
**Versión:** `?v=20261119b` en las 4 líneas de `index.html`. En la próxima subida, cámbiala de nuevo (por ejemplo `20261120a`).
- **Encabezado (≤ 600 px):** a 360 px baja de unos 382 px a 192 px. Arriba van el mimo y la marca. Debajo, en una sola fila, EN|ES, "Audio: sí/no" y "Ranking" (`.lbl-short`). Los textos largos (`.lbl-long`) siguen en el DOM y son el nombre accesible (`aria-label`, traducido en `applyLang` y `paintAudio`). Las 3 pestañas usan una grilla de 3 columnas con etiquetas cortas (`tab1s`, `tab2s` y `tab3s`, cada una con su `data-i18n`), sin scroll. Los niveles van en una línea; la palabra "Nivel" se oculta a la vista, pero sigue nombrando el grupo para el lector de pantalla. El mimo del encabezado no cambia: solo se ve a 40 px.
- **Posiciones fijas:** el encabezado no es fijo. En Lectura (≥ 900 px), la columna del texto se pega debajo de la barra del reloj usando su altura real (`--m3-sticky`, que mide un ResizeObserver al arrancar), en lugar de 150 px fijos.
- **`#adSlot`:** mientras `SITE.ads` esté vacío, `#adWrap` lleva `hidden` y `.ads-off` y no ocupa altura. `#adSlot` sigue en el DOM y `Results.ads()` no cambia: al completar `client` y `slot`, el bloque vuelve a aparecer con el `<ins class="adsbygoogle">`.
- **Plume Writing Kit:** reemplaza al "French Exam Survival PDF Kit". Es un kit de escritura: ordenar ideas, conectar frases con sentido y desarrollar un tema, útil para el trabajo y para un examen, sin prometer calificaciones oficiales. Tras Improvisación aparece la tarjeta completa antes de los botones, con una línea que la conecta con lo que se acaba de escribir. Tras Sprint y Lectura aparece una versión compacta después de los botones. Sin enlace muestra "In preparation / En preparación", en lugar de un botón gris. Las claves EN y ES son las mismas (`kitPrep`, `kitPrepNote`, `kitShort` y `kitLead`; `kitSoon` se quitó).

## Identidad visual: isotipo de teclas y personajes por idioma de práctica
**Archivos modificados:** `index.html`, `style.css`, `app.js` y este archivo. No cambian `exercises.js` ni `audio.js`.
**Versión:** `?v=20261119c` en las 4 líneas de `index.html` (antes `20261119b`; ahora `20261119d`, ver abajo). En la próxima subida, cámbiala de nuevo (por ejemplo `20261120a`).

| Responsabilidad | Dueño en el código | Qué previene |
|---|---|---|
| Isotipo | `<symbol id="pcMark">` al inicio del `<body>` de `index.html` (grilla de 32 × 32, una sola tinta con `currentColor`) y la misma figura como favicon SVG en `<head>` | Una sola fuente del dibujo: tecla redondeada con la corona de un cronómetro arriba y una plumilla en el centro. Sin `keyframes` ni transiciones |
| Dónde se ve el isotipo | En ningún lado desde `?v=20261229f`: la ventana de bienvenida y el pie usan el logo de teclas (`.lk-row`), y el favicon es su tecla del reloj de arena | El encabezado no cambia de altura: a 360 px sigue en 192 px. |
| Personajes | Eliminados el 2026-12-17 (`js/characters.js` borrado). La fila del coach (`Coach()` en `js/practice.js` y el bloque de Sprint) solo tiene burbuja y reloj; el estado `calm / typing / critical / victory` sigue en la lógica de cada módulo, sin dibujo | Nadie debe volver a llamar a `mimeSVG()`, `charSVG()` ni `practiceChar()`. El aviso de tiempo crítico se ve por el color del reloj, de la barra y de la tarjeta |
| Contención | Sin cambios en `Timers.clearAll()`, en los IDs ni en `#adSlot` (oculto, sigue en el DOM) ni en el Plume Writing Kit | El personaje del encabezado no tiene transición de opacidad (`#mimeHeader .mime .st { transition: none }`). En crítico, el aro de los relojes solo cambia de color; nada tiembla. `prefers-reduced-motion` sigue anulando las transiciones |

**Nota histórica:** `?char=en` / `?char=es` ya no existen (se quitó el código de personajes).

Qué revisar en la tablet:
- **360 px (vertical):** el encabezado mide lo mismo que antes; el personaje del encabezado (40 px) está en calma y no cambia al escribir. El de junto al reloj sí cambia (escribiendo, últimos 20 s con aro ámbar sin temblor, victoria). Al pie, el isotipo de 32 px se lee como tecla con corona y plumilla.
- **800 px:** prueba `?char=en` y `?char=es`: el personaje cambia en el encabezado y junto a los tres relojes, y no cambia al tocar EN/ES.
- **1280 px:** Lectura en dos columnas sin cambios; la pestaña del navegador muestra el isotipo como favicon.
- Cambiar de pestaña con el reloj corriendo sigue reiniciando el módulo, sin relojes fantasma.

## Encabezado fijo al cambiar EN ↔ ES
**Archivos modificados:** `style.css`, `index.html` (versión) y este archivo. No cambian `app.js`, `exercises.js` ni `audio.js`.
**Versión:** `?v=20261119d` en las 4 líneas de `index.html`.
- **Problema:** en pantallas de más de 600 px, "Audio" y "Ranking" mostraban el texto largo ("Exam Audio: ON" / "Audio de examen: activado"). Al pasar a español, el botón de audio crecía unos 70 px, la fila se corría y en algunos anchos bajaba de línea. Las pestañas también cambiaban de ancho.
- **Arreglo:** "Audio" y "Ranking" muestran siempre la etiqueta corta ("Audio on / Audio: sí", "Ranking") y tienen un ancho fijo (112 y 104 px; 92 y 90 px a 600 px o menos). El texto largo sigue en el DOM como nombre accesible (`aria-label`). Las 3 pestañas usan 3 columnas iguales (hasta 200 px cada una) en todos los anchos.
- **Medido (Chromium):** a 360, 412, 601, 640, 700, 768, 800 y 1024 px, la posición y el ancho de Audio, Ranking y las pestañas son idénticos en EN y en ES. El encabezado sigue en 192 px a 360 px.

Qué revisar en la tablet: tocar EN y ES varias veces en vertical y en horizontal; nada de la fila superior ni de las pestañas debe moverse ni bajar de línea.

### Ajuste: audio solo con ícono (`?v=20261119e`)
**Archivos modificados:** `index.html` (botón y versión), `style.css`, `app.js` (`paintAudio()` también pone `title`).
- El botón de audio ahora es un círculo con un ícono de parlante (40 px; 36 px a 600 px o menos). Con el sonido activo se ven las ondas; desactivado, las ondas se cambian por una cruz y el ícono pasa a gris. Lo controla `aria-pressed`; no hay animación.
- El texto completo ("Audio de examen: activado/desactivado") queda como `aria-label` y `title`. `#audioLabel` y `#audioShort` siguen en el DOM, ocultos.
- "Ranking" vuelve a su ancho natural: la palabra es la misma en EN y ES.
- Medido: a 360, 412, 601, 800 y 1280 px, Audio, Ranking y las pestañas quedan en la misma posición en EN y ES. A 601 px la fila ya entra en una sola línea (encabezado de 169 px en lugar de 223 px).

### Ajuste: pestañas como antes (`?v=20261119f`)
**Archivos modificados:** `style.css` e `index.html` (versión).
- Las pestañas I, II y III vuelven al diseño anterior: juntas a la izquierda, con número romano y nombre largo en pantallas de más de 600 px, y en 3 columnas con nombre corto en el celular. Se quitaron las columnas iguales de 200 px, que las separaban demasiado.
- La regla que oculta las etiquetas largas ahora solo aplica a la fila de botones (`.mast-tools`), no a las pestañas.
- Audio (ícono) y Ranking no cambian y siguen sin moverse al pasar de EN a ES. Encabezado: 192 px a 360 px.

## Nombre del modo II: "Improvisación" / "Improvisation" (`?v=20261119g`)
**Archivos modificados:** `app.js` (textos EN y ES), `index.html` (textos por defecto y versión), `README.md` y este archivo. No cambian `style.css`, `exercises.js` ni `audio.js`.
- "60s Improv" pasa a **Improvisation** y "Improvisación 60s" pasa a **Improvisación** en la pestaña (larga y corta: `tab2`, `tab2s`), el título del módulo (`m2title`), el selector de comentarios (`fbCtxM2`) y el aviso de módulo próximo (`soonTitle2`).
- Se mantiene el dato de tiempo donde es información y no nombre: "Módulo II · 60 s + 4 min", "Planificación · 60 s" y la explicación del ejercicio.
- Paridad de claves: EN y ES tienen las mismas 221 claves, sin faltantes en ninguno de los dos.
- Las claves internas (`improv` en `exercises.js`, `CTX_BY_MOD`, `Levels.pool('improv')`) y los IDs de ejercicios no cambian.
- **Pestañas:** se respeta el diseño que Seba eligió. En el celular (≤ 600 px) son 3 columnas iguales; en pantallas más anchas van juntas a la izquierda con número romano, y su ancho depende del texto (cambian unos 9 px entre EN y ES).
- **Medido (Chromium):** a 360, 412, 601, 800 y 1280 px, en EN y ES, Audio y Ranking no se mueven, el encabezado mide 192 px a 360 px y 169 px desde 601 px, el personaje del encabezado sigue en calma y no hay errores de página.

## Sprint sin la fórmula del puntaje (`?v=20261119h`)
**Archivos modificados:** `index.html` (tarjeta del Módulo I y versión), `app.js` (se quitó la clave `m1formula` en EN y ES) y este archivo. No cambian `style.css`, `exercises.js` ni `audio.js`.
- La tarjeta del Sprint ya no muestra "Score = WPM × (accuracy ÷ 100)²" / "Puntaje = PPM × (precisión ÷ 100)²". Queda solo la nota "Accuracy weighs more than speed." / "La precisión pesa más que la velocidad." y la explicación del ejercicio sin cambios.
- El cálculo del puntaje no cambia. La pantalla de resultados sigue mostrando la cuenta con los números reales.
- Paridad de claves: EN y ES tienen 220 claves cada uno, sin faltantes. Medido a 360 y 800 px: encabezado sin cambios y sin errores de página.

## Ficha por idioma de práctica (`?v=20261119i`)
**Archivos modificados:** `app.js` e `index.html`. No cambian `style.css`, `exercises.js` ni `audio.js`.
**Subir juntos a `public_html`:** `index.html`, `style.css`, `exercises.js`, `audio.js` y `app.js`. Hay que subir los 5 aunque 3 no cambien, para que la tablet tome todo con `?v=20261119i`.
- `PRACTICE_SHEETS` (en `app.js`, antes de `Accents()`) junta todo lo que depende del idioma **que se practica** (`PC_BANK.active`, hoy `fr`). No depende del idioma de la interfaz (`pc_lang`). Por idioma guarda: `htmlLang` (atributo `lang` de textos, consignas, editores y opciones), `char` (personaje: `fr` mimo, `en` prócer, `es` cronista), `name`, `keys` y `upper` (barra de teclas y mayúsculas), `base` (qué cuenta como "falta la tilde" en el Sprint), `doublePunct` (aviso del espacio antes de ? ! : ;), `regionalTypo` (`'qc'` muestra el botón de Tipografía de Quebec), `ambiguous` (conectores que solo cuentan en posición de conector) y `accentWords` (la lista de palabras sin tilde de la devolución de Improvisación).
- **FR idéntico:** los valores de `fr` son exactamente los de antes. Una "huella" del comportamiento grabada antes del cambio (30 rondas de Sprint con y sin Quebec, 12 devoluciones de Improvisación y 9 lecturas, en EN y ES, con azar y reloj fijos) es igual byte por byte después del cambio. También coinciden la lista de 97 palabras con tilde y el mapa `base`.
- **Respaldo seguro:** `practiceCode()` acepta alias como `FR`, `fr-CA`, `fra`, `French` o `français` y, si no reconoce el código, usa `fr`. `practiceSheet()` revisa el tipo de cada campo y, si falta o está mal, pone un valor neutro (lista vacía, objeto vacío o el propio código), sin romper nada. La ficha queda congelada (`Object.freeze`). `RAW` también usa el alias (`fr-CA` encuentra el banco `fr`).
- **EN y ES preparados:** tienen `ready: false`, su personaje y sus teclas (ES: á é í ó ú ñ ü ¿ ¡). Solo se usan si `exercises.js` activa ese idioma con su propio banco. El botón de Quebec se oculta en cualquier ficha sin `regionalTypo: 'qc'`.
- En `index.html`, los textos en francés del Sprint (`#source`, `#lsText`, `#field`) llevan `data-plang`, y al arrancar toman el `lang` de la ficha. En FR no cambia nada.
- **Sin cambios:** fórmulas, Sprint, devolución de Improvisación, ranking por nivel con piso de 90 %, mezcla y rotación de Lectura, encabezado de 192 px a 360 px, personaje del encabezado en calma, cero `@keyframes`, `#adSlot` oculto con `Results.ads()`, kit "En preparación", IDs estables y claves EN/ES parejas (no se agregó ninguna).

## Isotipo como logo del encabezado (`?v=20261119j`)
**Archivos modificados:** `index.html` (encabezado y versión), `style.css`, `app.js` y este archivo. No cambian `exercises.js` ni `audio.js`.
- El mimo del encabezado se reemplaza por el isotipo (tecla con el pulsador del cronómetro y la plumilla), a pedido de Seba. Es un SVG fijo dentro de `#brandMark` que usa el mismo `<symbol id="pcMark">` del favicon y del pie: 44 px en pantallas anchas y 38 px a 600 px o menos, subido 2 px para que la tecla quede centrada ópticamente respecto de "Plume & Chrono" y "by Life and Gently". No tiene estados ni transiciones.
- `#mimeHeader` y la línea que lo dibujaba en `app.js` se quitaron. La regla anterior "personaje del encabezado fijo en calma" pasa a ser "isotipo fijo en el encabezado".
- Los personajes (mimo FR, prócer EN, cronista ES) siguen solo junto a los relojes de los 3 módulos, reaccionan como antes y siguen el idioma de práctica. `?char=en` / `?char=es` siguen funcionando.
- **Medido (Chromium, EN y ES, 360/412/601/800/1280 px):** encabezado de 192 px a 360 px y 165 px desde 601 px, Audio y Ranking sin moverse, 3 personajes (uno por reloj) y sin errores de página.

## Práctica en FR, EN y ES (`?v=20261120a`)
**Archivos modificados:** `app.js`, `index.html`, `style.css`, `exercises.js` y este archivo. No cambia `audio.js`.
**Subir juntos a `public_html`:** `index.html`, `style.css`, `exercises.js`, `audio.js` y `app.js`, los 5 a la vez, para que la tablet tome todo con `?v=20261120a`.
- **Selector de idioma de práctica `FR · EN · ES`:** una fila fina (`#plangBar`) justo **debajo** del encabezado, fuera de él, así que el encabezado no cambia de alto (192 px a 360 y 412 px, 165 px desde 601 px; Audio y Ranking en la misma posición en EN y en ES). Es independiente del idioma de la interfaz (`EN | ES`, arriba a la derecha): cambiar uno no toca al otro (`pc_lang` y `pc_plang` son claves distintas). Solo muestra los idiomas cuya ficha está lista (`ready`) y cuyo banco tiene Sprint.
- **Qué pasa al cambiar de idioma de práctica:** llama a `Timers.clearAll()`, guarda `pc_plang`, apunta `PC_BANK.active` al banco nuevo y **recarga la página**. Así la ficha, el personaje de los relojes, la barra de teclas, las reglas de acentos, los conectores y los 3 módulos arrancan limpios desde un solo punto. Queda bloqueado mientras hay una prueba en curso (mismo bloqueo que el selector de nivel).
- **`PRACTICE_SHEETS.fr`:** igual que antes. Se agregaron 4 campos con exactamente los valores que antes estaban escritos en el código (`apos: false`, `andWords: ['et']`, `noQue: ['alors', 'ainsi']`, `srcAria`). La huella determinista (30 rondas de Sprint con y sin Quebec, 12 devoluciones de Improvisación y 9 lecturas, en EN y ES) es igual byte por byte a la del `main` anterior (8e43f85).
- **`PRACTICE_SHEETS.en` (inglés de Canadá):** personaje prócer, `lang="en-CA"`, sin barra de teclas ni fila de teclas, sin espacio francés antes de `? ! : ;`, sin botón de Quebec, sin fichas de "tildes" ni "espacio" en el Sprint, apóstrofo recto `'` y curvo `’` equivalentes (campo `apos`), conectores ambiguos propios (`also`, `then`, `so`, `still`, `yet`, `thus`) y `and` como palabra que habilita la posición de conector.
- **`PRACTICE_SHEETS.es` (español neutro):** personaje cronista, `lang="es"`, teclas `á é í ó ú ü ñ ¿ ¡` con sus mayúsculas, "tilde omitida" cuenta como error de tilde, sin espacio francés, sin Quebec, conectores ambiguos (`así`, `entonces`, `luego`, `pues`, `también`) y 49 palabras frecuentes sin tilde para la devolución (solo palabras cuya forma sin tilde no es otra palabra válida).
- **Textos de la interfaz que nombran el idioma** (`m1intro`, `m3intro`, `keysLabel`, el aviso de tilde, `soonText2/3`) se sobrescriben desde la ficha, en EN y en ES, **solo sobre claves que ya existen**: la paridad EN/ES queda intacta. Claves nuevas (en ambos idiomas): `plangLabel`, `plangAria`, `plangBusy`. Español neutro, sin voseo.
- **Banco inicial de prueba en `exercises.js`** (`langs.fr` sin tocar, byte por byte): `en` y `es` con 5 de Sprint, 5 de Improvisación (A1 a C1), 5 de Lectura exprés (3 preguntas cada una, respuestas correctas repartidas) y 19 / 18 conectores con pares "desarrollar + girar" para cada nivel y tipo de consigna. IDs estables con prefijo `en_` / `es_` (`en_sp_a1_01`, `es_rd_c1_01`…). En los bancos `en` / `es` la palabra del conector puede llamarse `word` (internamente se lee como `fr`, que es el nombre antiguo); el banco FR sigue con `fr`.
- **Límite conocido:** los puntajes y el ranking semanal aún no separan el idioma de práctica: una ronda de inglés y una de francés compiten en la misma lista por nivel. Pendiente de decidir antes de abrir el ranking en vivo.
- **Sin cambios:** fórmulas, Sprint, devolución de Improvisación, ranking por nivel con piso de 90 %, mezcla y rotación de Lectura, cero `@keyframes`, `prefers-reduced-motion`, `#adSlot` oculto sin borrar su nodo ni `Results.ads()`, Plume Training Kit en "En preparación", IDs de `fr` y `Timers.clearAll()`.

## Idioma de práctica como botones redondos junto a "Nivel" (`?v=20261120b`)
**Archivos modificados:** `index.html` (selector dentro de `#levelBar` y versión), `style.css` y este archivo. No cambian `app.js`, `exercises.js` ni `audio.js`.
- El selector FR · EN · ES deja de ser una fila aparte debajo del encabezado. Son 3 botones redondos con las siglas (36 px; 32 px en celular), al inicio de la barra de niveles y separados de la palabra "Nivel" por una rayita. Siguen siendo el idioma que se **practica**; el EN | ES de arriba a la derecha sigue siendo el de la **interfaz**.
- Se conservan los ids y atributos que usa `app.js` (`#plangBar`, `#plangGroup`, `data-pcode`, `aria-pressed`, `aria-label` por idioma), así que `PLANG.set()`, `PLANG.paint()` y el bloqueo durante una prueba (`setBusy`) funcionan sin tocar el código. La etiqueta "Practicar / Practice" queda como nombre accesible del grupo (`sr-only`).
- **Pantallas de 601 px o más:** una sola línea: `FR EN ES | NIVEL Todos A1 A2 B1 B2 Avanzado`.
- **Celular (600 px o menos):** los 3 botones no entran junto a los 6 niveles (suman unos 456 px y hay 312 px), así que ocupan su propia línea justo arriba de los niveles. Efecto sobre la regla de altura: a 360 px el encabezado pasa de 192 px a unos 230 px (se suma una línea de 38 px).
- Medido (Chromium, EN y ES, 360/412/601/800/1280 px): botones FR/EN/ES visibles, Audio y Ranking sin moverse, sin errores de página. Al tocar ES se guarda `pc_plang`, la página recarga y el personaje del reloj pasa al cronista; durante una prueba los 3 botones quedan deshabilitados.
- Qué revisar en la tablet: la línea única a 800 y 1280 px, el cambio de idioma de práctica y que el personaje cambie solo junto a los relojes.

## Texto al compartir el enlace (`?v=20261120d`)
**Archivos modificados:** `index.html` (metas y versión) y este archivo. No cambian `style.css`, `exercises.js`, `audio.js` ni `app.js`; aun así hay que subir los 5 juntos para que los 4 `?v=` coincidan.
- La descripción de la página y de la vista previa del enlace (WhatsApp, Telegram, redes) pasa de "daily typing and accent practice for computer-based French exams" a **"Daily typing and accent practice for computer-based French, English and Spanish exams."**
- Se agregaron las metas `og:type`, `og:site_name`, `og:title`, `og:description` y `twitter:card`, con el mismo texto, para que la vista previa use título y descripción propios.
- WhatsApp guarda en caché la vista previa de cada enlace: puede seguir mostrando el texto viejo un tiempo. Para forzarlo, se comparte el enlace con un parámetro nuevo (por ejemplo `?v=2`) o se pide a Facebook que lo vuelva a leer (Sharing Debugger).
- Sin cambios en la app: fórmulas, Sprint, encabezado, selectores, bancos y reglas de contención quedan igual.
## Sin traducción automática del navegador (`?v=20261120e`)
**Archivos modificados:** `index.html` (la etiqueta `<html>`, una meta y el `?v=`) y este archivo. No cambian `style.css`, `exercises.js`, `audio.js` ni `app.js`; se suben los 5 juntos para que los 4 `?v=` coincidan.
- **Problema visto en un celular en Argentina:** Chrome tradujo la página al español por su cuenta: el nombre salió como "Pluma y cronógrafo", los botones `EN ES` quedaron como `ES ES` y los de práctica `FR EN ES` como `FR ES ES`. Lo peor es que el traductor también puede traducir los textos en francés que se copian, y la práctica queda inservible.
- **Arreglo:** `<html translate="no" class="notranslate">` y `<meta name="google" content="notranslate">`. La app ya tiene su propio selector `EN | ES`, así que no se pierde nada. `app.js` solo cambia el atributo `lang` del documento, no toca estos dos atributos.
- **Para quien ya tenía la página abierta traducida:** menú de Chrome, "Mostrar original", y recargar. Con la versión nueva, Chrome ya no ofrece traducir.
- **Sin cambios:** todo el comportamiento de la app, el encabezado, los selectores, los bancos y las reglas de contención.

## Entrega conjunta: texto al compartir + sin traducción (`?v=20261120f`)
**Archivos modificados:** `index.html` y este archivo. Une las dos secciones anteriores (`?v=20261120d` y `?v=20261120e`) en una sola entrega con un único `?v=20261120f` en las 4 líneas. No cambian `style.css`, `exercises.js`, `audio.js` ni `app.js`; se suben (o se sirven desde GitHub Pages) los 5 juntos.
- Quedan activos a la vez: `<html translate="no" class="notranslate">`, `<meta name="google" content="notranslate">`, la descripción nueva ("…computer-based French, English and Spanish exams.") y las metas `og:` / `twitter:card`.
- El PR de ampliación EN/ES del otro hilo (`?v=20261120c`) deberá pasar a una versión mayor que `f` (por ejemplo `20261120g`) cuando se fusione.

## Ampliación del banco EN y ES (`?v=20261120c`)
**Archivos modificados:** `exercises.js`, `index.html` (solo la versión, en las 4 líneas de `style.css`, `exercises.js`, `audio.js` y `app.js`) y este archivo. No cambian `app.js`, `style.css` ni `audio.js`.
**Subir juntos:** `index.html` y `exercises.js` (los otros tres no cambian, pero se publican los 5 con la misma versión).
- **Bloque FR intacto, byte por byte.** En EN y ES se conservan todos los ids existentes (`en_sp_a1_01`… `en_rd_c1_01`, `es_…` igual); solo se agregaron elementos al final de cada lista y la última línea de cada lista ganó una coma.
- **Inglés (Canadá) y español neutro, mismas cantidades en cada uno:** Sprint 5 → 15 (+10: A1×2, A2×2, B1×3, B2×2, C1×1), Improvisación 5 → 13 (+8: A1×1, A2×2, B1×2, B2×2, C1×1; mezcla de carta y opinión), Lectura 5 → 13 (+8, con 3 preguntas de 4 opciones cada una), conectores +15 en EN y +16 en ES con su ejemplo, tipo y niveles. Ids nuevos con el mismo patrón (`en_sp_a1_02`, `en_a2_03`, `es_rd_b2_02`…).
- Los conectores ambiguos (por ejemplo `Next`, `Besides`, `Since`, `Instead`, `Después`, `En vez de`, `Así que`) llevan `amb: true`, así que solo cuentan al inicio de oración o tras coma/«and».
- **Validado:** ids únicos por idioma, cada Lectura con 3 preguntas × 4 opciones y respuesta 0–3, tipos de Improvisación válidos, sin conectores repetidos, `exercises.js` carga sin errores.
- **Sin cambios de reglas:** encabezado, `@keyframes` (cero), `prefers-reduced-motion`, `Timers.clearAll()`, `#adSlot` oculto con `Results.ads()`, kit en «En preparación».
- Qué revisar en la tablet: en EN y ES, que cada nivel (A1 a C1) ofrezca textos distintos en Sprint, Improvisación y Lectura, que las preguntas de Lectura tengan sentido y una sola respuesta correcta, y que los conectores se reconozcan al escribir.

## Ampliación EN/ES sobre main 62084d4 (`?v=20261120g`)
**Archivos modificados respecto de `main` 62084d4:** `exercises.js` (la ampliación EN/ES de la sección anterior), `index.html` (solo el `?v=` de las 4 líneas) y este archivo. No cambian `style.css`, `audio.js` ni `app.js`; se sirven los 5 juntos desde GitHub Pages.
- **Cruce resuelto:** la rama del PR #5 (`?v=20261120c`) salió de `main` antes de la entrega `f`. Al traer `main` 62084d4 hubo cruce solo en `index.html` (las 4 líneas de versión) y en este archivo (secciones nuevas en ambos lados). Se tomó la cabecera de `main` completa (`translate="no"`, `class="notranslate"`, `<meta name="google" content="notranslate">`, descripción y metas `og:` / `twitter:card`) y se conservaron todas las secciones de ambos lados.
- **Versión unificada:** `?v=20261120g` en `style.css`, `exercises.js`, `audio.js` y `app.js`, mayor que `c` y que `f`, para que ninguna tablet mezcle archivos.
- **Bancos:** FR igual a `main` byte por byte (50 ids históricos: Sprint 12, Improvisación 27, Lectura 11). EN y ES conservan todos sus ids `en_…` / `es_…` y quedan con Sprint 15, Improvisación 13, Lectura 13 (3 preguntas cada una) y 34 conectores.
- **Reglas de contención sin cambios:** cero `@keyframes`, `prefers-reduced-motion`, encabezado (hoy 135 px a 360/412 px y 163–165 px desde 601 px, ver «Regla vigente del encabezado» al final; en esta versión medía 230 px a 360/412 por la fila propia del selector FR · EN · ES), isotipo sin personaje animado, `Timers.clearAll()`, `#adSlot` oculto con `Results.ads()`, kit en «En preparación» y paridad de claves `I18N` EN/ES.

## Ranking semanal por idioma de práctica (`?v=20261120h`)
**Archivos modificados:** `app.js`, `index.html` (solo el `?v=` en las 4 líneas), este archivo y la prueba nueva `tests/ranking_test.js`. No cambian `style.css`, `exercises.js` ni `audio.js`; se suben (o se sirven desde GitHub Pages) los 5 juntos.
- **Cada puntaje lleva su idioma:** los registros nuevos guardan `plang` (`fr`, `en` o `es`), tomado del idioma de práctica activo (`PC_BANK.active` / `PRACTICE.code`). Vale para el ranking semanal (`pc_week`) y para los mejores puntajes personales (`pc_runs`).
- **Históricos sin idioma = `fr`:** todo registro anterior sin `plang` cuenta como francés, así que no se pierde ningún puntaje. `pc_week` pasa de `v: 2` a `v: 3`: los ejemplos se regeneran (4 por nivel, para cada idioma) y los registros reales se conservan con `plang: 'fr'` si no tenían. Los ejemplos de FR son idénticos a los de antes (misma semilla).
- **Qué se ve:** la hoja del ranking y el ranking de la pantalla de resultados muestran solo el idioma de práctica activo. En la hoja, «Top 20 semanal» queda arriba y el título pasa a decir el idioma: «Ranking de inglés» / «Ranking de francés» / «Ranking de español» (en inglés: «English ranking», «French ranking», «Spanish ranking»). Es la clave nueva `boardTitleLang` (EN y ES en paridad) y vale para el ranking semanal y para la lista personal; la pantalla de resultados suma una etiqueta con el nombre del idioma junto a la del nivel. Los mejores puntajes personales son un top 10 **por idioma**. Un puntaje de EN no compite con uno de FR, porque las velocidades no son comparables.
- **Sin controles nuevos:** no se tocó el encabezado ni la distribución de filas. El selector `FR · EN · ES` sigue siendo el único que cambia el idioma. Al cambiarlo, `PLANG.set()` ejecuta `Timers.clearAll()` y recarga, y el ranking se dibuja ya filtrado.
- **Textos:** cambió `lbRulesMin` en EN y ES («Cada idioma de práctica y cada nivel tiene su propio ranking.») y se agregó `boardTitleLang` en EN y ES, el título de la hoja con el idioma. Mismas claves `I18N` en ambos. El nombre del idioma sale de `PRACTICE_SHEETS`.
- **Supabase (cuando se conecte):** la tabla `scores` necesita la columna `plang text not null default 'fr'` (el SQL está en `app.js`; si la tabla ya existe, `alter table`). Las lecturas filtran por `plang` y las escrituras lo envían. Hoy el ranking es local y no cambia nada.
- **Sin cambios de reglas:** cero `@keyframes`, `prefers-reduced-motion`, encabezado (hoy 135 px a 360/412 px y 163–165 px desde 601 px, ver «Regla vigente del encabezado» al final; en esta versión medía 230 px en celular), isotipo sin personaje animado, `Timers.clearAll()`, `#adSlot` oculto con `Results.ads()`, kit en «En preparación» e IDs de `exercises.js` (50 de FR, 41 de EN y 41 de ES).
- **Qué revisar en la tablet:** en FR, EN y ES (vertical y horizontal), juega un sprint de 30 s con más de 90 % de precisión y publica el puntaje; abre Ranking y comprueba que solo aparece en ese idioma; cambia de idioma y comprueba que la tabla, la lista personal y los ejemplos cambian con él; tus puntajes viejos deben aparecer solo en FR.

## Nombre con más jerarquía y eslogan en el encabezado (`?v=20261120i`)
**Archivos modificados:** `index.html` (el bloque del nombre y el `?v=`), `style.css` y `app.js` (dos textos nuevos) y este archivo. No cambian `exercises.js` ni `audio.js`; se suben (o se sirven desde GitHub Pages) los 5 juntos.
- **Nombre:** «Plume & Chrono» pasa de 1,35 rem a 1,75 rem (1,6 rem en celular), con interlineado 1 y el «&» en el azul de siempre. Sigue en la fuente Lora de la marca.
- **Eslogan:** una sola línea debajo del nombre, más pequeña (0,74 rem) y en gris suave, para que el nombre mande. Clave nueva `tagline` en EN y ES (paridad exacta): «Write with rhythm. Improvise with ease.» / «Escribe con ritmo. Improvisa con soltura.» No se corta, no tiene saltos de línea y no genera desborde horizontal.
- **«by Life and Gently» sale del encabezado.** Con la tercera línea el encabezado crecía unos 13 px (celular) y 10 px (pantalla grande), y la regla de altura no lo permite. Esa línea sigue en el pie de la página (`.colo-brand`) y la regla `.brand-by` de `style.css` se retiró porque ya no se usa. Si se prefiere mantenerla en el encabezado, hay que aceptar la altura mayor o decidir otra composición.
- **Alturas medidas (Chromium, EN y ES, de 320 a 1280 px):** 230 px de 320 a 599 px, 165 px desde 601 px, idénticas a `main`. A 600 px exactos mide 180 px, igual que en `main`.
- **Espaciado:** en celular el eslogan lleva 2 px de separación arriba para llegar exacto a 230 px. A 601 px, con el eslogan en español, la caja de texto mide 313 px de ancho y los botones de la derecha caben sin saltar de línea (con un eslogan de 0,78 rem saltaban y el encabezado llegaba a 219 px, por eso es 0,74 rem).
- **Sin cambios de reglas:** cero `@keyframes`, `prefers-reduced-motion`, isotipo fijo sin personaje animado, `Timers.clearAll()`, `#adSlot` oculto con `Results.ads()`, kit en «En preparación», IDs de `exercises.js`, `translate="no"` y la meta `notranslate`, y el selector `FR · EN · ES` separado del `EN | ES`.
- **Qué revisar en la tablet:** vertical y horizontal, en EN y ES y con los 3 idiomas de práctica: que el nombre se vea más grande que el eslogan, que el eslogan no se corte ni se salga de la pantalla, que Audio y Ranking no cambien de sitio y que el encabezado no se vea más alto que antes.

## Estabilidad y uso táctil, Cambio A de la Etapa 1 (`?v=20261120j`)
**Archivos modificados:** `index.html` (botón «Terminar» del Sprint y el `?v=`), `app.js`, `style.css` y este archivo. No cambian `exercises.js` ni `audio.js`; se suben (o se sirven desde GitHub Pages) los 5 juntos.
- **Sprint, fin automático:** termina solo únicamente cuando el texto es exacto. Si se llega al último carácter con errores antes, el personaje avisa («Llegaste al final. Corrige lo que está en rojo o toca Terminar.») y aparece el botón `#finishBtn` («Terminar» / «Finish»), que llama a `finish('complete')`. Antes, llegar al final con un acierto en la última letra cortaba el ejercicio aunque hubiera errores atrás. El reloj sigue y en 0:00 termina como siempre.
- **Sprint, tope de caracteres:** `maxLength` pasa de largo + 15 a largo + 60. A 5 caracteres del tope el personaje avisa «Sobran letras: borra algunas antes de seguir.», y la barra de acentos muestra el mismo aviso en vez de no hacer nada (`Accents` recibe un cuarto parámetro opcional, `onFull`).
- **Improvisación con teclado táctil:** dentro de la barra fija hay una línea `#m2sbPrompt` con la situación en una línea y los 2 conectores (○ / ✓). Solo se ve con la clase `kb` en `#mod2`, que se pone al enfocar las notas o la redacción con `pointer: coarse` o hasta 820 px (misma regla que el Sprint), y se quita al reiniciar o terminar. Tocarla despliega el texto entero sin cerrar el teclado. Sin animación.
- **Accesibilidad:** `aria-label` de `#fbBox`, `#fbManual` y la tecla de mayúsculas se traducen (claves nuevas `fbAria`, `fbReportAria`, `shiftAria`). Al cerrar la hoja de ranking (botón, fondo o Escape) el foco vuelve al botón que la abrió (`Board.close()`).
- **Textos nuevos (EN y ES, paridad exacta):** `finishRun`, `say.atEnd`, `say.nearMax`, `fbAria`, `fbReportAria`, `shiftAria`, `m2sbHint`.
- **Sin cambios de reglas:** cero `@keyframes`, `prefers-reduced-motion`, encabezado (hoy 135 px a 360/412 px y 163–165 px desde 601 px, ver «Regla vigente del encabezado» al final; en esta versión medía 230 px en celular), puntaje, `LB.check` y anti-trampas, IDs de `exercises.js`.
- **Qué revisar en la tablet:** en un Sprint avanzado en español, equivoca una letra al principio, sigue hasta el final y comprueba que no se corta: aparece «Terminar» y puedes volver a corregir. En Improvisación, con el teclado abierto, la situación debe seguir visible arriba, junto al reloj; tócala para verla completa.
- **Textos más cortos (pedido de Seba):** se acortaron en EN y ES las introducciones de los tres modos, los globos del personaje en reposo, las notas de resultados (precisión, puntaje, nota de práctica), los textos del ranking, la tarjeta del kit, el formulario de opinión y los avisos de nivel. El significado se mantiene: la intro del Sprint sigue nombrando el idioma de práctica y las reglas del ranking siguen diciendo «idioma de práctica» (lo comprueban las pruebas). El aviso legal del pie no se tocó.
- **Intros de cada modo:** dicen en dos líneas qué entrena el modo y cómo funciona (EN y ES; el Sprint nombra el idioma de práctica).
- **Conectores en Improvisación, «Sorpresa» o «Elegir»:** antes de empezar, un selector `#m2modeGroup` (clave `pc_conn_mode`, por defecto `random`). «Sorpresa» sortea como siempre (`Levels.connectors`). «Elegir» muestra dos listas nativas, «Para desarrollar» y «Para contrastar o cerrar», con los conectores que corresponden al tipo de consigna y al nivel (`Levels.pools(level, kind)`, mismos niveles escalonados que el sorteo). La elección se guarda por idioma de práctica en `pc_conn_pick` ({ fr: { dev, turn } }) y se reutiliza si el conector está en la lista nueva. Debajo de los conectores obligatorios, una línea explica para qué sirve cada uno (`m2connWhy`). Sin cambios en `exercises.js`.

## Opiniones, kit y privacidad, Cambio C de la Etapa 1 (`?v=20261120k`)
**Archivos modificados:** `index.html` (pie y `?v=`), `app.js`, `style.css`, este archivo y `DEPLOY.md`. Nuevos: `privacy.html` y `terms.html` (estáticos, EN y ES en la misma página). No cambian `exercises.js` ni `audio.js`.
- **Opiniones con Tally:** el formulario del pie (tipo, dónde, mensaje, email, señuelo, Copiar reporte) se reemplazó por el botón «Dar mi opinión» que abre https://tally.so/r/jePzJa en otra pestaña. Se quitaron las claves `fb*` que ya no se usan y `fbReportAria`; quedan `fbOpen`, `fbIntro`, `fbNote` y `fbAria`.
- **Seguir o cerrar (resultados):** primero aparece «¿Seguimos practicando?» con el modo que sigue en la rotación (Sprint → Improvisación → Lectura → Sprint, mismo filtro de nivel). «Sí, vamos» abre un ejercicio nuevo de ese modo y lo arranca: en Improvisación y Lectura toca su botón de empezar; en el Sprint enfoca el cuadro y el reloj arranca con la primera letra. «No, por hoy está bien» cierra la pregunta y recién ahí muestra la línea «¿Cómo te fue? Cuéntanos en 1 minuto.» con Tally y «Avisarme cuando salga · Plume Training Kit», si se cumple la condición (desde el 2.º resultado y más de 5 días desde `pc_fb_last`). Si no se cumple, muestra «Buen trabajo. Hasta la próxima.». Código: `Results.goBox()` y `Results.bindGo()`; el estado vive en `Results.cur.stage` (`ask` → `closed`), así un cambio de idioma no lo reinicia. Claves `goQ`, `goYes`, `goNo`, `goNext`, `goBye`, `nudgeQ`, `nudgeYes`, `nudgeNo`.
- **Operador:** Privacidad y Términos dicen que el servicio lo opera Life and Gently desde Winnipeg, Manitoba, Canadá (support@lifeandgently.com).
- **Email en un solo lugar:** se quitó el campo `lbEmail` del ranking (claves `lbEmailLabel` y `lbEmailHint`). `LB.submit` ya no recibe email desde la app. El único email opcional está en el formulario de Tally, con dos casillas separadas y desmarcadas; Tally guarda la fecha y el texto aceptado.
- **Plume Training Kit:** nuevo nombre del kit (antes Plume Writing Kit) en la tarjeta, el botón y el premio del ranking. La etiqueta pasa a «Kit de entrenamiento · Life and Gently». Mientras está en preparación, la tarjeta muestra «Avisarme cuando salga» (clave `kitNotify`), que abre el mismo formulario con `where=kit`.
- **Privacidad y Términos:** enlaces «Privacidad · Términos» en el pie (`privacyLink`, `termsLink`). La política explica qué queda en el dispositivo, el formulario de Tally, las dos casillas, la baja (enlace en cada email o escribiendo a support@lifeandgently.com, en 10 días hábiles, CASL) y los servicios que cargan la página. Conviene una revisión legal antes de activar plume.lifeandgently.com.
- **Sin cambios de reglas:** cero `@keyframes`, `prefers-reduced-motion`, encabezado, puntaje, `LB.check`, `Timers.clearAll()` e IDs de `exercises.js`.
- **Qué revisar en la tablet:** el botón del pie abre Tally en otra pestaña; en el 2.º resultado aparece el aviso y «Ahora no» lo oculta; los enlaces de Privacidad y Términos abren y vuelven a la app.

## Encabezado compacto, Cambio B de la Etapa 1 (`?v=20261120l`)
**Archivos modificados:** `index.html` (lista `#lvlSelect`, etiqueta «Practicar» visible y `?v=`), `app.js`, `style.css`, `tests/ml_test.js` y este archivo. No cambian `exercises.js` ni `audio.js`.
- **Celular (hasta 600 px): 135 px** (antes 230). Fila 1: isotipo de 30 px, nombre sin eslogan, EN | ES más chico y discreto (el idioma activo con fondo azul claro), audio y Ranking como botones redondos de 36 px (Ranking solo con el ícono; su `aria-label` dice «Ranking semanal»). Fila 2: las tres pestañas. Fila 3: «Practicar» FR · EN · ES y el nivel como lista nativa `#lvlSelect` («Nivel: Todos», «Nivel: B1»…).
- **Desde 601 px:** eslogan y chips de nivel como antes. «Practicar» ahora se ve también aquí; para que todo entre en una línea, entre 601 y 820 px los chips y los botones FR · EN · ES son un poco más chicos. Alturas: 163 px a 601 y 800 px, 165 px a 1280 px.
- **Hasta 340 px:** se ocultan el isotipo y la palabra «Practicar» (sigue para lectores de pantalla), para que no haya scroll lateral.
- **Lógica:** `pickLevel(level)` es el único camino para cambiar de nivel, desde los chips o desde la lista. `Levels.paint()` sincroniza los dos y traduce las opciones de la lista; `applyLang()` lo llama. `setBusy()` bloquea también la lista durante una prueba.
- **Modo II renombrado:** «Improvisación» pasa a **«Expresión escrita»** (EN «Written Expression») en la pestaña larga, el título del módulo, el aviso de módulo próximo y la sugerencia de «¿Seguimos practicando?». En celular la pestaña corta dice «Expresión» (EN «Writing»), para que las tres entren en una línea a 320–412 px. La clave interna sigue siendo `improv` (código, `pc_*`, parámetros de Tally como `mode=improv`). El eslogan «Improvisa con soltura» no cambia.
- **Pruebas:** `tests/ml_test.js` comprueba las alturas nuevas, que en celular se vea la lista y no los chips ni el eslogan (y al revés desde 601), que no haya scroll lateral, que las tres pestañas tengan la misma altura en una línea y que la lista cambie el nivel, lo guarde y se bloquee durante una prueba.
- **Sin cambios de reglas:** cero `@keyframes`, `prefers-reduced-motion`, `Timers.clearAll()`, puntaje e IDs de `exercises.js`.
- **Qué revisar en la tablet y el celular:** vertical y horizontal, EN y ES, los tres idiomas de práctica: que el nombre no choque con EN | ES, que la lista de nivel cambie el ejercicio y que no haya scroll lateral.
- **Corrección (auditoría de lanzamiento):** el Sprint en inglés no terminaba solo aunque el texto estuviera perfecto. Dos textos EN (A1) usan el apóstrofo curvo ’, y lo que se escribe pasa por `norm()`, que lo convierte en '. Por eso `v === target` nunca se cumplía y aparecía «Corrige lo que está en rojo» sin nada en rojo. Ahora también termina cuando la alineación llega al final sin marcas (`al.edits` vacío), con las mismas reglas que los colores: apóstrofos equivalentes en inglés y espacio opcional antes de ? ! : ; en modo Quebec. Prueba nueva en `tests/ml_test.js`.

## Banco: tanda 1 en francés, inglés y español (`?v=20261120m`)
**Archivos modificados:** `exercises.js` (solo datos), `index.html` (`?v=`) y este archivo. El motor (`app.js`) no cambia.
- **A1 y A2 llegan a 20 ejercicios por modo en los tres idiomas de práctica** (Sprint, Expresión escrita y Lectura). Son 310 ítems nuevos: FR 102, EN 104 y ES 104. Los IDs siguen la numeración existente (`fr_sp_a1_03…`, `en_rd_a2_04…`, `es_a1_03…`) y no se renombró ninguno.
- **Reglas de escritura de los Sprints:** en inglés, solo ASCII más el apóstrofo curvo ’ (no hay barra de acentos, por eso «cafe» y «resume»); en ningún idioma se usan comillas curvas “ ”, que `norm()` no convierte. El español usa las teclas de su barra (á é í ó ú ü ñ ¿ ¡).
- **Lecturas:** 3 preguntas, 4 opciones distintas, respuestas repartidas entre las 4 posiciones (la app además las mezcla) y un `why` citado del texto.
- **Comprobado:** `tests/ml_test.js` (169) y `tests/ranking_test.js` (21) en verde, ningún aviso del banco en la consola, y los 120 Sprints A1/A2 de los tres idiomas cargan por ID y terminan solos al escribirlos exactos.
- **Revisión:** los textos para revisar están en la carpeta del proyecto `banco-tanda1/` (`tanda1_fr.md`, `tanda1_en.md`, `tanda1_es.md`), con `PROMPT_AUDITORIA.md` para auditarlos con otras IA.

## Banco: correcciones finales de la tanda 1 en francés (`?v=20261120n`)
**Archivos modificados:** `exercises.js` (13 lecturas FR, por ID), `app.js` (solo el texto `m2intro` en EN y ES), `index.html` (`?v=`) y este archivo. Ningún ID cambia y no se elimina ningún ejercicio; inglés y español no cambian.
- **Expresión escrita:** la explicación aclara que los 4 minutos son la primera etapa de un texto más largo y que no hace falta completar toda la consigna. Tiempos, objetivos de palabras y consignas individuales sin cambios.
- **Sprint:** sin cambios de motor. Comprobado que el reloj arranca con la primera letra, que ’ y ' valen lo mismo (la entrada pasa por `norm()` y los textos FR usan solo '), que una tilde faltante se marca y que no hay caracteres invisibles ni errores de codificación.

## Interfaz en francés: tercer idioma de interfaz (`?v=20261120n`)
**Archivos modificados:** `app.js`, `index.html` (botón FR), `style.css` (solo el encabezado de 601 a 820 px), `tests/i18n_test.js` (nuevo) y este archivo. Ningún ejercicio, ID, algoritmo, temporizador ni objetivo cambia.
- **Idioma de interfaz (`pc_lang` = `en` | `es` | `fr`)**, independiente del idioma de práctica (`pc_plang`). `I18N.fr` tiene las 263 claves de `en`/`es`, incluidas las funciones, las listas y los grupos `say`, `say2`, `say3`, `rvReason` y `lbErr`. Cualquier otro valor guardado sigue cayendo en inglés.
- **Textos que nombran el idioma de práctica:** cada hoja de `PRACTICE_SHEETS` tiene `name.fr`, y las hojas `en` y `es` tienen `ui.fr` (intro del Sprint, intro de Lectura, etiqueta de teclas, aviso de tilde).
- **Detalles por idioma:** fechas en `fr-CA`, coma decimal en `es` y `fr`, «et» para unir conectores. El papel de cada conector se muestra con `connGloss()`: el banco solo trae `en` y `es`, así que la interfaz francesa traduce la glosa inglesa con `CONN_GLOSS_FR`, sin tocar el banco.
- **Encabezado:** los tres botones EN | ES | FR caben sin cambiar las alturas (135 px a 360 y 412, 163 px a 601 y 800, 165 px a 1280). De 601 a 820 px los botones de idioma y el botón del ranking son un poco más compactos.
- **Prueba:** `node tests/i18n_test.js` cubre los diccionarios, las cinco combinaciones de interfaz y práctica, todas las pantallas (sin claves crudas ni textos de otro idioma de interfaz), la persistencia, la independencia del idioma de práctica, los papeles de los conectores y la altura del encabezado.

## Ranking en modo demo: sin filas de ejemplo (`?v=20261120n`)
**Archivos modificados:** `app.js` (solo la vista del ranking), `tests/ranking_test.js` y este archivo. `LB`, `LocalStore`, `SupabaseStore`, `Board` y las reglas de `LB.check` no cambian.
- **Mientras `LB.live` es falso** (sin Supabase): la hoja del ranking ya no muestra el Top 20, las pastillas de nivel ni las filas de ejemplo; muestra «Ranking público: próximamente.» y debajo la lista existente de los 10 mejores puntajes propios (`pc_runs`). El rótulo «Top 20 semanal» y las «Reglas del ranking» de la hoja (que hablan del Top 20 y de las filas «ejemplo») se ocultan.
- **Resultados del Sprint en modo demo:** sin formulario de seudónimo ni tabla; solo el aviso y el botón «Ver mis mejores puntajes», que abre la hoja. Como no se llama a `LB.rows()`, ya no se crea `pc_week` con filas de muestra.
- **Con `LB.live`** todo sigue igual que antes (Top 20 por nivel, seudónimo, reglas). Los datos guardados (`pc_week`, `pc_mine`, `pc_nick`) no se borran; solo dejan de mostrarse en modo demo.
- **Textos nuevos en EN, ES y FR:** `lbSoon`, `lbSeeMine`, `lbMineLocal`.

## Banco: tanda 2, nivel B1 en FR, EN y ES (`?v=20261120o`)
**Archivos modificados:** `exercises.js` (148 ejercicios nuevos), `index.html` (`?v=`) y este archivo. Ningún ID existente cambia y no se elimina ni se corrige ningún ejercicio; `app.js` no cambia.
- **Cantidades:** cada idioma queda con 20 ejercicios B1 por modo. FR suma 16 Sprint (`fr_sp_b1_05`–`_20`), 15 Expresión escrita (`fr_b1_06`–`_20`) y 17 Lectura (`fr_rd_b1_04`–`_20`). EN y ES suman 16 Sprint (`_sp_b1_05`–`_20`), 17 Expresión escrita (`_b1_04`–`_20`) y 17 Lectura (`_rd_b1_04`–`_20`).
- **Sprint:** de 420 a 480 caracteres. EN usa solo ASCII más ’; FR usa solo ' y « »; ningún idioma usa comillas curvas.
- **Expresión escrita:** 10 cartas y 10 opiniones por idioma contando las existentes; meta de 90 palabras en los nuevos (los FR anteriores conservan 80).
- **Lectura:** de 600 a 750 caracteres, 3 preguntas de 4 opciones distintas, respuestas repartidas entre las 4 posiciones y un `why` tomado del texto. Precios y datos ficticios situados en una ciudad.
- **Comprobado:** `tests/ml_test.js` (169), `tests/ranking_test.js` (29) y `tests/i18n_test.js` (183) en verde; 590 IDs sin duplicados; ningún aviso del banco en la consola en FR, EN ni ES.
- **Revisión:** exportación en la carpeta del proyecto `banco-tanda2/exportacion/`.

## Banco: tanda 2, nivel B2 en FR, EN y ES (`?v=20261120o`)
**Archivos modificados:** `exercises.js` (152 ejercicios nuevos) y este archivo. Ningún ID existente cambia; `app.js` no cambia.
- **Cantidades:** cada idioma queda con 20 ejercicios B2 por modo. FR suma 18 Sprint (`fr_sp_b2_03`–`_20`), 15 Expresión escrita (`fr_b2_06`–`_20`) y 17 Lectura (`fr_rd_b2_04`–`_20`). EN y ES suman 17 Sprint (`_sp_b2_04`–`_20`), 17 Expresión escrita (`_b2_04`–`_20`) y 17 Lectura (`_rd_b2_04`–`_20`).
- **Sprint:** de 480 a 560 caracteres, con las mismas reglas de caracteres que B1.
- **Expresión escrita:** 10 cartas y 10 opiniones por idioma contando las existentes; meta de 110 palabras en los nuevos (los FR B2 anteriores conservan 90).
- **Lectura:** de 750 a 900 caracteres, 3 preguntas (incluye una de deducción o postura), 4 opciones distintas y respuestas repartidas. Sin estudios ni datos científicos atribuidos; las opiniones se atribuyen a personas o grupos ficticios.
- **Comprobado:** `tests/ml_test.js` (169), `tests/ranking_test.js` (29) y `tests/i18n_test.js` (183) en verde; 742 IDs sin duplicados; ningún aviso del banco en la consola.

## Banco: tanda 2, nivel C1 en FR, EN y ES (`?v=20261120o`)
**Archivos modificados:** `exercises.js` (158 ejercicios nuevos) y este archivo. Ningún ID existente cambia; `app.js` no cambia.
- **Cantidades:** cada idioma queda con 20 ejercicios C1 por modo. FR suma 18 Sprint (`fr_sp_c1_03`–`_20`), 14 Expresión escrita (`fr_c1_07`–`_20`) y 18 Lectura (`fr_rd_c1_03`–`_20`). EN y ES suman 18 Sprint (`_sp_c1_03`–`_20`), 18 Expresión escrita (`_c1_03`–`_20`) y 18 Lectura (`_rd_c1_03`–`_20`).
- **Sprint:** de 520 a 620 caracteres, con las mismas reglas de caracteres que B1 y B2.
- **Expresión escrita:** 10 cartas y 10 opiniones por idioma contando las existentes; meta de 120 palabras.
- **Lectura:** de 900 a 1050 caracteres, 3 preguntas de 4 opciones distintas y respuestas repartidas. Escenarios ficticios situados en ciudades canadienses reales.
- **Auditoría:** los nueve bloques de la tanda 2 (B1, B2 y C1 en FR, EN y ES) fueron auditados. Las correcciones de C1 están en `exercises.js` (EN `en_sp_c1_20`; ES 6 ejercicios; FR 3 ejercicios); no cambió ningún índice de respuesta.
- **Comprobado:** `tests/ml_test.js` (169), `tests/ranking_test.js` (29) y `tests/i18n_test.js` (183) en verde; 900 IDs sin duplicados.

## Aviso de escenarios ficticios (`?v=20261120o`)
**Archivos modificados:** `app.js` (solo el texto `m3intro`) y `terms.html`.
- **Inicio de Lectura exprés:** `m3intro` suma una frase en EN, ES y FR que dice que los textos son situaciones ficticias creadas para practicar. Se cambió en el diccionario base y en los textos propios de las hojas EN y ES de `PRACTICE_SHEETS`, para que la frase aparezca con cualquier idioma de práctica.
- **terms.html:** un párrafo nuevo en «Content / Contenido» (EN y ES): los hechos, las personas, las organizaciones y las cifras son inventados, aunque algunos textos transcurren en ciudades reales de Canadá. Fecha de actualización: 29 de noviembre de 2026. La página todavía no tiene versión en francés.

## Bienvenida e inglés por defecto (`?v=20261120p`)

| Responsabilidad | Dueño en el código | Qué previene |
|---|---|---|
| Idioma de interfaz por defecto | `lang` (shell): inglés si no hay `pc_lang` | Sin cambios de comportamiento: ya era inglés |
| Idioma de práctica por defecto | IIFE antes de `PRACTICE` en `app.js` | Visitante nuevo sin `pc_plang`: inglés. Quien ya practicó antes de esta versión (tiene `pc_ex_id`, `pc_ex`, `pc_runs` o `pc_results` pero no `pc_plang`) sigue en francés, para no mover su texto ni su ranking. El resultado se guarda como `pc_plang` en la primera carga, así la regla corre una sola vez |
| Tarjeta de bienvenida | `Welcome` (módulo aislado, sin relojes ni sonido) + `#welcomeSheet` en `index.html` | Se abre sola mientras `localStorage.pc_onboarding_done` no sea `"1"`; el botón «Guide / Guía» del pie (`#guideBtn`) la reabre. Todo el texto sale de `I18N` en el idioma de interfaz (claves `w*`). Sus botones EN / ES / FR llaman `setLang()`, igual que el encabezado |
| Aplicar la elección | `Welcome.apply()` («Start practicing» o Escape) | El nivel va por `pickLevel()` (el módulo abierto carga un ejercicio de ese nivel). Un idioma de práctica nuevo va por `PLANG.set()` (la misma recarga del selector del encabezado), con el nivel ya guardado. No se abre durante una prueba (`busy`) |
| Foco y desplazamiento | `Welcome` | El foco queda dentro de la tarjeta (Tab cicla), vuelve al botón Empezar del Sprint o a la pestaña abierta al cerrar; la página no se desplaza detrás (`.w-lock`) |

Pruebas: `tests/welcome_test.js` (nueva). Las otras tres pruebas siembran `pc_onboarding_done = "1"` para que la tarjeta no tape la app; `ml_test.js` ahora espera inglés como práctica por defecto y prueba el cambio EN → FR con el botón real.

**Acción primero (`?v=20261120p`).** En el Sprint, las cifras (PPM, precisión, puntaje) y los chips de errores pasaron debajo de los botones: antes de empezar están en 0, así el texto a copiar y la caja quedan arriba; durante la prueba no se mueven. En pantallas bajas (alto ≤ 800 px, ancho ≥ 601 px) el personaje, el texto modelo y la caja del Sprint son más compactos. En Expresión escrita la nota «La situación y los conectores aparecen al empezar» se une a la línea del modo de conectores. En Lectura, el chip «0/3 respondidas» se oculta hasta empezar. La introducción de cada modo usa hasta 92ch de ancho (2 líneas en tablet).

**Encabezado en horizontal (`?v=20261120q`).** El encabezado compacto en una fila para pantallas bajas en horizontal (`?v=20261120p`) se quitó a pedido de Seba: resultaba confuso. El encabezado es el mismo en todas las alturas.

## Resultados del Sprint: «A tener en cuenta» y opinión desde el 1.er resultado (`?v=20261120q`)

| Responsabilidad | Dueño en el código | Qué previene |
|---|---|---|
| Lista de palabras | `wordFixes()` dentro de `TypingSprint`, con el camino de `align()` (`pmin` / `pmax`: posición escrita en cada borde del texto modelo) | Hasta 5 palabras del texto modelo que siguen mal en la copia final, en orden, sin repetir: lo escrito tachado, la forma correcta y un motivo corto (acento con la letra, mayúscula, puntuación o espacios, palabra omitida, ortografía). Solo cuenta hasta donde llegó la copia; los errores ya borrados no aparecen. Si `align()` usa el plan B posicional, no hay lista |
| Dibujo | `Results` (rama del Sprint), `.fixes` en `style.css` | Título «Keep in mind» / «A tener en cuenta» / «À garder en tête» y una línea de ánimo; sin lista cuando la copia está perfecta |
| Pedido de opinión | `Feedback` (`FROM = 1`) | Durante la beta abierta aparece desde el 1.er resultado; sigue con «Ahora no» y como mucho cada 5 días |

Prueba: `tests/fixes_test.js` (14).

**Tono amable en los resultados (`?v=20261120s`).** Los tres modos usan el mismo título: «Keep in mind» / «A tener en cuenta» / «À garder en tête» (Sprint: lista de palabras; Expresión escrita: antes «Devolución»; Lectura: antes «corrección»). En Lectura, una respuesta no acertada se marca con → en vez de ✗ y la línea dice «La respuesta era». Las observaciones de Expresión escrita dicen qué lleva tilde en vez de qué falta, y el mensaje para un resultado bajo invita a leer las explicaciones.

## Caras de los personajes calcadas de la imagen de referencia (`?v=20261120t`)
**Archivos modificados:** `app.js` (solo el bloque de personajes: `CHAR_PARTS`, `charSVG`), `index.html` (versión en las 4 líneas) y este archivo.
- Los 3 personajes se **reemplazan** por el dibujo que Seba definió (2026-11-29). Se calcaron los contornos de la imagen a rutas SVG: cabeza redonda común (centro 32,35, radio 17,5), la cara (cejas, ojos con brillo, nariz, sonrisa, mentón) y el vestuario: boina con mejillas grises y lágrimas (FR), peluca con rizos y coleta con lazo (EN), pelo peinado de lado (ES).
- Mismo contrato: `viewBox 64`, `.ring`, capas `.st-calm/.st-typing/.st-critical/.st-victory`; la cara de calma es la calcada, las otras 3 expresiones están redibujadas con las mismas medidas de cara. Cero `@keyframes`; solo reaccionan los personajes junto a los relojes; el encabezado sigue con el isotipo; anillo ámbar en crítico.
- El recorte circular sube de 28,6 a 29,9 para que la peluca y el lazo no se corten.
- Qué revisar en la tablet: los 3 personajes junto al reloj de los 3 módulos (cambiando el idioma de práctica FR · EN · ES) y las 4 expresiones.

## Bienvenida más lenta y resultados en ventana (`?v=20261120u`)

| Responsabilidad | Dueño en el código | Qué previene |
|---|---|---|
| Pausa de la bienvenida | `Welcome` (`DELAY = 1500`, con `Timers.after`) | En la primera visita la página se ve 1,5 s antes de que entre la tarjeta; «Guide» la abre al instante. Si un cambio de pestaña limpia los relojes antes de tiempo, la tarjeta sale en la próxima visita |
| Entrada y fondo | `.welcome-scrim`, `.sheet.welcome`, `#resultsView`, `.rv-card` en `style.css` | Fondo más oscuro con un leve desenfoque, fundido de 0,9 s y subida de 1,1 s, sombra suave difuminada. Sin movimiento con «reducir movimiento» |
| Resultados como ventana | `Results.show()` / `Results.close()` / `Results.hide()` | La vista de resultados (`#resultsView`, mismo id) es una ventana fija sobre el modo, con scroll interno y la página de fondo bloqueada (`.rv-lock`). Se cierra con ×, Escape (solo la ventana de arriba: se escucha en captura antes que el ranking) o tocando el fondo oscuro; volver equivale a tocar la pestaña abierta. Capas: resultados 35 < ranking 40 (se abre desde los resultados) < bienvenida 45 |

## Textos definitivos de bienvenida y de compartir (`?v=20261120w`)

- `app.js`, claves `wIntro` (EN, ES, FR): descripción breve de la bienvenida con los tres idiomas de práctica, A1–C1, Typing Sprint, Improvisación y Lectura exprés, y la interfaz EN/ES. Las claves siguen con la misma aridad y paridad que exige `i18n_test`.
- `index.html`, `meta name="description"` y `meta property="og:description"`: texto breve para compartir el enlace (WhatsApp, Telegram, redes). `og:title` sigue siendo «Plume & Chrono».
- No se tocaron: encabezado y selectores, isotipo, relojes, `Timers`, `#adSlot`, `Results.ads()`, Plume Writing Kit «En preparación», IDs de `exercises.js`, `translate="no"` y el meta `notranslate`. No se agregaron `@keyframes`.
- Las 4 líneas de `index.html` pasan a `?v=20261120w`.

## Bienvenida: nombres de los modos e idiomas de la interfaz (`?v=20261120x`)

- `app.js`, claves `wIntro`: en inglés y español la bienvenida ya nombra las tres interfaces (inglés, español y francés) en vez de «EN/ES». En español y francés los modos usan los mismos nombres que las pestañas (Sprint de tipeo, Lectura exprés; Sprint de frappe, Lecture express) en vez de «Typing Sprint» y «Lecture rapide». En inglés el texto sigue en ASCII salvo el guion de «A1–C1», que ya estaba.
- No se tocaron otras claves, el HTML de la bienvenida ni los estilos.
- Las 4 líneas de `index.html` pasan a `?v=20261120x`.

## Cero `@keyframes` y regla vigente del encabezado (`?v=20261201b`)

**Archivos modificados:** `style.css`, `index.html` (versión) y este archivo. No cambian `app.js`, `exercises.js` ni `audio.js`.
**Versión:** `?v=20261201b` en las 4 líneas de `index.html`.

| Responsabilidad | Dueño en el código | Qué previene |
|---|---|---|
| Entrada de la bienvenida y de los resultados | `.welcome-scrim`, `.sheet.welcome`, `#resultsView`, `.rv-card` en `style.css`, con `transition` y un bloque `@starting-style` | La regla «cero `@keyframes`» vuelve a cumplirse: se quitaron `w-veil` y `w-rise`. Mismos tiempos que antes: el fondo aparece en 0,9 s (`ease-in-out`) y la tarjeta sube 24 px y pasa de 98 % a 100 % en 1,1 s, tras 0,2 s. Con «reducir movimiento» la regla global `transition: none` la muestra al instante. Un navegador sin `@starting-style` (anterior a Chrome 117, Safari 17.5 o Firefox 129) también la muestra al instante, sin animación |

- **Medido (Chromium, 412 y 1280 px):** a 550 ms de abrir, el fondo y la tarjeta tienen la misma opacidad y el mismo desplazamiento que con los `@keyframes` de `?v=20261201a` (diferencia de un cuadro), y al final quedan en opacidad 1 y sin desplazamiento. Con `reducedMotion: 'reduce'` ambas aparecen en opacidad 1 desde el primer cuadro.
- **Detalle del orden:** `#resultsView:not([hidden])` no declara `opacity: 1` (es el valor por defecto). Si lo declarara, por ir más abajo en el archivo le ganaría al bloque `@starting-style` y el fondo de los resultados no se fundiría.

### Regla vigente del encabezado

- **Celular (hasta 600 px, medido a 360 y 412): 135 px.** Desde 601 px: **163 px a 601 y 800 px, 165 px a 1280 px.** Medido en EN, ES y FR con `?v=20261201b`. Las menciones de 230 px y 192 px en secciones anteriores describen versiones viejas (antes de `?v=20261120l`).
- **Sin cambios de reglas:** `Timers.clearAll()`, `#adSlot` oculto sin borrar `Results.ads()`, IDs de `exercises.js`, `translate="no"` y el meta `notranslate`, `prefers-reduced-motion`.

## Bienvenida una vez por semana (`?v=20261202a`)

**Archivos modificados:** `app.js` (solo `Welcome`), `tests/welcome_test.js`, `index.html` (versión) y este archivo. No cambian `style.css`, `exercises.js` ni `audio.js`.
**Versión:** `?v=20261202a` en las 4 líneas de `index.html`.

| Responsabilidad | Dueño en el código | Qué previene |
|---|---|---|
| Recordatorio semanal de la bienvenida | `Welcome` (`done()` y `markDone()`), claves `pc_onboarding_done` y `pc_onboarding_at` | La tarjeta se abre sola en la primera visita y otra vez 7 días después de la última vez que se cerró. Al cerrarla («Empezar a practicar» o Escape) se guarda la hora y el plazo vuelve a empezar. Un `"1"` guardado antes de esta versión no tiene hora: el reloj arranca en esa visita (no se abre en el momento). Una hora en el futuro (reloj del equipo atrasado) también reinicia el plazo. Con `localStorage` bloqueado nunca se abre sola, igual que antes |

- Las demás pruebas siguen sembrando `pc_onboarding_done = "1"` sin hora, así que la tarjeta no las tapa.
- **Sin cambios de reglas:** cero `@keyframes`, `prefers-reduced-motion`, encabezado (135 px en celular, 163–165 px desde 601 px), `Timers.clearAll()`, `#adSlot` oculto con `Results.ads()`, IDs de `exercises.js`, `translate="no"`.
