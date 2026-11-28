const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { signToken, isDemo } = require('../middleware/auth');

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const publicUser = (user) => ({
  id: String(user._id),
  name: user.name,
  email: user.email,
  createdAt: user.createdAt
});

const demoUnavailable = (res) =>
  res.status(503).json({
    success: false,
    demoMode: true,
    message: 'Accounts need MongoDB. The app is in Demo Mode, so you can use it without logging in.'
  });

/**
 * POST /api/auth/register  { name, email, password }
 */
const register = async (req, res) => {
  try {
    if (isDemo()) return demoUnavailable(res);

    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email and password are required.' });
    }
    if (!EMAIL_PATTERN.test(email)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists. Please log in.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, passwordHash });

    return res.status(201).json({ success: true, token: signToken(user), user: publicUser(user) });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists. Please log in.' });
    }
    console.error('Error in register:', error);
    return res.status(500).json({ success: false, message: 'Failed to create account.' });
  }
};

/**
 * POST /api/auth/login  { email, password }
 */
const login = async (req, res) => {
  try {
    if (isDemo()) return demoUnavailable(res);

    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email }).select('+passwordHash');
    const valid = user ? await bcrypt.compare(password, user.passwordHash) : false;
    if (!valid) {
      return res.status(401).json({ success: false, message: 'Incorrect email or password.' });
    }

    return res.status(200).json({ success: true, token: signToken(user), user: publicUser(user) });
  } catch (error) {
    console.error('Error in login:', error);
    return res.status(500).json({ success: false, message: 'Failed to log in.' });
  }
};

/**
 * GET /api/auth/me  (requires token) - returns the logged-in user.
 */
const me = async (req, res) => {
  try {
    if (!req.user) return res.status(200).json({ success: true, demoMode: true, user: null });

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(401).json({ success: false, message: 'Account no longer exists. Please sign up again.' });
    }
    return res.status(200).json({ success: true, user: publicUser(user) });
  } catch (error) {
    console.error('Error in me:', error);
    return res.status(500).json({ success: false, message: 'Failed to load account.' });
  }
};

module.exports = { register, login, me };
