/* Plume & Chrono · worker/stars.mjs · Funcion de Cloudflare (Workers) que cuenta las estrellas y los toques Si / No de la app (js/stars.js).
   NO se despliega desde GitHub Pages: se pega aparte en Cloudflare (ver worker/README.md).
   POST con el nombre del evento como texto -> 204. Suma uno al contador de ese evento en ese dia (hora de Winnipeg). Nada mas:
   no guarda ni registra IP, dispositivo, identificador, nivel ni texto, y no hay una fila por persona.
   Entorno: DB (base D1), ALLOWED_ORIGIN. */
export const EVENTS = ['start', 'done', 'seen', 'star1', 'star2', 'star3', 'star4', 'star5', 'yes', 'no'];
const day = (d) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Winnipeg', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);

export async function handle(request, env, now) {
  const origin = env.ALLOWED_ORIGIN || 'https://app.lifeandgently.com', reply = (s) => new Response(null, { status: s, headers: { 'access-control-allow-origin': origin, vary: 'origin' } });
  if (request.method !== 'POST') return reply(405);
  if (request.headers.get('origin') !== origin) return reply(403);
  if (Number(request.headers.get('content-length')) > 10) return reply(413);
  const e = await request.text(); if (EVENTS.indexOf(e) === -1) return reply(400);
  try {
    await env.DB.prepare('INSERT INTO counts (day, event, n) VALUES (?1, ?2, 1) ON CONFLICT (day, event) DO UPDATE SET n = n + 1').bind(day(now || new Date()), e).run();
  } catch (err) { return reply(503); }
  return reply(204);
}

export default { fetch: (request, env) => handle(request, env) };
