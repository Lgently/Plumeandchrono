# Pedido para Impeccable: landing con scroll narrado (celular y escritorio)

Repo Lgently/Plumeandchrono, rama `claude/project-thread-2dgw8r`, carpeta `landing/`. Solo la landing: no toques la app, `privacy.html`, `terms.html` ni nada fuera de `landing/`. No subas ni publiques. Proponé en una página, esperá mi OK, implementá y mostrame capturas a 390, 412 y 1024 px.

## PASO 0 (obligatorio)
Abrí y describí en 3 líneas: `landing/ref/hero-celular.jpeg` y `landing/ref/hero-escritorio-marfil.jpeg`, y leé `landing/ref/PEDIDO_impeccable.md` (reglas de animación, paleta y restricciones, que siguen vigentes). Si no podés abrir las imágenes, parás.

## Idea: una escena fija y mensajes que cambian con el scroll
Una sección alta (unas 4 pantallas de scroll) con la imagen fija (`position: sticky`) y el texto encima o al costado. Al bajar, cada mensaje aparece y desaparece en el mismo lugar con fade (JavaScript + transiciones CSS, cero `@keyframes`). Máximo 4 mensajes, tramos cortos; el scroll no debe sentirse secuestrado.

Mensajes (textos PROVISORIOS en inglés, se pulen después; no los reescribas):
1. «Write with rhythm. Improvise with ease.»
2. Qué se practica hoy: typing sprint y written expression.
3. Cómo funciona: elegí nivel, escribí, revisá.
4. «Press Enter to continue» (táctil: «Tap Enter to continue»), con Enter encendido como llamada a la app (`../`).

## Imágenes
- Escritorio (>600 px): `hero-escritorio-marfil.jpeg` (1344x756) con `enter-shape.svg`. Usar las imágenes tal cual, sin rehacer ni alterar.
- Celular (<=600 px): `hero-celular.jpeg` (756x1344) con `enter-shape-celular.svg`. Cada silueta con el mismo tamaño y posición que su imagen.

## Comportamiento
- **Escritorio:** mensajes 1-3 con el teclado quieto. En el mensaje 4 corre UNA vez el tipeo del gancho coordinado con las teclas encendidas (95-110 ms por carácter, teclas ~250 ms) y al terminar Enter queda destacado con pulso suave. El tipeo termina aunque el usuario siga bajando y el resultado queda visible.
- **Celular:** misma secuencia de mensajes con scroll, sin tipeo ni teclas parpadeando: imagen estática y Enter destacado y clicable en el último mensaje.
- «Open the app» discreto y siempre visible (barra o hero), enlace a `../`.
- **Salida de la escena:** con scroll normal aparecen las tarjetas de los dos cuadernillos (Plume Training Kit y Plume Exam Prep) con fade, DESPUÉS de Enter, no a la vez. Por ahora solo tarjeta con nombre y una línea; sin páginas de detalle (vienen después). Botón «Notify me»: Exam Prep -> `https://tally.so/r/kbyr2J`; Training Kit -> `href="#"` desactivado con comentario (URL pendiente).
- Reduced-motion o sin JS: todo el texto visible en bloques normales, uno debajo de otro, sin sticky ni animación.

## Reglas fijas
- Solo inglés (nada de francés ni español en la landing). No usar «free» ni «Try it free»; botones: «Open the app» / «Start practicing».
- Sin botón de compra ni promesas de puntaje o IA. Sin fotos de stock.
- Paleta fija: papel #F5F4F0, tinta #1E1E1C, gris medio #6B6A65, gris claro #E4E2DC, azul tinta apagado #3B4A63 solo para resaltes puntuales. Estilo calmo tipo Kindle.
- Texto completo siempre en el HTML (SEO y lectores); un solo H1, `aria-label` donde corresponda, caracteres animados con `aria-hidden`.
- Contraste mínimo 4,5:1, objetivos táctiles >= 24 px, foco visible.
- Tipografías: no cambiar todavía (se pulen después de los textos).
- Identidad propia, sin decoración innecesaria; que no parezca hecha por IA.

## Fuera de alcance por ahora
Páginas de cada cuadernillo, textos finales, tipografías, Tally del Training Kit, botones de lista de espera dentro de la app.
