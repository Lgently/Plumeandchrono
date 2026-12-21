// Une worker/items.mjs y worker/grade.mjs en un solo archivo (worker/grade.bundle.mjs) para pegarlo en el editor del panel de Cloudflare.
//   node tools/build_worker_bundle.js   (correr despues de tools/build_sim_data.js)
const fs = require('fs'), path = require('path'), w = path.join(__dirname, '..', 'worker');
const items = fs.readFileSync(path.join(w, 'items.mjs'), 'utf8').replace(/^\/\*[\s\S]*?\*\/\n/, '').replace('export const ITEMS', 'const ITEMS');
const grade = fs.readFileSync(path.join(w, 'grade.mjs'), 'utf8').replace(/^import .*items\.mjs';\n/m, '');
fs.writeFileSync(path.join(w, 'grade.bundle.mjs'), '/* GENERADO por tools/build_worker_bundle.js. Pegar entero en el editor del Worker de Cloudflare. No editar a mano. */\n' + items + grade);
console.log('worker/grade.bundle.mjs', fs.statSync(path.join(w, 'grade.bundle.mjs')).size, 'bytes');
