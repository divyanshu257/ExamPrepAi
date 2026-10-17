import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { getQuizQuestions, submitQuiz } from '../services/api';
import './Quiz.css';

const DEFAULT_SUBJECTS = [
  {
    id: 'Java',
    title: 'Java Programming',
    icon: '☕',
    description: 'OOP concepts, JVM architecture, Collections framework, and Multithreading.',
    color: '#ea580c',
  },
  {
    id: 'DSA',
    title: 'Data Structures & Algorithms',
    icon: '🌲',
    description: 'Arrays, Linked Lists, Trees, Graphs, Dynamic Programming & Complexity.',
    color: '#4f46e5',
  },
  {
    id: 'DBMS',
    title: 'Database Management Systems',
    icon: '🗄️',
    description: 'Relational model, SQL queries, Normalization, ACID transactions & Indexing.',
    color: '#0891b2',
  },
  {
    id: 'Operating Systems',
    title: 'Operating Systems',
    icon: '💻',
    description: 'Process scheduling, Deadlocks, Virtual Memory, Paging & File systems.',
    color: '#059669',
  },
];

// Curated backup questions if backend returns empty or in offline demo mode
const FALLBACK_QUESTIONS = {
  Java: [
    {
      id: 'j1',
      question: 'Which of the following is NOT a feature of Java?',
      options: [
        'Object-oriented',
        'Use of explicit pointers',
        'Portable & Platform-independent',
        'Automatic Garbage Collection',
      ],
      correctAnswer: 1,
      explanation: 'Java deliberately avoids explicit pointer arithmetic to enhance memory safety and eliminate pointer-related errors.',
    },
    {
      id: 'j2',
      question: 'What is the default value of a boolean variable declared as an instance member in Java?',
      options: ['true', 'false', '0', 'null'],
      correctAnswer: 1,
      explanation: 'In Java, primitive boolean instance variables default to false.',
    },
    {
      id: 'j3',
      question: 'Which collection class allows unique elements and stores them in sorted order?',
      options: ['HashSet', 'LinkedHashSet', 'TreeSet', 'ArrayList'],
      correctAnswer: 2,
      explanation: 'TreeSet implements SortedSet and maintains elements in ascending natural order or by a custom Comparator.',
    },
    {
      id: 'j4',
      question: 'Which method is called to execute a thread in Java?',
      options: ['run()', 'start()', 'execute()', 'init()'],
      correctAnswer: 1,
      explanation: 'Calling start() causes the JVM to spawn a new thread of execution and invoke run().',
    },
    {
      id: 'j5',
      question: 'Which keyword prevents a class from being inherited in Java?',
      options: ['static', 'abstract', 'final', 'sealed'],
      correctAnswer: 2,
      explanation: 'A class declared with the final keyword cannot be subclassed or extended.',
    },
  ],
  DSA: [
    {
      id: 'd1',
      question: 'What is the worst-case time complexity of standard QuickSort?',
      options: ['O(n)', 'O(n log n)', 'O(n²)', 'O(log n)'],
      correctAnswer: 2,
      explanation: 'QuickSort has a worst-case time complexity of O(n²) when the chosen pivot is consistently the smallest or largest element.',
    },
    {
      id: 'd2',
      question: 'Which data structure follows the LIFO (Last In First Out) principle?',
      options: ['Queue', 'Stack', 'Linked List', 'Heap'],
      correctAnswer: 1,
      explanation: 'A Stack is a LIFO data structure where the last item pushed is the first item popped.',
    },
    {
      id: 'd3',
      question: 'In a Binary Search Tree (BST), what traversal yields elements in non-decreasing sorted order?',
      options: ['Preorder', 'Inorder', 'Postorder', 'Level Order'],
      correctAnswer: 1,
      explanation: 'An Inorder traversal (Left, Root, Right) of any valid BST visits nodes in strictly ascending numerical order.',
    },
    {
      id: 'd4',
      question: 'Which algorithm is best suited for finding the shortest path in a graph with non-negative edge weights?',
      options: ['Bellman-Ford', "Dijkstra's Algorithm", "Floyd-Warshall", "Kruskal's Algorithm"],
      correctAnswer: 1,
      explanation: "Dijkstra's algorithm finds single-source shortest paths in O((V + E) log V) with non-negative edge weights.",
    },
    {
      id: 'd5',
      question: 'What is the average time complexity to lookup a key in a well-balanced Hash Table?',
      options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
      correctAnswer: 0,
      explanation: 'Hash tables achieve average O(1) constant time lookups using an effective uniform hash function.',
    },
  ],
  DBMS: [
    {
      id: 'db1',
      question: 'Which normal form eliminates partial functional dependencies on a candidate key?',
      options: ['1NF', '2NF', '3NF', 'BCNF'],
      correctAnswer: 1,
      explanation: 'Second Normal Form (2NF) requires 1NF and guarantees no non-prime attribute is partially dependent on any candidate key.',
    },
    {
      id: 'db2',
      question: 'What does the "I" in ACID properties stand for?',
      options: ['Inheritance', 'Indexability', 'Isolation', 'Integrity'],
      correctAnswer: 2,
      explanation: 'Isolation ensures that concurrently running transactions do not interfere with each other.',
    },
    {
      id: 'db3',
      question: 'Which SQL clause is used to filter records resulting from an aggregate GROUP BY query?',
      options: ['WHERE', 'ORDER BY', 'HAVING', 'FILTER'],
      correctAnswer: 2,
      explanation: 'HAVING filters aggregated groups, whereas WHERE filters individual rows before aggregation occurs.',
    },
    {
      id: 'db4',
      question: 'What type of key uniquely identifies a record and CANNOT contain null values?',
      options: ['Foreign Key', 'Primary Key', 'Candidate Key', 'Composite Key'],
      correctAnswer: 1,
      explanation: 'A Primary Key must uniquely identify every row and cannot contain null values by entity integrity constraint.',
    },
    {
      id: 'db5',
      question: 'Which index type is physically organized in the same order as the actual table data rows?',
      options: ['Clustered Index', 'Non-clustered Index', 'Bitmap Index', 'Hash Index'],
      correctAnswer: 0,
      explanation: 'A Clustered Index determines the actual physical order of data rows stored on disk within a table.',
    },
  ],
  'Operating Systems': [
    {
      id: 'os1',
      question: 'Which condition is NOT one of Coffman’s 4 necessary conditions for deadlock?',
      options: ['Mutual Exclusion', 'Hold and Wait', 'Preemption Allowed', 'Circular Wait'],
      correctAnswer: 2,
      explanation: 'The condition is "No Preemption". If resources can be preempted, deadlocks can be broken.',
    },
    {
      id: 'os2',
      question: 'What is the phenomenon where page fault frequency increases when additional page frames are allocated in FIFO?',
      options: ["Amdahl's Law", "Belady's Anomaly", 'Thrashing', 'Starvation'],
      correctAnswer: 1,
      explanation: "Belady's Anomaly occurs in FIFO page replacement where increasing frames can result in more page faults.",
    },
    {
      id: 'os3',
      question: 'What is the state of a process when it is waiting for an I/O event to finish?',
      options: ['Running', 'Ready', 'Blocked / Waiting', 'Terminated'],
      correctAnswer: 2,
      explanation: 'When a process requests an I/O operation, it transitions from Running to the Blocked or Waiting state.',
    },
    {
      id: 'os4',
      question: 'Which CPU scheduling algorithm is non-preemptive and selects the process with lowest execution burst time?',
      options: ['Round Robin', 'SJF (Shortest Job First)', 'SRTF', 'Priority Preemptive'],
      correctAnswer: 1,
      explanation: 'Standard SJF is non-preemptive and chooses the ready job with the shortest CPU burst time.',
    },
    {
      id: 'os5',
      question: 'What synchronization primitive consists of an integer value with atomic wait() and signal() operations?',
      options: ['Mutex', 'Semaphore', 'Spinlock', 'Condition Variable'],
      correctAnswer: 1,
      explanation: 'A Semaphore (invented by Edsger Dijkstra) is an integer variable accessed only through atomic wait/P and signal/V operations.',
    },
  ],
};

