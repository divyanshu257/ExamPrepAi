const mongoose = require('mongoose');
const QuizResult = require('../models/QuizResult');
const StudyPlan = require('../models/StudyPlan');
const sampleQuestions = require('../data/sampleQuestions');
const { getQuestionsForTopic } = require('../data/topicQuestions');
const { getIsDemoMode } = require('../config/db');
const { ownedBy } = require('../middleware/auth');
const { getDemoStudyPlans } = require('./studyPlanController');

// Cache for dynamically generated quizzes (token -> { questions, source, subject, topic })
const generatedQuizCache = new Map();

// In-memory store for QuizResults in demo mode
let demoQuizResults = [
  {
    _id: 'demo_quiz_001',
    subject: 'DSA',
    score: 8,
    totalQuestions: 10,
    answers: [
      { question: 'What is the worst-case time complexity of standard QuickSort?', selectedAnswer: 'B', correctAnswer: 'B', isCorrect: true },
      { question: 'What is the time complexity of Floyd Cycle Detection?', selectedAnswer: 'C', correctAnswer: 'C', isCorrect: true },
      { question: 'Why cannot Dijkstra handle negative edge weights?', selectedAnswer: 'B', correctAnswer: 'B', isCorrect: true },
      { question: 'In a binary min-heap, what is the insertion time complexity?', selectedAnswer: 'B', correctAnswer: 'B', isCorrect: true },
      { question: '0/1 Knapsack time complexity?', selectedAnswer: 'A', correctAnswer: 'B', isCorrect: false },
      { question: 'Data structure for Infix to Postfix?', selectedAnswer: 'B', correctAnswer: 'B', isCorrect: true },
      { question: 'Difference between AVL and Red-Black tree?', selectedAnswer: 'A', correctAnswer: 'A', isCorrect: true },
      { question: 'Graph condition for Topological Sort?', selectedAnswer: 'B', correctAnswer: 'B', isCorrect: true },
      { question: 'Kruskal algorithm cycle detection structure?', selectedAnswer: 'B', correctAnswer: 'B', isCorrect: true },
      { question: 'Hash table worst-case search complexity?', selectedAnswer: 'C', correctAnswer: 'A', isCorrect: false }
    ],
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000)
  },
  {
    _id: 'demo_quiz_002',
    subject: 'Java',
    score: 9,
    totalQuestions: 10,
    answers: [
      { question: 'Difference between == and .equals()?', selectedAnswer: 'A', correctAnswer: 'A', isCorrect: true },
      { question: 'HashMap bucket conversion in Java 8?', selectedAnswer: 'B', correctAnswer: 'B', isCorrect: true },
      { question: 'Memory allocation of local variables vs objects?', selectedAnswer: 'B', correctAnswer: 'B', isCorrect: true },
      { question: 'Checked exceptions in overriding methods?', selectedAnswer: 'C', correctAnswer: 'C', isCorrect: true },
      { question: 'Primary effect of volatile keyword?', selectedAnswer: 'C', correctAnswer: 'C', isCorrect: true },
      { question: 'When does finally block NOT execute?', selectedAnswer: 'C', correctAnswer: 'C', isCorrect: true },
      { question: 'What is Generic Type Erasure?', selectedAnswer: 'B', correctAnswer: 'B', isCorrect: true },
      { question: 'Contract between hashCode and equals?', selectedAnswer: 'B', correctAnswer: 'B', isCorrect: true },
      { question: 'Why is String immutable?', selectedAnswer: 'A', correctAnswer: 'A', isCorrect: true },
      { question: 'Default method collision resolution?', selectedAnswer: 'A', correctAnswer: 'B', isCorrect: false }
    ],
    createdAt: new Date(Date.now() - 48 * 60 * 60 * 1000)
  }
];

/**
 * Check if demo mode is active
 */
const isDemo = () => {
  return getIsDemoMode() || !mongoose.connection || mongoose.connection.readyState !== 1;
};

/**
 * Helper to match query subject case-insensitively
 */
