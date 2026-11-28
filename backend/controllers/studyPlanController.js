const mongoose = require('mongoose');
const StudyPlan = require('../models/StudyPlan');
const Session = require('../models/Session');
const QuizResult = require('../models/QuizResult');
const { getIsDemoMode } = require('../config/db');
const { ownedBy } = require('../middleware/auth');
const { getStudyMaterialForTopic } = require('../data/studyMaterials');
const { getQuestionsForTopic } = require('../data/topicQuestions');
const syllabusTemplates = require('../data/syllabusTemplates');

// In-memory demo store to retain state during demo mode execution
let demoStudyPlans = [];
let demoSessions = [];

// Initialize sample data for Demo Mode
const initDemoData = () => {
  const today = new Date();
  const examDate = new Date();
  examDate.setDate(today.getDate() + 30);

  const samplePlanId = 'demo_plan_001';

  demoStudyPlans = [
    {
      _id: samplePlanId,
      examName: 'Core Computer Science Final Exam',
      examDate: examDate,
      dailyHours: 4,
      createdAt: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000),
      subjects: [
        {
          name: 'Java',
          topics: [
            { name: 'Collections & HashMaps', difficulty: 4, previousScore: 40 },
            { name: 'Multithreading & Concurrency', difficulty: 5, previousScore: 35 },
            { name: 'OOP & Polymorphism', difficulty: 2, previousScore: 75 }
          ]
        },
        {
          name: 'DSA',
          topics: [
            { name: 'Dynamic Programming & Knapsack', difficulty: 5, previousScore: 30 },
            { name: 'Graph Algorithms & Dijkstra', difficulty: 4, previousScore: 50 },
            { name: 'Trees & Heaps', difficulty: 3, previousScore: 65 }
          ]
        },
        {
          name: 'DBMS',
          topics: [
            { name: 'Normalization & BCNF', difficulty: 4, previousScore: 45 },
            { name: 'Transactions & 2PL', difficulty: 4, previousScore: 55 },
            { name: 'Indexing & B+ Trees', difficulty: 3, previousScore: 60 }
          ]
        },
        {
          name: 'Operating Systems',
          topics: [
            { name: 'Virtual Memory & Paging', difficulty: 4, previousScore: 40 },
            { name: 'Deadlocks & Coffman Conditions', difficulty: 3, previousScore: 70 },
            { name: 'CPU Scheduling Algorithms', difficulty: 2, previousScore: 80 }
          ]
        }
      ]
    }
  ];

  // Generate 20 demo sessions spanning past, today, and future
  demoSessions = [
    // Completed past sessions
    {
      _id: 'demo_sess_1',
      studyPlanId: samplePlanId,
      date: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000),
      subject: 'DSA',
      topic: 'Dynamic Programming & Knapsack (Part 1)',
      difficulty: 5,
      durationMinutes: 120,
      status: 'completed',
      rescheduledFrom: null,
      createdAt: today
    },
    {
      _id: 'demo_sess_2',
      studyPlanId: samplePlanId,
      date: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000),
      subject: 'Java',
      topic: 'Multithreading & Concurrency',
      difficulty: 5,
      durationMinutes: 120,
      status: 'completed',
      rescheduledFrom: null,
      createdAt: today
    },
    {
      _id: 'demo_sess_3',
      studyPlanId: samplePlanId,
      date: new Date(today.getTime() - 1 * 24 * 60 * 60 * 1000),
      subject: 'DBMS',
      topic: 'Normalization & BCNF',
      difficulty: 4,
      durationMinutes: 90,
      status: 'completed',
      rescheduledFrom: null,
      createdAt: today
    },
    {
      _id: 'demo_sess_4',
      studyPlanId: samplePlanId,
      date: new Date(today.getTime() - 1 * 24 * 60 * 60 * 1000),
      subject: 'Operating Systems',
      topic: 'Virtual Memory & Paging',
      difficulty: 4,
      durationMinutes: 90,
      status: 'completed',
      rescheduledFrom: null,
      createdAt: today
    },
    // Today's sessions
    {
      _id: 'demo_sess_5',
      studyPlanId: samplePlanId,
      date: new Date(today),
      subject: 'DSA',
      topic: 'Graph Algorithms & Dijkstra',
      difficulty: 4,
      durationMinutes: 120,
      status: 'in-progress',
      rescheduledFrom: null,
      createdAt: today
    },
    {
      _id: 'demo_sess_6',
      studyPlanId: samplePlanId,
      date: new Date(today),
      subject: 'Java',
      topic: 'Collections & HashMaps',
      difficulty: 4,
      durationMinutes: 120,
      status: 'pending',
      rescheduledFrom: null,
      createdAt: today
    },
    // Upcoming sessions
    {
      _id: 'demo_sess_7',
      studyPlanId: samplePlanId,
      date: new Date(today.getTime() + 1 * 24 * 60 * 60 * 1000),
      subject: 'DBMS',
      topic: 'Transactions & 2PL',
      difficulty: 4,
      durationMinutes: 90,
      status: 'pending',
      rescheduledFrom: null,
      createdAt: today
    },
    {
      _id: 'demo_sess_8',
      studyPlanId: samplePlanId,
      date: new Date(today.getTime() + 1 * 24 * 60 * 60 * 1000),
      subject: 'Operating Systems',
      topic: 'Deadlocks & Coffman Conditions',
      difficulty: 3,
      durationMinutes: 90,
      status: 'pending',
      rescheduledFrom: null,
      createdAt: today
    },
    {
      _id: 'demo_sess_9',
      studyPlanId: samplePlanId,
      date: new Date(today.getTime() + 2 * 24 * 60 * 60 * 1000),
      subject: 'DSA',
      topic: 'Trees & Heaps',
      difficulty: 3,
      durationMinutes: 120,
      status: 'pending',
      rescheduledFrom: null,
      createdAt: today
    },
    {
      _id: 'demo_sess_10',
      studyPlanId: samplePlanId,
      date: new Date(today.getTime() + 2 * 24 * 60 * 60 * 1000),
      subject: 'Java',
      topic: 'OOP & Polymorphism',
      difficulty: 2,
      durationMinutes: 60,
      status: 'pending',
      rescheduledFrom: null,
      createdAt: today
    }
  ];
};

