import 'dotenv/config';

for (const p of ['AI', 'AI_FALLBACK']) {
  const url = process.env[`${p}_URL`];
  const key = process.env[`${p}_API_KEY`];
  const model = process.env[`${p}_MODEL`];
  if (!url || !key || !model) { console.log(p, 'is missing URL, API_KEY or MODEL'); continue; }
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, max_tokens: 400, messages: [{ role: 'user', content: 'Say OK' }] }),
    });
    console.log(p, res.status, (await res.text()).slice(0, 500));
  } catch (e) {
    console.log(p, 'network error:', e.cause?.message ?? e.message);
  }
}