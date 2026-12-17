#!/usr/bin/env python3
"""Prueba de correccion con IA. Lee ANTHROPIC_API_KEY del entorno (nunca la imprime).
Uso: python3 run_test.py [--dry] [--only T01,T02]"""
import json, os, sys, time, urllib.request, urllib.error
MODEL = os.environ.get("PC_MODEL", "claude-haiku-5-5")
PRICE_IN, PRICE_OUT = 0.10, 0.50  # USD por millon de tokens (Haiku 5.5, spec 12.2)
SYSTEM = """You are a kind English writing coach for Spanish-speaking adult learners at CEFR A1-A2.
You receive the task and the learner's text. Reply ONLY with JSON, no markdown:
{"good":["..."],"errors":[{"original":"...","fix":"...","why":"..."}],"task_check":"...","corrected":"..."}
Rules: write good/errors.why/task_check in SIMPLE SPANISH (short sentences); keep English only for quotes and the corrected text.
Correct only real errors; do not rewrite correct text; do not invent rules; if there are no errors, say so and return errors:[].
Do not give a numeric score. Do not teach structures above A2 (no perfect tenses, conditionals, passive).
Max 5 errors, pick the most important. 'corrected' keeps the learner's own ideas and level."""
dry = "--dry" in sys.argv
only = None
if "--only" in sys.argv: only = sys.argv[sys.argv.index("--only")+1].split(",")
texts = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "textos.json")))
if only: texts = [t for t in texts if t["id"] in only]
key = os.environ.get("ANTHROPIC_API_KEY")
if not dry and not key: sys.exit("Falta ANTHROPIC_API_KEY en el entorno.")
out, total = [], 0.0
for t in texts:
    body = {"model": MODEL, "max_tokens": 2000, "system": SYSTEM,
            "messages": [{"role":"user","content":"TASK: %s\nLEVEL: %s\nTEXT:\n%s" % (t["task"], t["level"], t["text"])}]}
    if dry: print(t["id"], "OK dry"); continue
    req = urllib.request.Request("https://api.anthropic.com/v1/messages", json.dumps(body).encode(),
        {"x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json"})
    t0 = time.time()
    try: r = json.load(urllib.request.urlopen(req, timeout=60))
    except urllib.error.HTTPError as e:
        print(t["id"], "HTTP", e.code, e.read().decode()[:200]); break
    u = r["usage"]; cost = (u["input_tokens"]*PRICE_IN + u["output_tokens"]*PRICE_OUT)/1e6; total += cost
    txt = "".join(b.get("text","") for b in r["content"] if b.get("type")=="text")
    try: parsed = json.loads(txt); valid = True
    except Exception: parsed, valid = txt, False
    out.append({"id":t["id"],"level":t["level"],"planted":t["planted"],"in_tokens":u["input_tokens"],"out_tokens":u["output_tokens"],
        "cost_usd":round(cost,6),"secs":round(time.time()-t0,1),"json_valid":valid,"response":parsed})
    print(t["id"], u["input_tokens"], u["output_tokens"], "%.5f" % cost, "json" if valid else "NO-JSON")
if out:
    json.dump(out, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "resultados.json"), "w"), ensure_ascii=False, indent=1)
    print("TOTAL USD %.5f  (media %.5f)" % (total, total/len(out)))
