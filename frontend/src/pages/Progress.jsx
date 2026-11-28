import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getAnalytics, getStudyPlans } from '../services/api';
import './Progress.css';
import Icon from '../components/Icon';
import ChartEmpty from '../components/ChartEmpty';

/* ─── Helpers ─────────────────────────────────────────── */
const fmtHrs = (h) => (h == null ? '0.0' : Number(h).toFixed(1));
const pctColor = (pct) => (pct >= 75 ? 'fill-good' : pct >= 50 ? 'fill-mid' : 'fill-low');
const pctBadge = (pct) => (pct >= 75 ? 'badge-completed' : pct >= 50 ? 'badge-in-progress' : 'badge-missed');
const pctLabel = (pct) => (pct >= 75 ? 'Proficient' : pct >= 50 ? 'Moderate' : 'Needs Review');
const severityBadge = (sev) => {
  if (!sev) return 'badge-in-progress';
  const s = sev.toLowerCase();
  if (s === 'high') return 'badge-missed';
  if (s === 'medium') return 'badge-in-progress';
  return 'badge-paused';
};

export default function Progress() {
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState(null);
  const [plans, setPlans] = useState([]);
  const [error, setError] = useState(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [analyticsRes, plansRes] = await Promise.allSettled([
        getAnalytics(),
        getStudyPlans(),
      ]);

      if (analyticsRes.status === 'fulfilled') {
        const data = analyticsRes.value?.data;
        setAnalytics(data?.analytics || data || null);
      } else {
        console.warn('Analytics API failed:', analyticsRes.reason);
      }

      if (plansRes.status === 'fulfilled') {
        const raw = plansRes.value?.data?.studyPlans || plansRes.value?.data?.plans || plansRes.value?.data || [];
        setPlans(Array.isArray(raw) ? raw : raw ? [raw] : []);
      }
    } catch (err) {
      console.error('Progress fetch error:', err);
      setError('Could not load analytics data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  /* ─── Derived values from analytics or fallback ─── */
  const a = analytics || {};
  const totalSessions     = a.totalSessions       ?? 0;
  const completedSessions = a.completedSessions    ?? 0;
  const inProgressSessions= a.inProgressSessions   ?? 0;
  const pausedSessions    = a.pausedSessions        ?? 0;
  const missedSessions    = a.missedSessions        ?? 0;
  const pendingSessions   = a.pendingSessions        ?? 0;
  const syllabusCompletion= a.syllabusCompletionPercentage ?? 0;
  const totalHoursLogged  = a.totalHoursLogged      ?? 0;
  const weeklyHours       = a.weeklyStudyHours      ?? {};
  const dailyHoursArr     = a.dailyStudyHours       ?? [];
  const quizStats         = a.quizStats             ?? {};
  const weakTopics        = a.weakTopics            ?? [];
  const recentQuizzes     = quizStats.recentQuizzes ?? [];
  const avgAccuracy       = quizStats.avgAccuracy   ?? 0;
  const totalQuizzes      = quizStats.totalQuizzes  ?? 0;

  const hasData = analytics != null || plans.length > 0;

  /* ─── 7-day bar chart max ─── */
  const barMax = Math.max(
    1,
    ...dailyHoursArr.map((d) => Math.max(d.plannedHours || 0, d.actualHours || 0))
  );

  if (loading) {
    return (
      <div className="progress-loading">
        <div className="spinner" />
        <p>Analyzing your preparation progress...</p>
      </div>
    );
  }

  return (
    <div className="progress-page">

      {/* ── Header ── */}
      <header className="progress-header">
        <div>
          <h1 className="progress-title">Learning &amp; Performance Analytics</h1>
          <p className="progress-subtitle">
            Real-time insights from your study sessions, quiz scores and syllabus progress.
          </p>
        </div>
        <div className="progress-header-actions">
          <button className="btn btn-outline btn-sm" onClick={fetchData}>Refresh</button>
        </div>
      </header>

      {error && <div className="progress-alert-box">⚠️ {error}</div>}

      {!hasData ? (
        <div className="progress-empty-card">
          <div className="empty-icon">📊</div>
          <h2>No Progress Data Yet</h2>
          <p>Create a study plan or take a practice quiz to start seeing analytics here.</p>
          <div className="empty-actions">
            <Link to="/planner" className="btn btn-primary">Create Study Plan</Link>
            <Link to="/quiz"    className="btn btn-secondary">Take Practice Quiz</Link>
          </div>
        </div>
      ) : (
        <div className="analytics-layout">

          {/* ══ SECTION 1 — Summary Stat Cards ══ */}
          <section className="analytics-section">
            <div className="section-title-row">
              <div className="section-title-left">
                <span className="section-icon"><Icon name="trend" /></span>
                <h2>Study Overview</h2>
              </div>
            </div>
            <div className="stat-cards-grid">

              <div className="stat-card">
                <div className="stat-card-icon icon-tone-success"><Icon name="check" /></div>
                <div className="stat-card-body">
                  <span className="stat-card-value">{completedSessions}</span>
                  <span className="stat-card-label">Sessions Completed</span>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-card-icon icon-tone-primary"><Icon name="target" /></div>
                <div className="stat-card-body">
                  <span className="stat-card-value">{syllabusCompletion}%</span>
                  <span className="stat-card-label">Syllabus Completion</span>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-card-icon icon-tone-accent"><Icon name="clock" /></div>
                <div className="stat-card-body">
                  <span className="stat-card-value">{fmtHrs(totalHoursLogged)}h</span>
                  <span className="stat-card-label">Total Hours Logged</span>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-card-icon icon-tone-info"><Icon name="quiz" /></div>
                <div className="stat-card-body">
                  <span className="stat-card-value">{Math.round(avgAccuracy)}%</span>
                  <span className="stat-card-label">Quiz Accuracy</span>
                </div>
              </div>

            </div>
          </section>

          {/* ══ SECTION 2 — Session Breakdown ══ */}
          <section className="analytics-section">
            <div className="section-title-row">
              <div className="section-title-left">
                <span className="section-icon"><Icon name="dashboard" /></span>
                <h2>Session Breakdown</h2>
              </div>
              <span className="plans-active-tag">{totalSessions} total</span>
            </div>

            <div className="session-breakdown-grid">
              <div className="breakdown-pill pill-completed">
                <span className="pill-count">{completedSessions}</span>
                <span className="pill-label">Completed</span>
              </div>
              <div className="breakdown-pill pill-progress">
                <span className="pill-count">{inProgressSessions}</span>
                <span className="pill-label">In Progress</span>
              </div>
              <div className="breakdown-pill pill-paused">
                <span className="pill-count">{pausedSessions}</span>
                <span className="pill-label">Paused</span>
              </div>
              <div className="breakdown-pill pill-missed">
                <span className="pill-count">{missedSessions}</span>
                <span className="pill-label">Missed</span>
              </div>
              <div className="breakdown-pill pill-pending">
                <span className="pill-count">{pendingSessions}</span>
                <span className="pill-label">Pending</span>
              </div>
            </div>

            {/* Completion progress bar */}
            {totalSessions > 0 && (
              <div className="completion-bar-wrapper">
                <div className="completion-bar-label">
                  <span>Overall Completion</span>
                  <strong>{syllabusCompletion}%</strong>
                </div>
                <div className="completion-bar-track">
                  <div
                    className="completion-bar-fill"
                    style={{ width: `${syllabusCompletion}%` }}
                  />
                </div>
              </div>
            )}
          </section>

          {/* ══ SECTION 3 — 7-Day Study Hours Chart ══ */}
          {dailyHoursArr.length > 0 && (
            <section className="analytics-section">
              <div className="section-title-row">
                <div className="section-title-left">
                  <span className="section-icon"><Icon name="calendar" /></span>
                  <h2>7-Day Study Hours</h2>
                </div>
                <div className="chart-legend">
                  <span className="legend-dot dot-planned" /> Planned
                  <span className="legend-dot dot-actual"  /> Actual
                </div>
              </div>
              {!dailyHoursArr.some((day) => day.actualHours > 0) ? (
                <div className="chart-empty-card">
                  <ChartEmpty
                    icon="progress"
                    text={completedSessions ? 'No study time logged in the last 7 days.' : 'Complete your first session to see your study hours.'}
                  />
                </div>
              ) : (
                <>
                  <div className="bar-chart-wrapper">
                    {dailyHoursArr.map((day, i) => {
                      const planned = day.plannedHours || 0;
                      const actual  = day.actualHours  || 0;
                      const dateLabel = day.date
                        ? new Date(day.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })
                        : `Day ${i + 1}`;
                      return (
                        <div key={i} className="bar-group">
                          <div className="bar-pair">
                            <div
                              className="bar bar-planned"
                              style={{ height: `${(planned / barMax) * 120}px` }}
                              title={`Planned: ${fmtHrs(planned)}h`}
                            />
                            <div
                              className="bar bar-actual"
                              style={{ height: `${(actual / barMax) * 120}px` }}
                              title={`Actual: ${fmtHrs(actual)}h`}
                            />
                          </div>
                          <span className="bar-label">{dateLabel}</span>
                        </div>
                      );
                    })}
                  </div>
                  <div className="weekly-summary-row">
                    <span>This week: <strong>{fmtHrs(weeklyHours.actualHours)}h</strong> actual / <strong>{fmtHrs(weeklyHours.plannedHours)}h</strong> planned</span>
                  </div>
                </>
              )}
            </section>
          )}

          {/* ══ SECTION 4 — Weak Topics ══ */}
          {weakTopics.length > 0 && (
            <section className="analytics-section">
              <div className="section-title-row">
                <div className="section-title-left">
                  <span className="section-icon"><Icon name="alert" /></span>
                  <h2>Weak Topics — Needs Attention</h2>
                </div>
                <span className="plans-active-tag">{weakTopics.length} identified</span>
              </div>
              <div className="weak-topics-grid">
                {weakTopics.map((wt, idx) => (
                  <div key={idx} className="weak-topic-card">
                    <div className="wt-header">
                      <span className="wt-subject">{wt.subject}</span>
                      <span className={`badge ${severityBadge(wt.severity)}`}>
                        {wt.severity || 'Medium'}
                      </span>
                    </div>
                    <div className="wt-topic">{wt.topic}</div>
                    <div className="wt-reason">{wt.reason}</div>
                    <Link to="/quiz" className="btn btn-sm btn-outline wt-action">
                      Practice Now
                    </Link>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* ══ SECTION 5 — Quiz Performance ══ */}
          <section className="analytics-section">
            <div className="section-title-row">
              <div className="section-title-left">
                <span className="section-icon"><Icon name="quiz" /></span>
                <h2>Quiz Performance</h2>
              </div>
            </div>

            {totalQuizzes === 0 ? (
              <div className="sub-empty-box">
                <p>No quiz attempts yet. Test your understanding to see performance analytics!</p>
                <Link to="/quiz" className="btn btn-secondary btn-sm">Take a Practice Quiz</Link>
              </div>
            ) : (
              <div className="quiz-analytics-card">
                <div className="quiz-highlight-banner">
                  <div className="highlight-item">
                    <span className="highlight-val">{Math.round(avgAccuracy)}%</span>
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
                      {avgAccuracy >= 70 ? 'Exam Ready' : avgAccuracy >= 50 ? 'Progressing' : 'Needs Focus'}
                    </span>
                    <span className="highlight-lbl">Readiness Level</span>
                  </div>
                </div>

                {recentQuizzes.length > 0 && (
                  <div className="history-table-wrapper">
                    <table className="quiz-history-table">
                      <thead>
                        <tr>
                          <th>Subject / Topic</th>
                          <th>Score</th>
                          <th>Accuracy</th>
                          <th>Date</th>
                          <th>Rating</th>
                        </tr>
                      </thead>
                      <tbody>
                        {recentQuizzes.map((r, idx) => {
                          const pct =
                            r.percentage != null
                              ? r.percentage
                              : r.totalQuestions
                              ? Math.round((r.score / r.totalQuestions) * 100)
                              : r.score || 0;
                          return (
                            <tr key={r._id || idx}>
                              <td className="subject-cell">
                                <span className="subject-cell-text">
                                  {r.topic ? `${r.subject || ''} · ${r.topic}` : (r.subject || 'Quiz')}
                                </span>
                                {r.source && (
                                  <span className="quiz-source-tag">
                                    {r.source === 'ai' ? 'AI' : 'Bank'}
                                  </span>
                                )}
                              </td>
                              <td className="score-cell">
                                <strong>{r.score}</strong>
                                {r.totalQuestions && ` / ${r.totalQuestions}`}
                              </td>
                              <td className="pct-cell">
                                <div className="pct-bar-wrapper">
                                  <div
                                    className={`pct-mini-fill ${pctColor(pct)}`}
                                    style={{ width: `${pct}%` }}
                                  />
                                  <span className="pct-text">{pct}%</span>
                                </div>
                              </td>
                              <td className="date-cell">
                                {r.createdAt || r.date
                                  ? new Date(r.createdAt || r.date).toLocaleDateString(undefined, {
                                      month: 'short', day: 'numeric', year: 'numeric',
                                    })
                                  : 'Recent'}
                              </td>
                              <td>
                                <span className={`badge ${pctBadge(pct)}`}>
                                  {pctLabel(pct)}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* ══ SECTION 6 — Enrolled Study Plans ══ */}
          {plans.length > 0 && (
            <section className="analytics-section">
              <div className="section-title-row">
                <div className="section-title-left">
                  <span className="section-icon"><Icon name="target" /></span>
                  <h2>Study Plan Execution</h2>
                </div>
                <span className="plans-active-tag">
                  {plans.length} {plans.length === 1 ? 'plan' : 'plans'} enrolled
                </span>
              </div>
              <div className="plans-list">
                {plans.map((plan) => {
                  const sessions = plan.sessions || [];
                  const done = sessions.filter((s) => s.status === 'completed').length;
                  const pct  = sessions.length > 0 ? Math.round((done / sessions.length) * 100) : 0;
                  const examDate = plan.examDate
                    ? new Date(plan.examDate).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })
                    : 'TBD';
                  const daysLeft = plan.examDate
                    ? Math.max(0, Math.ceil((new Date(plan.examDate) - Date.now()) / 86400000))
                    : null;

                  return (
                    <div key={plan._id} className="plan-row-card">
                      <div className="plan-row-top">
                        <div>
                          <div className="plan-row-name">{plan.examName || 'Unnamed Plan'}</div>
                          <div className="plan-row-meta">
                            Exam: {examDate}
                            {daysLeft != null && (
                              <span className={`badge ml-2 ${daysLeft <= 7 ? 'badge-missed' : 'badge-in-progress'}`}>
                                {daysLeft}d left
                              </span>
                            )}
                          </div>
                        </div>
                        <Link to={`/plan/${plan._id}`} className="btn btn-outline btn-sm">
                          Open Plan →
                        </Link>
                      </div>
                      <div className="plan-row-progress">
                        <div className="plan-row-pct-label">
                          <span>{done}/{sessions.length} sessions done</span>
                          <strong>{pct}%</strong>
                        </div>
                        <div className="plan-row-track">
                          <div
                            className={`plan-row-fill ${pctColor(pct)}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

        </div>
      )}
    </div>
  );
}