initDemoData();

/**
 * Check if demo mode is active
 */
const isDemo = () => {
  return getIsDemoMode() || !mongoose.connection || mongoose.connection.readyState !== 1;
};

/**
 * Controller: createStudyPlan
 * Runs the AI scheduling algorithm:
 * a) Calculate days until exam.
 * b) For each topic, compute weight = difficulty * (100 - previousScore) / 100.
 * c) Sort all topics by weight descending.
 * d) Calculate total weight, assign each topic durationMinutes proportional to weight.
 * e) Distribute topics across days, filling each day up to dailyHours * 60 minutes.
 * f) Save StudyPlan and Session documents.
 * g) In demo mode: return generated plan WITHOUT saving to DB, with demoMode flag.
 */
const createStudyPlan = async (req, res) => {
  try {
    const { examName, examDate, subjects } = req.body;

    // Validate inputs
    if (!examName || !examDate || !subjects || !Array.isArray(subjects) || subjects.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide examName, examDate, and at least one subject with topics.'
      });
    }

    const rawHours = req.body.dailyHours || req.body.dailyStudyHours;
    const hoursPerDay = Number(rawHours) > 0 ? Number(rawHours) : 4;
    // Whole 15-minute blocks so every session length is a multiple of 15
    const dailyMinutes = Math.max(15, Math.floor((hoursPerDay * 60) / 15) * 15);

    // a) Calculate days until exam
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const targetDate = new Date(examDate);
    targetDate.setHours(0, 0, 0, 0);

    const diffMs = targetDate.getTime() - today.getTime();
    let daysUntilExam = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
    if (isNaN(daysUntilExam) || daysUntilExam <= 0) {
      daysUntilExam = 1;
    }

    // b) Compute topic weights
    const topicsList = [];
    subjects.forEach((subj) => {
      if (subj.topics && Array.isArray(subj.topics)) {
        subj.topics.forEach((top) => {
          const diff = Number(top.difficulty) || 3;
          const score = top.previousScore !== undefined ? Number(top.previousScore) : 50;
          // Weight formula: difficulty * (100 - previousScore) / 100
          let weight = (diff * (100 - score)) / 100;
          if (weight <= 0) weight = 0.5;

          topicsList.push({
            subject: subj.name,
            topic: top.name,
            difficulty: diff,
            previousScore: score,
            weight
          });
        });
      }
    });

    if (topicsList.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'At least one topic must be specified under subjects.'
      });
    }

    // c) Sort all topics by weight descending (hardest / weakest topics first)
    topicsList.sort((a, b) => b.weight - a.weight);

    // d) Duration assignment based on difficulty & weakness:
    // High difficulty (5) & low score => ~120 - 180 mins
    // Medium difficulty (3) & average score => ~60 - 90 mins
    // Low difficulty (1-2) & high score => ~45 - 60 mins
    topicsList.forEach((item) => {
      const rawDuration = (30 + item.difficulty * 15) * (1 + (100 - item.previousScore) / 100);
      const duration = Math.max(45, Math.min(180, Math.round(rawDuration / 15) * 15));
      item.assignedMinutes = duration;
    });

    // If the syllabus needs more time than is left before the exam, shrink every
    // topic proportionally so the plan still fits (weakest topics keep the most time).
    const totalCapacity = daysUntilExam * dailyMinutes;
    const totalNeeded = topicsList.reduce((sum, item) => sum + item.assignedMinutes, 0);
    if (totalNeeded > totalCapacity) {
      const scale = totalCapacity / totalNeeded;
      topicsList.forEach((item) => {
        item.assignedMinutes = Math.max(15, Math.floor((item.assignedMinutes * scale) / 15) * 15);
      });
    }

    const buildSession = (item, dayOffset, topicLabel, minutes) => {
      const sessionDate = new Date(today);
      sessionDate.setDate(today.getDate() + dayOffset);
      return {
        date: sessionDate,
        subject: item.subject,
        topic: topicLabel,
        difficulty: item.difficulty,
        durationMinutes: minutes,
        status: 'pending',
        rescheduledFrom: null,
        studyMaterial: getStudyMaterialForTopic(item.topic, item.subject),
        practiceQuestions: getQuestionsForTopic(item.topic, item.subject),
        studentNotes: ''
      };
    };

    // e) Distribute topics across days (before exam day), never exceeding dailyHours.
    // A topic that doesn't fit in what's left of a day is split into parts.
    const generatedSessions = [];
    const unscheduledTopics = [];
    let currentDayOffset = 0;
    let dayRemainingMinutes = dailyMinutes;

    for (const item of topicsList) {
      let minutesLeft = item.assignedMinutes;
      const pieces = [];

      while (minutesLeft > 0 && currentDayOffset < daysUntilExam) {
        const isLastDay = currentDayOffset === daysUntilExam - 1;
        // Move to the next day if today is full, or would only hold a tiny fragment
        if (dayRemainingMinutes < 15 || (minutesLeft > dayRemainingMinutes && dayRemainingMinutes < 30 && !isLastDay)) {
          currentDayOffset++;
          dayRemainingMinutes = dailyMinutes;
          continue;
        }
        const chunk = Math.min(minutesLeft, dayRemainingMinutes);
        pieces.push({ dayOffset: currentDayOffset, minutes: chunk });
        minutesLeft -= chunk;
        dayRemainingMinutes -= chunk;
      }

      pieces.forEach((p, idx) => {
        const label = pieces.length > 1 ? `${item.topic} - Part ${idx + 1}` : item.topic;
        generatedSessions.push(buildSession(item, p.dayOffset, label, p.minutes));
      });

      if (minutesLeft > 0) {
        unscheduledTopics.push({ subject: item.subject, topic: item.topic, minutesNotScheduled: minutesLeft });
      }
    }

    const scheduleWarning = unscheduledTopics.length > 0
      ? `Not enough study time before the exam: ${unscheduledTopics.length} topic(s) could not be fully scheduled. Increase daily hours or move the exam date.`
      : null;

    // g) Check Demo Mode vs Database Mode
    if (isDemo()) {
      const mockPlanId = 'demo_plan_' + Date.now();
      const demoPlan = {
        _id: mockPlanId,
        examName,
        examDate: targetDate,
        subjects,
        dailyHours: hoursPerDay,
        createdAt: new Date()
      };

      const demoSessionsWithId = generatedSessions.map((s, idx) => ({
        _id: `demo_sess_${Date.now()}_${idx}`,
        studyPlanId: mockPlanId,
        ...s,
        createdAt: new Date()
      }));

      // Store in memory for immediate use in demo mode
      demoStudyPlans.unshift(demoPlan);
      demoSessions = [...demoSessionsWithId, ...demoSessions];

      return res.status(201).json({
        success: true,
        demoMode: true,
        message: 'Study plan generated in Demo Mode (MongoDB offline). Not persisted to DB.',
        warning: scheduleWarning,
        unscheduledTopics,
        studyPlan: demoPlan,
        sessions: demoSessionsWithId
      });
    }

    // f) Save StudyPlan and Session documents in MongoDB
    const newPlan = new StudyPlan({
      examName,
      examDate: targetDate,
      subjects,
      dailyHours: hoursPerDay,
      userId: req.user ? req.user.id : null
    });
    const savedPlan = await newPlan.save();

    const sessionDocs = generatedSessions.map((s) => ({
      ...s,
      studyPlanId: savedPlan._id,
      userId: savedPlan.userId
    }));
    const savedSessions = await Session.insertMany(sessionDocs);

    return res.status(201).json({
      success: true,
      demoMode: false,
      warning: scheduleWarning,
      unscheduledTopics,
      studyPlan: savedPlan,
      sessions: savedSessions
    });
  } catch (error) {
    console.error('Error in createStudyPlan:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to create study plan',
      error: error.message
    });
  }
};

