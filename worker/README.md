# Función de IA del simulacro (sin desplegar)

Recibe `POST {license, itemId, exam, text, uiLang}`, valida la licencia en un KV, llama a la API de Anthropic y devuelve puntaje ESTIMADO, fortalezas, mejoras y texto corregido. No guarda ni registra los textos.

- `grade.mjs`: la función (`handle` se prueba sin red en `tests/ai_worker_test.js`).
- `items.mjs`: las 60 consignas SIN textos modelo (generado por `tools/build_sim_data.js`). El servidor toma la consigna por id.
- `wrangler.toml`: plantilla; el id del KV y la clave se completan al desplegar.

## Licencias
Clave KV `lic:<sha256(código normalizado)>` = `{"remaining": 100}`. El código se normaliza a mayúsculas, solo letras y números. Hoy se cargan a mano:
`wrangler kv key put --binding=LICENSES "lic:<sha256>" '{"remaining":100}'`. Después las crea el webhook de Lemon Squeezy (no construido).
El contador por clave usa `used:<hash>`, sin vencimiento. KV no es atómico: dos pedidos simultáneos pueden contar uno solo (error a favor del usuario, aceptado).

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

---
# Corrección con IA de Expresión escrita (`correct.mjs`, desplegada como `plume-ai-correct` el 2026-12-27)
`POST {key, itemId, text, lang}`; en tema libre, `{key, itemId: "own", tone, level, text, lang}`. `lang` (`es`, `en`, `fr`) es el idioma de las explicaciones. Devuelve `{good, errors: [{original, fix, why, at}], unfinished, missed, suggestions, task_check, corrected, left}` o `{error}`. No guarda ni registra textos.
- `correct-prompt.mjs`: el prompt universal 1.8 (A1-C2), probado el 2026-12-27. `promptFor(lang)` arma las versiones en inglés y en francés a partir del mismo texto. No editar sin volver a probarlo.
- `write-items.mjs`: consignas de inglés (todos los niveles) con nivel y tono. Si cambian en `exercises.js`: `node tools/build_write_items.js` (la prueba avisa si quedó viejo).
- Tono: `formal | semiformal | informal | none`.
- KV `CORRECT_KV`: `ok:<hash de la clave>` (1 día), `used:<hash>` (sin vencimiento: 500 correcciones por clave, `KEY_TOTAL`). No hay freno diario general. KV no es atómico: el tope es aproximado, así que el tope de gasto real es el de la cuenta de Anthropic.
- Prueba sin red: `node tests/correct_worker_test.js`.
- `correct.bundle.mjs`: todo en un solo archivo para pegar en el editor de Cloudflare. Se genera con `node tools/build_worker_bundle.js` después de tocar cualquiera de los otros.
- Para encender desde el panel: Worker `plume-ai-correct` con ese archivo, KV `CORRECT_KV`, secreto `ANTHROPIC_API_KEY` y variables `GUMROAD_PRODUCTS` (igual que en `plume-license`), `ALLOWED_ORIGIN`, `MODEL`, `KEY_TOTAL`.
- Para encender por consola (solo con OK de Seba): `wrangler kv namespace create CORRECT_KV` (pegar el id en `correct.wrangler.toml`), `wrangler secret put ANTHROPIC_API_KEY -c correct.wrangler.toml`, `wrangler deploy -c correct.wrangler.toml --var 'GUMROAD_PRODUCTS:{"<product_id>":"en-A1A2"}'`, copiar la URL a `SITE.writeAI.url` en `js/config.js` y probar con una clave real.

---
# Contador de estrellas (`stars.mjs`, desplegado como `plume-stars`)
Recibe de `js/stars.js` el nombre de un evento y suma uno a su contador del día (hora de Winnipeg). Eventos: `start` y `done` (ejercicios empezados y terminados), `seen` (vio las estrellas), `star1` a `star5`, `yes` y `no`. No guarda IP, dispositivo ni textos. Cualquiera que copie el pedido podría inflar los números: sirven para ver tendencia, no como dato exacto.
- Prueba sin red: `node tests/stars_worker_test.js`.
- Creado el 2027-01-01 (Workers Logs apagados). Para apagar las estrellas: dejar vacío `SITE.stars.endpoint`. Para rehacerlo, en el panel de Cloudflare: crear la base D1 `plume-stars` y correr en su consola `CREATE TABLE counts (day TEXT NOT NULL, event TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (day, event));`. Crear el Worker `plume-stars`, pegar `stars.mjs`, enlazar la base con el nombre `DB` y poner la variable `ALLOWED_ORIGIN` = `https://app.lifeandgently.com`. Copiar la URL a `SITE.stars.endpoint` en `js/config.js`.
- Lectura por día, en la consola de D1:
  `SELECT day, SUM(CASE WHEN event='start' THEN n ELSE 0 END) empezados, SUM(CASE WHEN event='done' THEN n ELSE 0 END) terminados, SUM(CASE WHEN event='seen' THEN n ELSE 0 END) vieron, SUM(CASE WHEN event LIKE 'star%' AND event<>'start' THEN n ELSE 0 END) votos, ROUND(1.0*SUM(CASE event WHEN 'star1' THEN n WHEN 'star2' THEN 2*n WHEN 'star3' THEN 3*n WHEN 'star4' THEN 4*n WHEN 'star5' THEN 5*n ELSE 0 END)/NULLIF(SUM(CASE WHEN event LIKE 'star%' AND event<>'start' THEN n ELSE 0 END),0),2) promedio, SUM(CASE WHEN event='yes' THEN n ELSE 0 END) si, SUM(CASE WHEN event='no' THEN n ELSE 0 END) no_gracias FROM counts GROUP BY day ORDER BY day DESC;`