const resolveSubjectKey = (requestedSubject) => {
  if (!requestedSubject) return null;
  const normalized = requestedSubject.trim().toLowerCase();

  const keys = Object.keys(sampleQuestions);
  for (const key of keys) {
    if (key.toLowerCase() === normalized) {
      return key;
    }
  }

  // Common aliases
  if (normalized === 'os') return 'Operating Systems';
  if (normalized === 'operating-systems') return 'Operating Systems';
  if (normalized === 'database' || normalized === 'sql') return 'DBMS';
  if (normalized === 'algo' || normalized === 'algorithms' || normalized === 'data-structures') return 'DSA';

  return null;
};

/**
 * Helper: Fisher-Yates array shuffle
 */
const shuffleArray = (array) => {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

/**
 * Controller: getQuestions
 * Returns questions for a given subject (shuffled, without correctAnswer)
 */
const getQuestions = async (req, res) => {
  try {
    const { subject } = req.query;

    const matchedKey = resolveSubjectKey(subject);
    if (!matchedKey) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or missing subject query parameter. Please specify one of the available subjects.',
        availableSubjects: Object.keys(sampleQuestions)
      });
    }

    const questionList = sampleQuestions[matchedKey];
    if (!questionList || questionList.length === 0) {
      return res.status(404).json({
        success: false,
        message: `No questions found for subject: ${matchedKey}`
      });
    }

    // Shuffle questions
    const shuffled = shuffleArray(questionList);

    // Sanitize: remove correctAnswer and explanation to prevent cheating
    const sanitizedQuestions = shuffled.map((q) => ({
      id: q.id,
      question: q.question,
      options: q.options
    }));

    return res.status(200).json({
      success: true,
      subject: matchedKey,
      totalQuestions: sanitizedQuestions.length,
      questions: sanitizedQuestions
    });
  } catch (error) {
    console.error('Error in getQuestions:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve questions',
      error: error.message
    });
  }
};

/**
 * Helper: Call Gemini API if GEMINI_API_KEY is configured, otherwise return null to trigger fallback.
 */
const generateQuestionsWithAI = async (subject, topic, difficulty = 3, count = 5) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || !apiKey.trim()) return null;

  const prompt = `Generate ${count} college-level multiple-choice questions on the topic "${topic}" (Subject: "${subject}", Difficulty: ${difficulty}/5).
Return ONLY a valid JSON array (no markdown fences) where each item has:
- "id": short unique string
- "question": string
- "options": array of exactly 4 strings prefixed with "A) ", "B) ", "C) ", "D) "
- "correctAnswer": one of "A", "B", "C", "D"
- "explanation": concise conceptual explanation string`;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), Number(process.env.GEMINI_TIMEOUT_MS) || 15000);
    const model = (process.env.GEMINI_MODEL || 'gemini-3.8-flash').trim();
    const resp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey.trim())}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.4,
            // Low thinking keeps responses fast enough for a quiz screen
            thinkingConfig: { thinkingLevel: 'low' }
          }
        })
      }
    );
    clearTimeout(timeout);
    if (!resp.ok) {
      const body = await resp.text().catch(() => '');
      console.warn(`Gemini request failed (${resp.status}) for model "${model}", using question-bank fallback:`, body.slice(0, 200));
      return null;
    }
    const data = await resp.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const cleaned = rawText.replace(/```json\s*/gi, '').replace(/```/g, '').trim();
    const parsed = JSON.parse(cleaned);
    if (!Array.isArray(parsed) || parsed.length === 0) return null;

    return parsed
      .filter((q) => q.question && Array.isArray(q.options) && q.options.length === 4 && q.correctAnswer)
      .map((q, idx) => ({
        id: q.id || `ai-${Date.now()}-${idx}`,
        question: String(q.question),
        options: q.options.map(String),
        correctAnswer: String(q.correctAnswer).trim().toUpperCase().charAt(0),
        explanation: String(q.explanation || 'Review the core concept for this topic.')
      }));
  } catch (err) {
    console.warn('AI question generation failed, using question-bank fallback:', err.message);
    return null;
  }
};

/**
 * Controller: getQuizTopics
 * Returns topics from user's active study plans plus core CS subjects.
 */