/**
 * Controller: getStudyPlans
 * Returns all study plans. In demo mode, returns sample data.
 */
const getStudyPlans = async (req, res) => {
  try {
    if (isDemo()) {
      const plansWithSessions = demoStudyPlans.map((p) => ({
        ...p,
        sessions: demoSessions.filter((s) => String(s.studyPlanId) === String(p._id))
      }));

      return res.status(200).json({
        success: true,
        demoMode: true,
        count: plansWithSessions.length,
        studyPlans: plansWithSessions
      });
    }

    const plans = await StudyPlan.find(ownedBy(req)).sort({ createdAt: -1 }).lean();
    const plansWithSessions = await Promise.all(
      plans.map(async (p) => {
        const planSessions = await Session.find({ studyPlanId: p._id }).lean();
        return {
          ...p,
          sessions: planSessions
        };
      })
    );

    return res.status(200).json({
      success: true,
      demoMode: false,
      count: plansWithSessions.length,
      studyPlans: plansWithSessions
    });
  } catch (error) {
    console.error('Error in getStudyPlans:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve study plans',
      error: error.message
    });
  }
};

/**
 * Controller: deleteStudyPlan
 * Deletes a study plan and its sessions. Quiz results are kept as the student's history.
 */
const deleteStudyPlan = async (req, res) => {
  try {
    const { id } = req.params;

    if (isDemo()) {
      const index = demoStudyPlans.findIndex((p) => String(p._id) === String(id));
      if (index === -1) {
        return res.status(404).json({ success: false, demoMode: true, message: 'Study plan not found' });
      }
      // splice keeps the same array, which other controllers hold a reference to
      demoStudyPlans.splice(index, 1);
      const before = demoSessions.length;
      demoSessions = demoSessions.filter((s) => String(s.studyPlanId) !== String(id));
      return res.status(200).json({
        success: true,
        demoMode: true,
        deletedSessions: before - demoSessions.length
      });
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid study plan ID format' });
    }

    // ownedBy() makes sure a user can only delete their own plan
    const plan = await StudyPlan.findOne({ _id: id, ...ownedBy(req) });
    if (!plan) {
      return res.status(404).json({ success: false, message: 'Study plan not found' });
    }

    // Sessions first: if this fails, the plan is still listed and delete can be retried
    const { deletedCount } = await Session.deleteMany({ studyPlanId: plan._id });
    await plan.deleteOne();

    return res.status(200).json({ success: true, demoMode: false, deletedSessions: deletedCount });
  } catch (error) {
    console.error('Error in deleteStudyPlan:', error);
    return res.status(500).json({ success: false, message: 'Failed to delete study plan' });
  }
};

