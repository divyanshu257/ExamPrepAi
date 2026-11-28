import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

// System Status
export const getStatus = () => api.get('/status');

// Dashboard & Analytics
export const getDashboard = () => api.get('/dashboard');
export const getAnalytics = () => api.get('/analytics');

// Study Plan Endpoints
export const createStudyPlan = (data) => api.post('/study-plans', data);
export const getStudyPlans = () => api.get('/study-plans');
export const getStudyPlan = (id) => api.get(`/study-plans/${id}`);
export const rescheduleOverdueSessions = (planId) => api.post(`/study-plans/${planId}/reschedule`);

// Session Lifecycle & Study Room Endpoints
export const startSession = (id) => api.patch(`/sessions/${id}/start`);
export const pauseSession = (id) => api.patch(`/sessions/${id}/pause`);
export const resumeSession = (id) => api.patch(`/sessions/${id}/resume`);
export const completeSession = (id, data = {}) => api.patch(`/sessions/${id}/complete`, data);
export const missSession = (id) => api.patch(`/sessions/${id}/miss`);
export const getSession = (id) => api.get(`/sessions/${id}`);
export const saveSessionNotes = (id, notes) => api.patch(`/sessions/${id}/notes`, { notes });
export const submitTopicPractice = (id, answers) => api.post(`/sessions/${id}/practice`, { answers });

// Syllabus Templates
export const getSyllabi = () => api.get('/syllabi');

// Quiz Endpoints
export const getQuizTopics = () => api.get('/quizzes/topics');
export const generateTopicQuiz = (data) => api.post('/quizzes/generate', data);
export const getQuizQuestions = (subject) =>
  api.get('/quizzes/questions', { params: { subject } });
export const submitQuiz = (data) => api.post('/quizzes/submit', data);
export const getQuizResults = () => api.get('/quizzes/results');

export default api;
