# Función de IA del simulacro (sin desplegar)

Recibe `POST {license, itemId, exam, text, uiLang}`, valida la licencia en un KV, llama a la API de Anthropic y devuelve puntaje ESTIMADO, fortalezas, mejoras y texto corregido. No guarda ni registra los textos.

- `grade.mjs`: la función (`handle` se prueba sin red en `tests/ai_worker_test.js`).
- `items.mjs`: las 60 consignas SIN textos modelo (generado por `tools/build_sim_data.js`). El servidor toma la consigna por id.
- `wrangler.toml`: plantilla; el id del KV y la clave se completan al desplegar.

## Licencias
Clave KV `lic:<sha256(código normalizado)>` = `{"remaining": 100}`. El código se normaliza a mayúsculas, solo letras y números. Hoy se cargan a mano:
`wrangler kv key put --binding=LICENSES "lic:<sha256>" '{"remaining":100}'`. Después las crea el webhook de Lemon Squeezy (no construido).
El contador diario usa la clave `day:<hash>:<fecha>` con vencimiento de 2 días. KV no es atómico: dos pedidos simultáneos pueden contar uno solo (error a favor del usuario, aceptado).

## Para encender (solo con OK de Seba)
1. Crear cuenta gratis de Cloudflare y el KV; `wrangler secret put ANTHROPIC_API_KEY` (clave con tope de gasto bajo en el panel de Anthropic).
2. `wrangler deploy` y copiar la URL a `SITE.simAI.url` en `js/config.js`.
3. Actualizar `privacy.html` (borrador en `/mnt/project-files/legales/`) antes de encender.
4. Correr los 20 textos de `/mnt/project-files/simulacro-escritura/ia-prueba/` y revisar el orden de puntajes.
