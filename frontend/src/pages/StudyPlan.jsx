import React, { useState, useEffect } from 'react';
import { useParams, Link, useLocation, useNavigate } from 'react-router-dom';
import { getStudyPlan, startSession, resumeSession, completeSession, missSession, rescheduleOverdueSessions, deleteStudyPlan } from '../services/api';
import { confirmDeletePlan } from '../utils/confirmDeletePlan';
import Icon from '../components/Icon';
import StudyRoomModal from '../components/StudyRoomModal';
import './StudyPlan.css';

export default function StudyPlan() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [deleting, setDeleting] = useState(false);
  const [plan, setPlan] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionLoading, setActionLoading] = useState(null); // ID of session being updated
  const [notification, setNotification] = useState(null);
  const [studyRoomSessionId, setStudyRoomSessionId] = useState(null);

  const fetchPlanData = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await getStudyPlan(id);
      const data = res.data?.studyPlan || res.data?.plan || res.data;
      setPlan(data);
      const rawSessions = res.data?.sessions || data?.sessions || [];
      setSessions(rawSessions);
      if (location.state?.scheduleWarning) {
        showNotification(location.state.scheduleWarning, 'warning');
      } else if (res.data?.autoRescheduledCount > 0) {
        showNotification(
          `Detected & automatically rescheduled ${res.data.autoRescheduledCount} missed/overdue session(s) to upcoming available days.`,
          'warning'
        );
      }
    } catch (err) {
      console.error('Error fetching plan:', err);
      setError(err.response?.data?.message || 'Failed to retrieve study plan details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchPlanData();
    }
  }, [id]);

  const handleStart = async (sessionId) => {
    try {
      setActionLoading(sessionId);
      await startSession(sessionId);
      await fetchPlanData();
      setStudyRoomSessionId(sessionId);
    } catch (err) {
      showNotification(err.response?.data?.message || 'Failed to start session', 'error');
    } finally {
      setActionLoading(null);
    }
  };

  const handleResume = async (sessionId) => {
    try {
      setActionLoading(sessionId);
      await resumeSession(sessionId);
      await fetchPlanData();
      setStudyRoomSessionId(sessionId);
    } catch (err) {
      showNotification(err.response?.data?.message || 'Failed to resume session', 'error');
    } finally {
      setActionLoading(null);
    }
  };

  const handleComplete = async (session) => {
    const confirmed = window.confirm(
      `Confirm marking "${session.topic}" as completed?`
    );
    if (!confirmed) return;

    try {
      setActionLoading(session._id);
      await completeSession(session._id);
      await fetchPlanData();
      showNotification('Great job! Session marked as completed. 🎉', 'success');
    } catch (err) {
      showNotification(err.response?.data?.message || 'Failed to complete session', 'error');
    } finally {
      setActionLoading(null);
    }
  };

  const handleMiss = async (session) => {
    const confirmMiss = window.confirm(
      `Mark "${session.topic}" as missed? Our AI scheduler will automatically reschedule this topic for a later date.`
    );
    if (!confirmMiss) return;

    try {
      setActionLoading(session._id);
      await missSession(session._id);
      await fetchPlanData();
      showNotification(
        `Topic "${session.topic}" was rescheduled. The AI has updated your calendar. 🔄`,
        'warning'
      );
    } catch (err) {
      showNotification(err.response?.data?.message || 'Failed to reschedule session', 'error');
    } finally {
      setActionLoading(null);
    }
  };

  const handleDeletePlan = async () => {
    if (!confirmDeletePlan(plan.examName)) return;
    try {
      setDeleting(true);
      await deleteStudyPlan(id);
      navigate('/planner', { replace: true });
    } catch (err) {
      showNotification(err.response?.data?.message || 'Failed to delete the study plan', 'error');
      setDeleting(false);
    }
  };

  const showNotification = (message, type = 'info') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 6000);
  };

  if (loading) {
    return (
      <div className="studyplan-loading">
        <div className="spinner"></div>
        <p>Loading your study plan schedule...</p>
      </div>
    );
  }

  if (error || !plan) {
    return (
      <div className="studyplan-error-container">
        <div className="error-card">
          <span className="error-icon">❌</span>
          <h2>Plan Not Found</h2>
          <p>{error || 'The requested study plan could not be located.'}</p>
          <div className="error-actions">
            <Link to="/planner" className="btn btn-primary">
              Create New Plan
            </Link>
            <Link to="/" className="btn btn-outline">
              Back to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Calculate statistics
  const totalSessions = sessions.length;
  const completedSessions = sessions.filter((s) => s.status === 'completed').length;
  const inProgressSessions = sessions.filter((s) => s.status === 'in-progress').length;
  const missedSessions = sessions.filter((s) => s.status === 'missed').length;
  const pendingSessions = sessions.filter((s) => !s.status || s.status === 'pending').length;

  const progressPct = totalSessions > 0 ? Math.round((completedSessions / totalSessions) * 100) : 0;

  // Group sessions by date / day
  const groupedSessions = sessions.reduce((acc, session) => {
    let groupKey = 'Upcoming Sessions';
    if (session.date) {
      groupKey = new Date(session.date).toLocaleDateString(undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } else if (session.dayNumber !== undefined) {
      groupKey = `Day ${session.dayNumber}`;
    } else if (session.day !== undefined) {
      groupKey = `Day ${session.day}`;
    }

    if (!acc[groupKey]) {
      acc[groupKey] = [];
    }
    acc[groupKey].push(session);
    return acc;
  }, {});

  return (
    <div className="studyplan-page">
      {notification && (
        <div className={`notification-toast toast-${notification.type}`} role="status">
          <span>{notification.message}</span>
          <button className="toast-close" onClick={() => setNotification(null)}>✕</button>
        </div>
      )}

      {/* Top Header & Summary */}
      <header className="plan-header-card">
        <div className="plan-header-top">
          <div>
            <div className="plan-tag">Study Schedule</div>
            <h1 className="plan-exam-name">{plan.examName}</h1>
            <p className="plan-meta-info">
              <span>📅 Exam Date: <strong>{new Date(plan.examDate).toLocaleDateString()}</strong></span>
              <span>⏱️ Daily Pace: <strong>{plan.dailyHours || plan.dailyStudyHours || 4} hours/day</strong></span>
              <span>📚 Total Topics: <strong>{totalSessions}</strong></span>
            </p>
          </div>
          <div className="plan-header-actions">
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={async () => {
                try {
                  const res = await rescheduleOverdueSessions(id);
                  await fetchPlanData();
                  showNotification(res.data?.message || 'Checked overdue sessions.', 'info');
                } catch (err) {
                  showNotification(err.response?.data?.message || 'Reschedule check failed', 'error');
                }
              }}
            >
              🔄 Reschedule Overdue
            </button>
            <Link to="/" className="btn btn-outline btn-sm">
              ← Dashboard
            </Link>
            <Link to="/quiz" className="btn btn-secondary btn-sm">
              Practice Quiz 📝
            </Link>
            <button type="button" className="btn btn-delete btn-sm" onClick={handleDeletePlan} disabled={deleting}>
              <Icon name="trash" /> {deleting ? 'Deleting...' : 'Delete Plan'}
            </button>
          </div>
        </div>

        {/* Overall Progress Bar */}
        <div className="plan-progress-overview">
          <div className="progress-info-row">
            <span className="progress-label">Syllabus Completion</span>
            <span className="progress-percentage">{progressPct}% Complete</span>
          </div>
          <div className="overall-progress-track">
            <div
              className="overall-progress-fill"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className="session-counts-bar">
            <div className="count-pill pill-completed">
              <span className="dot dot-completed"></span>
              <span>{completedSessions} Completed</span>
            </div>
            <div className="count-pill pill-in-progress">
              <span className="dot dot-in-progress"></span>
              <span>{inProgressSessions} In-Progress</span>
            </div>
            <div className="count-pill pill-pending">
              <span className="dot dot-pending"></span>
              <span>{pendingSessions} Pending</span>
            </div>
            {missedSessions > 0 && (
              <div className="count-pill pill-missed">
                <span className="dot dot-missed"></span>
                <span>{missedSessions} Rescheduled</span>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Day-wise Session Schedule */}
      <section className="schedule-section">
        <h2 className="schedule-heading">🗓️ Day-by-Day Study Schedule</h2>

        {Object.keys(groupedSessions).length === 0 ? (
          <div className="no-schedule-card">
            <p>No study sessions generated yet.</p>
          </div>
        ) : (
          <div className="days-stack">
            {Object.entries(groupedSessions).map(([dayLabel, daySessions]) => {
              const dayCompletedCount = daySessions.filter((s) => s.status === 'completed').length;
              const isDayAllDone = daySessions.length > 0 && dayCompletedCount === daySessions.length;

              return (
                <div key={dayLabel} className={`day-card ${isDayAllDone ? 'day-card-completed' : ''}`}>
                  <div className="day-card-header">
                    <div className="day-title-group">
                      <span className="calendar-icon">📆</span>
                      <h3 className="day-label">{dayLabel}</h3>
                    </div>
                    <span className="day-stat-badge">
                      {dayCompletedCount} / {daySessions.length} done
                    </span>
                  </div>

                  <div className="day-sessions-grid">
                    {daySessions.map((session) => {
                      const isUpdating = actionLoading === session._id;
                      const status = session.status || 'pending';

                      return (
                        <div key={session._id} className={`plan-session-item status-${status}`}>
                          <div className="session-top-meta">
                            <span className="subject-pill">{session.subject || 'Core'}</span>
                            <span className={`badge badge-${status}`}>{status}</span>
                          </div>

                          <h4 className="topic-title">{session.topic}</h4>

                          <div className="session-meta-row">
                            <div className="difficulty-display">
                              <span className="meta-label">Difficulty:</span>
                              <span className="meta-stars">
                                {'★'.repeat(session.difficulty || 3)}
                                {'☆'.repeat(5 - (session.difficulty || 3))}
                              </span>
                            </div>
                            <div className="duration-display">
                              <span className="meta-label">Duration:</span>
                              <span className="meta-duration">
                                ⏱️ {session.durationMinutes || session.duration || 60} mins
                              </span>
                            </div>
                          </div>

                          <div className="session-card-actions">
                            <button
                              type="button"
                              className="btn btn-outline btn-sm btn-study-room"
                              onClick={() => setStudyRoomSessionId(session._id)}
                              title="Open Study Room with Notes, Timer & Topic Practice Quiz"
                            >
                              📖 Study Room & Quiz
                            </button>

                            {status === 'pending' && (
                              <>
                                <button
                                  className="btn btn-primary btn-sm"
                                  onClick={() => handleStart(session._id)}
                                  disabled={isUpdating}
                                >
                                  {isUpdating ? '...' : '▶ Start'}
                                </button>
                                <button
                                  className="btn btn-outline btn-sm btn-miss"
                                  onClick={() => handleMiss(session)}
                                  disabled={isUpdating}
                                  title="Mark as missed and auto-reschedule"
                                >
                                  Missed
                                </button>
                              </>
                            )}

                            {(status === 'in-progress' || status === 'paused') && (
                              <>
                                {status === 'paused' && (
                                  <button
                                    className="btn btn-primary btn-sm"
                                    onClick={() => handleResume(session._id)}
                                    disabled={isUpdating}
                                  >
                                    {isUpdating ? '...' : '▶ Resume'}
                                  </button>
                                )}
                                <button
                                  className="btn btn-secondary btn-sm"
                                  onClick={() => handleComplete(session)}
                                  disabled={isUpdating}
                                >
                                  {isUpdating ? '...' : '✓ Complete'}
                                </button>
                                <button
                                  className="btn btn-outline btn-sm btn-miss"
                                  onClick={() => handleMiss(session)}
                                  disabled={isUpdating}
                                  title="Reschedule this session"
                                >
                                  Missed
                                </button>
                              </>
                            )}

                            {status === 'completed' && (
                              <div className="session-finished-badge">
                                <span className="checkmark">✓</span> Done
                              </div>
                            )}

                            {status === 'missed' && (
                              <div className="session-rescheduled-badge">
                                <span>🔄 Auto-Rescheduled</span>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {studyRoomSessionId && (
        <StudyRoomModal
          sessionId={studyRoomSessionId}
          onClose={() => setStudyRoomSessionId(null)}
          onSessionUpdated={fetchPlanData}
        />
      )}
    </div>
  );
}
