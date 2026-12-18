const { chromium } = require('playwright');
// Browser test for the ads consent notice (js/consent.js): off by default, on with a client id. Run from the repository root: node tests/consent_test.js
const path = require('path'), fs = require('fs'), http = require('http');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (x !== undefined ? ' ' + x : '')); if (!c) process.exitCode = 1; };
const server = http.createServer((req, res) => {
  const f = path.join(dir, req.url.split('?')[0] === '/' ? 'index.html' : req.url.split('?')[0].replace(/\.\./g, ''));
  fs.readFile(f, (e, d) => { if (e) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript' }[path.extname(f)] || 'text/plain' }); res.end(d); });
});
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const url = 'http://127.0.0.1:' + server.address().port + '/';
  const b = await chromium.launch();
  const open = async (client) => {
    const ctx = await b.newContext({ viewport: { width: 820, height: 800 }, hasTouch: true });
    await ctx.addInitScript(() => { localStorage.setItem('pc_onboarding_done', '1'); localStorage.setItem('pc_onboarding_at', String(Date.now())); localStorage.setItem('pc_tips_seen', 'true'); });
    const p = await ctx.newPage(); p.errs = []; p.google = []; p.on('pageerror', e => p.errs.push(e.message));
    await p.route(/google|googlesyndication/, r => { p.google.push(r.request().url()); r.abort(); });
    if (client) await p.route('**/js/config.js*', async r => { const body = fs.readFileSync(path.join(dir, 'js/config.js'), 'utf8').replace("ads: { client: '', slot: '' }", `ads: { client: '${client}', slot: '123' }`); r.fulfill({ status: 200, contentType: 'text/javascript', body }); });
    await p.goto(url); await p.waitForTimeout(800); p.ctx = ctx; return p;
  };
  const vis = (p) => p.evaluate(() => { const b = document.getElementById('adsChoicesBtn'); return !!b && !b.hidden && b.offsetHeight > 0; });
  let p = await open('');
  ok('no client id: no request to Google', p.google.filter(u => /fundingchoices|googlesyndication/.test(u)).length === 0, p.google.join());
  ok('no client id: Ad choices button hidden', !(await vis(p)));
  ok('no client id: no page errors', p.errs.length === 0, p.errs.join());
  await p.ctx.close();
  p = await open('ca-pub-1234567890123456');
  ok('client id: Funding Choices requested', p.google.some(u => /fundingchoicesmessages\.google\.com\/i\/pub-1234567890123456/.test(u)), p.google.join());
  ok('client id: adsbygoogle requested', p.google.some(u => /pagead2\.googlesyndication\.com.*adsbygoogle\.js/.test(u)));
  ok('client id: button visible', await vis(p));
  const h = await p.evaluate(() => document.getElementById('adsChoicesBtn').getBoundingClientRect().height);
  ok('button touch target >= 44px', h >= 44, h);
  ok('button text EN', (await p.textContent('#adsChoicesBtn')).trim() === 'Ad choices');
  await p.evaluate(() => Consent.open()); // must not throw with the CMP absent
  ok('open() safe without CMP, no page errors', p.errs.length === 0, p.errs.join());
  ok('nothing stored by Consent', await p.evaluate(() => Object.keys(localStorage).every(k => k.indexOf('consent') === -1 && k.indexOf('fc') === -1)));
  await p.ctx.close();
  p = await open('not-an-id');
  ok('malformed id ignored', p.google.filter(u => /fundingchoices|googlesyndication/.test(u)).length === 0 && !(await vis(p)));
  await p.ctx.close();
  await b.close(); server.close();
})();
