import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getDashboard, startSession, completeSession } from '../services/api';
import './Dashboard.css';

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dashboardData, setDashboardData] = useState(null);
  const [actionLoading, setActionLoading] = useState(null); // sessionId currently updating

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await getDashboard();
      setDashboardData(res.data);
    } catch (err) {
      console.error('Failed to load dashboard:', err);
      setError(err.response?.data?.message || 'Failed to load dashboard data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleStartSession = async (sessionId) => {
    try {
      setActionLoading(sessionId);
      await startSession(sessionId);
      await fetchDashboard();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to start session');
    } finally {
      setActionLoading(null);
    }
  };

  const handleCompleteSession = async (sessionId) => {
    try {
      setActionLoading(sessionId);
      await completeSession(sessionId);
      await fetchDashboard();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to complete session');
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="spinner"></div>
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  if (error && !dashboardData) {
    return (
      <div className="dashboard-error-state">
        <div className="error-card">
          <span className="error-icon">⚠️</span>
          <h2>Unable to Load Dashboard</h2>
          <p>{error}</p>
          <div className="error-actions">
            <button className="btn btn-primary" onClick={fetchDashboard}>
              🔄 Try Again
            </button>
            <Link to="/planner" className="btn btn-outline">
              Create New Plan
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Backend returns flat: examName, examDate, totalSessions, completedSessions, todaySessions, syllabusCompletionPercentage
  const d = dashboardData || {};
  const todaySessions = d.todaySessions || [];
  const hasPlan = !!d.examName;

  const calculateDaysLeft = (targetDate) => {
    if (!targetDate) return 0;
    const diff = new Date(targetDate) - new Date();
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  };

  const daysUntilExam = d.examDate ? calculateDaysLeft(d.examDate) : 0;
  const completionPercentage = d.syllabusCompletionPercentage || 0;
  const dailyStudyHours = d.dailyHours || 0;
  const todayTasksCount = todaySessions.length;

  if (!hasPlan && todaySessions.length === 0) {
    return (
      <div className="dashboard-empty-container">
        <div className="welcome-banner">
          <h1>Welcome to ExamPrepAI 👋</h1>
          <p>Supercharge your preparation with AI-powered study plans, adaptive scheduling, and practice quizzes.</p>
        </div>

        <div className="empty-cta-card">
          <div className="cta-icon">🚀</div>
          <h2>No Active Study Plan Found</h2>
          <p>
            You haven't set up a study plan yet. Provide your exam details and subjects to generate an intelligent, prioritized daily schedule!
          </p>
          <Link to="/planner" className="btn btn-primary btn-large">
            ➕ Create Your First Study Plan
          </Link>
        </div>

        <div className="quick-features-grid">
          <div className="feature-card">
            <span className="feature-icon">📅</span>
            <h3>Smart Allocation</h3>
            <p>Automatically calculates hours per topic based on difficulty and target date.</p>
          </div>
          <div className="feature-card">
            <span className="feature-icon">🧠</span>
            <h3>Adaptive Recovery</h3>
            <p>Missed a session? ExamPrepAI automatically reschedules without overwhelming you.</p>
          </div>
          <div className="feature-card">
            <span className="feature-icon">🎯</span>
            <h3>Interactive Quizzes</h3>
            <p>Test your conceptual understanding across key subjects with instant feedback.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <h1 className="dashboard-title">Dashboard Overview</h1>
          <p className="dashboard-subtitle">
            {d.examName ? `Targeting: ${d.examName}` : 'Welcome back to your study command center!'}
          </p>
        </div>
        {d.studyPlanId && (
          <Link to={`/plan/${d.studyPlanId}`} className="btn btn-outline view-plan-btn">
            📋 View Full Schedule
          </Link>
        )}
      </header>

      {/* 4 Stat Cards */}
      <section className="stats-grid">
        <div className="stat-card">
          <div className="stat-header">
            <span className="stat-title">Days Until Exam</span>
            <span className="stat-icon-wrapper countdown-icon">⏳</span>
          </div>
          <div className="stat-value-group">
            <span className="stat-value">{daysUntilExam}</span>
            <span className="stat-unit">days left</span>
          </div>
          <div className="stat-footer">
            <span className="stat-subtext">
              {d.examDate ? `Target: ${new Date(d.examDate).toLocaleDateString()}` : 'Date not set'}
            </span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <span className="stat-title">Syllabus Completion</span>
            <span className="stat-icon-wrapper progress-icon">📈</span>
          </div>
          <div className="stat-value-group">
            <span className="stat-value">{Math.round(completionPercentage)}%</span>
          </div>
          <div className="stat-progress-container">
            <div 
              className="stat-progress-bar" 
              style={{ width: `${Math.min(100, Math.max(0, completionPercentage))}%` }}
            />
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <span className="stat-title">Daily Study Target</span>
            <span className="stat-icon-wrapper hours-icon">⏱️</span>
          </div>
          <div className="stat-value-group">
            <span className="stat-value">{dailyStudyHours}</span>
            <span className="stat-unit">hrs/day</span>
          </div>
          <div className="stat-footer">
            <span className="stat-subtext">Optimal pace maintainer</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <span className="stat-title">Today's Tasks</span>
            <span className="stat-icon-wrapper tasks-icon">✅</span>
          </div>
          <div className="stat-value-group">
            <span className="stat-value">{todayTasksCount}</span>
            <span className="stat-unit">sessions</span>
          </div>
          <div className="stat-footer">
            <span className="stat-subtext">
              {todaySessions.filter((s) => s.status === 'completed').length} completed today
            </span>
          </div>
        </div>
      </section>

      {/* Today's Study Sessions */}
      <section className="today-sessions-section">
        <div className="section-header">
          <div className="section-title-wrapper">
            <h2>Today's Study Sessions</h2>
            <span className="session-count-pill">{todaySessions.length} total</span>
          </div>
          <span className="today-date-text">
            {new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}
          </span>
        </div>

        {todaySessions.length === 0 ? (
          <div className="no-sessions-card">
            <span className="empty-emoji">🎉</span>
            <h3>All caught up for today!</h3>
            <p>You have no pending sessions scheduled for today. Relax or review weak topics with a quiz.</p>
            <Link to="/quiz" className="btn btn-secondary">
              Take a Practice Quiz 📚
            </Link>
          </div>
        ) : (
          <div className="sessions-list">
            {todaySessions.map((session) => {
              const isUpdating = actionLoading === session._id;
              return (
                <div key={session._id} className={`session-card status-${session.status}`}>
                  <div className="session-main">
                    <div className="session-info">
                      <span className="session-subject-tag">{session.subject || 'General'}</span>
                      <h3 className="session-topic">{session.topic}</h3>
                    </div>
                    {(session.durationMinutes || session.duration) && (
                      <span className="session-duration">
                        ⏱️ {session.durationMinutes || session.duration} mins
                      </span>
                    )}
                  </div>

                  <div className="session-actions-wrapper">
                    <span className={`badge badge-${session.status || 'pending'}`}>
                      {session.status || 'pending'}
                    </span>

                    <div className="session-action-buttons">
                      {session.status === 'pending' && (
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => handleStartSession(session._id)}
                          disabled={isUpdating}
                        >
                          {isUpdating ? 'Starting...' : '▶ Start Session'}
                        </button>
                      )}

                      {session.status === 'in-progress' && (
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleCompleteSession(session._id)}
                          disabled={isUpdating}
                        >
                          {isUpdating ? 'Saving...' : '✓ Mark Complete'}
                        </button>
                      )}

                      {session.status === 'completed' && (
                        <span className="completed-check-text">✓ Completed</span>
                      )}

                      {session.status === 'missed' && (
                        <span className="missed-text">Rescheduled</span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
