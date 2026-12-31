// Test of the stars counter (worker/stars.mjs) without network. Run from the repository root: node tests/stars_worker_test.js
const path = require('path'), { pathToFileURL } = require('url'), fs = require('fs');
const ok = (n, c, x) => console.log((c ? 'PASS ' : 'FAIL ') + n + (x !== undefined ? ' ' + x : ''));
(async () => {
  const { handle, EVENTS } = await import(pathToFileURL(path.join(__dirname, '..', 'worker', 'stars.mjs')).href);
  const { DatabaseSync } = (() => { try { return require('node:sqlite'); } catch (e) { return {}; } })();
  const O = 'https://app.lifeandgently.com', rows = new Map(); let sqls = [];
  const DB = { prepare: (s) => ({ bind: (d, e) => ({ run: async () => { sqls.push([s, d, e]); rows.set(d + e, (rows.get(d + e) || 0) + 1); } }) }) };
  const post = (body, h = {}, m = 'POST', env = { DB }) => handle(new Request('https://x.dev/', { method: m, headers: Object.assign({ origin: O, 'content-type': 'text/plain' }, h), body: m === 'POST' ? body : undefined }), env, new Date('2026-12-31T03:30:00Z'));
  ok('a vote answers 204', (await post('star5')).status === 204);
  ok('the day is Winnipeg time', sqls[0][1] === '2026-12-30', sqls[0][1]);
  await post('star5'); ok('votes add up', rows.get('2026-12-30star5') === 2);
  ok('only day and event are stored', sqls.every(s => s.length === 3 && /\(day, event, n\)/.test(s[0])));
  ok('unknown event: 400', (await post('star6')).status === 400 && (await post('x')).status === 400);
  ok('long body: refused', (await post('star5'.repeat(9))).status >= 400);
  ok('another site: 403', (await post('star5', { origin: 'https://evil.example' })).status === 403);
  ok('GET: 405', (await post('', {}, 'GET')).status === 405);
  ok('database down: 503', (await post('no', {}, 'POST', {})).status === 503);
  const app = fs.readFileSync(path.join(__dirname, '..', 'js', 'stars.js'), 'utf8').match(/const EVENTS = (\[[^\]]+\])/)[1];
  ok('the app and the counter share the same events', JSON.stringify(eval(app)) === JSON.stringify(EVENTS));
  if (DatabaseSync) {                      // the real SQL, and the reading query of worker/README.md
    const md = fs.readFileSync(path.join(__dirname, '..', 'worker', 'README.md'), 'utf8'), db = new DatabaseSync(':memory:');
    db.exec(md.match(/CREATE TABLE counts [^`]+/)[0]);
    [['star5', 3], ['star2', 1], ['start', 9], ['done', 5], ['yes', 2]].forEach(([e, n]) => { for (let i = 0; i < n; i++) db.prepare(sqls[0][0]).run('2026-12-30', e); });
    const r = db.prepare(md.match(/SELECT day,[^`]+/)[0]).get();
    ok('reading query: 9 started, 5 finished, 4 votes, average 4.25', r.empezados === 9 && r.terminados === 5 && r.votos === 4 && r.promedio === 4.25 && r.si === 2, JSON.stringify(r));
  }
  console.log('DONE');
})().catch(e => { console.log('FAIL crash ' + e.message); console.log('DONE'); process.exit(1); });