/**
 * Controller: getStudyPlanById
 * Returns study plan + its associated sessions. In demo mode, returns sample data.
 */
const getStudyPlanById = async (req, res) => {
  try {
    const { id } = req.params;

    if (isDemo()) {
      const plan = demoStudyPlans.find((p) => String(p._id) === String(id)) || demoStudyPlans[0];
      if (!plan) {
        return res.status(404).json({
          success: false,
          demoMode: true,
          message: 'Study plan not found in demo data'
        });
      }

      const { autoRescheduleOverdueSessions } = require('./sessionController');
      const reschedResult = await autoRescheduleOverdueSessions(plan._id);
      const sessions = demoSessions
        .filter((s) => String(s.studyPlanId) === String(plan._id))
        .sort((a, b) => new Date(a.date) - new Date(b.date));
      return res.status(200).json({
        success: true,
        demoMode: true,
        autoRescheduledCount: reschedResult.rescheduledCount || 0,
        studyPlan: plan,
        sessions
      });
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid study plan ID format'
      });
    }

    const plan = await StudyPlan.findOne({ _id: id, ...ownedBy(req) });
    if (!plan) {
      return res.status(404).json({
        success: false,
        message: 'Study plan not found'
      });
    }

    const { autoRescheduleOverdueSessions } = require('./sessionController');
    const reschedResult = await autoRescheduleOverdueSessions(plan._id);

    const sessions = await Session.find({ studyPlanId: id }).sort({ date: 1 });

    return res.status(200).json({
      success: true,
      demoMode: false,
      autoRescheduledCount: reschedResult.rescheduledCount || 0,
      studyPlan: plan,
      sessions
    });
  } catch (error) {
    console.error('Error in getStudyPlanById:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve study plan details',
      error: error.message
    });
  }
};

