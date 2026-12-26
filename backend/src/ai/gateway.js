import { env } from "../config/env.js";
const providers = [
  [env.AI_URL, env.AI_API_KEY, env.AI_MODEL],
  [env.AI_FALLBACK_URL, env.AI_FALLBACK_API_KEY, env.AI_FALLBACK_MODEL],
]
  .filter((p) => p.every(Boolean))
  .map(([url, key, model]) => ({ url, key, model, fails: 0, openUntil: 0 }));
let day = "",
  used = 0;
// OpenAI-compatible providers: timeout, one retry, circuit breaker, fallback, daily token cap.
export async function generate(system, user) {
  const today = new Date().toISOString().slice(0, 10);
  if (today !== day) {
    day = today;
    used = 0;
  }
  if (used >= env.AI_DAILY_TOKENS) throw new Error("AI budget spent");
  for (const p of providers) {
    if (Date.now() < p.openUntil) continue;
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await fetch(p.url, {
          method: "POST",
          signal: AbortSignal.timeout(8000),
          headers: {
            Authorization: `Bearer ${p.key}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: p.model,
            temperature: 0.4,
            max_tokens: 1200,
            messages: [
              { role: "system", content: system },
              { role: "user", content: user },
            ],
          }),
        });
        if (res.ok) {
          const data = await res.json();
          used += data.usage?.total_tokens ?? 400;
          const text = data.choices?.[0]?.message?.content?.trim();
          if (text) {
            p.fails = 0;
            return { text, provider: p.model };
          }
        } else if (res.status < 500 && res.status !== 429) break;
      } catch {
        /* timeout or network: retry */
      }
      await new Promise((r) =>
        setTimeout(r, 500 * 2 ** attempt + Math.random() * 300),
      );
    }
    if (++p.fails >= 3) p.openUntil = Date.now() + 30000;
  }
  throw new Error("AI unavailable");
}
