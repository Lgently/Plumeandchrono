# Landing de Plume & Chrono: pendientes para después de validar

Estado actual (diciembre 2026): la landing provisoria está en `landing/provisoria.html` (+ `provisoria.css`), con `noindex`. La app sigue en `plume.lifeandgently.com` (GitHub Pages desde `main`). Para validar no se cambia nada de eso. Nada de esta lista está hecho ni publicado.

## Decisión tomada: opción A (hosting separado)

| Pieza | Dónde | Cómo |
|---|---|---|
| Landing | `plume.lifeandgently.com` | Cloudflare Pages, conectado al repo, carpeta de salida `landing/`, sin build |
| App | `app.lifeandgently.com` (nombre a confirmar) | GitHub Pages desde `main`, como hoy |

Pasos (los hace Seba donde dice «Seba»; Claude no ejecuta despliegues):
1. Seba: crear el proyecto en Cloudflare Pages y conectar el repo (sin comando de build; directorio `landing`).
2. Seba: en Hostinger, registro CNAME de `app` hacia GitHub Pages y de `plume` hacia Cloudflare Pages. Actualizar el dominio en Settings > Pages.
3. Repo: cambiar el archivo `CNAME` de la raíz al nombre nuevo de la app.
4. Repo: en la landing, cambiar los enlaces `../` («Empezar», Privacidad, Términos) por la URL completa de la app, y revisar el enlace de `?v=` si corresponde.
5. Repo: la página definitiva pasa a ser `landing/index.html` (hoy la landing anterior, con scroll narrado, queda como respaldo en git).
6. Repo: actualizar `CLAUDE.md` y `DEPLOY.md` (hoy dicen que todo va por GitHub Pages) y sumar entrada al `CHANGELOG.md` y al mapa visual.
7. Fusionar a `main` solo con OK explícito de Seba.

## SEO y GEO al lanzar
- Cambiar `<meta name="robots" content="noindex, follow">` por `index, follow`.
- Poner `robots.txt`, `sitemap.xml` y `og-image.jpg` en la raíz de la landing; sumar la URL al sitemap.
- Confirmar la URL canónica (hoy `https://plume.lifeandgently.com/`) y las URLs de `WebSite`/`WebApplication`.
- Revisar con una persona que hable francés los textos FR, y con alguien de confianza los ES.
- Más adelante, si el tráfico lo justifica: páginas por idioma (`/es/`, `/fr/`) con `hreflang`.

## Contenido y diseño
- Catálogo «Plume Kits» (lo arma Seba): imagen interactiva de cuadernillos; cada kit con «Join the waitlist» hoy y «Get the kit» cuando exista. El botón «Training Kits · Próximamente» ya enlaza al catálogo (`kits/`). Unificar el nombre del producto («Plume Training Kit»).
- Tallies: Training Kit `https://tally.so/r/kbyr2J`, Exam Prep `https://tally.so/r/GerPzZ`.
- Logo propio de Seba para reemplazar la tecla del reloj de arena (la «&» provisoria).
- Pulido de diseño aparte: ubicación de textos, movimiento con scroll en celular, posible taza/block como fondo.

## Reglas de contenido (para no prometer de más)
- Sí: práctica de escritura en inglés, A1–C1, sprint de copia y expresión escrita cronometrada, devolución inmediata, gratis y sin registro, interfaz en inglés, español y francés.
- No: lectura, ranking, francés o español como idiomas de práctica, simulacro ni kit comprable.
