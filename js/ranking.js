/* Plume & Chrono · js/ranking.js · 7 de 16 en el orden de carga de index.html.
   Ranking: top 10 personal (Board), filtro de apodos, ranking semanal (LB, LocalStore / SupabaseStore) y su hoja (LBView).
   Los archivos de js/ comparten un mismo ámbito global (scripts clásicos, sin build): ver CONTAINMENT.md. */
'use strict';

/* Practice language of a stored score: rows saved before this field existed (no plang) belong to French. */
const rowLang = (r) => (r && ['fr', 'en', 'es'].indexOf(r.plang) !== -1) ? r.plang : 'fr';

/* Leaderboard storage (shared service; shape is ready for a Supabase table later) */
const Board = {
  lastAt: null,
  load() { const r = store.get('pc_runs', []); return Array.isArray(r) ? r.filter(x => x && typeof x === 'object') : []; },   // all languages, as stored
  save(run) {                                   // returns rank 1..10 within the active practice language, or 0 if outside it
    const pl = practiceCode(PRACTICE.code);
    const row = Object.assign({ mod: 'sprint', at: new Date().toISOString() }, run, { plang: pl });
    const all = Board.load(); all.push(row);
    const keep = [];                            // personal top 10 PER practice language; older rows without plang count as fr
    ['fr', 'en', 'es'].forEach(c => { all.filter(x => rowLang(x) === c).sort((x, y) => fin(y.score) - fin(x.score)).slice(0, 10).forEach(x => keep.push(x)); });
    store.set('pc_runs', keep);
    const mineRows = keep.filter(x => rowLang(x) === pl).sort((x, y) => fin(y.score) - fin(x.score));
    const idx = mineRows.indexOf(row); Board.lastAt = idx === -1 ? null : row.at;
    return idx === -1 ? 0 : idx + 1;
  },
  render() {
    const runs = Board.load().filter(x => rowLang(x) === practiceCode(PRACTICE.code)).sort((x, y) => fin(y.score) - fin(x.score)), box = $('boardTable');
    if (!runs.length) { box.innerHTML = `<p style="color:var(--ink-soft);font-size:.9rem;margin:4px 0">${t('emptyBoard')}</p>`; return; }
    const loc = lang === 'es' ? 'es' : lang === 'fr' ? 'fr-CA' : 'en';
    box.innerHTML = `<table class="board"><thead><tr><th>${t('thRank')}</th><th class="r">${t('thScore')}</th><th class="r">${t('thWpm')}</th><th class="r">${t('thAcc')}</th><th>${t('thDate')}</th></tr></thead><tbody>` +
      runs.map((r, i) => `<tr class="${Board.lastAt && r.at === Board.lastAt ? 'mine' : ''}"><td>${i + 1}</td><td class="r">${Math.round(fin(r.score))}</td><td class="r">${fin(r.wpm)}</td><td class="r">${fin(r.acc)}%</td><td>${new Date(r.at).toLocaleDateString(loc, { day: 'numeric', month: 'short' })}</td></tr>`).join('') +
      `</tbody></table>`;
  },
  opener: null,
  open() { if (busy || !SITE.ranking) return; Board.opener = document.activeElement; Board.refresh(); $('boardSheet').hidden = false; $('closeBoard').focus(); },
  close() {   // hide the sheet and give the focus back to whatever opened it (the Ranking button)
    if ($('boardSheet').hidden) return;
    $('boardSheet').hidden = true;
    const o = Board.opener; Board.opener = null;
    quiet(() => (o && document.contains(o) ? o : $('boardBtn')).focus({ preventScroll: true }));
  },
  paintLang() { const h = $('boardTitle'); if (h) h.textContent = t('boardTitleLang')(plangName());
    document.querySelectorAll('#boardSheet [data-i18n="boardEyebrow"], #boardSheet [data-i18n="rulesTitle"], #rulesList').forEach(el => { el.hidden = !LB.live; }); },   // the public-ranking eyebrow and rules (Top 20, "example" rows) only when the ranking is live   // "Spanish ranking" / "Ranking de español"
  refresh() { Board.paintLang(); Board.render(); LBView.sheet(); }
};
$('boardBtn').addEventListener('click', Board.open);
$('closeBoard').addEventListener('click', () => Board.close());
$('boardSheet').addEventListener('click', (e) => { if (e.target.id === 'boardSheet') Board.close(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') Board.close(); });

/* =================== PROFANITY FILTER (basic, EN / ES / FR) =================== */
const Profanity = (function () {
  const LEET = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '@': 'a', '$': 's', '!': 'i', '+': 't' };
  const collapse = (s) => s.replace(/(.)\1+/g, '$1');
  const prep = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/œ/g, 'oe').replace(/[0134578@$!+]/g, (c) => LEET[c] || c);
  const STRONG = ['fuck', 'shit', 'bitch', 'cunt', 'pussy', 'asshole', 'whore', 'slut', 'nigger', 'nigga', 'faggot', 'hitler', 'porn',
    'putain', 'merde', 'salope', 'connard', 'encule', 'batard', 'branleur', 'mierda', 'joder', 'carajo', 'pendejo', 'cabron', 'gilipollas', 'hijueputa', 'maricon', 'chinga'].map(collapse);
  const WEAK = ['dick', 'cock', 'rape', 'nazi', 'sex', 'cul', 'bite', 'pute', 'puta', 'puto', 'verga', 'pija', 'culo', 'cono', 'zorra', 'nique', 'bitch', 'ass'].map(collapse);
  return {
    check(nick) {
      const p = prep(nick);
      const flat = collapse(p.replace(/[^a-z]/g, ''));
      const tokens = p.split(/[^a-z]+/).filter(Boolean).map(collapse);
      return STRONG.some(w => flat.includes(w)) || WEAK.some(w => tokens.includes(w));
    }
  };
})();
function nickError(nick) {            // null when valid, else 'len' | 'chars' | 'bad'
  const n = String(nick || '').replace(/\s+/g, ' ').trim();
  const len = [...n].length;
  if (len < 3 || len > 16) return 'len';
  if (!/^[\p{L}\p{N}][\p{L}\p{N} ._-]*$/u.test(n) || /(https?:|www\.|\.com|\.net|\.org|\.ca|\.fr)/i.test(n)) return 'chars';
  if (Profanity.check(n)) return 'bad';
  return null;
}
const emailOk = (e) => /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@.]{2,}$/.test(e) && e.length <= 120;

