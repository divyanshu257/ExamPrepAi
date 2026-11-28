/**
 * Analytics tests, run in India Standard Time (UTC+5:30) to catch UTC date shifts.
 */
process.env.TZ = 'Asia/Kolkata';

const request = require('supertest');
const app = require('../server');

const todayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

describe('GET /api/analytics daily study hours', () => {
  it('ends the 7-day chart on today (local date, not UTC)', async () => {
    const res = await request(app).get('/api/analytics');
    expect(res.status).toBe(200);
    const days = res.body.dailyStudyHours;
    expect(days).toHaveLength(7);
    expect(days[6].date).toBe(todayKey());
  });

  it("counts a session completed today in today's actual hours", async () => {
    const before = (await request(app).get('/api/analytics')).body.dailyStudyHours[6].actualHours;

    // demo_sess_6 is a pending 120-minute session scheduled for today
    await request(app).patch('/api/sessions/demo_sess_6/complete');

    const after = (await request(app).get('/api/analytics')).body.dailyStudyHours[6];
    expect(after.actualHours).toBeGreaterThan(before);
    expect(after.completedCount).toBeGreaterThan(0);
  });

  it("puts today's scheduled sessions in today's planned hours", async () => {
    const res = await request(app).get('/api/analytics');
    expect(res.body.dailyStudyHours[6].plannedHours).toBeGreaterThan(0);
  });
});

describe('GET /api/dashboard', () => {
  it("lists today's sessions using the local date", async () => {
    const res = await request(app).get('/api/dashboard');
    expect(res.status).toBe(200);
    expect(res.body.todaySessions.length).toBeGreaterThan(0);
  });
});
