const { chromium } = require('playwright');
// Connector form check without AI (js/conn-form.js, Written Expression). Run from the repository root:
//   node tests/conn_form_test.js
// 1) each rule finds its mistake, 2) correct English gives no remark (hand-picked traps + every English text of the app), 3) both result screens in EN / ES / FR.
// Prints PASS / FAIL per check, then DONE.
const path = require('path'), fs = require('fs');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const ok = (n, c, x) => console.log((c ? 'PASS ' : 'FAIL ') + n + (x !== undefined ? ' ' + x : ''));
const serve = require('./serve');
const WRONG = [
  ['However the winter is long.', 'comma:However'], ['It was late. Therefore we left.', 'comma:Therefore'], ['It was late; therefore we left.', 'comma:Therefore'],
  ['For example many cities have free buses.', 'comma:For example'], ['In addition the bus is cheap.', 'comma:In addition'], ['As a result we stayed home.', 'comma:As a result'], ['Finally I would stay.', 'comma:Finally'],
  ['Although it is expensive, but I like it.', 'twice:Although'], ['Because I was tired, so I stayed home.', 'twice:Because'],
  ['Although, the job is hard, it pays well.', 'nocomma:Although'], ['We left. Because, it was late.', 'nocomma:Because'],
  ['I stayed at home. Because I was tired. It was fine.', 'sub:Because'], ['Although the job is tiring.', 'sub:Although'],
  ['We went out in spite the rain.', 'spite:In spite of'], ['We went out despite of the rain.', 'despite:Despite'],
  ['I was late due to I missed the bus.', 'noun:Due to'], ['I left because of I was sick.', 'noun:Because of'], ['I study in order to improving my English.', 'order:In order to'],
  ['I like it because it is calm, because it is cheap, and because it is near my job.', 'repeat:Because'], ['Then, I got up. Then, I had breakfast.', 'row:Then']
];
const RIGHT = [
  'However, the winter is long.', 'The winter, however, is long.', 'However hard I try, I am late.', 'However you do it, it works.', 'However the story ends, I liked it.', 'On Monday, however, we went out.',
  'In addition to the price, the area is calm.', 'As a result of the storm, the flight was cancelled.', 'First of all, I want to thank you.', 'First impressions matter.', 'First, I would like to thank you.',
  'Then we walked home.', 'Next week I will call you.', 'So I decided to stay.', 'Besides the price, I like the area.', 'Instead of the bus, we took a taxi.', 'To begin with the basics, open the book.', 'After that day, we never spoke.',
  'Although it is expensive, I like it, but my wife does not.', 'Although small but comfortable, the room was cold.', 'Although it is small, I like it.', 'Although, as I said, it is small, I like it.',
  'Because I was late, so many people waited.', 'Because of the rain we stayed home.', 'Why do I like it? Because it is calm.', 'I like it because it is calm.', 'Because I was tired, I stayed home.',
  'I live 3.5 km away. I walk.', 'We met at 9 a.m. however long it took.', 'Although the job is', 'In spite of the rain, we went out.', 'In spite of it, we went out.', 'Despite of course being late, we went in.', 'Due to the storm, we stayed.',
  'I called in order to bring the forms.', 'I am writing in order to ask for a refund.', 'My first day was hard. The first week was long. My first job was in a shop.', 'I have lived here since 2020. Since then, I work here. Since May, I study.',
  'I was tired because of the noise, because it was late.', 'Therefore, the plan failed.\nFinally, we left.', 'It was raining. Even so, we went out.', 'For example: buses, trains and bikes.', 'I told him, “However, it is late.”'
];
(async () => {
  const srv = await serve(dir), b = await chromium.launch(), errs = [];
  const open = async (ui, mode, width) => {
    const ctx = await b.newContext({ viewport: { width, height: 800 } });
    await ctx.addInitScript(([l, m]) => { localStorage.setItem('pc_onboarding_done', '1'); localStorage.setItem('pc_tips_off', 'true'); localStorage.setItem('pc_lang', JSON.stringify(l)); localStorage.setItem('pc_conn_mode', JSON.stringify(m)); }, [ui, mode]);
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message)); await p.goto(srv.url); await p.waitForTimeout(300); return p;
  };
  let p = await open('en', 'free', 1024);
  const scan = (list) => p.evaluate(a => a.map(x => ConnForm.scan(x).map(h => h.kind + ':' + h.w)), list);
  (await scan(WRONG.map(x => x[0]))).forEach((r, i) => ok('finds ' + WRONG[i][1] + ' in: ' + WRONG[i][0], r.length === 1 && r[0] === WRONG[i][1], r.join(',')));
  (await scan(RIGHT)).forEach((r, i) => ok('silent on: ' + RIGHT[i].replace('\n', ' / '), !r.length, r.join(',')));
  ok('at most three remarks', (await scan([WRONG.map(x => x[0]).join(' ')]))[0].length === 3);
  /* Every English sentence the app itself shows: none may get a form remark (repetition is a style note, so it is not counted here). */
  const own = await p.evaluate(() => {
    const out = new Set(), walk = (o, d) => { if (d > 9 || o == null) return; if (typeof o === 'string') { if (o.split(' ').length > 3) out.add(o); } else if (typeof o === 'object') Object.keys(o).forEach(k => { if (k !== 'es' && k !== 'fr') walk(o[k], d + 1); }); };
    walk(window.PC_BANK.langs.en, 0); walk(window.PC_KIT || {}, 0); walk(window.PC_SIM || [], 0);
    const bad = []; out.forEach(s => ConnForm.scan(s).forEach(h => { if (h.kind !== 'repeat' && h.kind !== 'row') bad.push(h.kind + ': ' + h.f); })); return { n: out.size, bad };
  });
  ok('no remark on the English texts of the app', own.n > 300 && !own.bad.length, own.n + ' texts ' + own.bad.slice(0, 8).join(' | '));
  const TEXT = 'I like my city because it is calm. However the winter is long. Although it is cold, but I like walking. I go out in spite the snow.';
  const CLAIM = /good use|buen uso|bonne utilisation|well used|bien usado|bien utilisé/i;
  for (const [ui, mode, width] of [['en', 'free', 1024], ['es', 'free', 360], ['fr', 'random', 360], ['es', 'random', 1024], ['en', 'pick', 360]]) {
    for (const clean of [false, true]) {
      p = await open(ui, mode, width); const n = `${ui} ${mode} ${width}${clean ? ' clean text' : ''}: `;
      await p.click('#tab2'); await p.click('#m2startBtn'); await p.click('#m2skipBtn');
      const conns = await p.evaluate(() => [...document.querySelectorAll('#m2conns .chip b')].map(x => x.textContent));
      const used = clean ? (conns.length ? await p.evaluate((w) => Bank.list('connectors').filter(c => w.includes(c.fr)).map(c => c.ex).join(' '), conns) : 'I like my city because it is calm. However, the winter is long.') : TEXT;
      await p.evaluate((v) => { const e = document.getElementById('m2editor'); e.value = v; e.dispatchEvent(new Event('input')); }, used);
      await p.click('#m2finishBtn'); await p.waitForTimeout(200);
      const r = await p.evaluate(() => ({ li: document.querySelectorAll('#rvForm li').length, form: (document.getElementById('rvForm') || {}).textContent || '', note: document.getElementById('rvFormNote').textContent, none: t('m2cfNone'), all: document.getElementById('resultsView').textContent, wide: document.documentElement.scrollWidth > innerWidth }));
      ok(n + (clean ? 'says there is nothing to check in the form' : 'three remarks'), clean ? r.form === r.none : r.li === 3, r.form.slice(0, 200));
      ok(n + 'the note says it does not judge the meaning', /meaning|sentido|sens/.test(r.note) && /IA|AI/.test(r.note));
      ok(n + 'never claims a good use', !CLAIM.test(r.all) && !/undefined/.test(r.all));
      ok(n + 'not wider than the screen', !r.wide);
      await p.context().close();
    }
  }
  ok('no script error', !errs.length, errs.join(' | '));
  await b.close(); srv.close(); console.log('DONE');
})().catch(e => { console.log('FAIL crash ' + e.message); console.log('DONE'); process.exit(1); });
