/* Plume & Chrono · js/shell.js · 4 de 17 en el orden de carga de index.html.
   Base de la app: $(), idioma de interfaz (lang, t), glosas de conectores, registro de módulos (Modules, currentMod), busy / setBusy().
   Los archivos de js/ comparten un mismo ámbito global (scripts clásicos, sin build): ver CONTAINMENT.md. */
'use strict';

/* =================== APP SHELL =================== */
const $ = (id) => document.getElementById(id);
const ACCENT_KEYS = PRACTICE.keys, UPPER = PRACTICE.upper, BASE = PRACTICE.base;   // practice-language sheet
const DOUBLE_PUNCT = PRACTICE.doublePunct;
const PL = PRACTICE.htmlLang;               // lang attribute for every practice-language text

/* Interface language: ?lang= from the landing wins and is remembered; else the saved choice; else the browser language; else English. */
let lang = (() => {
  const ok = (v) => (v === 'es' || v === 'fr' || v === 'en') ? v : null;
  let q = null; try { q = ok((new URLSearchParams(location.search).get('lang') || '').toLowerCase().slice(0, 2)); } catch (e) { q = null; }
  if (q) { store.set('pc_lang', q); return q; }
  const saved = ok(store.get('pc_lang', null)); if (saved) return saved;
  return ok(((navigator.language || navigator.languages && navigator.languages[0] || 'en') + '').toLowerCase().slice(0, 2)) || 'en';
})();
const t = (k) => I18N[lang][k];
/* Connector role shown next to each connector, in the interface language. The bank carries en / es glosses; the French
   interface maps the English gloss (fr is the connector word itself in the French bank, so it is never read here). */
const CONN_GLOSS_FR = { 'addition': 'ajout', 'cause': 'cause', 'concession': 'concession', 'concession (+ subjunctive)': 'concession (+ subjonctif)',
  'conclusion': 'conclusion', 'consequence': 'conséquence', 'consequence or example': 'conséquence ou exemple', 'contrast': 'opposition',
  'confirming or explaining': 'confirmer ou expliquer', 'give an example': 'donner un exemple', 'purpose': 'but', 'purpose (+ subjunctive)': 'but (+ subjonctif)',
  'reinforce': 'renforcement', 'reinforcing an argument': 'renforcer un argument', 'sequence': 'enchaînement', 'changing the topic': 'changer de sujet', 'introduce a topic': 'introduire un sujet' };
const connGloss = (c) => !c ? '' : lang === 'fr' ? (CONN_GLOSS_FR[c.en] || c.en || '') : (c[lang] || '');

/* Header: the brand mark (#brandMark, static SVG in index.html) is the logo. There are no characters in the app. */

/* Module registry. A module is { mount(), unmount(), onLang() } and owns its own state and DOM ids.
   The shell never reads a module's variables; it only calls these three hooks, wrapped in safe(). */
const Modules = {};
let currentMod = 1;

let busy = false;                        // true while any module has a run in progress
function setBusy(b) {
  if (b && !busy) safe(() => Stars.start());   // a run begins (js/stars.js counts it; nothing while SITE.stars.endpoint is empty)
  busy = !!b; const btn = $('boardBtn');
  btn.disabled = busy; btn.title = busy ? t('boardBusy') : '';
  document.querySelectorAll('#levelBar .lvl, #lvlSelect').forEach(b => { b.disabled = busy; b.title = busy ? t('lvlBusy') : ''; });
  document.querySelectorAll('#plangBar [data-pcode]').forEach(b => { b.disabled = busy; b.title = busy ? t('plangBusy') : ''; });
}
