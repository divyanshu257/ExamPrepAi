const express = require('express');
const router = express.Router();
const {
  getQuestions,
  getQuizTopics,
  generateTopicQuiz,
  submitQuiz,
  getResults
} = require('../controllers/quizController');

/**
 * Route definitions for Quiz Module:
 * - GET  /api/quizzes/questions
 * - GET  /api/quizzes/topics
 * - POST /api/quizzes/generate
 * - POST /api/quizzes/submit
 * - GET  /api/quizzes/results
 */

// Routes when mounted at /api/quizzes
router.get('/questions', getQuestions);
router.get('/topics', getQuizTopics);
router.post('/generate', generateTopicQuiz);
router.post('/submit', submitQuiz);
router.get('/results', getResults);

// Aliases for flexibility when mounted at /api
router.get('/quizzes/questions', getQuestions);
router.get('/quizzes/topics', getQuizTopics);
router.post('/quizzes/generate', generateTopicQuiz);
router.post('/quizzes/submit', submitQuiz);
router.get('/quizzes/results', getResults);

module.exports = router;
