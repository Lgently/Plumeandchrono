// Genera js/sim-data.js (consignas del simulacro de escritura) desde las tandas auditadas.
//   node tools/build_sim_data.js <carpeta con tanda1.json, tanda2.json, tanda3.json>
const fs = require('fs'), path = require('path');
const src = path.resolve(process.argv[2] || '/mnt/project-files/simulacro-escritura');
const KEEP = ['id', 'exam', 'task', 'kind', 'tone', 'topic', 'minutes', 'minWords', 'maxWords', 'situation', 'task_line', 'options', 'points', 'wordsLine', 'extraLine', 'opening', 'model'];
const items = [];
// Notas pedagogicas (opcionales, solo en ingles): notas_ielts.json = { id: { pts: [[parrafo, frase del modelo, texto] x3], st: estructura } }
let NOTES = {}; try { NOTES = JSON.parse(fs.readFileSync(path.join(src, 'notas_ielts.json'), 'utf8')); } catch (e) { /* sin notas */ }
for (const f of ['tanda1', 'tanda2', 'tanda3', 'tanda4', 'tanda5', 'tanda6']) for (const it of JSON.parse(fs.readFileSync(path.join(src, f + '.json'), 'utf8'))) {
  const o = {}; for (const k of KEEP) if (it[k] !== undefined && it[k] !== null) o[k] = it[k];
  if (NOTES[it.id]) o.note = NOTES[it.id];
  items.push(o);
}
const head = `/* Plume & Chrono · js/sim-data.js · GENERADO por tools/build_sim_data.js (no editar a mano).
   Consignas del simulacro de escritura: ${items.length} con texto modelo. Formato similar a CELPIP-General e IELTS General Training (no oficial).
   Los archivos de js/ comparten un mismo ámbito global (scripts clásicos, sin build): ver CONTAINMENT.md. */
'use strict';
`;
fs.writeFileSync(path.join(__dirname, '..', 'js', 'sim-data.js'), head + 'window.PC_SIM = [\n' + items.map(i => JSON.stringify(i)).join(',\n') + '\n];\n');
console.log('js/sim-data.js:', items.length, 'consignas');

// Consignas sin textos modelo para la funcion de IA (worker/items.mjs): el servidor las toma por id, el cliente no puede inventarlas.
const prompts = {}; for (const it of items) { const o = Object.assign({}, it); delete o.model; delete o.topic; delete o.tone; delete o.note; prompts[it.id] = o; }
fs.writeFileSync(path.join(__dirname, '..', 'worker', 'items.mjs'), '/* GENERADO por tools/build_sim_data.js. Solo las consignas (sin textos modelo). No editar a mano. */\nexport const ITEMS = ' + JSON.stringify(prompts) + ';\n');
console.log('worker/items.mjs:', items.length, 'consignas');
