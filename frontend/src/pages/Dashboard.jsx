import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getDashboard, startSession, resumeSession } from '../services/api';
import StudyRoomModal from '../components/StudyRoomModal';
import './Dashboard.css';
import Icon from '../components/Icon';
import ChartEmpty from '../components/ChartEmpty';

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dashboardData, setDashboardData] = useState(null);
  const [actionLoading, setActionLoading] = useState(null);
  const [studyRoomSessionId, setStudyRoomSessionId] = useState(null);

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

  const handleOpenAndStart = async (session) => {
    try {
      setActionLoading(session._id);
      if (session.status === 'pending') {
        await startSession(session._id);
      } else if (session.status === 'paused') {
        await resumeSession(session._id);
      }
      await fetchDashboard();
      setStudyRoomSessionId(session._id);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to open study session');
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

  const d = dashboardData || {};
  const todaySessions = d.todaySessions || [];
  const upcomingSessions = d.upcomingSessions || [];
  const recentQuizzes = d.recentQuizzes || [];
  const dailyStudyHoursList = d.dailyStudyHours || [];
  const weeklyHours = d.weeklyStudyHours || { actualHours: 0, plannedHours: 0 };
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
  const minutesLoggedToday = Math.round(
    todaySessions.reduce((sum, s) => sum + (s.timeSpentSeconds || 0), 0) / 60
  );

  // SVG Donut math
  const ringRadius = 42;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference - (completionPercentage / 100) * ringCircumference;
  const maxBarHours = Math.max(
    dailyStudyHours || 4,
    ...dailyStudyHoursList.map((day) => Math.max(day.plannedHours || 0, day.actualHours || 0)),
    1
  );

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
            <h3>Dynamic Quizzes</h3>
            <p>Generate topic-specific MCQs with instant evaluation and explanations.</p>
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
            {d.examName ? `Targeting: ${d.examName}` : 'Your live study command center'}
          </p>
        </div>
        {d.studyPlanId && (
          <Link to={`/plan/${d.studyPlanId}`} className="btn btn-outline view-plan-btn">
            <Icon name="calendar" /> View Full Schedule
          </Link>
        )}
      </header>

      {/* 4 Real-Time Stat Cards */}
      <section className="stats-grid">
        <div className="stat-card">
          <div className="stat-header">
            <span className="stat-title">Days Until Exam</span>
            <span className="stat-icon-wrapper countdown-icon"><Icon name="hourglass" /></span>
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
            <span className="stat-icon-wrapper progress-icon"><Icon name="trend" /></span>
          </div>
          <div className="stat-value-group">
            <span className="stat-value">{Math.round(completionPercentage)}%</span>
            <span className="stat-unit">{d.completedSessions || 0}/{d.totalSessions || 0}</span>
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
            <span className="stat-title">Weekly Study Logged</span>
            <span className="stat-icon-wrapper hours-icon"><Icon name="clock" /></span>
          </div>
          <div className="stat-value-group">
            <span className="stat-value">{weeklyHours.actualHours}</span>
            <span className="stat-unit">hrs / {dailyStudyHours}h daily cap</span>
          </div>
          <div className="stat-footer">
            <span className="stat-subtext">{minutesLoggedToday} mins logged today</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <span className="stat-title">Quiz Accuracy</span>
            <span className="stat-icon-wrapper tasks-icon"><Icon name="target" /></span>
          </div>
          <div className="stat-value-group">
            <span className="stat-value">{d.avgQuizAccuracy || 0}%</span>
            <span className="stat-unit">{recentQuizzes.length} recent</span>
          </div>
          <div className="stat-footer">
            <span className="stat-subtext">
              {todaySessions.filter((s) => s.status === 'completed').length} / {todayTasksCount} tasks done today
            </span>
          </div>
        </div>
      </section>

      {/* Visual Charts Row */}
      <section className="dashboard-charts-grid">
        {/* Chart 1: Syllabus Progress Donut */}
        <div className="chart-card">
          <div className="chart-card-head">
            <h3>Syllabus Progress</h3>
            <span className="chart-meta">{d.completedSessions || 0} of {d.totalSessions || 0} sessions</span>
          </div>
          {!d.completedSessions ? (
            <ChartEmpty icon="target" text="Complete your first session to see your syllabus progress." />
          ) : (
            <div className="donut-chart-wrap">
              <svg width="110" height="110" viewBox="0 0 110 110" className="donut-svg">
                <circle cx="55" cy="55" r={ringRadius} className="donut-track" />
                <circle
                  cx="55"
                  cy="55"
                  r={ringRadius}
                  className="donut-fill"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                />
                <text x="55" y="60" textAnchor="middle" className="donut-text">
                  {completionPercentage}%
                </text>
              </svg>
              <div className="donut-legend">
                <div><span className="legend-dot dot-done"></span> Completed: <strong>{d.completedSessions || 0}</strong></div>
                <div><span className="legend-dot dot-rem"></span> Remaining: <strong>{Math.max(0, (d.totalSessions || 0) - (d.completedSessions || 0))}</strong></div>
              </div>
            </div>
          )}
        </div>

        {/* Chart 2: 7-Day Study Hours Bar Chart */}
        <div className="chart-card chart-card-wide">
          <div className="chart-card-head">
            <h3>7-Day Study Hours (Actual vs Planned)</h3>
            <span className="chart-meta">Weekly Total: {weeklyHours.actualHours}h logged</span>
          </div>
          {!dailyStudyHoursList.some((day) => day.actualHours > 0) ? (
            <ChartEmpty
              icon="progress"
              text={d.completedSessions ? 'No study time logged in the last 7 days.' : 'Complete your first session to see your study hours.'}
            />
          ) : (
            <>
              <div className="bar-chart-container">
                {dailyStudyHoursList.map((day) => {
                  const plannedPct = Math.min(100, Math.round(((day.plannedHours || 0) / maxBarHours) * 100));
                  const actualPct = Math.min(100, Math.round(((day.actualHours || 0) / maxBarHours) * 100));
                  return (
                    <div key={day.date} className="bar-col">
                      <div className="bar-pair">
                        <div
                          className="bar-fill bar-planned"
                          style={{ height: `${plannedPct}%` }}
                          title={`Planned: ${day.plannedHours}h`}
                        />
                        <div
                          className="bar-fill bar-actual"
                          style={{ height: `${actualPct}%` }}
                          title={`Actual: ${day.actualHours}h`}
                        />
                      </div>
                      <span className="bar-label">{day.dayLabel}</span>
                    </div>
                  );
                })}
              </div>
              <div className="bar-legend">
                <span><span className="legend-dot dot-planned"></span> Planned Hours</span>
                <span><span className="legend-dot dot-actual"></span> Actual Logged Hours</span>
              </div>
            </>
          )}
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
            <p>You have no pending sessions scheduled for today. Check upcoming sessions or practice a topic quiz.</p>
            <Link to="/quiz" className="btn btn-secondary">
              Take a Practice Quiz 📚
            </Link>
          </div>
        ) : (
          <div className="sessions-list">
            {todaySessions.map((session) => {
              const isUpdating = actionLoading === session._id;
              const loggedMins = Math.round((session.timeSpentSeconds || 0) / 60);
              return (
                <div key={session._id} className={`session-card status-${session.status}`}>
                  <div className="session-main">
                    <div className="session-info">
                      <span className="session-subject-tag">{session.subject || 'General'}</span>
                      <h3 className="session-topic">{session.topic}</h3>
                    </div>
                    <span className="session-duration">
                      <Icon name="clock" /> {session.durationMinutes || 60}m planned {loggedMins > 0 ? `(${loggedMins}m logged)` : ''}
                    </span>
                  </div>

                  <div className="session-actions-wrapper">
                    <span className={`badge badge-${session.status || 'pending'}`}>
                      {session.status || 'pending'}
                    </span>

                    <div className="session-action-buttons">
                      {session.status !== 'completed' && session.status !== 'missed' && (
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => handleOpenAndStart(session)}
                          disabled={isUpdating}
                        >
                          {isUpdating
                            ? 'Opening...'
                            : session.status === 'in-progress'
                            ? 'Open Study Room'
                            : session.status === 'paused'
                            ? 'Resume Study'
                            : 'Start Session'}
                        </button>
                      )}

                      {session.status === 'completed' && (
                        <button
                          className="btn btn-outline btn-sm"
                          onClick={() => setStudyRoomSessionId(session._id)}
                        >
                          ✓ Completed (Review)
                        </button>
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

      {/* Two-Column Bottom Row: Upcoming Sessions & Recent Quiz Performance */}
      <section className="dashboard-bottom-grid">
        <div className="bottom-panel-card">
          <div className="panel-head">
            <h3><Icon name="calendar" /> Upcoming Sessions</h3>
            {d.studyPlanId && <Link to={`/plan/${d.studyPlanId}`} className="panel-link">See All →</Link>}
          </div>
          {upcomingSessions.length === 0 ? (
            <p className="panel-empty">No upcoming sessions scheduled after today.</p>
          ) : (
            <div className="upcoming-list">
              {upcomingSessions.map((u) => (
                <div key={u._id} className="upcoming-row" onClick={() => setStudyRoomSessionId(u._id)}>
                  <div>
                    <span className="upcoming-subj">{u.subject}</span>
                    <div className="upcoming-topic">{u.topic}</div>
                  </div>
                  <div className="upcoming-meta">
                    <span>{new Date(u.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                    <span>{u.durationMinutes}m</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bottom-panel-card">
          <div className="panel-head">
            <h3><Icon name="quiz" /> Recent Quiz Performance</h3>
            <Link to="/quiz" className="panel-link">Take Quiz →</Link>
          </div>
          {recentQuizzes.length === 0 ? (
            <p className="panel-empty">No quiz attempts yet. Practice a topic to track accuracy!</p>
          ) : (
            <div className="upcoming-list">
              {recentQuizzes.map((q, idx) => {
                const pct = q.totalQuestions > 0 ? Math.round((q.score / q.totalQuestions) * 100) : 0;
                return (
                  <div key={q._id || idx} className="upcoming-row">
                    <div>
                      <span className="upcoming-subj">{q.subject}</span>
                      <div className="upcoming-topic">{q.topic && q.topic !== 'General' ? q.topic : 'Subject Quiz'}</div>
                    </div>
                    <div className="upcoming-meta">
                      <strong>{q.score}/{q.totalQuestions}</strong>
                      <span className={`quiz-pct-pill ${pct >= 70 ? 'pct-good' : pct >= 50 ? 'pct-mid' : 'pct-low'}`}>
                        {pct}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {studyRoomSessionId && (
        <StudyRoomModal
          sessionId={studyRoomSessionId}
          onClose={() => setStudyRoomSessionId(null)}
          onSessionUpdated={fetchDashboard}
        />
      )}
    </div>
  );
}
