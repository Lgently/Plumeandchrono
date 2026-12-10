/* Plume & Chrono · js/shell.js · 5 de 16 en el orden de carga de index.html.
   Base de la app: $(), idioma de interfaz (lang, t), glosas de conectores, registro de módulos (Modules, currentMod), busy / setBusy().
   Los archivos de js/ comparten un mismo ámbito global (scripts clásicos, sin build): ver CONTAINMENT.md. */
'use strict';

/* =================== APP SHELL =================== */
const $ = (id) => document.getElementById(id);
const ACCENT_KEYS = PRACTICE.keys, UPPER = PRACTICE.upper, BASE = PRACTICE.base;   // practice-language sheet
const DOUBLE_PUNCT = PRACTICE.doublePunct;
const PL = PRACTICE.htmlLang;               // lang attribute for every practice-language text

let lang = 'en';   // interface in English only for now (Seba 2026-12-10); setLang() and the I18N structure stay ready for more languages
const t = (k) => I18N[lang][k];
/* Connector role shown next to each connector, in the interface language (the bank carries the gloss per language). */
const connGloss = (c) => !c ? '' : (c[lang] || '');

/* Header: the brand mark (#brandMark, static SVG in index.html) is the logo. No character is drawn in the header;
   characters appear only next to the clocks (Sprint coach and Coach() in II and III) and follow practiceChar(). */

/* Module registry. A module is { mount(), unmount(), onLang() } and owns its own state and DOM ids.
   The shell never reads a module's variables; it only calls these three hooks, wrapped in safe(). */
const Modules = {};
let currentMod = 1;

let busy = false;                        // true while any module has a run in progress
function setBusy(b) {
  busy = !!b; const btn = $('boardBtn');
  btn.disabled = busy; btn.title = busy ? t('boardBusy') : '';
  document.querySelectorAll('#levelBar .lvl, #lvlSelect').forEach(b => { b.disabled = busy; b.title = busy ? t('lvlBusy') : ''; });
  document.querySelectorAll('#plangBar [data-pcode]').forEach(b => { b.disabled = busy; b.title = busy ? t('plangBusy') : ''; });
}
