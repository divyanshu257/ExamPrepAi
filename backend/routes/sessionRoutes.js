const express = require('express');
const router = express.Router();
const {
  startSession,
  completeSession,
  missSession
} = require('../controllers/sessionController');

/**
 * Route definitions for Study Sessions:
 * - PATCH /api/sessions/:id/start
 * - PATCH /api/sessions/:id/complete
 * - PATCH /api/sessions/:id/miss
 */

// Routes when router is mounted at /api/sessions
router.patch('/:id/start', startSession);
router.patch('/:id/complete', completeSession);
router.patch('/:id/miss', missSession);

// Aliases for flexibility when mounted at /api
router.patch('/sessions/:id/start', startSession);
router.patch('/sessions/:id/complete', completeSession);
router.patch('/sessions/:id/miss', missSession);

module.exports = router;
