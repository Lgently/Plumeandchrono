/* Plume & Chrono · js/review.js · 8 de 16 en el orden de carga de index.html.
   Correcciones posteriores a la prueba (puras, nunca corren mientras se escribe): ConnMatch, ImprovReview, WritingCoach.
   Los archivos de js/ comparten un mismo ámbito global (scripts clásicos, sin build): ver CONTAINMENT.md. */
'use strict';

/* =================== CONNECTOR MATCHING (shared: Improv live chips + post-test review) ===================
   Whole words, case and accent insensitive (an accent slip is still found, and flagged). Ambiguous words (bank flag `amb`,
   or aussi / puis / alors / ainsi / enfin) only count in a connector position: start of the text or of a sentence,
   after , ; : or right after « et ». « alors que » and « ainsi que » are never the connector. */
const ConnMatch = (() => {
  const AMB = new Set(PRACTICE.ambiguous.map(w => String(w).toLowerCase()));   // practice-language sheet
  const fold = (ch) => (ch === '’' || ch === '‘') ? "'" : /\s/.test(ch) ? ' ' : ((ch.normalize('NFD')[0] || ch).toLowerCase());
  const isL = (ch) => !!ch && /\p{L}/u.test(ch);
  const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const same = (s) => String(s).replace(/[’‘]/g, "'").replace(/\s+/g, ' ').toLowerCase();
  const ambiguous = (c) => c.amb === true || AMB.has(String(c.fr).trim().toLowerCase());
  function ctxOk(text, s, e, c) {
    if (!ambiguous(c)) return true;
    const word = String(c.fr).trim().toLowerCase(), next = text.slice(e).replace(/^\s+/, '').toLowerCase();
    if (PRACTICE.noQue.includes(word) && /^qu(e\b|'|’)/.test(next)) return false;
    let i = s - 1; while (i >= 0 && /[\s«»"“”(\-–—]/.test(text[i])) i--;
    if (i < 0 || /[.!?…:;,]/.test(text[i])) return true;
    const prev = text.slice(Math.max(0, i - 20), i + 1).match(/(\p{L}+)$/u);
    return !!prev && PRACTICE.andWords.includes(prev[1].toLowerCase());
  }
  function find(text, c) {                 // every whole-word occurrence: { s, e, orig, accentMissing, ok }
    text = String(text || ''); const out = [];
    if (!c || !c.fr || !text) return out;
    const base = text.split('').map(fold).join('');
    const words = String(c.fr).split('').map(fold).join('').trim().split(/ +/).filter(Boolean);
    if (!words.length) return out;
    const re = new RegExp(words.map(reEsc).join(' +'), 'g'); let m, guard = 0;
    while ((m = re.exec(base)) && guard++ < 80) {
      const s = m.index, e = s + m[0].length;
      if (isL(text[s - 1]) || isL(text[e])) continue;
      const orig = text.slice(s, e);
      out.push({ s, e, orig, accentMissing: same(orig) !== same(c.fr), ok: ctxOk(text, s, e, c) });
    }
    return out;
  }
  function detect(text, c) {               // found = at least one valid use; loose = only out-of-context uses of an ambiguous word
    const hits = find(text, c), ok = hits.filter(h => h.ok);
    return { found: ok.length > 0, accentMissing: ok.length > 0 && ok.every(h => h.accentMissing), loose: !ok.length && hits.length > 0 };
  }
  return { find, detect, ambiguous };
})();

/* =================== FREE MODE: connectors found in the text (pure, post-test only) ===================
   Free mode (no required connectors): scans the WHOLE connector bank with ConnMatch, then reports (1) the connectors used, (2) up to
   MAX_HINTS soft hints (missing comma after a sentence-initial connector, Because/Although/Whereas opening a sentence with no comma,
   one connector 3+ times) and (3) up to 2 suggestions of an unused connector type (level-aware, bank example included).
   It never judges meaning: hints are worded as "check", not as errors. Any failure = empty result. */
const ConnFree = (function () {
  const MAX_HINTS = 3, MAX_SUG = 2, MIN_WORDS_SUG = 15;
  const ORDER = { opinion: ['contrast', 'explain', 'cause', 'conclusion', 'addition'], letter: ['cause', 'sequence', 'conclusion', 'addition'] };
  const SUB = ['because', 'although', 'whereas'];
  const WORD = /[\p{L}\p{N}][\p{L}\p{N}'’\-]*/gu;
  const lc = (s) => String(s || '').trim().toLowerCase();
  const bank = () => { try { return Bank.list('connectors') || []; } catch (e) { return []; } };
  const commaStyle = (c) => !!c.ex && lc(c.ex).indexOf(lc(c.fr) + ',') === 0;   // the bank example shows "Word, ..." = takes a comma
  function sentenceEnd(text, from) {                 // index where the sentence containing `from` ends
    const m = /[.!?…\n]/.exec(text.slice(from)); return m ? from + m.index : text.length;
  }
  function scan(text, level, kind) {
    text = String(text || '');
    const out = { used: [], hints: [], suggest: [] };
    if (!text.trim()) return out;
    try {
      const hitsOf = [];
      bank().forEach(c => {
        const ok = ConnMatch.find(text, c).filter(h => h.ok);
        if (ok.length) { out.used.push(c); hitsOf.push({ c, ok }); }
      });
      /* hints */
      hitsOf.forEach(({ c, ok }) => {
        const w = lc(c.fr);
        const starts = ok.filter(h => { let i = h.s - 1; while (i >= 0 && /[\s"“”(]/.test(text[i])) i--; return i < 0 || /[.!?…\n]/.test(text[i]); });
        if (commaStyle(c) && starts.some(h => !/^\s*,/.test(text.slice(h.e)))) out.hints.push({ kind: 'comma', w: c.fr });
        else if (SUB.indexOf(w) !== -1 && starts.some(h => text.slice(h.e, sentenceEnd(text, h.e)).indexOf(',') === -1)) out.hints.push({ kind: 'sub', w: c.fr });
        if (ok.length >= 3) out.hints.push({ kind: 'repeat', w: c.fr, n: ok.length });
      });
      out.hints = out.hints.slice(0, MAX_HINTS);
      /* suggestions: types not covered yet, in the order that fits the kind of text */
      const nWords = (text.match(WORD) || []).length;
      if (nWords >= MIN_WORDS_SUG) {
        const have = new Set(out.used.map(c => c.type)), usedFr = new Set(out.used.map(c => c.fr));
        (ORDER[kind] || ORDER.opinion).forEach(type => {
          if (out.suggest.length >= MAX_SUG || have.has(type)) return;
          const all = bank().filter(c => c.type === type && !usedFr.has(c.fr));
          const lv = all.filter(c => Array.isArray(c.lv) && c.lv.indexOf(level) !== -1);
          const pool = lv.length ? lv : all;
          const pick = pool.filter(c => !c.amb)[0] || pool[0];
          if (pick) out.suggest.push(pick);
        });
      }
    } catch (e) { return { used: [], hints: [], suggest: [] }; }
    return out;
  }
  return { scan };
})();

/* =================== IMPROV REVIEW (pure, post-test only; never runs while writing) ===================
   Builds the highlighted copy of the learner's text and at most 3 calm remarks:
   1) connectors found (soft highlight; flags a missing accent), 2) frequent French words written without their accent,
   3) a sentence that starts in lower case after . ! ?  Any failure falls back to the plain text. */
const ImprovReview = (function () {
  const MAX_OBS = 3, MAX_MARKS = 3;
  // Unaccented form -> correct form. Only words whose unaccented spelling is NOT itself a French word (no a/à, ou/où, la/là...).
  const ACC = PRACTICE.accentWords;                 // from the practice-language sheet (fr: the exact list used before)
  const strip1 = (ch) => { const d = ch.normalize('NFD'); return (d[0] || ch).toLowerCase(); };
  const isL = (ch) => !!ch && /\p{L}/u.test(ch);
  const q = (s) => (lang === 'es' || lang === 'fr') ? `« ${s} »` : `“${s}”`;
  function connectorMarks(text, conns, det) {
    const marks = [], miss = [], used = [], loose = [];
    (conns || []).forEach((c, ci) => {
      if (!c || !c.fr) return;
      let hit = false, out = false;
      ConnMatch.find(text, c).forEach(h => {
        if (!h.ok) { out = true; return; }                                         // ambiguous word outside a connector position: not counted
        marks.push({ s: h.s, e: h.e, cls: 'mk-conn' + (h.accentMissing ? ' warn' : ''), title: h.accentMissing ? c.fr : '' });
        if (h.accentMissing && miss.length < MAX_MARKS) miss.push(`${q(h.orig)} → ${q(c.fr)}`);
        hit = true;
      });
      if (hit || (det && det[ci] && det[ci].found)) used.push(q(c.fr));
      else if (out) loose.push(q(c.fr));
    });
    return { marks, miss, used, loose };
  }
  function accentMarks(text) {
    const marks = [], pairs = [], seen = new Set();
    const re = /\p{L}+(?:-\p{L}+)*/gu; let m, guard = 0;
    while ((m = re.exec(text)) && guard++ < 2000) {
      const w = m[0], low = w.toLowerCase();
      if (/[^\x00-\x7F]/.test(w)) continue;                                        // already has accents or special letters
      const fix = ACC[low.replace(/-/g, '_')];
      if (!fix) continue;
      if (marks.length >= MAX_MARKS) break;
      const shown = w[0] === w[0].toUpperCase() ? fix[0].toUpperCase() + fix.slice(1) : fix;
      marks.push({ s: m.index, e: m.index + w.length, cls: 'mk-acc', title: shown });
      if (!seen.has(low)) { seen.add(low); pairs.push(`${q(w)} → ${q(shown)}`); }
    }
    return { marks, pairs };
  }
  function capitalMarks(text) {
    const marks = [], pairs = [];
    const re = /(^|[.!?]["»”)]?\s+)(\p{Ll}[\p{L}'’-]*)/gu; let m, guard = 0;
    while ((m = re.exec(text)) && guard++ < 2000) {
      const lead = m[1], word = m[2], start = m.index + lead.length;
      if (lead && /\.\.\.?\s*$|…/.test(text.slice(Math.max(0, m.index - 2), m.index + lead.length))) continue;   // "..." may go on in lower case
      if (/\b(etc|cf|p\.ex|ex)\.\s*$/i.test(text.slice(Math.max(0, m.index - 6), m.index + lead.length))) continue;
      if (marks.length >= MAX_MARKS) break;
      marks.push({ s: start, e: start + word.length, cls: 'mk-cap', title: word[0].toUpperCase() + word.slice(1) });
      pairs.push(`${q(word)} → ${q(word[0].toUpperCase() + word.slice(1))}`);
    }
    return { marks, pairs };
  }
  function paint(text, marks) {
    const sorted = marks.slice().sort((a, b) => a.s - b.s || b.e - a.e), out = []; let pos = 0;
    sorted.forEach(k => {
      if (k.s < pos) return;                                                        // never overlap marks
      out.push(esc(text.slice(pos, k.s)));
      out.push(`<mark class="${k.cls}"${k.title ? ` title="${esc(k.title)}"` : ''}>${esc(text.slice(k.s, k.e))}</mark>`);
      pos = k.e;
    });
    out.push(esc(text.slice(pos)));
    return out.join('');
  }
  return {
    analyze(text, conns, det) {
      text = String(text || '');
      if (!text.trim()) return { html: '', obs: [] };
      try {
        const c = connectorMarks(text, conns, det), a = accentMarks(text), k = capitalMarks(text), obs = [];
        if (c.miss.length) obs.push({ kind: 'conn', text: t('m2obsConn')(c.miss.join(', ')) });
        if (c.loose.length) obs.push({ kind: 'ctx', text: t('m2obsCtx')(c.loose.join(', ')) });
        if (a.pairs.length) obs.push({ kind: 'acc', text: t('m2obsAccent')(a.pairs.join(', ')) });
        if (k.pairs.length) obs.push({ kind: 'cap', text: t('m2obsCap')(k.pairs.join(', ')) });
        if (obs.length < MAX_OBS && !c.miss.length && c.used.length) obs.push({ kind: 'ok', text: t('m2obsConnOk')(c.used.join(lang === 'es' ? ' y ' : lang === 'fr' ? ' et ' : ' and ')) });
        return { html: paint(text, c.marks.concat(a.marks, k.marks)), obs: obs.slice(0, MAX_OBS) };
      } catch (e) { return { html: esc(text), obs: [] }; }
    }
  };
})();

/* =================== WRITING COACH (pure, post-test only; never runs while writing) ===================
   Written Expression feedback: one thing that went well and at most 2 next steps, from what can be measured in the
   browser without a server: the word goal, the two connectors, sentence ends and length, a letter's greeting and closing,
   one repeated word. Plus at most 2 grammar tips (grammar()): frequent mistakes from the practice sheet's `grammar` rules,
   shown as suggestions with a note that they can be wrong; no tip = no row (it never says the grammar is right). It does not
   judge ideas. The words it names come from the practice-language sheet (letterOpen, letterClose, openEx, closeEx, common,
   grammar); the sentences follow the interface language. Any failure = no block (grammar failure = no tips). */
const WritingCoach = (function () {
  const MAX_NEXT = 2, MAX_GR = 2;
  const WORD = /[\p{L}\p{N}][\p{L}\p{N}'’\-]*/gu;
  const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/’/g, "'");
  const q = (s) => lang === 'en' ? `"${s}"` : `« ${s} »`;
  const words = (s) => String(s || '').match(WORD) || [];
  const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const has = (hay, list) => list.some(w => { const k = norm(w).trim(); return !!k && new RegExp(`(^|[^\\p{L}'])${reEsc(k)}(?![\\p{L}])`, 'u').test(hay); });
  const sentences = (text) => String(text).split(/[.!?…]+|\n+/).map(s => words(s).length).filter(n => n > 0);
  const bare = (w) => w.replace(/^\p{L}{1,2}['’]/u, '');                   // l'école -> école, qu'il -> il
  function repeated(text, conns) {
    const skip = new Set(PRACTICE.common.map(norm));
    (conns || []).forEach(c => { if (c && c.fr) words(c.fr).forEach(w => skip.add(norm(w))); });
    const n = {}, shown = {};
    words(text).forEach(w0 => {
      const w = bare(w0), k = norm(w);
      if (k.length < 5 || skip.has(k) || /^\p{N}/u.test(k)) return;
      n[k] = (n[k] || 0) + 1;
      if (!(k in shown) || (shown[k] !== shown[k].toLowerCase() && w === w.toLowerCase())) shown[k] = w;   // prefer a lower-case occurrence
    });
    let best = null; Object.keys(n).forEach(k => { if (best === null || n[k] > n[best]) best = k; });
    return best === null ? null : { word: shown[best], n: n[best] };
  }
  /* Grammar tips: each rule of PRACTICE.grammar is tried in order and gives at most one tip, quoting the first fragment it finds.
     B: the fragment starts a word; S: it starts a sentence; E: it ends a word. A rule whose pattern does not compile is skipped. */
  const B = "(?:^|[^\\p{L}\\-])", S = "(?:^|[.!?…:;]\\s*|\\n\\s*)", E = "(?![\\p{L}'])";
  function skipGr(r, src, at, frag) {
    const before = src.slice(0, at);
    if (Array.isArray(r.notAfter)) { const m = before.match(/([\p{L}']+)[^\p{L}']*$/u); if (m && r.notAfter.indexOf(m[1].toLowerCase()) !== -1) return true; }
    if (typeof r.notNear === 'string' && new RegExp(r.notNear, 'iu').test(before.slice(-30))) return true;
    if (typeof r.notNext === 'string' && new RegExp(r.notNext, 'iu').test(src.slice(at + frag.length))) return true;
    if (r.notCap && /\s\p{Lu}/u.test(frag)) return true;
    return false;
  }
  function grammar(text) {
    const src = String(text || '').replace(/’/g, "'"), out = [];
    try {
      for (const r of PRACTICE.grammar) {
        if (out.length >= MAX_GR) break;
        const msg = t('m2gr_' + r.id); if (typeof msg !== 'function') continue;
        let frag = null;
        for (const body of (Array.isArray(r.re) ? r.re : [r.re])) {
          let re; try { re = new RegExp((r.start ? S : B) + '(' + body + ')' + E, r.cs ? 'gu' : 'giu'); } catch (e) { continue; }
          let m;
          while ((m = re.exec(src)) !== null) {
            const at = m.index + m[0].length - m[1].length;
            if (!skipGr(r, src, at, m[1])) { frag = m[1]; break; }
            if (re.lastIndex <= m.index) re.lastIndex = m.index + 1;
          }
          if (frag) break;
        }
        if (frag) out.push(msg(q(frag.replace(/\s+/g, ' ').replace(/'/g, '’'))));
      }
    } catch (e) { return []; }
    return out;
  }
  return {
    analyze(p) {
      try {
        const text = String((p && p.text) || ''), all = words(text);
        if (!all.length) return null;
        const conns = Array.isArray(p.conns) ? p.conns : [], det = Array.isArray(p.det) ? p.det : [];
        const found = conns.filter((c, i) => c && det[i] && det[i].found), missing = conns.filter((c, i) => c && !(det[i] && det[i].found));
        const goal = fin(p.goal), count = fin(p.words), goalMet = goal > 0 && count >= goal;
        const sent = sentences(text), longest = sent.length ? Math.max.apply(null, sent) : 0;
        const LONG = (p.level === 'A1' || p.level === 'A2') ? 25 : 35;
        const noPunct = all.length >= 20 && !/[.!?…]/.test(text), longOne = !noPunct && longest >= LONG;
        const next = [];
        if (goal > 0 && !goalMet) next.push(t('m2coShort')(goal - count));
        if (missing.length) next.push(t('m2coConn')(q(missing[0].fr)));
        if (noPunct) next.push(t('m2coNoPunct'));
        if (longOne) next.push(t('m2coLong')(longest));
        if (p.kind === 'letter' && all.length >= 8) {
          if (PRACTICE.letterOpen.length && PRACTICE.openEx && !has(norm(all.slice(0, 6).join(' ')), PRACTICE.letterOpen)) next.push(t('m2coGreet')(q(PRACTICE.openEx)));
          if (PRACTICE.letterClose.length && PRACTICE.closeEx && !has(norm(all.slice(-15).join(' ')), PRACTICE.letterClose)) next.push(t('m2coClose')(q(PRACTICE.closeEx)));
        }
        const rep = repeated(text, conns);
        if (rep && rep.n >= Math.max(3, Math.ceil(all.length / 25))) next.push(t('m2coRepeat')(q(rep.word), rep.n));
        let good;
        if (goalMet && conns.length && !missing.length) good = t('m2coGoodAll')(goal);
        else if (goalMet) good = t('m2coGoodGoal')(goal);
        else if (conns.length && !missing.length) good = t('m2coGoodConn');
        else if (found.length) good = t('m2coGoodOne')(q(found[0].fr));
        else if (sent.length >= 3 && all.length / sent.length >= 5 && !noPunct && !longOne) good = t('m2coGoodSent');   // 3+ sentences of 5+ words on average
        else good = t('m2coGoodTry');
        return { good, next: next.slice(0, MAX_NEXT), gram: grammar(text) };
      } catch (e) { return null; }
    }
  };
})();
