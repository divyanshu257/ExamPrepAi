import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getQuizTopics, generateTopicQuiz, getQuizQuestions, submitQuiz } from '../services/api';
import './Quiz.css';

const SUBJECT_META = {
  Java: { icon: 'JV', color: '#D9774F', desc: 'OOP concepts, JVM architecture, Collections & Multithreading.' },
  DSA: { icon: 'DS', color: '#8B3A7E', desc: 'Arrays, Trees, Graphs, Dynamic Programming & Complexity.' },
  DBMS: { icon: 'DB', color: '#3E8EA8', desc: 'SQL queries, Normalization, ACID transactions & Indexing.' },
  'Operating Systems': { icon: 'OS', color: '#2F9E74', desc: 'Process scheduling, Deadlocks, Virtual Memory & Paging.' },
};

export default function Quiz() {
  // 'selection' | 'active' | 'results'
  const [viewState, setViewState] = useState('selection');
  const [topicsLoading, setTopicsLoading] = useState(true);
  const [topicsError, setTopicsError] = useState(null);
  const [planTopics, setPlanTopics] = useState([]);
  const [coreSubjects, setCoreSubjects] = useState([]);

  // Custom Topic Generator Form
  const [customSubject, setCustomSubject] = useState('');
  const [customTopic, setCustomTopic] = useState('');
  const [customDifficulty, setCustomDifficulty] = useState(3);

  // Active Quiz State
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('General');
  const [selectedPlanId, setSelectedPlanId] = useState(null);
  const [quizToken, setQuizToken] = useState(null);
  const [quizSource, setQuizSource] = useState('question-bank');
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState({});
  const [loading, setLoading] = useState(false);
  const [quizError, setQuizError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [quizResult, setQuizResult] = useState(null);

  useEffect(() => {
    let isMounted = true;
    const loadTopics = async () => {
      try {
        setTopicsLoading(true);
        setTopicsError(null);
        const res = await getQuizTopics();
        if (isMounted) {
          setPlanTopics(res.data?.planTopics || []);
          setCoreSubjects(res.data?.coreSubjects || []);
        }
      } catch (err) {
        if (isMounted) {
          setTopicsError(err.response?.data?.message || 'Unable to connect to quiz server.');
        }
      } finally {
        if (isMounted) setTopicsLoading(false);
      }
    };
    loadTopics();
    return () => { isMounted = false; };
  }, []);

  const handleStartTopicQuiz = async ({ subject, topic, difficulty = 3, studyPlanId = null }) => {
    setSelectedSubject(subject);
    setSelectedTopic(topic);
    setSelectedPlanId(studyPlanId);
    setQuizError(null);
    setLoading(true);
    setCurrentIndex(0);
    setUserAnswers({});
    setQuizResult(null);

    try {
      const res = await generateTopicQuiz({ subject, topic, difficulty, count: 5 });
      const fetchedQuestions = res.data?.questions || [];
      if (fetchedQuestions.length === 0) {
        throw new Error('No questions returned for this topic.');
      }
      setQuizToken(res.data?.quizToken || null);
      setQuizSource(res.data?.source || 'question-bank');
      setQuestions(fetchedQuestions);
      setViewState('active');
    } catch (err) {
      setQuizError(err.response?.data?.message || err.message || 'Failed to generate quiz questions.');
    } finally {
      setLoading(false);
    }
  };

  const handleStartSubjectQuiz = async (subject) => {
    setSelectedSubject(subject);
    setSelectedTopic('Full Subject Assessment');
    setSelectedPlanId(null);
    setQuizToken(null);
    setQuizSource('question-bank');
    setQuizError(null);
    setLoading(true);
    setCurrentIndex(0);
    setUserAnswers({});
    setQuizResult(null);

    try {
      const res = await getQuizQuestions(subject);
      const fetchedQuestions = res.data?.questions || [];
      if (fetchedQuestions.length === 0) {
        throw new Error(`No questions available for ${subject}.`);
      }
      setQuestions(fetchedQuestions);
      setViewState('active');
    } catch (err) {
      setQuizError(err.response?.data?.message || err.message || 'Failed to load subject quiz.');
    } finally {
      setLoading(false);
    }
  };

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    if (!customTopic.trim()) return;
    handleStartTopicQuiz({
      subject: customSubject.trim() || 'Computer Science',
      topic: customTopic.trim(),
      difficulty: Number(customDifficulty) || 3,
    });
  };

  const handleSelectOption = (optionIndex) => {
    setUserAnswers({
      ...userAnswers,
      [currentIndex]: optionIndex,
    });
  };

  const handleSubmitQuiz = async () => {
    const submissionAnswers = questions.map((q, idx) => {
      const chosenOptIdx = userAnswers[idx];
      const chosenLetter = chosenOptIdx !== undefined ? ['A', 'B', 'C', 'D'][chosenOptIdx] : 'Unanswered';
      return {
        questionId: q.id || q._id,
        selectedAnswer: chosenLetter,
      };
    });

    try {
      setSubmitting(true);
      setQuizError(null);
      const res = await submitQuiz({
        subject: selectedSubject,
        topic: selectedTopic,
        studyPlanId: selectedPlanId,
        quizToken,
        answers: submissionAnswers,
      });

      const data = res.data;
      const letters = ['A', 'B', 'C', 'D'];

      const answeredBreakdown = (data.feedback || []).map((f) => {
        const originalQ = questions.find((q) => (q.id || q._id) === f.questionId) || {};
        const userLetter = String(f.selectedAnswer || '').trim().toUpperCase().charAt(0);
        const correctLetter = String(f.correctAnswer || '').trim().toUpperCase().charAt(0);
        const userIdx = letters.indexOf(userLetter);
        const correctIdx = letters.indexOf(correctLetter);

        return {
          questionId: f.questionId,
          question: f.question,
          options: originalQ.options || [],
          userAnswer: userIdx !== -1 ? userIdx : null,
          correctAnswer: correctIdx !== -1 ? correctIdx : 0,
          explanation: f.explanation,
          isCorrect: f.isCorrect,
        };
      });

      setQuizResult({
        subject: data.subject || selectedSubject,
        topic: data.topic || selectedTopic,
        source: data.source || quizSource,
        score: data.score,
        totalQuestions: data.totalQuestions || questions.length,
        percentage: data.percentage,
        breakdown: answeredBreakdown,
        date: new Date().toISOString(),
      });
      setViewState('results');
    } catch (err) {
      setQuizError(err.response?.data?.message || 'Failed to submit quiz to server. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetToSelection = () => {
    setViewState('selection');
    setQuestions([]);
    setCurrentIndex(0);
    setUserAnswers({});
    setQuizResult(null);
    setQuizError(null);
  };

  // 1. SELECTION VIEW
  if (viewState === 'selection') {
    return (
      <div className="quiz-selection-page">
        <header className="quiz-header">
          <h1 className="quiz-title">Dynamic Topic & Subject Quizzes</h1>
          <p className="quiz-subtitle">
            Generate topic-specific MCQs from your active study plan, enter any custom syllabus topic, or take a full subject test.
          </p>
        </header>

        {(loading || topicsLoading) && (
          <div className="quiz-loading-overlay">
            <div className="spinner"></div>
            <p>{loading ? 'Generating topic questions...' : 'Loading your syllabus topics...'}</p>
          </div>
        )}

        {(quizError || topicsError) && (
          <div className="quiz-error-banner">
            ⚠️ {quizError || topicsError}
          </div>
        )}

        {/* Custom Topic Generator */}
        <section className="custom-topic-quiz-card">
          <div className="custom-quiz-head">
            <h2>Generate a quiz on any topic</h2>
            <p>Uses AI generation when configured, with automatic fallback to our curated CS question bank.</p>
          </div>
          <form className="custom-quiz-form" onSubmit={handleCustomSubmit}>
            <input
              type="text"
              className="form-input"
              placeholder="Subject (e.g., DBMS, DSA, Java)"
              value={customSubject}
              onChange={(e) => setCustomSubject(e.target.value)}
            />
            <input
              type="text"
              className="form-input"
              placeholder="Topic (e.g., Normalization, Dynamic Programming)"
              value={customTopic}
              onChange={(e) => setCustomTopic(e.target.value)}
              required
            />
            <select
              className="form-input"
              value={customDifficulty}
              onChange={(e) => setCustomDifficulty(e.target.value)}
            >
              <option value={1}>Difficulty 1 (Easy)</option>
              <option value={2}>Difficulty 2</option>
              <option value={3}>Difficulty 3 (Medium)</option>
              <option value={4}>Difficulty 4</option>
              <option value={5}>Difficulty 5 (Hard)</option>
            </select>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              Generate MCQs →
            </button>
          </form>
        </section>

        {/* Topics from Student's Study Plans */}
        <section className="quiz-section-block">
          <h2 className="quiz-section-heading">Your study plan topics</h2>
          {planTopics.length === 0 ? (
            <div className="quiz-empty-topics">
              <p>No active study plan topics found yet. <Link to="/planner">Create a study plan</Link> to see your personalized topics here.</p>
            </div>
          ) : (
            <div className="plan-topics-grid">
              {planTopics.map((pt, idx) => (
                <div
                  key={`${pt.subject}-${pt.topic}-${idx}`}
                  className="plan-topic-quiz-card"
                  onClick={() => handleStartTopicQuiz(pt)}
                >
                  <div className="pt-card-top">
                    <span className="pt-subject-pill">{pt.subject}</span>
                    <span className="pt-diff">{'★'.repeat(pt.difficulty || 3)}</span>
                  </div>
                  <h3 className="pt-topic-title">{pt.topic}</h3>
                  <div className="pt-card-foot">
                    <span className="pt-exam-label">{pt.examName}</span>
                    <span className="pt-start-link">Practice 5 MCQs →</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Core Subject Assessments */}
        <section className="quiz-section-block">
          <h2 className="quiz-section-heading">Core subject tests</h2>
          <div className="subject-cards-grid">
            {coreSubjects.map((item) => {
              const meta = SUBJECT_META[item.subject] || {
                icon: item.subject.slice(0, 2).toUpperCase(),
                color: '#8B3A7E',
                desc: `Practice questions for ${item.subject}.`,
              };
              return (
                <div
                  key={item.subject}
                  className="subject-quiz-card"
                  onClick={() => handleStartSubjectQuiz(item.subject)}
                >
                  <div className="subject-card-icon" style={{ backgroundColor: `${meta.color}1A`, color: meta.color }}>
                    <span className="card-emoji">{meta.icon}</span>
                  </div>
                  <h2 className="subject-card-title">{item.subject}</h2>
                  <p className="subject-card-desc">{meta.desc}</p>
                  <div className="subject-card-footer">
                    <span className="question-count-badge">{item.questionCount} Questions</span>
                    <button className="btn btn-primary btn-sm start-quiz-btn">
                      Start Quiz →
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  // 2. ACTIVE QUIZ VIEW
  if (viewState === 'active') {
    const currentQ = questions[currentIndex];
    const selectedOption = userAnswers[currentIndex];
    const isLastQuestion = currentIndex === questions.length - 1;
    const answeredCount = Object.keys(userAnswers).length;

    return (
      <div className="quiz-taking-page">
        <div className="quiz-top-bar">
          <button className="btn-exit-quiz" onClick={handleResetToSelection}>
            ✕ Exit Quiz
          </button>
          <div className="quiz-subject-header">
            <span className="quiz-subject-badge">{selectedSubject}</span>
            <span className="quiz-topic-label">{selectedTopic}</span>
            <span className="quiz-source-tag">
              {quizSource === 'ai' ? 'AI generated' : 'Question bank'}
            </span>
          </div>
          <span className="answered-pill">{answeredCount} of {questions.length} Answered</span>
        </div>

        {quizError && <div className="quiz-error-banner">⚠️ {quizError}</div>}

        <div className="quiz-progress-bar-container">
          <div
            className="quiz-progress-bar-fill"
            style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
          />
        </div>

        <div className="question-card">
          <div className="question-number-pill">
            Question #{currentIndex + 1} of {questions.length}
          </div>
          <h2 className="question-prompt">{currentQ?.question}</h2>

          <div className="options-grid">
            {currentQ?.options?.map((optionText, optIdx) => {
              const optionLetter = String.fromCharCode(65 + optIdx);
              const isSelected = selectedOption === optIdx;

              return (
                <button
                  key={optIdx}
                  type="button"
                  className={`option-button ${isSelected ? 'option-selected' : ''}`}
                  onClick={() => handleSelectOption(optIdx)}
                >
                  <span className="option-letter">{optionLetter}</span>
                  <span className="option-text">{optionText ? optionText.replace(/^[A-D]\)\s*/, '') : ''}</span>
                  {isSelected && <span className="option-checkmark">✓</span>}
                </button>
              );
            })}
          </div>
        </div>

        <div className="quiz-nav-footer">
          <button
            className="btn btn-outline"
            onClick={() => currentIndex > 0 && setCurrentIndex(currentIndex - 1)}
            disabled={currentIndex === 0}
          >
            ← Previous
          </button>

          <div className="quiz-nav-indicators">
            {questions.map((_, qIdx) => (
              <button
                key={qIdx}
                className={`indicator-dot ${currentIndex === qIdx ? 'dot-active' : ''} ${
                  userAnswers[qIdx] !== undefined ? 'dot-filled' : ''
                }`}
                onClick={() => setCurrentIndex(qIdx)}
                title={`Jump to Question ${qIdx + 1}`}
              >
                {qIdx + 1}
              </button>
            ))}
          </div>

          {isLastQuestion ? (
            <button
              className="btn btn-primary submit-quiz-btn"
              onClick={handleSubmitQuiz}
              disabled={submitting}
            >
              {submitting ? 'Submitting...' : '✓ Submit Quiz'}
            </button>
          ) : (
            <button
              className="btn btn-primary"
              onClick={() => currentIndex < questions.length - 1 && setCurrentIndex(currentIndex + 1)}
            >
              Next →
            </button>
          )}
        </div>
      </div>
    );
  }

  // 3. QUIZ RESULTS VIEW
  if (viewState === 'results' && quizResult) {
    const isPassing = quizResult.percentage >= 60;
    const isGreat = quizResult.percentage >= 80;

    return (
      <div className="quiz-results-page">
        <div className="results-hero-card">
          <div className="results-emoji">{isGreat ? '🏆' : isPassing ? '🎉' : '📚'}</div>
          <h1 className="results-title">
            {isGreat ? 'Outstanding Performance!' : isPassing ? 'Well Done!' : 'Keep Practicing!'}
          </h1>
          <p className="results-subtitle">
            Completed <strong>{quizResult.topic}</strong> ({quizResult.subject}) • Saved to your progress history.
          </p>

          <div className="score-badge-group">
            <div className="score-stat">
              <span className="score-stat-num">{quizResult.score} / {quizResult.totalQuestions}</span>
              <span className="score-stat-label">Correct Answers</span>
            </div>
            <div className="score-divider"></div>
            <div className="score-stat">
              <span className="score-stat-num">{quizResult.percentage}%</span>
              <span className="score-stat-label">Accuracy Score</span>
            </div>
          </div>

          <div className="results-actions">
            <button
              className="btn btn-primary"
              onClick={() =>
                quizToken
                  ? handleStartTopicQuiz({
                      subject: quizResult.subject,
                      topic: quizResult.topic,
                      studyPlanId: selectedPlanId,
                    })
                  : handleStartSubjectQuiz(quizResult.subject)
              }
            >
              Retake Quiz
            </button>
            <button className="btn btn-outline" onClick={handleResetToSelection}>
              Other Topics
            </button>
            <Link to="/progress" className="btn btn-secondary">
              View Progress
            </Link>
          </div>
        </div>

        <div className="breakdown-section">
          <h2 className="breakdown-heading">Detailed Question Review</h2>
          <div className="breakdown-list">
            {quizResult.breakdown.map((item, bIdx) => {
              const userOptIndex = item.userAnswer;
              const correctOptIndex = item.correctAnswer;
              const isCorrect = item.isCorrect;

              return (
                <div
                  key={bIdx}
                  className={`breakdown-card ${isCorrect ? 'item-correct' : 'item-wrong'}`}
                >
                  <div className="breakdown-header">
                    <span className="breakdown-qnum">Question {bIdx + 1}</span>
                    <span className={`result-tag ${isCorrect ? 'tag-correct' : 'tag-wrong'}`}>
                      {isCorrect ? '✓ Correct (+1)' : '✗ Incorrect (0)'}
                    </span>
                  </div>

                  <h3 className="breakdown-question">{item.question}</h3>

                  <div className="breakdown-options">
                    {item.options.map((optText, oIdx) => {
                      const isUserChoice = userOptIndex === oIdx;
                      const isCorrectChoice = correctOptIndex === oIdx;

                      let optClass = 'review-option';
                      if (isCorrectChoice) optClass += ' review-option-correct';
                      else if (isUserChoice && !isCorrectChoice) optClass += ' review-option-wrong';

                      return (
                        <div key={oIdx} className={optClass}>
                          <span className="review-letter">{String.fromCharCode(65 + oIdx)}</span>
                          <span className="review-text">{optText ? optText.replace(/^[A-D]\)\s*/, '') : ''}</span>
                          {isCorrectChoice && <span className="review-badge-right">✓ Correct Answer</span>}
                          {isUserChoice && !isCorrectChoice && (
                            <span className="review-badge-wrong">✗ Your Answer</span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {item.explanation && (
                    <div className="explanation-box">
                      <span className="explanation-label">Explanation:</span>
                      <p className="explanation-text">{item.explanation}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return null;
}
