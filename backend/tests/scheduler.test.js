/**
 * Study plan scheduling algorithm tests (Demo Mode, no MongoDB needed).
 */
const request = require('supertest');
const app = require('../server');

const daysFromNow = (n) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
};

const minutesPerDay = (sessions) => {
  const m = {};
  sessions.forEach((s) => {
    const k = new Date(s.date).toDateString();
    m[k] = (m[k] || 0) + s.durationMinutes;
  });
  return m;
};

const topic = (name, difficulty, previousScore) => ({ name, difficulty, previousScore });

describe('POST /api/study-plans scheduling', () => {
  it('puts the hardest / weakest topic first', async () => {
    const res = await request(app)
      .post('/api/study-plans')
      .send({
        examName: 'Order test',
        examDate: daysFromNow(14),
        dailyHours: 4,
        subjects: [
          { name: 'Java', topics: [topic('Easy OOP', 1, 90)] },
          { name: 'DSA', topics: [topic('Dynamic Programming', 5, 20)] }
        ]
      });

    expect(res.status).toBe(201);
    expect(res.body.sessions[0].topic).toMatch(/^Dynamic Programming/);
  });

  it('never exceeds daily hours, even when the exam is very close', async () => {
    const res = await request(app)
      .post('/api/study-plans')
      .send({
        examName: 'Tight plan',
        examDate: daysFromNow(2),
        dailyHours: 2,
        subjects: [
          { name: 'DSA', topics: ['a', 'b', 'c', 'd'].map((n) => topic(n, 5, 10)) }
        ]
      });

    expect(res.status).toBe(201);
    Object.values(minutesPerDay(res.body.sessions)).forEach((mins) => {
      expect(mins).toBeLessThanOrEqual(120);
    });
    // All four topics still get study time after proportional shrinking
    const topics = new Set(res.body.sessions.map((s) => s.topic.replace(/ - Part \d+$/, '')));
    expect(topics.size).toBe(4);
  });

  it('schedules nothing on or after the exam day', async () => {
    const examDate = daysFromNow(3);
    const res = await request(app)
      .post('/api/study-plans')
      .send({
        examName: 'Window test',
        examDate,
        dailyHours: 3,
        subjects: [{ name: 'OS', topics: ['p', 'q', 'r', 's', 't'].map((n) => topic(n, 4, 40)) }]
      });

    const examDay = new Date(examDate);
    examDay.setHours(0, 0, 0, 0);
    res.body.sessions.forEach((s) => {
      expect(new Date(s.date).getTime()).toBeLessThan(examDay.getTime());
    });
  });

  it('warns when topics cannot all be scheduled', async () => {
    const res = await request(app)
      .post('/api/study-plans')
      .send({
        examName: 'Overloaded',
        examDate: daysFromNow(1),
        dailyHours: 1,
        subjects: [{ name: 'DBMS', topics: Array.from({ length: 8 }, (_, i) => topic(`t${i}`, 3, 50)) }]
      });

    expect(res.status).toBe(201);
    expect(res.body.warning).toBeTruthy();
    expect(res.body.unscheduledTopics.length).toBeGreaterThan(0);
    Object.values(minutesPerDay(res.body.sessions)).forEach((mins) => {
      expect(mins).toBeLessThanOrEqual(60);
    });
  });
});
