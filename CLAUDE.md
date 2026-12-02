# Plume & Chrono

App web de calentamiento diario para exámenes de francés en computadora (estilo TEF/TCF Canadá).

## Stack y reglas

- **Sin build.** HTML, CSS y JavaScript puro. Tailwind se carga por CDN. No agregues npm, bundlers ni compiladores.
- Orden de carga fijo: `exercises.js` (datos), `audio.js` (sonido) y la lógica en `js/` (16 archivos, uno por responsabilidad; `js/boot.js` va último), además de `index.html` y `style.css`. La tabla de qué hay en cada archivo está en `CONTAINMENT.md`.
- Cada nombre de primer nivel de `js/` se declara en un solo archivo (comparten ámbito global). Lo nuevo va en un archivo propio de `js/`, cargado antes de `js/boot.js`.
- Sin frameworks. Usa la API del DOM y Web Audio API tal como están.
- Cada módulo sigue el contrato `Modules[n] = { mount(), unmount(), onLang() }`. No lee ni escribe el estado de otro módulo.
- Los relojes se crean solo con `Timers`. El sonido sale solo de `Sound` / `PCAudio`.
- Los datos de ejercicios van en `exercises.js` (`window.PC_BANK`). Agregar contenido no debe tocar el motor de `js/`.

## Documentación de referencia

- `CONTAINMENT.md`: mapa de responsabilidades por módulo y estructura de `js/`. Léelo antes de cambiar la lógica.
- `CHANGELOG.md`: registro de cambios por versión. Sumá una entrada en cada cambio publicado.
- Mapa visual del proyecto (para Seba y para quien entre al proyecto): https://claude.ai/artifact/54SKgevwVsec8Df8HtzaJq (fuente en la carpeta del proyecto, `mapa-app/mapa-app.html`). **Regla:** cada cambio publicado actualiza también ese mapa (historial y, si cambia un archivo de `js/`, su estación), en lenguaje simple.
- `DEPLOY.md`: cómo se publica (GitHub Pages desde `main`) y checklist de prueba en tablet Android.

## Despliegue

- La app se publica con **GitHub Pages desde la rama `main`**. No hay build ni subida manual de archivos: lo que entra en `main` queda publicado.
- Por eso, **fusionar un PR en `main` equivale a publicar** y necesita mi OK explícito. El trabajo se hace en ramas y PR.
- Hostinger solo tiene registrado el dominio (DNS). No se suben archivos a Hostinger.
- Antes de fusionar archivos nuevos en `main`, el valor de `?v=` en todas las líneas de `index.html` (`style.css`, `exercises.js`, `audio.js` y cada archivo de `js/`) debe ser nuevo (distinto del publicado). Así la tablet no mezcla archivos viejos y nuevos.
- No ejecutes ni sugieras comandos de despliegue sin que yo lo pida explícitamente.

## Secretos y configuración

- La configuración pública está en el bloque `SITE` de `js/config.js`: enlaces del kit, AdSense, Supabase y `feedbackEndpoint`.
- **No pongas claves reales ni IDs privados en el código sin preguntar.** Los placeholders deben quedar vacíos en el repositorio.
- Si Supabase no está configurado, la app funciona en modo demo con `LocalStore`.

## Pruebas

- Suite automática: `node tests/run_all.js` corre el validador del banco y las 6 pruebas de navegador (necesita Playwright con Chromium) y termina con error si alguna comprobación falla.
- GitHub Actions la corre sola en cada push a cualquier rama (y por lo tanto en cada PR): `.github/workflows/tests.yml`. Solo lee el código; no publica nada.
- Las pruebas sirven la app por `http://127.0.0.1` (`tests/serve.js`), no por `file://`: en `file://` Chromium puede perder el localStorage al recargar.
- Validador del banco: `node tests/bank_check.js` (sin navegador, tarda un segundo). Solo lee `exercises.js`, nunca lo modifica. Revisa: estructura y campos obligatorios no vacíos; idioma FR/EN/ES y nivel A1–C1; formato de ID según idioma, modo y nivel, e IDs únicos; que ningún ID congelado desaparezca ni cambie de idioma, modo o nivel; Lectura con 3 preguntas x 4 opciones distintas y una respuesta correcta 0–3 con explicación; Expresión escrita con tipo letter/opinion, meta numérica y tono informal/neutral/formal en A1–A2 (sin formal en A1); sin comillas curvas “ ” en ningún idioma; Sprint EN solo ASCII más ’; sin espacios dobles, espacios al borde, caracteres invisibles o codificación rota; espacio antes de ? ! ; : en francés y nunca en EN/ES. Imprime los conteos por idioma y nivel.
  - `FAIL` pone el CI en rojo. `KNOWN` es un problema ya listado en `tests/bank_known.json`, esperando el OK de Seba para corregirlo: se informa y no falla (hoy la lista está vacía). `WARN` es para mirar y nunca falla (títulos repetidos, apóstrofo ’ en francés, comillas rectas en Sprint EN, conteos desparejos, respuestas correctas mal repartidas, IDs nuevos sin congelar).
  - IDs nuevos: después de agregar ejercicios, correr `node tests/bank_check.js --freeze` y commitear `tests/bank_ids.json`. Solo agrega IDs, nunca borra ni cambia los que están.
  - Al corregir un problema listado en `tests/bank_known.json`, borrar su línea (el validador avisa si queda una línea que ya no corresponde).
  - En GitHub Actions corre como paso propio («Check the exercise bank») antes de instalar Playwright, y también dentro de `run_all.js`.
- Además, verifica los cambios en Chromium con perfil de tablet táctil cuando sea posible.
- Antes de dar algo por terminado, revisa el checklist de `DEPLOY.md`.

## Idioma

- La interfaz es multilingüe (EN, ES, FR). Los textos nuevos deben incluir los tres idiomas cuando aplique.
- Responde en español con el usuario.
