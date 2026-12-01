# Plume & Chrono

App web de calentamiento diario para exámenes de francés en computadora (estilo TEF/TCF Canadá).

## Stack y reglas

- **Sin build.** HTML, CSS y JavaScript puro. Tailwind se carga por CDN. No agregues npm, bundlers ni compiladores.
- Cinco archivos con orden de carga fijo: `exercises.js` (datos), `audio.js` (sonido), `app.js` (lógica), además de `index.html` y `style.css`.
- Sin frameworks. Usa la API del DOM y Web Audio API tal como están.
- Cada módulo sigue el contrato `Modules[n] = { mount(), unmount(), onLang() }`. No lee ni escribe el estado de otro módulo.
- Los relojes se crean solo con `Timers`. El sonido sale solo de `Sound` / `PCAudio`.
- Los datos de ejercicios van en `exercises.js` (`window.PC_BANK`). Agregar contenido no debe tocar el motor de `app.js`.

## Documentación de referencia

- `CONTAINMENT.md`: mapa de responsabilidades por módulo. Léelo antes de cambiar la lógica.
- `DEPLOY.md`: cómo se publica (GitHub Pages desde `main`) y checklist de prueba en tablet Android.

## Despliegue

- La app se publica con **GitHub Pages desde la rama `main`**. No hay build ni subida manual de archivos: lo que entra en `main` queda publicado.
- Por eso, **fusionar un PR en `main` equivale a publicar** y necesita mi OK explícito. El trabajo se hace en ramas y PR.
- Hostinger solo tiene registrado el dominio (DNS). No se suben archivos a Hostinger.
- Antes de fusionar archivos nuevos en `main`, el valor de `?v=` en las 4 líneas de `index.html` debe ser nuevo (distinto del publicado). Así la tablet no mezcla archivos viejos y nuevos.
- No ejecutes ni sugieras comandos de despliegue sin que yo lo pida explícitamente.

## Secretos y configuración

- La configuración pública está en el bloque `SITE` de `app.js`: enlaces del kit, AdSense, Supabase y `feedbackEndpoint`.
- **No pongas claves reales ni IDs privados en el código sin preguntar.** Los placeholders deben quedar vacíos en el repositorio.
- Si Supabase no está configurado, la app funciona en modo demo con `LocalStore`.

## Pruebas

- Suite automática: `node tests/run_all.js` corre las 5 pruebas de navegador (necesita Playwright con Chromium) y termina con error si alguna comprobación falla.
- GitHub Actions la corre sola en cada push a cualquier rama (y por lo tanto en cada PR): `.github/workflows/tests.yml`. Solo lee el código; no publica nada.
- Las pruebas sirven la app por `http://127.0.0.1` (`tests/serve.js`), no por `file://`: en `file://` Chromium puede perder el localStorage al recargar.
- Además, verifica los cambios en Chromium con perfil de tablet táctil cuando sea posible.
- Antes de dar algo por terminado, revisa el checklist de `DEPLOY.md`.

## Idioma

- La interfaz es multilingüe (EN, ES, FR). Los textos nuevos deben incluir los tres idiomas cuando aplique.
- Responde en español con el usuario.
