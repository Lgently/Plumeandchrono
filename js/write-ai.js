/* Plume & Chrono · js/write-ai.js · se carga antes de results.js (index.html).
   Corrección con IA de Expresión escrita (WriteAI): pide la corrección a la función de Cloudflare (worker/correct.mjs) y la muestra en Resultados.
   Apagada mientras SITE.writeAI.url esté vacío: no se ve nada. Solo donde el prompt está probado: práctica en inglés (todos los niveles) y kit de inglés abierto. Las explicaciones llegan en el idioma de la interfaz (es, en, fr).
   Guarda en el dispositivo solo el consentimiento (pc_ai_ok, el mismo del simulacro).
   Los archivos de js/ comparten un mismo ámbito global (scripts clásicos, sin build): ver CONTAINMENT.md. */
'use strict';

const WriteAI = (() => {
  const UI = ['es', 'en', 'fr'];   // languages of the explanations (promptFor in worker/correct-prompt.mjs)
  const TONES = ['formal', 'semiformal', 'informal'];   // TONE contract with worker/correct.mjs (there, 'none' = a prompt without tone)
  const KNOWN = ['license', 'no_credits', 'daily_cap', 'busy', 'too_short', 'too_long', 'upstream', 'bad_model_output', 'net'];
  const url = () => (SITE.writeAI && SITE.writeAI.url) || '';
  const on = () => !!url() && UI.indexOf(lang) !== -1 && PRACTICE.code === 'en' && Kit.hasLang('en');
  /* Learner's text with every fix in place, marked. `at` counts from the trimmed text, the one that was sent. */
  function marked(text, errors) {
    let h = '', p = 0;
    errors.forEach(e => { h += esc(text.slice(p, e.at)) + (e.fix ? `<mark>${esc(e.fix)}</mark>` : ''); p = e.at + e.original.length; });
    return h + esc(text.slice(p));
  }
  const clean = (s) => String(s || '').replace(/\r/g, '').trim();
  function result(p) {
    const r = p.ai; if (!r) return '';
    if (r.error) return `<p class="sim-ai-err" role="alert">${esc(t('waErr_' + (KNOWN.indexOf(r.error) !== -1 ? r.error : 'other')))}</p>`;
    const n = r.errors.length, un = r.unfinished || [], ms = r.missed || [], sg = r.suggestions || [];
    const pair = (a, b, why, cls) => `<li><span class="fix-pair"><span class="${cls || 'fix-got'}" lang="en">${esc(a)}</span>${b === null ? '' : ` <span aria-hidden="true">→</span> <b class="fix-want" lang="en">${esc(b || '—')}</b>`}</span><span class="fix-why">${esc(why)}</span></li>`;
    const block = (id, title, note, items) => items.length ? `<div id="${id}"><h4 class="sim-ai-h">${esc(title)}</h4>${note ? `<p class="rv-note">${esc(note)}</p>` : ''}<ul class="fix-list">${items.join('')}</ul></div>` : '';
    return `<div class="sim-ai-res" id="waRes">
      ${r.good.length ? `<h4 class="sim-ai-h">${esc(t('simAiStrengths'))}</h4><ul class="sim-ai-list">${r.good.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
      ${n || !(un.length || ms.length) ? `<h4 class="sim-ai-h">${esc(t('waErrors')(n))}</h4>` : ''}
      ${n ? `<ul class="fix-list">${r.errors.map(e => pair(e.original, e.fix, e.why)).join('')}</ul>` : un.length || ms.length ? '' : `<p class="rv-note">${esc(t('waNone'))}</p>`}
      ${block('waMissed', t('waMissed'), t('waMissedNote'), ms.map(e => pair(e.original, e.fix, e.why, 'wa-keep')))}
      ${block('waOpen', t('waOpen'), t('waOpenNote'), un.map(e => pair(e.original, null, e.why, 'wa-keep')))}
      ${n ? `<h4 class="sim-ai-h">${esc(t('simAiCorrected'))}</h4><div class="draft wa-text" lang="en">${marked(clean(p.text), r.errors)}</div>` : ''}
      ${block('waSug', t('waSug'), t('waSugNote'), sg.map(e => pair(e.original, e.suggestion, e.why, 'wa-keep')))}
      ${r.task_check ? `<h4 class="sim-ai-h">${esc(t('simAiTask'))}</h4><p class="rv-note">${esc(r.task_check)}</p>` : ''}
      ${n ? `<p class="mt-2"><button type="button" class="copy-btn" id="waLog">${esc(t('waLogLink'))}</button></p>` : ''}
      <p class="pre-note mt-2">${esc(t('waNotice'))}${typeof r.left === 'number' ? ' ' + esc(t('waLeft')(r.left)) : ''}</p></div>`;
  }
  let bal = null;   // { key, left, cap }: corrections left for the kit key, asked before the learner decides
  const balText = () => { const lic = store.get('pc_kit_lic', null); return bal && lic && bal.key === lic.key ? t('aiBalance')(bal.left, bal.cap) : ''; };
  async function loadBalance(url, el) {
    const lic = store.get('pc_kit_lic', null); if (!lic || !lic.key) return;
    const show = () => { const n = $(el); if (n) n.textContent = balText(); };
    show();
    try {
      const res = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ balance: true, key: lic.key }) });
      const r = await res.json();
      if (res.ok && typeof r.left === 'number') { bal = { key: lic.key, left: r.left, cap: r.cap }; show(); }
    } catch (e) { /* no balance shown: the button still works */ }
  }
  /* A correction answers with what is left: keep the figure above the button in step. */
  const spent = (left) => { if (bal && typeof left === 'number') bal.left = left; };
  function html(p) {
    if (!on(p.level) || !p.words) return '';
    const done = p.ai && !p.ai.error;
    return `<section class="sim-ai mt-4" id="rvAi" aria-labelledby="rvAiT"><h3 class="fix-h" id="rvAiT">${esc(t('simAiTitle'))}</h3>
      ${done ? '' : `<p class="pre-note" id="waBal">${esc(balText())}</p><label class="sim-ai-consent"><input type="checkbox" id="waOk" ${store.get('pc_ai_ok', false) === true ? 'checked' : ''}> <span>${esc(t('simAiConsent'))}</span></label>
      <div class="flex flex-wrap items-center gap-2 mt-2"><button type="button" class="btn quill" id="waBtn" ${p.aiBusy ? 'disabled' : ''}>${esc(t('simAiBtn'))}</button><span class="pre-note" id="waMsg" role="status" aria-live="polite">${p.aiBusy ? esc(t('simAiBusy')) : ''}</span></div>`}
      <div aria-live="polite">${result(p)}</div></section>`;
  }
  /* The answer stays in the payload of this result: a language change or a redraw never asks (or pays) twice. */
  function bind(p) {
    const lg = $('waLog'); if (lg) lg.addEventListener('click', () => Progress.open());   // opens «Mi progreso» on the log
    const b = $('waBtn'); if (!b) return;
    loadBalance(url(), 'waBal');
    const redraw = () => { const c = Results.cur, box = $('rvAi'); if (!c || c.p !== p || !box) return; box.outerHTML = html(p); bind(p); };
    $('waOk').addEventListener('change', (e) => store.set('pc_ai_ok', e.target.checked));
    b.addEventListener('click', async () => {
      if (p.aiBusy || (p.ai && !p.ai.error)) return;
      if (!$('waOk').checked) { $('waMsg').textContent = t('simAiNeedConsent'); return; }
      const lic = store.get('pc_kit_lic', null), body = { key: (lic && lic.key) || '', itemId: p.id, text: clean(p.text), lang };
      if (p.id === 'own') { body.tone = p.tone; body.level = p.level; }
      p.aiBusy = true; p.ai = null; redraw();
      let r;
      try {
        const res = await fetch(url(), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
        r = await res.json().catch(() => null);
        if (!r || (!res.ok && !r.error) || (res.ok && !(Array.isArray(r.errors) && Array.isArray(r.good)))) r = { error: 'other' };
      } catch (e) { r = { error: 'net' }; }
      spent(r.left); p.aiBusy = false; p.ai = r; quiet(() => PracticeLog.corrections(p.level, r)); redraw();
    });
  }
  return { on, html, bind, TONES, balText, loadBalance, spent };
})();
