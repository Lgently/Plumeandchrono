// Genera landing/es/ y landing/fr/ (páginas fijas que Google y los asistentes de IA pueden leer en su idioma)
// y los datos de preguntas frecuentes, a partir de landing/index.html. Correr tras cambiar textos: node tools/build_landing_langs.js
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..', 'landing'), SITE = 'https://plume.lifeandgently.com';
let src = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
const T = new Function('return ' + src.match(/var T=(\{[\s\S]*?\n\});/)[1])();
const attr = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const faq = (l) => '<script type="application/ld+json" id="ld-faq">' + JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: l,
  mainEntity: [1, 2, 3, 4, 5].map((n) => ({ '@type': 'Question', name: T[l]['q' + n], acceptedAnswer: { '@type': 'Answer', text: T[l]['r' + n] } })) }) + '</script>';
const withFaq = (h, l) => h.replace(/<script type="application\/ld\+json" id="ld-faq">[\s\S]*?<\/script>/, () => faq(l));
src = withFaq(src, 'en');
fs.writeFileSync(path.join(dir, 'index.html'), src);
for (const l of ['es', 'fr']) {
  const t = T[l], url = SITE + '/' + l + '/';
  let h = src.replace('<html lang="en">', `<html lang="${l}" data-fix="${l}">`)
    .replace(/(<[^>]*data-i18n="(\w+)"[^>]*>)([\s\S]*?)(<\/(?:p|h1|h2|h3|span|a|li)>)/g, (m, open, k, old, close) => t[k] === undefined ? m : open + (/^a[123]$/.test(k) ? t[k] : attr(t[k])) + close)
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${attr(t.title)}</title>`)
    .replace(/(id="m-(?:desc|ogd|twd)"[^>]*content=")[^"]*/g, (m, a) => a + attr(t.desc2))
    .replace(/(id="m-(?:ogt|twt)"[^>]*content=")[^"]*/g, (m, a) => a + attr(t.title))
    .replace(/(id="m-ogl"[^>]*content=")[^"]*/, (m, a) => a + t.loc)
    .replace(`<link rel="canonical" href="${SITE}/">`, `<link rel="canonical" href="${url}">`)
    .replace(`<meta property="og:url" content="${SITE}/">`, `<meta property="og:url" content="${url}">`)
    .replace('data-l="en" aria-pressed="true"', 'data-l="en" aria-pressed="false"')
    .replace(`data-l="${l}" aria-pressed="false"`, `data-l="${l}" aria-pressed="true"`)
    .replace('href="https://app.lifeandgently.com/" data-i18n="start"', `href="https://app.lifeandgently.com/?lang=${l}" data-i18n="start"`);
  fs.mkdirSync(path.join(dir, l), { recursive: true });
  fs.writeFileSync(path.join(dir, l, 'index.html'), withFaq(h, l));
}
