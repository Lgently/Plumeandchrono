/* Plume & Chrono · js/results.js · 9 de 17 en el orden de carga de index.html.
   Ventana de resultados compartida (Results): cada modo solo le pasa un payload.
   Los archivos de js/ comparten un mismo ámbito global (scripts clásicos, sin build): ver CONTAINMENT.md. */
'use strict';

/* =================== RESULTS SCREEN (shared service; modules only pass a payload) =================== */

/* formula line: one decimal when rounding would hide a small error (99.7 instead of 100), so the shown formula adds up */
const accShown = (acc) => { const x = fin(acc), r = Math.round(x * 10) / 10; const v = Number.isInteger(r) ? r : r.toFixed(1); return lang === 'en' ? String(v) : String(v).replace('.', ','); };
const Results = {
  cur: null, tok: 0, submitted: {},
  worked(n, p) { return n === 1 ? p.typed > 0 : n === 2 ? p.words > 0 : p.blank < 3; },   // something was written or answered
  show(n, payload, back) {                  // back: the same result again after a trip to another page (js/stars.js); not counted twice
    setBusy(false);
    if (!back) safe(() => Stars.done(Results.worked(n, payload)));
    if (!back) safe(() => Progress.record(n, payload));   // local history (js/progress.js); never blocks the results
    Results.cur = { n, p: payload, nudge: !back && Feedback.countResult(), stage: 'ask' };   // stage: ask (keep practising?) → closed (feedback line or goodbye)
    document.querySelectorAll('.page.showing-results').forEach(s => s.classList.remove('showing-results'));
    const sec = $('mod' + n); sec.classList.add('showing-results'); sec.appendChild($('resultsView'));
    $('resultsView').hidden = false;
    document.documentElement.classList.add('rv-lock');   // results are a window over the app: the page behind does not scroll
    Results.render();
    quiet(() => { const card = $('resultsView').querySelector('.rv-card'); if (card) { card.scrollTop = 0; card.focus({ preventScroll: true }); } });
  },
  close() {                                 // × button, Escape or a tap on the dark backdrop: back to the same exercise (same as tapping its tab)
    if (!Results.visible() || !Results.cur) return;
    const n = Results.cur.n; Results.hide(); safe(() => Modules[n] && Modules[n].mount());
    quiet(() => { const tb = document.querySelector('.tab[aria-selected="true"]'); if (tb) tb.focus({ preventScroll: true }); });
  },
  hide() {
    $('resultsView').hidden = true; Results.cur = null; Results.tok++;
    document.documentElement.classList.remove('rv-lock');
    document.querySelectorAll('.page.showing-results').forEach(s => s.classList.remove('showing-results'));
  },
  visible() { return !$('resultsView').hidden; },
  body(n, p) {
    if (n === 1) {
      const w = Math.round(p.wpm), a = Math.round(p.acc), s = Math.round(p.score), prog = p.total ? Math.round((Math.min(p.reached != null ? p.reached : p.typed, p.total) / p.total) * 100) : 0;
      return `<div class="rv-hero"><div class="result-score">${s}</div></div>
        <p class="practice-note" id="rvPractice">${esc(t('rvPracticeNote'))}</p>
        <div class="stats auto mt-4">
          <div class="stat"><div class="k">${esc(t('wpm'))}</div><div class="v">${w}</div></div>
          <div class="stat"><div class="k">${esc(t('acc'))}</div><div class="v">${a}<small>%</small></div></div>
          <div class="stat"><div class="k">${esc(t('progress'))}</div><div class="v">${prog}<small>%</small></div></div>
          <div class="stat"><div class="k">${esc(t('time'))}</div><div class="v">${esc(fmtClock(p.elapsed))}</div></div>
        </div>
        <div class="chips mt-3">
          <span class="chip ${p.nAccent ? 'hot' : ''}">${esc(t('eAccent'))} · <b>${p.nAccent}</b></span>
          <span class="chip ${p.nSpace ? 'soft' : ''}">${esc(t(p.qc ? 'eSpaceQc' : 'eSpace'))} · <b>${p.nSpace}</b></span>
          <span class="chip">${esc(t('eOther'))} · <b>${p.nOther}</b></span></div>
        ${Array.isArray(p.fixes) && p.fixes.length ? `<section class="fixes mt-4" aria-labelledby="rvFixT"><h3 class="fix-h" id="rvFixT">${esc(t('rvFixTitle'))}</h3><p class="fix-lead">${esc(t('rvFixLead'))}</p><ul class="fix-list">${p.fixes.map(f => `<li><span class="fix-pair"><span class="fix-got" lang="${PL}">${f.got ? esc(f.got) : '—'}</span> <span aria-hidden="true">→</span> <b class="fix-want" lang="${PL}">${esc(f.want)}</b></span><span class="fix-why">${esc(f.why)}</span></li>`).join('')}</ul></section>` : ''}
        ${p.typed === 0 ? `<div class="flag mt-3">${esc(t('rvZero'))}</div>` : ''}`;
    }
    if (n === 2) {
      const pct = p.goal ? Math.min(100, Math.round((p.words / p.goal) * 100)) : 0;
      const used = p.free ? p.used.length : p.det.filter(d => d.found).length;
      const secs = Math.round(p.secs), time = `${Math.floor(secs / 60)} min ${secs % 60} s`;
      return `<div class="stats auto mt-3">
          <div class="stat"><div class="k">${esc(t('m2resWords'))}</div><div class="v">${p.words}<small> / ${p.goal}</small></div></div>
          <div class="stat"><div class="k">${esc(t('m2resConn'))}</div><div class="v">${used}${p.free ? '' : '/2'}</div></div>
          <div class="stat"><div class="k">${esc(t('m2resTime'))}</div><div class="v" style="font-size:1.05rem">${esc(time)}</div></div>
        </div>
        <div class="goalbar mt-3" aria-hidden="true"><i style="width:${pct}%"></i></div>
        <p class="rv-note">${esc(p.words >= p.goal ? t('m2goalMet') : t('m2goalShort')(p.goal - p.words))}</p>
        ${WriteAI.html(p)}
        ${p.free ? Results.free(p) : `<div class="eyebrow mt-4">${esc(t('m2connLabel'))}</div>
        <div class="chips mt-2">${p.conns.map((c, i) => { const d = p.det[i]; return `<span class="chip conn ${d.found ? 'ok' : 'miss'}">${d.found ? '✓' : '✗'} <b>${esc(c.fr)}</b> <small>· ${esc(t(d.found ? 'm2used' : 'm2missing'))}${d.accentMissing ? ' · ' + esc(t('m2noAccent')) : ''}</small></span>`; }).join('')}</div>`}
        ${p.words === 0 ? `<div class="flag mt-3">${esc(t('say2').empty)}</div>` : ''}
        ${Results.coach(p)}
        ${Results.draft(p)}
        ${p.react === null ? '' : `<p class="react-note">${esc(t('m2reactNote')(lang === 'en' ? p.react.toFixed(1) : p.react.toFixed(1).replace('.', ',')))}</p>`}`;
    }
    const letters = ['A', 'B', 'C', 'D'];
    return `<div class="rv-hero"><div class="result-score">${p.score}/3</div><div class="formula">${esc(t('m3resScore'))}</div></div>
      <div class="stats auto mt-4">
        <div class="stat"><div class="k">${esc(t('m3resTime'))}</div><div class="v">${esc(fmtClock(p.used))}</div></div>
        <div class="stat"><div class="k">${esc(t('m3resBlank'))}</div><div class="v">${p.blank}</div></div>
      </div>
      <div class="eyebrow mt-4">${esc(p.title)} · ${esc(t('rvDetail'))}</div>
      ${p.items.map((it, i) => `<div class="corr ${it.chosen === it.correct ? 'good' : 'bad'}"><div class="q-text" lang="${PL}">${i + 1}. ${esc(it.q)}</div>
        <div class="corr-line">${it.chosen === it.correct ? '✓' : '→'} ${esc(t('rvYours'))}: <span lang="${PL}">${it.chosen === null ? esc(t('rvNoAns')) : letters[it.chosen] + '. ' + esc(it.o[it.chosen])}</span></div>
        ${it.chosen === it.correct ? '' : `<div class="corr-line">${esc(t('rvRight'))}: <span lang="${PL}"><b>${letters[it.correct]}. ${esc(it.o[it.correct])}</b></span></div>`}
        <div class="why" lang="${PL}">${esc(it.why)}</div></div>`).join('')}`;
  },
  free(p) {                                // Free mode only: connectors found in the whole bank + soft hints + up to 2 suggestions (ConnFree). Automatic review, not AI.
    const used = Array.isArray(p.used) ? p.used : [], hints = Array.isArray(p.hints) ? p.hints : [], sug = Array.isArray(p.suggest) ? p.suggest : [];
    const q = (w) => lang === 'en' ? `"${w}"` : `« ${w} »`;
    const hint = (h) => h.kind === 'comma' ? t('m2freeHintComma')(q(h.w)) : h.kind === 'sub' ? t('m2freeHintSub')(q(h.w)) : t('m2freeHintRepeat')(q(h.w), h.n);
    const pitch = typeof SITE !== 'undefined' && SITE.aiPitch && !Results.aiPitchShown && p.words > 0;   // AI-DEPENDENT line: off until the AI correction is live (SITE.aiPitch); once per session
    if (pitch) Results.aiPitchShown = true;
    return `<section class="fixes wfb mt-4" id="rvFree" aria-labelledby="rvFreeT"><h3 class="fix-h" id="rvFreeT">${esc(t('m2freeLabel'))}</h3>
      ${used.length ? `<div class="chips mt-2">${used.map(c => `<span class="chip conn ok">✓ <b lang="${PL}">${esc(c.fr)}</b></span>`).join('')}</div>` : `<p class="rv-note">${esc(t('m2freeNone'))}</p>`}
      ${hints.length ? `<ul class="obs mt-2">${hints.map(h => `<li>${esc(hint(h))}</li>`).join('')}</ul>` : ''}
      ${sug.length ? `<div class="wfb-row mt-2"><b>${esc(t('m2freeTry'))}</b><ul class="obs mt-1">${sug.map(c => `<li><b lang="${PL}">${esc(c.fr)}</b> · ${esc(connGloss(c))}${c.ex ? ` <span lang="${PL}">${esc(c.ex)}</span>` : ''}</li>`).join('')}</ul></div>` : ''}
      <p class="rv-note">${esc(t('m2freeNote'))}${pitch ? ' ' + esc(t('m2freeAi')) : ''}</p></section>`;
  },
  coach(p) {                               // Written Expression only: one thing that went well + at most 2 next steps (WritingCoach)
    const fb = WritingCoach.analyze(p); if (!fb) return '';
    return `<section class="fixes wfb mt-4" id="rvCoach" aria-labelledby="rvCoachT"><h3 class="fix-h" id="rvCoachT">${esc(t('m2coLabel'))}</h3>
      <p class="wfb-row"><b>${esc(t('m2coGood'))}</b> ${esc(fb.good)}</p>
      <div class="wfb-row"><b>${esc(t('m2coNext'))}</b>${fb.next.length ? `<ul class="obs mt-1">${fb.next.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ` ${esc(t('m2coNone'))}`}</div>
      ${fb.gram && fb.gram.length ? `<div class="wfb-row" id="rvGram"><b>${esc(t('m2grLabel'))}</b><ul class="obs mt-1">${fb.gram.map(x => `<li>${esc(x)}</li>`).join('')}</ul><p class="wfb-note">${esc(t('m2grNote'))}</p></div>` : ''}</section>`;
  },
  draft(p) {                               // Improv only: the learner's own text, softly marked, plus up to 3 remarks
    const text = String(p.text || ''), rv = p.free ? ImprovReview.analyze(text, p.used || [], (p.used || []).map(() => ({ found: true }))) : ImprovReview.analyze(text, p.conns, p.det);
    if (!text.trim()) return `<div class="eyebrow mt-5">${esc(t('m2draftLabel'))}</div><p class="rv-note">${esc(t('m2draftEmpty'))}</p>`;
    return `<div class="flex flex-wrap items-center justify-between gap-2 mt-5"><div class="eyebrow">${esc(t('m2draftLabel'))}</div>
        <button type="button" class="btn alt btn-sm" id="rvCopyDraft">${esc(t('m2copy'))}</button></div>
      <div class="draft mt-2" id="rvDraft" lang="${PL}">${rv.html}</div>
      <p class="draft-legend">${esc(t('m2legend'))}</p>
      <p class="draft-status" id="rvCopyStatus" role="status" aria-live="polite"></p>
      <div class="eyebrow mt-4">${esc(t('m2reviewLabel'))}</div>
      ${rv.obs.length ? `<ul class="obs mt-2">${rv.obs.map(o => `<li class="obs-${o.kind}">${esc(o.text)}</li>`).join('')}</ul>` : `<p class="rv-note">${esc(t('m2reviewNone'))}</p>`}`;
  },
  copyDraft(p) {
    const btn = $('rvCopyDraft'), box = $('rvDraft'), status = $('rvCopyStatus'); if (!btn || !box) return;
    const text = String(p.text || '');
    const done = () => { btn.textContent = t('m2copied'); btn.classList.add('done'); Timers.after(() => { if (btn.isConnected) { btn.textContent = t('m2copy'); btn.classList.remove('done'); } }, 1800); };
    const manual = () => {
      quiet(() => { const r = document.createRange(); r.selectNodeContents(box); const s = getSelection(); s.removeAllRanges(); s.addRange(r); });
      let ok = false; try { ok = document.execCommand && document.execCommand('copy'); } catch (e) { ok = false; }
      if (ok) done(); else if (status) status.textContent = t('m2copyFail');
    };
    btn.addEventListener('click', () => {
      if (status) status.textContent = '';
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, manual);
        else manual();
      } catch (e) { manual(); }
    });
  },
  render() {
    const c = Results.cur; if (!c) return;
    const n = c.n, p = c.p, view = $('resultsView');
    const url = SITE.kit[lang] || '', ready = /^https:\/\//.test(url);
    const cta = ready
      ? `<a class="btn quill kit-cta" href="${esc(url)}" target="_blank" rel="noopener sponsored">${esc(t('kitCta'))}</a>`
      : (/^https:\/\//.test(SITE.kitCatalog || '')
        ? `<a class="btn alt kit-cta" href="${esc(SITE.kitCatalog)}" target="_blank" rel="noopener">${esc(t('kitCatalogCta'))}</a>`
        : `<span class="kit-status" role="status"><span class="dot" aria-hidden="true"></span>${esc(t('kitPrep'))}</span>${Feedback.ready()
          ? `<a class="kit-notify" href="${esc(Feedback.url('kit'))}" data-fb="kit" target="_blank" rel="noopener">${esc(t('kitNotify'))}</a>`
          : `<span class="kit-fine">${esc(t('kitPrepNote'))}</span>`}`);
    // Kit layer (js/kit.js): the card says when the kit is unlocked on this device, or offers the code form once the kit is on sale.
    const kitEd = Kit.edition(PRACTICE.code, p.level || Levels.cur), have = `<p class="kit-have mt-3">✓ ${esc(t('kitHave'))}</p>`;
    const mine = kitEd && Kit.has(kitEd) ? have : Kit.onSale(kitEd) ? `<div id="rvKitCode">${Kit.form('rvKitC')}</div>` : '';
    // Plume Training Kit: full card right after a writing practice (Improv), compact card after Sprint / Reading
    const kit = n === 2
      ? `<aside class="kit kit-full mt-5" id="rvKit">
        <p class="kit-lead">${esc(t('kitLead'))}</p>
        <div class="eyebrow">${esc(t('kitEyebrow'))}</div>
        <h3 class="h-serif" style="font-size:1.25rem;margin:2px 0 6px">${esc(t('kitTitle'))}</h3>
        <p style="margin:0 0 8px;max-width:60ch">${esc(t('kitText')(plangName()))}</p>
        <ul class="kit-points">${t('kitPoints').map(x => `<li>${esc(x)}</li>`).join('')}</ul>
        <div class="flex flex-wrap items-center gap-3 mt-3">${cta}${ready ? `<span class="kit-fine">${esc(t('kitFine'))}</span>` : ''}</div>${mine}
      </aside>`
      : `<aside class="kit kit-compact mt-6" id="rvKit">
        <div class="eyebrow">${esc(t('kitEyebrow'))}</div>
        <h3 class="h-serif" style="font-size:1.1rem;margin:2px 0 4px">${esc(t('kitTitle'))}</h3>
        <p style="margin:0 0 8px;max-width:60ch">${esc(t('kitShort')(plangName()))}</p>
        <div class="flex flex-wrap items-center gap-3">${cta}</div>${mine}
      </aside>`;
    const adsOn = AdConsent.on() && AdConsent.state() !== 'no', adYes = AdConsent.state() === 'yes';
    const others = [1, 2, 3].filter(m => m !== n && (m !== 3 || READING_ON));
    view.innerHTML = `<div class="rv-card" role="dialog" aria-modal="true" aria-labelledby="rvTitle" tabindex="-1">
      <button type="button" class="rv-close" id="rvClose" aria-label="${esc(t('close'))}" title="${esc(t('close'))}"><span aria-hidden="true">×</span></button>
      <div class="eyebrow">${esc(t('rvEyebrow'))}${p.level ? ` <span class="chip lvl">${esc(t('rvLevel'))} ${esc(Levels.full(p.level))}</span>` : ''}</div>
      <h2 class="h-serif" id="rvTitle" style="font-size:1.45rem;margin:2px 0 2px">${esc(t('tab' + n))}${p.title && n === 1 ? ` <span class="rv-sub">· ${esc(p.title)}</span>` : ''}</h2>
      <p class="rv-note" style="margin:0 0 4px">${esc((t('rvReason') || {})[p.reason] || '')}</p>
      ${safe(() => Stars.html(p, Results.worked(n, p)), '')}
      <div id="rvBody">${Results.body(n, p)}</div>
      ${n === 1 && SITE.ranking ? '<div id="rvBoard" class="mt-5"></div>' : ''}
      ${n === 2 ? kit : ''}
      <div class="rv-actions mt-5">
        <button type="button" class="btn quill" id="rvAgain">${esc(n === 3 ? (Levels.pool('reading').list.length > 1 ? t('m3again') : t('m3againSame')) : t('again'))}</button>
        ${n === 3 ? '' : `<button type="button" class="btn alt" id="rvNew">${esc(t('rvNew'))}</button>`}
        <span class="rv-switch"><span class="eyebrow">${esc(t('rvSwitch'))}</span>${others.map(m => `<button type="button" class="btn alt" data-go="${m}">${esc(t('tab' + m))}</button>`).join('')}</span>
      </div>
      <div id="rvGo" class="mt-5">${Results.goBox(n, c, ready)}</div>
      ${n === 2 ? '' : kit}
      <div class="ad-wrap mt-6${adsOn ? '' : ' ads-off'}" id="adWrap" ${adsOn ? '' : 'hidden aria-hidden="true"'}><div class="ad-label">${esc(t('adLabel'))}</div>
        ${adYes ? '' : AdConsent.box()}
        <div class="ad-slot" id="adSlot"${adYes ? '' : ' hidden'} data-ad-client="${esc(SITE.ads.client)}" data-ad-slot="${esc(SITE.ads.slot)}"><span>${esc(t('adReserved'))}</span></div></div></div>`;
    $('rvClose').onclick = () => Results.close();
    $('rvAgain').onclick = () => { Results.hide(); safe(() => Modules[n].retry()); $('mod' + n).scrollIntoView({ behavior: 'smooth' }); };
    if ($('rvNew')) $('rvNew').onclick = () => { Results.hide(); safe(() => Modules[n].next()); $('mod' + n).scrollIntoView({ behavior: 'smooth' }); };
    view.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => { showMod(+b.dataset.go); window.scrollTo({ top: 0, behavior: 'smooth' }); }));
    Kit.bindForm('rvKitC', () => { const b = $('rvKitCode'); if (b) b.innerHTML = have; });
    safe(() => Stars.bind());
    Results.bindGo(n);
    Results.ads();
    AdConsent.bind($('adWrap'), () => Results.adChoice());
    if (n === 1) Results.board(p);
    if (n === 2) { Results.copyDraft(p); safe(() => WriteAI.bind(p)); }
  },
  /* Continuity and exit: first "Shall we keep practising?" with the next mode in the rotation (Sprint → Written Expression → Reading → Sprint,
     same level filter). "Yes" opens a fresh exercise of that mode and starts it. "No" closes the screen with the feedback line
     (when Feedback.countResult() allowed it: 2nd result on, 5 days apart) or a short goodbye. */
  goMode(n) { const m = n % 3 + 1; return m === 3 && !READING_ON ? 1 : m; },
  goBox(n, c, kitReady) {
    if (c.stage === 'ask') {
      const m = Results.goMode(n), lv = LEVELS.indexOf(Levels.cur) !== -1 ? ` · ${esc(Levels.full(Levels.cur))}` : '';
      return `<div class="go-box" role="group" aria-labelledby="rvGoQ"><p id="rvGoQ" class="go-q">${esc(t('goQ'))}</p>
        <p class="go-next">${esc(t('goNext'))} <b>${esc(t('tab' + m))}</b>${lv}</p>
        <div class="flex flex-wrap items-center gap-3"><button type="button" class="btn quill" id="rvGoYes">${esc(t('goYes'))}</button>
        <button type="button" class="fb-later" id="rvGoNo">${esc(t('goNo'))}</button></div></div>${SITE.supportUrl ? `<p class="go-support"><a href="${esc(SITE.supportUrl)}" target="_blank" rel="noopener">${esc(t('supportBtn'))}</a></p>` : ''}`;
    }
    if (c.stage === 'closed' && c.nudge && !Stars.shown(c.p)) {
      return `<p class="fb-line" id="rvNudge"><a href="${esc(Feedback.url('results'))}" data-fb="results" target="_blank" rel="noopener">${esc(t('nudgeLine'))}</a></p>`;
    }
    if (c.stage === 'closed') return `<p class="go-bye" role="status">${esc(t('goBye'))}</p>`;
    return '';
  },
  bindGo(n) {
    const box = $('rvGo'), c = Results.cur; if (!box || !c) return;
    const paint = () => { box.innerHTML = Results.goBox(n, c, /^https:\/\//.test(SITE.kit[lang] || '')); Results.bindGo(n); };
    if ($('rvGoYes')) $('rvGoYes').onclick = () => {
      const m = Results.goMode(n);
      if (m === currentMod) Results.hide(); else showMod(m);
      safe(() => Modules[m].next());
      $('mod' + m).scrollIntoView({ behavior: 'smooth', block: 'start' });
      // start right away: Improvisation and Reading have a start button; the Sprint clock starts on the first letter
      safe(() => { if (m === 2) $('m2startBtn').click(); else if (m === 3) $('m3startBtn').click(); else $('field').focus({ preventScroll: true }); });
    };
    if ($('rvGoNo')) $('rvGoNo').onclick = () => { c.stage = 'closed'; paint(); const f = box.querySelector('a, button, .go-bye'); if (f && f.focus) quiet(() => f.focus({ preventScroll: true })); };
    if ($('rvNudge')) {
      const off = () => { Feedback.snooze(); c.nudge = false; paint(); };
      box.querySelectorAll('a[data-fb]').forEach(a => a.addEventListener('click', () => Timers.after(off, 0)));
    }
  },
  adChoice() {                              // la persona decidio dentro de Resultados: mostrar el anuncio o quitar el bloque
    const w = $('adWrap'), b = $('adcBox'); if (!w) return;
    if (b) b.remove();
    if (AdConsent.state() === 'yes') { const sl = $('adSlot'); if (sl) sl.hidden = false; Results.ads(); }
    else { w.hidden = true; w.classList.add('ads-off'); w.setAttribute('aria-hidden', 'true'); }
  },
  ads() {                                  // AdSense: solo con SITE.ads completo Y consentimiento; el script de Google lo carga AdConsent.load()
    const slot = $('adSlot'); if (!slot || !AdConsent.on() || AdConsent.state() !== 'yes' || slot.dataset.filled) return;
    AdConsent.load();
    quiet(() => {
      slot.dataset.filled = '1';
      slot.innerHTML = `<ins class="adsbygoogle" style="display:block" data-ad-client="${esc(SITE.ads.client)}" data-ad-slot="${esc(SITE.ads.slot)}" data-ad-format="auto" data-full-width-responsive="false"></ins>`;
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    });
  },
  async board(p) {
    const tok = ++Results.tok, box = $('rvBoard'); if (!box) return;
    const lvl = LEVELS.indexOf(p.level) !== -1 ? p.level : '';
    if (lvl) store.set('pc_lb_lvl', lvl);
    if (!LB.live) {                        // demo (no server): no sample rows, no nickname form, only the player's own runs
      box.innerHTML = `<div class="eyebrow">${esc(t('myBests'))}${lvl ? ` <span class="chip lvl">${esc(t('rvLevel'))} ${esc(Levels.full(lvl))}</span>` : ''} <span class="chip lvl">${esc(plangName())}</span></div>
      <p class="rv-note lb-soon" style="margin:2px 0 8px">${esc(t('lbSoon'))} ${esc(t('lbMineLocal'))}</p>
      <div class="flex flex-wrap items-center gap-3 mt-2"><button type="button" class="btn alt" id="lbMine">${esc(t('lbSeeMine'))}</button></div>`;
      $('lbMine').onclick = () => Board.open();
      return;
    }
    const rows = await LB.rows(lvl); if (tok !== Results.tok) return;
    const mine = LB.mine();
    let qual = '';
    const done = Results.submitted[p.at];
    if (p.why) {
      const why = t('rvNo_' + p.why);
      qual = `<div class="flag" id="lbWhy">${esc(typeof why === 'function' ? why(accShown(p.acc)) : why)}</div>`;
    } else if (done) {
      qual = `<div class="lb-ok">${esc(t('lbDone')(done))}</div>`;
    } else {
      const rank = 1 + rows.filter(r => r.score > p.score).length;
      if (rank <= LB.TOP) {
        const prefill = esc(store.get('pc_nick', '') || '');
        qual = `<form id="lbForm" novalidate class="lb-form">
          <div class="lb-qual">${esc(rank <= LB.PRIZE ? t('lbQualify10')(rank) : t('lbQualify20')(rank))}</div>
          <label class="lb-label" for="lbNick">${esc(t('lbNickLabel'))}</label>
          <input id="lbNick" class="input" type="text" maxlength="16" autocomplete="nickname" autocapitalize="off" autocorrect="off" spellcheck="false" value="${prefill}">
          <div class="hint">${esc(t('lbNickHint'))}</div>
          <div class="err" id="lbErr" role="alert"></div>
          <button type="submit" class="btn quill">${esc(t('lbSubmit'))}</button></form>`;
      } else qual = `<div class="rv-note">${esc(t('lbOut'))}</div>`;
    }
    box.innerHTML = `<div class="eyebrow">${esc(t('lbEyebrow'))}${lvl ? ` <span class="chip lvl">${esc(t('rvLevel'))} ${esc(Levels.full(lvl))}</span>` : ''} <span class="chip lvl">${esc(plangName())}</span></div>
      <p class="rv-note" style="margin:2px 0 8px">${esc(resetText())}</p>
      ${qual}
      <div class="mt-3">${lbTable(rows, 5, mine)}</div>
      <div class="flex flex-wrap items-center gap-3 mt-2"><button type="button" class="btn alt" id="lbAll">${esc(t('lbSeeAll'))}</button></div>
      ${boardNotes()}`;
    const all = $('lbAll'); if (all) all.onclick = () => { if (lvl) LBView.pick(lvl, false); Board.open(); };
    const form = $('lbForm');
    if (form) form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const err = $('lbErr'), nick = $('lbNick').value;
      err.textContent = '';
      const res = await LB.submit(p, nick);   // no email here: the only optional email is in the feedback form (SITE.feedbackForm)
      if (!res.ok) { err.textContent = t('lbErr')[res.error] || t('lbErr').other; return; }
      Results.submitted[p.at] = res.rank;
      Results.board(p);
    });
  },
  onLang() { if (Results.cur) Results.render(); }
};

/* Results window: Escape (when no other sheet is open) and a tap on the dark backdrop close it. */
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && $('boardSheet').hidden && !(typeof Welcome !== 'undefined' && Welcome.isOpen()) && !Stars.isOpen() && Results.visible()) Results.close(); }, true);   // capture: runs before the sheet's own Escape, so one Escape closes only the top window
$('resultsView').addEventListener('click', (e) => { if (e.target.id === 'resultsView') Results.close(); });