const getQuizTopics = async (req, res) => {
  try {
    let plans = [];
    if (isDemo()) {
      plans = getDemoStudyPlans();
    } else {
      plans = await StudyPlan.find(ownedBy(req)).sort({ createdAt: -1 }).limit(5).lean();
    }

    const planTopics = [];
    const seen = new Set();
    plans.forEach((plan) => {
      (plan.subjects || []).forEach((subj) => {
        (subj.topics || []).forEach((t) => {
          const key = `${subj.name}::${t.name}`.toLowerCase();
          if (!seen.has(key)) {
            seen.add(key);
            planTopics.push({
              studyPlanId: plan._id,
              examName: plan.examName,
              subject: subj.name,
              topic: t.name,
              difficulty: t.difficulty || 3
            });
          }
        });
      });
    });

    const coreSubjects = Object.keys(sampleQuestions).map((subj) => ({
      subject: subj,
      questionCount: sampleQuestions[subj].length
    }));

    return res.status(200).json({
      success: true,
      demoMode: isDemo(),
      planTopics,
      coreSubjects
    });
  } catch (error) {
    console.error('Error in getQuizTopics:', error);
    return res.status(500).json({ success: false, message: 'Failed to load quiz topics' });
  }
};

/**
 * Controller: generateTopicQuiz
 * Generates topic-specific MCQs using AI if available, or falls back to curated question bank.
 */
