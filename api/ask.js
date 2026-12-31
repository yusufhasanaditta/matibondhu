// MatiBondhu AI Q&A — server-side only. Key comes from env, never commit it.
const BASE = process.env.ADAPTION_BASE_URL || 'https://api.prod.adaptionlabs.ai/api/v1';
const MODEL = process.env.ADAPTION_MODEL || 'gemma-4-26b-a4b-it';

export default async function handler(req, res) {
  const key = process.env.ADAPTION_API_KEY;
  if (req.method === 'GET') {
    return res.status(200).json({ ok: true, configured: Boolean(key), model: MODEL });
  }
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  if (!key) return res.status(503).json({ error: 'ADAPTION_API_KEY env var is not set on the server' });

  const question = String(req.body?.question || '').trim().slice(0, 1000);
  if (!question) return res.status(400).json({ error: 'question is required' });

  try {
    const r = await fetch(`${BASE}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: 'system', content: 'তুমি MatiBondhu, বাংলাদেশের কৃষকের বন্ধু। সহজ বাংলায়, ছোট করে, ব্যবহারিক পরামর্শ দাও। নিশ্চিত না হলে বলো স্থানীয় কৃষি অফিসে যাচাই করতে।' },
          { role: 'user', content: question },
        ],
        max_tokens: 400,
      }),
      signal: AbortSignal.timeout(30000),
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) return res.status(502).json({ error: 'Adaption API error', status: r.status });
    const answer = data.choices?.[0]?.message?.content || '';
    return res.status(200).json({ answer, model: MODEL });
  } catch {
    return res.status(502).json({ error: 'Adaption API unreachable' });
  }
}
