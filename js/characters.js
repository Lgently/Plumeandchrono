/* Plume & Chrono · js/characters.js · 4 de 16 en el orden de carga de index.html.
   Personajes SVG (mimo, prócer, cronista): CHAR_PARTS, charSVG(), mimeSVG().
   Los archivos de js/ comparten un mismo ámbito global (scripts clásicos, sin build): ver CONTAINMENT.md. */
'use strict';

/* =================== CHARACTERS (pure SVG, ink strokes) ===================
   One character per PRACTICE language (PC_BANK.active), never per interface language (pc_lang):
   en = a powdered-wig statesman. The mime (fr) and the chronicler (es) were removed with those languages (2026-12-10, see git history, commit 82f2b07).
   Every character shares the same skeleton: viewBox 0 0 64 64, stroke currentColor, the same .ring, the same face and the
   same state layers (.st-calm, .st-typing, .st-critical, .st-victory). Only the costume layers change.
   Preview without changing the bank: add ?char=en to the address (it changes the drawing only). */
const CHAR_IDS = ['en'];
function practiceChar() {
  let q = null;
  try { q = new URLSearchParams(location.search).get('char'); } catch (e) { q = null; }
  if (CHAR_IDS.includes(q)) return q;
  return CHAR_IDS.includes(PRACTICE.char) ? PRACTICE.char : 'en';   // from the practice-language sheet
}
const PAPER_FILL = '#FFFDF9';
/* The three faces are traced from the reference drawing Seba supplied (2026-11-29): same round head, same features,
   only the costume changes. Head circle: centre (32,35), r 17.5. The costume layer ("top") is a single filled path
   (even-odd, so the strand highlights are holes); "calm" is the traced face. */
