/* Plume & Chrono · js/config.js · 5 de 17 en el orden de carga de index.html.
   Configuración pública del sitio (SITE): kit, AdSense, Supabase, formulario de opiniones. Editar acá al salir en vivo.
   Los archivos de js/ comparten un mismo ámbito global (scripts clásicos, sin build): ver CONTAINMENT.md. */
'use strict';

/* =================== SITE CONFIG (edit when going live) =================== */
/* kit: product page of the PDF Kit per language. ads: AdSense publisher and slot ids.
   supabase: fill url + anonKey to move the weekly ranking from localStorage to a Supabase table (schema below). */
const SITE = {
  kit: { en: '', es: '', fr: '' },
  kitCatalog: 'https://plume.lifeandgently.com/kits/',   // catalogo de kits: la pantalla de resultados lo ofrece mientras SITE.kit esta vacio. Vacio = vuelve el aviso viejo.
  kitCodes: {},         // capa del kit: { 'en-A1A2': ['<sha256 del código normalizado>'] }. Vacío = sin formulario de código (el kit no está a la venta). Ver js/kit.js.
  supportUrl: 'https://gentlelife4.gumroad.com/l/ohftvo',   // aporte libre (Gumroad, pagar lo que quieras, minimo 5 CAD). Vacio = el aviso no se muestra.
  ads: { client: 'ca-pub-8756015163065703', slot: '7435203975' },
  supabase: { url: '', anonKey: '' },
  feedbackEmail: 'support@lifeandgently.com',
  ranking: false,       // Seba 2026-12-02: ranking hidden for now (header button and the Sprint results block). true shows it again; scores keep being saved on the device meanwhile.
  reading: false,       // Seba 2026-12-10: Speed Reading (mode III) hidden for now; the project focuses on writing. true shows it again. Preview without publishing: localStorage pc_reading = 1.
  aiPitch: false,       // Seba 2026-12-10: AI-DEPENDENT line at the end of the Free-connectors feedback (m2freeAi: 'the kit includes AI correction'). Turn ON only when the AI correction is live.
  simulacro: true,       // Seba 2026-12-24: writing exam simulation (tab IV) visible to everybody. Without a kit the tab explains how to open it; a kit key (pc_kit, English edition) opens it. false = tab hidden.
  licenseEndpoint: 'https://plume-license.lifeandgently.workers.dev/',   // Seba 2026-12-21: URL of the license function (worker/license.mjs, Cloudflare). Empty = kit codes of kitCodes; with a URL the kit opens with the Gumroad license key from the purchase email. Not public until the function is deployed.
  simAI: { url: 'https://plume-ai-correct.lifeandgently.workers.dev/' },   // AI correction of the exam simulation: same function as writeAI (worker/correct.mjs), opened with the kit key. Empty = off, shows 'coming soon'.
  writeAI: { url: 'https://plume-ai-correct.lifeandgently.workers.dev/' },  // AI correction of Written Expression (English, every level, kit open): URL of the Cloudflare function (worker/correct.mjs). Empty = off, nothing is shown.
  stars: { endpoint: 'https://plume-stars.lifeandgently.workers.dev/', quiz: { en: 'https://tally.so/r/yXxAjW', es: 'https://tally.so/r/Dq5OAp', fr: 'https://tally.so/r/GeLEqz' } },   // Stars after an exercise (js/stars.js). endpoint: URL of the counter (worker/stars.mjs, Cloudflare); empty = off, nothing is shown or sent. quiz: Tally link (https://tally.so/r/...) per interface language; empty = after the vote only a thank-you. Private trial: ?stars=1.
  prizesLive: false,     // prizes stay hidden until this is true AND the ranking is live with server-side validation
  feedbackForm: 'https://tally.so/r/jePzJa'   // external feedback + updates form (optional email, two unchecked consent boxes). Empty = mailto to feedbackEmail.
};
/* Supabase schema (run once in the SQL editor), then add a row-level policy that allows insert/select to anon
   and CHECK constraints so the server also rejects cheats:
     create table scores (id uuid primary key default gen_random_uuid(), week_id text not null, nick text not null,
       score numeric not null check (score >= 0), wpm int not null check (wpm between 1 and 130),
       acc int not null check (acc between 0 and 100), level text check (level in ('A1','A2','B1','B2','C1')), mod text default 'sprint',
       plang text not null default 'fr' check (plang in ('fr','en','es')), created_at timestamptz default now());
     -- already created the table before the per-language ranking? run: alter table scores add column plang text not null default 'fr' check (plang in ('fr','en','es'));
     create table leads (id uuid primary key default gen_random_uuid(), week_id text, nick text, email text, created_at timestamptz default now());
   Keep `leads` readable only by you (no select policy for anon). */
