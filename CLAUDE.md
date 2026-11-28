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
- `DEPLOY.md`: proceso de subida a Hostinger y checklist de prueba en tablet Android.

## Despliegue

- La publicación es **manual** en Hostinger (`public_html`). No hay pipeline automático.
- Antes de subir archivos nuevos, cambia el valor de `?v=` en las 4 líneas de `index.html`. Así la tablet no mezcla archivos viejos y nuevos.
- No ejecutes ni sugieras comandos de despliegue sin que yo lo pida explícitamente.

## Secretos y configuración

- La configuración pública está en el bloque `SITE` de `app.js`: enlaces del kit, AdSense, Supabase y `feedbackEndpoint`.
- **No pongas claves reales ni IDs privados en el código sin preguntar.** Los placeholders deben quedar vacíos en el repositorio.
- Si Supabase no está configurado, la app funciona en modo demo con `LocalStore`.

## Pruebas

- No hay suite automática. Verifica los cambios en Chromium con perfil de tablet táctil cuando sea posible.
- Antes de dar algo por terminado, revisa el checklist de `DEPLOY.md`.

## Idioma

- La interfaz es multilingüe (EN, ES, FR). Los textos nuevos deben incluir los tres idiomas cuando aplique.
- Responde en español con el usuario.