/**
 * Helper: Compute real analytics (daily/weekly study hours, weak topics, quiz accuracy)
 * uniformly from MongoDB documents or Demo arrays.
 */
/**
 * Helper: YYYY-MM-DD key in the server's local timezone.
 * toISOString() converts to UTC, which shifts dates by a day for IST (UTC+5:30).
 */
const localDateKey = (value) => {
  const d = new Date(value);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
};

const computeAnalytics = (plans, sessions, quizResults) => {
  const now = new Date();
  const todayStart = new Date(now);
  todayStart.setHours(0, 0, 0, 0);

  // Build 7-day rolling window (last 6 days + today)
  const dailyMap = new Map();
  const dailyStudyHours = [];
  for (let offset = -6; offset <= 0; offset++) {
    const d = new Date(todayStart);
    d.setDate(todayStart.getDate() + offset);
    const key = localDateKey(d);
    const entry = {
      date: key,
      dayLabel: d.toLocaleDateString(undefined, { weekday: 'short' }),
      plannedHours: 0,
      actualHours: 0,
      completedCount: 0
    };
    dailyMap.set(key, entry);
    dailyStudyHours.push(entry);
  }

  let totalSessions = 0;
  let completedSessions = 0;
  let inProgressSessions = 0;
  let pausedSessions = 0;
  let missedSessions = 0;
  let pendingSessions = 0;
  let totalTimeSpentSeconds = 0;
  let weeklyActualSeconds = 0;
  let weeklyPlannedMinutes = 0;

  const topicMissCount = new Map();

  sessions.forEach((s) => {
    totalSessions++;
    const st = s.status || 'pending';
    if (st === 'completed') completedSessions++;
    else if (st === 'in-progress') inProgressSessions++;
    else if (st === 'paused') pausedSessions++;
    else if (st === 'missed') {
      missedSessions++;
      const mKey = `${s.subject}::${s.topic}`;
      topicMissCount.set(mKey, (topicMissCount.get(mKey) || 0) + 1);
    } else pendingSessions++;

    const spent = s.timeSpentSeconds || 0;
    totalTimeSpentSeconds += spent;

    // Planned hours belong to the day the session was scheduled for
    if (s.date && st !== 'missed') {
      const plannedBucket = dailyMap.get(localDateKey(s.date));
      if (plannedBucket) {
        plannedBucket.plannedHours = Number((plannedBucket.plannedHours + (s.durationMinutes || 0) / 60).toFixed(2));
        weeklyPlannedMinutes += s.durationMinutes || 0;
      }
    }

    // Actual hours belong to the day the work was done (completion day, else scheduled day)
    const actualRef = s.completedAt || s.date;
    if (actualRef) {
      const actualBucket = dailyMap.get(localDateKey(actualRef));
      if (actualBucket) {
        const effectiveSeconds = spent > 0 ? spent : st === 'completed' ? (s.durationMinutes || 0) * 60 : 0;
        actualBucket.actualHours = Number((actualBucket.actualHours + effectiveSeconds / 3600).toFixed(2));
        weeklyActualSeconds += effectiveSeconds;
        if (st === 'completed') actualBucket.completedCount++;
      }
    }
  });

  const syllabusCompletionPercentage =
    totalSessions > 0 ? Math.round((completedSessions / totalSessions) * 100) : 0;

  // Quiz accuracy & weak topics
  const totalQuizzes = quizResults.length;
  const quizPcts = quizResults.map((q) =>
    q.totalQuestions > 0 ? Math.round((q.score / q.totalQuestions) * 100) : 0
  );
  const avgQuizAccuracy =
    totalQuizzes > 0 ? Math.round(quizPcts.reduce((a, b) => a + b, 0) / totalQuizzes) : 0;

  const weakTopicMap = new Map();

  // From low quiz scores (< 70%)
  quizResults.forEach((q) => {
    const pct = q.totalQuestions > 0 ? Math.round((q.score / q.totalQuestions) * 100) : 0;
    if (pct < 70) {
      const label = q.topic && q.topic !== 'General' ? q.topic : q.subject;
      const key = `${q.subject}::${label}`;
      weakTopicMap.set(key, {
        subject: q.subject,
        topic: label,
        reason: `Quiz accuracy ${pct}%`,
        quizScorePct: pct,
        severity: pct < 50 ? 'high' : 'medium'
      });
    }
  });

  // From missed sessions or high-difficulty pending topics
  sessions.forEach((s) => {
    if (s.status === 'missed' || ((s.difficulty || 3) >= 4 && s.status !== 'completed')) {
      const key = `${s.subject}::${s.topic}`;
      if (!weakTopicMap.has(key)) {
        const misses = topicMissCount.get(key) || 0;
        weakTopicMap.set(key, {
          subject: s.subject,
          topic: s.topic,
          reason: misses > 0 ? `Missed ${misses} session(s)` : `High difficulty (${s.difficulty}/5)`,
          quizScorePct: null,
          severity: misses > 0 || s.difficulty === 5 ? 'high' : 'medium'
        });
      }
    }
  });

  return {
    totalPlans: plans.length,
    totalSessions,
    completedSessions,
    inProgressSessions,
    pausedSessions,
    missedSessions,
    pendingSessions,
    syllabusCompletionPercentage,
    totalHoursLogged: Number((totalTimeSpentSeconds / 3600).toFixed(2)),
    weeklyStudyHours: {
      actualHours: Number((weeklyActualSeconds / 3600).toFixed(2)),
      plannedHours: Number((weeklyPlannedMinutes / 60).toFixed(2))
    },
    dailyStudyHours,
    quizStats: {
      totalQuizzes,
      avgAccuracy: avgQuizAccuracy,
      recentQuizzes: quizResults.slice(0, 5)
    },
    weakTopics: Array.from(weakTopicMap.values()).slice(0, 8)
  };
};

