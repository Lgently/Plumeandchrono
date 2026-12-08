/* Plume & Chrono · js/config.js · 6 de 16 en el orden de carga de index.html.
   Configuración pública del sitio (SITE): kit, AdSense, Supabase, formulario de opiniones. Editar acá al salir en vivo.
   Los archivos de js/ comparten un mismo ámbito global (scripts clásicos, sin build): ver CONTAINMENT.md. */
'use strict';

/* =================== SITE CONFIG (edit when going live) =================== */
/* kit: product page of the PDF Kit per language. ads: AdSense publisher and slot ids.
   supabase: fill url + anonKey to move the weekly ranking from localStorage to a Supabase table (schema below). */
const SITE = {
  kit: { en: '', es: '', fr: '' },
  ads: { client: '', slot: '' },
  supabase: { url: '', anonKey: '' },
  feedbackEmail: 'lifeandgently@gmail.com',
  ranking: false,       // Seba 2026-12-02: ranking hidden for now (header button and the Sprint results block). true shows it again; scores keep being saved on the device meanwhile.
  reading: false,       // Seba 2026-12-08: modo Lectura (Speed Reading) oculto, el proyecto se enfoca en escritura. true lo vuelve a mostrar; el codigo y los bancos de lectura siguen intactos. Vista previa: localStorage pc_reading_preview=1.
  prizesLive: false,     // prizes stay hidden until this is true AND the ranking is live with server-side validation
  feedbackForm: 'https://tally.so/r/jePzJa'   // external feedback + updates form (optional email, two unchecked consent boxes). Empty = mailto to feedbackEmail.
};
/* Reading mode on/off in one place: SITE.reading, or the preview switch for tests/Seba. */
const READING_ON = (() => { try { return !!SITE.reading || localStorage.getItem('pc_reading_preview') === '1'; } catch (e) { return !!SITE.reading; } })();
/* Supabase schema (run once in the SQL editor), then add a row-level policy that allows insert/select to anon
   and CHECK constraints so the server also rejects cheats:
     create table scores (id uuid primary key default gen_random_uuid(), week_id text not null, nick text not null,
       score numeric not null check (score >= 0), wpm int not null check (wpm between 1 and 130),
       acc int not null check (acc between 0 and 100), level text check (level in ('A1','A2','B1','B2','C1')), mod text default 'sprint',
       plang text not null default 'fr' check (plang in ('fr','en','es')), created_at timestamptz default now());
     -- already created the table before the per-language ranking? run: alter table scores add column plang text not null default 'fr' check (plang in ('fr','en','es'));
     create table leads (id uuid primary key default gen_random_uuid(), week_id text, nick text, email text, created_at timestamptz default now());
   Keep `leads` readable only by you (no select policy for anon). */
