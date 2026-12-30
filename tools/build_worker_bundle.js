// Une worker/items.mjs y worker/grade.mjs en un solo archivo (worker/grade.bundle.mjs) para pegarlo en el editor del panel de Cloudflare.
//   node tools/build_worker_bundle.js   (correr despues de tools/build_sim_data.js)
const fs = require('fs'), path = require('path'), w = path.join(__dirname, '..', 'worker');
const items = fs.readFileSync(path.join(w, 'items.mjs'), 'utf8').replace(/^\/\*[\s\S]*?\*\/\n/, '').replace('export const ITEMS', 'const ITEMS');
const sim = fs.readFileSync(path.join(w, 'sim-prompt.mjs'), 'utf8').replace(/\r\n/g, '\n').replace(/^export (?!default)/gm, '');
const grade = fs.readFileSync(path.join(w, 'grade.mjs'), 'utf8').replace(/\r\n/g, '\n').replace(/^import .*\n/gm, '').replace(/SIM_MAX_TEXT as |SIM_MIN_WORDS as /g, '').replace(/\bMAX_TEXT\b/g, 'SIM_MAX_TEXT').replace(/\bMIN_WORDS\b/g, 'SIM_MIN_WORDS');
fs.writeFileSync(path.join(w, 'grade.bundle.mjs'), '/* GENERADO por tools/build_worker_bundle.js. Pegar entero en el editor del Worker de Cloudflare. No editar a mano. */\n' + items + sim + grade);
console.log('worker/grade.bundle.mjs', fs.statSync(path.join(w, 'grade.bundle.mjs')).size, 'bytes');

// Lo mismo para la correccion de Expresion escrita: worker/correct.bundle.mjs (correr despues de tools/build_write_items.js).
const read = (f) => fs.readFileSync(path.join(w, f), 'utf8').replace(/\r\n/g, '\n'), lic = read('license.mjs');
const ask = 'const VERIFY = ' + /const VERIFY = ('[^']+')/.exec(lic)[1] + ';\n' + /export (async function ask\([\s\S]*?\n\}\n)/.exec(lic)[1];
const bundle = (read('correct-prompt.mjs') + read('write-items.mjs') + read('items.mjs') + read('sim-prompt.mjs') + ask + read('correct.mjs').replace(/^import .*\n/gm, '')).replace(/^export (?!default)/gm, '');   // Cloudflare solo admite el export por defecto: un numero o una lista exportados hacen fallar el Worker
fs.writeFileSync(path.join(w, 'correct.bundle.mjs'), '/* GENERADO por tools/build_worker_bundle.js. Pegar entero en el editor del Worker de Cloudflare. No editar a mano. */\n' + bundle);
console.log('worker/correct.bundle.mjs', fs.statSync(path.join(w, 'correct.bundle.mjs')).size, 'bytes');
