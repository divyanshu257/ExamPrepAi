const express = require('express');
const router = express.Router();
const { register, login, me } = require('../controllers/authController');
const { requireAuth } = require('../middleware/auth');

/**
 * Route definitions for Authentication:
 * - POST /api/auth/register
 * - POST /api/auth/login
 * - GET  /api/auth/me   (requires Bearer token)
 */
router.post('/register', register);
router.post('/login', login);
router.get('/me', requireAuth, me);

module.exports = router;
