// Builds kit-data.js from the audited JSON files of the kit layer (hints and key words per exercise).
// Usage (repository root): node tools/build_kit_data.js <folder with en_*_writing.json / en_*_reading.json>
// Checks: ids exist in the bank, 3 hints per prompt (one per question in reading), short tips, straight quotes only.
// French apostrophes become ’ like the rest of the interface.
const fs = require('fs'), path = require('path');
const src = process.argv[2]; if (!src) { console.error('folder?'); process.exit(1); }
global.window = {}; require(path.resolve('exercises.js')); const B = window.PC_BANK.langs.en;
const out = { 'en-A1A2': { writing: {}, reading: {} } }, bad = [];
const fr = (s) => String(s).replace(/'/g, '’');
const words = (s) => String(s).trim().split(/\s+/).length;
for (const f of fs.readdirSync(src).filter(f => /^en_A[12]_(writing|reading)\.json$/.test(f)).sort()) {
  const kind = f.includes('writing') ? 'writing' : 'reading';
  const list = JSON.parse(fs.readFileSync(path.join(src, f), 'utf8'));
  for (const it of list) {
    const ref = (kind === 'writing' ? B.improv : B.reading).find(x => x.id === it.id);
    if (!ref) { bad.push(it.id + ': id not in the bank'); continue; }
    const need = kind === 'writing' ? 3 : ref.qs.length;
    if (!Array.isArray(it.hints) || it.hints.length !== need) bad.push(`${it.id}: ${need} hints expected`);
    for (const h of it.hints || []) {
      for (const l of ['es', 'en', 'fr']) { if (!h[l]) bad.push(`${it.id}: hint without ${l}`); else if (words(h[l]) > 16) bad.push(`${it.id}: long ${l} hint`); }
      h.fr = fr(h.fr);
    }
    for (const g of it.glossary || []) { g.fr = fr(g.fr); }
    const txt = JSON.stringify(it); if (/[“”‘]/.test(txt)) bad.push(it.id + ': curly quotes');
    const entry = { hints: it.hints }; if (kind === 'writing') entry.glossary = it.glossary || [];
    out['en-A1A2'][kind][it.id] = entry;
  }
}
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
const head = `/* Plume & Chrono · kit-data.js · contenido de la capa del kit (pistas y glosario por ejercicio), separado del banco gratis.
   window.PC_KIT[edition] = { writing: { <id de Expresión escrita>: { hints: [{ es, en, fr, ex }], glossary: [{ w, es, en, fr }] } },
                              reading: { <id de Lectura>: { hints: [{ es, en, fr }] } } }   // una pista por pregunta, en orden
   Lo lee js/kit.js (Kit.hints). Solo se muestra con el kit activado en el dispositivo.
   GENERADO con tools/build_kit_data.js desde los JSON auditados (borradores de Gemini, auditoría de Claude). No editar a mano. */
`;
fs.writeFileSync('kit-data.js', head + 'window.PC_KIT = ' + JSON.stringify(out, null, 1) + ';\n');
console.log('kit-data.js:', Object.keys(out['en-A1A2'].writing).length, 'writing,', Object.keys(out['en-A1A2'].reading).length, 'reading');
