/**
 * Authentication & per-user data isolation tests.
 * These need a real MongoDB (accounts are not available in Demo Mode). They use a
 * separate database, examprepai_test, which is wiped before and after the run.
 * If MongoDB is not running the whole suite is skipped.
 */
process.env.JWT_SECRET = 'test-secret-for-jest';

const mongoose = require('mongoose');
const request = require('supertest');
const app = require('../server');

const TEST_URI = process.env.MONGO_TEST_URI || 'mongodb://127.0.0.1:27017/examprepai_test';

let connected = false;

beforeAll(async () => {
  try {
    await mongoose.connect(TEST_URI, { serverSelectionTimeoutMS: 2000 });
    await mongoose.connection.dropDatabase();
    await mongoose.model('User').init(); // build the unique email index
    connected = true;
  } catch (err) {
    console.warn(`Skipping auth tests: MongoDB not reachable at ${TEST_URI}`);
  }
});

afterAll(async () => {
  if (connected) {
    await mongoose.connection.dropDatabase();
  }
  await mongoose.disconnect();
});

// Runs the test only when MongoDB is available
const dbIt = (name, fn) =>
  it(name, async () => {
    if (!connected) return;
    await fn();
  });

const daysFromNow = (n) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
};

const registerUser = async (name, email) => {
  const res = await request(app).post('/api/auth/register').send({ name, email, password: 'secret123' });
  return res.body.token;
};

const createPlan = (token, examName) =>
  request(app)
    .post('/api/study-plans')
    .set('Authorization', `Bearer ${token}`)
    .send({
      examName,
      examDate: daysFromNow(10),
      dailyHours: 3,
      subjects: [{ name: 'DSA', topics: [{ name: 'Dynamic Programming', difficulty: 5, previousScore: 30 }] }]
    });

