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

// Dashboard Overview
export const getDashboard = () => api.get('/dashboard');

// Study Plan Endpoints
export const createStudyPlan = (data) => api.post('/study-plans', data);
export const getStudyPlans = () => api.get('/study-plans');
export const getStudyPlan = (id) => api.get(`/study-plans/${id}`);

// Session Lifecycle Endpoints
export const startSession = (id) => api.patch(`/sessions/${id}/start`);
export const completeSession = (id) => api.patch(`/sessions/${id}/complete`);
export const missSession = (id) => api.patch(`/sessions/${id}/miss`);

// Quiz Endpoints
export const getQuizQuestions = (subject) =>
  api.get('/quizzes/questions', { params: { subject } });
export const submitQuiz = (data) => api.post('/quizzes/submit', data);
export const getQuizResults = () => api.get('/quizzes/results');

export default api;
