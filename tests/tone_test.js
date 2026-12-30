const { chromium } = require('playwright');
// Browser test for connectors by tone (informal / semiformal / formal) in Written Expression. Run from the repository root:
//   node tests/tone_test.js
// Prints PASS / FAIL per check, then DONE.
const path = require('path');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const ok = (n, c, x) => console.log((c ? 'PASS ' : 'FAIL ') + n + (x !== undefined ? ' ' + x : ''));
const serve = require('./serve');
(async () => {
  const srv = await serve(dir), b = await chromium.launch();
  const open = async (seed = {}) => {
    const ctx = await b.newContext({ viewport: { width: 1024, height: 900 } });
    await ctx.addInitScript((s) => { localStorage.setItem('pc_onboarding_done', '1'); localStorage.setItem('pc_tips_off', 'true'); if (!sessionStorage.getItem('f')) { sessionStorage.setItem('f', '1'); for (const k in s) localStorage.setItem(k, s[k]); } }, seed);
    const p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
    await p.goto(srv.url); await p.waitForTimeout(300); p.ctx = ctx; return p;
  };
  let p = await open();

  // ---------- pure logic ----------
  const all = await p.evaluate(() => Bank.list('connectors').map(c => ({ w: c.fr, t: c.tone })));
  ok('34 connectors, each with a valid tone', all.length === 34 && all.every(c => ['formal', 'semiformal', 'informal'].includes(c.t)));
  const cnt = (k) => all.filter(c => c.t === k).length;
  ok('split 15 formal / 7 informal / 12 semiformal', cnt('formal') === 15 && cnt('informal') === 7 && cnt('semiformal') === 12, `${cnt('formal')}/${cnt('informal')}/${cnt('semiformal')}`);
  const lv = ['A1', 'A2', 'B1', 'B2', 'C1'];
  for (const tone of ['formal', 'informal', 'semiformal']) {
    const r = await p.evaluate(([lvs, tn]) => {
      let bad = 0, none = 0;
      for (const l of lvs) for (const k of ['opinion', 'letter']) {
        const P = Levels.pools(l, k, tn);
        if (!P) { none++; continue; }
        for (const c of P[0].concat(P[1])) { const t = Levels.toneOf(c); if (!(t === tn || t === 'semiformal')) bad++; }
        for (let i = 0; i < 60; i++) { const [a, c] = Levels.connectors(l, k, tn); if (!a || !c || [a, c].some(x => !(Levels.toneOf(x) === tn || Levels.toneOf(x) === 'semiformal'))) bad++; }
      }
      return { bad, none };
    }, [lv, tone]);
    ok(`tone ${tone}: draws and pools only hold that tone plus semiformal`, r.bad === 0, JSON.stringify(r));
  }
  const nei = await p.evaluate(() => { const P = Levels.pools('B2', 'opinion', 'formal'); const n = P[0].concat(P[1]); return { semiformal: n.some(c => Levels.toneOf(c) === 'semiformal'), informal: n.some(c => Levels.toneOf(c) === 'informal') }; });
  ok('formal shows semiformal words and no informal ones', nei.semiformal && !nei.informal, JSON.stringify(nei));
  const a1w = await p.evaluate(() => { return ['opinion', 'letter'].flatMap(k => { const P = Levels.pools('A1', k, 'informal'); return P[0].concat(P[1]).map(c => c.fr); }); });
  ok('A1 informal offers (opinion + letter) First, Then, Because, But, Next (After that starts at A2)', ['First', 'Then', 'Because', 'But', 'Next'].every(w => a1w.includes(w)), a1w.join(','));
  ok('Next / After that are informal, For instance is semiformal', await p.evaluate(() => { const g = (w) => Bank.list('connectors').find(c => c.fr === w).tone; return g('Next') === 'informal' && g('After that') === 'informal' && g('For instance') === 'semiformal'; }));
  const a1 = await p.evaluate(() => { const P = Levels.pools('A1', 'opinion', 'informal'); return P && P[0].length >= 1 && P[1].length >= 1; });
  ok('A1 informal still has a develop and a close connector', !!a1);
  const anyOk = await p.evaluate(() => lvlsOk = ['A1', 'A2', 'B1', 'B2', 'C1'].every(l => ['opinion', 'letter'].every(k => Levels.connectors(l, k, '').length === 2 && Levels.connectors(l, k).length === 2)));
  ok('no tone (Any, or a prompt without tone): still 2 connectors at every level', anyOk);
  const fb = await p.evaluate(() => {
    const o = Levels.toneOk; Levels.toneOk = (c, tn) => !tn;
    const P = Levels.poolsTone('A2', 'opinion', 'formal'), C = Levels.connectors('A2', 'opinion', 'formal');
    Levels.toneOk = o; return { used: P && P[2], n: C.length };
  });
  ok('a tone with fewer than 2 options falls back to everything (never fails)', fb.used === '' && fb.n === 2, JSON.stringify(fb));
  ok('connectors without a tone field count as semiformal', await p.evaluate(() => Levels.toneOf({ fr: 'x', type: 'cause' }) === 'semiformal' && Levels.toneOk({ fr: 'x' }, 'formal') && Levels.toneOk({ fr: 'x' }, 'informal')));
  await p.ctx.close();

  // ---------- phones: the option rows stay inside the card ----------
  p = await open(); await p.click('#tab2');
  for (const w of [320, 360, 412]) for (const l of ['en', 'es', 'fr']) {
    await p.setViewportSize({ width: w, height: 800 }); await p.evaluate((x) => setLang(x), l);
    const m = await p.evaluate(() => {
      const own = ['m2own', 'm2ownToneLabel', 'm2ownToneGroup', 'm2ownToneSel'].map($), was = own.map(e => e.hidden); own.forEach(e => { e.hidden = false; });
      const r = $('mod2').getBoundingClientRect(), d = document.documentElement;
      const o = { page: d.scrollWidth - d.clientWidth, over: [...document.querySelectorAll('#mod2 *')].filter(x => x.getBoundingClientRect().right > r.right + 1).length };
      own.forEach((e, i) => { e.hidden = was[i]; }); return o;
    });
    ok(`${w} px, ${l}: tone and topic rows stay inside the card`, m.page <= 0 && m.over === 0, JSON.stringify(m));
  }
  await p.evaluate(() => setLang('es'));
  const vis = (q) => p.evaluate((x) => getComputedStyle(document.querySelector(x)).display !== 'none', q);
  ok('phone: the tone is a list, not buttons', await vis('#m2connToneSel') && !(await vis('#m2connToneGroup')));
  ok('phone: the list has the same 4 options, in the interface language', await p.evaluate(() => [...$('m2connToneSel').options].map(o => o.textContent).join() === [...document.querySelectorAll('#m2connToneGroup button')].map(b => b.textContent).join() && $('m2connToneSel').options[0].textContent === 'Cualquiera'));
  await p.selectOption('#m2connToneSel', 'formal');
  ok('phone: choosing in the list sets, saves and presses the tone', await p.evaluate(() => $('m2connToneSel').value === 'formal' && store.get('pc_conn_tone') === 'formal' && document.querySelector('#m2connToneGroup [data-ctone=formal]').getAttribute('aria-pressed') === 'true'));
  await p.reload(); await p.click('#tab2');
  ok('phone: the tone is remembered after a reload', await p.evaluate(() => $('m2connToneSel').value === 'formal'));
  await p.click('[data-cmode=free]'); ok('phone: free connectors hide the list', !(await vis('#m2connToneSel')));
  await p.setViewportSize({ width: 820, height: 1000 }); await p.click('[data-cmode=random]');
  ok('tablet: buttons, no list', await vis('#m2connToneGroup') && !(await vis('#m2connToneSel')));
  ok('no script error (phone list)', !p.errs.length, p.errs.join('|'));
  await p.ctx.close();

  // ---------- UI ----------
  p = await open({ pc_conn_tone: JSON.stringify('informal') });
  await p.click('#tab2'); await p.waitForTimeout(200);
  ok('tone group has 4 buttons (Any + 3 tones)', await p.evaluate(() => document.querySelectorAll('#m2connToneGroup [data-ctone]').length === 4));
  ok('saved tone is pressed', await p.evaluate(() => document.querySelector('#m2connToneGroup [data-ctone="informal"]').getAttribute('aria-pressed') === 'true'));
  await p.click('#m2startBtn'); await p.waitForTimeout(150);
  ok('Surprise with informal draws 2 informal/semiformal connectors', await p.evaluate(() => { const w = [...document.querySelectorAll('#m2conns .chip b')].map(e => e.textContent); return w.length === 2 && w.every(x => { const c = Bank.list('connectors').find(k => k.fr === x); return c && ['informal', 'semiformal'].includes(Levels.toneOf(c)); }); }));
  await p.ctx.close();

  p = await open({ pc_conn_mode: JSON.stringify('pick') });
  await p.click('#tab2'); await p.waitForTimeout(200);
  ok('Choose lists are grouped by tone (optgroups)', await p.evaluate(() => document.querySelectorAll('#m2pickDev optgroup').length >= 1 && document.querySelectorAll('#m2pickTurn optgroup').length >= 1));
  await p.click('#m2connToneGroup [data-ctone="formal"]'); await p.waitForTimeout(150);
  ok('Choose with formal: no informal word offered', await p.evaluate(() => [...document.querySelectorAll('#m2pickDev option, #m2pickTurn option')].every(o => { const c = Bank.list('connectors').find(k => o.textContent.indexOf(k.fr + ' ·') === 0); return c && Levels.toneOf(c) !== 'informal'; })));
  ok('tone choice is saved', await p.evaluate(() => JSON.parse(localStorage.getItem('pc_conn_tone')) === 'formal'));
  await p.ctx.close();

  p = await open({ pc_conn_mode: JSON.stringify('free') });
  await p.click('#tab2'); await p.waitForTimeout(200);
  ok('Free mode hides the tone group', await p.evaluate(() => document.getElementById('m2connToneGroup').hidden));
  ok('no page errors', p.errs.length === 0, p.errs.join(' | '));
  await p.ctx.close();
  await b.close(); srv.close(); console.log('DONE');
})().catch(e => { console.log('FAIL crash ' + e.message); console.log('DONE'); process.exit(1); });