describe('Auth: register / login / me', () => {
  dbIt('blocks API routes without a token', async () => {
    const res = await request(app).get('/api/study-plans');
    expect(res.status).toBe(401);
  });

  dbIt('keeps /api/status public', async () => {
    const res = await request(app).get('/api/status');
    expect(res.status).toBe(200);
  });

  dbIt('rejects an invalid email and a short password', async () => {
    let res = await request(app).post('/api/auth/register').send({ name: 'A', email: 'not-an-email', password: 'secret123' });
    expect(res.status).toBe(400);
    res = await request(app).post('/api/auth/register').send({ name: 'A', email: 'a@test.com', password: '123' });
    expect(res.status).toBe(400);
  });

  dbIt('registers, refuses a duplicate email, and never returns the password', async () => {
    let res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Rahul', email: 'Rahul@Test.com', password: 'secret123' });
    expect(res.status).toBe(201);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user.email).toBe('rahul@test.com');
    expect(res.body.user.passwordHash).toBeUndefined();

    res = await request(app).post('/api/auth/register').send({ name: 'Copy', email: 'rahul@test.com', password: 'secret123' });
    expect(res.status).toBe(409);
  });

  dbIt('logs in with the right password only', async () => {
    let res = await request(app).post('/api/auth/login').send({ email: 'rahul@test.com', password: 'wrong-pass' });
    expect(res.status).toBe(401);

    res = await request(app).post('/api/auth/login').send({ email: 'RAHUL@test.com', password: 'secret123' });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeTruthy();

    const me = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${res.body.token}`);
    expect(me.status).toBe(200);
    expect(me.body.user.name).toBe('Rahul');
  });

  dbIt('rejects a tampered token', async () => {
    const res = await request(app).get('/api/study-plans').set('Authorization', 'Bearer abc.def.ghi');
    expect(res.status).toBe(401);
  });
});

describe('Each user only sees their own data', () => {
  let tokenA;
  let tokenB;
  let planA;

  beforeAll(async () => {
    if (!connected) return;
    tokenA = await registerUser('Student A', 'a@test.com');
    tokenB = await registerUser('Student B', 'b@test.com');
    planA = (await createPlan(tokenA, 'A Exam')).body;
  });

  dbIt('lists only my plans', async () => {
    const resA = await request(app).get('/api/study-plans').set('Authorization', `Bearer ${tokenA}`);
    const resB = await request(app).get('/api/study-plans').set('Authorization', `Bearer ${tokenB}`);
    expect(resA.body.studyPlans.map((p) => p.examName)).toEqual(['A Exam']);
    expect(resB.body.studyPlans).toHaveLength(0);
  });

  dbIt("cannot open or change another user's plan or session", async () => {
    const planId = planA.studyPlan._id;
    const sessionId = planA.sessions[0]._id;
    const auth = { Authorization: `Bearer ${tokenB}` };

    expect((await request(app).get(`/api/study-plans/${planId}`).set(auth)).status).toBe(404);
    expect((await request(app).post(`/api/study-plans/${planId}/reschedule`).set(auth)).status).toBe(404);
    expect((await request(app).get(`/api/sessions/${sessionId}`).set(auth)).status).toBe(404);
    expect((await request(app).patch(`/api/sessions/${sessionId}/start`).set(auth)).status).toBe(404);
    expect((await request(app).patch(`/api/sessions/${sessionId}/miss`).set(auth)).status).toBe(404);
    expect((await request(app).patch(`/api/sessions/${sessionId}/notes`).set(auth).send({ notes: 'x' })).status).toBe(404);

    // The owner still can
    const own = await request(app).patch(`/api/sessions/${sessionId}/start`).set('Authorization', `Bearer ${tokenA}`);
    expect(own.status).toBe(200);
  });

  dbIt('only lets the owner delete a plan, and removes its sessions too', async () => {
    const plan = (await createPlan(tokenA, 'Temp Exam')).body.studyPlan;
    const asA = { Authorization: `Bearer ${tokenA}` };
    const asB = { Authorization: `Bearer ${tokenB}` };
    const Session = mongoose.model('Session');

    expect((await request(app).delete(`/api/study-plans/${plan._id}`).set(asB)).status).toBe(404);
    expect((await request(app).delete(`/api/study-plans/${plan._id}`)).status).toBe(401);
    expect(await Session.countDocuments({ studyPlanId: plan._id })).toBeGreaterThan(0);

    const res = await request(app).delete(`/api/study-plans/${plan._id}`).set(asA);
    expect(res.status).toBe(200);
    expect(await Session.countDocuments({ studyPlanId: plan._id })).toBe(0);

    const list = await request(app).get('/api/study-plans').set(asA);
    expect(list.body.studyPlans.map((p) => p.examName)).toEqual(['A Exam']);
    expect((await request(app).delete(`/api/study-plans/${plan._id}`).set(asA)).status).toBe(404);
  });

  dbIt('keeps dashboard, analytics and quiz history separate', async () => {
    await request(app)
      .post('/api/quizzes/submit')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ subject: 'Java', answers: [{ questionId: 'java-1', selectedAnswer: 'A' }] });

    const dashA = await request(app).get('/api/dashboard').set('Authorization', `Bearer ${tokenA}`);
    const dashB = await request(app).get('/api/dashboard').set('Authorization', `Bearer ${tokenB}`);
    expect(dashA.body.examName).toBe('A Exam');
    expect(dashB.body.examName).toBeNull();

    const anaB = await request(app).get('/api/analytics').set('Authorization', `Bearer ${tokenB}`);
    expect(anaB.body.totalSessions).toBe(0);

    const quizA = await request(app).get('/api/quizzes/results').set('Authorization', `Bearer ${tokenA}`);
    const quizB = await request(app).get('/api/quizzes/results').set('Authorization', `Bearer ${tokenB}`);
    expect(quizA.body.count).toBe(1);
    expect(quizB.body.count).toBe(0);
  });
});
