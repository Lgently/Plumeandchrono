# Pedido para Impeccable: pulir el hero de la landing de Plume & Chrono

Repo Lgently/Plumeandchrono, rama `claude/project-thread-2dgw8r`, carpeta `landing/`. Solo la landing. No toques la app, `privacy.html`, `terms.html` ni nada fuera de `landing/`. No subas ni publiques; mostrame capturas a 412 y 1024 px y esperá mi OK.

## PASO 0 (obligatorio, antes de proponer nada)
Abrí y MIRÁ estas dos imágenes (leelas con la herramienta de lectura de imágenes, o pedime que las arrastre al chat) y describí en 3 líneas qué ves en cada una:
1. `landing/ref/layout-referencia.jpg`: el layout de referencia. Es la base de la estructura de la landing, no solo del hero: hero grande con imagen de fondo y titular centrado con dos botones, luego fila de tres bloques con icono, título corto y botón, luego una sección con mockups y una sección de dos columnas. Aplicá esa estructura a la landing, con los textos y la paleta en grises de Plume.
2. `landing/ref/teclado-hero.webp`: la imagen del hero.
Si no podés abrirlas, avisame y pará; no propongas sin haberlas visto.

## Hero (lo que hay que hacer)
- Layout de referencia: `landing/ref/layout-referencia.jpg`. De ahí tomá SOLO la estructura (hero grande con imagen de fondo y titular centrado, botones debajo, tres bloques con iconos, etc.). Nada de sus colores ni sus objetos.
- Imagen del hero: `landing/ref/teclado-hero.webp` (teclado generado por mí, sin teclado numérico, con letras). Usala tal cual, en tonos grises; no la redibujes ni la alteres. Hoy el hero tiene un teclado SVG provisorio (`.hero-img.kb`): reemplazalo por esta foto.
- Idea: la frase gancho «Write with rhythm. Improvise with ease.» se escribe en pantalla y las teclas correspondientes de la foto se iluminan a medida que se escribe (superpuestas en código, con coordenadas medidas sobre la foto). Al final se destaca Enter con un brillo suave.
- Enter es el enlace real a la app (`../`): botón accesible por teclado y lectores de pantalla, con clic/toque en la tecla de la foto y también con la tecla Enter del teclado real. Guardia: el atajo solo funciona con el hero visible y el foco fuera de formularios, botones y enlaces. Texto debajo del gancho: «Press Enter to continue» (táctil: «Tap Enter to continue»).
- El texto completo del titular queda en el HTML (SEO y lectores de pantalla); la animación solo muestra e ilumina.

## ANIMACION DEL HERO: criterios de aceptacion (hay que cumplirlos TODOS)
Ya existe una implementacion provisoria en `landing/index.html` (script al final y estilos `.kb`, `.k.on`, `.enter`, `.hint` en `landing/landing.css`). Usala como punto de partida, reemplazando el teclado SVG por la foto, y verificala en el navegador. No alcanza con maquetar: la animacion tiene que FUNCIONAR.
1. Al cargar la pagina en escritorio (>600 px, sin reducir movimiento): primero aparece «Plume & Chrono» (fade); luego el gancho «Write with rhythm. Improvise with ease.» se ESCRIBE letra por letra en pantalla.
2. A cada letra escrita, la tecla correspondiente de la foto se ILUMINA un instante (unos 250 ms) y vuelve a su estado. Espacio ilumina la barra espaciadora; el punto, la tecla del punto. Las letras de la foto quedan visibles.
3. Duracion total de la escritura: 4 a 5 segundos (unos 95-110 ms por caracter).
4. Al terminar, la tecla Enter queda DESTACADA con un brillo suave y lento (no parpadeo) y con una etiqueta «Go ->» o similar.
5. Enter es un enlace real a la app (`../`): se activa con clic/toque sobre la tecla de la foto, con foco de teclado (Tab) y tambien con la tecla Enter del teclado real. Guardia: el atajo solo actua si el hero esta visible y el foco no esta en un formulario, boton o enlace.
6. Debajo del gancho dice «Press Enter to continue» (en pantallas tactiles: «Tap Enter to continue»).
7. Cero `@keyframes`: solo JavaScript + transiciones CSS.
8. Con `prefers-reduced-motion: reduce` y en celular (<=600 px): NO hay animacion; gancho completo visible, teclas sin parpadeo, Enter destacado y clicable.
9. El texto completo del titular esta siempre en el HTML (SEO y lectores de pantalla); `aria-label` del h1 con el texto completo; los caracteres animados con `aria-hidden`.
10. Verificacion obligatoria antes de decir que esta listo: abrir la pagina en el navegador, sacar capturas a 2 s (a mitad de la escritura, con teclas iluminadas) y al final (Enter destacado), y confirmar que Enter navega a `../`. Mostrame las capturas.