const FACE_NOSE = `<path d="M30.99 34.7 31.23 34.64 31.39 34.86 30.85 37.21 30.83 38.15 31.07 38.54 31.54 38.85 32.17 38.99 32.96 38.91 33.13 39.1 32.96 39.4 32.64 39.5 31.86 39.49 31.07 39.28 30.6 38.89 30.24 38.31 30.24 37.21 30.92 34.79Z" fill="currentColor" fill-rule="evenodd" stroke="none"/>`;
const FACE_CALM = `<path d="M24.48 29.05 25.74 29 25.99 29.21 25.99 29.52 25.89 29.7 24.64 29.81 23.7 30.11 21.81 31.35 21.47 31.25 21.41 30.93 21.97 30.23 23.07 29.47 24.33 29.09ZM37.78 29.05 37.98 28.96 39.08 29.01 40.63 29.52 41.28 29.92 42.08 30.62 42.19 30.93 42.08 31.25 41.9 31.34 41.59 31.3 40.8 30.59 39.55 29.94 37.82 29.75 37.62 29.52 37.67 29.21ZM23.84 32.66 24.64 32.55 25.27 32.75 25.65 33.13 25.95 33.76 26.05 34.54 25.93 35.33 25.58 35.91 25.11 36.32 24.48 36.49 23.85 36.35 23.38 35.93 23.03 35.33 22.9 34.54 23.01 33.76 23.19 33.29 23.7 32.74ZM38.63 32.66 39.08 32.55 39.86 32.64 40.35 32.98 40.65 33.46 40.86 34.23 40.84 35.02 40.56 35.64 40.18 36.12 39.55 36.46 38.92 36.46 38.37 36.11 37.91 35.49 37.73 34.7 37.79 33.76 38.08 33.13 38.61 32.68ZM24.71 33.29 24.95 33.16 25.27 33.25 25.42 33.6 25.35 33.92 25.11 34.08 24.8 34.02 24.58 33.76 24.64 33.39ZM39.51 33.29 39.71 33.18 40.02 33.19 40.25 33.45 40.25 33.76 40.02 34.03 39.71 34.04 39.42 33.76 39.43 33.45ZM26.61 41.92 26.84 41.8 27.15 41.88 28.25 42.58 29.5 43.08 31.54 43.39 32.64 43.37 34.37 43.09 35.63 42.58 36.88 41.81 37.2 41.92 37.28 42.24 37.04 42.56 36.57 42.89 34.84 43.7 33.59 44.01 31.7 44.15 30.13 44 28.09 43.35 26.84 42.58 26.64 42.39 26.54 42.08ZM30.58 45.22 32.02 45.44 33.43 45.18 33.59 45.39 32.96 45.75 32.02 45.87 31.07 45.73 30.6 45.55 30.45 45.34Z" fill="currentColor" fill-rule="evenodd" stroke="none"/>`;
const CHAR_PARTS = {
  en: {
    label: 'Statesman',
    back: '',
    collar: `<path d="M17 62 L25.4 55 M47 62 L38.6 55" stroke-width="1"/>
    <path d="M27.6 55.6 q4.4 2.6 8.8 0" stroke-width="1"/>`,
    top: `<path d="M27.3 11.81 29.1 11.9 30 12.08 32.11 12.89 33.31 12.38 35.42 11.89 37.37 11.81 39.78 12.22 41.74 12.96 43.69 14.05 45.95 15.94 47.48 17.68 48.55 19.34 49.61 21.59 50.35 24.15 50.73 26.56 51.82 26.35 52.87 26.53 54.07 27.31 54.73 28.21 55.03 28.97 55.14 30.47 54.86 31.67 54.19 32.73 55.6 33.78 56.08 34.53 56.37 35.59 56.37 36.64 56.09 37.69 55.79 38.3 55.13 39.13 53.77 40.45 52.42 41.5 51.52 41.92 50.2 42.21 48.96 42.09 48.36 41.79 48.21 41.8 48.06 42.25 47.75 42.27 47.4 42.06 47.61 41.3 46.84 40.1 46.47 38.75 46.51 37.39 47.1 35.74 45.76 34.68 44.99 33.33 44.81 32.43 44.8 30.32 44.66 29.27 44.2 27.76 43.72 26.86 42.64 25.5 41.43 24.55 40.23 23.96 38.12 23.57 36.32 23.65 33.31 24.64 32.11 24.87 31.2 24.79 27.59 23.65 26.39 23.56 25.18 23.64 23.53 24.1 21.87 25.12 21.04 25.96 20.49 26.71 19.71 28.51 19.46 29.87 19.52 32.13 19.33 33.18 18.76 34.38 17.69 35.59 18.32 37.24 18.44 38.3 18.3 39.35 17.68 40.7 16.62 41.76 16.78 42.21 16.46 42.41 16.16 42.54 15.85 42 14.56 42.21 13.75 42.07 13 41.77 11.49 40.73 9.49 38.75 8.75 37.39 8.58 36.64 8.56 35.74 8.76 34.83 9.16 34.08 9.68 33.47 10.67 32.73 10.09 31.67 9.79 30.47 9.83 29.27 10.37 27.91 10.89 27.3 12.09 26.53 13 26.35 14.05 26.49 14.13 26.41 14.6 23.25 15.54 20.54 16.3 19.03 17.31 17.53 19.01 15.67 20.37 14.51 22.78 13 25.33 12.09 27.29 11.81ZM37.34 14.82 35.94 16.93 35.11 19.19 35.11 18.67 35.72 16.88 36.32 15.86 37.22 14.92ZM23.7 15.87 24.01 15.87 25.48 16.61 26.85 17.83 28.19 19.98 28.95 22.19 28.95 22.85 28.32 20.69 27.73 19.49 26.92 18.28 25.48 16.84 24.58 16.22 23.83 15.9ZM42.19 17.53 42.62 17.53 41.59 17.91 40.83 18.35 39.11 19.94 38.35 21.14 37.78 22.65 37.63 22.65 37.67 22.35 37.96 21.29 38.86 19.79 39.72 18.88 40.78 18.13 42.19 17.55ZM22.27 19.03 23.38 19.48 24.58 20.52 25.48 21.81 25.79 22.45 25.79 22.72 24.97 21.29 24.22 20.39 23.23 19.57 22.48 19.05 22.32 19.06ZM18.84 21.74 20.22 21.73 21.42 22.04 22.63 22.95 22.97 23.4 22.97 23.55 22.78 23.57 22.02 22.7 20.97 22.1 19.77 21.8 18.86 21.76ZM43.98 22.04 45.5 22.03 45.95 22.16 45.95 22.25 45.05 22.19 43.54 22.38 42.79 22.74 41.62 23.7 41.43 23.73 42.49 22.63 43.35 22.19 43.84 22.1ZM12.39 28.67 12.55 28.67 12 29.27 11.41 30.62 11.34 32.34 11.17 31.83 11.19 30.72 11.62 29.57 12.24 28.78ZM52.7 29.87 53.19 30.77 53.34 31.98 53.18 32.73 52.99 32.88 53.09 31.52 52.7 30.02ZM50.67 42.51 51.82 42.47 52.25 42.66 52.6 43.11 52.56 46.12 52.31 47.32 51.94 47.78 51.52 47.97 50.46 47.82 48.66 47.05 48.54 47.17 49.11 48.09 49.45 49.13 49.51 50.33 49.28 52.89 49.67 54.25 50.4 55.3 50.16 55.64 48.36 55.64 47 55.33 45.95 54.89 44.9 54.12 43.98 53.04 43.52 52.14 43.2 50.78 43.19 49.28 43.09 49.22 42.64 49.5 42.42 48.98 44.07 47.47 45.39 45.97 46.16 44.77 47.15 42.76 47.77 43.11 47.54 43.56 47.6 43.68 49.11 42.9 50.61 42.52ZM45.19 47.32 45.12 49.13 45.4 50.48 45.71 51.24 45.65 51.36 45.2 50.43 44.9 49.09 44.89 47.93 45.1 47.47Z" fill="currentColor" fill-rule="evenodd" stroke="none"/>`,
    marks: ''
  },
};

