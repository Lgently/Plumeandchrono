# Publicar Plume & Chrono (GitHub Pages) y probar en la tablet

## Archivos publicados (en la raíz del repositorio)
- La app: `index.html`, `style.css`, `exercises.js`, `audio.js` y la carpeta `js/` (17 archivos).
- Páginas legales: `privacy.html`, `terms.html` (enlazadas desde el pie).
- No se publican como parte de la app: `tests/`, `README.md`, `CLAUDE.md`, `CONTAINMENT.md`, `CHANGELOG.md` y este archivo (están en el repositorio, pero la app no los usa).

## Cómo se publica
La app se sirve con **GitHub Pages desde la rama `main`**. No hay build ni subida manual: lo que se fusiona en `main` queda publicado en unos minutos.
1. Los cambios se hacen en una rama y se revisan en un PR. Nada se fusiona en `main` sin el OK explícito de Seba.
2. Antes de fusionar, el valor de `?v=` en todas las líneas de `index.html` (`style.css`, `exercises.js`, `audio.js` y cada archivo de `js/`) debe ser el mismo en todas y distinto del que ya está publicado (`tests/structure_test.js` controla que sea el mismo). Sumá la entrada en `CHANGELOG.md`. Así la tablet no mezcla archivos viejos y nuevos.
3. Después del merge, abrí la URL de GitHub Pages del repositorio (Settings > Pages) en la tablet y recorré el checklist de abajo.
4. Dominio propio (desde 2026-12-22 la app vive en app.lifeandgently.com; plume.lifeandgently.com es la landing, en Cloudflare, y el DNS de lifeandgently.com está en Cloudflare). Hostinger solo tiene registrado el dominio. Para usar un subdominio se agrega un registro CNAME en Hostinger y el dominio en Settings > Pages. No se suben archivos a Hostinger.

## Antes de publicar
- `js/config.js`, bloque `SITE`: completar `kit.en` / `kit.es` / `kit.fr` (enlaces https del Plume Training Kit), `ads.client` / `ads.slot` (AdSense) y, si querés ranking en vivo, `supabase.url` / `supabase.anonKey`. Para el feedback por endpoint: `feedbackEndpoint`.
- Si usás AdSense, agregá su script en `index.html` (dentro de `<head>`) cuando tengas el id de cliente.

## Checklist de prueba en la tablet Android
- [ ] Carga sin pantalla en blanco; los 3 modos abren y el encabezado muestra el mimo en calma.
- [ ] Rutas: en Chrome (menú > Herramientas > consola) no hay 404 para `style.css`, `exercises.js`, `audio.js` ni los archivos de `js/`.
- [ ] Nivel: tocar Todos / A1 / A2 / B1 / B2 / Avanzado cambia el ejercicio; "Otro texto" / "Otro ejercicio" respeta el nivel; durante una prueba los botones de nivel se bloquean.
- [ ] Teclado virtual: al tocar el cuadro de escritura aparece el teclado, la barra de tildes inserta en el cursor sin cerrarlo, y pegar está bloqueado.
- [ ] Sonido real (volumen subido, no en silencio): ding al empezar, tic-tac en los últimos 20 s y alarma en 0:00; el botón de audio lo apaga.
- [ ] Resultados: aparece el chip de nivel, el kit y el espacio de AdSense; en el Sprint, el ranking muestra el nivel.
- [ ] Ranking en modo demo (Supabase sin configurar): sin filas de ejemplo ni pedido de seudónimo; se ve «Ranking público: próximamente» y la lista de mejores puntajes propios. Con Supabase configurado: Top 20 por nivel y seudónimo (sin email).
- [ ] Opiniones: «Dar mi opinión» del pie abre el formulario de Tally en otra pestaña; en resultados aparece «¿Seguimos practicando?»: «Sí, vamos» abre y arranca el modo sugerido; «No, por hoy está bien» muestra, desde el 2.º resultado, «¿Cómo te fue?», y «Ahora no» lo oculta.
- [ ] Bienvenida: en una pestaña de incógnito (sin datos guardados) la app abre en inglés (interfaz y práctica) con la tarjeta de bienvenida; los botones EN / ES / FR de la tarjeta cambian todo el texto; elegir idioma de práctica y nivel y tocar «Start practicing →» los aplica y la tarjeta no vuelve a aparecer al recargar. «Guide» en el pie la reabre.
- [ ] Privacidad y Términos: los enlaces del pie abren `privacy.html` y `terms.html`, sin 404.
- [ ] Girar la tablet (vertical y horizontal) y probar en el celular: sin desplazamiento horizontal.
- [ ] Cambiar de pestaña a mitad de una prueba no deja relojes corriendo.

## Si algo falla
- Pantalla con aviso "Todavía no hay ejercicios": `exercises.js` no cargó (revisar nombre y carpeta).
- Sin sonido en toda la app pero todo lo demás funciona: `audio.js` no cargó o el dispositivo está en silencio.
- Estilos rotos: `style.css` no está junto a `index.html`.
