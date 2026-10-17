const express = require('express');
const router = express.Router();
const {
  createStudyPlan,
  getStudyPlans,
  getStudyPlanById,
  getDashboardData
} = require('../controllers/studyPlanController');

/**
 * Route definitions for Study Plans and Dashboard:
 * - GET  /api/study-plans
 * - POST /api/study-plans
 * - GET  /api/study-plans/:id
 * - GET  /api/dashboard
 */

// Route for fetching dashboard metrics (placed before :id route to prevent collision)
router.get('/dashboard', getDashboardData);

// Collection routes
router.get('/', getStudyPlans);
router.post('/', createStudyPlan);

// Aliases for flexibility when mounted at root/api level
router.get('/study-plans', getStudyPlans);
router.post('/study-plans', createStudyPlan);
router.get('/study-plans/:id', getStudyPlanById);

// Individual plan route by ID
router.get('/:id', getStudyPlanById);

module.exports = router;