const generateTopicQuiz = async (req, res) => {
  try {
    const { subject = 'General', topic = 'Core Concepts', difficulty = 3, count = 5 } = req.body;
    const requestedCount = Math.min(10, Math.max(1, Number(count) || 5));

    let source = 'ai';
    let pool = await generateQuestionsWithAI(subject, topic, difficulty, requestedCount);

    if (!pool || pool.length === 0) {
      source = 'question-bank';
      const topicSpecific = getQuestionsForTopic(topic, subject) || [];
      const matchedSubjectKey = resolveSubjectKey(subject);
      const subjectPool = matchedSubjectKey ? shuffleArray(sampleQuestions[matchedSubjectKey] || []) : [];

      // Combine topic-specific questions first, then pad up to requestedCount from subjectPool
      const combined = [...topicSpecific];
      const existingIds = new Set(combined.map((q) => q.id));
      for (const sq of subjectPool) {
        if (combined.length >= requestedCount) break;
        if (!existingIds.has(sq.id)) {
          combined.push(sq);
          existingIds.add(sq.id);
        }
      }
      pool = combined.slice(0, requestedCount);
    }

    const quizToken = `qt_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    generatedQuizCache.set(quizToken, {
      questions: pool,
      source,
      subject,
      topic,
      createdAt: Date.now()
    });

    // Keep cache bounded
    if (generatedQuizCache.size > 100) {
      const oldestKey = generatedQuizCache.keys().next().value;
      generatedQuizCache.delete(oldestKey);
    }

    const sanitizedQuestions = pool.map((q) => ({
      id: q.id,
      question: q.question,
      options: q.options
    }));

    return res.status(200).json({
      success: true,
      quizToken,
      source,
      subject,
      topic,
      totalQuestions: sanitizedQuestions.length,
      questions: sanitizedQuestions
    });
  } catch (error) {
    console.error('Error in generateTopicQuiz:', error);
    return res.status(500).json({ success: false, message: 'Failed to generate topic quiz' });
  }
};

/**
 * Controller: submitQuiz
 * Grades submitted answers against generatedQuizCache or sampleQuestions, saves QuizResult,
 * and returns score + per-question feedback with explanations.
 */
const submitQuiz = async (req, res) => {
  try {
    const { subject, topic, studyPlanId, sessionId, quizToken, answers } = req.body;

    if (!answers || !Array.isArray(answers) || answers.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Answers must be a non-empty array of { questionId, selectedAnswer }'
      });
    }

    let questionPool = [];
    let resolvedSubject = subject || 'General';
    let resolvedTopic = topic || 'General';
    let source = 'question-bank';

    if (quizToken && generatedQuizCache.has(quizToken)) {
      const cached = generatedQuizCache.get(quizToken);
      questionPool = cached.questions;
      resolvedSubject = subject || cached.subject;
      resolvedTopic = topic || cached.topic;
      source = cached.source;
    } else {
      const matchedKey = resolveSubjectKey(subject);
      if (matchedKey) {
        resolvedSubject = matchedKey;
        questionPool = sampleQuestions[matchedKey];
      } else if (topic) {
        questionPool = getQuestionsForTopic(topic, subject);
      } else {
        return res.status(400).json({
          success: false,
          message: 'Invalid or missing subject/quizToken in submission payload.',
          availableSubjects: Object.keys(sampleQuestions)
        });
      }
    }

    // Index questions by ID for O(1) lookup
    const questionMap = new Map();
    questionPool.forEach((q) => questionMap.set(q.id, q));

    let score = 0;
    const feedback = [];

    answers.forEach((ans) => {
      const q = questionMap.get(ans.questionId);
      if (q) {
        const cleanSelected = String(ans.selectedAnswer || '').trim().toUpperCase();
        const expectedLetter = q.correctAnswer.toUpperCase();

        const isCorrect =
          cleanSelected === expectedLetter ||
          cleanSelected.startsWith(`${expectedLetter})`) ||
          cleanSelected.startsWith(expectedLetter);

        if (isCorrect) {
          score++;
        }

        feedback.push({
          questionId: q.id,
          question: q.question,
          selectedAnswer: ans.selectedAnswer || 'Unanswered',
          correctAnswer: q.correctAnswer,
          isCorrect,
          explanation: q.explanation
        });
      }
    });

    const totalQuestions = answers.length;
    const percentage = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;

    // Check Demo Mode vs Database Mode
    if (isDemo()) {
      const demoResult = {
        _id: 'demo_quiz_' + Date.now(),
        subject: resolvedSubject,
        topic: resolvedTopic,
        studyPlanId: studyPlanId || null,
        sessionId: sessionId || null,
        source,
        score,
        totalQuestions,
        answers: feedback.map((f) => ({
          question: f.question,
          selectedAnswer: f.selectedAnswer,
          correctAnswer: f.correctAnswer,
          isCorrect: f.isCorrect
        })),
        createdAt: new Date()
      };

      demoQuizResults.unshift(demoResult);

      return res.status(200).json({
        success: true,
        demoMode: true,
        message: 'Quiz evaluated in Demo Mode',
        subject: resolvedSubject,
        topic: resolvedTopic,
        source,
        score,
        totalQuestions,
        percentage,
        feedback,
        resultId: demoResult._id
      });
    }

    // Database mode: Persist QuizResult
    const newResult = new QuizResult({
      userId: req.user ? req.user.id : null,
      subject: resolvedSubject,
      topic: resolvedTopic,
      studyPlanId: mongoose.Types.ObjectId.isValid(studyPlanId) ? studyPlanId : null,
      sessionId: mongoose.Types.ObjectId.isValid(sessionId) ? sessionId : null,
      source,
      score,
      totalQuestions,
      answers: feedback.map((f) => ({
        question: f.question,
        selectedAnswer: f.selectedAnswer,
        correctAnswer: f.correctAnswer,
        isCorrect: f.isCorrect
      }))
    });

    const savedResult = await newResult.save();

    return res.status(200).json({
      success: true,
      demoMode: false,
      subject: resolvedSubject,
      topic: resolvedTopic,
      source,
      score,
      totalQuestions,
      percentage,
      feedback,
      resultId: savedResult._id
    });
  } catch (error) {
    console.error('Error in submitQuiz:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to submit and grade quiz',
      error: error.message
    });
  }
};

/**
 * Controller: getResults
 * Returns all past quiz results sorted by date descending.
 */
const getResults = async (req, res) => {
  try {
    if (isDemo()) {
      return res.status(200).json({
        success: true,
        demoMode: true,
        count: demoQuizResults.length,
        results: demoQuizResults
      });
    }

    const results = await QuizResult.find(ownedBy(req)).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      demoMode: false,
      count: results.length,
      results
    });
  } catch (error) {
    console.error('Error in getResults:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve quiz results',
      error: error.message
    });
  }
};

module.exports = {
  getQuestions,
  getQuizTopics,
  generateTopicQuiz,
  submitQuiz,
  getResults,
  getDemoQuizResults: () => demoQuizResults
};
