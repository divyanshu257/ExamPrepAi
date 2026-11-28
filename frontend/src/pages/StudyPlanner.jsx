import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createStudyPlan, getSyllabi } from '../services/api';
import PlanList from '../components/PlanList';
import Icon from '../components/Icon';
import './StudyPlanner.css';

export default function StudyPlanner() {
  const navigate = useNavigate();

  // Tomorrow's date as min for date picker
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDateStr = tomorrow.toISOString().split('T')[0];

  // Default target date: 30 days from now
  const defaultExamDate = new Date();
  defaultExamDate.setDate(defaultExamDate.getDate() + 30);
  const defaultDateStr = defaultExamDate.toISOString().split('T')[0];

  const [examName, setExamName] = useState('');
  const [examDate, setExamDate] = useState(defaultDateStr);
  const [dailyStudyHours, setDailyStudyHours] = useState(4);
  const [subjects, setSubjects] = useState([
    {
      id: 1,
      name: '',
      topics: [
        {
          id: 101,
          name: '',
          difficulty: 3,
          previousScore: 50,
        },
      ],
    },
  ]);

  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [syllabi, setSyllabi] = useState([]);

  useEffect(() => {
    getSyllabi()
      .then((res) => setSyllabi(res.data?.syllabi || []))
      .catch(() => {});
  }, []);

  const applySyllabusTemplate = (templateId) => {
    const tpl = syllabi.find((s) => s.id === templateId);
    if (!tpl) return;
    setExamName(tpl.name.replace(/^[^\w]+/, '').trim());
    setDailyStudyHours(tpl.defaultDailyHours || 4);
    setSubjects(
      (tpl.subjects || []).map((subj, sIdx) => ({
        id: Date.now() + sIdx * 100,
        name: subj.name,
        topics: (subj.topics || []).map((t, tIdx) => ({
          id: Date.now() + sIdx * 100 + tIdx + 1,
          name: t.name,
          difficulty: t.difficulty || 3,
          previousScore: t.previousScore ?? 50,
        })),
      }))
    );
    setFormError('');
  };

  // Subject management
  const addSubject = () => {
    const newSubjectId = Date.now();
    setSubjects([
      ...subjects,
      {
        id: newSubjectId,
        name: '',
        topics: [
          {
            id: Date.now() + 1,
            name: '',
            difficulty: 3,
            previousScore: 50,
          },
        ],
      },
    ]);
  };

  const removeSubject = (subjectId) => {
    if (subjects.length <= 1) {
      setFormError('You must include at least one subject in your plan.');
      return;
    }
    setSubjects(subjects.filter((s) => s.id !== subjectId));
  };

  const handleSubjectNameChange = (subjectId, value) => {
    setSubjects(
      subjects.map((s) => (s.id === subjectId ? { ...s, name: value } : s))
    );
  };

  // Topic management
  const addTopic = (subjectId) => {
    setSubjects(
      subjects.map((s) => {
        if (s.id === subjectId) {
          return {
            ...s,
            topics: [
              ...s.topics,
              {
                id: Date.now(),
                name: '',
                difficulty: 3,
                previousScore: 50,
              },
            ],
          };
        }
        return s;
      })
    );
  };

  const removeTopic = (subjectId, topicId) => {
    setSubjects(
      subjects.map((s) => {
        if (s.id === subjectId) {
          if (s.topics.length <= 1) {
            setFormError('Each subject must have at least one topic.');
            return s;
          }
          return {
            ...s,
            topics: s.topics.filter((t) => t.id !== topicId),
          };
        }
        return s;
      })
    );
  };

  const handleTopicChange = (subjectId, topicId, field, value) => {
    setSubjects(
      subjects.map((s) => {
        if (s.id === subjectId) {
          return {
            ...s,
            topics: s.topics.map((t) => {
              if (t.id === topicId) {
                return { ...t, [field]: value };
              }
              return t;
            }),
          };
        }
        return s;
      })
    );
  };

  // Quick preset template for easy college presentation demo
  const loadDemoPreset = () => {
    setExamName('B.Tech End Semester Exam 2026');
    const demoDate = new Date();
    demoDate.setDate(demoDate.getDate() + 21);
    setExamDate(demoDate.toISOString().split('T')[0]);
    setDailyStudyHours(5);
    setSubjects([
      {
        id: 1,
        name: 'Data Structures & Algorithms',
        topics: [
          { id: 11, name: 'Dynamic Programming & Memoization', difficulty: 5, previousScore: 40 },
          { id: 12, name: 'Binary Trees and BST Traversal', difficulty: 3, previousScore: 70 },
          { id: 13, name: 'Graph Algorithms (Dijkstra, BFS, DFS)', difficulty: 4, previousScore: 55 },
        ],
      },
      {
        id: 2,
        name: 'Database Management Systems',
        topics: [
          { id: 21, name: 'Normalization & Normal Forms (1NF-BCNF)', difficulty: 4, previousScore: 65 },
          { id: 22, name: 'ACID Properties and Transactions', difficulty: 3, previousScore: 80 },
          { id: 23, name: 'SQL Joins and Subqueries', difficulty: 2, previousScore: 85 },
        ],
      },
      {
        id: 3,
        name: 'Operating Systems',
        topics: [
          { id: 31, name: 'Process Synchronization & Semaphores', difficulty: 5, previousScore: 45 },
          { id: 32, name: 'Virtual Memory & Page Replacement', difficulty: 3, previousScore: 60 },
        ],
      },
    ]);
    setFormError('');
  };

  const validateForm = () => {
    if (!examName.trim()) {
      return 'Please enter the exam name.';
    }

    if (!examDate) {
      return 'Please select an exam date.';
    }

    const selectedDate = new Date(examDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (selectedDate <= today) {
      return 'Exam date must be in the future.';
    }

    if (!dailyStudyHours || dailyStudyHours <= 0) {
      return 'Daily study hours must be greater than 0.';
    }

    if (subjects.length === 0) {
      return 'Please add at least one subject.';
    }

    for (let i = 0; i < subjects.length; i++) {
      const s = subjects[i];
      if (!s.name.trim()) {
        return `Please specify a name for Subject #${i + 1}.`;
      }
      if (!s.topics || s.topics.length === 0) {
        return `Subject "${s.name}" must have at least one topic.`;
      }
      for (let j = 0; j < s.topics.length; j++) {
        const t = s.topics[j];
        if (!t.name.trim()) {
          return `Please name topic #${j + 1} under subject "${s.name}".`;
        }
        if (t.difficulty < 1 || t.difficulty > 5) {
          return `Difficulty for "${t.name}" must be between 1 and 5.`;
        }
        if (t.previousScore < 0 || t.previousScore > 100) {
          return `Previous score for "${t.name}" must be between 0 and 100.`;
        }
      }
    }

    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    const validationMsg = validateForm();
    if (validationMsg) {
      setFormError(validationMsg);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const payload = {
      examName: examName.trim(),
      examDate,
      dailyHours: Number(dailyStudyHours),
      dailyStudyHours: Number(dailyStudyHours),
      subjects: subjects.map((s) => ({
        name: s.name.trim(),
        topics: s.topics.map((t) => ({
          name: t.name.trim(),
          difficulty: Number(t.difficulty),
          previousScore: Number(t.previousScore),
        })),
      })),
    };

    try {
      setSubmitting(true);
      const res = await createStudyPlan(payload);
      const createdPlan = res.data?.studyPlan || res.data?.plan || res.data;
      const planId = createdPlan?._id || createdPlan?.id;

      if (planId) {
        navigate(`/plan/${planId}`, { state: { scheduleWarning: res.data?.warning || null } });
      } else {
        navigate('/');
      }
    } catch (err) {
      console.error('Failed to create study plan:', err);
      setFormError(
        err.response?.data?.message || 'Failed to generate study plan. Please verify server connection.'
      );
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="planner-page">
      <div className="planner-header">
        <div>
          <h1 className="planner-title">Smart Study Planner</h1>
          <p className="planner-subtitle">
            Configure your exam timeline, subjects, and topics. Our AI algorithm allocates study slots based on topic difficulty and your past scores.
          </p>
        </div>
        <div className="planner-header-actions" style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
          {syllabi.length > 0 && (
            <select
              className="btn btn-outline"
              defaultValue=""
              onChange={(e) => {
                if (e.target.value) applySyllabusTemplate(e.target.value);
              }}
              aria-label="Load syllabus template"
            >
              <option value="" disabled>Load Syllabus Template...</option>
              {syllabi.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          )}
          <button
            type="button"
            className="btn btn-outline demo-preset-btn"
            onClick={loadDemoPreset}
            title="Fills the form with a sample engineering syllabus"
          >
            <Icon name="sparkle" /> Fill Demo Syllabus
          </button>
        </div>
      </div>

      <PlanList />

      {formError && (
        <div className="form-error-alert" role="alert">
          <span className="error-alert-icon"><Icon name="alert" /></span>
          <span>{formError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="planner-form">
        {/* Section 1: Exam General Details */}
        <section className="form-card">
          <div className="card-header">
            <span className="step-badge">1</span>
            <div>
              <h2>Exam Information</h2>
              <p>Set your exam target and daily available study time.</p>
            </div>
          </div>

          <div className="form-grid-3">
            <div className="form-group">
              <label htmlFor="examName">Exam Title *</label>
              <input
                id="examName"
                type="text"
                placeholder="e.g. Final Semester Examinations"
                value={examName}
                onChange={(e) => setExamName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="examDate">Target Exam Date *</label>
              <input
                id="examDate"
                type="date"
                min={minDateStr}
                value={examDate}
                onChange={(e) => setExamDate(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="dailyStudyHours">Daily Study Target (Hours) *</label>
              <input
                id="dailyStudyHours"
                type="number"
                min="1"
                max="16"
                step="0.5"
                value={dailyStudyHours}
                onChange={(e) => setDailyStudyHours(e.target.value)}
                required
              />
            </div>
          </div>
        </section>

        {/* Section 2: Subjects and Topics */}
        <section className="form-card">
          <div className="card-header space-between">
            <div className="card-header-left">
              <span className="step-badge">2</span>
              <div>
                <h2>Syllabus & Weightage</h2>
                <p>Add subjects and assign difficulty (1 = easy, 5 = hard) and your current score percentage.</p>
              </div>
            </div>
            <button
              type="button"
              className="btn btn-primary btn-sm add-subject-top-btn"
              onClick={addSubject}
            >
              <Icon name="plus" /> Add Subject
            </button>
          </div>

          <div className="subjects-container">
            {subjects.map((subject, sIdx) => (
              <div key={subject.id} className="subject-box">
                <div className="subject-box-header">
                  <div className="subject-input-group">
                    <span className="subject-index-label">Subject #{sIdx + 1}</span>
                    <input
                      type="text"
                      className="subject-name-input"
                      placeholder="e.g. Data Structures & Algorithms"
                      value={subject.name}
                      onChange={(e) => handleSubjectNameChange(subject.id, e.target.value)}
                      required
                    />
                  </div>
                  {subjects.length > 1 && (
                    <button
                      type="button"
                      className="btn-remove-subject"
                      onClick={() => removeSubject(subject.id)}
                      title="Remove this subject"
                    >
                      <Icon name="trash" /> Remove Subject
                    </button>
                  )}
                </div>

                {/* Topics for this subject */}
                <div className="topics-subcontainer">
                  <div className="topics-subhead">
                    <span className="topics-label">Topics in this Subject</span>
                    <button
                      type="button"
                      className="btn-add-topic"
                      onClick={() => addTopic(subject.id)}
                    >
                      <Icon name="plus" /> Add Topic
                    </button>
                  </div>

                  <div className="topics-table-header">
                    <span className="col-name">Topic Name</span>
                    <span className="col-difficulty">Difficulty (1 - 5)</span>
                    <span className="col-score">Past Score (%)</span>
                    <span className="col-action">Action</span>
                  </div>

                  <div className="topics-list">
                    {subject.topics.map((topic) => (
                      <div key={topic.id} className="topic-row">
                        <div className="col-name">
                          <input
                            type="text"
                            placeholder="e.g. Dynamic Programming"
                            value={topic.name}
                            onChange={(e) =>
                              handleTopicChange(subject.id, topic.id, 'name', e.target.value)
                            }
                            required
                          />
                        </div>

                        <div className="col-difficulty">
                          <div className="difficulty-selector">
                            <select
                              value={topic.difficulty}
                              onChange={(e) =>
                                handleTopicChange(
                                  subject.id,
                                  topic.id,
                                  'difficulty',
                                  Number(e.target.value)
                                )
                              }
                            >
                              <option value="1">1 - Very Easy</option>
                              <option value="2">2 - Easy</option>
                              <option value="3">3 - Moderate</option>
                              <option value="4">4 - Hard</option>
                              <option value="5">5 - Very Hard</option>
                            </select>
                            <span className="difficulty-stars">
                              {'★'.repeat(topic.difficulty)}
                              {'☆'.repeat(5 - topic.difficulty)}
                            </span>
                          </div>
                        </div>

                        <div className="col-score">
                          <div className="score-input-wrapper">
                            <input
                              type="number"
                              min="0"
                              max="100"
                              value={topic.previousScore}
                              onChange={(e) =>
                                handleTopicChange(
                                  subject.id,
                                  topic.id,
                                  'previousScore',
                                  Math.min(100, Math.max(0, Number(e.target.value)))
                                )
                              }
                              required
                            />
                            <span className="score-unit">%</span>
                          </div>
                        </div>

                        <div className="col-action">
                          {subject.topics.length > 1 ? (
                            <button
                              type="button"
                              className="btn-remove-topic"
                              onClick={() => removeTopic(subject.id, topic.id)}
                              title="Delete topic"
                            >
                              ✕
                            </button>
                          ) : (
                            <span className="min-topic-hint">Req</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="add-subject-bottom">
            <button
              type="button"
              className="btn btn-outline"
              onClick={addSubject}
            >
              <Icon name="plus" /> Add Another Subject
            </button>
          </div>
        </section>

        {/* Submit Bar */}
        <div className="form-submit-bar">
          <p className="submit-hint">
            <Icon name="info" /> AI will balance high-difficulty and low-score topics earlier in your timeline.
          </p>
          <button
            type="submit"
            className="btn btn-primary btn-large generate-btn"
            disabled={submitting}
          >
            {submitting ? 'Generating Study Plan...' : 'Generate Study Plan'}
          </button>
        </div>
      </form>
    </div>
  );
}
