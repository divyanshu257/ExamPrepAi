/**
 * AI quiz-question generation with provider fallback.
 *
 * Order: Gemini -> Groq -> null (caller then uses the curated question bank).
 * A provider is skipped when its API key is not set. Each provider gets one
 * retry on rate-limit / overload errors before moving on to the next one.
 */

const RETRYABLE_STATUS = new Set([429, 500, 502, 503, 504]);
const CACHE_TTL_MS = 30 * 60 * 1000;
const CACHE_MAX_ENTRIES = 200;

// key -> { questions, provider, expiresAt }
const cache = new Map();

const buildPrompt = (subject, topic, difficulty, count) =>
  `Generate ${count} college-level multiple-choice questions on the topic "${topic}" (Subject: "${subject}", Difficulty: ${difficulty}/5).
Return ONLY a JSON object of the form {"questions": [...]} where each item has:
- "id": short unique string
- "question": string
- "options": array of exactly 4 strings prefixed with "A) ", "B) ", "C) ", "D) "
- "correctAnswer": exactly one letter: "A", "B", "C" or "D"
- "explanation": concise conceptual explanation string`;

const timeoutMs = () => Number(process.env.AI_TIMEOUT_MS || process.env.GEMINI_TIMEOUT_MS) || 15000;

class ProviderError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

const postJson = async (url, headers, body) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs());
  try {
    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headers },
      signal: controller.signal,
      body: JSON.stringify(body)
    });
    if (!resp.ok) {
      const text = await resp.text().catch(() => '');
      throw new ProviderError(`HTTP ${resp.status}: ${text.slice(0, 200)}`, resp.status);
    }
    return await resp.json();
  } finally {
    clearTimeout(timer);
  }
};

const providers = [
  {
    name: 'gemini',
    apiKey: () => process.env.GEMINI_API_KEY,
    async generate(prompt, apiKey) {
      const model = (process.env.GEMINI_MODEL || 'gemini-3.8-flash').trim();
      const data = await postJson(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
        { 'x-goog-api-key': apiKey },
        {
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.4,
            responseMimeType: 'application/json',
            // Low thinking keeps responses fast enough for a quiz screen
            thinkingConfig: { thinkingLevel: 'low' }
          }
        }
      );
      return data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    }
  },
  {
    name: 'groq',
    apiKey: () => process.env.GROQ_API_KEY,
    async generate(prompt, apiKey) {
      const model = (process.env.GROQ_MODEL || 'openai/gpt-oss-120b').trim();
      const data = await postJson(
        'https://api.groq.com/openai/v1/chat/completions',
        { Authorization: `Bearer ${apiKey}` },
        {
          model,
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.4,
          response_format: { type: 'json_object' }
        }
      );
      return data?.choices?.[0]?.message?.content || '';
    }
  }
];

/** Parse model text into validated question objects. Returns [] when nothing usable. */
const parseQuestions = (rawText) => {
  const cleaned = String(rawText || '').replace(/```json\s*/gi, '').replace(/```/g, '').trim();
  let parsed;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    return [];
  }
  const list = Array.isArray(parsed) ? parsed : parsed?.questions;
  if (!Array.isArray(list)) return [];

  return list
    .map((q) => {
      // Accept "B", "b", "B)", "Option B" etc. but only a real A-D letter
      const match = String(q?.correctAnswer ?? '').trim().toUpperCase().match(/\b([A-D])\b|^([A-D])\)/);
      return { q, letter: match ? match[1] || match[2] : null };
    })
    .filter(({ q, letter }) =>
      letter && q.question && Array.isArray(q.options) && q.options.length === 4)
    .map(({ q, letter }, idx) => ({
      id: q.id ? String(q.id) : `ai-${Date.now()}-${idx}`,
      question: String(q.question),
      options: q.options.map(String),
      correctAnswer: letter,
      explanation: String(q.explanation || 'Review the core concept for this topic.')
    }));
};

const callWithRetry = async (provider, prompt, apiKey) => {
  try {
    return await provider.generate(prompt, apiKey);
  } catch (err) {
    if (!RETRYABLE_STATUS.has(err.status)) throw err;
    await new Promise((r) => setTimeout(r, 1000));
    return provider.generate(prompt, apiKey);
  }
};

/**
 * Generate questions with the first provider that works.
 * Resolves to { questions, provider } or null if every provider failed / none configured.
 */
const generateQuestionsWithAI = async (subject, topic, difficulty = 3, count = 5) => {
  const cacheKey = `${subject}::${topic}::${difficulty}::${count}`.toLowerCase();
  const hit = cache.get(cacheKey);
  if (hit && hit.expiresAt > Date.now()) return { questions: hit.questions, provider: hit.provider };

  const prompt = buildPrompt(subject, topic, difficulty, count);

  for (const provider of providers) {
    const apiKey = (provider.apiKey() || '').trim();
    if (!apiKey) continue;
    try {
      const questions = parseQuestions(await callWithRetry(provider, prompt, apiKey));
      if (questions.length === 0) {
        console.warn(`AI provider "${provider.name}" returned no usable questions, trying next.`);
        continue;
      }
      if (cache.size >= CACHE_MAX_ENTRIES) cache.delete(cache.keys().next().value);
      cache.set(cacheKey, { questions, provider: provider.name, expiresAt: Date.now() + CACHE_TTL_MS });
      return { questions, provider: provider.name };
    } catch (err) {
      console.warn(`AI provider "${provider.name}" failed (${err.message}), trying next.`);
    }
  }
  return null;
};

const clearAICache = () => cache.clear();

module.exports = { generateQuestionsWithAI, parseQuestions, clearAICache };