/**
 * Controller: getDashboardData
 * Returns exam date, real session/time stats, today's & upcoming sessions, recent quizzes & daily chart.
 */
const getDashboardData = async (req, res) => {
  try {
    const { autoRescheduleOverdueSessions } = require('./sessionController');
    const { getDemoQuizResults } = require('./quizController');

    if (isDemo()) {
      const plan = demoStudyPlans[0] || {
        _id: 'demo_plan_001',
        examName: 'Core Computer Science Final Exam',
        examDate: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000),
        dailyHours: 4
      };

      await autoRescheduleOverdueSessions(plan._id);

      const planSessions = demoSessions
        .filter((s) => !plan._id || String(s.studyPlanId) === String(plan._id))
        .sort((a, b) => new Date(a.date) - new Date(b.date));

      const todayStr = localDateKey(new Date());
      const todaySessions = planSessions.filter(
        (s) => localDateKey(s.date) === todayStr
      );
      const upcomingSessions = planSessions
        .filter(
          (s) =>
            localDateKey(s.date) > todayStr &&
            ['pending', 'paused', 'in-progress'].includes(s.status)
        )
        .slice(0, 5);

      const analytics = computeAnalytics(demoStudyPlans, planSessions, getDemoQuizResults());

      return res.status(200).json({
        success: true,
        demoMode: true,
        studyPlanId: plan._id,
        examName: plan.examName,
        examDate: plan.examDate,
        dailyHours: plan.dailyHours || 4,
        totalSessions: analytics.totalSessions,
        completedSessions: analytics.completedSessions,
        syllabusCompletionPercentage: analytics.syllabusCompletionPercentage,
        todaySessions,
        upcomingSessions,
        recentQuizzes: analytics.quizStats.recentQuizzes,
        avgQuizAccuracy: analytics.quizStats.avgAccuracy,
        weeklyStudyHours: analytics.weeklyStudyHours,
        dailyStudyHours: analytics.dailyStudyHours,
        weakTopics: analytics.weakTopics
      });
    }

    // Database mode: Find most recent active study plan
    const latestPlan = await StudyPlan.findOne(ownedBy(req)).sort({ createdAt: -1 });

    if (!latestPlan) {
      const recentQuizzes = await QuizResult.find(ownedBy(req)).sort({ createdAt: -1 }).limit(5).lean();
      return res.status(200).json({
        success: true,
        demoMode: false,
        message: 'No study plans currently created.',
        studyPlanId: null,
        examName: null,
        examDate: null,
        dailyHours: 0,
        totalSessions: 0,
        completedSessions: 0,
        todaySessions: [],
        upcomingSessions: [],
        recentQuizzes,
        avgQuizAccuracy: 0,
        weeklyStudyHours: { actualHours: 0, plannedHours: 0 },
        dailyStudyHours: [],
        weakTopics: [],
        syllabusCompletionPercentage: 0
      });
    }

    await autoRescheduleOverdueSessions(latestPlan._id);

    const allSessions = await Session.find({ studyPlanId: latestPlan._id }).sort({ date: 1 }).lean();
    const recentQuizzes = await QuizResult.find(ownedBy(req)).sort({ createdAt: -1 }).limit(10).lean();

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    const todaySessions = allSessions.filter((s) => {
      const d = new Date(s.date);
      return d >= startOfToday && d <= endOfToday;
    });

    const upcomingSessions = allSessions
      .filter(
        (s) =>
          new Date(s.date) > endOfToday &&
          ['pending', 'paused', 'in-progress'].includes(s.status)
      )
      .slice(0, 5);

    const analytics = computeAnalytics([latestPlan], allSessions, recentQuizzes);

    return res.status(200).json({
      success: true,
      demoMode: false,
      studyPlanId: latestPlan._id,
      examName: latestPlan.examName,
      examDate: latestPlan.examDate,
      dailyHours: latestPlan.dailyHours,
      totalSessions: analytics.totalSessions,
      completedSessions: analytics.completedSessions,
      syllabusCompletionPercentage: analytics.syllabusCompletionPercentage,
      todaySessions,
      upcomingSessions,
      recentQuizzes: analytics.quizStats.recentQuizzes,
      avgQuizAccuracy: analytics.quizStats.avgAccuracy,
      weeklyStudyHours: analytics.weeklyStudyHours,
      dailyStudyHours: analytics.dailyStudyHours,
      weakTopics: analytics.weakTopics
    });
  } catch (error) {
    console.error('Error in getDashboardData:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve dashboard metrics',
      error: error.message
    });
  }
};