export default function Quiz() {
  // State 1: 'selection', State 2: 'active', State 3: 'results'
  const [viewState, setViewState] = useState('selection');
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState({});
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [quizResult, setQuizResult] = useState(null);

  // Start Quiz for selected subject
  const handleSelectSubject = async (subject) => {
    setSelectedSubject(subject);
    setLoading(true);
    setCurrentIndex(0);
    setUserAnswers({});
    setQuizResult(null);

    try {
      const res = await getQuizQuestions(subject);
      const fetchedQuestions = res.data?.questions || res.data;
      if (Array.isArray(fetchedQuestions) && fetchedQuestions.length > 0) {
        setQuestions(fetchedQuestions);
      } else {
        // Fallback to local high-quality questions
        setQuestions(FALLBACK_QUESTIONS[subject] || FALLBACK_QUESTIONS['DSA']);
      }
      setViewState('active');
    } catch (err) {
      console.warn('API error fetching quiz, using fallback questions:', err);
      setQuestions(FALLBACK_QUESTIONS[subject] || FALLBACK_QUESTIONS['DSA']);
      setViewState('active');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectOption = (optionIndex) => {
    setUserAnswers({
      ...userAnswers,
      [currentIndex]: optionIndex,
    });
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const handleSubmitQuiz = async () => {
    const submissionAnswers = questions.map((q, idx) => {
      const chosenOptIdx = userAnswers[idx];
      const chosenLetter = chosenOptIdx !== undefined ? ['A', 'B', 'C', 'D'][chosenOptIdx] : null;
      return {
        questionId: q.id || q._id,
        selectedAnswer: chosenLetter,
      };
    });

    try {
      setSubmitting(true);
      const res = await submitQuiz({
        subject: selectedSubject,
        answers: submissionAnswers,
      });

      const data = res.data;
      const letters = ['A', 'B', 'C', 'D'];

      const answeredBreakdown = (data.feedback || []).map((f) => {
        const originalQ = questions.find((q) => (q.id || q._id) === f.questionId) || {};
        const userLetter = f.selectedAnswer;
        const correctLetter = f.correctAnswer;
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
        score: data.score,
        totalQuestions: data.totalQuestions || questions.length,
        percentage: data.percentage,
        breakdown: answeredBreakdown,
        date: new Date().toISOString(),
      });
      setViewState('results');
    } catch (err) {
      console.warn('Backend evaluation failed, using local evaluation:', err);
      // Local fallback calculation
      let correctCount = 0;
      const answeredBreakdown = questions.map((q, idx) => {
        const chosen = userAnswers[idx];
        const isCorrect = chosen === q.correctAnswer;
        if (isCorrect) correctCount++;
        return {
          questionId: q.id || q._id,
          question: q.question,
          options: q.options,
          userAnswer: chosen,
          correctAnswer: q.correctAnswer,
          explanation: q.explanation,
          isCorrect,
        };
      });

      setQuizResult({
        subject: selectedSubject,
        score: correctCount,
        totalQuestions: questions.length,
        percentage: Math.round((correctCount / questions.length) * 100),
        breakdown: answeredBreakdown,
        date: new Date().toISOString(),
      });
      setViewState('results');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetToSelection = () => {
    setViewState('selection');
    setSelectedSubject(null);
    setQuestions([]);
    setCurrentIndex(0);
    setUserAnswers({});
    setQuizResult(null);
  };

  // 1. SUBJECT SELECTION VIEW
  if (viewState === 'selection') {
    return (
      <div className="quiz-selection-page">
        <header className="quiz-header">
          <h1 className="quiz-title">Subject Practice Quizzes</h1>
          <p className="quiz-subtitle">
            Sharpen your knowledge with topic-focused assessments. Instant evaluations and comprehensive answer breakdowns.
          </p>
        </header>

        {loading && (
          <div className="quiz-loading-overlay">
            <div className="spinner"></div>
            <p>Preparing quiz questions...</p>
          </div>
        )}

        <div className="subject-cards-grid">
          {DEFAULT_SUBJECTS.map((subject) => (
            <div
              key={subject.id}
              className="subject-quiz-card"
              onClick={() => handleSelectSubject(subject.id)}
            >
              <div className="subject-card-icon" style={{ backgroundColor: `${subject.color}15` }}>
                <span className="card-emoji">{subject.icon}</span>
              </div>
              <h2 className="subject-card-title">{subject.title}</h2>
              <p className="subject-card-desc">{subject.description}</p>
              <div className="subject-card-footer">
                <span className="question-count-badge">5 Questions • 10 Mins</span>
                <button className="btn btn-primary btn-sm start-quiz-btn">
                  Start Quiz →
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 2. ACTIVE QUIZ VIEW
  if (viewState === 'active') {
    const currentQ = questions[currentIndex];
    const selectedOption = userAnswers[currentIndex];
    const isAnswered = selectedOption !== undefined;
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
            <span className="quiz-progress-text">
              Question <strong>{currentIndex + 1}</strong> of {questions.length}
            </span>
          </div>
          <span className="answered-pill">{answeredCount} of {questions.length} Answered</span>
        </div>

        {/* Progress track */}
        <div className="quiz-progress-bar-container">
          <div
            className="quiz-progress-bar-fill"
            style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
          />
        </div>

        {/* Question Card */}
        <div className="question-card">
          <div className="question-number-pill">Question #{currentIndex + 1}</div>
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

        {/* Navigation Footer */}
        <div className="quiz-nav-footer">
          <button
            className="btn btn-outline"
            onClick={handlePrevious}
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
            <button className="btn btn-primary" onClick={handleNext}>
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
            You completed the <strong>{quizResult.subject}</strong> practice assessment.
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
              onClick={() => handleSelectSubject(quizResult.subject)}
            >
              🔄 Retake Quiz
            </button>
            <button className="btn btn-outline" onClick={handleResetToSelection}>
              📚 Other Subjects
            </button>
            <Link to="/progress" className="btn btn-secondary">
              📈 View Progress
            </Link>
          </div>
        </div>

        {/* Detailed Breakdown */}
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
                      if (isCorrectChoice) {
                        optClass += ' review-option-correct';
                      } else if (isUserChoice && !isCorrectChoice) {
                        optClass += ' review-option-wrong';
                      }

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
                      <span className="explanation-label">💡 Explanation:</span>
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
