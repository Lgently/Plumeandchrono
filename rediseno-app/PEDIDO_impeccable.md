# Pedido para Impeccable: rediseño visual de la app (muestra aparte)

Repo Lgently/Plumeandchrono, rama `claude/rediseno-app`, carpeta `rediseno-app/`. Esto es una MUESTRA: no toques `js/`, `index.html`, `style.css`, `landing/` ni nada de producción. No subas ni publiques; mostrá capturas a 412 y 1024 px y esperá el OK de Seba.

## CONCEPTO "ESCRITORIO" (decidido por Seba 2026-12-10, PRIMA sobre lo anterior si hay contradiccion)
La landing es el escritorio; la app es el MISMO escritorio preparado para practicar. Seba deja el DISENO FINAL a Impeccable; `escritorio.html` y `escritorio.css` son solo un boceto de composicion (no de calidad visual).
- Fondo: SOLO la textura de madera clara marfil de la landing (`landing/ref/hero-escritorio-marfil.jpeg`, rama de la landing). Nada de teclado, taza ni libretas debajo o alrededor de la hoja: usar un recorte o textura de madera limpia, sin objetos. No modificar los archivos de `landing/ref/`: copiar a `rediseno-app/img/`.
- Centro: una hoja lisa (papel #FBFAF7) con la consigna ("Your task") y el campo de escritura. Es el unico foco.
- Conectores y tono: en una linea dentro de la hoja, bajo la consigna. SIN block de notas. SIN mascota. SIN parlante.
- Reloj: Seba quiere un reloj de escritorio rectangular, gris, con digitos digitales cuadrados, pero el boceto SVG le parecio feo y puede resolverlo distinto. NO disenarlo hasta que Seba lo defina; dejar un hueco discreto para el tiempo restante (que siga funcionando como texto accesible) y proponer 2 variantes sobrias.
- El logo de Plume lo rehace Impeccable aparte; no usarlo como definitivo.
- No tocar `landing/ref/*`, `js/`, `index.html` ni `style.css`. Trabajar solo en `rediseno-app/`. Capturas a 412 y 1024 px y esperar el OK de Seba.

## PASO 0 (obligatorio)
Mirá `landing/ref/layout-referencia.jpg` y `landing/ref/teclado-hero.webp` y describí en 3 líneas qué ves. Si no podés abrirlas, pará y avisá. Mirá también `rediseno-app/maquetas.html` (punto de partida en grises).

## Qué se pule
Estética de la landing aplicada a la app: papel liso tipo Kindle, grises, tipografía Lora (títulos) + Inter (texto), mucho aire, bordes finos, botón principal negro. Estructura tomada de la referencia: bloques limpios, jerarquía clara, un solo foco por pantalla.

## Prioridad (pedido de Seba 2026-12-09)
La interfaz de los EJERCICIOS (práctica: Sprint y Expresión escrita) debe verse más sofisticada, manteniendo siempre la calma estilo Kindle. La web de referencia (`layout-referencia.jpg`) va en la dirección buscada. Sofisticación = jerarquía, tipografía, proporciones, espacio y detalles finos; NO más decoración ni más color.

## Alcance por pantalla (ver también README.md)
1. Encabezado + pestañas I / II / III + selector de nivel y de idioma.
2. PRÁCTICA (prioridad): `maquetas.html` sección «Practica». Modo foco: consigna como página de libro, campo grande con márgenes de lectura, reloj y progreso discretos arriba, contador de palabras y ayudas (conectores, pistas) en un panel lateral/plegable, controles agrupados. Módulo I, Sprint de tipeo (texto a copiar, barra de acentos, campo, cifras, chips de error).
3. Módulo II, Expresión escrita (consigna, campo, cronómetro, devolución).
4. Módulo III, Lectura (sigue en el código; se pule igual, sin decidir si se oculta).
5. Resultados.
6. Ranking (hoy oculto), tarjeta del kit y feedback.
Fuera de alcance: lógica, textos, i18n, banco de ejercicios, simulacro (se pule después).

## Criterios visuales
- PALETA DECIDIDA POR SEBA (2026-12-09): grises y negros con efecto tinta, resaltes en azul tinta APAGADO, nunca intenso. Base: papel #F5F4F0, tarjeta #FBFAF7, trazo #E4E2DC, tinta #1E1E1C, gris medio #6B6A65. Acento propuesto: azul tinta #3B4A63 con fondo suave #E3E6EC (contraste 8:1 sobre papel); Impeccable puede afinar el tono sin hacerlo más saturado. Acento solo en resaltes, foco, pestaña activa, barra de tiempo y cifra clave. Tiempo crítico y errores no van en rojo ni lacre: tinta oscura + texto/icono.
- Cero `@keyframes`: solo transiciones CSS. Con `prefers-reduced-motion` todo estático.
- Contraste mínimo 4,5:1; objetivos táctiles >= 44 px en la app; foco visible; un solo H1 por pantalla.
- Encabezado en celular no mayor a 135 px (601+ hasta 165 px). Textos del banco y de la UI no se cambian.
- Sin azul intenso, sin decoración innecesaria, sin fotos de stock; que no parezca hecho por IA.
- Inglés solo ASCII + ’; sin comillas curvas.

## Cómo se adapta después a la app real (solo con OK de Seba)
1. Seba aprueba primero la muestra de la landing y luego la de la app.
2. `rediseno.css` define variables con los mismos nombres que `style.css` (`--paper`, `--card`, `--pencil`, `--ink`, `--ink-soft`, `--quill`, `--seal`, `--serif`, `--sans`). Se reemplazan valores en `:root` de `style.css` y se ajustan reglas de componentes una por una.
3. Rama nueva desde main, versión mayor que la publicada, entrada en CHANGELOG.md, `node tests/run_all.js` en verde, prueba en tablet y OK de Seba antes de fusionar. Actualizar el mapa visual.

## Forma de trabajo
1. Leé `rediseno-app/` y proponé cambios en una página. Esperá el OK antes de editar.
2. Con el OK, implementá solo en `rediseno-app/`, verificá contraste y mostrá capturas.
