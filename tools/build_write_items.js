// Genera worker/write-items.mjs: consignas de Expresion escrita que la correccion con IA acepta (ingles, A1 y A2), con su nivel y su tono.
//   node tools/build_write_items.js   (correr despues de cambiar esas consignas en exercises.js)
const fs = require('fs'), path = require('path');
global.window = {}; require('../exercises.js');
const out = {};
for (const s of window.PC_BANK.langs.en.improv) if (s.level === 'A1' || s.level === 'A2') out[s.id] = { level: s.level, tone: ['formal', 'semiformal', 'informal'].includes(s.tone) ? s.tone : 'none', text: s.text };
fs.writeFileSync(path.join(__dirname, '..', 'worker', 'write-items.mjs'), '/* GENERADO por tools/build_write_items.js. No editar a mano. */\nexport const WRITE_ITEMS = ' + JSON.stringify(out) + ';\n');
console.log('worker/write-items.mjs', Object.keys(out).length, 'consignas');
