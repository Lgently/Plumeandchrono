# Propuesta: selector de situaciones en Expresión escrita (capa del kit)
Fecha: 2026-12-15. Solo propuesta, sin código. Base: main 2701dd4 (v=20261214a) y rama claude/kit-desbloqueo (js/kit.js).

## Decisión de Seba
Las situaciones siguen saliendo al azar para todos; quien tiene el código del kit además puede ELEGIR. Nada gratuito se quita.

## Qué hay hoy (verificado)
- `loadScenario()` (js/mod-writing.js) sortea dentro de `Levels.pool('improv')` y evita repetir la última (`pc_imp_last`). La situación se ve solo después de «Empezar planificación».
- Cambiar el selector «Nivel» recarga una situación; «Reiniciar» no. No existe botón «Otra situación» (`m2next` sin uso).
- Banco EN: 20 A1 + 20 A2 (tono: neutral / informal / formal, ya con etiqueta). El banco tiene `theme` (p. ej. Introductions, Food) pero la app no lo muestra, y no tiene título; el título nuevo no sustituye al tema.
- Kit: `Kit.edition('en', lvl)` da 'en-A1A2'; `Kit.has(ed)` dice si el código está cargado.

## Cómo funciona
1. Nueva fila en la pantalla previa, bajo «Conectores»: **Situación: [Al azar] [Elegir]**. Solo se muestra con `Kit.has('en-A1A2')`. Sin kit no aparece nada (ni candado ni aviso de compra, según el criterio de Seba).
2. «Al azar» = comportamiento actual (por defecto, también con kit).
3. «Elegir» muestra una lista de UN nivel, con dos pestañas A1 | A2 dentro del selector. Abre en el nivel activo; si el nivel activo es «Todos» o B1+, abre en A1. No hay lista de 40 mezclada (decisión de Seba 2026-12-15). Cada fila: título corto, chip de tono, tipo (carta/opinión), marca «hecha» (local, `pc_sim_done`-style, por id). Tocar una fila la fija; el botón «Empezar planificación» queda igual.
4. La elección vale para el próximo ejercicio; al terminar vuelve a «Al azar» salvo que se deje «Elegir» activo (se guarda el modo, no la situación).
5. Los conectores (Sorpresa / Elegir / Libre) siguen independientes.
6. Si cambia el nivel y la situación elegida ya no está en el pool, se sortea otra.
7. Interfaz en ES/EN/FR: los títulos se muestran en el idioma de la interfaz; la situación sigue en inglés.

## Pantalla (esquema, 412 px)
```
Conectores:   [Sorpresa] [Elegir] [Libre]
Situación:    [Al azar]  [Elegir]          <- solo con kit
┌ A1 · Elige una situación ───────────────┐
│ ○ Conocer a un amigo nuevo   informal ✓ │
│ ○ Cocinar o salir a comer    neutral    │
│ ● Mi trabajo y mi horario    neutral    │
│ …                                       │
└─────────────────────────────────────────┘
[Empezar planificación]
```
Sin kit: la pantalla actual, sin cambios. Con kit y «Al azar»: la fila de Situación visible, lista cerrada.

## Efecto en el PDF
Cada «Practícalo en Plume & Chrono» puede nombrar la situación por su título exacto (tabla abajo). Con la decisión «PDF primero» (selector después), la línea genérica sigue valiendo hasta que salga la capa.

## Cambios técnicos previstos (para cuando haya OK)
- Títulos: `Bank` sin tocar IDs (congelados); mapa `PC_SIT_TITLES[id] = {en,es,fr}` en un archivo de datos de la capa del kit (tools/build_kit_data.js lo generaría).
- UI: bloque nuevo en js/mod-writing.js + CSS; `loadScenario(id)` opcional.
- Pruebas: test nuevo (40 ids con título en 3 idiomas, selector oculto sin kit, pool por nivel, elección respetada) en run_all + validador del banco.
- Depende de que `claude/kit-desbloqueo` se fusione primero.

## Decisiones abiertas para Seba
1. RESUELTA (Seba 2026-12-15): sin kit el control no se muestra.
2. RESUELTA (Seba 2026-12-15): sin lista «Todos»; se elige nivel A1 o A2. Alcance recomendado: solo dentro del selector. Quitar «Todos» de TODA la app afectaría a quien no tiene kit y a B1-C1, y sería un cambio aparte.
3. RESUELTA (Seba 2026-12-15): sí, marca «hecha» local por id.

## 40 títulos para auditar (ES / EN / FR)
Reglas: máximo 4-5 palabras, sin comillas curvas; ’ solo en EN/FR.

