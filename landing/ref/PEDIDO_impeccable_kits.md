# Pedido para Impeccable: diseñar las tarjetas de kits como cuadernillos apaisados

Repo Lgently/Plumeandchrono, rama `claude/project-thread-2dgw8r`. Solo `landing/kits/index.html` y `landing/kits/kits.css`. No toques la app, `privacy.html`, `terms.html` ni el resto de `landing/`. No publiques ni abras PR. Proponé en una página, esperá mi OK y mostrame capturas a 412 y 1280 px.

## PASO 0
Abrí `landing/kits/index.html` y las capturas `kits-desktop-v3.png` y `kits-m412-v3.png` de `/mnt/project-files/landing/` si están; describí en 3 líneas qué ves. Hoy cada kit es una tarjeta con lomo de color a la izquierda: es una base, no el resultado.

## Qué hay que diseñar
Cada kit se ve como un **cuadernillo físico apaisado** (formato landscape), con identidad propia:
- **Plume Training Kit:** color azul tinta `#3B4A63`.
- **Plume Exam Prep:** terracota apagado `#8A5A44`.
- Lomo o franja con costura, textura sutil de papel y encuadernación; que se lea como cuaderno de práctica, no como tarjeta de software.
- Se puede insinuar una portada (título, nivel, un trazo de pluma) y una pequeña sombra de apoyo. Sin fotos de stock, sin ilustraciones recargadas.
- Contenido que se conserva: etiqueta de estado «Coming soon», título, descripción, lista «What it includes», precio de lanzamiento (solo en Training Kit), botón «Join the waitlist» (enlace a su Tally).
- En celular (412 px) pueden apilarse; el cuadernillo sigue apaisado y legible.

## Reglas fijas
- Paleta de la app: papel `#F4F1EA`, tarjeta `#FAF8F5`, lápiz `#DCD6C8`, tinta `#2C2A29`, tinta suave `#6B655C`, azul pluma `#1E40AF` para el botón primario. Tipografías Lora (títulos) e Inter (texto).
- Cero `@keyframes`: solo transiciones CSS. Respetar `prefers-reduced-motion`.
- Contraste mínimo 4,5:1 (revisá el texto sobre el color de cada cuaderno), objetivos táctiles >= 24 px, foco visible, un solo H1.
- Sin las palabras «free» ni «gratis». Sin botón de compra, sin promesas de funciones concretas: la frase de la descripción dice que las funciones extra se desbloquearán en la app a medida que estén disponibles.
- Textos en inglés, español y francés (objeto `T` del script); no hardcodees texto visible fuera de él.
- Que no parezca una web hecha por IA: identidad propia, atención al detalle, sin decoración innecesaria.

## Forma de trabajo
1. Proponé el diseño en una página (descripción y bocetos) y esperá mi OK.
2. Con mi OK, implementá, verificá contraste y mostrame capturas.
