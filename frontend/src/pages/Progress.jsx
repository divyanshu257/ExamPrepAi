import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getStudyPlans, getQuizResults } from '../services/api';
import './Progress.css';

export default function Progress() {
  const [loading, setLoading] = useState(true);
  const [plans, setPlans] = useState([]);
  const [quizResults, setQuizResults] = useState([]);
  const [error, setError] = useState(null);

  const fetchProgressData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [plansRes, quizRes] = await Promise.allSettled([
        getStudyPlans(),
        getQuizResults(),
      ]);

      if (plansRes.status === 'fulfilled') {
        const rawPlans = plansRes.value.data?.studyPlans || plansRes.value.data?.plans || plansRes.value.data || [];
        setPlans(Array.isArray(rawPlans) ? rawPlans : rawPlans ? [rawPlans] : []);
      }

      if (quizRes.status === 'fulfilled') {
        const rawResults = quizRes.value.data?.results || quizRes.value.data?.quizzes || quizRes.value.data || [];
        setQuizResults(Array.isArray(rawResults) ? rawResults : []);
      }
    } catch (err) {
      console.error('Failed to load progress data:', err);
      setError('Could not retrieve progress metrics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProgressData();
  }, []);

  if (loading) {
    return (
      <div className="progress-loading">
        <div className="spinner"></div>
        <p>Analyzing your preparation progress...</p>
      </div>
    );
  }

  // Aggregate session counts across plans
  let totalSessions = 0;
  let completedSessions = 0;
  let inProgressSessions = 0;
  let missedSessions = 0;
  let pendingSessions = 0;

  plans.forEach((plan) => {
    const sessions = plan.sessions || [];
    totalSessions += sessions.length;
    sessions.forEach((s) => {
      const status = s.status || 'pending';
      if (status === 'completed') completedSessions++;
      else if (status === 'in-progress') inProgressSessions++;
      else if (status === 'missed') missedSessions++;
      else pendingSessions++;
    });
  });

  const overallCompletionPct =
    totalSessions > 0 ? Math.round((completedSessions / totalSessions) * 100) : 0;

  // Calculate Quiz metrics
  const totalQuizzes = quizResults.length;
  const avgQuizScore =
    totalQuizzes > 0
      ? Math.round(
          quizResults.reduce((acc, curr) => {
            const scorePct =
              curr.percentage !== undefined
                ? curr.percentage
                : curr.totalQuestions
                ? (curr.score / curr.totalQuestions) * 100
                : curr.score || 0;
            return acc + scorePct;
          }, 0) / totalQuizzes
        )
      : 0;

  const hasAnyData = plans.length > 0 || quizResults.length > 0;

  return (
    <div className="progress-page">
      <header className="progress-header">
        <div>
          <h1 className="progress-title">Learning & Performance Analytics</h1>
          <p className="progress-subtitle">
            Track your study session milestones, completion velocity, and practice quiz scores in one place.
          </p>
        </div>
        <div className="progress-header-actions">
          <button className="btn btn-outline btn-sm" onClick={fetchProgressData}>
            🔄 Refresh Data
          </button>
        </div>
      </header>

      {error && (
        <div className="progress-alert-box">
          <span>⚠️ {error}</span>
        </div>
      )}

      {!hasAnyData ? (
        <div className="progress-empty-card">
          <div className="empty-icon">📊</div>
          <h2>No Progress Data Recorded Yet</h2>
          <p>
            You haven't created any study plans or attempted quizzes yet. Start building your schedule or take a quick diagnostic quiz to view your metrics!
          </p>
          <div className="empty-actions">
            <Link to="/planner" className="btn btn-primary">
              📝 Create Study Plan
            </Link>
            <Link to="/quiz" className="btn btn-secondary">
              📚 Take Practice Quiz
            </Link>
          </div>
        </div>
      ) : (
        <div className="analytics-layout">
          {/* Section 1: Study Progress */}
          <section className="analytics-section">
            <div className="section-title-row">
              <div className="section-title-left">
                <span className="section-icon">🎯</span>
                <h2>Study Plan Execution</h2>
              </div>
              <span className="plans-active-tag">
                {plans.length} {plans.length === 1 ? 'Plan Active' : 'Plans Tracked'}
              </span>
            </div>

            {plans.length === 0 ? (
              <div className="sub-empty-box">
                <p>No study plans found.</p>
                <Link to="/planner" className="btn btn-primary btn-sm">
                  Create a Plan
                </Link>
              </div>
            ) : (
              <div className="study-analytics-card">
                {/* Visual Progress Bar */}
                <div className="progress-metric-header">
                  <div className="metric-text-group">
                    <span className="metric-label">Overall Syllabus Completion</span>
                    <span className="metric-ratio">
                      {completedSessions} of {totalSessions} sessions completed
                    </span>
                  </div>
                  <span className="metric-big-percentage">{overallCompletionPct}%</span>
                </div>

                <div className="progress-track-large">
                  <div
                    className="progress-fill-large"
                    style={{ width: `${overallCompletionPct}%` }}
                  />
                </div>

                {/* 4 Colored Session Count Cards */}
                <div className="session-stats-grid">
                  <div className="session-stat-card card-total">
                    <span className="stat-card-label">Total Scheduled</span>
                    <span className="stat-card-number">{totalSessions}</span>
                    <span className="stat-card-desc">Across all subjects</span>
                  </div>

                  <div className="session-stat-card card-completed">
                    <span className="stat-card-label">Completed</span>
                    <span className="stat-card-number">{completedSessions}</span>
                    <span className="stat-card-desc">Sessions mastered</span>
                  </div>

                  <div className="session-stat-card card-inprogress">
                    <span className="stat-card-label">In-Progress</span>
                    <span className="stat-card-number">{inProgressSessions}</span>
                    <span className="stat-card-desc">Currently studying</span>
                  </div>

                  <div className="session-stat-card card-missed">
                    <span className="stat-card-label">Rescheduled</span>
                    <span className="stat-card-number">{missedSessions}</span>
                    <span className="stat-card-desc">Auto-adjusted</span>
                  </div>
                </div>

                {/* Active Plans List */}
                <div className="plans-quick-list">
                  <h3 className="sub-heading">Enrolled Plans</h3>
                  <div className="plan-items-grid">
                    {plans.map((p) => {
                      const pSessions = p.sessions || [];
                      const pDone = pSessions.filter((s) => s.status === 'completed').length;
                      const pPct = pSessions.length > 0 ? Math.round((pDone / pSessions.length) * 100) : 0;

                      return (
                        <div key={p._id || p.id} className="plan-summary-item">
                          <div className="plan-item-info">
                            <h4 className="plan-item-name">{p.examName}</h4>
                            <span className="plan-item-date">
                              Target: {new Date(p.examDate).toLocaleDateString()}
                            </span>
                          </div>
                          <div className="plan-item-meter">
                            <span className="plan-item-pct">{pPct}%</span>
                            <Link to={`/plan/${p._id || p.id}`} className="btn-view-link">
                              View Schedule →
                            </Link>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* Section 2: Quiz Performance */}
          <section className="analytics-section">
            <div className="section-title-row">
              <div className="section-title-left">
                <span className="section-icon">💡</span>
                <h2>Quiz Performance & Readiness</h2>
              </div>
              <Link to="/quiz" className="btn btn-primary btn-sm">
                + New Quiz
              </Link>
            </div>

            {quizResults.length === 0 ? (
              <div className="sub-empty-box">
                <p>No quiz attempts on record yet. Test your understanding to see performance analytics!</p>
                <Link to="/quiz" className="btn btn-secondary btn-sm">
                  Take a Practice Quiz 📚
                </Link>
              </div>
            ) : (
              <div className="quiz-analytics-card">
                {/* Performance Highlights */}
                <div className="quiz-highlight-banner">
                  <div className="highlight-item">
                    <span className="highlight-val">{avgQuizScore}%</span>
                    <span className="highlight-lbl">Average Score</span>
                  </div>
                  <div className="highlight-divider" />
                  <div className="highlight-item">
                    <span className="highlight-val">{totalQuizzes}</span>
                    <span className="highlight-lbl">Quizzes Taken</span>
                  </div>
                  <div className="highlight-divider" />
                  <div className="highlight-item">
                    <span className="highlight-val">
                      {avgQuizScore >= 70 ? '🟢 Exam Ready' : avgQuizScore >= 50 ? '🟡 Progressing' : '🔴 Needs Focus'}
                    </span>
                    <span className="highlight-lbl">Readiness Level</span>
                  </div>
                </div>

                {/* Quiz History Table */}
                <div className="history-table-wrapper">
                  <table className="quiz-history-table">
                    <thead>
                      <tr>
                        <th>Subject</th>
                        <th>Score</th>
                        <th>Percentage</th>
                        <th>Date Attempted</th>
                        <th>Rating</th>
                      </tr>
                    </thead>
                    <tbody>
                      {quizResults.map((result, idx) => {
                        const pct =
                          result.percentage !== undefined
                            ? result.percentage
                            : result.totalQuestions
                            ? Math.round((result.score / result.totalQuestions) * 100)
                            : result.score;

                        const isGood = pct >= 75;
                        const isMid = pct >= 50 && pct < 75;

                        return (
                          <tr key={result._id || idx}>
                            <td className="subject-cell">
                              <span className="subject-cell-text">
                                {result.subject || 'Computer Science'}
                              </span>
                            </td>
                            <td className="score-cell">
                              <strong>{result.score}</strong>
                              {result.totalQuestions && ` / ${result.totalQuestions}`}
                            </td>
                            <td className="pct-cell">
                              <div className="pct-bar-wrapper">
                                <div
                                  className={`pct-mini-fill ${isGood ? 'fill-good' : isMid ? 'fill-mid' : 'fill-low'}`}
                                  style={{ width: `${pct}%` }}
                                />
                                <span className="pct-text">{pct}%</span>
                              </div>
                            </td>
                            <td className="date-cell">
                              {result.date || result.createdAt
                                ? new Date(result.date || result.createdAt).toLocaleDateString(undefined, {
                                    month: 'short',
                                    day: 'numeric',
                                    year: 'numeric',
                                  })
                                : 'Recent'}
                            </td>
                            <td>
                              <span
                                className={`badge ${
                                  isGood ? 'badge-completed' : isMid ? 'badge-in-progress' : 'badge-missed'
                                }`}
                              >
                                {isGood ? 'Proficient' : isMid ? 'Moderate' : 'Needs Review'}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
