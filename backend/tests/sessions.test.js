/**
 * Session lifecycle tests.
 * No MongoDB connection is opened, so the API runs in Demo Mode (in-memory data).
 */
const request = require('supertest');
const app = require('../server');
const { getDemoSessions, getDemoStudyPlans } = require('../controllers/studyPlanController');

const sameDay = (a, b) => new Date(a).toDateString() === new Date(b).toDateString();

const minutesOnDay = (planId, day) =>
  getDemoSessions()
    .filter((s) => String(s.studyPlanId) === String(planId) && s.status !== 'missed' && sameDay(s.date, day))
    .reduce((sum, s) => sum + s.durationMinutes, 0);

describe('Demo Mode', () => {
  it('reports demoMode when MongoDB is not connected', async () => {
    const res = await request(app).get('/api/status');
    expect(res.status).toBe(200);
    expect(res.body.demoMode).toBe(true);
  });
});

describe('PATCH /api/sessions/:id/start, pause, resume, complete', () => {
  it('tracks time across start → pause → resume → complete', async () => {
    const id = 'demo_sess_6';

    let res = await request(app).patch(`/api/sessions/${id}/start`);
    expect(res.status).toBe(200);
    expect(res.body.session.status).toBe('in-progress');
    expect(res.body.session.lastStartedAt).toBeTruthy();

    res = await request(app).patch(`/api/sessions/${id}/pause`);
    expect(res.body.session.status).toBe('paused');
    expect(res.body.session.lastStartedAt).toBeNull();
    expect(res.body.session.timeSpentSeconds).toBeGreaterThanOrEqual(0);

    res = await request(app).patch(`/api/sessions/${id}/resume`);
    expect(res.body.session.status).toBe('in-progress');

    res = await request(app).patch(`/api/sessions/${id}/complete`);
    expect(res.body.session.status).toBe('completed');
    expect(res.body.session.completedAt).toBeTruthy();
  });
});

describe('PATCH /api/sessions/:id/miss', () => {
  it('marks the session missed and reschedules it to a later day within the daily limit', async () => {
    const original = getDemoSessions().find((s) => s._id === 'demo_sess_7');
    const plan = getDemoStudyPlans().find((p) => p._id === original.studyPlanId);

    const res = await request(app).patch('/api/sessions/demo_sess_7/miss');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.missedSession.status).toBe('missed');

    const moved = res.body.rescheduledSession;
    expect(moved.status).toBe('pending');
    expect(moved.rescheduledFrom).toBe('demo_sess_7');
    expect(moved.topic).toBe(original.topic);
    expect(new Date(moved.date).getTime()).toBeGreaterThan(new Date(original.date).getTime());
    expect(minutesOnDay(plan._id, moved.date)).toBeLessThanOrEqual(plan.dailyHours * 60);
  });

  it('can reschedule a second missed session in a row', async () => {
    const res = await request(app).patch('/api/sessions/demo_sess_8/miss');
    expect(res.status).toBe(200);
    expect(res.body.rescheduledSession.rescheduledFrom).toBe('demo_sess_8');
  });

  it('returns 404 for an unknown session', async () => {
    const res = await request(app).patch('/api/sessions/does_not_exist/miss');
    expect(res.status).toBe(404);
  });
});
