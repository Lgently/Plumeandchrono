// Teaching notes under the model answers (js/sim-data.js, field note). No browser needed. Run from the repository root: node tests/notes_test.js
// Rule: every IELTS GT prompt has a note: 3 point lines (paragraph number, a phrase quoted from the model, a short text) + 1 structure line,
// at most 60 words in total, and each quoted phrase must exist word for word in the stated paragraph of the model.
const fs = require('fs'), path = require('path'), vm = require('vm');
const ctx = { window: {} }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', 'sim-data.js'), 'utf8'), ctx);
const data = ctx.window.PC_SIM;
let bad = 0;
const ok = (n, c, x) => { if (!c) bad++; console.log((c ? 'PASS ' : 'FAIL ') + n + (x !== undefined && !c ? ' ' + x : '')); };
const words = (s) => s.trim().split(/\s+/).length;
const ielts = data.filter(x => x.exam === 'ielts_gt');
ok('every IELTS GT prompt has a note', ielts.every(x => x.note), ielts.filter(x => !x.note).map(x => x.id).join(','));
ok('notes only on prompts that exist, none on CELPIP yet', data.filter(x => x.note).every(x => x.exam === 'ielts_gt'));
for (const x of data.filter(y => y.note)) {
  const n = x.note, paras = x.model.split(/\n\s*\n/);
  ok(x.id + ' has 3 point lines and a structure line', Array.isArray(n.pts) && n.pts.length === 3 && n.pts.every(r => r.length === 3 && Number.isInteger(r[0]) && r[1] && r[2]) && typeof n.st === 'string' && n.st);
  ok(x.id + ' quoted phrases exist in the stated paragraph', n.pts.every(r => paras[r[0] - 1] && paras[r[0] - 1].includes(r[1])), JSON.stringify(n.pts.filter(r => !(paras[r[0] - 1] || '').includes(r[1]))));
  const w = n.pts.reduce((a, r) => a + words(r[1]) + words(r[2]), words(n.st));
  ok(x.id + ' note has at most 60 words', w <= 60, w);
  ok(x.id + ' note text is ASCII (apostrophe allowed), no double quotes', [n.st, ...n.pts.flatMap(r => [r[1], r[2]])].every(s => !/[^\x20-\x7e’]/.test(s) && !/"/.test(s)));
}
console.log(bad ? bad + ' failed' : 'all passed');
console.log('DONE');
process.exit(bad ? 1 : 0);
