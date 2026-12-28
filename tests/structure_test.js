const { chromium } = require('playwright');
// Structure of the app files (js/ split by module). Run from the repository root: node tests/structure_test.js [folder]
// Checks: every script in index.html exists and carries the same ?v= as style.css; the page loads with no 404, no script error
// and no console error; no top-level name of js/ collides with a built-in name of the browser window; the shell sees the
// three modes with their hooks. Needs Playwright with Chromium. Prints PASS / FAIL per check, then DONE.
const fs = require('fs'), path = require('path');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const ok = (n, c, x) => console.log((c ? 'PASS ' : 'FAIL ') + n + (x !== undefined ? ' ' + x : ''));
const serve = require('./serve');

(async () => {
  const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  const local = [...html.matchAll(/<(?:script|link)[^>]+(?:src|href)="([^"#:]+\.(?:js|css))(\?v=([\w.-]+))?"/g)].map(m => ({ file: m[1], v: m[3] || '' }));
  const css = local.find(x => x.file === 'style.css');
  ok('index.html lists local scripts', local.filter(x => x.file.endsWith('.js')).length >= 3, local.length);
  ok('every local file exists', local.every(x => fs.existsSync(path.join(dir, x.file))), JSON.stringify(local.filter(x => !fs.existsSync(path.join(dir, x.file)))));
  ok('every local file has the same ?v= as style.css', !!css && css.v && local.every(x => x.v === css.v), JSON.stringify(local.filter(x => !css || x.v !== css.v)));
  const jsDir = path.join(dir, 'js'), listed = local.filter(x => x.file.startsWith('js/')).map(x => x.file.slice(3));
  const onDisk = fs.readdirSync(jsDir).filter(f => f.endsWith('.js'));
  ok('every file of js/ is loaded by index.html', onDisk.every(f => listed.includes(f)), JSON.stringify(onDisk.filter(f => !listed.includes(f))));
  ok('js/boot.js loads last', listed[listed.length - 1] === 'boot.js', listed.join(','));

  // Top-level names declared by the js/ files (const / let / function / class at column 0, plus "const A = …, B = …" on one line).
  const names = new Map();
  for (const f of onDisk) for (const line of fs.readFileSync(path.join(jsDir, f), 'utf8').split('\n')) {
    const m = /^(?:const|let|var|function|class)\s+([\w$]+)/.exec(line); if (!m) continue;
    const found = [m[1]];
    if (/^(const|let) /.test(line)) for (const x of line.matchAll(/,\s*([A-Z_][\w$]*)\s*=/g)) found.push(x[1]);
    found.forEach(n => names.set(n, (names.get(n) || []).concat(f)));
  }
  const dup = [...names].filter(([, fs_]) => fs_.length > 1);
  ok('each top-level name is declared in one file only', !dup.length, JSON.stringify(dup));

  const srv = await serve(dir), br = await chromium.launch();
  const blank = await br.newPage();
  await blank.setContent('<!doctype html><title>x</title>');
  const clash = await blank.evaluate((list) => list.filter(n => n in window), [...names.keys()]);
  ok('no top-level name shadows a built-in name of window', !clash.length, clash.join(','));

  const ctx = await br.newContext({ viewport: { width: 1024, height: 900 } });
  await ctx.addInitScript(() => { localStorage.setItem('pc_onboarding_done', '1'); localStorage.setItem('pc_tips_off', 'true'); });
  const p = await ctx.newPage(), errs = [], cons = [], miss = [];
  p.on('pageerror', e => errs.push(e.message));
  p.on('console', m => { if (m.type() === 'error') cons.push(m.text()); });
  p.on('response', r => { if (r.url().startsWith('http://127.0.0.1') && r.status() >= 400) miss.push(r.status() + ' ' + r.url()); });
  await p.goto(srv.url); await p.waitForTimeout(400);
  ok('no local file answers with an error', !miss.length, miss.join(' | '));
  ok('no script error on load', !errs.length, errs.join(' | '));
  ok('no console error on load', !cons.filter(c => !/tailwind|cloudflareinsights|ERR_|net::/i.test(c)).length, cons.join(' | '));
  ok('the shell sees the three modes with their hooks', await p.evaluate(() => [1, 2, 3].every(n => Modules[n] && ['mount', 'unmount', 'onLang'].every(h => typeof Modules[n][h] === 'function'))));
  ok('the services are ready', await p.evaluate(() => [typeof Timers, typeof Results, typeof Bank, typeof Levels, typeof LB, typeof Board, typeof Feedback, typeof Welcome].every(x => x === 'object')));
  ok('the feedback link carries the version', await p.evaluate((v) => (document.getElementById('fbLink').href.includes('v=' + v)) || !/^https:/.test(SITE.feedbackForm), css.v));
  // Ranking switch (SITE.ranking in js/config.js): while it is off, no way into the ranking from the header or the Sprint results.
  if (!(await p.evaluate(() => SITE.ranking))) {
    ok('ranking off: header button hidden', await p.evaluate(() => getComputedStyle(document.getElementById('boardBtn')).display === 'none'));
    await p.evaluate(() => { const t = [...document.querySelectorAll('#source span')].map(s => s.textContent).join(''); const f = document.getElementById('field'); f.focus(); f.value = t; f.dispatchEvent(new Event('input', { bubbles: true })); });
    await p.waitForTimeout(400); await p.evaluate(() => { const b = document.getElementById('finishBtn'); if (b && !b.hidden) b.click(); }); await p.waitForTimeout(400);
    ok('ranking off: Sprint results open without the ranking block', await p.evaluate(() => !document.getElementById('resultsView').hidden && !document.getElementById('rvBoard')));
    ok('ranking off: Board.open() does nothing', await p.evaluate(() => { Board.open(); return document.getElementById('boardSheet').hidden; }));
  }
  // Tone of the Written Expression prompts (bank field `tone`, A1/A2): valid values everywhere it is set, every A1/A2 prompt has one,
  // and the chip next to the level shows it in the interface language.
  const toneBad = await p.evaluate(() => ['fr', 'en', 'es'].flatMap(l => ((PC_BANK.langs[l] || {}).improv || []).filter(x => (x.tone !== undefined && ['semiformal', 'formal', 'informal'].indexOf(x.tone) === -1) || ((x.level === 'A1' || x.level === 'A2') && !x.tone)).map(x => x.id)));
  ok('every A1/A2 Written Expression prompt has a valid tone', !toneBad.length, toneBad.join(','));
  for (const [ui, word] of [['en', 'Tone: '], ['es', 'Tono: '], ['fr', 'Ton : ']]) {
    const c2 = await br.newContext({ viewport: { width: 412, height: 900 } });
    await c2.addInitScript((ui) => { localStorage.setItem('pc_onboarding_done', '1'); localStorage.setItem('pc_tips_off', 'true'); localStorage.setItem('pc_onboarding_at', String(Date.now())); localStorage.setItem('pc_lang', JSON.stringify(ui)); localStorage.setItem('pc_plang', '"en"'); localStorage.setItem('pc_level', '"A2"'); }, ui);
    const q = await c2.newPage(); await q.goto(srv.url); await q.waitForTimeout(300); await q.click('#tab2'); await q.waitForTimeout(300);
    const chip = await q.evaluate(() => { const e = document.getElementById('m2tone'); return e && !e.hidden ? e.textContent : ''; });
    ok(`tone chip shows in the ${ui} interface`, chip.startsWith(word) && chip.length > word.length, chip);
    await c2.close();
  }
  // Kit layer (js/kit.js): with no code configured the tone chip opens a note about the kit and no code form; a right code
  // (its SHA-256 injected into SITE.kitCodes for the test) unlocks the guide, a wrong one does not, and the unlock survives a reload.
  {
    const c3 = await br.newContext({ viewport: { width: 412, height: 900 } });
    await c3.addInitScript(() => { localStorage.setItem('pc_onboarding_done', '1'); localStorage.setItem('pc_onboarding_at', String(Date.now())); localStorage.setItem('pc_lang', '"es"'); localStorage.setItem('pc_plang', '"en"'); localStorage.setItem('pc_level', '"A1"'); });
    const q = await c3.newPage(); await q.goto(srv.url); await q.waitForTimeout(300); await q.click('#tab2'); await q.waitForTimeout(300); await q.click('#m2startBtn'); await q.waitForTimeout(150);
    // This block tests the legacy code path (SITE.kitCodes), which runs only while SITE.licenseEndpoint is empty: clear it for these checks.
    await q.evaluate(() => { SITE.licenseEndpoint = ''; });
    ok('kit: no codes in the repository', await q.evaluate(() => Object.keys(SITE.kitCodes || {}).every(k => !(SITE.kitCodes[k] || []).length)));
    ok('kit: the tone chip can be opened for English A1', await q.evaluate(() => !document.getElementById('m2tone').disabled));
    await q.click('#m2tone'); await q.waitForTimeout(100);
    ok('kit: closed kit shows the note and no code form while not on sale', await q.evaluate(() => { const b = document.getElementById('m2toneGuide'); return !b.hidden && b.textContent.includes('Plume Training Kit') && !b.querySelector('form'); }));
    await q.evaluate(async () => { const h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('PLUMETEST01')))].map(b => b.toString(16).padStart(2, '0')).join(''); SITE.kitCodes = { 'en-A1A2': [h] }; });
    await q.click('#m2tone'); await q.click('#m2tone'); await q.waitForTimeout(100);
    ok('kit: on sale, the bubble offers the code form', await q.evaluate(() => !!document.querySelector('#m2toneGuide form')));
    await q.fill('#m2kitInput', 'nope-123'); await q.click('#m2kitForm button'); await q.waitForTimeout(200);
    ok('kit: a wrong code is refused', await q.evaluate(() => /no funciona/.test(document.getElementById('m2kitMsg').textContent) && !localStorage.getItem('pc_kit')));
    await q.fill('#m2kitInput', 'plume-test-01'); await q.click('#m2kitForm button'); await q.waitForTimeout(200);
    ok('kit: the right code (any case, dashes) opens the tone guide', await q.evaluate(() => { const b = document.getElementById('m2toneGuide'); return !!b.querySelector('.kb-title') && !b.querySelector('form'); }));
    await q.reload(); await q.waitForTimeout(300); await q.click('#tab2'); await q.waitForTimeout(300); await q.click('#m2startBtn'); await q.waitForTimeout(150); await q.click('#m2tone'); await q.waitForTimeout(100);
    ok('kit: the unlock is kept on the device', await q.evaluate(() => !!document.querySelector('#m2toneGuide .kb-title')));
    ok('kit: French A1 uses the French guide (fr-A1A2); B1 has no kit', await q.evaluate(() => Kit.edition('fr', 'A1') === 'fr-A1A2' && Kit.edition('en', 'B1') === ''));
    await c3.close();
  }
  // Kit layer, step 3: hints and key words (kit-data.js) appear only with the kit unlocked. The sample entry is copied to every
  // English A1 prompt and text so whichever one is drawn has hints.
  for (const unlocked of [false, true]) {
    const c4 = await br.newContext({ viewport: { width: 412, height: 900 } });
    await c4.addInitScript((u) => { localStorage.setItem('pc_reading', '1'); localStorage.setItem('pc_tips_off', 'true'); localStorage.setItem('pc_onboarding_done', '1'); localStorage.setItem('pc_onboarding_at', String(Date.now())); localStorage.setItem('pc_lang', '"es"'); localStorage.setItem('pc_plang', '"en"'); localStorage.setItem('pc_level', '"A1"'); if (u) localStorage.setItem('pc_kit', JSON.stringify({ 'en-A1A2': 1 })); }, unlocked);
    const q = await c4.newPage(); await q.goto(srv.url); await q.waitForTimeout(300);
    await q.evaluate(() => { const k = PC_KIT['en-A1A2']; PC_BANK.langs.en.improv.forEach(x => { k.writing[x.id] = k.writing.en_a1_01; }); PC_BANK.langs.en.reading.forEach(x => { k.reading[x.id] = k.reading.en_rd_a1_01; }); });
    await q.click('#tab2'); await q.waitForTimeout(200); await q.evaluate(() => Modules[2].next()); await q.click('#m2startBtn'); await q.waitForTimeout(150);
    const help = await q.evaluate(() => !document.getElementById('m2help').hidden);
    ok(`kit hints: writing help ${unlocked ? 'shown with' : 'hidden without'} the kit`, help === unlocked);
    if (unlocked) {
      for (let i = 0; i < 3; i++) await q.click('#m2hintBtn');
      ok('kit hints: three hints, one per tap, then the button stops', await q.evaluate(() => document.querySelectorAll('#m2helpBox .kit-hints li').length === 3 && document.getElementById('m2hintBtn').disabled));
      await q.click('#m2glossBtn');
      ok('kit hints: key words list', await q.evaluate(() => document.querySelectorAll('#m2helpBox .kit-gloss li').length >= 3));
    }
    await q.evaluate(() => { Modules[2].retry(); }); await q.click('#tab3'); await q.waitForTimeout(200); await q.evaluate(() => Modules[3].next()); await q.click('#m3startBtn'); await q.waitForTimeout(150);
    const btns = await q.evaluate(() => document.querySelectorAll('#m3qs .kit-hint-btn').length);
    ok(`kit hints: reading hint buttons ${unlocked ? 'on the 3 questions' : 'absent'}`, btns === (unlocked ? 3 : 0), btns);
    if (unlocked) { await q.click('#m3qs .kit-hint-btn'); ok('kit hints: a reading hint opens in the interface language', await q.evaluate(() => /Busca/.test(document.getElementById('m3hint0').textContent) && !document.getElementById('m3hint0').hidden)); }
    await c4.close();
  }
  await br.close(); srv.close();
  console.log('DONE');
})().catch(e => { console.error(e); process.exit(1); });
