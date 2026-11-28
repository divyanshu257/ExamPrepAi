import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getStudyPlans, deleteStudyPlan } from '../services/api';
import { confirmDeletePlan } from '../utils/confirmDeletePlan';
import Icon from './Icon';
import './PlanList.css';

/** Existing study plans, with open and delete actions. Hidden when there are none. */
export default function PlanList() {
  const [plans, setPlans] = useState([]);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getStudyPlans()
      .then((res) => setPlans(res.data?.studyPlans || []))
      .catch(() => setError('Could not load your existing study plans.'));
  }, []);

  const handleDelete = async (plan) => {
    if (!confirmDeletePlan(plan.examName)) return;
    try {
      setDeletingId(plan._id);
      setError('');
      await deleteStudyPlan(plan._id);
      setPlans((current) => current.filter((p) => p._id !== plan._id));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete the study plan.');
    } finally {
      setDeletingId(null);
    }
  };

  if (plans.length === 0 && !error) return null;

  return (
    <section className="plan-list-card">
      <h2 className="plan-list-title">Your study plans</h2>
      {error && <p className="plan-list-error" role="alert">{error}</p>}
      <ul className="plan-list">
        {plans.map((plan) => {
          const sessions = plan.sessions || [];
          const done = sessions.filter((s) => s.status === 'completed').length;
          return (
            <li key={plan._id} className="plan-list-row">
              <div className="plan-list-info">
                <span className="plan-list-name">{plan.examName}</span>
                <span className="plan-list-meta">
                  Exam {new Date(plan.examDate).toLocaleDateString()} · {done}/{sessions.length} sessions done
                </span>
              </div>
              <div className="plan-list-actions">
                <Link to={`/plan/${plan._id}`} className="btn btn-outline btn-sm">Open</Link>
                <button
                  type="button"
                  className="btn btn-delete btn-sm"
                  onClick={() => handleDelete(plan)}
                  disabled={deletingId !== null}
                  aria-label={`Delete study plan ${plan.examName}`}
                >
                  <Icon name="trash" />
                  {deletingId === plan._id ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
