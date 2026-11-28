const mongoose = require('mongoose');
const Session = require('../models/Session');
const StudyPlan = require('../models/StudyPlan');
const { getIsDemoMode } = require('../config/db');
const { ownedBy } = require('../middleware/auth');
const { getStudyMaterialForTopic } = require('../data/studyMaterials');
const { getQuestionsForTopic } = require('../data/topicQuestions');
const {
  getDemoSessions,
  setDemoSessions,
  getDemoStudyPlans
} = require('./studyPlanController');

/**
 * Check if demo mode is active
 */
const isDemo = () => {
  return getIsDemoMode() || !mongoose.connection || mongoose.connection.readyState !== 1;
};

/**
 * Helper to check if two dates fall on the same calendar day
 */
const isSameCalendarDay = (d1, d2) => {
  const date1 = new Date(d1);
  const date2 = new Date(d2);
  return (
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate()
  );
};

/**
 * Helper: find a session by ID that belongs to the logged-in user (null if not found / invalid ID).
 */
const findOwnedSession = async (req, id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) return null;
  return Session.findOne({ _id: id, ...ownedBy(req) });
};

/**
 * Helper: Accumulate elapsed seconds into session.timeSpentSeconds if currently running.
 */
const accumulateElapsedSeconds = (session) => {
  if (session.status === 'in-progress' && session.lastStartedAt) {
    const elapsed = Math.max(0, Math.floor((Date.now() - new Date(session.lastStartedAt).getTime()) / 1000));
    session.timeSpentSeconds = (session.timeSpentSeconds || 0) + elapsed;
  }
  session.lastStartedAt = null;
};

/**
 * Helper: Load a session from Demo store or MongoDB, or send appropriate 400/404 response.
 */
const loadSession = async (id, res, req) => {
  if (isDemo()) {
    const demoSessions = getDemoSessions();
    const session = demoSessions.find((s) => String(s._id) === String(id));
    if (!session) {
      res.status(404).json({ success: false, demoMode: true, message: 'Session not found in demo data' });
      return null;
    }
    return { session, demo: true };
  }

  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400).json({ success: false, message: 'Invalid session ID' });
    return null;
  }

  const session = await findOwnedSession(req, id);
  if (!session) {
    res.status(404).json({ success: false, message: 'Session not found' });
    return null;
  }
  return { session, demo: false };
};

/**
 * Controller: startSession
 * Sets session status to 'in-progress' and records lastStartedAt timestamp
 */
const startSession = async (req, res) => {
  try {
    const loaded = await loadSession(req.params.id, res, req);
    if (!loaded) return;
    const { session, demo } = loaded;

    if (session.status !== 'in-progress') {
      session.status = 'in-progress';
      session.lastStartedAt = new Date();
      if (session.timeSpentSeconds === undefined) session.timeSpentSeconds = 0;
      if (!demo) await session.save();
    }

    return res.status(200).json({
      success: true,
      demoMode: demo,
      message: `Session status updated to in-progress${demo ? ' (Demo Mode)' : ''}`,
      session
    });
  } catch (error) {
    console.error('Error in startSession:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to start session',
      error: error.message
    });
  }
};

/**
 * Controller: pauseSession
 * Accumulates elapsed time into timeSpentSeconds and sets status to 'paused'
 */
const pauseSession = async (req, res) => {
  try {
    const loaded = await loadSession(req.params.id, res, req);
    if (!loaded) return;
    const { session, demo } = loaded;

    accumulateElapsedSeconds(session);
    session.status = 'paused';
    if (!demo) await session.save();

    return res.status(200).json({
      success: true,
      demoMode: demo,
      message: `Session paused and time saved${demo ? ' (Demo Mode)' : ''}`,
      session
    });
  } catch (error) {
    console.error('Error in pauseSession:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to pause session',
      error: error.message
    });
  }
};

/**
 * Controller: resumeSession
 * Resumes a paused session, setting status to 'in-progress' and updating lastStartedAt
 */
const resumeSession = async (req, res) => {
  try {
    const loaded = await loadSession(req.params.id, res, req);
    if (!loaded) return;
    const { session, demo } = loaded;

    session.status = 'in-progress';
    session.lastStartedAt = new Date();
    if (!demo) await session.save();

    return res.status(200).json({
      success: true,
      demoMode: demo,
      message: `Session resumed${demo ? ' (Demo Mode)' : ''}`,
      session
    });
  } catch (error) {
    console.error('Error in resumeSession:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to resume session',
      error: error.message
    });
  }
};

