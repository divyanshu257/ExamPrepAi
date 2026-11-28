/**
 * ExamPrepAI - Backend Server Entrypoint
 * Express server configured with CORS, MongoDB connection, Demo Mode fallback,
 * and modular API routing for study plans, scheduled sessions, and quizzes.
 */

// Load environment variables
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const { connectDB, isDemoMode, getIsDemoMode } = require('./config/db');

// Import routes
const studyPlanRoutes = require('./routes/studyPlanRoutes');
const sessionRoutes = require('./routes/sessionRoutes');
const quizRoutes = require('./routes/quizRoutes');
const authRoutes = require('./routes/authRoutes');
const { requireAuth } = require('./middleware/auth');
const { getDashboardData } = require('./controllers/studyPlanController');

// Initialize express application
const app = express();
const PORT = process.env.PORT || 5000;

// Middleware configuration
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logger for visibility during development
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.originalUrl}`);
  next();
});

/**
 * Health check & status endpoint
 * Returns current server health and whether demoMode is active
 */
app.get('/api/status', (req, res) => {
  const activeDemo = global.isDemoMode !== undefined ? global.isDemoMode : getIsDemoMode();
  return res.status(200).json({
    status: 'online',
    demoMode: Boolean(activeDemo),
    message: activeDemo
      ? 'ExamPrepAI Backend is running in DEMO MODE (In-memory storage, MongoDB offline).'
      : 'ExamPrepAI Backend is running in PRODUCTION MODE (Connected to MongoDB).',
    timestamp: new Date().toISOString()
  });
});

/**
 * API Routes Mount
 */
// Public authentication endpoints (register / login / me)
app.use('/api/auth', authRoutes);

// Everything below requires a logged-in user (skipped automatically in Demo Mode)
app.use('/api', requireAuth);

// Study Plans and Dashboard endpoints
app.use('/api/study-plans', studyPlanRoutes);
app.get('/api/dashboard', getDashboardData);

// Sessions lifecycle endpoints
app.use('/api/sessions', sessionRoutes);

// Quizzes endpoints
app.use('/api/quizzes', quizRoutes);

// Fallback direct mount to allow /api/study-plans and /api/dashboard seamlessly
app.use('/api', studyPlanRoutes);
app.use('/api', sessionRoutes);
app.use('/api', quizRoutes);

// Root informational endpoint
app.get('/', (req, res) => {
  const activeDemo = global.isDemoMode !== undefined ? global.isDemoMode : getIsDemoMode();
  return res.status(200).json({
    name: 'ExamPrepAI Backend API',
    version: '1.0.0',
    demoMode: Boolean(activeDemo),
    endpoints: {
      status: 'GET /api/status',
      dashboard: 'GET /api/dashboard',
      studyPlans: {
        list: 'GET /api/study-plans',
        create: 'POST /api/study-plans',
        details: 'GET /api/study-plans/:id'
      },
      sessions: {
        start: 'PATCH /api/sessions/:id/start',
        complete: 'PATCH /api/sessions/:id/complete',
        miss: 'PATCH /api/sessions/:id/miss'
      },
      quizzes: {
        questions: 'GET /api/quizzes/questions?subject=Java|DSA|DBMS|Operating+Systems',
        submit: 'POST /api/quizzes/submit',
        results: 'GET /api/quizzes/results'
      }
    }
  });
});

// 404 Handler for undefined routes
app.use((req, res) => {
  return res.status(404).json({
    success: false,
    message: `API endpoint '${req.method} ${req.originalUrl}' not found.`
  });
});

// Centralized Error Handling Middleware
app.use((err, req, res, next) => {
  console.error('[Unhandled Server Error]:', err.stack || err);
  return res.status(err.status || 500).json({
    success: false,
    message: err.message || 'An unexpected internal server error occurred',
    error: process.env.NODE_ENV === 'development' ? err : undefined
  });
});

// Process-level uncaught exception safeguards
process.on('uncaughtException', (err) => {
  console.error('[Process Uncaught Exception]:', err.message || err);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('[Process Unhandled Rejection]:', reason);
});

/**
 * Start Server with async connectDB initialization
 */
const startServer = async () => {
  try {
    // Attempt database connection (falls back to demoMode on failure)
    await connectDB();

    app.listen(PORT, () => {
      const activeDemo = global.isDemoMode !== undefined ? global.isDemoMode : getIsDemoMode();
      console.log('----------------------------------------------------');
      console.log(`🚀 ExamPrepAI Server listening on port: ${PORT}`);
      console.log(`🌐 Base URL: http://localhost:${PORT}`);
      console.log(`📡 Status Endpoint: http://localhost:${PORT}/api/status`);
      console.log(`💡 Mode: ${activeDemo ? 'DEMO MODE (MongoDB disconnected)' : 'LIVE MODE (MongoDB connected)'}`);
      console.log('----------------------------------------------------');
    }).on('error', (err) => {
      // Without this, the uncaughtException handler swallows the error and the
      // process stays alive without serving any requests.
      if (err.code === 'EADDRINUSE') {
        console.error(`❌ Port ${PORT} is already in use. Stop the other server using it, or set a different PORT in backend/.env.`);
      } else {
        console.error('❌ Failed to start HTTP server:', err.message);
      }
      process.exit(1);
    });
  } catch (err) {
    console.error('Fatal error starting ExamPrepAI server:', err);
    process.exit(1);
  }
};

// Only listen when run directly (`npm start`), so tests can import the app.
if (require.main === module) {
  startServer();
}

module.exports = app;
