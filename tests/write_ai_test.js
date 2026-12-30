const { chromium } = require('playwright');
// Browser test for the AI correction of Written Expression (js/write-ai.js) and the own topic with tone. The function is simulated: no network, no keys.
//   node tests/write_ai_test.js     Prints PASS / FAIL per check, then DONE.
const path = require('path'), dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const ok = (n, c, x) => console.log((c ? 'PASS ' : 'FAIL ') + n + (x !== undefined && !c ? ' ' + x : ''));
const serve = require('./serve'), URL_AI = 'https://ai.test/';
const TEXT = 'I has a <b>cat</b>. She like milk.';
const ANSWER = { good: ['Bien.'], errors: [{ original: 'I has', fix: 'I have', why: 'Con I va have.', at: 0 }, { original: 'like', fix: 'likes', why: 'Falta la -s.', at: 24 }], task_check: 'Se entiende.', corrected: 'x', left: 9 };
(async () => {
  const srv = await serve(dir), b = await chromium.launch();
  const open = async (o = {}) => {
    const ctx = await b.newContext({ viewport: o.vp || { width: 1024, height: 900 } });
    await ctx.addInitScript((s) => { if (sessionStorage.getItem('f')) return; sessionStorage.setItem('f', '1'); for (const k in s) localStorage.setItem(k, s[k]); },
      Object.assign({ pc_onboarding_done: '1', pc_tips_off: 'true', pc_lang: '"es"', pc_plang: '"en"', pc_level: '"A1"', pc_conn_mode: '"free"', pc_kit: '{"en-A1A2":1}', pc_kit_lic: JSON.stringify({ key: 'ABCD-1234-EFGH', ed: 'en-A1A2', at: 9e15 }) }, o.seed));
    const p = await ctx.newPage(); p.errs = []; p.sent = []; p.asked = []; p.reply = { status: 200, body: ANSWER };
    p.on('pageerror', e => p.errs.push(e.message));
    await p.route(URL_AI, async (r) => { const q = JSON.parse(r.request().postData()); if (q.balance) { p.asked.push(q); return r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ left: 500, cap: 500 }) }); } p.sent.push(q); if (p.reply === 'net') return r.abort(); await new Promise(x => setTimeout(x, 150)); await r.fulfill({ status: p.reply.status, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(p.reply.body) }).catch(() => {}); });
    await p.route('https://plume-license.lifeandgently.workers.dev/', r => r.abort());
    await p.goto(srv.url); await p.waitForTimeout(300);
    await p.evaluate((u) => { SITE.writeAI.url = u; showMod(2); }, o.off ? '' : URL_AI); return p;
  };
  const vis = (p, s) => p.evaluate((q) => { const e = document.querySelector(q); return !!e && e.getClientRects().length > 0; }, s);
  const write = async (p, text) => { await p.click('#m2startBtn'); await p.click('#m2skipBtn'); await p.evaluate((v) => { const e = $('m2editor'); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, text); await p.click('#m2finishBtn'); await p.waitForTimeout(100); };

  // ---- off: nothing changes for the published app
  let p = await open({ off: true, seed: { pc_own_topic: 'true', pc_own_tone: '"formal"' } });
  ok('the repository points to the deployed function; aiPitch stays off', /writeAI: \{ url: 'https:\/\/plume-ai-correct\.lifeandgently\.workers\.dev\/' \}/.test(require('fs').readFileSync(path.join(dir, 'js', 'config.js'), 'utf8')) && await p.evaluate(() => SITE.aiPitch === false));
  ok('off: no topic or tone selector, normal prompt', !(await vis(p, '#m2own')) && !(await vis(p, '#m2ownHint')) && await p.evaluate(() => !$('m2startBtn').disabled));
  await write(p, TEXT); ok('off: no AI block in the results', !(await vis(p, '#rvAi')) && !p.sent.length);

  // ---- where it is not tested, it does not show
  for (const [n, seed] of [['no kit', { pc_kit: '{}' }], ['only a French kit', { pc_kit: '{"fr-A1A2":1}' }]]) {
    p = await open({ seed }); const sel = await vis(p, '#m2own'); await write(p, TEXT); ok('hidden with ' + n, !sel && !(await vis(p, '#rvAi')));
  }
  p = await open({ seed: { pc_conn_mode: '"random"' } }); ok('the topic selector is only in Free mode', !(await vis(p, '#m2own')));

  // ---- tone guide: free, with the AI off too, three languages
  const TG = '#m2toneAll', guide = (q) => q.evaluate(() => ({ cards: document.querySelectorAll('#m2toneAll .tone-card').length, sum: document.querySelector('#m2toneAll summary').textContent, txt: $('m2toneAll').textContent }));
  p = await open({ off: true, seed: { pc_kit: '{}' } }); ok('tone guide: visible and closed with the AI off and no kit', (await vis(p, TG)) && !(await p.evaluate(() => $('m2toneAll').open)));
  await p.click(TG + ' summary'); let g = await guide(p); ok('tone guide: opens with the three tones and the name of the kit', (await vis(p, '.tone-card')) && g.cards === 3 && /¿Qué tono uso\?/.test(g.sum) && /neutro/.test(g.txt));
  for (const [l, re] of [['en', /Which tone/], ['fr', /Quel ton/]]) { await p.evaluate((x) => setLang(x), l); g = await guide(p); ok('tone guide in ' + l + ', still open', re.test(g.sum) && await vis(p, '.tone-card'), g.sum); }
  await p.click('#m2startBtn'); ok('tone guide: out of the way while writing', !(await vis(p, TG)));
  p = await open({ off: true, vp: { width: 390, height: 800 } }); await p.click(TG + ' summary'); ok('tone guide on a phone: no sideways scroll', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));

  // ---- levels B1 to C1, optional ideas, unfinished sentences and corrections that could not be placed
  for (const lv of ['B1', 'C1']) { p = await open({ seed: { pc_level: `"${lv}"`, pc_ai_ok: 'true' } }); await write(p, TEXT); ok('level ' + lv + ': own topic and AI block', await vis(p, '#rvAi')); }
  p.reply = { status: 200, body: Object.assign({}, ANSWER, { unfinished: [{ original: 'milk.', why: 'Falta terminar.', at: 28 }], missed: [{ original: 'zzz', fix: 'yyy', why: 'No esta.' }], suggestions: [{ original: 'a <b>', suggestion: 'one <i>', why: 'Mas claro.' }] }) };
  await p.waitForTimeout(200); ok('corrections left are visible before deciding; the text is not sent', /500 de 500/.test(await p.textContent('#waBal')) && !p.sent.length && p.asked.length > 0 && p.asked.every(q => !('text' in q)));
  await p.click('#waBtn'); await p.waitForSelector('#waRes');
  ok('blocks apart: to finish, to check by hand, optional', /milk\./.test(await p.textContent('#waOpen')) && /yyy/.test(await p.textContent('#waMissed')) && /one <i>/.test(await p.textContent('#waSug')) && !(await p.$('#waSug i')));
  ok('none of them enters the corrected text', (await p.textContent('.wa-text')) === 'I have a <b>cat</b>. She likes milk.');
  if (process.env.SHOT) await p.locator('#rvAi').screenshot({ path: process.env.SHOT + '/ia.png' });
  p = await open({ seed: { pc_ai_ok: 'true' } }); await write(p, TEXT); await p.click('#waBtn'); await p.waitForSelector('#waRes'); ok('without extras, no empty blocks', !(await p.$('#waOpen, #waMissed, #waSug')));

  // ---- with a prompt
  p = await open(); ok('Free mode shows the topic selector, tone hidden while there is a prompt', (await vis(p, '#m2own')) && !(await vis(p, '#m2ownToneGroup')));
  await write(p, TEXT); ok('the AI block shows', await vis(p, '#rvAi'));
  await p.click('#waBtn'); ok('without consent nothing is sent', !p.sent.length && (await p.textContent('#waMsg')).length > 5);
  await p.check('#waOk'); await p.click('#waBtn'); await p.waitForTimeout(40);
  ok('while it works the button is blocked', await p.evaluate(() => $('waBtn').disabled));
  await p.waitForSelector('#waRes');
  ok('sends key, prompt id and text; no tone with a prompt', p.sent.length === 1 && p.sent[0].key === 'ABCD-1234-EFGH' && /^en_a1_/.test(p.sent[0].itemId) && p.sent[0].text === TEXT && p.sent[0].lang === 'es' && !('tone' in p.sent[0]), JSON.stringify(p.sent));
  ok('lists every error with its reason', (await p.$$('#waRes .fix-list li')).length === 2 && /Falta la -s/.test(await p.textContent('#waRes')));
  ok('corrected text: learner text with the fixes marked, HTML escaped', (await p.textContent('.wa-text')) === 'I have a <b>cat</b>. She likes milk.' && (await p.$$('.wa-text mark')).length === 2 && !(await p.$('.wa-text b')), await p.textContent('.wa-text'));
  ok('one correction per text: the button is gone', !(await p.$('#waBtn')));
  for (const [l, re] of [['en', /Errors to review/], ['fr', /Erreurs à revoir/], ['es', /Errores para revisar/]]) { await p.evaluate((x) => { setLang(x); }, l); ok('interface in ' + l + ': the answer stays, nothing is asked again', (await vis(p, '#waRes')) && re.test(await p.textContent('#waRes')) && p.sent.length === 1); }
  for (const l of ['en', 'fr']) { p = await open({ seed: { pc_lang: `"${l}"`, pc_ai_ok: 'true' } }); await write(p, TEXT); await p.click('#waBtn'); await p.waitForSelector('#waRes'); ok('interface in ' + l + ': asks for explanations in that language', p.sent[0].lang === l, JSON.stringify(p.sent)); }

  // ---- errors
  p = await open({ seed: { pc_ai_ok: 'true' } }); await write(p, TEXT);
  for (const [n, rep, re] of [['daily limit', { status: 429, body: { error: 'daily_cap' } }, /mañana/], ['unknown', { status: 500, body: {} }, /No se pudo/], ['no connection', 'net', /conexión/]]) {
    p.reply = rep; await p.click('#waBtn'); await p.waitForSelector('#rvAi [role=alert]'); ok('error shown: ' + n, re.test(await p.textContent('#rvAi [role=alert]')) && await p.evaluate(() => !$('waBtn').disabled), await p.textContent('#rvAi'));
  }
  p.reply = { status: 200, body: { good: [], errors: [], task_check: '', corrected: TEXT } }; await p.click('#waBtn'); await p.waitForSelector('#waRes'); ok('a retry works, and a text with no errors says so', /No encontramos errores/.test(await p.textContent('#waRes')));

  // ---- own topic + tone
  p = await open({ seed: { pc_ai_ok: 'true' } }); await p.click('[data-topic=own]');
  ok('own topic: three tones, none chosen, start blocked, no note about a situation', !(await vis(p, '#m2modeHint')) && (await p.$$('#m2ownToneGroup button')).length === 3 && await p.evaluate(() => $('m2startBtn').disabled && !document.querySelector('#m2ownToneGroup [aria-pressed=true]')));
  for (const tone of ['formal', 'informal', 'semiformal']) { await p.click(`[data-otone=${tone}]`); ok('tone ' + tone + ': chosen, explained, start open', await p.evaluate((k) => !$('m2startBtn').disabled && document.querySelector('#m2ownToneGroup [aria-pressed=true]').dataset.otone === k && $('m2ownHint').textContent.length > 20, tone)); }
  await p.click('#m2startBtn'); ok('while writing: own topic text and tone chip', /Tema libre/.test(await p.textContent('#m2prompt')) && /semiformal/.test(await p.textContent('#m2tone')));
  await p.evaluate(() => Modules[2].retry()); await write(p, TEXT); await p.click('#waBtn'); await p.waitForSelector('#waRes');
  ok('own topic sends the chosen tone and the level', p.sent[0].itemId === 'own' && p.sent[0].tone === 'semiformal' && p.sent[0].level === 'A1', JSON.stringify(p.sent));
  await p.evaluate(() => { Results.hide(); Modules[2].next(); }); ok('another exercise keeps the own topic', await p.evaluate(() => document.querySelector('[data-topic=own]').getAttribute('aria-pressed') === 'true'));
  await p.reload(); await p.waitForTimeout(300); await p.evaluate((u) => { SITE.writeAI.url = u; showMod(2); }, URL_AI);
  ok('topic and tone are remembered', await p.evaluate(() => document.querySelector('[data-topic=own]').getAttribute('aria-pressed') === 'true' && document.querySelector('[data-otone=semiformal]').getAttribute('aria-pressed') === 'true'));
  await p.click('[data-cmode=random]'); ok('Surprise mode goes back to a prompt with 2 connectors', await p.evaluate(() => $('m2own').hidden && !$('m2startBtn').disabled && document.querySelectorAll('#m2conns .chip').length === 2 && !/Tema libre/.test($('m2prompt').textContent)));
  await p.click('[data-cmode=free]'); await p.click('[data-topic=prompt]'); ok('back to a prompt from the own topic', (await vis(p, '#m2modeHint')) && await p.evaluate(() => $('m2ownToneGroup').hidden && !/Tema libre/.test($('m2prompt').textContent)));
  await p.click('[data-topic=own]'); await p.evaluate(() => setLang('fr')); ok('interface in French: the own topic stays, translated', await p.evaluate(() => !$('m2own').hidden && /Sujet libre/.test($('m2prompt').textContent)));
  ok('no page errors', !p.errs.length, p.errs.join('|'));

  p = await open({ vp: { width: 390, height: 800 }, seed: { pc_ai_ok: 'true', pc_own_topic: 'true', pc_own_tone: '"formal"' } });
  const fits = () => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
  const f1 = await fits(); await write(p, TEXT); await p.click('#waBtn'); await p.waitForSelector('#waRes'); ok('phone: no sideways scroll', f1 && await fits());
  await b.close(); srv.close(); console.log('DONE');
})().catch(e => { console.log('FAIL crash ' + e.message.split('\n').slice(0, 4).join(' ')); console.log('DONE'); process.exit(0); });
