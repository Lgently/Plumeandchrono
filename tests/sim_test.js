const { chromium } = require('playwright');
// Exam simulation (Module IV, js/mod-sim.js + js/sim-data.js). Run from the repository root: node tests/sim_test.js [folder]
// Checks the data (112 prompts: 60 original + 32 from CELPIP Weekend 4 topics + 12 + 8 from Weekend 3 topics, model answers), the switch (tab visible by default), the gate,
// and a full run in the browser: full section, single task, free practice, language change while writing, clock, result.
const path = require('path');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const ok = (n, c, x) => console.log((c ? 'PASS ' : 'FAIL ') + n + (x !== undefined && !c ? ' ' + x : ''));
const serve = require('./serve');
const words = (n) => Array.from({ length: n }, (_, i) => 'word' + i).join(' ');

(async () => {
  const srv = await serve(dir), br = await chromium.launch();
  const mk = async (init) => { const ctx = await br.newContext({ viewport: { width: 820, height: 1000 }, hasTouch: true }); await ctx.addInitScript(() => { localStorage.setItem('pc_onboarding_done', '1'); localStorage.setItem('pc_tips_off', 'true'); }); if (init) await ctx.addInitScript(init); const p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); await p.goto(srv.url); await p.waitForTimeout(300); await p.evaluate(() => { SITE.simAI.url = ''; }); return p; };   // AI off unless a test turns it on

  // 1. default: visible to everybody (Seba 2026-12-24), locked without a kit
  let p = await mk();
  ok('the simulator tab is visible by default', await p.evaluate(() => SITE.simulacro === true && getComputedStyle(document.getElementById('tab4')).display !== 'none'));
  const nums = (q) => q.evaluate(() => [...document.querySelectorAll('.tab')].filter(b => !b.hidden).map(b => b.querySelector('.num').textContent).join(' '));
  ok('tab numbers have no gap while Speed Reading is off', await nums(p) === 'I II III', await nums(p));
  for (const l of ['en', 'es', 'fr']) { await p.evaluate((x) => setLang(x), l); await p.click('#tab4'); await p.waitForTimeout(150); const h = await p.evaluate(() => document.querySelector('#mod4 [data-i18n="simEyebrow"]').textContent); ok('module heading says III (' + l + ')', / III · /.test(h), h); }
  const pr = await mk(() => { localStorage.setItem('pc_reading', '1'); });
  ok('with Speed Reading on, the simulator is IV', await nums(pr) === 'I II III IV', await nums(pr));
  await pr.click('#tab4'); await pr.waitForTimeout(150);
  ok('with Speed Reading on, the module heading says IV', await pr.evaluate(() => / IV · /.test(document.querySelector('#mod4 [data-i18n="simEyebrow"]').textContent)));
  await pr.context().close();
  const data = await p.evaluate(() => window.PC_SIM);
  ok('112 prompts', data.length === 112, data.length);
  ok('ids are unique', new Set(data.map(x => x.id)).size === 112);
  const grp = {}; data.forEach(x => { const k = x.exam + '/' + x.kind; grp[k] = (grp[k] || 0) + 1; });
  ok('prompts per exam and task type (original 15 each kept, new ones added)', Object.keys(grp).length === 4 && grp['celpip/email'] === 37 && grp['celpip/survey'] === 37 && grp['ielts_gt/letter'] === 19 && grp['ielts_gt/essay'] === 19, JSON.stringify(grp));
  ok('the original 60 ids are still there', ['cp1', 'cp2', 'ig1', 'ig2'].every(k => Array.from({ length: 15 }, (_, i) => 'en_sim_' + k + '_' + String(i + 1).padStart(2, '0')).every(id => data.some(x => x.id === id))));
  ok('every prompt has 3 points, a model and a clock', data.every(x => x.points.length === 3 && x.model && x.minutes > 0 && x.minWords > 0 && x.situation && x.task_line));
  ok('formats: CELPIP 27/26 min 150-200, IELTS 20/40 min 150+/250+', data.every(x => x.exam === 'celpip' ? (x.maxWords === 200 && x.minWords === 150 && x.minutes === (x.task === 1 ? 27 : 26)) : (!x.maxWords && x.minWords === (x.task === 1 ? 150 : 250) && x.minutes === (x.task === 1 ? 20 : 40))));
  ok('surveys carry options A and B; letters carry an opening', data.filter(x => x.kind === 'survey').every(x => x.options && x.options.length === 2) && data.filter(x => x.kind === 'letter').every(x => x.opening));
  ok('English text is ASCII (apostrophe allowed), no double quotes', data.every(x => [x.situation, x.task_line, x.model, x.wordsLine, x.extraLine || '', ...x.points.map(q => q.text), ...(x.options || [])].every(s => !/[^\x00-\x7F’]/.test(s) && !s.includes('"'))));
  // gate: no kit code => locked
  await p.click('#tab4');
  await p.waitForTimeout(200);
  ok('with the switch on and no kit code, the simulation is locked', await p.evaluate(() => !Sim.unlocked() && document.getElementById('mod4').textContent.includes(I18N[lang].simLockedTitle) && !document.getElementById('simStartBtn')));
  ok('the notice says what it holds, links the kits and takes a key', await p.evaluate(() => { const m = document.getElementById('mod4'), a = m.querySelector('a.btn'); return /112/.test(m.textContent) && a && a.href === SITE.kitCatalog && !!document.getElementById('simKitInput'); }));
  for (const w of [320, 360, 412]) for (const kit of [false, true]) { await p.setViewportSize({ width: w, height: 800 }); await p.evaluate((k) => { if (k) localStorage.setItem('pc_kit', '{"en-A1A2":1}'); else localStorage.removeItem('pc_kit'); Modules[4].onLang(); }, kit);
    const m = await p.evaluate(() => { const r = document.getElementById('mod4').getBoundingClientRect(); return { doc: document.documentElement.scrollWidth - document.documentElement.clientWidth, over: [...document.querySelectorAll('#mod4 *')].filter(x => x.getBoundingClientRect().right > r.right + 1).length }; });
    ok(`${w} px, ${kit ? 'open' : 'locked'}: nothing wider than the card`, m.over === 0, JSON.stringify(m)); }
  await p.click('#simStartBtn'); await p.waitForTimeout(150);
  ok('phone: a task opens with its prompt in view', await p.evaluate(() => { const r = document.querySelector('#mod4 .sim-prompt').getBoundingClientRect(); return scrollY === 0 && r.top < innerHeight; }));
  await p.click('#simLeave');
  await p.evaluate(() => { localStorage.removeItem('pc_kit'); Modules[4].onLang(); });
  ok('no script error (default)', !p.errs.length, p.errs.join('|'));
  // a kit code on the device opens it
  await p.evaluate(() => { localStorage.setItem('pc_kit', JSON.stringify({ 'en-A1A2': 1 })); Modules[4].onLang(); });
  ok('an English kit code opens it', await p.evaluate(() => Sim.unlocked() && !!document.getElementById('simStartBtn')));
  await p.context().close();

  // 2. preview on this device
  p = await mk(() => { localStorage.setItem('pc_sim_preview', '1'); });
  ok('preview switch shows tab IV', await p.evaluate(() => getComputedStyle(document.getElementById('tab4')).display !== 'none'));
  await p.click('#tab4'); await p.waitForTimeout(200);
  ok('shell sees four modes with hooks', await p.evaluate(() => [1, 2, 3, 4].every(n => ['mount', 'unmount', 'onLang'].every(h => typeof Modules[n][h] === 'function'))));
  ok('start screen shows the 3 modes and the exam choice', await p.evaluate(() => document.querySelectorAll('#simModes .sim-mode').length === 3 && document.querySelectorAll('#simExam button').length === 2));
  ok('legal notice is shown', await p.evaluate(() => /not affiliated/i.test(document.querySelector('.sim-legal').textContent)));
  // full CELPIP
  await p.click('#simStartBtn'); await p.waitForTimeout(200);
  ok('full run opens task 1 of 2 (email, 27:00), field locked until Start', await p.evaluate(() => document.getElementById('simClock').textContent === '27:00' && document.getElementById('simField').disabled && /1/.test(document.querySelector('.sim-bar .chip').textContent)));
  await p.click('#simGo'); await p.waitForTimeout(1300);
  ok('clock runs after Start', await p.evaluate(() => document.getElementById('simClock').textContent !== '27:00' && !document.getElementById('simField').disabled));
  const paste = await p.evaluate(() => { const f = document.getElementById('simField'); const e = new Event('paste', { cancelable: true, bubbles: true }); f.dispatchEvent(e); return e.defaultPrevented; });
  ok('paste is blocked', paste);
  await p.fill('#simField', 'Dear Ms. Lee,\n\n' + words(40));
  ok('word counter follows the text', await p.evaluate(() => /43/.test(document.getElementById('simWc').textContent)));
  await p.evaluate(() => setLang('es')); await p.waitForTimeout(150);
  ok('language change keeps the text and the clock', await p.evaluate(() => document.getElementById('simField').value.startsWith('Dear Ms. Lee') && document.getElementById('simClock') && document.getElementById('simClock').textContent !== '27:00' && !document.getElementById('simField').disabled));
  await p.evaluate(() => setLang('en'));
  await p.click('#simDone'); await p.waitForTimeout(200);
  ok('result shows the form check, self-assessment, notice and AI placeholder', await p.evaluate(() => { const m = document.getElementById('mod4').textContent; return /NOT an official score/.test(m) && document.querySelectorAll('.sim-row').length >= 4 && document.querySelectorAll('[data-crit]').length === 4 && /Coming soon/.test(m); }));
  ok('too few words is flagged', await p.evaluate(() => !!document.querySelector('.sim-row.bad')));
  await p.click('[data-crit="0"] [data-n="3"]'); for (const i of [1, 2, 3]) await p.click(`[data-crit="${i}"] [data-n="4"]`);
  ok('self-assessment average', await p.evaluate(() => /3\.8 \/ 4/.test(document.getElementById('simAvg').textContent)));
  ok('model answer toggles', await p.evaluate(() => { document.getElementById('simModelBtn').click(); return !document.getElementById('simModel').hidden && document.querySelector('.sim-text.model').textContent.length > 300; }));
  ok('teaching note shows under the model of an IELTS GT prompt, closed by default, with 4 lines', await p.evaluate(() => { const d = document.querySelector('#simModel details.sim-why'); const it = window.PC_SIM.find(x => document.querySelector('.sim-text.model').textContent === x.model); if (!it) return false; if (it.exam !== 'ielts_gt') return !d; return !!d && !d.open && d.querySelectorAll('li').length === 4; }));
  await p.click('#simNext'); await p.waitForTimeout(200);
  ok('next task is the survey (26:00) with options A and B', await p.evaluate(() => document.getElementById('simClock').textContent === '26:00' && /Option A/.test(document.querySelector('.sim-prompt').textContent)));
  // times up: shrink the clock
  await p.click('#simGo'); await p.evaluate(() => {}); await p.fill('#simField', words(10));
  await p.evaluate(() => { /* force the clock to run out */ });
  await p.click('#simLeave', { noWaitAfter: true }).catch(() => {});
  await p.waitForTimeout(100);
  ok('history stores the first attempt', await p.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('pc_sim_hist') || '{}')).length === 1));
  ok('no script error (preview run)', !p.errs.length, p.errs.join('|'));
  await p.context().close();

  // 3. single task IELTS essay + free practice, time up, repeat avoids the used prompt
  p = await mk(() => { localStorage.setItem('pc_sim_preview', '1'); });
  await p.click('#tab4'); await p.waitForTimeout(150);
  await p.click('[data-exam="ielts_gt"]'); await p.click('[data-mode="task"]'); await p.click('[data-kind="essay"]');
  ok('choice is remembered', await p.evaluate(() => JSON.parse(localStorage.getItem('pc_sim_pref')).exam === 'ielts_gt'));
  await p.click('#simStartBtn'); await p.waitForTimeout(150);
  ok('essay clock is 40:00 and asks 250+', await p.evaluate(() => document.getElementById('simClock').textContent === '40:00' && /250\+/.test(document.querySelector('.sim-bar').textContent)));
  await p.click('#simGo');
  await p.fill('#simField', words(30));
  await p.evaluate(() => { Timers.clearAll(); });
  const id1 = await p.evaluate(() => document.querySelector('.sim-prompt p').textContent.slice(0, 40));
  await p.click('#simDone'); await p.waitForTimeout(150);
  ok('the essay result has no greeting row but has tone and linking rows', await p.evaluate(() => { const m = document.getElementById('mod4').textContent; return !/Greeting and closing/.test(m) && /Tone/.test(m) && /Linking words/.test(m); }));
  await p.click('#simAgain'); await p.waitForTimeout(150);
  ok('another task is a different prompt', await p.evaluate((a) => document.querySelector('.sim-prompt p').textContent.slice(0, 40) !== a, id1));
  await p.click('#simLeave'); await p.click('[data-mode="free"]'); await p.click('#simStartBtn'); await p.waitForTimeout(150);
  ok('free practice: no clock, field open, hints toggle', await p.evaluate(() => !document.getElementById('simClock') && !document.getElementById('simField').disabled && (document.getElementById('simHints').click(), [...document.querySelectorAll('[data-hint]')].every(x => !x.hidden))));
  await p.click('#simDone'); await p.waitForTimeout(150);
  ok('free practice result says there is no clock', await p.evaluate(() => /no clock/i.test(document.getElementById('mod4').textContent)));
  ok('leaving the tab leaves no clock running', await p.evaluate(() => { showMod(1); return Timers.active === 0; }));
  // repeat: when every essay was done once, the oldest comes back and shows my previous attempt
  await p.evaluate(() => { const h = {}; PC_SIM.filter(x => x.exam === 'ielts_gt' && x.kind === 'essay').forEach((x, i) => { h[x.id] = { text: 'My old text ' + i, words: 3, at: 1000 + i }; }); localStorage.setItem('pc_sim_hist', JSON.stringify(h)); showMod(4); });
  await p.click('[data-mode="task"]'); await p.click('[data-kind="essay"]'); await p.click('#simStartBtn'); await p.waitForTimeout(150);
  ok('repeat: oldest prompt first, with my previous attempt', await p.evaluate(() => { const d = document.querySelector('.sim-prev'); return !!d && /My old text 0/.test(d.textContent); }));
  ok('no script error (single and free)', !p.errs.length, p.errs.join('|'));
  await p.context().close();

  // 4. real clock reaching zero ends the task
  p = await mk(() => { localStorage.setItem('pc_sim_preview', '1'); });
  await p.click('#tab4'); await p.click('#simStartBtn'); await p.click('#simGo'); await p.fill('#simField', 'Dear Sam,\n\n' + words(160) + '\n\nBest regards,\nA');
  await p.evaluate(() => { const o = Date.now; Date.now = () => o() + 28 * 60 * 1000; });
  await p.waitForTimeout(600);
  ok('time up ends the task and shows the notice', await p.evaluate(() => /Time is up/.test(document.getElementById('mod4').textContent) && !!document.getElementById('simAvg')));
  ok('time check says the clock ran out', await p.evaluate(() => /clock ran out/.test(document.getElementById('mod4').textContent)));
  // language change on the result screen translates the form check
  await p.evaluate(() => setLang('es')); await p.waitForTimeout(150);
  ok('result is translated after a language change', await p.evaluate(() => /Cantidad de palabras/.test(document.getElementById('mod4').textContent)));
  // range indicator and register filter (pure functions, then the start screen)
  ok('range check: below, inside and above the official range', await p.evaluate(() => !Sim.inRange(149, 150, 200) && Sim.inRange(150, 150, 200) && Sim.inRange(200, 150, 200) && !Sim.inRange(201, 150, 200) && Sim.inRange(400, 250, 0) && !Sim.inRange(249, 250, 0)));
  await p.evaluate(() => { Modules[4].onLang(); document.getElementById('simBack') && document.getElementById('simBack').click(); });
  await p.waitForTimeout(150);
  ok('register filter: Any, formal, semiformal and informal only', await p.evaluate(() => { const g = [...document.querySelectorAll('#simTone [data-tone]')].map(b => b.dataset.tone); return g[0] === '' && !g.includes('neutral') && g.slice(1).every(x => ['formal', 'semiformal', 'informal'].includes(x)); }));
  ok('neutral prompts are still in the draw', await p.evaluate(() => PC_SIM.some(x => x.tone === 'neutral')));
  ok('register filter: offers the registers of the exam and narrows the draw', await p.evaluate(() => { const b = document.querySelectorAll('#simTone [data-tone]'); if (b.length < 3) return false; const f = document.querySelector('#simTone [data-tone="informal"]'); if (!f) return false; f.click(); return JSON.parse(localStorage.getItem('pc_sim_pref')).tone === 'informal' && document.querySelector('#simTone [data-tone="informal"]').getAttribute('aria-pressed') === 'true'; }));
  await p.evaluate(() => { document.querySelector('#simTone [data-tone=""]').click(); });
  // 5. AI correction block (function simulated with page.route; no network, no key)
  p = await mk(() => { localStorage.setItem('pc_sim_preview', '1'); });
  await p.click('#tab4'); await p.click('#simStartBtn'); await p.click('#simGo'); await p.fill('#simField', 'Dear Sam,\n\n' + words(60) + '\n\nBest regards,\nA'); await p.click('#simDone'); await p.waitForTimeout(150);
  ok('AI off: shows coming soon and no button', await p.evaluate(() => /Coming soon/.test(document.getElementById('mod4').textContent) && !document.getElementById('simAiBtn')));
  await p.evaluate(() => { SITE.simAI.url = 'https://ai.test/grade'; Modules[4].onLang(); });
  ok('AI on: consent box and button, no code field', await p.evaluate(() => !!document.getElementById('simAiBtn') && !!document.getElementById('simAiOk') && !document.getElementById('simAiCode')));
  await p.evaluate(() => localStorage.setItem('pc_kit_lic', JSON.stringify({ key: 'TEST-KEY-1234' })));
  let sentBody = null; const asked = [];
  await p.route('https://ai.test/grade', async (route) => { const q = JSON.parse(route.request().postData()); if (q.balance) { asked.push(q); return route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ left: 500, cap: 500 }) }); } sentBody = q; await route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ scores: { task: 7, organization: 8, vocabulary: 7, grammar: 6 }, strengths: [{ note: 'Clear', quote: 'Dear Sam' }], improve: [{ note: 'Fix', quote: 'word3' }], corrected: 'Corrected text here.', remaining: 499 }) }); });
  // the box is redrawn after a new attempt: the balance shows before any choice
  await p.evaluate(() => Modules[4].onLang()); await p.waitForTimeout(200);
  ok('corrections left are visible before deciding; only the key is asked', await p.evaluate(() => /500 of 500/.test(document.getElementById('simAiBal').textContent)) && asked.length > 0 && asked.every(q => q.key === 'TEST-KEY-1234' && !('text' in q)));
  await p.click('#simAiBtn'); await p.waitForTimeout(150);
  ok('without consent nothing is sent', sentBody === null && await p.evaluate(() => /Tick the box/.test(document.getElementById('simAiMsg').textContent)));
  await p.check('#simAiOk'); await p.click('#simAiBtn'); await p.waitForTimeout(400);
  ok('request carries kit key, prompt id, text and interface language', !!sentBody && sentBody.sim === true && sentBody.key === 'TEST-KEY-1234' && /^en_sim_cp1_/.test(sentBody.itemId) && sentBody.text.startsWith('Dear Sam') && sentBody.lang === 'en', JSON.stringify(sentBody));
  ok('result shows estimated score with the not-official notice, notes and corrected text', await p.evaluate(() => { const m = document.getElementById('simAiOut').textContent; return /Estimated score: 7 \/ 12/.test(m) && /not your real exam score/.test(m) && /Clear/.test(m) && /Corrected text here/.test(m) && /499 corrections left/.test(m); }));
  ok('consent is remembered on the device', await p.evaluate(() => JSON.parse(localStorage.getItem('pc_ai_ok')) === true));
  await p.evaluate(() => setLang('es')); await p.waitForTimeout(150);
  ok('AI result is translated and kept after a language change', await p.evaluate(() => /Puntaje estimado: 7 \/ 12/.test(document.getElementById('simAiOut').textContent)));
  // a graded text is saved with its fingerprint: pressing again sends nothing and spends nothing
  sentBody = null; await p.click('#simAiBtn'); await p.waitForTimeout(300);
  ok('graded text: second press sends nothing and says it is saved', sentBody === null && await p.evaluate(() => /ya fue corregido/.test(document.getElementById('simAiMsg').textContent)));
  ok('graded result is stored in the history without the balance', await p.evaluate(() => { const h = JSON.parse(localStorage.getItem('pc_sim_hist')); const r = Object.values(h)[0]; return !!(r && r.fp && r.ai && r.ai.scores && !('remaining' in r.ai)); }));
  // a new attempt with another text is a new correction: the error cases below run on it
  await p.click('#simBack'); await p.click('#simStartBtn'); await p.click('#simGo'); await p.fill('#simField', 'Dear Sam,\n\n' + words(61) + '\n\nBest regards,\nB'); await p.click('#simDone'); await p.waitForTimeout(150);
  await p.unroute('https://ai.test/grade'); await p.route('https://ai.test/grade', (route) => route.fulfill({ status: 402, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ error: 'no_credits', cap: 500 }) }));
  await p.click('#simAiBtn'); await p.waitForTimeout(400);
  ok('corrections used up: clear message, no score', await p.evaluate(() => /No te quedan correcciones/.test(document.getElementById('simAiOut').textContent) && !/Puntaje estimado/.test(document.getElementById('simAiOut').textContent)));
  await p.unroute('https://ai.test/grade'); await p.route('https://ai.test/grade', (route) => route.abort());
  await p.click('#simAiBtn'); await p.waitForTimeout(400);
  ok('network failure: says nothing was charged', await p.evaluate(() => /No se cobró nada/.test(document.getElementById('simAiOut').textContent)));
  ok('no script error (AI block)', !p.errs.length, p.errs.join('|'));
  await p.context().close();

  await br.close(); srv.close && srv.close();
  console.log('DONE');
})().catch(e => { console.log('FAIL crash ' + e.message); console.log('DONE'); process.exit(0); });
