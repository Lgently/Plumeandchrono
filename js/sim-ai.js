/* Plume & Chrono · js/sim-ai.js · se carga antes de mod-sim.js (index.html).
   Corrección con IA del simulacro (SimAI): pide la corrección a la función de Cloudflare (worker/grade.mjs) y la muestra.
   Apagada mientras SITE.simAI.url esté vacío: en ese caso muestra «próximamente». Guarda solo el código de IA en el dispositivo (pc_ai_license) y el consentimiento (pc_ai_ok).
   Los archivos de js/ comparten un mismo ámbito global (scripts clásicos, sin build): ver CONTAINMENT.md. */
'use strict';

const SimAI = (() => {
  const enabled = () => !!(SITE.simAI && SITE.simAI.url);
  const CRIT = [['task', 'simAiTask'], ['organization', 'simAiOrg'], ['vocabulary', 'simAiVoc'], ['grammar', 'simAiGra']];
  const overall = (sc, exam) => { const m = CRIT.reduce((a, c) => a + sc[c[0]], 0) / 4; return exam === 'celpip' ? Math.round(m) : Math.round(m * 2) / 2; };
  const list = (title, a) => a && a.length ? `<h4 class="sim-ai-h">${esc(t(title))}</h4><ul class="sim-ai-list">${a.map(x => `<li>${esc(x.note)}${x.quote ? ` <q lang="en">${esc(x.quote)}</q>` : ''}</li>`).join('')}</ul>` : '';
  function result(rec) {
    const r = rec.ai; if (!r) return '';
    if (r.error) return `<p class="sim-ai-err" role="alert">${esc(t('simAiErr_' + r.error) || t('simAiErr_other'))}</p>`;
    if (r.scores === null) return `<p class="sim-ai-err" role="alert">${esc(r.reason === 'too_short' ? t('simAiErr_too_short') : (r.reason || t('simAiErr_other')))}</p>`;
    const max = rec.item.exam === 'celpip' ? 12 : 9;
    return `<div class="sim-ai-res"><p class="sim-notice">${esc(t('simAiNotice'))}</p>
      <p class="sim-ai-overall">${esc(t('simAiOverall'))}: <b>${overall(r.scores, rec.item.exam)} / ${max}</b></p>
      <ul class="sim-ai-scores">${CRIT.map(c => `<li><span>${esc(t(c[1]))}</span><b>${r.scores[c[0]]} / ${max}</b></li>`).join('')}</ul>
      ${list('simAiStrengths', r.strengths)}${list('simAiImprove', r.improve)}
      <h4 class="sim-ai-h">${esc(t('simAiCorrected'))}</h4><div class="sim-text model" lang="en">${esc(r.corrected)}</div>
      ${typeof r.remaining === 'number' ? `<p class="pre-note">${esc(t('simAiLeft')(r.remaining))}</p>` : ''}</div>`;
  }
  /* HTML of the AI block of the result screen. */
  function html(rec) {
    if (!enabled()) return `<div class="sim-ai mt-4"><b>${esc(t('simAiTitle'))}</b> <span class="chip">${esc(t('soon'))}</span><p class="pre-note" style="margin:4px 0 0">${esc(t('simAiSoon'))}</p></div>`;
    const lic = store.get('pc_ai_license', '') || '', ok = store.get('pc_ai_ok', false) === true;
    return `<div class="sim-ai mt-4" id="simAi"><b>${esc(t('simAiTitle'))}</b>
      <label class="sim-ai-row"><span class="eyebrow">${esc(t('simAiCode'))}</span><input id="simAiCode" class="kit-code-input" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="${esc(t('simAiCodePh'))}" value="${esc(lic)}"></label>
      <label class="sim-ai-consent"><input type="checkbox" id="simAiOk" ${ok ? 'checked' : ''}> <span>${esc(t('simAiConsent'))}</span></label>
      <div class="flex flex-wrap items-center gap-2 mt-2"><button type="button" class="btn quill" id="simAiBtn">${esc(t('simAiBtn'))}</button><span class="pre-note" id="simAiMsg" role="status" aria-live="polite"></span></div>
      <div id="simAiOut" aria-live="polite">${result(rec)}</div></div>`;
  }
  /* persist(): saves a good result (scores present) in the device history, keyed to the exact text. A saved result is shown again without calling the function. */
  function bind(rec, redraw, persist) {
    const b = $('simAiBtn'); if (!b) return;
    $('simAiOk').addEventListener('change', (e) => store.set('pc_ai_ok', e.target.checked));
    b.addEventListener('click', async () => {
      const code = $('simAiCode').value.trim(), msg = $('simAiMsg');
      if (!$('simAiOk').checked) { msg.textContent = t('simAiNeedConsent'); return; }
      if (rec.ai && rec.ai.scores) { msg.textContent = t('simAiSaved'); return; }   // already graded for this text: nothing is sent, nothing is spent
      store.set('pc_ai_license', code); b.disabled = true; msg.textContent = t('simAiBusy');
      let r;
      try {
        const res = await fetch(SITE.simAI.url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ license: code, itemId: rec.id, exam: rec.item.exam, text: rec.text, uiLang: lang }) });
        r = await res.json().catch(() => ({})); if (!res.ok) r = { error: r.error || 'other', remaining: r.remaining };
      } catch (e) { r = { error: 'net' }; }
      rec.ai = r; if (r && r.scores && typeof persist === 'function') persist();
      if (typeof redraw === 'function') redraw();
    });
  }
  return { enabled, html, bind, overall };
})();
