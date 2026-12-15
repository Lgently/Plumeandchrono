/* Plume & Chrono · js/shell.js · 5 de 16 en el orden de carga de index.html.
   Base de la app: $(), idioma de interfaz (lang, t), glosas de conectores, registro de módulos (Modules, currentMod), busy / setBusy().
   Los archivos de js/ comparten un mismo ámbito global (scripts clásicos, sin build): ver CONTAINMENT.md. */
'use strict';

/* =================== APP SHELL =================== */
const $ = (id) => document.getElementById(id);
const ACCENT_KEYS = PRACTICE.keys, UPPER = PRACTICE.upper, BASE = PRACTICE.base;   // practice-language sheet
const DOUBLE_PUNCT = PRACTICE.doublePunct;
const PL = PRACTICE.htmlLang;               // lang attribute for every practice-language text

let lang = (() => { const v = store.get('pc_lang', null); return v === 'es' || v === 'fr' || v === 'en' ? v : 'en'; })();   // English by default; Spanish or French only when chosen
const t = (k) => I18N[lang][k];
/* Connector role shown next to each connector, in the interface language. The bank carries en / es glosses; the French
   interface maps the English gloss (fr is the connector word itself in the French bank, so it is never read here). */
const CONN_GLOSS_FR = { 'addition': 'ajout', 'cause': 'cause', 'concession': 'concession', 'concession (+ subjunctive)': 'concession (+ subjonctif)',
  'conclusion': 'conclusion', 'consequence': 'conséquence', 'consequence or example': 'conséquence ou exemple', 'contrast': 'opposition',
  'confirming or explaining': 'confirmer ou expliquer', 'give an example': 'donner un exemple', 'purpose': 'but', 'purpose (+ subjunctive)': 'but (+ subjonctif)',
  'reinforce': 'renforcement', 'reinforcing an argument': 'renforcer un argument', 'sequence': 'enchaînement', 'changing the topic': 'changer de sujet', 'introduce a topic': 'introduire un sujet' };
const connGloss = (c) => !c ? '' : lang === 'fr' ? (CONN_GLOSS_FR[c.en] || c.en || '') : (c[lang] || '');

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