function charSVG(uid, who) {
  const c = CHAR_PARTS[who] || CHAR_PARTS.en;
  const id = CHAR_PARTS[who] ? who : 'en';
  return `
<svg class="mime" data-char="${id}" data-state="calm" viewBox="0 0 64 64" width="100%" height="100%" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="${c.label}">
  <clipPath id="clip-${uid}"><circle cx="32" cy="32" r="29.9"/></clipPath>
  <circle class="ring" cx="32" cy="32" r="30.6" stroke-width="1.3"/>
  <circle cx="32" cy="32" r="28.6" stroke-width=".5" stroke-dasharray=".6 1.6"/>
  <g clip-path="url(#clip-${uid})">
    <g class="ch-back">${c.back}</g>
    <g class="ch-collar">${c.collar}</g>
    <!-- head (shared) -->
    <circle cx="32" cy="35" r="17.5" stroke-width=".85" fill="${PAPER_FILL}"/>
    <g class="ch-marks">${c.marks}</g>
    <g class="ch-top">${c.top}</g>
    ${FACE_NOSE}

    <!-- 1 · calm (traced face) -->
    <g class="st st-calm">${FACE_CALM}</g>
    <!-- 2 · typing (focused, eyes down) -->
    <g class="st st-typing" stroke-width=".85">
      <path d="M23.8 29.8 l7 1.8 M40.2 29.8 l-7 1.8"/>
      <path d="M24.4 34.4 h6 M33.6 34.4 h6" stroke-width=".7"/>
      <circle cx="27.4" cy="36.4" r="1.3" fill="currentColor" stroke="none"/>
      <circle cx="36.6" cy="36.4" r="1.3" fill="currentColor" stroke="none"/>
      <path d="M29 43.6 h6"/>
    </g>
    <!-- 3 · critical (wide eyes, O mouth) -->
    <g class="st st-critical" stroke-width=".85">
      <path d="M23 27.6 q3.8 -2.8 7.6 -.4 M33.4 27.2 q3.8 -2.4 7.6 .6"/>
      <circle cx="26.6" cy="34.4" r="2.8"/><circle cx="37.4" cy="34.4" r="2.8"/>
      <circle cx="26.6" cy="34.6" r="1.1" fill="currentColor" stroke="none"/>
      <circle cx="37.4" cy="34.6" r="1.1" fill="currentColor" stroke="none"/>
      <ellipse cx="32" cy="44.6" rx="2.2" ry="2.9"/>
    </g>
    <!-- 4 · victory (^ ^ and wide smile) -->
    <g class="st st-victory" stroke-width=".9">
      <path d="M23.8 29.4 q3.4 -2 7 -.4 M33.2 29 q3.4 -1.6 7 .4"/>
      <path d="M24 35.6 q2.6 -3.6 5.2 0 M34.8 35.6 q2.6 -3.6 5.2 0"/>
      <path d="M26.2 41.2 q5.8 6.6 11.6 0 q-5.8 1.8 -11.6 0 Z" fill="currentColor"/>
    </g>
  </g>
</svg>`;
}
/* Every caller (header, Sprint coach, Coach() in II and III) goes through here, so all of them show the same character. */
function mimeSVG(uid) { return charSVG(uid, practiceChar()); }
