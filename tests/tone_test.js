const { chromium } = require('playwright');
// Browser test for connectors by tone (formal / neutral / informal) in Written Expression. Run from the repository root:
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
    await ctx.addInitScript((s) => { localStorage.setItem('pc_onboarding_done', '1'); if (!sessionStorage.getItem('f')) { sessionStorage.setItem('f', '1'); for (const k in s) localStorage.setItem(k, s[k]); } }, seed);
    const p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
    await p.goto(srv.url); await p.waitForTimeout(300); p.ctx = ctx; return p;
  };
  let p = await open();

  // ---------- pure logic ----------
  const all = await p.evaluate(() => Bank.list('connectors').map(c => ({ w: c.fr, t: c.tone })));
  ok('34 connectors, each with a valid tone', all.length === 34 && all.every(c => ['formal', 'neutral', 'informal'].includes(c.t)));
  const cnt = (k) => all.filter(c => c.t === k).length;
  ok('split 15 formal / 5 informal / 14 neutral', cnt('formal') === 15 && cnt('informal') === 5 && cnt('neutral') === 14, `${cnt('formal')}/${cnt('informal')}/${cnt('neutral')}`);
  const lv = ['A1', 'A2', 'B1', 'B2', 'C1'];
  for (const tone of ['formal', 'informal', 'neutral']) {
    const r = await p.evaluate(([lvs, tn]) => {
      let bad = 0, none = 0;
      for (const l of lvs) for (const k of ['opinion', 'letter']) {
        const P = Levels.pools(l, k, tn);
        if (!P) { none++; continue; }
        for (const c of P[0].concat(P[1])) { const t = Levels.toneOf(c); if (!(t === tn || t === 'neutral')) bad++; }
        for (let i = 0; i < 60; i++) { const [a, c] = Levels.connectors(l, k, tn); if (!a || !c || [a, c].some(x => !(Levels.toneOf(x) === tn || Levels.toneOf(x) === 'neutral'))) bad++; }
      }
      return { bad, none };
    }, [lv, tone]);
    ok(`tone ${tone}: draws and pools only hold that tone plus neutral`, r.bad === 0, JSON.stringify(r));
  }
  const nei = await p.evaluate(() => { const P = Levels.pools('B2', 'opinion', 'formal'); const n = P[0].concat(P[1]); return { neutral: n.some(c => Levels.toneOf(c) === 'neutral'), informal: n.some(c => Levels.toneOf(c) === 'informal') }; });
  ok('formal shows neutral words and no informal ones', nei.neutral && !nei.informal, JSON.stringify(nei));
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
  ok('connectors without a tone field count as neutral', await p.evaluate(() => Levels.toneOf({ fr: 'x', type: 'cause' }) === 'neutral' && Levels.toneOk({ fr: 'x' }, 'formal') && Levels.toneOk({ fr: 'x' }, 'informal')));
  await p.ctx.close();

  // ---------- UI ----------
  p = await open({ pc_conn_tone: JSON.stringify('informal') });
  await p.click('#tab2'); await p.waitForTimeout(200);
  ok('tone group has 4 buttons (Any + 3 tones)', await p.evaluate(() => document.querySelectorAll('#m2connToneGroup [data-ctone]').length === 4));
  ok('saved tone is pressed', await p.evaluate(() => document.querySelector('#m2connToneGroup [data-ctone="informal"]').getAttribute('aria-pressed') === 'true'));
  await p.click('#m2startBtn'); await p.waitForTimeout(150);
  ok('Surprise with informal draws 2 informal/neutral connectors', await p.evaluate(() => { const w = [...document.querySelectorAll('#m2conns .chip b')].map(e => e.textContent); return w.length === 2 && w.every(x => { const c = Bank.list('connectors').find(k => k.fr === x); return c && ['informal', 'neutral'].includes(Levels.toneOf(c)); }); }));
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
