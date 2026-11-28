import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import DemoBanner from './components/DemoBanner';
import Dashboard from './pages/Dashboard';
import StudyPlanner from './pages/StudyPlanner';
import StudyPlan from './pages/StudyPlan';
import Quiz from './pages/Quiz';
import Progress from './pages/Progress';
import AuthPage from './pages/AuthPage';
import { useAuth } from './context/AuthContext';
import './App.css';

/**
 * Main app layout (sidebar + pages). Requires login when MongoDB is connected;
 * in Demo Mode there are no accounts, so it is always open.
 */
function ProtectedLayout() {
  const { user, demoMode, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="auth-loading">
        <div className="spinner" />
      </div>
    );
  }

  if (!user && !demoMode) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return (
    <div className="app-container">
      <DemoBanner />
      <div className="app-layout">
        <Sidebar />
        <main className="main-content">
          <div className="content-wrapper">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/planner" element={<StudyPlanner />} />
              <Route path="/plan/:id" element={<StudyPlan />} />
              <Route path="/quiz" element={<Quiz />} />
              <Route path="/progress" element={<Progress />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<AuthPage mode="login" />} />
      <Route path="/signup" element={<AuthPage mode="signup" />} />
      <Route path="/*" element={<ProtectedLayout />} />
    </Routes>
  );
}
