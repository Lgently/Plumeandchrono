// Prueba de correccion con IA. Lee ANTHROPIC_API_KEY del entorno (nunca la imprime).
// Uso: node run_test.js   (Node 18+; sin dependencias)
const fs = require('fs'), path = require('path');
const MODEL = process.env.PC_MODEL || 'claude-haiku-5-5';
const PRICE_IN = 0.10, PRICE_OUT = 0.50; // USD por millon de tokens (Haiku 5.5)
const SYSTEM = `You are a kind English writing coach for Spanish-speaking adult learners at CEFR A1-A2.
You receive the task and the learner's text. Reply ONLY with JSON, no markdown:
{"good":["..."],"errors":[{"original":"...","fix":"...","why":"..."}],"task_check":"...","corrected":"..."}
Rules: write good/errors.why/task_check in SIMPLE SPANISH (short sentences); keep English only for quotes and the corrected text.
Correct only real errors; do not rewrite correct text; do not invent rules; if there are no errors, say so and return errors:[].
Do not give a numeric score. Do not teach structures above A2 (no perfect tenses, conditionals, passive).
Max 5 errors, pick the most important. 'corrected' keeps the learner's own ideas and level.`;
const key = process.env.ANTHROPIC_API_KEY;
if (!key) { console.error('Falta ANTHROPIC_API_KEY en el entorno.'); process.exit(1); }
const texts = JSON.parse(fs.readFileSync(path.join(__dirname, 'textos.json'), 'utf8'));
(async () => {
  const out = []; let total = 0;
  for (const t of texts) {
    const t0 = Date.now();
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({ model: MODEL, max_tokens: 2000, system: SYSTEM,
        messages: [{ role: 'user', content: `TASK: ${t.task}\nLEVEL: ${t.level}\nTEXT:\n${t.text}` }] })
    });
    if (!res.ok) { console.log(t.id, 'HTTP', res.status, (await res.text()).slice(0, 200)); break; }
    const r = await res.json(), u = r.usage;
    const cost = (u.input_tokens * PRICE_IN + u.output_tokens * PRICE_OUT) / 1e6; total += cost;
    const txt = r.content.filter(b => b.type === 'text').map(b => b.text).join('');
    let parsed, valid = true;
    try { parsed = JSON.parse(txt); } catch { parsed = txt; valid = false; }
    out.push({ id: t.id, level: t.level, planted: t.planted, in_tokens: u.input_tokens, out_tokens: u.output_tokens,
      cost_usd: +cost.toFixed(6), secs: +((Date.now() - t0) / 1000).toFixed(1), json_valid: valid, response: parsed });
    console.log(t.id, u.input_tokens, u.output_tokens, cost.toFixed(5), valid ? 'json' : 'NO-JSON');
  }
  if (out.length) {
    fs.writeFileSync(path.join(__dirname, 'resultados.json'), JSON.stringify(out, null, 1));
    console.log(`TOTAL USD ${total.toFixed(5)} (media ${(total / out.length).toFixed(5)})`);
  }
})();
