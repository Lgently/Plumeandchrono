# Registro de cambios · Plume & Chrono

Cada versión publicada lleva su valor de `?v=` (el mismo en todas las líneas de `index.html`). Lo más nuevo va arriba.
Para cada entrada: qué cambió, en qué archivos y qué pruebas lo cubren. El detalle completo está en el historial de git y en los PR.

Cómo sumar una entrada: al abrir un cambio nuevo, agregá un bloque arriba con la versión nueva, la fecha y los archivos tocados, y actualizá el mapa visual: https://claude.ai/artifact/54SKgevwVsec8Df8HtzaJq

## 20261202f · 2026-12-02 · Capa del kit, paso 2: código del kit y guía de tono (sin publicar)
- Archivo nuevo `js/kit.js` (7 de 17): cada edición del kit (hoy `en-A1A2`) trae un código impreso en el PDF; `SITE.kitCodes` guarda solo su SHA-256 y el desbloqueo queda en el dispositivo (`pc_kit`). Sin códigos cargados no aparece el formulario (el kit no está a la venta).
- Expresión escrita: la etiqueta «Tono: …» sigue gratis; si hay kit para ese idioma y nivel, se toca y abre un globo. Con el kit: para quién es el tono, cómo empezar y cerrar, y un consejo. Sin el kit: una línea que dice que la guía está en el Plume Training Kit (y el código, cuando esté a la venta).
- Resultados: la tarjeta del kit dice «Kit activado en este dispositivo» o, cuando esté a la venta, ofrece ingresar el código.
- Paso 3 (misma versión): pistas y palabras clave por ejercicio, solo con el kit activado. Expresión escrita: botón «Pista» (una más por toque, hasta 3, con un ejemplo en inglés) y «Palabras clave». Lectura: botón «Pista» en cada pregunta (dónde mirar, nunca la respuesta). Contenido en `kit-data.js` (nuevo, fuera del banco gratis); hoy trae 2 ejemplos y se completa con los borradores auditados.
- Archivos: `kit-data.js` (nuevo), `js/mod-reading.js`, `js/kit.js` (nuevo), `js/config.js`, `js/mod-writing.js`, `js/results.js`, `js/i18n.js`, `style.css`, `index.html` (versión y script). Pruebas nuevas en `structure_test.js`.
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
