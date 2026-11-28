import React, { useState, useEffect } from 'react';
import {
  getSession,
  startSession,
  pauseSession,
  resumeSession,
  completeSession,
  missSession,
  saveSessionNotes,
  submitTopicPractice
} from '../services/api';
import './StudyRoomModal.css';

export default function StudyRoomModal({ sessionId, onClose, onSessionUpdated }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('notes'); // 'notes' | 'practice' | 'scratchpad'

  // Persisted Elapsed Time State
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [timerSyncing, setTimerSyncing] = useState(false);

  // Notes State
  const [notesText, setNotesText] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);
  const [notesSavedMsg, setNotesSavedMsg] = useState(false);

  // Practice Questions State
  const [userAnswers, setUserAnswers] = useState({});
  const [evaluating, setEvaluating] = useState(false);
  const [practiceResult, setPracticeResult] = useState(null);

  // Lifecycle & Confirmation State
  const [actionInProgress, setActionInProgress] = useState(false);
  const [showCompleteConfirm, setShowCompleteConfirm] = useState(false);

  const computeInitialElapsed = (sess) => {
    let base = sess.timeSpentSeconds || 0;
    if (sess.status === 'in-progress' && sess.lastStartedAt) {
      const diff = Math.max(0, Math.floor((Date.now() - new Date(sess.lastStartedAt).getTime()) / 1000));
      base += diff;
    }
    return base;
  };

  useEffect(() => {
    let isMounted = true;
    const fetchSession = async () => {
      try {
        setLoading(true);
        const res = await getSession(sessionId);
        if (isMounted) {
          const sess = res.data?.session || res.data;
          setSession(sess);
          setNotesText(sess.studentNotes || '');
          setElapsedSeconds(computeInitialElapsed(sess));
          setIsTimerRunning(sess.status === 'in-progress');
        }
      } catch (err) {
        if (isMounted) setError(err.response?.data?.message || 'Failed to load study room.');
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    if (sessionId) fetchSession();

    return () => {
      isMounted = false;
    };
  }, [sessionId]);

  // Live tick while session is in-progress
  useEffect(() => {
    let interval = null;
    if (isTimerRunning) {
      interval = setInterval(() => {
        setElapsedSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning]);

  const formatTimer = (seconds) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    if (hrs > 0) {
      return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const handleToggleTimer = async () => {
    if (!session || session.status === 'completed') return;
    try {
      setTimerSyncing(true);
      if (isTimerRunning) {
        const res = await pauseSession(sessionId);
        const updated = res.data?.session || session;
        setSession(updated);
        setElapsedSeconds(updated.timeSpentSeconds ?? elapsedSeconds);
        setIsTimerRunning(false);
      } else {
        const res =
          session.status === 'paused'
            ? await resumeSession(sessionId)
            : await startSession(sessionId);
        const updated = res.data?.session || session;
        setSession(updated);
        setElapsedSeconds(computeInitialElapsed(updated));
        setIsTimerRunning(true);
      }
      if (onSessionUpdated) onSessionUpdated();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to sync session timer.');
    } finally {
      setTimerSyncing(false);
    }
  };

  const handleSaveNotes = async () => {
    try {
      setSavingNotes(true);
      await saveSessionNotes(sessionId, notesText);
      setNotesSavedMsg(true);
      setTimeout(() => setNotesSavedMsg(false), 3000);
    } catch (err) {
      alert('Could not save notes. Please try again.');
    } finally {
      setSavingNotes(false);
    }
  };

  const handleSelectPracticeOption = (questionId, optionLetter) => {
    setUserAnswers({
      ...userAnswers,
      [questionId]: optionLetter,
    });
  };

  const handleSubmitPractice = async () => {
    const formattedAnswers = Object.entries(userAnswers).map(([qId, ans]) => ({
      questionId: qId,
      selectedAnswer: ans,
    }));

    try {
      setEvaluating(true);
      const res = await submitTopicPractice(sessionId, formattedAnswers);
      setPracticeResult(res.data);
    } catch (err) {
      alert('Failed to evaluate practice answers.');
    } finally {
      setEvaluating(false);
    }
  };

  const handleComplete = async () => {
    try {
      setActionInProgress(true);
      await completeSession(sessionId, { timeSpentSeconds: elapsedSeconds });
      if (onSessionUpdated) onSessionUpdated();
      onClose();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to complete session');
    } finally {
      setActionInProgress(false);
      setShowCompleteConfirm(false);
    }
  };

  const handleMiss = async () => {
    const confirm = window.confirm(
      'Mark this session as missed? Our AI will automatically reschedule this topic to the next available slot without exceeding daily hours.'
    );
    if (!confirm) return;

    try {
      setActionInProgress(true);
      await missSession(sessionId);
      if (onSessionUpdated) onSessionUpdated();
      onClose();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to reschedule session');
    } finally {
      setActionInProgress(false);
    }
  };

  if (loading) {
    return (
      <div className="study-modal-overlay">
        <div className="study-modal-container">
          <div className="study-modal-loading">
            <div className="spinner"></div>
            <p>Entering Study Room & Preparing Revision Notes...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !session) {
    return (
      <div className="study-modal-overlay">
        <div className="study-modal-container">
          <div className="study-modal-error">
            <h3>Unable to Load Session</h3>
            <p>{error || 'Session details not found.'}</p>
            <button className="btn btn-primary" onClick={onClose}>Close</button>
          </div>
        </div>
      </div>
    );
  }

  const material = session.studyMaterial || {};
  const questions = session.practiceQuestions || [];

  return (
    <div className="study-modal-overlay" onClick={onClose}>
      <div className="study-modal-container" onClick={(e) => e.stopPropagation()}>
        {/* Top Header */}
        <header className="study-modal-header">
          <div className="modal-header-info">
            <div className="modal-badge-row">
              <span className="badge badge-subject">{session.subject}</span>
              <span className={`badge badge-status badge-${session.status || 'pending'}`}>
                {session.status || 'pending'}
              </span>
              <span className="badge badge-difficulty">
                {'★'.repeat(session.difficulty || 3)} Difficulty
              </span>
            </div>
            <h1 className="modal-topic-title">{session.topic}</h1>
          </div>

          {/* Interactive Persisted Study Timer */}
          <div className="modal-timer-widget">
            <div className="timer-display-group">
              <span className="timer-icon">⏱️</span>
              <div>
                <div className="timer-clock">{formatTimer(elapsedSeconds)}</div>
                <div className="timer-target-sub">Target: {session.durationMinutes || 60}m</div>
              </div>
            </div>
            {session.status !== 'completed' && session.status !== 'missed' && (
              <div className="timer-buttons">
                <button
                  type="button"
                  className={`btn btn-sm ${isTimerRunning ? 'btn-outline' : 'btn-primary'}`}
                  onClick={handleToggleTimer}
                  disabled={timerSyncing}
                >
                  {timerSyncing
                    ? 'Saving...'
                    : isTimerRunning
                    ? '⏸ Pause'
                    : session.status === 'paused'
                    ? '▶ Resume'
                    : '▶ Start'}
                </button>
              </div>
            )}
          </div>

          <button className="modal-close-btn" onClick={onClose} title="Close Study Room">✕</button>
        </header>

        {/* Tab Navigation */}
        <nav className="study-modal-tabs">
          <button
            className={`tab-btn ${activeTab === 'notes' ? 'active' : ''}`}
            onClick={() => setActiveTab('notes')}
          >
            📖 Revision Notes & Material
          </button>
          <button
            className={`tab-btn ${activeTab === 'practice' ? 'active' : ''}`}
            onClick={() => setActiveTab('practice')}
          >
            ❓ Topic Practice Questions ({questions.length})
          </button>
          <button
            className={`tab-btn ${activeTab === 'scratchpad' ? 'active' : ''}`}
            onClick={() => setActiveTab('scratchpad')}
          >
            📝 My Personal Notes
          </button>
        </nav>

        {/* Tab Content Body */}
        <div className="study-modal-body">
          {/* TAB 1: STUDY MATERIAL & REVISION NOTES */}
          {activeTab === 'notes' && (
            <div className="tab-pane-notes">
              {/* Overview */}
              <div className="material-card overview-card">
                <h3>📌 Concept Overview</h3>
                <p className="overview-text">{material.overview || 'Core principles and academic foundations for this topic.'}</p>
              </div>

              {/* Key Concepts */}
              {material.keyConcepts && material.keyConcepts.length > 0 && (
                <div className="material-card">
                  <h3>💡 Essential Key Concepts</h3>
                  <ul className="concepts-list">
                    {material.keyConcepts.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Formulas & Rules */}
              {material.formulasAndRules && material.formulasAndRules.length > 0 && (
                <div className="material-card formulas-card">
                  <h3>📐 Important Formulas, Rules & Complexities</h3>
                  <div className="rules-grid">
                    {material.formulasAndRules.map((rule, idx) => (
                      <div key={idx} className="rule-badge-item">
                        <code>{rule}</code>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Code / Architecture Example */}
              {material.codeExample && (
                <div className="material-card code-card">
                  <div className="code-header">
                    <span>💻 Code Blueprint & Implementation Pattern</span>
                  </div>
                  <pre className="code-block">
                    <code>{material.codeExample}</code>
                  </pre>
                </div>
              )}

              {/* Exam Tips & Pitfalls */}
              {material.examTips && material.examTips.length > 0 && (
                <div className="material-card tips-card">
                  <h3>⚠️ High-Yield Exam Tips & Common Pitfalls</h3>
                  <ul className="tips-list">
                    {material.examTips.map((tip, idx) => (
                      <li key={idx}>{tip}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Quick Revision Summary */}
              {material.summary && (
                <div className="material-card summary-card">
                  <h3>🎯 Quick Revision Cheat-Sheet</h3>
                  <p>{material.summary}</p>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: TOPIC PRACTICE QUESTIONS */}
          {activeTab === 'practice' && (
            <div className="tab-pane-practice">
              <div className="practice-header-card">
                <div>
                  <h2>Topic Diagnostic Practice</h2>
                  <p>Test your conceptual understanding of <strong>{session.topic}</strong> with targeted multiple choice questions.</p>
                </div>
                {practiceResult && (
                  <div className="practice-score-pill">
                    Score: <strong>{practiceResult.score} / {practiceResult.totalQuestions}</strong> ({practiceResult.percentage}%)
                  </div>
                )}
              </div>

              <div className="topic-questions-list">
                {questions.map((q, qIdx) => {
                  const letters = ['A', 'B', 'C', 'D'];
                  const selected = userAnswers[q.id];
                  const feedbackItem = practiceResult?.feedback?.find((f) => f.questionId === q.id);

                  return (
                    <div
                      key={q.id || qIdx}
                      className={`practice-qcard ${
                        feedbackItem ? (feedbackItem.isCorrect ? 'qcard-correct' : 'qcard-wrong') : ''
                      }`}
                    >
                      <div className="qcard-top">
                        <span className="qcard-num">Question {qIdx + 1}</span>
                        {feedbackItem && (
                          <span className={`qcard-tag ${feedbackItem.isCorrect ? 'tag-correct' : 'tag-wrong'}`}>
                            {feedbackItem.isCorrect ? '✓ Correct' : '✗ Incorrect'}
                          </span>
                        )}
                      </div>
                      <h4 className="qcard-prompt">{q.question}</h4>

                      <div className="qcard-options">
                        {q.options.map((optText, optIdx) => {
                          const letter = letters[optIdx];
                          const isSelected = selected === letter;
                          const cleanText = optText.replace(/^[A-D]\)\s*/, '');

                          let optClass = 'practice-opt-btn';
                          if (isSelected) optClass += ' opt-selected';
                          if (feedbackItem) {
                            if (feedbackItem.correctAnswer === letter) optClass += ' opt-is-correct';
                            else if (isSelected && !feedbackItem.isCorrect) optClass += ' opt-is-wrong';
                          }

                          return (
                            <button
                              key={optIdx}
                              type="button"
                              className={optClass}
                              onClick={() => handleSelectPracticeOption(q.id, letter)}
                              disabled={evaluating}
                            >
                              <span className="opt-letter">{letter}</span>
                              <span className="opt-label">{cleanText}</span>
                              {isSelected && <span className="opt-check">✓</span>}
                            </button>
                          );
                        })}
                      </div>

                      {/* Explanation box after evaluation */}
                      {feedbackItem && feedbackItem.explanation && (
                        <div className="practice-explanation-box">
                          <span className="expl-label">💡 Explanation:</span>
                          <p className="expl-text">{feedbackItem.explanation}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="practice-submit-bar">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleSubmitPractice}
                  disabled={evaluating || Object.keys(userAnswers).length === 0}
                >
                  {evaluating ? 'Grading...' : '✓ Submit & Verify Answers'}
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: PERSONAL NOTES SCRATCHPAD */}
          {activeTab === 'scratchpad' && (
            <div className="tab-pane-scratchpad">
              <div className="scratchpad-header">
                <h3>📝 Student Revision Scratchpad</h3>
                <p>Jot down formulas, summary points, or quick mnemonics while studying. Notes are saved directly to this session.</p>
              </div>

              <textarea
                className="scratchpad-textarea"
                rows="12"
                placeholder="Write your study notes, personal observations, or important exam formulas here..."
                value={notesText}
                onChange={(e) => setNotesText(e.target.value)}
              />

              <div className="scratchpad-footer">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleSaveNotes}
                  disabled={savingNotes}
                >
                  {savingNotes ? 'Saving...' : '💾 Save My Notes'}
                </button>
                {notesSavedMsg && <span className="notes-saved-success">✓ Notes saved successfully!</span>}
              </div>
            </div>
          )}
        </div>

        {/* Modal Bottom Action Bar */}
        <footer className="study-modal-footer">
          <div className="footer-left-status">
            <span>Planned: <strong>{session.durationMinutes} mins</strong></span>
            <span>Time Spent: <strong>{formatTimer(elapsedSeconds)}</strong></span>
            <span>Date: <strong>{new Date(session.date).toLocaleDateString()}</strong></span>
          </div>

          {showCompleteConfirm ? (
            <div className="footer-confirm-bar">
              <span className="confirm-prompt-text">
                Confirm completion ({Math.max(1, Math.round(elapsedSeconds / 60))}m logged)?
              </span>
              <button
                type="button"
                className="btn btn-secondary btn-sm btn-complete-action"
                onClick={handleComplete}
                disabled={actionInProgress}
              >
                {actionInProgress ? 'Saving...' : '✓ Yes, Complete'}
              </button>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setShowCompleteConfirm(false)}
                disabled={actionInProgress}
              >
                Cancel
              </button>
            </div>
          ) : (
            <div className="footer-action-buttons">
              {session.status !== 'completed' && session.status !== 'missed' && (
                <>
                  <button
                    type="button"
                    className="btn btn-outline btn-miss-action"
                    onClick={handleMiss}
                    disabled={actionInProgress}
                    title="Reschedule to a future available slot"
                  >
                    🔄 Mark Missed (Auto-Reschedule)
                  </button>

                  <button
                    type="button"
                    className="btn btn-secondary btn-complete-action"
                    onClick={() => setShowCompleteConfirm(true)}
                    disabled={actionInProgress}
                  >
                    ✓ Mark Session Completed
                  </button>
                </>
              )}
              {session.status === 'completed' && (
                <span className="badge badge-completed">✓ Session Completed</span>
              )}
            </div>
          )}
        </footer>
      </div>
    </div>
  );
}