/**
 * Controller: completeSession
 * Finalizes timeSpentSeconds, sets completedAt, and marks status 'completed'
 */
const completeSession = async (req, res) => {
  try {
    const loaded = await loadSession(req.params.id, res, req);
    if (!loaded) return;
    const { session, demo } = loaded;

    accumulateElapsedSeconds(session);
    // Optional client-reported elapsed floor if session was completed directly without timer start
    if (req.body && typeof req.body.timeSpentSeconds === 'number' && req.body.timeSpentSeconds > (session.timeSpentSeconds || 0)) {
      session.timeSpentSeconds = Math.floor(req.body.timeSpentSeconds);
    }
    session.status = 'completed';
    session.completedAt = new Date();
    if (!demo) await session.save();

    return res.status(200).json({
      success: true,
      demoMode: demo,
      message: `Session marked as completed${demo ? ' (Demo Mode)' : ''}`,
      session
    });
  } catch (error) {
    console.error('Error in completeSession:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to complete session',
      error: error.message
    });
  }
};

/**
 * Controller: missSession
 * Sets status to 'missed'.
 * Finds the next day after this session's date that has remaining capacity
 * (total scheduled minutes < dailyHours * 60) and creates a new rescheduled session.
 * If no slot is found before exam date, returns an error.
 */
