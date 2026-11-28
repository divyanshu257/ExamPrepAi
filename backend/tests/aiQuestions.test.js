/**
 * AI provider fallback tests. fetch is mocked, so no real API calls are made.
 */
const { generateQuestionsWithAI, parseQuestions, clearAICache } = require('../services/aiQuestions');

const sampleQuestion = (correctAnswer = 'B') => ({
  id: 'q1',
  question: 'What is 2 + 2?',
  options: ['A) 3', 'B) 4', 'C) 5', 'D) 6'],
  correctAnswer,
  explanation: 'Basic addition.'
});

const jsonResponse = (body, status = 200) => ({
  ok: status >= 200 && status < 300,
  status,
  json: async () => body,
  text: async () => JSON.stringify(body)
});

const geminiBody = (questions) => ({
  candidates: [{ content: { parts: [{ text: JSON.stringify({ questions }) }] } }]
});
const groqBody = (questions) => ({
  choices: [{ message: { content: JSON.stringify({ questions }) } }]
});

const savedEnv = { ...process.env };
let warnSpy;

beforeEach(() => {
  clearAICache();
  process.env.GEMINI_API_KEY = 'test-gemini';
  process.env.GROQ_API_KEY = 'test-groq';
  global.fetch = jest.fn();
  warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
  jest.spyOn(global, 'setTimeout').mockImplementation((fn) => { fn(); return 0; });
});

afterEach(() => {
  process.env = { ...savedEnv };
  jest.restoreAllMocks();
});

const isGroq = (url) => url.includes('api.groq.com');

describe('generateQuestionsWithAI', () => {
  it('uses Gemini when it works', async () => {
    fetch.mockResolvedValueOnce(jsonResponse(geminiBody([sampleQuestion()])));
    const result = await generateQuestionsWithAI('Math', 'Addition');
    expect(result.provider).toBe('gemini');
    expect(result.questions).toHaveLength(1);
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('falls back to Groq when Gemini returns an error', async () => {
    fetch.mockImplementation(async (url) =>
      isGroq(url) ? jsonResponse(groqBody([sampleQuestion()])) : jsonResponse({ error: 'bad' }, 400));
    const result = await generateQuestionsWithAI('Math', 'Addition');
    expect(result.provider).toBe('groq');
    expect(fetch.mock.calls[1][1].headers.Authorization).toBe('Bearer test-groq');
  });

  it('retries Gemini once on a 503 before giving up on it', async () => {
    fetch
      .mockResolvedValueOnce(jsonResponse({}, 503))
      .mockResolvedValueOnce(jsonResponse(geminiBody([sampleQuestion()])));
    const result = await generateQuestionsWithAI('Math', 'Addition');
    expect(result.provider).toBe('gemini');
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it('skips Gemini when its key is not set', async () => {
    delete process.env.GEMINI_API_KEY;
    fetch.mockResolvedValueOnce(jsonResponse(groqBody([sampleQuestion()])));
    const result = await generateQuestionsWithAI('Math', 'Addition');
    expect(result.provider).toBe('groq');
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('returns null when every provider fails, so the question bank is used', async () => {
    fetch.mockRejectedValue(new Error('network down'));
    expect(await generateQuestionsWithAI('Math', 'Addition')).toBeNull();
  });

  it('returns null without calling anything when no keys are set', async () => {
    delete process.env.GEMINI_API_KEY;
    delete process.env.GROQ_API_KEY;
    expect(await generateQuestionsWithAI('Math', 'Addition')).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  });

  it('caches results for the same topic', async () => {
    fetch.mockResolvedValue(jsonResponse(geminiBody([sampleQuestion()])));
    await generateQuestionsWithAI('Math', 'Addition');
    await generateQuestionsWithAI('Math', 'Addition');
    expect(fetch).toHaveBeenCalledTimes(1);
  });
});

describe('parseQuestions', () => {
  it('accepts a bare array and fenced JSON', () => {
    expect(parseQuestions('```json\n' + JSON.stringify([sampleQuestion()]) + '\n```')).toHaveLength(1);
  });

  it('normalises answer formats like "b" and "Option C"', () => {
    const out = parseQuestions(JSON.stringify({ questions: [sampleQuestion('b'), sampleQuestion('Option C')] }));
    expect(out.map((q) => q.correctAnswer)).toEqual(['B', 'C']);
  });

  it('drops questions with an invalid answer or wrong option count', () => {
    const bad = { ...sampleQuestion(), options: ['A) 1', 'B) 2'] };
    const out = parseQuestions(JSON.stringify({ questions: [sampleQuestion('E'), bad, sampleQuestion()] }));
    expect(out).toHaveLength(1);
  });

  it('returns [] for invalid JSON', () => {
    expect(parseQuestions('not json')).toEqual([]);
  });
});
