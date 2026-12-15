# Informe de la landing (para armar el catálogo de kits)

Fecha: 14 de diciembre de 2026. Rama `claude/project-thread-2dgw8r`, commit `25a2a6f`. Nada de esto está publicado.

## 1. Qué es la landing hoy
Página provisoria, estática (HTML + CSS + JS puro, sin build): `landing/provisoria.html` y `landing/provisoria.css`. Está en `noindex` hasta que reemplace la home. La landing anterior (escena con scroll narrado) sigue en `landing/index.html` + `landing/landing.css` como respaldo y no es la que se usa.

Secuencia dentro de una hoja con marco tipo e-reader sobre madera marfil:
1. «Te quedás en blanco al momento de comunicar tus ideas.» (centrado)
2. Aparece «Welcome to Plume & Chrono» (centrado) y sube; aparece la descripción «Free English writing practice for exams, work and daily life, with no sign-up. A typing sprint and timed written expression.»
3. Botón «Start» (azul, igual al de la app) + «Levels A1–C1».
4. Debajo de la hoja, botón apaisado secundario «Discover our Training Kits · Coming soon». Enlaza al catálogo (`kits/`, es decir `/kits/` cuando la landing sea la home); la lista de espera de cada kit vive en el catálogo.
Arriba, centrado: logo de fila de teclas «P L U M E ⧖ C H R O N O» (el reloj de arena es provisorio hasta el logo propio). Arriba a la derecha: selector EN · ES · FR.
Debajo del primer pantallazo: sección «What is Plume & Chrono?» con datos reales (texto para buscadores y asistentes) y pie legal.

## 2. Reglas de diseño (el catálogo debe seguirlas)
- Colores (los de la app, `style.css`): papel `#F4F1EA`, tarjeta `#FAF8F5`, lápiz `#DCD6C8`, tinta `#2C2A29`, tinta suave `#6B655C`, azul pluma `#1E40AF` y su lavado `#E4E8F4`.
- Tipografías: Lora (serif, títulos) e Inter (sans, texto). Se cargan de Google Fonts.
- Botón primario = `.btn.quill` de la app (azul, radio 10 px, alto 46 px, halo `#E4E8F4`). Botón secundario = borde tinta, fondo tarjeta, radio 10.
- Fondo: `landing/ref/madera-marfil.jpg` (recorte de madera sin objetos). Sombra de texto «flotante» en bienvenida y descripción (`--float` en el CSS).
- Marco e-reader: bisel gris casi negro, pantalla de papel, barra inferior, sin marca de fabricante.
- Sin `@keyframes`: solo JS y transiciones CSS. Con `prefers-reduced-motion` todo se ve de entrada. Contraste mínimo 4,5:1, objetivos táctiles ≥ 24 px, foco visible, un solo H1.
- Sin frameworks, sin npm ni bundlers, sin fotos de stock.

## 3. Idiomas
Textos en un objeto `T` dentro del script de `provisoria.html` (en, es, fr). Idioma inicial: el guardado por la app (`localStorage` `pc_lang`, guardado como JSON) o el del navegador (es/fr/en; otro → en). El selector guarda la elección en la misma clave. Cambia también `<html lang>`, `<title>`, meta description y etiquetas Open Graph/Twitter. El catálogo debería usar el mismo mecanismo y la misma clave para que la persona no cambie de idioma al pasar de una página a otra.

## 4. SEO y GEO ya aplicados (para mantener la coherencia)
Título y descripción orientados a «Free English writing practice, A1–C1, no sign-up», CELPIP e IELTS (como práctica independiente), canonical `https://plume.lifeandgently.com/`, Open Graph (`og-image.jpg` 1200×630), JSON-LD `WebSite` y `WebApplication` (gratis, en/es/fr), texto de apoyo con datos concretos. El catálogo debería sumar su propio JSON-LD (`ItemList` o `Product` sin precio ni compra, mientras no se vendan).

## 5. Qué se puede y qué no decir
- Sí: práctica de escritura en inglés, A1–C1, sprint de copia y expresión escrita cronometrada, devolución inmediata, gratis y sin registro, interfaz en inglés, español y francés.
- No: lectura, ranking, francés o español como idiomas de práctica, simulacro, ni kit comprable. No hay botón de compra, no se promete puntaje ni IA.
- Los kits: «Plume Training Kit» está en preparación; las listas de espera son dos formularios de Tally: Training Kit = `https://tally.so/r/kbyr2J`, Exam Prep = `https://tally.so/r/GerPzZ`. Cada kit muestra «Join the waitlist» y pasa a «Get the kit» cuando exista; el catálogo tendrá una imagen interactiva de cuadernillos hecha por Seba.

## 6. Dónde va a estar alojado
Plan acordado (opción A, ver `PLAN_post_validacion.md`):
- Landing y catálogo: `plume.lifeandgently.com`, en **Cloudflare Pages**, publicando la carpeta `landing/` sin build. El catálogo vive junto a la landing, por ejemplo en `landing/kits/` (URL `https://plume.lifeandgently.com/kits/`) y, si hace falta, `landing/kits/exam-prep/`. Tiene que ser HTML/CSS/JS estático dentro de `landing/`.
- App: `app.lifeandgently.com` (nombre a confirmar), en GitHub Pages desde `main`, como hoy.
- Por eso, en el catálogo los enlaces a la app y a privacidad/términos deben ser **absolutos** (hoy la landing usa `../`, que se cambia al lanzar). Hasta validar, la app sigue en `plume.lifeandgently.com`.
- Archivos de la raíz de la landing: `robots.txt`, `sitemap.xml` (sumar `/kits/`) y `og-image.jpg`.

## 7. Estado de los archivos
Subidos a la rama: `provisoria.html`, `provisoria.css`, `ref/madera-marfil.jpg`, `PLAN_post_validacion.md`, `og-image.jpg`, `robots.txt`, `sitemap.xml`, imágenes de `ref/`. Sin subir: `.jury/` y `plume-src/` (carpetas de trabajo).

## 8. Pendientes que afectan al catálogo
- Tallies definidos: Training Kit `kbyr2J`, Exam Prep `GerPzZ`. Revisar que cada botón del catálogo use el suyo.
- Nombre definitivo del producto (singular «Plume Training Kit» vs «Training Kits»).
- Cambiar el enlace del botón «Training Kits» de la landing para que apunte a `/kits/`.
- Logo propio y revisión de las traducciones FR/ES.
