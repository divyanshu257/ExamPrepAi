const express = require('express');
const router = express.Router();
const {
  getQuestions,
  submitQuiz,
  getResults
} = require('../controllers/quizController');

/**
 * Route definitions for Quiz Module:
 * - GET  /api/quizzes/questions
 * - POST /api/quizzes/submit
 * - GET  /api/quizzes/results
 */

// Routes when mounted at /api/quizzes
router.get('/questions', getQuestions);
router.post('/submit', submitQuiz);
router.get('/results', getResults);

// Aliases for flexibility when mounted at /api
router.get('/quizzes/questions', getQuestions);
router.post('/quizzes/submit', submitQuiz);
router.get('/quizzes/results', getResults);

module.exports = router;
