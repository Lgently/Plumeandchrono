// The stars are served switched off (empty counter and quiz links), so no test talks to the real counter; stars_test.js sets its own.
// Tiny static server for the browser tests: serves the app over http://127.0.0.1 on a free port.
// On file:// Chromium can lose localStorage between reloads (seen in i18n_test "FR interface persists after reload"),
// which made reload checks fail at random. Over http the storage of the page survives every reload, as on the real site.
const path = require('path'), fs = require('fs'), http = require('http');
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png' };
module.exports = async (dir) => {
  const server = http.createServer((req, res) => {
    const u = decodeURIComponent(req.url.split('?')[0].split('#')[0]);
    const f = path.join(dir, u === '/' ? 'index.html' : u.replace(/\.\./g, ''));
    fs.readFile(f, (e, d) => { if (e) { res.writeHead(404); return res.end(); }
      if (u === '/js/config.js') d = String(d).replace(/stars: \{ endpoint: '[^']*', quiz: \{[^}]*\} \}/, "stars: { endpoint: '', quiz: { en: '', es: '', fr: '' } }");
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'text/plain' }); res.end(d); });
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  return { url: 'http://127.0.0.1:' + server.address().port + '/index.html', close: () => server.close() };
};