const missSession = async (req, res) => {
  try {
    const { id } = req.params;

    if (isDemo()) {
      const demoSessions = getDemoSessions();
      const session = demoSessions.find((s) => String(s._id) === String(id));

      if (!session) {
        return res.status(404).json({
          success: false,
          demoMode: true,
          message: 'Session not found in demo data'
        });
      }

      // Mark current session as missed
      session.status = 'missed';

      const demoPlans = getDemoStudyPlans();
      const plan = demoPlans.find((p) => String(p._id) === String(session.studyPlanId)) || demoPlans[0] || {
        dailyHours: 4,
        examDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
      };

      const dailyCapacityMinutes = (plan.dailyHours || 4) * 60;
      const examDate = new Date(plan.examDate);

      // Search for the next day after session.date that has capacity
      let candidate = new Date(session.date);
      candidate.setHours(0, 0, 0, 0);

      let rescheduledSession = null;
      let bestFallbackDay = null;
      let maxRemainingCapacity = 0;

      // Check next 60 days or until exam date
      while (true) {
        candidate.setDate(candidate.getDate() + 1);

        if (candidate >= examDate) {
          break; // Exceeded exam date
        }

        // Calculate total scheduled minutes on candidate date
        const scheduledMinutesOnDay = demoSessions
          .filter(
            (s) =>
              String(s._id) !== String(session._id) &&
              s.status !== 'missed' &&
              isSameCalendarDay(s.date, candidate)
          )
          .reduce((sum, s) => sum + s.durationMinutes, 0);

        const remainingCapacity = dailyCapacityMinutes - scheduledMinutesOnDay;

        if (remainingCapacity > maxRemainingCapacity) {
          maxRemainingCapacity = remainingCapacity;
          bestFallbackDay = new Date(candidate);
        }

        if (remainingCapacity >= session.durationMinutes) {
          // Found available slot!
          rescheduledSession = {
            _id: 'demo_sess_resched_' + Date.now(),
            studyPlanId: session.studyPlanId,
            userId: session.userId || null,
            date: new Date(candidate),
            subject: session.subject,
            topic: session.topic,
            difficulty: session.difficulty,
            durationMinutes: session.durationMinutes,
            status: 'pending',
            rescheduledFrom: session._id,
            studyMaterial: session.studyMaterial || getStudyMaterialForTopic(session.topic, session.subject),
            practiceQuestions: session.practiceQuestions || getQuestionsForTopic(session.topic, session.subject),
            studentNotes: session.studentNotes || '',
            timeSpentSeconds: 0,
            createdAt: new Date()
          };

          demoSessions.push(rescheduledSession);
          setDemoSessions(demoSessions);
          break;
        }
      }

      // If exact duration didn't fit, check best day with at least 30 mins remaining
      if (!rescheduledSession && bestFallbackDay && maxRemainingCapacity >= 30) {
        const allocated = Math.min(session.durationMinutes, maxRemainingCapacity);
        rescheduledSession = {
          _id: 'demo_sess_resched_' + Date.now(),
          studyPlanId: session.studyPlanId,
          userId: session.userId || null,
          date: new Date(bestFallbackDay),
          subject: session.subject,
          topic: session.topic,
          difficulty: session.difficulty,
          durationMinutes: allocated,
          status: 'pending',
          rescheduledFrom: session._id,
          studyMaterial: session.studyMaterial || getStudyMaterialForTopic(session.topic, session.subject),
          practiceQuestions: session.practiceQuestions || getQuestionsForTopic(session.topic, session.subject),
          studentNotes: session.studentNotes || '',
          timeSpentSeconds: 0,
          createdAt: new Date()
        };

        demoSessions.push(rescheduledSession);
        setDemoSessions(demoSessions);
      }

      if (!rescheduledSession) {
        return res.status(400).json({
          success: false,
          demoMode: true,
          message: 'Session marked as missed, but no available capacity found before the exam date to reschedule it.',
          missedSession: session
        });
      }

      return res.status(200).json({
        success: true,
        demoMode: true,
        message: 'Session marked as missed and rescheduled to ' + rescheduledSession.date.toISOString().slice(0, 10),
        missedSession: session,
        rescheduledSession
      });
    }

    // Database mode
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid session ID'
      });
    }

    const session = await findOwnedSession(req, id);
    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    // Mark current session as missed
    session.status = 'missed';
    await session.save();

    // Fetch parent StudyPlan to know dailyHours and examDate
    const plan = await StudyPlan.findById(session.studyPlanId);
    if (!plan) {
      return res.status(404).json({
        success: false,
        message: 'Associated study plan not found'
      });
    }

    const dailyCapacityMinutes = plan.dailyHours * 60;
    const examDate = new Date(plan.examDate);

    let candidate = new Date(session.date);
    candidate.setHours(0, 0, 0, 0);

    let rescheduledSession = null;
    let bestFallbackDay = null;
    let maxRemainingCapacity = 0;

    // Search day by day until exam date
    while (true) {
      candidate.setDate(candidate.getDate() + 1);

      if (candidate >= examDate) {
        break; // Exam date reached
      }

      const dayStart = new Date(candidate);
      dayStart.setHours(0, 0, 0, 0);

      const dayEnd = new Date(candidate);
      dayEnd.setHours(23, 59, 59, 999);

      // Find all non-missed sessions for this plan on candidate day
      const daySessions = await Session.find({
        studyPlanId: plan._id,
        _id: { $ne: session._id },
        date: { $gte: dayStart, $lte: dayEnd },
        status: { $ne: 'missed' }
      });

      const usedMinutes = daySessions.reduce((acc, s) => acc + s.durationMinutes, 0);
      const remainingCapacity = dailyCapacityMinutes - usedMinutes;

      if (remainingCapacity > maxRemainingCapacity) {
        maxRemainingCapacity = remainingCapacity;
        bestFallbackDay = new Date(candidate);
      }

      if (remainingCapacity >= session.durationMinutes) {
        // Slot found!
        rescheduledSession = new Session({
          studyPlanId: session.studyPlanId,
          userId: session.userId || null,
          date: new Date(candidate),
          subject: session.subject,
          topic: session.topic,
          difficulty: session.difficulty,
          durationMinutes: session.durationMinutes,
          status: 'pending',
          rescheduledFrom: session._id,
          studyMaterial: session.studyMaterial || getStudyMaterialForTopic(session.topic, session.subject),
          practiceQuestions: session.practiceQuestions || getQuestionsForTopic(session.topic, session.subject),
          studentNotes: session.studentNotes || ''
        });

        await rescheduledSession.save();
        break;
      }
    }

    // If exact duration didn't fit, check best day with at least 30 mins remaining
    if (!rescheduledSession && bestFallbackDay && maxRemainingCapacity >= 30) {
      const allocated = Math.min(session.durationMinutes, maxRemainingCapacity);
      rescheduledSession = new Session({
        studyPlanId: session.studyPlanId,
        userId: session.userId || null,
        date: new Date(bestFallbackDay),
        subject: session.subject,
        topic: session.topic,
        difficulty: session.difficulty,
        durationMinutes: allocated,
        status: 'pending',
        rescheduledFrom: session._id,
        studyMaterial: session.studyMaterial || getStudyMaterialForTopic(session.topic, session.subject),
        practiceQuestions: session.practiceQuestions || getQuestionsForTopic(session.topic, session.subject),
        studentNotes: session.studentNotes || ''
      });
      await rescheduledSession.save();
    }

    if (!rescheduledSession) {
      return res.status(400).json({
        success: false,
        demoMode: false,
        message: `Session marked as missed, but no available slot found before exam date (${examDate.toISOString().slice(0, 10)}) to reschedule it.`,
        missedSession: session
      });
    }

    return res.status(200).json({
      success: true,
      demoMode: false,
      message: 'Session marked as missed and rescheduled successfully.',
      missedSession: session,
      rescheduledSession
    });
  } catch (error) {
    console.error('Error in missSession:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to reschedule missed session',
      error: error.message
    });
  }
};

