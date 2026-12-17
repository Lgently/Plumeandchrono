const fs = require('fs');
const SYSTEM = `You are a kind English writing coach for Spanish-speaking adult learners at CEFR A1-A2.
The learner ALWAYS writes in English. Never judge or mention the language of the text. Never translate.
Reply ONLY with JSON, no markdown:
{"good":["..."],"errors":[{"original":"...","fix":"...","why":"..."}],"task_check":"...","corrected":"..."}
Rules: write good/errors.why/task_check in SIMPLE SPANISH (short sentences); quotes and 'corrected' are ALWAYS in English.
Correct only real errors; do not rewrite correct text; do not invent rules; if there are none, return errors:[].
In formal emails also check register (Dear Sir or Madam, I would like to..., Yours faithfully).
No numeric score. No structures above A2. Max 5 errors. 'corrected' keeps the learner's own ideas.`;
const key = process.env.ANTHROPIC_API_KEY;
if (!key) { console.error('Falta ANTHROPIC_API_KEY'); process.exit(1); }
const texts = [
{id:'T06',level:'A1',task:'Write a short message in English to a friend to invite them to dinner (4 sentences).',text:'Hi Tom, Do you want to eat dinner in my house on Friday? I cook pasta. Please come at 7. Tell me if you can. Bye'},
{id:'T07',level:'A1',task:'Write a short message in English to a friend to invite them to dinner (4 sentences).',text:'Hola Tom I want you come my house friday.'},
{id:'T13',level:'A2',task:'Write a formal email in English of 5 sentences to ask for information about a course.',text:'Dear Sir, I want know the price of English course. Can you send me the schedule? I work in the morning so I need classes in the evening. Thank you. Regards, Maria'},
{id:'T17',level:'A1',task:'Write 3 sentences in English about your favourite food.',text:'My favourite food is empanadas. I eat it on Sundays with my family. They are delicious.'},
{id:'T19',level:'A2',task:'Write 5 sentences in English about what you did last weekend (past simple).',text:'Last weekend was very busy. I wake up early and I went to the market. Then I cooked lunch for my parents. After lunch we walked near the river. I came back home at nine.'}];
(async () => {
  const out = []; let total = 0;
  for (const t of texts) {
    const res = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST',
      headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({ model: 'claude-haiku-5-5', max_tokens: 2000, system: SYSTEM,
        messages: [{ role: 'user', content: `TASK: ${t.task}\nLEVEL: ${t.level}\nTEXT:\n${t.text}` }] }) });
    if (!res.ok) { console.log(t.id, 'HTTP', res.status); break; }
    const r = await res.json(), u = r.usage, c = (u.input_tokens * 0.10 + u.output_tokens * 0.50) / 1e6; total += c;
    const txt = r.content.filter(b => b.type === 'text').map(b => b.text).join('');
    let p; try { p = JSON.parse(txt); } catch { p = txt; }
    out.push({ id: t.id, cost: c, response: p }); console.log(t.id, c.toFixed(5));
  }
  fs.writeFileSync('resultados2.json', JSON.stringify(out, null, 1)); console.log('TOTAL', total.toFixed(5));
})();