# Registro de cambios · Plume & Chrono

Cada versión publicada lleva su valor de `?v=` (el mismo en todas las líneas de `index.html`). Lo más nuevo va arriba.
Para cada entrada: qué cambió, en qué archivos y qué pruebas lo cubren. El detalle completo está en el historial de git y en los PR.

Cómo sumar una entrada: al abrir un cambio nuevo, agregá un bloque arriba con la versión nueva, la fecha y los archivos tocados, y actualizá el mapa visual: https://claude.ai/artifact/54SKgevwVsec8Df8HtzaJq

## 20261203a · 2026-12-03 · SIN PUBLICAR · Simulacro de escritura (módulo IV, apagado por defecto)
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
