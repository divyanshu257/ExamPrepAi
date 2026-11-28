const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const { getIsDemoMode } = require('../config/db');

let warnedAboutSecret = false;
let fallbackSecret = null;

/**
 * JWT signing secret. Uses JWT_SECRET from .env; without it, a random secret is
 * generated per process (tokens then stop working when the server restarts).
 */
const getJwtSecret = () => {
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.trim()) {
    return process.env.JWT_SECRET.trim();
  }
  if (!fallbackSecret) {
    fallbackSecret = crypto.randomBytes(32).toString('hex');
  }
  if (!warnedAboutSecret) {
    warnedAboutSecret = true;
    console.warn('⚠️  JWT_SECRET is not set in backend/.env - using a temporary secret. Users will be logged out when the server restarts.');
  }
  return fallbackSecret;
};

const isDemo = () => getIsDemoMode() || mongoose.connection.readyState !== 1;

const signToken = (user) =>
  jwt.sign({ sub: String(user._id), name: user.name }, getJwtSecret(), {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });

/**
 * Middleware: requires a valid "Authorization: Bearer <token>" header.
 * In Demo Mode (no MongoDB) there are no accounts, so requests pass through
 * with req.user = null and the in-memory demo data is used.
 */
const requireAuth = (req, res, next) => {
  if (isDemo()) {
    req.user = null;
    return next();
  }

  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ success: false, message: 'Please log in to continue.' });
  }

  try {
    const payload = jwt.verify(token, getJwtSecret());
    if (!mongoose.Types.ObjectId.isValid(payload.sub)) throw new Error('bad subject');
    req.user = { id: payload.sub, name: payload.name };
    return next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Your session has expired. Please log in again.' });
  }
};

/**
 * Query filter that limits a MongoDB query to the logged-in user's documents.
 */
const ownedBy = (req) => (req.user ? { userId: req.user.id } : {});

module.exports = { requireAuth, signToken, ownedBy, isDemo };
