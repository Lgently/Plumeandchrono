# Plume Training Kit · piel A4 (referencia de diseno)

Estado: referencia para adaptar el script de maquetacion. El texto de las muestras es inventado; el contenido real NO se toca.

- `plume-kit.css`: tokens de la app (variables CSS) y las 11 piezas del pedido. Sin JS, sin @keyframes, sin build.
- `ref-tapa.html`, `ref-modulo.html`, `ref-extras.html` (+ `.pdf`): HTML de referencia de cada pieza (tapa, modulo + actividad, indice, divisoria, ficha de gramatica, cierre, hoja "Ingles en el mundo").
- `../fonts/`: Lora e Inter (woff2 variables, latin y latin-ext). El CSS las carga con rutas relativas `../fonts/`: mantener esa estructura.
- Compilar: Chromium (print-to-pdf, sin encabezados). Pie y numero de pagina salen de @page (margin boxes); la tapa usa `@page cover` sin pie.

Decisiones abiertas: A4 vs carta; un azul (tinta #3B4A63 en tapa/divisorias) y otro (quill #1E40AF) en el interior; la linea de la tapa es de relleno.