/* =================== WEEKLY RANKING (storage hook + anti-cheat) =================== */
function sampleRows(week, pl) {
  pl = pl || 'fr';                         // the French set is exactly the one shipped before the per-language ranking
  let a = 0; for (const ch of (pl === 'fr' ? week : week + '|' + pl)) a = (a * 31 + ch.charCodeAt(0)) >>> 0;
  const rnd = () => { a = (a + 0x6D2B79F5) | 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  const nicks = ['Marie_QC', 'Camila.T', 'LucasBXL', 'Ana-Lyon', 'Diego_MTL', 'Sofi92', 'Pierre.G', 'Valen_TO', 'Nadia_Ott', 'Mateo.fr', 'Lola_Gat', 'Jo_Laval', 'Inès_Que', 'Tomás.CA'];
  const out = [];                          // 4 example rows per level (all >= the accuracy floor), clearly tagged as samples
  LEVELS.forEach((lvl, L) => { for (let k = 0; k < 4; k++) {
    const i = (L * 4 + k) % nicks.length, wpm = Math.round(18 + L * 4 + rnd() * 26), acc = Math.round(LB.MIN_ACC + rnd() * (99 - LB.MIN_ACC));
    out.push({ id: 's' + week + (pl === 'fr' ? '' : pl) + lvl + k, nick: nicks[i], wpm, acc, score: Math.round(wpm * Math.pow(acc / 100, 2) * 10) / 10, at: week + 'T12:00:00Z', mod: 'sprint', lvl, plang: pl, sample: true });
  } });
  return out;
}
const allSamples = (week) => ['fr', 'en', 'es'].reduce((acc, c) => acc.concat(sampleRows(week, c)), []);
const sortRows = (rows) => rows.slice().sort((x, y) => (y.score - x.score) || (x.at < y.at ? -1 : 1));

const LocalStore = {                      // default backend: this device only
  async getWeek(week) {
    let o = store.get('pc_week', null);
    if (!o || o.week !== week || !Array.isArray(o.rows)) { o = { week, v: 3, rows: allSamples(week) }; store.set('pc_week', o); }
    else if (o.v !== 3) { o = { week, v: 3, rows: allSamples(week).concat(o.rows.filter(r => r && !r.sample).map(r => Object.assign({}, r, { plang: rowLang(r) }))) }; store.set('pc_week', o); }   // older sets: replace samples, keep real rows (no plang = fr)
    return o.rows;
  },
  async addScore(week, row) { const rows = await LocalStore.getWeek(week); rows.push(row); store.set('pc_week', { week, v: 3, rows }); },
  async addLead(week, lead) { let l = store.get('pc_leads', []); if (!Array.isArray(l)) l = []; l.push(lead); store.set('pc_leads', l); }   // private: never rendered
};
const SupabaseStore = {                   // hook: used only when SITE.supabase is filled (needs the tables above)
  h() { const k = SITE.supabase.anonKey; return { apikey: k, Authorization: 'Bearer ' + k, 'Content-Type': 'application/json' }; },
  async getWeek(week, level, pl) {
    const lv = level ? `&level=eq.${encodeURIComponent(level)}` : '';
    const r = await fetch(`${SITE.supabase.url}/rest/v1/scores?week_id=eq.${encodeURIComponent(week)}${lv}&plang=eq.${encodeURIComponent(pl || 'fr')}&order=score.desc,created_at.asc&limit=${LB.TOP}&select=id,nick,score,wpm,acc,level,plang,created_at`, { headers: SupabaseStore.h() });
    if (!r.ok) throw new Error('supabase read');
    return (await r.json()).map(x => ({ id: x.id, nick: x.nick, score: +x.score, wpm: x.wpm, acc: x.acc, lvl: x.level || '', plang: rowLang(x), at: x.created_at, mod: 'sprint' }));
  },
  async addScore(week, row) {
    const r = await fetch(`${SITE.supabase.url}/rest/v1/scores`, { method: 'POST', headers: SupabaseStore.h(), body: JSON.stringify({ week_id: week, nick: row.nick, score: row.score, wpm: row.wpm, acc: row.acc, level: row.lvl || null, mod: row.mod, plang: rowLang(row) }) });
    if (!r.ok) throw new Error('supabase write');
  },
  async addLead(week, lead) {
    const r = await fetch(`${SITE.supabase.url}/rest/v1/leads`, { method: 'POST', headers: SupabaseStore.h(), body: JSON.stringify({ week_id: week, nick: lead.nick, email: lead.email }) });
    if (!r.ok) throw new Error('supabase lead');
  }
};
const Backend = (SITE.supabase.url && SITE.supabase.anonKey) ? SupabaseStore : LocalStore;

const LB = {
  MAX_WPM: 130, MIN_SECS: 30, MIN_CHARS: 60, MIN_ACC: 90, TOP: 20, PRIZE: 10, TZ: 'America/Toronto',
  live: Backend !== LocalStore,
  prizes() { return LB.live && SITE.prizesLive === true; },   // honest prizes: never shown in demo / without server validation
  etNow(now) {                            // wall clock in Eastern Time; fixed UTC-5 fallback if Intl is missing
    now = now || new Date();
    try {
      const parts = new Intl.DateTimeFormat('en-CA', { timeZone: LB.TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', weekday: 'short', hourCycle: 'h23' }).formatToParts(now);
      const g = (k) => parts.find(p => p.type === k).value;
      const dow = { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6 }[g('weekday')];
      if (dow === undefined) throw new Error('weekday');
      return { y: +g('year'), m: +g('month'), d: +g('day'), h: +g('hour') % 24, mi: +g('minute'), s: +g('second'), dow };
    } catch (e) {
      const x = new Date(now.getTime() - 5 * 3600 * 1000);
      return { y: x.getUTCFullYear(), m: x.getUTCMonth() + 1, d: x.getUTCDate(), h: x.getUTCHours(), mi: x.getUTCMinutes(), s: x.getUTCSeconds(), dow: (x.getUTCDay() + 6) % 7 };
    }
  },
  weekId(now) { const e = LB.etNow(now); return new Date(Date.UTC(e.y, e.m - 1, e.d - e.dow)).toISOString().slice(0, 10); },   // Monday of the current ET week
  msToReset(now) { const e = LB.etNow(now); return Math.max(0, Date.UTC(e.y, e.m - 1, e.d - e.dow + 7) - Date.UTC(e.y, e.m - 1, e.d, e.h, e.mi, e.s)); },
  check(run) {                            // null = rankable, else the reason it is discarded
    if (!run || !(run.typed > 0) || !(run.score > 0)) return 'empty';
    if (run.suspect) return 'suspect';
    if (run.wpm > LB.MAX_WPM) return 'speed';
    if (run.elapsed < LB.MIN_SECS || run.typed < LB.MIN_CHARS) return 'short';
    if (!(fin(run.acc) >= LB.MIN_ACC)) return 'acc';                 // accuracy floor: precision first
    const exp = run.wpm * Math.pow(run.acc / 100, 2);
    if (!isFinite(exp) || Math.abs(exp - run.score) > 0.5) return 'suspect';
    return null;
  },
  async rows(level, pl) {                 // one ranking per practice language and level ('' / undefined level = all levels)
    const week = LB.weekId(); let rows; pl = practiceCode(pl || PRACTICE.code);
    try { rows = await Backend.getWeek(week, level, pl); } catch (e) { rows = await LocalStore.getWeek(week); }
    rows = rows.filter(r => r && rowLang(r) === pl);
    if (level) rows = rows.filter(r => r.lvl === level);
    return sortRows(rows);
  },
  async previewRank(score, level) { const rows = await LB.rows(level); return 1 + rows.filter(r => r.score > score).length; },
  mine() { const o = store.get('pc_mine', null); return new Set(o && o.week === LB.weekId() && Array.isArray(o.ids) ? o.ids : []); },
  async submit(run, nick, email) {
    const why = LB.check(run); if (why) return { ok: false, error: why };
    const nErr = nickError(nick); if (nErr) return { ok: false, error: 'nick-' + nErr };
    email = String(email || '').trim(); if (email && !emailOk(email)) return { ok: false, error: 'email' };
    nick = String(nick).replace(/\s+/g, ' ').trim();
    const week = LB.weekId();
    const row = { id: 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), nick, wpm: Math.round(run.wpm), acc: Math.round(run.acc), score: Math.round(run.score * 10) / 10, at: new Date().toISOString(), mod: 'sprint', plang: practiceCode(PRACTICE.code), lvl: LEVELS.indexOf(run.level) !== -1 ? run.level : '' };
    try { await Backend.addScore(week, row); if (email) await Backend.addLead(week, { nick, email, at: row.at }); }
    catch (e) { await LocalStore.addScore(week, row); if (email) await LocalStore.addLead(week, { nick, email, at: row.at }); }
    const ids = LB.mine(); ids.add(row.id); store.set('pc_mine', { week, ids: [...ids] });
    store.set('pc_nick', nick);
    const rows = await LB.rows(row.lvl);
    return { ok: true, rank: rows.findIndex(r => r.id === row.id) + 1, id: row.id };
  }
};

function lbTable(rows, limit, mine) {
  const body = rows.slice(0, limit).map((r, i) => `<tr class="${mine.has(r.id) ? 'mine' : ''}${i >= LB.PRIZE && LB.prizes() ? ' rest' : ''}${r.sample ? ' sample' : ''}"><td>${i + 1}</td><td>${esc(r.nick)}${r.lvl ? ` <span class="tag lvl">${esc(r.lvl)}</span>` : ''}${r.sample ? ` <span class="tag ex">${esc(t('lbSample'))}</span>` : ''}${mine.has(r.id) ? ` <span class="tag you">${esc(t('lbYou'))}</span>` : ''}</td><td class="r">${Math.round(r.score)}</td><td class="r">${r.wpm}</td><td class="r">${r.acc}%</td></tr>`).join('');
  if (!rows.length) return `<p class="rv-note">${esc(t('lbEmptyLvl'))}</p>`;
  return `<div style="overflow-x:auto"><table class="board"><thead><tr><th>#</th><th>${esc(t('lbNick'))}</th><th class="r">${esc(t('thScore'))}</th><th class="r">${esc(t('thWpm'))}</th><th class="r">${esc(t('thAcc'))}</th></tr></thead><tbody>${body}</tbody></table></div>`;
}
function resetText() {
  const ms = LB.msToReset(), d = Math.floor(ms / 86400000), h = Math.floor((ms % 86400000) / 3600000);
  return t('lbReset')(d, h);
}
function boardNotes() {                   // prizes only when the ranking is live AND validated on the server (SITE.prizesLive)
  const rules = `<p class="rv-note">${esc(t('lbRulesMin')(LB.MIN_ACC))}</p>`;
  if (LB.prizes()) return rules + `<p class="rv-note">${esc(t('lbPrize1'))}<br>${esc(t('lbPrize10'))}</p>`;
  return rules + `<p class="rv-note demo">${esc(t('lbNoPrize'))}${LB.live ? '' : ' ' + esc(t('lbLocal'))}</p>`;
}

/* ranking sheet (opened from the header; disabled while a run is in progress) */
const plangName = () => (PRACTICE.name && (PRACTICE.name[lang] || PRACTICE.name.en)) || '';   // e.g. "English" / "Inglés"
const LBView = {
  lvl: null, tok: 0,
  level() {                                // chosen level > current level filter > last level played > B1 / first level
    if (LEVELS.indexOf(LBView.lvl) !== -1) return LBView.lvl;
    if (typeof Levels !== 'undefined' && LEVELS.indexOf(Levels.cur) !== -1) return Levels.cur;
    const saved = store.get('pc_lb_lvl', null);
    if (LEVELS.indexOf(saved) !== -1) return saved;
    return LEVELS.indexOf('B1') !== -1 ? 'B1' : LEVELS[0];
  },
  pick(v, redraw) { if (LEVELS.indexOf(v) === -1) return; LBView.lvl = v; store.set('pc_lb_lvl', v); if (redraw !== false) LBView.sheet(); },
  async sheet() {
    const box = $('lbBox'); if (!box) return;
    const lvl = LBView.level(), tok = ++LBView.tok;
    if (!LB.live) { box.innerHTML = `<p class="rv-note lb-soon">${esc(t('lbSoon'))} ${esc(t('lbMineLocal'))}</p>`; return; }   // demo: the personal top 10 (#boardTable) is the whole sheet
    const rows = await LB.rows(lvl), mine = LB.mine(); if (tok !== LBView.tok) return;
    const pills = LEVELS.map(c => `<button type="button" class="chip lb-lvl${c === lvl ? ' on' : ''}" data-lv="${esc(c)}" aria-pressed="${c === lvl}">${esc(Levels.label(c))}</button>`).join('');
    box.innerHTML = `<div class="lb-lvls" role="group" aria-label="${esc(t('lbLevelPick'))}">${pills}</div>
      <p class="rv-note" style="margin:6px 0 8px">${esc(resetText())}</p>${lbTable(rows, LB.TOP, mine)}${boardNotes()}`;
    box.querySelectorAll('.lb-lvl').forEach(b => b.addEventListener('click', () => LBView.pick(b.dataset.lv)));
  }
};
