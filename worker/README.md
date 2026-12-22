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

---
# Función de licencias de Gumroad (`license.mjs`, sin desplegar)
Valida la clave de licencia de la compra y abre el kit en la app. `POST {key, device}` → 200 ok / 402 reembolsada / 404 inválida / 409 límite de dispositivos / 503 sin conexión con Gumroad. No guarda email ni nombre; solo `act:<sha256(clave)>` con los ids de dispositivo.
- Prueba sin red: `node tests/license_worker_test.js`.
- Para encender (solo con OK de Seba): `wrangler kv namespace create ACTIVATIONS` (pegar el id en `license.wrangler.toml`), `wrangler deploy -c license.wrangler.toml --var 'GUMROAD_PRODUCTS:{"<product_id>":"en-A1A2"}'`, copiar la URL a `SITE.licenseEndpoint` en `js/config.js`, y probar con una compra de prueba. El product_id sale de Gumroad (Contenido > Insertar > Clave de licencia). Los ids de producto no van en el repo.
- Gumroad no desactiva sola la clave al reembolsar: la función revisa `refunded` y `chargebacked` en cada comprobación.