/**
 * Controller: getAnalyticsData
 * Returns full cross-plan progress analytics from MongoDB.
 */
const getAnalyticsData = async (req, res) => {
  try {
    const { getDemoQuizResults } = require('./quizController');

    if (isDemo()) {
      const analytics = computeAnalytics(demoStudyPlans, demoSessions, getDemoQuizResults());
      return res.status(200).json({ success: true, demoMode: true, ...analytics });
    }

    const [plans, sessions, quizResults] = await Promise.all([
      StudyPlan.find(ownedBy(req)).sort({ createdAt: -1 }).lean(),
      Session.find(ownedBy(req)).sort({ date: 1 }).lean(),
      QuizResult.find(ownedBy(req)).sort({ createdAt: -1 }).lean()
    ]);

    const analytics = computeAnalytics(plans, sessions, quizResults);
    return res.status(200).json({ success: true, demoMode: false, ...analytics });
  } catch (error) {
    console.error('Error in getAnalyticsData:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve analytics data',
      error: error.message
    });
  }
};

/**
 * Controller: getSyllabi
 * Returns curated college course syllabi templates.
 */
const getSyllabi = (req, res) => {
  return res.status(200).json({
    success: true,
    syllabi: syllabusTemplates
  });
};

module.exports = {
  createStudyPlan,
  getStudyPlans,
  getStudyPlanById,
  deleteStudyPlan,
  getDashboardData,
  getAnalyticsData,
  getSyllabi,
  // Helper for session controller in demo mode
  getDemoSessions: () => demoSessions,
  setDemoSessions: (sessions) => {
    demoSessions = sessions;
  },
  getDemoStudyPlans: () => demoStudyPlans
};
