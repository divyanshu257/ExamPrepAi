const express = require('express');
const router = express.Router();
const {
  startSession,
  pauseSession,
  resumeSession,
  completeSession,
  missSession,
  getSessionById,
  saveSessionNotes,
  submitTopicPractice
} = require('../controllers/sessionController');

/**
 * Route definitions for Study Sessions:
 * - GET   /api/sessions/:id
 * - PATCH /api/sessions/:id/start
 * - PATCH /api/sessions/:id/pause
 * - PATCH /api/sessions/:id/resume
 * - PATCH /api/sessions/:id/complete
 * - PATCH /api/sessions/:id/miss
 * - PATCH /api/sessions/:id/notes
 * - POST  /api/sessions/:id/practice
 */

// Specific session detail & actions
router.get('/:id', getSessionById);
router.patch('/:id/start', startSession);
router.patch('/:id/pause', pauseSession);
router.patch('/:id/resume', resumeSession);
router.patch('/:id/complete', completeSession);
router.patch('/:id/miss', missSession);
router.patch('/:id/notes', saveSessionNotes);
router.post('/:id/practice', submitTopicPractice);

// Aliases for flexibility when mounted at /api
router.get('/sessions/:id', getSessionById);
router.patch('/sessions/:id/start', startSession);
router.patch('/sessions/:id/pause', pauseSession);
router.patch('/sessions/:id/resume', resumeSession);
router.patch('/sessions/:id/complete', completeSession);
router.patch('/sessions/:id/miss', missSession);
router.patch('/sessions/:id/notes', saveSessionNotes);
router.post('/sessions/:id/practice', submitTopicPractice);

module.exports = router;