/**
 * Controller: getSessionById
 * Fetches session details including revision study material and practice questions.
 */
const getSessionById = async (req, res) => {
  try {
    const { id } = req.params;

    if (isDemo()) {
      const demoSessions = getDemoSessions();
      let session = demoSessions.find((s) => String(s._id) === String(id));
      if (!session) {
        return res.status(404).json({ success: false, message: 'Session not found' });
      }

      if (!session.studyMaterial) {
        session.studyMaterial = getStudyMaterialForTopic(session.topic, session.subject);
      }
      if (!session.practiceQuestions || session.practiceQuestions.length === 0) {
        session.practiceQuestions = getQuestionsForTopic(session.topic, session.subject);
      }

      return res.status(200).json({
        success: true,
        demoMode: true,
        session
      });
    }

    let session = await findOwnedSession(req, id);
    if (!session) {
      return res.status(404).json({ success: false, message: 'Session not found' });
    }

    // Auto-populate material if empty
    if (!session.studyMaterial || Object.keys(session.studyMaterial).length === 0) {
      session.studyMaterial = getStudyMaterialForTopic(session.topic, session.subject);
      session.practiceQuestions = getQuestionsForTopic(session.topic, session.subject);
      await session.save();
    }

    return res.status(200).json({
      success: true,
      demoMode: false,
      session
    });
  } catch (error) {
    console.error('Error in getSessionById:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Controller: saveSessionNotes
 * Saves student's personal notes taken during a study session.
 */
const saveSessionNotes = async (req, res) => {
  try {
    const { id } = req.params;
    const { notes } = req.body;

    if (isDemo()) {
      const demoSessions = getDemoSessions();
      const session = demoSessions.find((s) => String(s._id) === String(id));
      if (!session) return res.status(404).json({ success: false, message: 'Session not found' });
      session.studentNotes = notes || '';
      return res.status(200).json({ success: true, demoMode: true, notes: session.studentNotes });
    }

    const session = await findOwnedSession(req, id);
    if (!session) return res.status(404).json({ success: false, message: 'Session not found' });
    session.studentNotes = notes || '';
    await session.save();

    return res.status(200).json({
      success: true,
      demoMode: false,
      notes: session.studentNotes
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Controller: submitTopicPractice
 * Evaluates student answers on a topic's practice questions and returns instant feedback.
 */
const submitTopicPractice = async (req, res) => {
  try {
    const { id } = req.params;
    const { answers } = req.body; // [{ questionId, selectedAnswer }]

    let questions = [];
    if (isDemo()) {
      const demoSessions = getDemoSessions();
      const session = demoSessions.find((s) => String(s._id) === String(id));
      if (session) {
        questions = session.practiceQuestions || getQuestionsForTopic(session.topic, session.subject);
      }
    } else {
      const session = await findOwnedSession(req, id);
      if (session) {
        questions = session.practiceQuestions || getQuestionsForTopic(session.topic, session.subject);
      }
    }

    if (!questions || questions.length === 0) {
      questions = getQuestionsForTopic('General Topic');
    }

    const qMap = new Map(questions.map((q) => [q.id, q]));
    let score = 0;
    const feedback = [];

    (answers || []).forEach((ans) => {
      const q = qMap.get(ans.questionId);
      if (q) {
        const userChoice = String(ans.selectedAnswer || '').trim().toUpperCase();
        const expected = String(q.correctAnswer || '').trim().toUpperCase();
        const isCorrect = userChoice === expected;
        if (isCorrect) score++;

        feedback.push({
          questionId: q.id,
          question: q.question,
          selectedAnswer: userChoice,
          correctAnswer: expected,
          isCorrect,
          explanation: q.explanation
        });
      }
    });

    const totalQuestions = questions.length;
    const percentage = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;

    return res.status(200).json({
      success: true,
      score,
      totalQuestions,
      percentage,
      feedback
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Core Helper: autoRescheduleOverdueSessions
 * Detects past-date sessions that are still pending/in-progress/paused (never touches completed),
 * marks them 'missed', and redistributes them across remaining available days up to examDate
 * without exceeding dailyHours * 60 minutes per day.
 */
const autoRescheduleOverdueSessions = async (studyPlanId) => {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  if (isDemo()) {
    const plans = getDemoStudyPlans();
    const plan = plans.find((p) => String(p._id) === String(studyPlanId));
    if (!plan) return { rescheduledCount: 0, unscheduledCount: 0 };

    const demoSessions = getDemoSessions();
    const overdue = demoSessions.filter(
      (s) =>
        String(s.studyPlanId) === String(studyPlanId) &&
        ['pending', 'in-progress', 'paused'].includes(s.status) &&
        new Date(s.date) < startOfToday
    );

    if (overdue.length === 0) return { rescheduledCount: 0, unscheduledCount: 0 };

    const dailyCap = (plan.dailyHours || 4) * 60;
    const examDate = new Date(plan.examDate);
    let rescheduledCount = 0;
    let unscheduledCount = 0;

    for (const s of overdue) {
      accumulateElapsedSeconds(s);
      s.status = 'missed';

      let placed = false;
      let bestDay = null;
      let maxCap = 0;
      const candidate = new Date(startOfToday);

      while (candidate < examDate) {
        const used = demoSessions
          .filter(
            (x) =>
              String(x.studyPlanId) === String(studyPlanId) &&
              x.status !== 'missed' &&
              isSameCalendarDay(x.date, candidate)
          )
          .reduce((sum, x) => sum + (x.durationMinutes || 0), 0);

        const rem = dailyCap - used;
        if (rem > maxCap) {
          maxCap = rem;
          bestDay = new Date(candidate);
        }

        if (rem >= s.durationMinutes) {
          demoSessions.push({
            _id: 'demo_sess_auto_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
            studyPlanId: s.studyPlanId,
            userId: s.userId || null,
            date: new Date(candidate),
            subject: s.subject,
            topic: s.topic,
            difficulty: s.difficulty,
            durationMinutes: s.durationMinutes,
            status: 'pending',
            rescheduledFrom: s._id,
            studyMaterial: s.studyMaterial || getStudyMaterialForTopic(s.topic, s.subject),
            practiceQuestions: s.practiceQuestions || getQuestionsForTopic(s.topic, s.subject),
            studentNotes: s.studentNotes || '',
            timeSpentSeconds: 0,
            createdAt: new Date()
          });
          placed = true;
          rescheduledCount++;
          break;
        }
        candidate.setDate(candidate.getDate() + 1);
      }

      if (!placed && bestDay && maxCap >= 30) {
        demoSessions.push({
          _id: 'demo_sess_auto_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
          studyPlanId: s.studyPlanId,
          userId: s.userId || null,
          date: new Date(bestDay),
          subject: s.subject,
          topic: s.topic,
          difficulty: s.difficulty,
          durationMinutes: Math.min(s.durationMinutes, maxCap),
          status: 'pending',
          rescheduledFrom: s._id,
          studyMaterial: s.studyMaterial || getStudyMaterialForTopic(s.topic, s.subject),
          practiceQuestions: s.practiceQuestions || getQuestionsForTopic(s.topic, s.subject),
          studentNotes: s.studentNotes || '',
          timeSpentSeconds: 0,
          createdAt: new Date()
        });
        rescheduledCount++;
      } else if (!placed) {
        unscheduledCount++;
      }
    }

    setDemoSessions(demoSessions);
    return { rescheduledCount, unscheduledCount };
  }

  // MongoDB mode
  if (!mongoose.Types.ObjectId.isValid(studyPlanId)) {
    return { rescheduledCount: 0, unscheduledCount: 0 };
  }

  const plan = await StudyPlan.findById(studyPlanId);
  if (!plan) return { rescheduledCount: 0, unscheduledCount: 0 };

  const overdueSessions = await Session.find({
    studyPlanId: plan._id,
    status: { $in: ['pending', 'in-progress', 'paused'] },
    date: { $lt: startOfToday }
  }).sort({ difficulty: -1, date: 1 });

  if (overdueSessions.length === 0) {
    return { rescheduledCount: 0, unscheduledCount: 0 };
  }

  const dailyCap = (plan.dailyHours || 4) * 60;
  const examDate = new Date(plan.examDate);
  let rescheduledCount = 0;
  let unscheduledCount = 0;

  for (const s of overdueSessions) {
    accumulateElapsedSeconds(s);
    s.status = 'missed';
    await s.save();

    let placed = false;
    let bestDay = null;
    let maxCap = 0;
    const candidate = new Date(startOfToday);

    while (candidate < examDate) {
      const dayStart = new Date(candidate);
      dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(candidate);
      dayEnd.setHours(23, 59, 59, 999);

      const daySessions = await Session.find({
        studyPlanId: plan._id,
        date: { $gte: dayStart, $lte: dayEnd },
        status: { $ne: 'missed' }
      });

      const used = daySessions.reduce((acc, x) => acc + (x.durationMinutes || 0), 0);
      const rem = dailyCap - used;

      if (rem > maxCap) {
        maxCap = rem;
        bestDay = new Date(candidate);
      }

      if (rem >= s.durationMinutes) {
        const newSess = new Session({
          studyPlanId: s.studyPlanId,
          userId: s.userId || null,
          date: new Date(candidate),
          subject: s.subject,
          topic: s.topic,
          difficulty: s.difficulty,
          durationMinutes: s.durationMinutes,
          status: 'pending',
          rescheduledFrom: s._id,
          studyMaterial: s.studyMaterial || getStudyMaterialForTopic(s.topic, s.subject),
          practiceQuestions: s.practiceQuestions || getQuestionsForTopic(s.topic, s.subject),
          studentNotes: s.studentNotes || ''
        });
        await newSess.save();
        placed = true;
        rescheduledCount++;
        break;
      }

      candidate.setDate(candidate.getDate() + 1);
    }

    if (!placed && bestDay && maxCap >= 30) {
      const newSess = new Session({
        studyPlanId: s.studyPlanId,
        userId: s.userId || null,
        date: new Date(bestDay),
        subject: s.subject,
        topic: s.topic,
        difficulty: s.difficulty,
        durationMinutes: Math.min(s.durationMinutes, maxCap),
        status: 'pending',
        rescheduledFrom: s._id,
        studyMaterial: s.studyMaterial || getStudyMaterialForTopic(s.topic, s.subject),
        practiceQuestions: s.practiceQuestions || getQuestionsForTopic(s.topic, s.subject),
        studentNotes: s.studentNotes || ''
      });
      await newSess.save();
      rescheduledCount++;
    } else if (!placed) {
      unscheduledCount++;
    }
  }

  return { rescheduledCount, unscheduledCount };
};

/**
 * Controller: reschedulePlanOverdue
 * Manually or explicitly triggers overdue session detection & redistribution for a study plan.
 */
const reschedulePlanOverdue = async (req, res) => {
  try {
    const { id } = req.params;
    if (req.user) {
      const owned = mongoose.Types.ObjectId.isValid(id) && (await StudyPlan.exists({ _id: id, ...ownedBy(req) }));
      if (!owned) {
        return res.status(404).json({ success: false, message: 'Study plan not found' });
      }
    }
    const result = await autoRescheduleOverdueSessions(id);
    return res.status(200).json({
      success: true,
      ...result,
      message:
        result.rescheduledCount > 0
          ? `Automatically rescheduled ${result.rescheduledCount} overdue session(s).`
          : 'No overdue sessions found to reschedule.'
    });
  } catch (error) {
    console.error('Error in reschedulePlanOverdue:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  startSession,
  pauseSession,
  resumeSession,
  completeSession,
  missSession,
  getSessionById,
  saveSessionNotes,
  submitTopicPractice,
  autoRescheduleOverdueSessions,
  reschedulePlanOverdue
};
