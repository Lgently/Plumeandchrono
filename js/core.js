/* Plume & Chrono · js/core.js · 1 de 17 en el orden de carga de index.html.
   Núcleo compartido: almacenamiento seguro (store), safe/quiet/fin, Timers (único creador de relojes), Sound (puente a audio.js), esc(), NOASSIST, fmtClock.
   Los archivos de js/ comparten un mismo ámbito global (scripts clásicos, sin build): ver CONTAINMENT.md. */
'use strict';

/* ---------- safe storage ---------- */
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};

/* =================== SERVICES (shared, module-agnostic) =================== */
/* safe(): run anything that must never take the page down (audio, timers, module hooks). */
const safe = (fn, fallback) => { try { return fn(); } catch (e) { try { console.error('[P&C]', e); } catch (_) {} return fallback; } };
/* quiet(): same, but silent. Audio failures are expected on some tablets and must not spam the console. */
const quiet = (fn, fallback) => { try { return fn(); } catch (e) { return fallback; } };
const fin = (x) => (typeof x === 'number' && isFinite(x) ? x : 0);   // NaN / Infinity -> 0

/* Timers: the ONLY place that creates intervals/timeouts. Each module registers through here,
   and a tab change or a finished test calls clearAll()/stop(), so no ghost clocks survive. */
const Timers = {
  _i: new Set(), _t: new Set(),
  every(fn, ms) { const id = setInterval(() => safe(fn), ms); this._i.add(id); return id; },
  after(fn, ms) { const id = setTimeout(() => { this._t.delete(id); safe(fn); }, ms); this._t.add(id); return id; },
  stop(id) { clearInterval(id); clearTimeout(id); this._i.delete(id); this._t.delete(id); },
  clearAll() { this._i.forEach(clearInterval); this._t.forEach(clearTimeout); this._i.clear(); this._t.clear(); },
  get active() { return this._i.size + this._t.size; }
};

/* =================== AUDIO (implemented in audio.js, exposed as window.PCAudio) =================== */
/* If audio.js fails to load the app keeps working, silently. */
const Sound = window.PCAudio || { enabled: false, unlock() {}, ding() {}, tick() {}, alarm() {}, soft() {} };

/* ---- shared UI helpers for the modules (no module state lives here) ---- */
const NOASSIST = 'autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" inputmode="text" writingsuggestions="false" data-gramm="false" data-gramm_editor="false" data-enable-grammarly="false"';
const fmtClock = (sec) => { const s = Math.max(0, Math.ceil(fin(sec))); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
