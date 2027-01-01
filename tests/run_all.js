// Runs the exercise-bank check (bank_check.js, no browser) and the browser tests one after the other, and fails if any check fails.
//   node tests/run_all.js
// Each test prints PASS / FAIL per check and DONE at the end, and always exits with code 0,
// so this runner reads the output: a FAIL line, a missing DONE or a crash marks the test as failed.
// The exit code is 1 when any test failed, which turns the GitHub check red.
const { spawnSync } = require('child_process'), path = require('path');
const TESTS = ['bank_check.js', 'structure_test.js', 'ml_test.js', 'ranking_test.js', 'i18n_test.js', 'welcome_test.js', 'fixes_test.js', 'free_test.js', 'tone_test.js', 'conn_tips_test.js', 'conn_form_test.js', 'tips_test.js', 'progress_test.js', 'sprint_repeat_test.js', 'sim_test.js', 'notes_test.js', 'ai_worker_test.js', 'correct_worker_test.js', 'write_ai_test.js', 'license_worker_test.js', 'license_client_test.js', 'welcome_kit_test.js', 'log_test.js', 'ads_test.js', 'stars_test.js', 'stars_worker_test.js'];
let bad = 0; const rows = [];
for (const t of TESTS) {
  const r = spawnSync(process.execPath, [path.join(__dirname, t)], { encoding: 'utf8', timeout: 15 * 60 * 1000, maxBuffer: 64 * 1024 * 1024 });
  const out = (r.stdout || '') + (r.stderr || ''), lines = out.split('\n');
  const pass = lines.filter(l => l.startsWith('PASS ')).length, fails = lines.filter(l => l.startsWith('FAIL '));
  const done = lines.some(l => l.trim() === 'DONE'), okRun = !fails.length && done && r.status === 0;
  if (!okRun) bad++;
  rows.push(`${okRun ? 'OK  ' : 'FAIL'} ${t}: ${pass} pass, ${fails.length} fail${done ? '' : ', no DONE (crashed or timed out)'}`);
  console.log(`\n===== ${t} =====`);
  fails.forEach(l => console.log(l));
  lines.filter(l => l.startsWith('KNOWN ') || l.startsWith('WARN ')).forEach(l => console.log(l));   // bank_check: reported, never fail
  if (!done) console.log(out.split('\n').slice(-30).join('\n'));
}
console.log('\n===== summary =====\n' + rows.join('\n'));
process.exit(bad ? 1 : 0);