11. Destaque de Enter con la FORMA REAL de la tecla: en la foto (1344x756 px) Enter es una tecla en L (parte superior ancha y parte inferior angosta). Nada de rectangulos. Usar un trazo/mascara SVG que siga esa silueta, con relleno suave y borde con desenfoque (por ejemplo `filter: blur` o `feGaussianBlur`), recortado a esa forma. USAR EL ARCHIVO `landing/ref/enter-shape.svg` (silueta ya medida y verificada sobre la foto; mismo sistema de coordenadas 1344x756 que `hero-escritorio.jpeg` y `hero-escritorio-marfil.jpeg`). No midas ni inventes otra forma: usa ese path tal cual, superpuesto con el mismo tamano y posicion que la imagen. El mismo contorno es el area clicable del enlace.

IMAGENES POR TAMANO DE PANTALLA: en pantallas grandes (mas de 600 px de ancho) usar `landing/ref/hero-escritorio-marfil.jpeg` (1344x756) con `landing/ref/enter-shape.svg`. En pantallas chicas (600 px o menos) usar `landing/ref/hero-celular.jpeg` (756x1344, vertical) con `landing/ref/enter-shape-celular.svg` (mismo sistema de coordenadas 756x1344). Cambiar con `<picture>` con media query o con CSS. La silueta siempre va con el mismo tamano y posicion que su imagen. En celular la animacion es estatica (sin teclas encendiendose); el Enter sigue siendo enlace a la app.
12. Mostrar la captura a mitad de la animacion y la del final, con la mascara de Enter bien ajustada a la tecla, antes de dar por listo.

13. Color y pulso de la mascara de Enter: relleno con un gris de la paleta (`#6B6A65` o `#1E1E1C`) cuya opacidad varia suavemente entre 0,6 y 1, con un pulso lento de unos 2 segundos, hecho con JavaScript + transicion CSS (sin `@keyframes`), sin parpadeo brusco. La mascara copia la forma de la tecla (criterio 11). Con `prefers-reduced-motion: reduce` queda fija en el gris de reposo, sin pulso. Mostrar la captura (estado encendido y estado de reposo).

## Restricciones fijas
- Estilo calmo tipo Kindle. Paleta (fijada por mí): grises y negros con efecto tinta (papel #F5F4F0, tinta #1E1E1C, gris medio #6B6A65, gris claro #E4E2DC) y resaltes en **azul tinta apagado #3B4A63**, nunca azul intenso. Botón principal negro. Usá #3B4A63 solo para resaltes puntuales (enlaces, brillo de teclas, detalles).
- Cero `@keyframes`: animar con JavaScript + transiciones CSS. En celular (<=600 px) y con «reducir movimiento»: todo estático, gancho completo y Enter destacado.
- Contraste mínimo 4,5:1; un solo H1; objetivos táctiles >= 24 px; foco visible.
- No prometer puntaje ni IA como algo activo. Sin contenido de lectura. Sin botón de compra. Sin fotos de stock.
- Listas de espera: hay DOS botones «Notify me», uno por producto, cada uno con su formulario de Tally. En el hero, los dos cuadernos son el acceso: cuaderno «Exam Prep» -> `https://tally.so/r/kbyr2J`; cuaderno «Training Kit» -> **URL PENDIENTE** (Seba la pasa; hasta entonces dejalo como `href="#"` marcado con un comentario y desactivado, sin inventar enlaces). Abajo, en el bloque de lista de espera, un botón por producto con los mismos enlaces. No toques el botón «Notify me» que ya existe hasta que yo lo confirme.
- Que no parezca una web hecha por IA: identidad propia, atención al detalle, sin decoración innecesaria.

## Forma de trabajo
1. Leé `landing/` y proponé el cambio en una página. Esperá mi OK antes de editar.
2. Con mi OK, implementá, corré una verificación de contraste y mostrame capturas.
