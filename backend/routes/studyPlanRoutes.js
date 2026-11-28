const express = require('express');
const router = express.Router();
const {
  createStudyPlan,
  getStudyPlans,
  getStudyPlanById,
  deleteStudyPlan,
  getDashboardData,
  getAnalyticsData,
  getSyllabi
} = require('../controllers/studyPlanController');
const { reschedulePlanOverdue } = require('../controllers/sessionController');

// Routes for templates, dashboard & analytics (before :id route)
router.get('/syllabi', getSyllabi);
router.get('/dashboard', getDashboardData);
router.get('/analytics', getAnalyticsData);
router.post('/:id/reschedule', reschedulePlanOverdue);
router.post('/study-plans/:id/reschedule', reschedulePlanOverdue);

// Collection routes
router.get('/', getStudyPlans);
router.post('/', createStudyPlan);

// Aliases for flexibility when mounted at root/api level
router.get('/study-plans', getStudyPlans);
router.post('/study-plans', createStudyPlan);
router.get('/study-plans/:id', getStudyPlanById);
router.delete('/study-plans/:id', deleteStudyPlan);

// Individual plan route by ID
router.get('/:id', getStudyPlanById);
router.delete('/:id', deleteStudyPlan);

module.exports = router;