### A1
| ID | Tono | EN | ES | FR | Actividad del kit |
|---|---|---|---|---|---|
| en_a1_01 | informal | Meeting a new friend | Conocer a un amigo nuevo | Faire connaissance | M1-A1, M1-A2 |
| en_a1_02 | neutral | Cooking or eating out | Cocinar o salir a comer | Cuisiner ou sortir | M2-A3 |
| en_a1_03 | neutral | My job and schedule | Mi trabajo y mi horario | Mon travail et mes horaires | M2-A4 |
| en_a1_04 | neutral | My favourite season | Mi estación favorita | Ma saison préférée | |
| en_a1_05 | informal | My home | Mi casa | Mon logement | M1-A3 |
| en_a1_06 | neutral | Missing English class | Faltar a clase de inglés | Absent du cours d’anglais | M3-A2 (reserva) |
| en_a1_07 | neutral | My favourite dish | Mi plato favorito | Mon plat préféré | M2-A3 |
| en_a1_08 | informal | A holiday postcard | Una postal de vacaciones | Une carte postale de vacances | |
| en_a1_09 | informal | A normal day | Un día normal | Une journée normale | M2-A1, M2-A2 |
| en_a1_10 | neutral | Bus, car or bike | Bus, auto o bici | Bus, voiture ou vélo | M2-A3 |
| en_a1_11 | informal | Shopping list | Lista de compras | Liste de courses | M3-A1 (reserva) |
| en_a1_12 | neutral | A new neighbour | Un vecino nuevo | Un nouveau voisin | M1-A4 |
| en_a1_13 | neutral | My weekends | Mis fines de semana | Mes week-ends | M1-A2, M2-A2 |
| en_a1_14 | informal | Birthday invitation | Invitación de cumpleaños | Invitation d’anniversaire | M6-A1 |
| en_a1_15 | neutral | Pets | Mascotas | Animaux de compagnie | |
| en_a1_16 | informal | Thanking a friend | Agradecer a un amigo | Remercier un ami | |
| en_a1_17 | neutral | City or countryside | Ciudad o campo | Ville ou campagne | M5-A1 |
| en_a1_18 | neutral | Joining a new class | Un curso nuevo | Un nouveau cours | M1-A1 |
| en_a1_19 | neutral | My mornings | Mis mañanas | Mes matins | M2-A1 |
| en_a1_20 | informal | Weather and clothes | Clima y ropa | Météo et vêtements | |

### A2
| ID | Tono | EN | ES | FR | Actividad del kit |
|---|---|---|---|---|---|
| en_a2_01 | neutral | Inviting a colleague | Invitar a un colega | Inviter un collègue | M6-A1 |
| en_a2_02 | informal | Looking for a roommate | Buscar compañero de casa | Chercher un colocataire | |
| en_a2_03 | neutral | Big city or small town | Ciudad grande o pueblo | Grande ville ou village | M5-A1 |
| en_a2_04 | formal | Asking for a visit | Pedir una visita | Demander une visite | M6-A2 |
| en_a2_05 | neutral | Noisy neighbours | Vecinos ruidosos | Voisins bruyants | M4-A3 |
| en_a2_06 | neutral | Home or office | Casa u oficina | Maison ou bureau | M5-A2 |
| en_a2_07 | informal | First day in a new city | Primer día en ciudad nueva | Premier jour dans une nouvelle ville | M4-A1 |
| en_a2_08 | formal | Damaged order | Pedido dañado | Commande endommagée | M4-A4 |
| en_a2_09 | neutral | Cooking at home | Cocinar en casa | Cuisiner à la maison | |
| en_a2_10 | neutral | Declining a dinner | Rechazar una cena | Refuser un dîner | M4-A2 |
| en_a2_11 | neutral | Improving my city | Mejorar mi ciudad | Améliorer ma ville | |
| en_a2_12 | formal | English course enquiry | Consulta por un curso | Renseignements sur un cours | M3-A3 |
| en_a2_13 | neutral | Book or movie | Libro o película | Livre ou film | M5-A3 |
| en_a2_14 | informal | Back from a trip | De vuelta de un viaje | De retour de voyage | M4-A1 |
| en_a2_15 | formal | Offering to volunteer | Ofrecerme de voluntario | Proposer du bénévolat | |
| en_a2_16 | neutral | Children and screens | Niños y pantallas | Enfants et écrans | |
| en_a2_17 | formal | Cancelling an appointment | Cancelar una cita | Annuler un rendez-vous | M4-A2, M6-A2 |
| en_a2_18 | formal | Late for work | Llegar tarde al trabajo | En retard au travail | M3-A2 |
| en_a2_19 | neutral | Daily exercise | Ejercicio diario | Exercice quotidien | |
| en_a2_20 | formal | Heating problem | Problema de calefacción | Problème de chauffage | M4-A3, M4-A4 |

Notas para el auditor: (a) tono tomado del banco actual; (b) en_a2_01 y en_a2_02 invierten lo que uno esperaría («invitar a un colega» es neutral, «compañero de casa» es informal): confirmar contra el banco; (c) FR: «Je cherche un colocataire» es la única forma con sujeto, por naturalidad; unificar si se prefiere; (d) los títulos de A1 sin actividad del kit (04, 08, 15, 16, 20) quedan solo para práctica libre.

## Auditoría externa de títulos (2026-12-15): aplicada
Aplicados: a1_06 ES, a1_08 FR, a1_18 EN, a2_02 ES/FR, a2_07 ES, a2_18 ES.
Con ajuste mío: a2_02 ES queda «Buscar compañero de casa» (no «piso», que es de España). a2_07 FR queda «Premier jour dans une nouvelle ville» (6 palabras, excepción al tope de 5): la versión corta «dans une ville» pierde «nueva». Pendiente de confirmar por Seba.
